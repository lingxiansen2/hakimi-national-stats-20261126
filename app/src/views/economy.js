import { MACRO_ANNUAL, SECTOR_GVA } from '../data/datasets.js';
import { renderHorizontalBars, renderIndexTrendChart } from '../charts/svgCharts.js';
import { calculatePurchasingPower } from '../tools/cpiCalculator.js';
import { BASKET_PRESETS, evaluatePersonalBasket } from '../tools/basketModel.js';
import { exportObjectAsJson, exportRowsAsCsv } from '../tools/exportCsv.js';
import { ensureSubviewStyles } from '../tools/subviewStyles.js';

export function renderView(container) {
  ensureSubviewStyles();
  let sortCol = 'year';
  let sortDir = -1;
  let tableMode = 'recent'; // 'recent' | '10y' | '30y'
  let secularCache = null;

  const yearsOpts = MACRO_ANNUAL.map((r) => `<option value="${r.year}">${r.year} (${r.cpiIndex.toFixed(1)})</option>`).join('');
  const basketOpts = Object.entries(BASKET_PRESETS)
    .map(([k, v]) => `<option value="${k}">${v.label}</option>`)
    .join('');

  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Economy, Prices &amp; Personal CPI</h1>
        <span class="slim-strip-meta">ESA 2010 National Accounts · COICOP 2025 Basket · HICP (2015=100)</span>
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
            <h2 id="calc-title" class="panel-title">CPI &amp; Personal Inflation Calculator</h2>
            <p class="panel-sub">Convert Euro values &amp; test COICOP 2025 household basket impact</p>
          </div>
          <span class="badge badge-amber">Live Tool</span>
        </div>
        <div class="calc-form">
          <div class="field"><label for="calc-amount">Amount (€)</label><input id="calc-amount" type="number" min="0" step="10" value="1000"></div>
          <div class="field"><label for="calc-from">Base Year</label><select id="calc-from">${yearsOpts}</select></div>
          <div class="field"><label for="calc-to">Target Year</label><select id="calc-to">${yearsOpts}</select></div>
          <div class="field"><label for="calc-basket">Household Basket</label><select id="calc-basket">${basketOpts}</select></div>
        </div>
        <div id="calc-output" class="calc-result"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px;">
          <strong style="font-size:0.72rem;color:var(--ink);">Indexed Real Wage vs. Purchasing Power (2016 = 100)</strong>
          <div class="legend-row"><span class="legend-item"><span class="swatch" style="background:#146B5C;"></span> Real Wage</span><span class="legend-item"><span class="swatch" style="background:#C97A16;"></span> €100 Value</span></div>
        </div>
        <div id="index-trend-box" class="chart-wrap"></div>
        <p class="cite-line">Source: Statistics Estonia COICOP 2025 &amp; Eurostat HICP (Food +6.9%, Housing +3.8%, Apparel -3.7%).</p>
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
          <h2 id="macro-table-title" class="panel-title">Macroeconomic Time Series (<span id="macro-span-lbl">2020–2025</span>)</h2>
          <p class="panel-sub">Click any column header to sort · Tabular figures with institutional source</p>
        </div>
        <div class="seg-group" role="group" aria-label="Table span">
          <button class="seg-btn is-active" data-span="recent" type="button">2020–2025</button>
          <button class="seg-btn" data-span="10y" type="button">All 10 Yrs</button>
          <button class="seg-btn" data-span="30y" type="button">Secular 1995–2025</button>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead id="macro-thead"></thead>
          <tbody id="macro-tbody"></tbody>
        </table>
      </div>
    </section>
  `;

  const amountEl = container.querySelector('#calc-amount');
  const fromEl = container.querySelector('#calc-from');
  const toEl = container.querySelector('#calc-to');
  const basketEl = container.querySelector('#calc-basket');
  const outputEl = container.querySelector('#calc-output');
  const spanLbl = container.querySelector('#macro-span-lbl');
  const theadEl = container.querySelector('#macro-thead');
  const tbodyEl = container.querySelector('#macro-tbody');
  fromEl.value = '2020';
  toEl.value = '2025';

  function updateCalculator() {
    const res = calculatePurchasingPower(Number(amountEl.value), Number(fromEl.value), Number(toEl.value), MACRO_ANNUAL);
    const bsk = evaluatePersonalBasket(basketEl.value, 4.6);
    if (!res) return;
    const sign = res.cumulativePct >= 0 ? '+' : '';
    const dSign = bsk.realWageDeltaPct >= 0 ? '+' : '';
    outputEl.innerHTML = `
      <div><div class="calc-stat-label">${res.toYear} Equiv.</div><div class="calc-stat-val tnum">€${res.equivalentEur.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div></div>
      <div><div class="calc-stat-label">Cumulative</div><div class="calc-stat-val tnum">${sign}${res.cumulativePct.toFixed(1)}%</div></div>
      <div><div class="calc-stat-label">Basket CPI</div><div class="calc-stat-val tnum" style="color:#9E5B08;">+${bsk.personalInflationPct.toFixed(1)}%</div></div>
      <div><div class="calc-stat-label">Real Pay Δ</div><div class="calc-stat-val tnum tone-${bsk.realWageDeltaPct >= 0 ? 'positive' : 'danger'}">${dSign}${bsk.realWageDeltaPct.toFixed(1)}%</div></div>
    `;
  }

  amountEl.addEventListener('input', updateCalculator);
  fromEl.addEventListener('change', updateCalculator);
  toEl.addEventListener('change', updateCalculator);
  basketEl.addEventListener('change', updateCalculator);
  updateCalculator();

  container.querySelector('#index-trend-box').innerHTML = renderIndexTrendChart(MACRO_ANNUAL);

  const sectorItems = [...SECTOR_GVA]
    .sort((a, b) => b.sharePct - a.sharePct)
    .map((s) => ({
      label: s.sector,
      value: s.sharePct,
      formatted: `${s.sharePct.toFixed(1)}% (${s.yoyPct >= 0 ? '+' : ''}${s.yoyPct}%)`,
      highlight: s.sector.includes('ICT'),
    }));
  container.querySelector('#sector-chart').innerHTML = renderHorizontalBars(sectorItems, { ariaLabel: 'Gross value added by sector' });

  function renderTable() {
    if (tableMode === '30y' && secularCache) {
      spanLbl.textContent = '1995–2025 Secular';
      theadEl.innerHTML = `<tr>
        <th><button class="sort-btn" data-col="year">Year ↕</button></th>
        <th class="num"><button class="sort-btn" data-col="gdpGrowth">Real GDP % ↕</button></th>
        <th class="num"><button class="sort-btn" data-col="cpiPct">CPI % ↕</button></th>
        <th>Economic Milestone</th>
        <th>Source</th>
      </tr>`;
      const sorted = [...secularCache].sort((a, b) => ((a[sortCol] ?? 0) - (b[sortCol] ?? 0)) * sortDir);
      tbodyEl.innerHTML = sorted
        .map(
          (r) => `<tr>
            <td class="tnum"><strong>${r.year}</strong></td>
            <td class="num ${r.gdpGrowth >= 0 ? 'tone-positive' : 'tone-danger'}">${r.gdpGrowth >= 0 ? '+' : ''}${r.gdpGrowth.toFixed(1)}%</td>
            <td class="num">${r.cpiPct >= 0 ? '+' : ''}${r.cpiPct.toFixed(1)}%</td>
            <td>${r.milestone || '—'}</td>
            <td><span class="badge">${r.source}</span></td>
          </tr>`,
        )
        .join('');
      return;
    }

    spanLbl.textContent = tableMode === '10y' ? '2016–2025' : '2020–2025';
    theadEl.innerHTML = `<tr>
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
    </tr>`;
    const sorted = [...MACRO_ANNUAL].sort((a, b) => (a[sortCol] - b[sortCol]) * sortDir);
    const rows = tableMode === '10y' ? sorted : sorted.slice(0, 6);
    tbodyEl.innerHTML = rows
      .map(
        (r) => `<tr>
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

  container.addEventListener('click', async (ev) => {
    const spanBtn = ev.target.closest('[data-span]');
    if (spanBtn) {
      tableMode = spanBtn.dataset.span;
      if (tableMode === '30y' && !secularCache) {
        secularCache = (await import('../data/secularData.js')).SECULAR_1995_2025;
      }
      if (tableMode === '30y' && !['year', 'gdpGrowth', 'cpiPct'].includes(sortCol)) sortCol = 'year';
      for (const b of container.querySelectorAll('[data-span]')) b.classList.toggle('is-active', b === spanBtn);
      renderTable();
      return;
    }
    const sortBtn = ev.target.closest('.sort-btn');
    if (sortBtn) {
      const col = sortBtn.dataset.col;
      sortDir = sortCol === col ? -sortDir : -1;
      sortCol = col;
      renderTable();
    }
  });

  container.querySelector('#btn-export-csv').addEventListener('click', () => {
    if (tableMode === '30y' && secularCache) {
      exportRowsAsCsv('estonia-secular-1995-2025.csv', ['Year', 'Real_GDP_Pct', 'CPI_Pct', 'Milestone', 'Source'], secularCache.map((r) => [r.year, r.gdpGrowth, r.cpiPct, r.milestone || '', r.source]));
      return;
    }
    const headers = ['Year', 'Nominal_GDP_EUR_B', 'Real_GDP_Growth_Pct', 'CPI_Pct', 'CPI_Index_2015_100', 'Avg_Gross_Wage_EUR', 'Real_Wage_Growth_Pct', 'Unemployment_Pct', 'Public_Debt_Pct_GDP', 'Source'];
    exportRowsAsCsv('estonia-macro-2016-2025.csv', headers, MACRO_ANNUAL.map((r) => [r.year, r.gdpB, r.gdpGrowth, r.cpiPct, r.cpiIndex, r.avgWage, r.realWagePct, r.unempPct, r.debtPct, r.source]));
  });

  container.querySelector('#btn-export-json').addEventListener('click', () => {
    exportObjectAsJson('estonia-macro-2016-2025.json', { macroAnnual: MACRO_ANNUAL, sectorGva2024: SECTOR_GVA });
  });

  renderTable();
}
