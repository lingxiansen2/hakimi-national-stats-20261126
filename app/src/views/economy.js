import { MACRO_ANNUAL, SECTOR_GVA } from '../data/datasets.js';
import { renderHorizontalBars } from '../charts/svgCharts.js';
import { calculatePurchasingPower } from '../tools/cpiCalculator.js';
import { exportObjectAsJson, exportRowsAsCsv } from '../tools/exportCsv.js';

export function renderView(container) {
  let sortCol = 'year';
  let sortDir = -1;
  let showAll = false;

  const yearsOpts = MACRO_ANNUAL.map((r) => `<option value="${r.year}">${r.year} (CPI ${r.cpiIndex.toFixed(1)})</option>`).join('');

  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Economy, Prices &amp; Purchasing Power</h1>
        <span class="slim-strip-meta">ESA 2010 National Accounts · HICP (2015=100) · 2016–2025 Cited Series</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button id="btn-export-csv" class="btn btn-primary" type="button">Download CSV</button>
        <button id="btn-export-json" class="btn" type="button">Download JSON</button>
      </div>
    </div>

    <div class="grid-2">
      <section class="panel" aria-labelledby="calc-title">
        <div class="panel-head">
          <div>
            <h2 id="calc-title" class="panel-title">CPI Purchasing-Power Calculator</h2>
            <p class="panel-sub">Convert Euro values using Estonia's official HICP index (2015 = 100)</p>
          </div>
          <span class="badge badge-amber">Live Tool</span>
        </div>
        <div class="calc-form">
          <div class="field"><label for="calc-amount">Amount (EUR)</label><input id="calc-amount" type="number" min="0" step="10" value="1000"></div>
          <div class="field"><label for="calc-from">Base Year</label><select id="calc-from">${yearsOpts}</select></div>
          <div class="field"><label for="calc-to">Target Year</label><select id="calc-to">${yearsOpts}</select></div>
        </div>
        <div id="calc-output" class="calc-result"></div>
        <p class="cite-line">Source: Statistics Estonia / Eurostat HICP (2016–2025).</p>
      </section>

      <section class="panel" aria-labelledby="sector-title">
        <div class="panel-head">
          <div>
            <h2 id="sector-title" class="panel-title">Gross Value Added by Sector (2024)</h2>
            <p class="panel-sub">Share of national GVA (%) &amp; annual real growth</p>
          </div>
          <span class="badge badge-spruce">ESA 2010</span>
        </div>
        <div id="sector-chart" class="chart-wrap"></div>
        <p class="cite-line">Source: Statistics Estonia National Accounts, 2024 Full-Year Release.</p>
      </section>
    </div>

    <section class="panel" aria-labelledby="macro-table-title">
      <div class="panel-head">
        <div>
          <h2 id="macro-table-title" class="panel-title">Macroeconomic Time Series (<span id="macro-span-lbl">2019–2025</span>)</h2>
          <p class="panel-sub">Click any column header to sort · Tabular figures with institutional source</p>
        </div>
        <button id="btn-toggle-years" class="btn" type="button">Show all 10 years (2016–2025)</button>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th><button class="sort-btn" data-col="year">Year ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="gdpB">Nominal GDP ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="gdpGrowth">Real GDP % ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="cpiPct">CPI % ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="cpiIndex">CPI Idx ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="avgWage">Gross Wage ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="realWagePct">Real Wage % ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="unempPct">Unemp. % ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="debtPct">Debt % GDP ↕</button></th>
              <th>Source &amp; Year</th>
            </tr>
          </thead>
          <tbody id="macro-tbody"></tbody>
        </table>
      </div>
    </section>
  `;

  const amountEl = container.querySelector('#calc-amount');
  const fromEl = container.querySelector('#calc-from');
  const toEl = container.querySelector('#calc-to');
  const outputEl = container.querySelector('#calc-output');
  const toggleBtn = container.querySelector('#btn-toggle-years');
  const spanLbl = container.querySelector('#macro-span-lbl');
  fromEl.value = '2020';
  toEl.value = '2025';

  function updateCalculator() {
    const res = calculatePurchasingPower(Number(amountEl.value), Number(fromEl.value), Number(toEl.value), MACRO_ANNUAL);
    if (!res) return;
    const sign = res.cumulativePct >= 0 ? '+' : '';
    outputEl.innerHTML = `
      <div><div class="calc-stat-label">${res.toYear} Equivalent</div><div class="calc-stat-val tnum">€${res.equivalentEur.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></div>
      <div><div class="calc-stat-label">Cumulative Change</div><div class="calc-stat-val tnum">${sign}${res.cumulativePct.toFixed(1)}%</div></div>
      <div><div class="calc-stat-label">Annualized Rate</div><div class="calc-stat-val tnum">${res.annualizedPct >= 0 ? '+' : ''}${res.annualizedPct.toFixed(2)}%/yr</div></div>
    `;
  }

  amountEl.addEventListener('input', updateCalculator);
  fromEl.addEventListener('change', updateCalculator);
  toEl.addEventListener('change', updateCalculator);
  updateCalculator();

  const sectorItems = [...SECTOR_GVA]
    .sort((a, b) => b.sharePct - a.sharePct)
    .map((s) => ({
      label: s.sector,
      value: s.sharePct,
      formatted: `${s.sharePct.toFixed(1)}% (${s.yoyPct >= 0 ? '+' : ''}${s.yoyPct}%)`,
      highlight: s.sector.includes('ICT'),
    }));
  container.querySelector('#sector-chart').innerHTML = renderHorizontalBars(sectorItems, { ariaLabel: 'Gross value added by sector' });

  const tbody = container.querySelector('#macro-tbody');
  function renderTable() {
    const sorted = [...MACRO_ANNUAL].sort((a, b) => (a[sortCol] - b[sortCol]) * sortDir);
    const rows = showAll ? sorted : sorted.slice(0, 7);
    spanLbl.textContent = showAll ? '2016–2025' : '2019–2025';
    toggleBtn.textContent = showAll ? 'Show latest 7 years' : 'Show all 10 years (2016–2025)';
    tbody.innerHTML = rows
      .map(
        (r) => `
      <tr>
        <td class="tnum"><strong>${r.year}</strong></td>
        <td class="num">€${r.gdpB.toFixed(1)}B</td>
        <td class="num ${r.gdpGrowth >= 0 ? 'tone-positive' : 'tone-danger'}">${r.gdpGrowth >= 0 ? '+' : ''}${r.gdpGrowth.toFixed(1)}%</td>
        <td class="num">${r.cpiPct >= 0 ? '+' : ''}${r.cpiPct.toFixed(1)}%</td>
        <td class="num">${r.cpiIndex.toFixed(1)}</td>
        <td class="num">€${r.avgWage.toLocaleString('en-US')}</td>
        <td class="num ${r.realWagePct >= 0 ? 'tone-positive' : 'tone-danger'}">${r.realWagePct >= 0 ? '+' : ''}${r.realWagePct.toFixed(1)}%</td>
        <td class="num">${r.unempPct.toFixed(1)}%</td>
        <td class="num">${r.debtPct.toFixed(1)}%</td>
        <td><span class="badge">${r.source}</span></td>
      </tr>`,
      )
      .join('');
  }

  toggleBtn.addEventListener('click', () => {
    showAll = !showAll;
    renderTable();
  });

  container.addEventListener('click', (ev) => {
    const sortBtn = ev.target.closest('.sort-btn');
    if (sortBtn) {
      const col = sortBtn.dataset.col;
      sortDir = sortCol === col ? -sortDir : -1;
      sortCol = col;
      renderTable();
    }
  });

  container.querySelector('#btn-export-csv').addEventListener('click', () => {
    const headers = ['Year', 'Nominal_GDP_EUR_B', 'Real_GDP_Growth_Pct', 'CPI_Pct', 'CPI_Index_2015_100', 'Avg_Gross_Wage_EUR', 'Real_Wage_Growth_Pct', 'Unemployment_Pct', 'Public_Debt_Pct_GDP', 'Source'];
    const rows = MACRO_ANNUAL.map((r) => [r.year, r.gdpB, r.gdpGrowth, r.cpiPct, r.cpiIndex, r.avgWage, r.realWagePct, r.unempPct, r.debtPct, r.source]);
    exportRowsAsCsv('estonia-macro-2016-2025.csv', headers, rows);
  });

  container.querySelector('#btn-export-json').addEventListener('click', () => {
    exportObjectAsJson('estonia-macro-2016-2025.json', { macroAnnual: MACRO_ANNUAL, sectorGva2024: SECTOR_GVA });
  });

  renderTable();
}
