# Macroscope — EM Fundamentals Matrix

A single-screen matrix of 22 macroeconomic and external-vulnerability indicators
across 37 emerging & frontier markets (2026 estimates), grouped by region
(ASIA, CEEMEA, CIS, MENA, SSA, LATAM) with inline data bars.

Built with **Vite + React**. Ships as a single self-contained `index.html`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build

```bash
npm run build      # outputs dist/index.html (one self-contained file)
npm run preview    # serve the production build
```

The build inlines JS + CSS into `dist/index.html` via `vite-plugin-singlefile`,
so you can host it anywhere static:

- **GitHub Pages** — push `dist/index.html` (rename to the repo's Pages source).
- **Netlify / Vercel / Cloudflare Pages** — set build command `npm run build`,
  publish directory `dist`.
- **S3 / any web server** — upload `dist/index.html`.
- **Locally** — just open `dist/index.html` in a browser.

## Editing the data

All values live in `src/data.js` (one entry per indicator, one value per country,
`null` renders as "—"). Regenerate it from a CSV with the same shape as
`macro_indicators.csv` if you prefer to keep the CSV as the source of truth.

Per-indicator bar behaviour (colour + scaling) is set by the `tone` and `skew`
fields in `src/data.js`:

- `good` (green), `warn` (amber), `bad` (red), `signed` (green surplus / red deficit)
- `skew: true` uses log scaling so heavily-skewed columns (GDP, reserves, population)
  stay readable.

## Sources & caveats

IMF World Economic Outlook & Fiscal Monitor (April 2026), IMF Assessing Reserve
Adequacy (ARA), World Bank, and national statistical offices / central banks.
Some fiscal-detail and reserve-adequacy cells are staff estimates rounded to a
single value; euro-area members and reserve-pooling blocs show "—" where a
standalone figure does not apply. Not investment advice.
