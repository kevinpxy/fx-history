import * as React from 'react';
import { DayPicker } from 'react-day-picker';
import { zhCN } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

export function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      locale={zhCN}
      showOutsideDays={showOutsideDays}
      captionLayout="dropdown"
      startMonth={new Date(1999, 0)}
      endMonth={new Date(new Date().getFullYear(), 11)}
      className={cn('p-3 text-sm tabular-nums', className)}
      classNames={{
        months: 'flex flex-col gap-3',
        month: 'flex flex-col gap-3',
        month_caption: 'flex items-center justify-between gap-2 px-1',
        caption_label: 'hidden',
        dropdowns: 'flex items-center gap-1.5',
        dropdown:
          'h-7 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs font-medium text-[var(--ink-primary)] cursor-pointer',
        nav: 'flex items-center gap-1',
        button_previous:
          'inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer',
        button_next:
          'inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-8 text-center text-[11px] font-medium text-[var(--ink-muted)] py-1',
        week: 'flex w-full mt-1',
        day: 'h-8 w-8 p-0 text-center text-xs',
        day_button:
          'h-8 w-8 rounded-md font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent',
        selected:
          '[&>button]:bg-[var(--bg-enamel)] [&>button]:text-[var(--ink-on-enamel)] [&>button]:hover:bg-[var(--bg-enamel-hover)]',
        today: '[&>button]:border [&>button]:border-[var(--accent-brass-text)]',
        outside: '[&>button]:text-[var(--ink-muted)] [&>button]:opacity-50',
        disabled: '[&>button]:opacity-30 [&>button]:cursor-not-allowed',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeft className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          ),
      }}
      {...props}
    />
  );
}
