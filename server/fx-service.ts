import { CacheStore } from './cache-store';
import { CURRENCIES, getCurrencyMeta } from './currencies';

export type FxSource = 'frankfurter' | 'currency-api' | 'identity';

export interface RateQuote {
  from: string;
  to: string;
  rate: number;
  inverseRate: number;
  requestedDate: string;
  effectiveDate: string;
  isLatest: boolean;
  isFallbackDate: boolean;
  todayRate: number | null;
  todayDate: string | null;
  changePctVsToday: number | null;
  source: FxSource;
  sourceLabel: string;
  cached: boolean;
  stale: boolean;
}

export interface HistoryPoint {
  date: string;
  rate: number;
}

export interface HistorySeries {
  from: string;
  to: string;
  startDate: string;
  endDate: string;
  points: HistoryPoint[];
  min: HistoryPoint | null;
  max: HistoryPoint | null;
  average: number | null;
  changePct: number | null;
  source: FxSource;
  sourceLabel: string;
  cached: boolean;
}

export class FxError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface RawRateResult {
  rate: number;
  effectiveDate: string;
  source: FxSource;
}

interface RawSeriesResult {
  points: HistoryPoint[];
  source: FxSource;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EARLIEST_ECB_DATE = '1999-01-04';
const EARLIEST_CDN_DATE = '2024-03-02';
const LATEST_TTL_MS = 15 * 60 * 1000;
const HISTORICAL_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const SERIES_TTL_MS = 30 * 60 * 1000;

const SOURCE_LABELS: Record<FxSource, string> = {
  frankfurter: '欧洲央行参考汇率 (Frankfurter)',
  'currency-api': '全球公开中间价 (Currency API)',
  identity: '同币种换算',
};

export interface FxServiceOptions {
  cacheStore?: CacheStore;
  fetchImpl?: typeof fetch;
  now?: () => number;
}

function roundRate(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Number(value.toPrecision(8));
}

function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    throw new FxError(400, 'INVALID_DATE', `日期格式无效：${iso}`);
  }
  return dt;
}

function shiftIsoDate(iso: string, deltaDays: number): string {
  const dt = parseIsoDate(iso);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatUtcDate(dt);
}

export class FxService {
  private readonly cache: CacheStore;
  private readonly fetchImpl: typeof fetch;
  private readonly now: () => number;

  constructor(options: FxServiceOptions = {}) {
    this.cache = options.cacheStore ?? new CacheStore(null);
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.now = options.now ?? (() => Date.now());
  }

  listCurrencies() {
    return CURRENCIES;
  }

  private normalizeCurrency(raw: string, fieldName: string): string {
    const code = (raw ?? '').trim().toUpperCase();
    if (!code || !getCurrencyMeta(code)) {
      throw new FxError(400, 'UNSUPPORTED_CURRENCY', `不支持的${fieldName}币种：${raw || '空'}`);
    }
    return code;
  }

  private normalizeDate(raw?: string | null): string {
    const trimmed = (raw ?? 'latest').trim().toLowerCase();
    if (!trimmed || trimmed === 'latest' || trimmed === 'today') {
      return 'latest';
    }
    if (!DATE_RE.test(trimmed)) {
      throw new FxError(400, 'INVALID_DATE', '日期需为 YYYY-MM-DD 格式');
    }
    parseIsoDate(trimmed);
    if (trimmed < EARLIEST_ECB_DATE) {
      throw new FxError(400, 'DATE_TOO_EARLY', `历史汇率最早支持 ${EARLIEST_ECB_DATE}`);
    }
    return trimmed;
  }

  private canUseFrankfurter(from: string, to: string): boolean {
    return Boolean(getCurrencyMeta(from)?.ecbSupported && getCurrencyMeta(to)?.ecbSupported);
  }

  private async fetchJson<T>(url: string, timeoutMs = 8000): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await this.fetchImpl(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
      }
      return (await response.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  }

  private async fetchFrankfurterRate(from: string, to: string, date: string): Promise<RawRateResult> {
    const endpoint = `https://api.frankfurter.dev/v1/${encodeURIComponent(date)}?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`;
    const data = await this.fetchJson<{ date?: string; rates?: Record<string, number> }>(endpoint);
    const rate = data.rates?.[to];
    if (typeof rate !== 'number' || !Number.isFinite(rate) || !data.date) {
      throw new Error('Frankfurter returned incomplete payload');
    }
    return { rate, effectiveDate: data.date, source: 'frankfurter' };
  }

