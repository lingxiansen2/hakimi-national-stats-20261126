import { COUNTIES } from '../data/datasets.js';
import { exportRowsAsCsv } from '../tools/exportCsv.js';

const ATLAS_ORDER = [
  'hiiu', 'laane', 'harju', 'laane-viru', 'ida-viru',
  'saare', 'rapla', 'jarva', 'jogeva', 'tartu',
  'parnu', 'viljandi', 'valga', 'polva', 'voru',
];

const METRICS = {
  wageEur: { label: 'Median Gross Wage', fmt: (c) => `€${c.wageEur.toLocaleString('en-US')}`, min: 1500, max: 2350, tone: 'spruce' },
  population: { label: 'Resident Population', fmt: (c) => c.population.toLocaleString('en-US'), min: 8000, max: 650000, tone: 'spruce' },
  unempPct: { label: 'Unemployment Rate', fmt: (c) => `${c.unempPct.toFixed(1)}%`, min: 5.0, max: 11.5, tone: 'amber' },
  gdpIndex: { label: 'GDP/Capita (EE=100)', fmt: (c) => `${c.gdpIndex}`, min: 50, max: 145, tone: 'spruce' },
};

function tileStyle(county, metricKey) {
  const cfg = METRICS[metricKey];
  const val = county[metricKey];
  const ratio = Math.max(0, Math.min(1, (val - cfg.min) / (cfg.max - cfg.min)));
  if (cfg.tone === 'amber') {
    const alpha = (0.12 + ratio * 0.62).toFixed(2);
    const dark = ratio > 0.55;
    return `background:rgba(201, 122, 22, ${alpha});color:${dark ? '#13222F' : '#13222F'};`;
  }
  const alpha = (0.10 + ratio * 0.72).toFixed(2);
  const dark = ratio > 0.58;
  return `background:rgba(20, 107, 92, ${alpha});color:${dark ? '#FFFFFF' : '#13222F'};`;
}

