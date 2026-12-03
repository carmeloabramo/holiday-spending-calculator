import type { ReactNode } from 'react';
import type { DailySource, DayPrices, Destination, FormValues } from '../types/holiday';
import { DESTINATIONS } from '../types/holiday';
import type { FieldErrors } from '../utils/validation';
import { formatCurrency, getCurrencySymbol } from '../utils/formatting';
import { CurrencySelector } from './CurrencySelector';

interface HolidayFormProps {
  values: FormValues;
  errors: FieldErrors;
  onChange: (values: FormValues) => void;
  onReset: () => void;
}

const inputClass = (hasError: boolean) =>
  `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${
    hasError ? 'border-error' : 'border-gray-300'
  }`;

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  step?: string;
  hint?: ReactNode;
  className?: string;
}

function NumberField({ id, label, value, onChange, error, step = '1', hint, className = 'mb-4' }: NumberFieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <input
        type="number"
        inputMode="decimal"
        id={id}
        value={value}
        min="0"
        step={step}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass(Boolean(error))}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="text-error text-sm mt-1">
          {error}
        </p>
      )}
      {hint && !error && <p className="text-sm text-gray-500 mt-1">{hint}</p>}
    </div>
  );
}

const DAILY_SOURCES: { value: DailySource; label: string }[] = [
  { value: 'eurostat', label: 'Use the European average' },
  { value: 'custom', label: 'Type my own daily amount' },
  { value: 'day', label: 'Price one ordinary day' },
];

const DAY_ITEMS: { key: keyof DayPrices; label: string }[] = [
  { key: 'coffee', label: 'Coffee' },
  { key: 'lunch', label: 'Lunch' },
  { key: 'dinner', label: 'Dinner' },
  { key: 'activity', label: 'One paid activity' },
];

export function HolidayForm({ values, errors, onChange, onReset }: HolidayFormProps) {
  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => onChange({ ...values, [key]: value });
  const symbol = getCurrencySymbol(values.currency);
  const destination = DESTINATIONS.find((d) => d.value === values.destination)!;

  return (
    <form onSubmit={(e) => e.preventDefault()} className="bg-white p-6 rounded-lg shadow-md" noValidate>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Your trip</h2>

      <CurrencySelector value={values.currency} onChange={(c) => set('currency', c)} />

      <div className="mb-4">
        <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">
          Where are you going?
        </label>
        <select
          id="destination"
          value={values.destination}
          onChange={(e) => set('destination', e.target.value as Destination)}
          className={inputClass(false)}
        >
          {DESTINATIONS.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <NumberField
          id="nights"
          label="Nights"
          value={values.nights}
          onChange={(v) => set('nights', v)}
          error={errors.nights}
        />
        <NumberField
          id="travellers"
          label="Travellers"
          value={values.travellers}
          onChange={(v) => set('travellers', v)}
          error={errors.travellers}
        />
      </div>

      <fieldset className="mb-4 border border-gray-200 rounded-md p-4">
        <legend className="text-sm font-medium text-gray-700 px-1">Daily spending per person</legend>
        <p className="text-sm text-gray-500 mb-3">
          Food, drinks, activities, shopping and local transport. Not flights or accommodation.
        </p>
        <div className="space-y-2 mb-3">
          {DAILY_SOURCES.map((s) => (
            <label key={s.value} className="flex items-center gap-2 text-sm text-gray-800">
              <input
                type="radio"
                name="dailySource"
                value={s.value}
                checked={values.dailySource === s.value}
                onChange={() => set('dailySource', s.value)}
                className="accent-primary"
              />
              {s.label}
            </label>
          ))}
        </div>

        {values.dailySource === 'eurostat' && (
          <div className="bg-gray-50 rounded-md p-3 text-sm text-gray-700">
            <p>
              EU residents spent <strong>{formatCurrency(destination.dailyEur, 'EUR', 2)}</strong> per person per
              night {destination.phrase} in 2025.
            </p>
            {values.currency === 'GBP' && (
              <NumberField
                id="gbpPerEur"
                label="Your exchange rate: €1 = £"
                value={values.gbpPerEur}
                onChange={(v) => set('gbpPerEur', v)}
                error={errors.gbpPerEur}
                step="0.01"
                className="mt-3"
                hint="Check your bank or card provider's rate. This tool does not fetch live rates."
              />
            )}
          </div>
        )}

        {values.dailySource === 'custom' && (
          <NumberField
            id="customDaily"
            label={`Amount per person per night (${symbol})`}
            value={values.customDaily}
            onChange={(v) => set('customDaily', v)}
            error={errors.customDaily}
            step="0.01"
            className=""
          />
        )}

        {values.dailySource === 'day' && (
          <div>
            <p className="text-sm text-gray-600 mb-2">Prices for one person ({symbol}). Leave blank to skip.</p>
            <div className="grid grid-cols-2 gap-x-4">
              {DAY_ITEMS.map((item) => (
                <NumberField
                  key={item.key}
                  id={`day-${item.key}`}
                  label={item.label}
                  value={values.day[item.key]}
                  onChange={(v) => set('day', { ...values.day, [item.key]: v })}
                  error={errors[`day.${item.key}`]}
                  step="0.5"
                  className="mb-3"
                />
              ))}
            </div>
            {errors.day && <p className="text-error text-sm">{errors.day}</p>}
          </div>
        )}
      </fieldset>

      <NumberField
        id="bufferPercent"
        label="Buffer (%)"
        value={values.bufferPercent}
        onChange={(v) => set('bufferPercent', v)}
        error={errors.bufferPercent}
        hint="For the taxi when the bus doesn't come, or the museum you hadn't planned."
      />

      <fieldset className="mb-4 border border-gray-200 rounded-md p-4">
        <legend className="text-sm font-medium text-gray-700 px-1">Flights and hotel (optional)</legend>
        <p className="text-sm text-gray-500 mb-3">
          For the whole group ({symbol}). Add them to see the total trip cost.
        </p>
        <div className="grid grid-cols-2 gap-x-4">
          <NumberField
            id="flights"
            label="Flights or travel"
            value={values.flights}
            onChange={(v) => set('flights', v)}
            error={errors.flights}
            className="mb-0"
          />
          <NumberField
            id="accommodation"
            label="Hotel or rental"
            value={values.accommodation}
            onChange={(v) => set('accommodation', v)}
            error={errors.accommodation}
            className="mb-0"
          />
        </div>
      </fieldset>

      <div className="mb-6 border-t pt-4">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
          <input
            type="checkbox"
            checked={values.sinkingFund}
            onChange={(e) => set('sinkingFund', e.target.checked)}
            className="accent-primary"
          />
          Plan a monthly saving for the whole trip (sinking fund)
        </label>
        {values.sinkingFund && (
          <div className="mt-4">
            <div>
              <label htmlFor="departureMonth" className="block text-sm font-medium text-gray-700 mb-1">
                Month you leave
              </label>
              <input
                type="month"
                id="departureMonth"
                value={values.departureMonth}
                onChange={(e) => set('departureMonth', e.target.value)}
                className={inputClass(Boolean(errors.departureMonth))}
                aria-invalid={Boolean(errors.departureMonth)}
              />
              {errors.departureMonth && <p className="text-error text-sm mt-1">{errors.departureMonth}</p>}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onReset}
        className="w-full px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
      >
        Reset
      </button>
    </form>
  );
}
