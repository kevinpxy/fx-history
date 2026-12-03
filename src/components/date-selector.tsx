import * as React from 'react';
import { Calendar as CalendarIcon, ChevronDown, Info } from 'lucide-react';
import {
  formatZhDate,
  isoToLocalDate,
  localDateToIso,
  shiftIsoDays,
} from '@/lib/format';
import { cn } from '@/lib/utils';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface DateSelectorProps {
  selectedDate: string; // 'latest' or 'YYYY-MM-DD'
  effectiveDate: string | null;
  latestDate: string | null;
  isFallbackDate: boolean;
  onSelectDate: (date: string) => void;
}

export function DateSelector({
  selectedDate,
  effectiveDate,
  latestDate,
  isFallbackDate,
  onSelectDate,
}: DateSelectorProps) {
  const [open, setOpen] = React.useState(false);

  const anchorDate = latestDate ?? effectiveDate ?? localDateToIso(new Date());
  const displayIso = selectedDate === 'latest' ? (effectiveDate ?? anchorDate) : selectedDate;
  const maxLocalDate = isoToLocalDate(anchorDate) ?? new Date();
  const minLocalDate = new Date(1999, 0, 4);
  const calendarDate = isoToLocalDate(displayIso);

  const quickPresets = React.useMemo(
    () => [
      { key: 'latest', label: '今日', value: 'latest' },
      { key: '7d', label: '7天前', value: shiftIsoDays(anchorDate, -7) },
      { key: '30d', label: '30天前', value: shiftIsoDays(anchorDate, -30) },
      { key: '1y', label: '1年前', value: shiftIsoDays(anchorDate, -365) },
    ],
    [anchorDate],
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2.5 transition-colors focus-within:border-[var(--bg-enamel)]">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              aria-label="选择汇率查询日期"
              className="inline-flex min-w-0 items-center gap-2.5 text-left text-[15px] font-semibold text-[var(--ink-primary)] hover:text-[var(--bg-enamel)] cursor-pointer tabular-nums"
            >
              <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--bg-enamel)]" />
              <span className="truncate">{formatZhDate(displayIso)}</span>
              <ChevronDown className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-0">
            <Calendar
              mode="single"
              selected={calendarDate}
              defaultMonth={calendarDate ?? maxLocalDate}
              disabled={{ before: minLocalDate, after: maxLocalDate }}
              onSelect={(day) => {
                if (!day) return;
                const picked = localDateToIso(day);
                onSelectDate(picked >= anchorDate ? 'latest' : picked);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>

        <div className="flex items-center gap-1">
          {quickPresets.map((preset) => {
            const active =
              preset.value === 'latest'
                ? selectedDate === 'latest'
                : selectedDate === preset.value;
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => onSelectDate(preset.value)}
                className={cn(
                  'rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer tabular-nums',
                  active
                    ? preset.value === 'latest'
                      ? 'bg-[var(--bg-enamel)] text-[var(--ink-on-enamel)]'
                      : 'bg-[var(--accent-ochre-solid)] text-[var(--accent-ochre-ink)]'
                    : 'bg-[var(--bg-ground)] text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]',
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {isFallbackDate && effectiveDate && selectedDate !== 'latest' && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--accent-brass-border)] bg-[var(--accent-brass-bg)] px-3 py-1.5 text-xs text-[var(--accent-brass-text)] tabular-nums">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>
            {formatZhDate(selectedDate)} 为休市日，已自动采用最近交易日 {formatZhDate(effectiveDate)} 报价
          </span>
        </div>
      )}
    </div>
  );
}
