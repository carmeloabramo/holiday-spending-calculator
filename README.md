<img alt="Wealthy Parrot" src="public/logo-dark.png#gh-dark-mode-only" width="400">
<img alt="Wealthy Parrot" src="public/logo-light.png#gh-light-mode-only" width="400">

# Holiday Spending Money Calculator

A free, open-source calculator for how much spending money to take on holiday: food, drinks, activities, shopping and
local transport. Flights and accommodation are left out. Built with React, TypeScript, Vite and Tailwind.

**[Live Demo](https://carmeloabramo.github.io/holiday-spending-calculator/)** |
**[Wealthy Parrot Blog](https://www.wealthyparrot.com/)**

## The formula

```
spending money = daily amount × nights × travellers + buffer
```

- **Daily amount** is per person per night. Pick one of three ways to set it:
  - the European average from Eurostat (below)
  - your own figure
  - "price one ordinary day": coffee + lunch + dinner + one paid activity, for one person
- **Buffer** defaults to 15% and can be set from 0% to 50%.
- **Flights and hotel** (optional, whole group, blank by default): added to spending money to give the total trip
  cost. The headline figure stays spending money.
- **Sinking fund** (optional): total trip cost ÷ months until departure. The months
  are counted from the current month to the month you leave, so leaving in July 2027 when it's December 2026 means
  7 monthly transfers.

## Data source

Eurostat, [tour_dem_extot](https://ec.europa.eu/eurostat/databrowser/view/tour_dem_extot/default/table), 2025.
Personal trips of 4 or more nights by EU residents, average expenditure per night excluding transport and
accommodation:

| Destination | Per person per night |
|---|---|
| Abroad | €41.31 |
| Own country | €29.98 |
| Outside the EU | €43.63 |

Eurostat counts travellers aged 15 and over, so younger children are not in these figures.

## Currency

EUR by default, with GBP as an option. The tool never fetches exchange rates. If you choose GBP and the European
average, you type your own rate (€1 = £x) and the euro figure is converted with it.

## Embed

```html
<iframe id="wp-holiday-calc"
  src="https://carmeloabramo.github.io/holiday-spending-calculator/?embed=true"
  width="100%" height="1550" frameborder="0" scrolling="no" style="border:0;display:block"
  title="Holiday Spending Money Calculator"></iframe>
<script>
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://carmeloabramo.github.io') return;
    var d = e.data;
    if (!d || d.type !== 'wealthyparrot:resize' || d.id !== 'holiday-spending-calculator') return;
    var f = document.getElementById('wp-holiday-calc');
    if (f && d.height > 0) f.style.height = d.height + 'px';
  });
</script>
```

`?embed=true` hides the header and footer. In embed mode the app posts its height to the parent page whenever
its content changes, and the script resizes the iframe to fit. Without the script, the iframe keeps its fixed
`height`.

## Development

```bash
npm install
npm run dev      # local server
npm test         # formula and validation tests (node:test, Node 22.6+)
npm run lint
npm run build
```

The maths lives in `src/utils/holiday-calculations.ts` and input validation in `src/utils/validation.ts`. Both are
pure functions with no React imports, so the tests run on plain Node.

## License

MIT
