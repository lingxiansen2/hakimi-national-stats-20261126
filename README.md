# Nordic Ledger — Republic of Estonia Statistical Almanac

[![make.fun competition](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/lingxiansen2/hakimi-national-stats-20261126/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/lingxiansen2/hakimi-national-stats-20261126/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

An original, 100% offline static civic statistical observatory presenting cited macroeconomic, demographic, regional, digital-state, and environmental indicators for the Republic of Estonia.

Entered in [make.fun bounty `best-national-statistics-site-20261126-0539`](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

## Features

- **Ultra-lean first load**: Pure static HTML, CSS, and native ES modules with zero external dependencies or build steps; views, charts, datasets, and calculators load lazily via static `import()`.
- **Overview (`#overview`)**: Headline KPI strip with explicit source and reference year citations, interactive Dual-Axis Real GDP vs. CPI Inflation / Real Wage SVG chart (`2016–2025`, `2020–2025`, `Quarterly`), quick topic explorer, and latest statistical releases.
- **Economy & CPI Calculator (`#economy`)**: Sectoral gross value added breakdown, interactive CPI Purchasing-Power & Real-Wage Equivalent Calculator, sortable multi-year macroeconomic table, and offline CSV / JSON dataset export.
- **Demographics (`#demographics`)**: Interactive SVG Population Pyramid by 5-year age cohort (`Male` vs. `Female`), dependency ratios, and county vital balance table.
- **Regional Atlas (`#regions`)**: Interactive 15-county Estonian tile atlas with metric choropleth switching (Median Wage, Population, Unemployment, GDP Index) and live county scorecard.
- **Releases & Methodology (`#releases`, `#methodology`)**: Filterable release calendar, indicator catalog search, and European Statistics Code of Practice quality notes.

## Local Development

```bash
node serve.ts
# Opens on http://localhost:8080 (--port <n> for another port)
```

Build the deterministic submission dossier:

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](./LICENSE).
