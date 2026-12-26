# Preview 0.3 — Historical economic snapshot
Nine observations from the World Bank country pages for the United States, China and Mali, accessed 2026-12-26. GDP growth and GDP per capita refer to 2025, life expectancy to 2024. Values are manually recorded from public displays, retain their reported precision, and may be revised. The UI displays up to two decimal places. Exact publication timestamps are not supplied by the displayed pages; publishedAt is null and the status is source-checked, not verified. No API, market-price feed, or automated updates.
Sources:
- https://data.worldbank.org/country/united-states
- https://data.worldbank.org/country/china
- https://data.worldbank.org/country/mali

The indicator selector renders the three economies in a fixed order. All other profiles retain their missing-data state. Run node tests/smoke.cjs for navigation, search and snapshot checks using a minimal DOM mock. This is not a rendered-browser test.
