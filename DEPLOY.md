# Deployment guide

Same approach as `compound-interest-calculator`: GitHub Pages, built by the workflow in
`.github/workflows/deploy.yml` on every push to `main`.

Nothing here has been run yet. Each step needs the owner's go-ahead.

## 1. Create the repository

Create `carmeloabramo/holiday-spending-calculator` on GitHub (public, no README or license, both already exist).

## 2. Push

```bash
cd ~/dev/wealthy-parrot-products/github-apps/holiday-spending-calculator
git remote add origin https://github.com/carmeloabramo/holiday-spending-calculator.git
git push -u origin main
```

## 3. Enable Pages

Settings > Pages > Build and deployment > Source: **GitHub Actions**.

## 4. Verify

Live URL: https://carmeloabramo.github.io/holiday-spending-calculator/

- Default case shows €665 (€41.31 × 7 nights × 2 people + 15%).
- GBP plus the European average asks for your rate; at 0.85 the total is £565.
- Flights 400 and hotel 900 add a total trip cost of €1,965.09 below spending money.
- The sinking fund shows a monthly figure for a future departure month and an error for the current month.
- `?embed=true` hides the header and footer.
- No horizontal scroll at phone width.

If the page 404s or loads without styles, check that `base` in `vite.config.ts` is `/holiday-spending-calculator/`.

## 5. Link from the blog

- Refreshed post `summer-spending-habits`: link or embed next to the formula.
- `/toolkit/` (or `/resources/`) page: add one line with the link.
