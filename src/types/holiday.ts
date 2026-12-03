import type { Currency } from './currency';

export type Destination = 'abroad' | 'domestic' | 'outsideEu';

/** Where the daily amount per person per night comes from. */
export type DailySource = 'eurostat' | 'custom' | 'day';

export interface DestinationOption {
  value: Destination;
  label: string;
  /** Short phrase for running text, e.g. "on trips abroad". */
  phrase: string;
  /** Eurostat 2025 "other expenditure" per person per night, in EUR. */
  dailyEur: number;
}

/**
 * Eurostat, tour_dem_extot, 2025: personal trips of 4+ nights, average expenditure per night
 * on everything except transport and accommodation (TRP_OTH), EU residents aged 15 and over.
 */
export const DESTINATIONS: DestinationOption[] = [
  { value: 'abroad', label: 'Abroad (any foreign country)', phrase: 'on trips abroad', dailyEur: 41.31 },
  { value: 'domestic', label: 'In my own country', phrase: 'on trips in their own country', dailyEur: 29.98 },
  { value: 'outsideEu', label: 'Outside the EU', phrase: 'on trips outside the EU', dailyEur: 43.63 },
];

export const EUROSTAT_SOURCE = {
  dataset: 'tour_dem_extot',
  year: 2025,
  url: 'https://ec.europa.eu/eurostat/databrowser/view/tour_dem_extot/default/table',
} as const;

export const DEFAULT_BUFFER_PERCENT = 15;

/** Prices for one ordinary holiday day, for one person. */
export interface DayPrices {
  coffee: number;
  lunch: number;
  dinner: number;
  activity: number;
}

/** Raw form values, as strings straight from the inputs. */
export interface FormValues {
  currency: Currency;
  destination: Destination;
  dailySource: DailySource;
  /** GBP per EUR 1, typed by the user. Only used when currency is GBP and the source is Eurostat. */
  gbpPerEur: string;
  customDaily: string;
  day: Record<keyof DayPrices, string>;
  nights: string;
  travellers: string;
  bufferPercent: string;
  /** Optional trip costs for the whole group; blank means not added. */
  flights: string;
  accommodation: string;
  /** Sinking fund (optional). */
  sinkingFund: boolean;
  /** Departure month as "YYYY-MM" (the value of an <input type="month">). */
  departureMonth: string;
}

/** Validated numbers, ready for the formula. */
export interface ValidInputs {
  currency: Currency;
  dailyAmount: number;
  nights: number;
  travellers: number;
  bufferPercent: number;
  /** Whole group; 0 when left blank. */
  flights: number;
  accommodation: number;
  sinkingFund: { months: number } | null;
}

export interface SpendingResult {
  /** daily x nights x travellers, before the buffer */
  base: number;
  buffer: number;
  total: number;
  perPerson: number;
}

export interface SinkingFundResult {
  tripTotal: number;
  months: number;
  monthly: number;
}
