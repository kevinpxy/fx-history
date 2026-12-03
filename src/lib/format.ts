export function sanitizeAmountInput(raw: string): string {
  const cleaned = raw.replace(/,/g, '').replace(/[^\d.]/g, '');
  const parts = cleaned.split('.');
  if (parts.length <= 1) return cleaned;
  return `${parts[0]}.${parts.slice(1).join('')}`;
}

export function parseAmount(raw: string): number {
  const num = Number(raw.replace(/,/g, ''));
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function formatConvertedAmount(value: number, decimals: number): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const precision = value > 0 && value < 0.01 ? 4 : decimals;
  const fixed = value.toFixed(precision);
  return fixed.replace(/\.00$/, '').replace(/(\.\d*?[1-9])0+$/, '$1');
}

export function formatRateNumber(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return '—';
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  if (rate >= 0.01) return rate.toFixed(5);
  return rate.toFixed(6);
}

export function formatZhDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return `${year}年${month}月${day}日`;
}

export function formatShortZhDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${Number(match[2])}月${Number(match[3])}日`;
}

export function isoToLocalDate(iso: string): Date | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return undefined;
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function localDateToIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shiftIsoDays(iso: string, deltaDays: number): string {
  const dt = isoToLocalDate(iso);
  if (!dt) return iso;
  dt.setDate(dt.getDate() + deltaDays);
  return localDateToIso(dt);
}