  private async fetchCurrencyApiRate(from: string, to: string, date: string): Promise<RawRateResult> {
    if (date !== 'latest' && date < EARLIEST_CDN_DATE) {
      throw new FxError(
        400,
        'DATE_OUT_OF_RANGE_FOR_CURRENCY',
        `${from}/${to} 使用全球扩展汇率源，历史数据自 ${EARLIEST_CDN_DATE} 起提供`,
      );
    }
    const baseLower = from.toLowerCase();
    const targetLower = to.toLowerCase();
    const tag = date === 'latest' ? 'latest' : date;
    const urls = [
      `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@${tag}/v1/currencies/${baseLower}.json`,
      `https://${tag}.currency-api.pages.dev/v1/currencies/${baseLower}.json`,
    ];

    let lastError: unknown = null;
    for (const url of urls) {
      try {
        const data = await this.fetchJson<Record<string, unknown>>(url);
        const bucket = data[baseLower] as Record<string, number> | undefined;
        const rate = bucket?.[targetLower];
        const effectiveDate = typeof data.date === 'string' ? data.date : (date === 'latest' ? formatUtcDate(new Date(this.now())) : date);
        if (typeof rate === 'number' && Number.isFinite(rate)) {
          return { rate, effectiveDate, source: 'currency-api' };
        }
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError ?? new Error('Currency API unavailable');
  }

  private async resolveSingleRate(
    from: string,
    to: string,
    date: string,
  ): Promise<{ raw: RawRateResult; cached: boolean; stale: boolean }> {
    const cacheKey = `rate:${date}:${from}:${to}`;
    const fresh = await this.cache.getFresh<RawRateResult>(cacheKey, this.now());
    if (fresh) {
      return { raw: fresh, cached: true, stale: false };
    }

    const preferFrankfurter = this.canUseFrankfurter(from, to);
    const ttl = date === 'latest' ? LATEST_TTL_MS : HISTORICAL_TTL_MS;

    try {
      let raw: RawRateResult;
      if (preferFrankfurter) {
        try {
          raw = await this.fetchFrankfurterRate(from, to, date);
        } catch (primaryErr) {
          if (date === 'latest' || date >= EARLIEST_CDN_DATE) {
            raw = await this.fetchCurrencyApiRate(from, to, date);
          } else {
            throw primaryErr;
          }
        }
      } else {
        raw = await this.fetchCurrencyApiRate(from, to, date);
      }

      await this.cache.set(cacheKey, raw, ttl, this.now());
      return { raw, cached: false, stale: false };
    } catch (err) {
      if (err instanceof FxError) {
        throw err;
      }
      const stale = await this.cache.getStale<RawRateResult>(cacheKey);
      if (stale) {
        return { raw: stale, cached: true, stale: true };
      }
      throw new FxError(
        502,
        'UPSTREAM_UNAVAILABLE',
        '暂时无法获取该日期的公开汇率，请检查网络连接或稍后重试',
      );
    }
  }

  async getRate(params: { from: string; to: string; date?: string }): Promise<RateQuote> {
    const from = this.normalizeCurrency(params.from, '源');
    const to = this.normalizeCurrency(params.to, '目标');
    const requestedDate = this.normalizeDate(params.date);

    if (from === to) {
      const todayIso = formatUtcDate(new Date(this.now()));
      const effectiveDate = requestedDate === 'latest' ? todayIso : requestedDate;
      return {
        from,
        to,
        rate: 1,
        inverseRate: 1,
        requestedDate,
        effectiveDate,
        isLatest: requestedDate === 'latest',
        isFallbackDate: false,
        todayRate: 1,
        todayDate: todayIso,
        changePctVsToday: 0,
        source: 'identity',
        sourceLabel: SOURCE_LABELS.identity,
        cached: false,
        stale: false,
      };
    }

    const { raw, cached, stale } = await this.resolveSingleRate(from, to, requestedDate);

    let todayRate: number | null = raw.rate;
    let todayDate: string | null = raw.effectiveDate;
    let changePctVsToday: number | null = 0;

    if (requestedDate !== 'latest') {
      try {
        const latest = await this.resolveSingleRate(from, to, 'latest');
        todayRate = roundRate(latest.raw.rate);
        todayDate = latest.raw.effectiveDate;
        if (latest.raw.rate > 0) {
          changePctVsToday = Number((((raw.rate - latest.raw.rate) / latest.raw.rate) * 100).toFixed(2));
        }
      } catch {
        todayRate = null;
        todayDate = null;
        changePctVsToday = null;
      }
    }

    const isLatest = requestedDate === 'latest' || (todayDate !== null && requestedDate >= todayDate);
    const isFallbackDate = requestedDate !== 'latest' && raw.effectiveDate !== requestedDate;

    return {
      from,
      to,
      rate: roundRate(raw.rate),
      inverseRate: roundRate(1 / raw.rate),
      requestedDate,
      effectiveDate: raw.effectiveDate,
      isLatest,
      isFallbackDate,
      todayRate,
      todayDate,
      changePctVsToday,
      source: raw.source,
      sourceLabel: SOURCE_LABELS[raw.source],
      cached,
      stale,
    };
  }

  async getHistory(params: {
    from: string;
    to: string;
    endDate?: string;
    days?: number;
  }): Promise<HistorySeries> {
    const from = this.normalizeCurrency(params.from, '源');
    const to = this.normalizeCurrency(params.to, '目标');
    const days = Math.min(Math.max(Math.floor(params.days ?? 30), 7), 365);

    let endDate = this.normalizeDate(params.endDate);
    if (endDate === 'latest') {
      const latestQuote = await this.getRate({ from, to, date: 'latest' });
      endDate = latestQuote.effectiveDate;
    }

    let startDate = shiftIsoDate(endDate, -(days - 1));
    if (startDate < EARLIEST_ECB_DATE) {
      startDate = EARLIEST_ECB_DATE;
    }

    if (from === to) {
      const points: HistoryPoint[] = [
        { date: startDate, rate: 1 },
        { date: endDate, rate: 1 },
      ];
      return {
        from,
        to,
        startDate,
        endDate,
        points,
        min: points[0],
        max: points[1],
        average: 1,
        changePct: 0,
        source: 'identity',
        sourceLabel: SOURCE_LABELS.identity,
        cached: false,
      };
    }

    const cacheKey = `series:${from}:${to}:${startDate}:${endDate}`;
    const fresh = await this.cache.getFresh<RawSeriesResult>(cacheKey, this.now());
    if (fresh) {
      return this.buildSeriesResponse(from, to, startDate, endDate, fresh, true);
    }

    try {
      let raw: RawSeriesResult;
      if (this.canUseFrankfurter(from, to)) {
        const endpoint = `https://api.frankfurter.dev/v1/${startDate}..${endDate}?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`;
        const data = await this.fetchJson<{ rates?: Record<string, Record<string, number>> }>(endpoint);
        const entries = Object.entries(data.rates ?? {})
          .map(([date, map]) => ({ date, rate: roundRate(map[to]) }))
          .filter((item) => item.rate > 0)
          .sort((a, b) => a.date.localeCompare(b.date));
        raw = { points: entries, source: 'frankfurter' };
      } else {
        const effectiveStart = startDate < EARLIEST_CDN_DATE ? EARLIEST_CDN_DATE : startDate;
        const sampleDates = this.buildSampleDates(effectiveStart, endDate, 10);
        const settled = await Promise.allSettled(
          sampleDates.map((d) => this.resolveSingleRate(from, to, d)),
        );
        const byDate = new Map<string, number>();
        for (const result of settled) {
          if (result.status === 'fulfilled') {
            byDate.set(result.value.raw.effectiveDate, roundRate(result.value.raw.rate));
          }
        }
        const points = Array.from(byDate.entries())
          .map(([date, rate]) => ({ date, rate }))
          .sort((a, b) => a.date.localeCompare(b.date));
        raw = { points, source: 'currency-api' };
      }

      if (raw.points.length > 0) {
        await this.cache.set(cacheKey, raw, SERIES_TTL_MS, this.now());
      }
      return this.buildSeriesResponse(from, to, startDate, endDate, raw, false);
    } catch {
      const stale = await this.cache.getStale<RawSeriesResult>(cacheKey);
      if (stale) {
        return this.buildSeriesResponse(from, to, startDate, endDate, stale, true);
      }
      throw new FxError(502, 'HISTORY_UNAVAILABLE', '暂时无法加载区间历史走势，请稍后重试');
    }
  }

  private buildSampleDates(startIso: string, endIso: string, count: number): string[] {
    const startMs = parseIsoDate(startIso).getTime();
    const endMs = parseIsoDate(endIso).getTime();
    if (endMs <= startMs) return [endIso];
    const totalDays = Math.max(1, Math.round((endMs - startMs) / (24 * 60 * 60 * 1000)));
    const steps = Math.min(count, totalDays + 1);
    const out = new Set<string>();
    for (let i = 0; i < steps; i++) {
      const offset = Math.round((totalDays * i) / Math.max(1, steps - 1));
      out.add(shiftIsoDate(startIso, offset));
    }
    return Array.from(out).sort();
  }

  private buildSeriesResponse(
    from: string,
    to: string,
    startDate: string,
    endDate: string,
    raw: RawSeriesResult,
    cached: boolean,
  ): HistorySeries {
    const { points, source } = raw;
    if (points.length === 0) {
      return {
        from,
        to,
        startDate,
        endDate,
        points: [],
        min: null,
        max: null,
        average: null,
        changePct: null,
        source,
        sourceLabel: SOURCE_LABELS[source],
        cached,
      };
    }

    let min = points[0];
    let max = points[0];
    let sum = 0;
    for (const p of points) {
      if (p.rate < min.rate) min = p;
      if (p.rate > max.rate) max = p;
      sum += p.rate;
    }
    const first = points[0].rate;
    const last = points[points.length - 1].rate;
    const changePct = first > 0 ? Number((((last - first) / first) * 100).toFixed(2)) : null;

    return {
      from,
      to,
      startDate: points[0].date,
      endDate: points[points.length - 1].date,
      points,
      min,
      max,
      average: roundRate(sum / points.length),
      changePct,
      source,
      sourceLabel: SOURCE_LABELS[source],
      cached,
    };
  }
}
