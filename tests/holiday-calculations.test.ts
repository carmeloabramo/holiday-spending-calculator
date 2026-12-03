// Run with: npm test (Node 22.6+ strips the TypeScript types itself; no extra dependency)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSinkingFund,
  calculateSpendingMoney,
  calculateTripTotal,
  dailyFromDayPrices,
  monthsUntil,
} from '../src/utils/holiday-calculations.ts';
import { parseForm } from '../src/utils/validation.ts';
import type { FormValues } from '../src/types/holiday.ts';

const close = (actual: number, expected: number, label: string) =>
  assert.ok(Math.abs(actual - expected) < 0.005, `${label}: got ${actual.toFixed(4)}, expected ${expected.toFixed(4)}`);

const DEC_2026 = new Date(2026, 11, 3);

const baseForm: FormValues = {
  currency: 'EUR',
  destination: 'abroad',
  dailySource: 'eurostat',
  gbpPerEur: '',
  customDaily: '',
  day: { coffee: '', lunch: '', dinner: '', activity: '' },
  nights: '7',
  travellers: '2',
  bufferPercent: '15',
  flights: '',
  accommodation: '',
  sinkingFund: false,
  departureMonth: '',
};

test('worked example from the article: EUR 41.31 x 7 nights x 2 people + 15%', () => {
  const r = calculateSpendingMoney(41.31, 7, 2, 15);
  close(r.base, 578.34, 'base');
  close(r.buffer, 86.751, 'buffer');
  close(r.total, 665.091, 'total');
  close(r.perPerson, 332.5455, 'per person');
});

test('zero buffer returns daily x nights x travellers', () => {
  assert.equal(calculateSpendingMoney(30, 10, 3, 0).total, 900);
});

test('ordinary day adds the four items', () => {
  assert.equal(dailyFromDayPrices({ coffee: 3.5, lunch: 15, dinner: 30, activity: 20 }), 68.5);
});

test('months until departure counts from the current month', () => {
  assert.equal(monthsUntil(2027, 7, DEC_2026), 7);
  assert.equal(monthsUntil(2027, 10, DEC_2026), 10);
  assert.equal(monthsUntil(2026, 12, DEC_2026), 0);
});

test('trip total adds flights and accommodation to spending money', () => {
  assert.equal(calculateTripTotal(665, 400, 900), 1965);
  assert.equal(calculateTripTotal(665, 0, 0), 665);
});

test('sinking fund: article example, EUR 2,480 over ten months is EUR 248', () => {
  const r = calculateSinkingFund(2480, 10);
  assert.equal(r.tripTotal, 2480);
  assert.equal(r.monthly, 248);
});

test('flights and hotel are optional: blank is 0, negative is rejected', () => {
  const blank = parseForm(baseForm, DEC_2026);
  assert.ok(blank.ok);
  if (blank.ok) assert.deepEqual([blank.inputs.flights, blank.inputs.accommodation], [0, 0]);
  const filled = parseForm({ ...baseForm, flights: '400', accommodation: '900' }, DEC_2026);
  assert.ok(filled.ok);
  if (filled.ok) assert.deepEqual([filled.inputs.flights, filled.inputs.accommodation], [400, 900]);
  const bad = parseForm({ ...baseForm, flights: '-50', accommodation: 'x' }, DEC_2026);
  assert.ok(!bad.ok && bad.errors.flights && bad.errors.accommodation);
});

test('valid EUR form uses the Eurostat default', () => {
  const r = parseForm(baseForm, DEC_2026);
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.inputs.dailyAmount, 41.31);
});

test('GBP with the Eurostat default needs the user rate, then converts', () => {
  const missing = parseForm({ ...baseForm, currency: 'GBP' }, DEC_2026);
  assert.ok(!missing.ok && missing.errors.gbpPerEur);
  const ok = parseForm({ ...baseForm, currency: 'GBP', gbpPerEur: '0.85' }, DEC_2026);
  assert.ok(ok.ok);
  if (ok.ok) close(ok.inputs.dailyAmount, 35.1135, 'GBP daily');
});

test('invalid inputs are rejected field by field', () => {
  const r = parseForm(
    { ...baseForm, nights: '0', travellers: '2.5', bufferPercent: '-1', dailySource: 'custom', customDaily: 'abc' },
    DEC_2026
  );
  assert.ok(!r.ok);
  if (!r.ok) {
    for (const field of ['nights', 'travellers', 'bufferPercent', 'customDaily']) {
      assert.ok(r.errors[field], `expected an error on ${field}`);
    }
  }
});

test('an empty ordinary day is rejected; blanks count as 0 otherwise', () => {
  const empty = parseForm({ ...baseForm, dailySource: 'day' }, DEC_2026);
  assert.ok(!empty.ok && empty.errors.day);
  const partial = parseForm(
    { ...baseForm, dailySource: 'day', day: { coffee: '3', lunch: '', dinner: '25', activity: '' } },
    DEC_2026
  );
  assert.ok(partial.ok);
  if (partial.ok) assert.equal(partial.inputs.dailyAmount, 28);
});

test('sinking fund rejects a departure month that is not in the future', () => {
  const r = parseForm({ ...baseForm, sinkingFund: true, departureMonth: '2026-12' }, DEC_2026);
  assert.ok(!r.ok && r.errors.departureMonth);
  const ok = parseForm({ ...baseForm, sinkingFund: true, departureMonth: '2027-07' }, DEC_2026);
  assert.ok(ok.ok);
  if (ok.ok) assert.deepEqual(ok.inputs.sinkingFund, { months: 7 });
});
