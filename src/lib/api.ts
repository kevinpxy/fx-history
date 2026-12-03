export interface CurrencyMeta {
  code: string;
  nameZh: string;
  nameEn: string;
  symbol: string;
  flagCode: string;
  decimals: number;
  ecbSupported: boolean;
  defaultPinned?: boolean;
}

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
  source: 'frankfurter' | 'currency-api' | 'identity';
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
  source: 'frankfurter' | 'currency-api' | 'identity';
  sourceLabel: string;
  cached: boolean;
}

declare global {
  interface Window {
    fxDesktop?: {
      apiBaseUrl: string;
      platform: string;
    };
  }
}

function getApiBase(): string {
  const fromPreload = window.fxDesktop?.apiBaseUrl;
  return fromPreload ? fromPreload.replace(/\/$/, '') : '';
}

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${getApiBase()}${path}`;
  const res = await fetch(url, { signal });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      (body && typeof body === 'object' && 'error' in body && (body as { error?: { message?: string } }).error?.message) ||
      `请求失败 (${res.status})`;
    throw new Error(message);
  }
  return body as T;
}

export function fetchCurrencies(signal?: AbortSignal): Promise<{ currencies: CurrencyMeta[] }> {
  return requestJson('/api/currencies', signal);
}

export function fetchRate(
  params: { from: string; to: string; date: string },
  signal?: AbortSignal,
): Promise<RateQuote> {
  const qs = new URLSearchParams({
    from: params.from,
    to: params.to,
    date: params.date,
  });
  return requestJson(`/api/rate?${qs.toString()}`, signal);
}

export function fetchHistory(
  params: { from: string; to: string; endDate: string; days?: number },
  signal?: AbortSignal,
): Promise<HistorySeries> {
  const qs = new URLSearchParams({
    from: params.from,
    to: params.to,
    endDate: params.endDate,
    days: String(params.days ?? 30),
  });
  return requestJson(`/api/history?${qs.toString()}`, signal);
}
