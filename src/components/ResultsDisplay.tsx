import type { SinkingFundResult, SpendingResult, ValidInputs } from '../types/holiday';
import { EUROSTAT_SOURCE } from '../types/holiday';
import { formatCurrency } from '../utils/formatting';

interface ResultsDisplayProps {
  inputs: ValidInputs | null;
  spending: SpendingResult | null;
  tripTotal: number | null;
  sinking: SinkingFundResult | null;
  usesEurostat: boolean;
  gbpPerEur: number | null;
}

export function ResultsDisplay({ inputs, spending, tripTotal, sinking, usesEurostat, gbpPerEur }: ResultsDisplayProps) {
  const hasTripCosts = inputs !== null && inputs.flights + inputs.accommodation > 0;
  return (
    <div className="space-y-6">
      {!inputs || !spending ? (
        <div className="bg-gray-50 p-6 rounded-lg shadow-md flex items-center justify-center min-h-[200px]">
          <p className="text-gray-500 text-center">Fix the highlighted fields to see your spending money</p>
        </div>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow-md" aria-live="polite">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">Spending money</h2>

          <div className="bg-success/10 p-4 rounded-lg mb-4">
            <p className="text-sm font-medium text-gray-600 mb-1">Take this much</p>
            <p className="text-4xl font-bold text-success">{formatCurrency(spending.total, inputs.currency)}</p>
            {inputs.travellers > 1 && (
              <p className="text-sm text-gray-600 mt-1">
                {formatCurrency(spending.perPerson, inputs.currency)} per person
              </p>
            )}
          </div>

          <table className="w-full text-sm mb-2">
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-2 text-gray-600">
                  {formatCurrency(inputs.dailyAmount, inputs.currency, 2)} × {inputs.nights}{' '}
                  {inputs.nights === 1 ? 'night' : 'nights'} × {inputs.travellers}{' '}
                  {inputs.travellers === 1 ? 'person' : 'people'}
                </td>
                <td className="py-2 text-right font-medium text-gray-900">
                  {formatCurrency(spending.base, inputs.currency, 2)}
                </td>
              </tr>
              <tr>
                <td className="py-2 text-gray-600">Buffer ({inputs.bufferPercent}%)</td>
                <td className="py-2 text-right font-medium text-gray-900">
                  {formatCurrency(spending.buffer, inputs.currency, 2)}
                </td>
              </tr>
              <tr>
                <td className="py-2 font-semibold text-gray-900">Spending money</td>
                <td className="py-2 text-right font-semibold text-gray-900">
                  {formatCurrency(spending.total, inputs.currency, 2)}
                </td>
              </tr>
              {hasTripCosts && inputs.flights > 0 && (
                <tr>
                  <td className="py-2 text-gray-600">Flights or travel</td>
                  <td className="py-2 text-right font-medium text-gray-900">
                    {formatCurrency(inputs.flights, inputs.currency, 2)}
                  </td>
                </tr>
              )}
              {hasTripCosts && inputs.accommodation > 0 && (
                <tr>
                  <td className="py-2 text-gray-600">Hotel or rental</td>
                  <td className="py-2 text-right font-medium text-gray-900">
                    {formatCurrency(inputs.accommodation, inputs.currency, 2)}
                  </td>
                </tr>
              )}
              {hasTripCosts && tripTotal !== null && (
                <tr>
                  <td className="py-2 font-semibold text-gray-900">Total trip cost</td>
                  <td className="py-2 text-right font-semibold text-gray-900">
                    {formatCurrency(tripTotal, inputs.currency, 2)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          {gbpPerEur !== null && (
            <p className="text-xs text-gray-500">Converted from euros at your rate of £{gbpPerEur} per €1.</p>
          )}

          {sinking && (
            <div className="bg-primary/10 p-4 rounded-lg mt-4">
              <p className="text-sm font-medium text-gray-600 mb-1">Sinking fund</p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(sinking.monthly, inputs.currency)} a month
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {formatCurrency(sinking.tripTotal, inputs.currency)}{' '}
                {hasTripCosts ? 'for the whole trip' : 'of spending money'} over {sinking.months}{' '}
                {sinking.months === 1 ? 'month' : 'months'}. Move it on payday into a separate pot.
                {!hasTripCosts && ' Add flights and hotel above to save for the whole trip.'}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="text-xs text-gray-500 space-y-2 px-1">
        {usesEurostat && (
          <p>
            The European average covers travellers aged 15 and over, so younger children are not in the figure. A
            city break with every meal out will run above it; self-catering or all-inclusive will run below.
          </p>
        )}
        <p>
          Source:{' '}
          <a href={EUROSTAT_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
            Eurostat, {EUROSTAT_SOURCE.dataset}
          </a>
          , {EUROSTAT_SOURCE.year}. Personal trips of 4 or more nights by EU residents; average spending per person per
          night excluding transport and accommodation. Abroad €41.31, own country €29.98, outside the EU €43.63.
        </p>
      </div>
    </div>
  );
}
