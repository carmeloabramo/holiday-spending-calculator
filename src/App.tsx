import { useEffect, useMemo, useState } from 'react';
import type { FormValues } from './types/holiday';
import { DEFAULT_BUFFER_PERCENT } from './types/holiday';
import { parseForm } from './utils/validation';
import { calculateSinkingFund, calculateSpendingMoney, calculateTripTotal } from './utils/holiday-calculations';
import { useEmbedMode } from './hooks/useEmbedMode';
import { useAutoResize } from './hooks/useAutoResize';
import { HolidayForm } from './components/HolidayForm';
import { ResultsDisplay } from './components/ResultsDisplay';

const INITIAL_VALUES: FormValues = {
  currency: 'EUR',
  destination: 'abroad',
  dailySource: 'eurostat',
  gbpPerEur: '',
  customDaily: '',
  day: { coffee: '', lunch: '', dinner: '', activity: '' },
  nights: '7',
  travellers: '2',
  bufferPercent: String(DEFAULT_BUFFER_PERCENT),
  flights: '',
  accommodation: '',
  sinkingFund: false,
  departureMonth: '',
};

function App() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const { isEmbedded } = useEmbedMode();
  useAutoResize(isEmbedded);

  useEffect(() => {
    if (isEmbedded) {
      document.documentElement.setAttribute('data-embedded', 'true');
    }
  }, [isEmbedded]);

  const parsed = useMemo(() => parseForm(values, new Date()), [values]);
  const inputs = parsed.ok ? parsed.inputs : null;
  const spending = inputs
    ? calculateSpendingMoney(inputs.dailyAmount, inputs.nights, inputs.travellers, inputs.bufferPercent)
    : null;
  const tripTotal =
    inputs && spending ? calculateTripTotal(spending.total, inputs.flights, inputs.accommodation) : null;
  const sinking =
    inputs && tripTotal !== null && inputs.sinkingFund
      ? calculateSinkingFund(tripTotal, inputs.sinkingFund.months)
      : null;
  const usesEurostat = values.dailySource === 'eurostat';
  const gbpPerEur = inputs && usesEurostat && values.currency === 'GBP' ? Number(values.gbpPerEur) : null;

  return (
    <div className={isEmbedded ? '' : 'min-h-screen bg-gray-50'}>
      {!isEmbedded && (
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h1 className="text-3xl font-bold text-gray-900">Holiday Spending Money Calculator</h1>
            <p className="text-gray-600 mt-1">
              How much to take for food, drinks and fun, based on what Europeans actually spend
            </p>
          </div>
        </header>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <HolidayForm
              values={values}
              errors={parsed.ok ? {} : parsed.errors}
              onChange={setValues}
              onReset={() => setValues(INITIAL_VALUES)}
            />
          </div>

          <div>
            <ResultsDisplay
              inputs={inputs}
              spending={spending}
              tripTotal={tripTotal}
              sinking={sinking}
              usesEurostat={usesEurostat}
              gbpPerEur={gbpPerEur}
            />
          </div>
        </div>
      </div>

      {!isEmbedded && (
        <footer className="bg-white border-t mt-12">
          <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
            <p>
              Open source project by{' '}
              <a
                href="https://www.wealthyparrot.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Wealthy Parrot
              </a>
              {' | '}
              <a
                href="https://github.com/carmeloabramo/holiday-spending-calculator"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                View on GitHub
              </a>
              {' | '}
              <a
                href="https://ko-fi.com/wealthyparrot"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Support on Ko-fi
              </a>
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
