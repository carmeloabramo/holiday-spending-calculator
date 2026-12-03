import type { DayPrices, FormValues, ValidInputs } from '../types/holiday';
import { DESTINATIONS } from '../types/holiday.ts';
import { convertEur, dailyFromDayPrices, monthsUntil } from './holiday-calculations.ts';

export type FieldErrors = Partial<Record<string, string>>;

export type ParseResult = { ok: true; inputs: ValidInputs } | { ok: false; errors: FieldErrors };

const DAY_FIELDS: (keyof DayPrices)[] = ['coffee', 'lunch', 'dinner', 'activity'];

/** Parse a number field; empty strings and non-numbers become NaN. */
function num(value: string): number {
  return value.trim() === '' ? NaN : Number(value);
}

/**
 * Turn raw form strings into validated numbers, or return one message per bad field.
 * `today` is a parameter so the departure-month check is testable.
 */
export function parseForm(form: FormValues, today: Date): ParseResult {
  const errors: FieldErrors = {};

  // Daily amount per person per night
  let dailyAmount = NaN;
  if (form.dailySource === 'eurostat') {
    const eur = DESTINATIONS.find((d) => d.value === form.destination)!.dailyEur;
    if (form.currency === 'EUR') {
      dailyAmount = eur;
    } else {
      const rate = num(form.gbpPerEur);
      if (!Number.isFinite(rate) || rate <= 0 || rate > 10) {
        errors.gbpPerEur = 'Enter your rate for EUR 1 in GBP (e.g. 0.85), or type your own daily amount';
      } else {
        dailyAmount = convertEur(eur, rate);
      }
    }
  } else if (form.dailySource === 'custom') {
    dailyAmount = num(form.customDaily);
    if (!Number.isFinite(dailyAmount) || dailyAmount <= 0 || dailyAmount > 10_000) {
      errors.customDaily = 'Daily amount must be more than 0 and at most 10,000';
    }
  } else {
    const prices = {} as DayPrices;
    for (const field of DAY_FIELDS) {
      const raw = form.day[field];
      const value = raw.trim() === '' ? 0 : Number(raw); // a blank line costs nothing
      if (!Number.isFinite(value) || value < 0 || value > 10_000) {
        errors[`day.${field}`] = 'Enter 0 or more';
      }
      prices[field] = value;
    }
    dailyAmount = dailyFromDayPrices(prices);
    if (!DAY_FIELDS.some((f) => errors[`day.${f}`]) && dailyAmount <= 0) {
      errors.day = 'Price at least one item of an ordinary day';
    }
  }

  const nights = num(form.nights);
  if (!Number.isInteger(nights) || nights < 1 || nights > 365) {
    errors.nights = 'Nights must be a whole number from 1 to 365';
  }

  const travellers = num(form.travellers);
  if (!Number.isInteger(travellers) || travellers < 1 || travellers > 50) {
    errors.travellers = 'Travellers must be a whole number from 1 to 50';
  }

  const bufferPercent = num(form.bufferPercent);
  if (!Number.isFinite(bufferPercent) || bufferPercent < 0 || bufferPercent > 50) {
    errors.bufferPercent = 'Buffer must be between 0% and 50%';
  }

  const optionalCost = (field: 'flights' | 'accommodation'): number => {
    const raw = form[field];
    const value = raw.trim() === '' ? 0 : Number(raw); // blank means not added
    if (!Number.isFinite(value) || value < 0 || value > 1_000_000) {
      errors[field] = 'Enter 0 or more, or leave blank';
    }
    return value;
  };
  const flights = optionalCost('flights');
  const accommodation = optionalCost('accommodation');

  let sinkingFund: ValidInputs['sinkingFund'] = null;
  if (form.sinkingFund) {
    const match = /^(\d{4})-(\d{2})$/.exec(form.departureMonth);
    let months = NaN;
    if (!match) {
      errors.departureMonth = 'Pick the month you leave';
    } else {
      months = monthsUntil(Number(match[1]), Number(match[2]), today);
      if (months < 1) errors.departureMonth = 'Pick a month after the current one';
      else if (months > 120) errors.departureMonth = 'Pick a month within the next 10 years';
    }
    sinkingFund = { months };
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    inputs: {
      currency: form.currency,
      dailyAmount,
      nights,
      travellers,
      bufferPercent,
      flights,
      accommodation,
      sinkingFund,
    },
  };
}
