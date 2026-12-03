import * as React from 'react';
import { Check, ChevronDown, Pin } from 'lucide-react';
import type { CurrencyMeta } from '@/lib/api';
import { cn } from '@/lib/utils';
import { CurrencyFlag } from './currency-flag';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from './ui/command';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface CurrencyPickerProps {
  value: string;
  currencies: readonly CurrencyMeta[];
  pinnedCodes: readonly string[];
  onChange: (code: string) => void;
  onTogglePin: (code: string) => void;
  ariaLabel: string;
}

export function CurrencyPicker({
  value,
  currencies,
  pinnedCodes,
  onChange,
  onTogglePin,
  ariaLabel,
}: CurrencyPickerProps) {
  const [open, setOpen] = React.useState(false);
  const current = currencies.find((c) => c.code === value);
  const pinnedSet = React.useMemo(() => new Set(pinnedCodes), [pinnedCodes]);

  const pinnedList = React.useMemo(
    () => currencies.filter((c) => pinnedSet.has(c.code)),
    [currencies, pinnedSet],
  );
  const otherList = React.useMemo(
    () => currencies.filter((c) => !pinnedSet.has(c.code)),
    [currencies, pinnedSet],
  );

  const renderItem = (currency: CurrencyMeta) => {
    const selected = currency.code === value;
    const pinned = pinnedSet.has(currency.code);
    return (
      <CommandItem
        key={currency.code}
        value={`${currency.code} ${currency.nameZh} ${currency.nameEn}`}
        onSelect={() => {
          onChange(currency.code);
          setOpen(false);
        }}
        className="justify-between"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <CurrencyFlag flagCode={currency.flagCode} code={currency.code} size="sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold tracking-tight text-[var(--ink-primary)]">
                {currency.code}
              </span>
              <span className="truncate text-xs text-[var(--ink-secondary)]">
                {currency.nameZh}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            title={pinned ? '取消置顶常用币种' : '置顶为常用币种'}
            aria-label={pinned ? `取消置顶 ${currency.code}` : `置顶 ${currency.code}`}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(currency.code);
            }}
            className={cn(
              'inline-flex h-6 w-6 items-center justify-center rounded-md transition-colors cursor-pointer',
              pinned
                ? 'text-[var(--accent-brass-text)] bg-[var(--accent-brass-bg)]'
                : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]',
            )}
          >
            <Pin className={cn('h-3.5 w-3.5', pinned && 'fill-current')} />
          </button>
          <span className="inline-flex h-5 w-5 items-center justify-center">
            {selected ? <Check className="h-4 w-4 text-[var(--bg-enamel)]" /> : null}
          </span>
        </div>
      </CommandItem>
    );
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--bg-ground)] px-2.5 py-1.5 text-base font-bold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] cursor-pointer"
        >
          <CurrencyFlag
            flagCode={current?.flagCode ?? ''}
            code={current?.code ?? value}
            size="md"
          />
          <span className="tracking-tight">{current?.code ?? value}</span>
          <ChevronDown className="h-4 w-4 text-[var(--ink-secondary)]" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="搜索代码或币种名（如 USD / 美元）" />
          <CommandList>
            <CommandEmpty>未找到匹配的币种</CommandEmpty>
            {pinnedList.length > 0 && (
              <CommandGroup heading="常用置顶">
                {pinnedList.map(renderItem)}
              </CommandGroup>
            )}
            <CommandGroup heading="全部币种">
              {otherList.map(renderItem)}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
