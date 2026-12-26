# Preview 0.4 — Economic Research Charts

- Static educational development series, 2010–2024 inclusive, three economies, two indicators (90 annual observations).
- Source: World Bank World Development Indicators, retrieved from FRED table pages on 2026-12-26. Series identifiers and exact URLs are stored in `data/history.js`. PublishedAt is null because individual publication timestamps were not available.
- Historical series are separate from the rounded country-page snapshot in Preview 0.3; no existing observations or archives are modified.
- The chart uses a shared linear axis per selected indicator, with explicit endpoints; population begins at zero and life expectancy uses five-year increments. Missing values produce gaps. The accessible HTML table provides the corresponding values and source links. Values in the chart table are rounded to two decimals for life expectancy; population is shown as persons.
- No live feed, forecast, investment guidance or trading functionality. The data may be revised by the provider.
- Run `node tests/smoke.cjs` and `node tests/charts.cjs` from the repository root. Browser visual validation remains pending: Chromium could not launch because its executable was missing in the test environment.
