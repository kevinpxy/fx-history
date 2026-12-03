import * as React from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  HelpCircle,
  History,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  fetchCurrencies,
  fetchHistory,
  fetchRate,
  type CurrencyMeta,
  type HistorySeries,
  type RateQuote,
} from '@/lib/api';
import {
  formatConvertedAmount,
  formatRateNumber,
  formatZhDate,
  parseAmount,
  sanitizeAmountInput,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { CurrencyFlag } from '@/components/currency-flag';
import { CurrencyPicker } from '@/components/currency-picker';
import { DateSelector } from '@/components/date-selector';
import { TrendRuler } from '@/components/trend-ruler';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const PINNED_STORAGE_KEY = 'fx-history:pinned-currencies';
const DEFAULT_PINNED = ['USD', 'CNY', 'EUR', 'JPY', 'GBP', 'HKD'];

const FALLBACK_CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', nameZh: '美元', nameEn: 'US Dollar', symbol: '$', flagCode: 'us', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'CNY', nameZh: '人民币', nameEn: 'Chinese Yuan', symbol: '¥', flagCode: 'cn', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'EUR', nameZh: '欧元', nameEn: 'Euro', symbol: '€', flagCode: 'eu', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'JPY', nameZh: '日元', nameEn: 'Japanese Yen', symbol: '¥', flagCode: 'jp', decimals: 0, ecbSupported: true, defaultPinned: true },
  { code: 'GBP', nameZh: '英镑', nameEn: 'British Pound', symbol: '£', flagCode: 'gb', decimals: 2, ecbSupported: true, defaultPinned: true },
  { code: 'HKD', nameZh: '港币', nameEn: 'Hong Kong Dollar', symbol: 'HK$', flagCode: 'hk', decimals: 2, ecbSupported: true, defaultPinned: true },
];

type EditSide = 'from' | 'to';

function loadPinned(): string[] {
  try {
    const raw = localStorage.getItem(PINNED_STORAGE_KEY);
    if (!raw) return DEFAULT_PINNED;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every((x) => typeof x === 'string')) {
      return parsed.slice(0, 8);
    }
  } catch {
    // Ignore storage read failures.
  }
  return DEFAULT_PINNED;
}

