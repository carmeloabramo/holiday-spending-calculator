import type { Currency } from '../types/currency';

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  EUR: '€',
  GBP: '£',
};

/**
 * Format a number as currency, e.g. "€665" or "£35.11"
 * @param amount - The amount to format
 * @param currency - EUR or GBP
 * @param decimals - Decimal places (default 0, for totals)
 */
export function formatCurrency(amount: number, currency: Currency, decimals: number = 0): string {
  const formatted = new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
  return `${CURRENCY_SYMBOLS[currency]}${formatted}`;
}

export function getCurrencySymbol(currency: Currency): string {
  return CURRENCY_SYMBOLS[currency];
}
