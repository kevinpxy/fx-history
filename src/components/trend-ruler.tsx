import * as React from 'react';
import type { HistorySeries } from '@/lib/api';
import { formatRateNumber, formatShortZhDate } from '@/lib/format';
import { cn } from '@/lib/utils';

interface TrendRulerProps {
  series: HistorySeries | null;
  loading: boolean;
  error: string | null;
  activeDate: string | null;
  days: number;
  onChangeDays: (days: number) => void;
  onSelectDate: (isoDate: string) => void;
}

const PERIOD_OPTIONS = [
  { days: 30, label: '30日' },
  { days: 90, label: '90日' },
  { days: 365, label: '1年' },
];

const VIEW_W = 480;
const VIEW_H = 78;
const PAD_X = 8;
const PAD_TOP = 10;
const BASELINE_Y = 66;

export function TrendRuler({
  series,
  loading,
  error,
  activeDate,
  days,
  onChangeDays,
  onSelectDate,
}: TrendRulerProps) {
  const [focusedIndex, setFocusedIndex] = React.useState<number | null>(null);
  const points = series?.points ?? [];

  React.useEffect(() => {
    setFocusedIndex(null);
  }, [series]);

  const geometry = React.useMemo(() => {
    if (points.length === 0) return null;
    const minVal = Math.min(...points.map((p) => p.rate));
    const maxVal = Math.max(...points.map((p) => p.rate));
    const span = maxVal - minVal || Math.max(minVal * 0.002, 0.0001);

    const coords = points.map((p, idx) => {
      const x =
        points.length === 1
          ? VIEW_W / 2
          : PAD_X + (idx / (points.length - 1)) * (VIEW_W - PAD_X * 2);
      const y = PAD_TOP + (1 - (p.rate - minVal) / span) * (BASELINE_Y - PAD_TOP - 8);
      return { point: p, idx, x, y };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)} ${BASELINE_Y} L${coords[0].x.toFixed(1)} ${BASELINE_Y} Z`;

    return { coords, linePath, areaPath };
  }, [points]);

  const activeIndex = React.useMemo(() => {
    if (!geometry || geometry.coords.length === 0) return -1;
    if (focusedIndex !== null && focusedIndex >= 0 && focusedIndex < geometry.coords.length) {
      return focusedIndex;
    }
    if (activeDate) {
      const exactIdx = geometry.coords.findIndex((c) => c.point.date === activeDate);
      if (exactIdx !== -1) return exactIdx;
      let nearestIdx = geometry.coords.length - 1;
      for (const c of geometry.coords) {
        if (c.point.date <= activeDate) nearestIdx = c.idx;
      }
      return nearestIdx;
    }
    return geometry.coords.length - 1;
  }, [geometry, focusedIndex, activeDate]);

  const focusedCoord =
    geometry && activeIndex >= 0 ? geometry.coords[activeIndex] : null;

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!geometry || geometry.coords.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * VIEW_W;
    let best = geometry.coords[0];
    let bestDist = Math.abs(best.x - relX);
    for (const c of geometry.coords) {
      const d = Math.abs(c.x - relX);
      if (d < bestDist) {
        best = c;
        bestDist = d;
      }
    }
    setFocusedIndex(best.idx);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!geometry || geometry.coords.length === 0) return;
    const lastIdx = geometry.coords.length - 1;
    const current = activeIndex >= 0 ? activeIndex : lastIdx;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = Math.max(0, current - 1);
      setFocusedIndex(next);
      onSelectDate(geometry.coords[next].point.date);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = Math.min(lastIdx, current + 1);
      setFocusedIndex(next);
      onSelectDate(geometry.coords[next].point.date);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setFocusedIndex(0);
      onSelectDate(geometry.coords[0].point.date);
    } else if (e.key === 'End') {
      e.preventDefault();
      setFocusedIndex(lastIdx);
      onSelectDate(geometry.coords[lastIdx].point.date);
    } else if ((e.key === 'Enter' || e.key === ' ') && focusedCoord) {
      e.preventDefault();
      onSelectDate(focusedCoord.point.date);
    }
  };

  const tickStep = points.length > 60 ? Math.ceil(points.length / 28) : 1;

  return (
    <section
      aria-label="历史汇率走势刻尺"
      className="border-t border-[var(--border-subtle)] pt-4"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold text-[var(--ink-secondary)]">
            历史走势刻尺
          </h2>
          {focusedCoord && (
            <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-primary)] tabular-nums">
              {formatShortZhDate(focusedCoord.point.date)} · {formatRateNumber(focusedCoord.point.rate)}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="走势区间">
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.days}
              type="button"
              onClick={() => onChangeDays(opt.days)}
              className={cn(
                'rounded px-2 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer tabular-nums',
                days === opt.days
                  ? 'bg-[var(--bg-enamel)] text-[var(--ink-on-enamel)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-4 text-center text-xs text-[var(--ink-muted)]">
          {error}
        </div>
      ) : loading && !geometry ? (
        <div className="h-[78px] w-full animate-pulse rounded-lg bg-[var(--bg-subtle)]" />
      ) : geometry ? (
        <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div
            tabIndex={0}
            role="slider"
            aria-label={`近 ${days} 日汇率走势刻尺，使用左右方向键或点击切换历史日期`}
            aria-valuemin={0}
            aria-valuemax={Math.max(0, geometry.coords.length - 1)}
            aria-valuenow={Math.max(0, activeIndex)}
            aria-valuetext={
              focusedCoord
                ? `${focusedCoord.point.date}，汇率 ${formatRateNumber(focusedCoord.point.rate)}`
                : undefined
            }
            onKeyDown={handleKeyDown}
            onBlur={() => setFocusedIndex(null)}
            className="relative px-2.5 pt-2.5 pb-1.5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--bg-enamel)]"
          >
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="h-[78px] w-full cursor-crosshair select-none overflow-visible"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setFocusedIndex(null)}
              onClick={() => {
                if (focusedCoord) onSelectDate(focusedCoord.point.date);
              }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="fxTrendFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1C3B2F" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#1C3B2F" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              <line
                x1={PAD_X}
                y1={BASELINE_Y}
                x2={VIEW_W - PAD_X}
                y2={BASELINE_Y}
                stroke="#DCD7CA"
                strokeWidth="1"
              />

              {geometry.coords.map((c, idx) => {
                if (idx % tickStep !== 0 && idx !== geometry.coords.length - 1) return null;
                const isMajor = idx === 0 || idx === geometry.coords.length - 1 || idx % 5 === 0;
                const isActive = focusedCoord?.idx === idx;
                return (
                  <line
                    key={c.point.date}
                    x1={c.x}
                    y1={BASELINE_Y}
                    x2={c.x}
                    y2={BASELINE_Y + (isMajor ? 7 : 4)}
                    stroke={isActive ? '#965F10' : isMajor ? '#9CA59E' : '#D5D0C3'}
                    strokeWidth={isActive ? 1.5 : 1}
                  />
                );
              })}

              <path d={geometry.areaPath} fill="url(#fxTrendFill)" />
              <path
                d={geometry.linePath}
                fill="none"
                stroke="#1C3B2F"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
              />

              {focusedCoord && (
                <>
                  <g
                    className="reticle-glide"
                    style={{ transform: `translateX(${focusedCoord.x.toFixed(1)}px)` }}
                  >
                    <line
                      x1={0}
                      y1={4}
                      x2={0}
                      y2={BASELINE_Y}
                      stroke="#965F10"
                      strokeWidth="1.25"
                      strokeDasharray="3 3"
                    />
                  </g>
                  <g
                    className="reticle-glide"
                    style={{
                      transform: `translate(${focusedCoord.x.toFixed(1)}px, ${focusedCoord.y.toFixed(1)}px)`,
                    }}
                  >
                    <circle
                      cx={0}
                      cy={0}
                      r="4.5"
                      fill="#E9B95B"
                      stroke="#1C3B2F"
                      strokeWidth="2"
                    />
                  </g>
                </>
              )}
            </svg>

            <div className="mt-1 flex items-center justify-between px-1 text-[11px] text-[var(--ink-muted)] tabular-nums">
              <span>{series?.startDate ? formatShortZhDate(series.startDate) : ''}</span>
              <span className="text-[var(--ink-secondary)]">点击或方向键切换该日汇率</span>
              <span>{series?.endDate ? formatShortZhDate(series.endDate) : ''}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[#FAF8F3] py-2 text-center tabular-nums">
            <div>
              <div className="text-[11px] text-[var(--ink-muted)]">区间最低</div>
              <div className="mt-0.5 text-xs font-bold text-[var(--ink-primary)]">
                {series?.min ? formatRateNumber(series.min.rate) : '—'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--ink-muted)]">区间均值</div>
              <div className="mt-0.5 text-xs font-bold text-[var(--ink-primary)]">
                {series?.average ? formatRateNumber(series.average) : '—'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--ink-muted)]">区间最高</div>
              <div className="mt-0.5 text-xs font-bold text-[var(--ink-primary)]">
                {series?.max ? formatRateNumber(series.max.rate) : '—'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-4 text-center text-xs text-[var(--ink-muted)]">
          暂无该区间历史走势数据
        </div>
      )}
    </section>
  );
}
