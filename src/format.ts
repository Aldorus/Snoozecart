import type { SnoozeCartItem } from '../modules/snoozecart-native';

const MINUTE = 60 * 1000;

/** "3 h 20 min", "12 min", or "now" when the time has passed. */
export function timeLeft(until: number, now = Date.now()): string {
  const ms = until - now;
  if (ms <= 0) return 'now';
  const totalMinutes = Math.ceil(ms / MINUTE);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

/** Price as hours of work, e.g. "≈ 2.7 h of work". Null when we lack the price or the rate. */
export function hoursOfWork(amount: number | null, hourlyRate: number | null): string | null {
  if (amount == null || !hourlyRate) return null;
  const hours = amount / hourlyRate;
  return `≈ ${hours < 10 ? hours.toFixed(1) : Math.round(hours)} h of work`;
}

/** Sum of what the user decided not to buy. Prices with no number are skipped. */
export function savedAmount(items: SnoozeCartItem[]): number {
  return items
    .filter((item) => item.status === 'dropped' && item.amount != null)
    .reduce((sum, item) => sum + (item.amount ?? 0), 0);
}

export function formatMoney(amount: number): string {
  return amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
