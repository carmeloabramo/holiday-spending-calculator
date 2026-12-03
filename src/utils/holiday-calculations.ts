import type { DayPrices, SinkingFundResult, SpendingResult } from '../types/holiday';

/**
 * Holiday spending money: daily amount x nights x travellers, plus a buffer.
 *
 * @param dailyAmount - Spending per person per night (excludes transport and accommodation)
 * @param nights - Number of nights away
 * @param travellers - Number of people
 * @param bufferPercent - Extra on top, as a percentage (15 means 15%)
 */
export function calculateSpendingMoney(
  dailyAmount: number,
  nights: number,
  travellers: number,
  bufferPercent: number
): SpendingResult {
  const base = dailyAmount * nights * travellers;
  const buffer = base * (bufferPercent / 100);
  const total = base + buffer;
  return { base, buffer, total, perPerson: total / travellers };
}

/** Daily amount per person built from the prices of one ordinary day. */
export function dailyFromDayPrices(prices: DayPrices): number {
  return prices.coffee + prices.lunch + prices.dinner + prices.activity;
}

/** Convert a EUR amount with the user's own rate (GBP per EUR 1). No live rates. */
export function convertEur(amountEur: number, ratePerEur: number): number {
  return amountEur * ratePerEur;
}

/**
 * Whole months from the current month to the departure month: July 2027 seen from
 * December 2026 is 7 monthly transfers. Zero or negative means the month is not in the future.
 */
export function monthsUntil(departureYear: number, departureMonth: number, today: Date): number {
  return (departureYear - today.getFullYear()) * 12 + (departureMonth - (today.getMonth() + 1));
}

/** Total trip cost: spending money plus the group's flights and accommodation. */
export function calculateTripTotal(spendingTotal: number, flights: number, accommodation: number): number {
  return spendingTotal + flights + accommodation;
}

/** Sinking fund: total trip cost divided by the months until departure. */
export function calculateSinkingFund(tripTotal: number, months: number): SinkingFundResult {
  return { tripTotal, months, monthly: tripTotal / months };
}