export function App() {
  const [currencies, setCurrencies] = React.useState<CurrencyMeta[]>(FALLBACK_CURRENCIES);
  const [pinnedCodes, setPinnedCodes] = React.useState<string[]>(loadPinned);

  const [fromCurrency, setFromCurrency] = React.useState('USD');
  const [toCurrency, setToCurrency] = React.useState('CNY');
  const [activeSide, setActiveSide] = React.useState<EditSide>('from');
  const [fromAmount, setFromAmount] = React.useState('1');
  const [toAmount, setToAmount] = React.useState('');

  const [selectedDate, setSelectedDate] = React.useState<string>('latest');
  const [latestKnownDate, setLatestKnownDate] = React.useState<string | null>(null);

  const [quote, setQuote] = React.useState<RateQuote | null>(null);
  const [rateLoading, setRateLoading] = React.useState(true);
  const [rateError, setRateError] = React.useState<string | null>(null);

  const [trendDays, setTrendDays] = React.useState(30);
  const [history, setHistory] = React.useState<HistorySeries | null>(null);
  const [historyLoading, setHistoryLoading] = React.useState(false);
  const [historyError, setHistoryError] = React.useState<string | null>(null);

  const [swapSpin, setSwapSpin] = React.useState(false);
  const [refreshNonce, setRefreshNonce] = React.useState(0);

  const isMacDesktop = window.fxDesktop?.platform === 'darwin';

  const fromMeta = React.useMemo(
    () => currencies.find((c) => c.code === fromCurrency) ?? FALLBACK_CURRENCIES[0],
    [currencies, fromCurrency],
  );
  const toMeta = React.useMemo(
    () => currencies.find((c) => c.code === toCurrency) ?? FALLBACK_CURRENCIES[1],
    [currencies, toCurrency],
  );

  React.useEffect(() => {
    const controller = new AbortController();
    fetchCurrencies(controller.signal)
      .then((res) => {
        if (res.currencies.length > 0) setCurrencies(res.currencies);
      })
      .catch(() => {
        // Fallback currency catalog stays usable if server is booting.
      });
    return () => controller.abort();
  }, []);

  React.useEffect(() => {
    try {
      localStorage.setItem(PINNED_STORAGE_KEY, JSON.stringify(pinnedCodes));
    } catch {
      // Ignore storage quota errors.
    }
  }, [pinnedCodes]);

  React.useEffect(() => {
    const controller = new AbortController();
    setRateLoading(true);
    setRateError(null);

    fetchRate({ from: fromCurrency, to: toCurrency, date: selectedDate }, controller.signal)
      .then((data) => {
        setQuote(data);
        if (data.todayDate) {
          setLatestKnownDate(data.todayDate);
        } else if (data.isLatest) {
          setLatestKnownDate(data.effectiveDate);
        }
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setRateError(err instanceof Error ? err.message : '汇率加载失败');
      })
      .finally(() => {
        if (!controller.signal.aborted) setRateLoading(false);
      });

    return () => controller.abort();
  }, [fromCurrency, toCurrency, selectedDate, refreshNonce]);

  // Recalculate opposite field whenever rate or currency precision updates.
  React.useEffect(() => {
    if (!quote) return;
    if (activeSide === 'from') {
      const numeric = parseAmount(fromAmount);
      setToAmount(fromAmount === '' ? '' : formatConvertedAmount(numeric * quote.rate, toMeta.decimals));
    } else {
      const numeric = parseAmount(toAmount);
      setFromAmount(toAmount === '' ? '' : formatConvertedAmount(numeric * quote.inverseRate, fromMeta.decimals));
    }
  }, [quote, activeSide, fromAmount, toAmount, fromMeta.decimals, toMeta.decimals]);

  // Fetch historical trend anchored on the latest available date (or chosen date if older than window).
  const trendEndDate = React.useMemo(() => {
    if (selectedDate === 'latest') return latestKnownDate ?? 'latest';
    if (latestKnownDate && selectedDate < latestKnownDate) {
      // Keep the selected date visible inside the window
      const latestMs = Date.parse(`${latestKnownDate}T00:00:00Z`);
      const selMs = Date.parse(`${selectedDate}T00:00:00Z`);
      const diffDays = (latestMs - selMs) / (24 * 60 * 60 * 1000);
      if (diffDays > trendDays - 2) {
        return selectedDate;
      }
      return latestKnownDate;
    }
    return selectedDate;
  }, [selectedDate, latestKnownDate, trendDays]);

  React.useEffect(() => {
    const controller = new AbortController();
    setHistoryLoading(true);
    setHistoryError(null);

    fetchHistory(
      { from: fromCurrency, to: toCurrency, endDate: trendEndDate, days: trendDays },
      controller.signal,
    )
      .then((data) => setHistory(data))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setHistoryError(err instanceof Error ? err.message : '走势加载失败');
      })
      .finally(() => {
        if (!controller.signal.aborted) setHistoryLoading(false);
      });

    return () => controller.abort();
  }, [fromCurrency, toCurrency, trendEndDate, trendDays, refreshNonce]);

  const handleFromInput = (raw: string) => {
    const next = sanitizeAmountInput(raw);
    setActiveSide('from');
    setFromAmount(next);
    if (!quote) return;
    if (next === '') {
      setToAmount('');
    } else {
      setToAmount(formatConvertedAmount(parseAmount(next) * quote.rate, toMeta.decimals));
    }
  };

  const handleToInput = (raw: string) => {
    const next = sanitizeAmountInput(raw);
    setActiveSide('to');
    setToAmount(next);
    if (!quote) return;
    if (next === '') {
      setFromAmount('');
    } else {
      setFromAmount(formatConvertedAmount(parseAmount(next) * quote.inverseRate, fromMeta.decimals));
    }
  };

  const handleSwap = () => {
    setSwapSpin((s) => !s);
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setActiveSide('from');
  };

  const handleTogglePin = (code: string) => {
    setPinnedCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length > 2 ? prev.filter((c) => c !== code) : prev;
      }
      return [...prev.slice(0, 7), code];
    });
  };

  const handleQuickPinSelect = (code: string) => {
    if (activeSide === 'from') {
      if (code === toCurrency) {
        handleSwap();
      } else {
        setFromCurrency(code);
      }
    } else {
      if (code === fromCurrency) {
        handleSwap();
      } else {
        setToCurrency(code);
      }
    }
  };

  const isHistoricalMode = quote ? !quote.isLatest : selectedDate !== 'latest';
  const pinnedMetas = React.useMemo(
    () =>
      pinnedCodes
        .map((code) => currencies.find((c) => c.code === code))
        .filter((c): c is CurrencyMeta => Boolean(c)),
    [pinnedCodes, currencies],
  );

  return (
    <TooltipProvider delayDuration={180}>
      <div className="min-h-screen bg-[var(--bg-ground)] text-[var(--ink-primary)] flex flex-col">
        <header
          className={cn(
            'app-drag bg-[var(--bg-enamel)] text-[var(--ink-on-enamel)] px-4 sm:px-6 pb-5 transition-colors',
            isMacDesktop ? 'pt-9' : 'pt-5',
          )}
        >
          <div className="mx-auto max-w-[560px]">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold tracking-wide text-[var(--ink-on-enamel-muted)]">
                <span>汇见</span>
                <span aria-hidden="true" className="opacity-45">/</span>
                <span>中间市场汇率</span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label="中间市场汇率说明"
                      className="app-no-drag inline-flex h-5 w-5 items-center justify-center rounded-full text-[var(--ink-on-enamel-muted)] hover:bg-white/10 hover:text-white cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>
                    中间市场汇率取自银行间买入与卖出价中位参考值，不含银行加点或换汇手续费。主流币种优先采用欧洲央行历史数据（1999年起），其余币种由全球公开汇率源补齐。
                  </TooltipContent>
                </Tooltip>
              </div>

              <div className="app-no-drag flex shrink-0 items-center gap-1.5 whitespace-nowrap">
                {isHistoricalMode ? (
                  <button
                    key="stamp-history"
                    type="button"
                    onClick={() => setSelectedDate('latest')}
                    title="点击返回今日最新汇率"
                    className="stamp-transition inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--accent-brass)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-brass-ink)] hover:bg-[#E1AE4A] cursor-pointer tabular-nums"
                  >
                    <History className="h-3 w-3 shrink-0" />
                    <span>历史 · {quote?.effectiveDate ?? selectedDate}</span>
                    <RotateCcw className="h-3 w-3 shrink-0 opacity-80" />
                  </button>
                ) : (
                  <Badge key="stamp-live" variant="live" className="stamp-transition whitespace-nowrap">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7EE0AE]" />
                    <span>最新报价 · {quote?.effectiveDate ?? '同步中'}</span>
                  </Badge>
                )}

                <button
                  type="button"
                  onClick={() => setRefreshNonce((n) => n + 1)}
                  aria-label="刷新当前汇率"
                  title="刷新汇率"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[var(--ink-on-enamel-muted)] hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <RefreshCw className={cn('h-3.5 w-3.5', rateLoading && 'animate-spin')} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-[26px] leading-tight font-bold tracking-[-0.02em] text-white tabular-nums">
                {quote ? (
                  <>
                    1 {quote.from} = {formatRateNumber(quote.rate)} {quote.to}
                  </>
                ) : rateLoading ? (
                  <span className="inline-block h-7 w-56 animate-pulse rounded bg-white/15 align-middle" />
                ) : (
                  <span>1 {fromCurrency} = — {toCurrency}</span>
                )}
              </h1>

              {quote && isHistoricalMode && quote.changePctVsToday !== null && (
                <span
                  className={cn(
                    'text-xs font-semibold tabular-nums',
                    quote.changePctVsToday >= 0
                      ? 'text-[var(--state-positive-on-dark)]'
                      : 'text-[var(--state-negative-on-dark)]',
                  )}
                >
                  较今日 {quote.changePctVsToday >= 0 ? '+' : ''}
                  {quote.changePctVsToday.toFixed(2)}%
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-on-enamel-muted)] tabular-nums">
              <span>
                {quote
                  ? `反向参考 1 ${quote.to} = ${formatRateNumber(quote.inverseRate)} ${quote.from}`
                  : '正在同步公开中间市场汇率'}
              </span>
              <span>
                {quote
                  ? `${quote.sourceLabel}${quote.stale ? ' · 离线缓存' : quote.cached ? ' · 已缓存' : ''}`
                  : ''}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col gap-4 px-4 sm:px-6 py-5">
          {rateError && (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 rounded-xl border border-[#DFB1A9] bg-[#FDF1EE] px-3.5 py-2.5 text-xs text-[#8D2818]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{rateError}</span>
              </div>
              <button
                type="button"
                onClick={() => setRefreshNonce((n) => n + 1)}
                className="shrink-0 font-semibold underline underline-offset-2 cursor-pointer"
              >
                重试
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="常用置顶币种">
            {pinnedMetas.map((cur) => {
              const targetCode = activeSide === 'from' ? fromCurrency : toCurrency;
              const isSelected = cur.code === targetCode;
              return (
                <button
                  key={cur.code}
                  type="button"
                  onClick={() => handleQuickPinSelect(cur.code)}
                  title={`将${activeSide === 'from' ? '源币种' : '目标币种'}切换为 ${cur.nameZh}`}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-[var(--bg-enamel)] text-[var(--ink-on-enamel)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--ink-primary)] hover:bg-[#DFDACB]',
                  )}
                >
                  <CurrencyFlag flagCode={cur.flagCode} code={cur.code} size="xs" />
                  <span>{cur.code}</span>
                </button>
              );
            })}
          </div>

          <section aria-label="双向汇率换算" className="relative flex flex-col gap-2.5">
            <div
              className={cn(
                'rounded-xl border bg-[var(--bg-surface)] px-4 pt-2.5 pb-3.5 transition-colors',
                activeSide === 'from'
                  ? 'border-[var(--bg-enamel)] ring-2 ring-[#1C3B2F]/12'
                  : 'border-[var(--border-strong)] hover:border-[#9FA69E]',
              )}
            >
              <label
                htmlFor="amount-from"
                className="mb-2 flex items-center justify-between text-xs font-semibold text-[var(--ink-secondary)]"
              >
                <span>金额</span>
                <span className="font-normal text-[var(--ink-muted)]">{fromMeta.nameZh}</span>
              </label>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
                  <span className="text-lg font-semibold text-[var(--ink-muted)] select-none">
                    {fromMeta.symbol}
                  </span>
                  <input
                    id="amount-from"
                    type="text"
                    inputMode="decimal"
                    value={fromAmount}
                    onFocus={() => setActiveSide('from')}
                    onChange={(e) => handleFromInput(e.target.value)}
                    placeholder="0"
                    className="w-full min-w-0 bg-transparent text-[28px] leading-none font-bold tracking-[-0.02em] text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)] tabular-nums"
                  />
                </div>
                <CurrencyPicker
                  value={fromCurrency}
                  currencies={currencies}
                  pinnedCodes={pinnedCodes}
                  onChange={(code) => {
                    if (code === toCurrency) {
                      handleSwap();
                    } else {
                      setFromCurrency(code);
                    }
                  }}
                  onTogglePin={handleTogglePin}
                  ariaLabel="选择源币种"
                />
              </div>
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="互换源币种与目标币种"
                title="互换币种"
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[var(--bg-ground)] bg-[var(--bg-enamel)] text-[var(--ink-on-enamel)] transition-transform duration-200 hover:bg-[var(--bg-enamel-hover)] active:scale-95 cursor-pointer"
              >
                <ArrowUpDown
                  className={cn(
                    'h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]',
                    swapSpin && 'rotate-180',
                  )}
                />
              </button>
            </div>

            <div
              className={cn(
                'rounded-xl border bg-[var(--bg-surface)] px-4 pt-2.5 pb-3.5 transition-colors',
                activeSide === 'to'
                  ? 'border-[var(--bg-enamel)] ring-2 ring-[#1C3B2F]/12'
                  : 'border-[var(--border-strong)] hover:border-[#9FA69E]',
              )}
            >
              <label
                htmlFor="amount-to"
                className="mb-2 flex items-center justify-between text-xs font-semibold text-[var(--ink-secondary)]"
              >
                <span>换算为</span>
                <span className="font-normal text-[var(--ink-muted)]">{toMeta.nameZh}</span>
              </label>
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-baseline gap-1.5">
                  <span className="text-lg font-semibold text-[var(--ink-muted)] select-none">
                    {toMeta.symbol}
                  </span>
                  <input
                    id="amount-to"
                    type="text"
                    inputMode="decimal"
                    value={toAmount}
                    onFocus={() => setActiveSide('to')}
                    onChange={(e) => handleToInput(e.target.value)}
                    placeholder="0"
                    className="w-full min-w-0 bg-transparent text-[28px] leading-none font-bold tracking-[-0.02em] text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-muted)] tabular-nums"
                  />
                </div>
                <CurrencyPicker
                  value={toCurrency}
                  currencies={currencies}
                  pinnedCodes={pinnedCodes}
                  onChange={(code) => {
                    if (code === fromCurrency) {
                      handleSwap();
                    } else {
                      setToCurrency(code);
                    }
                  }}
                  onTogglePin={handleTogglePin}
                  ariaLabel="选择目标币种"
                />
              </div>
            </div>
          </section>

          <DateSelector
            selectedDate={selectedDate}
            effectiveDate={quote?.effectiveDate ?? null}
            latestDate={latestKnownDate}
            isFallbackDate={Boolean(quote?.isFallbackDate)}
            onSelectDate={setSelectedDate}
          />

          <TrendRuler
            series={history}
            loading={historyLoading}
            error={historyError}
            activeDate={quote?.effectiveDate ?? (selectedDate === 'latest' ? latestKnownDate : selectedDate)}
            days={trendDays}
            onChangeDays={setTrendDays}
            onSelectDate={(iso) => {
              if (latestKnownDate && iso >= latestKnownDate) {
                setSelectedDate('latest');
              } else {
                setSelectedDate(iso);
              }
            }}
          />

          <footer className="mt-auto flex items-center justify-between pt-1 text-[11px] text-[var(--ink-muted)] tabular-nums">
            <span>
              {quote
                ? `生效报价日：${formatZhDate(quote.effectiveDate)}`
                : '本地 Node.js 缓存服务就绪'}
            </span>
            <span>支持 1999 年起主流币种历史查询</span>
          </footer>
        </main>
      </div>
    </TooltipProvider>
  );
}

export default App;