export function renderView(container, routeCtx) {
  let activeMetric = 'wageEur';
  let selectedId = COUNTIES.some((c) => c.id === routeCtx?.param) ? routeCtx.param : 'harju';
  let sortCol = 'population';
  let sortDir = -1;

  container.innerHTML = `
    <div class="section-intro">
      <div>
        <h1>Estonia 15 Counties (Maakonnad) Atlas</h1>
        <p>Interactive regional tile grid and county scorecard reconciling all 1,373,101 residents.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <div class="seg-group" role="group" aria-label="Choropleth metric">
          <button class="seg-btn is-active" data-metric="wageEur" type="button">Wage (€)</button>
          <button class="seg-btn" data-metric="population" type="button">Population</button>
          <button class="seg-btn" data-metric="unempPct" type="button">Unemp. %</button>
          <button class="seg-btn" data-metric="gdpIndex" type="button">GDP Idx</button>
        </div>
        <button id="btn-export-counties" class="btn btn-primary" type="button">CSV</button>
      </div>
    </div>

    <div class="grid-main">
      <section class="panel" aria-labelledby="atlas-title">
        <div class="panel-head">
          <div>
            <h2 id="atlas-title" class="panel-title">Interactive County Tile Map — <span id="atlas-metric-name">Median Gross Wage</span></h2>
            <p class="panel-sub">Click any county tile (arranged West-to-East, North-to-South) to inspect its scorecard</p>
          </div>
          <span class="badge badge-spruce">15 Counties</span>
        </div>
        <div id="atlas-grid" class="atlas-grid"></div>
        <p class="cite-line">Source: Statistics Estonia Regional Accounts, Wage Survey &amp; Population Register, 2025.</p>
      </section>

      <aside class="panel" aria-labelledby="scorecard-title">
        <div id="county-scorecard"></div>
      </aside>
    </div>

    <section class="panel" aria-labelledby="counties-table-title">
      <div class="panel-head">
        <div>
          <h2 id="counties-table-title" class="panel-title">Regional Comparison Table (All 15 Counties)</h2>
          <p class="panel-sub">Click any row to focus county or any column header to sort</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>County</th>
              <th>Seat</th>
              <th class="num"><button class="sort-btn" data-col="population">Population ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="wageEur">Gross Wage ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="unempPct">Unemp. % ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="gdpIndex">GDP Idx ↕</button></th>
              <th class="num"><button class="sort-btn" data-col="areaKm2">Area km² ↕</button></th>
              <th>Primary Industries</th>
            </tr>
          </thead>
          <tbody id="counties-tbody"></tbody>
        </table>
      </div>
    </section>
  `;

  const atlasEl = container.querySelector('#atlas-grid');
  const scorecardEl = container.querySelector('#county-scorecard');
  const metricNameEl = container.querySelector('#atlas-metric-name');
  const tbodyEl = container.querySelector('#counties-tbody');

  function renderAtlas() {
    const cfg = METRICS[activeMetric];
    metricNameEl.textContent = cfg.label;
    atlasEl.innerHTML = ATLAS_ORDER.map((id) => {
      const c = COUNTIES.find((x) => x.id === id);
      const selected = c.id === selectedId ? 'is-selected' : '';
      return `
        <button class="county-tile ${selected}" data-county="${c.id}" type="button" style="${tileStyle(c, activeMetric)}">
          <div>
            <div class="county-code">${c.code} · ${c.seat}</div>
            <div class="county-name">${c.name}</div>
          </div>
          <div class="county-metric tnum">${cfg.fmt(c)}</div>
        </button>`;
    }).join('');
  }

  function renderScorecard() {
    const c = COUNTIES.find((x) => x.id === selectedId) || COUNTIES[0];
    const sharePct = ((c.population / 1373101) * 100).toFixed(1);
    const density = (c.population / c.areaKm2).toFixed(1);
    scorecardEl.innerHTML = `
      <div class="panel-head">
        <div>
          <h2 id="scorecard-title" class="panel-title">${c.name} County (${c.code})</h2>
          <p class="panel-sub">Administrative seat: <strong>${c.seat}</strong></p>
        </div>
        <span class="badge badge-amber">${sharePct}% of Estonia</span>
      </div>
      <dl class="scorecard-dl">
        <div class="scorecard-item">
          <dt>Population (2025)</dt>
          <dd class="tnum">${c.population.toLocaleString('en-US')}</dd>
        </div>
        <div class="scorecard-item">
          <dt>Median Gross Wage</dt>
          <dd class="tnum">€${c.wageEur.toLocaleString('en-US')}</dd>
        </div>
        <div class="scorecard-item">
          <dt>ILO Unemployment</dt>
          <dd class="tnum">${c.unempPct.toFixed(1)}%</dd>
        </div>
        <div class="scorecard-item">
          <dt>GDP/Capita (EE=100)</dt>
          <dd class="tnum">${c.gdpIndex}</dd>
        </div>
        <div class="scorecard-item">
          <dt>Land Area</dt>
          <dd class="tnum">${c.areaKm2.toLocaleString('en-US')} km²</dd>
        </div>
        <div class="scorecard-item">
          <dt>Density</dt>
          <dd class="tnum">${density} / km²</dd>
        </div>
      </dl>
      <div style="font-size:0.84rem;margin-top:6px;"><strong>Primary Industries:</strong> ${c.industries}</div>
      <p class="cite-line">Source: ${c.source} · County Statistical Profile.</p>
    `;
  }

  function renderTable() {
    const sorted = [...COUNTIES].sort((a, b) => (a[sortCol] - b[sortCol]) * sortDir);
    tbodyEl.innerHTML = sorted
      .map(
        (c) => `
      <tr data-row-county="${c.id}" style="cursor:pointer;${c.id === selectedId ? 'background:var(--spruce-soft);' : ''}">
        <td><strong>${c.name}</strong></td>
        <td>${c.seat}</td>
        <td class="num">${c.population.toLocaleString('en-US')}</td>
        <td class="num">€${c.wageEur.toLocaleString('en-US')}</td>
        <td class="num">${c.unempPct.toFixed(1)}%</td>
        <td class="num">${c.gdpIndex}</td>
        <td class="num">${c.areaKm2.toLocaleString('en-US')}</td>
        <td>${c.industries}</td>
      </tr>`,
      )
      .join('');
  }

  container.addEventListener('click', (ev) => {
    const metricBtn = ev.target.closest('[data-metric]');
    if (metricBtn) {
      activeMetric = metricBtn.dataset.metric;
      for (const b of container.querySelectorAll('[data-metric]')) b.classList.toggle('is-active', b === metricBtn);
      renderAtlas();
      return;
    }
    const tile = ev.target.closest('[data-county]');
    if (tile) {
      selectedId = tile.dataset.county;
      renderAtlas();
      renderScorecard();
      renderTable();
      return;
    }
    const row = ev.target.closest('[data-row-county]');
    if (row) {
      selectedId = row.dataset.rowCounty;
      renderAtlas();
      renderScorecard();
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

  container.querySelector('#btn-export-counties').addEventListener('click', () => {
    const headers = ['Code', 'County', 'Seat', 'Population_2025', 'Median_Gross_Wage_EUR', 'Unemployment_Pct', 'GDP_Index_EE100', 'Area_km2', 'Industries', 'Source'];
    const rows = COUNTIES.map((c) => [c.code, c.name, c.seat, c.population, c.wageEur, c.unempPct, c.gdpIndex, c.areaKm2, c.industries, c.source]);
    exportRowsAsCsv('estonia-15-counties-2025.csv', headers, rows);
  });

  renderAtlas();
  renderScorecard();
  renderTable();
}
