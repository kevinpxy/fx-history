import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums',
  {
    variants: {
      variant: {
        live: 'bg-[#285443] text-[#DFF5E9] border border-[#3B715C]',
        history: 'bg-[var(--accent-brass)] text-[var(--accent-brass-ink)]',
        muted: 'bg-[var(--bg-subtle)] text-[var(--ink-secondary)]',
        warning: 'bg-[var(--accent-brass-bg)] text-[var(--accent-brass-text)] border border-[var(--accent-brass-border)]',
      },
    },
    defaultVariants: {
      variant: 'muted',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
