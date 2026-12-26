# FX Style 2.0 — Preview 0.2

Static educational macroeconomics workspace. Open index.html with its assets and data directories intact, or serve the full branch locally. No feeds are configured or fabricated.

- assets/styles.css: responsive design.
- assets/app.js: hash routing, region and text filters.
- data/catalog.js: source candidates, economy profiles, empty observation list, archived-file metadata from the existing branch.
- data/observation.schema.json: future macroeconomic observation contract; schema is documentation, not a connected pipeline.

The source directory lists candidate institutions, not approved/licensed integrations. No data import or automated verification is enabled. Verify source definitions, timestamps, revisions and reuse rights before importing any data. FRED is an aggregator; record the original producer when known. The archive catalogue lists metadata only; archive documents remain untouched. No brokerage, order placement, strategy testing, signals, or price feeds.

Navigation uses URL hash routes; unknown hashes open Overview. The three filters are local and do not transmit data. Preview is not deployed by this commit.

Run `node tests/smoke.cjs` to test routes and catalogue filters against a minimal DOM mock. This does not test browser rendering.
