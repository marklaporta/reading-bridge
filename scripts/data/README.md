# Data-reading items

SAT-style questions on reading tables and using data as evidence, built from public-domain US federal data (17 U.S.C. § 105). Targets: `visuals.charts-maps@T4` to `@T6`, `visuals.quantitative@T6` and `@T7`. Run from the repo root.

```
node scripts/data/fetch.mjs .   # download the sources, cut each to one small table: src/content/data/tables.json
node scripts/data/build.mjs .   # validate items.mjs against the tables and the graph: src/content/data/bank.json, SOURCES.md
node scripts/data/blind.mjs .   # optional: claude -p answers each item with and without the data (2 calls at a time): blind.json
```

- `items.mjs` holds the passages (a short text plus one table) and the items. Every item names its target, every other skill it exercises with a weight, and a `check` that recomputes the answer (and the tricky lures) from the table, so a refetch that changes a number fails the build instead of shipping a wrong key.
- `build.mjs` fails on: not 4 choices, a duplicate choice, an unknown lure type, an unknown skill or a target off the passage's band, an evidence id that is not a sentence (`s3`), row (`t:y2020`) or cell (`t:y2020:co2`), or a failed check.
- Write choices so the key hinges on specific cells: all four make the same kind of statement and differ only in the numbers, rows or years, ideally in a 2 × 2 pattern so the key is not the choice the others vary from.
- The no-data half of `blind.mjs` is informational: the tables are real, well-known statistics (CO2, unemployment, life expectancy), so a strong model often knows the numbers to the decimal. A student at the band does not. The T7 items therefore use local, less familiar series (one river gage, one city's climate normals, North Dakota counties, smaller states).
