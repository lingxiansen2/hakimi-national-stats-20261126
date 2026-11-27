import { AGE_PYRAMID, COUNTIES } from '../data/datasets.js';
import { renderEstoniaChoropleth } from '../charts/estoniaMap.js';
import { renderPopulationPyramid } from '../charts/svgCharts.js';
import { exportRowsAsCsv } from '../tools/exportCsv.js';

const METRICS = {
  wageEur: { label: 'Median Gross Wage', fmt: (c) => `€${c.wageEur.toLocaleString('en-US')}`, shortFmt: (c) => `€${c.wageEur}`, tone: 'spruce' },
  population: { label: 'Population (2025)', fmt: (c) => c.population.toLocaleString('en-US'), shortFmt: (c) => `${Math.round(c.population / 1000)}k`, tone: 'spruce' },
  unempPct: { label: 'Unemployment %', fmt: (c) => `${c.unempPct.toFixed(1)}%`, shortFmt: (c) => `${c.unempPct.toFixed(1)}%`, tone: 'amber' },
  gdpIndex: { label: 'GDP Index (EE=100)', fmt: (c) => `${c.gdpIndex}`, shortFmt: (c) => `${c.gdpIndex}`, tone: 'spruce' },
};

export function renderView(container, routeCtx) {
  let activeMetric = 'wageEur';
  let selectedId = COUNTIES.some((c) => c.id === routeCtx?.param) ? routeCtx.param : 'harju';
  let sortCol = 'population';
  let sortDir = -1;
  let showTable = false;

  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Estonia 15 Counties &amp; Demographics</h1>
        <span class="slim-strip-meta">1,373,101 residents (2025)</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <div class="seg-group" role="group" aria-label="Choropleth metric">
          <button class="seg-btn is-active" data-metric="wageEur" type="button">Wage (€)</button>
          <button class="seg-btn" data-metric="population" type="button">Population</button>
          <button class="seg-btn" data-metric="unempPct" type="button">Unemp. %</button>
          <button class="seg-btn" data-metric="gdpIndex" type="button">GDP Idx</button>
        </div>
        <button id="btn-toggle-county-table" class="btn" type="button">15-County Table ↓</button>
        <button id="btn-export-counties" class="btn btn-primary" type="button">CSV</button>
      </div>
    </div>

    <div class="grid-map">
      <section class="panel" aria-labelledby="map-title">
        <div class="panel-head">
          <div>
            <h2 id="map-title" class="panel-title">Estonia Choropleth Map — <span id="map-metric-name">Median Gross Wage</span></h2>
            <p class="panel-sub">Click any county polygon to inspect its economic &amp; labour scorecard</p>
          </div>
          <span class="badge badge-spruce">15 Counties</span>
        </div>
        <div id="estonia-map-box" class="chart-wrap"></div>
        <div id="county-mini-scorecard"></div>
      </section>

      <section class="panel" aria-labelledby="pyramid-panel-title">
        <div class="panel-head">
          <div>
            <h2 id="pyramid-panel-title" class="panel-title">Population Pyramid (1 Jan 2025)</h2>
            <p class="panel-sub">1,373,101 residents · Median age 42.4 yrs · Old-age dep. 32.6%</p>
          </div>
          <a class="badge badge-amber" href="#demographics">Full Cohorts →</a>
        </div>
        <div id="regions-pyramid-box" class="chart-wrap"></div>
        <div class="mini-scorecard" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:8px;">
          <div class="mini-stat"><div class="mini-stat-k">Life Expectancy</div><div class="mini-stat-v tnum">79.0 yrs</div></div>
          <div class="mini-stat"><div class="mini-stat-k">Net Migration</div><div class="mini-stat-v tnum">+4,474</div></div>
          <div class="mini-stat"><div class="mini-stat-k">Fertility (TFR)</div><div class="mini-stat-v tnum">1.31</div></div>
        </div>
        <p class="cite-line">Source: Statistics Estonia Population Register &amp; Demographic Yearbook, 2025.</p>
      </section>
    </div>

    <section id="counties-table-panel" class="panel" aria-labelledby="counties-table-title" hidden>
      <div class="panel-head">
        <div>
          <h2 id="counties-table-title" class="panel-title">Regional Comparison Table (All 15 Counties)</h2>
          <p class="panel-sub">Click any row to highlight on map or column header to sort</p>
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

  const mapBox = container.querySelector('#estonia-map-box');
  const metricNameEl = container.querySelector('#map-metric-name');
  const scorecardEl = container.querySelector('#county-mini-scorecard');
  const tbodyEl = container.querySelector('#counties-tbody');

  container.querySelector('#regions-pyramid-box').innerHTML = renderPopulationPyramid(AGE_PYRAMID, { compact: true });

  function renderMap() {
    const cfg = METRICS[activeMetric];
    metricNameEl.textContent = cfg.label;
    mapBox.innerHTML = renderEstoniaChoropleth(COUNTIES, cfg, activeMetric, selectedId);
  }

  function renderScorecard() {
    const c = COUNTIES.find((x) => x.id === selectedId) || COUNTIES[0];
    const sharePct = ((c.population / 1373101) * 100).toFixed(1);
    scorecardEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;">
        <strong id="scorecard-title" style="font-family:var(--serif);font-size:0.96rem;">${c.name} County (${c.code}) · Seat: ${c.seat}</strong>
        <span class="badge badge-amber">${sharePct}% of Estonia</span>
      </div>
      <div class="mini-scorecard">
        <div class="mini-stat"><div class="mini-stat-k">Population</div><div class="mini-stat-v tnum">${c.population.toLocaleString('en-US')}</div></div>
        <div class="mini-stat"><div class="mini-stat-k">Gross Wage</div><div class="mini-stat-v tnum">€${c.wageEur.toLocaleString('en-US')}</div></div>
        <div class="mini-stat"><div class="mini-stat-k">Unemployment</div><div class="mini-stat-v tnum">${c.unempPct.toFixed(1)}%</div></div>
        <div class="mini-stat"><div class="mini-stat-k">GDP (EE=100)</div><div class="mini-stat-v tnum">${c.gdpIndex}</div></div>
      </div>
      <p class="cite-line">Industries: ${c.industries} · Source: ${c.source}</p>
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
      renderMap();
      return;
    }
    const countyEl = ev.target.closest('[data-county]');
    if (countyEl) {
      selectedId = countyEl.dataset.county;
      renderMap();
      renderScorecard();
      renderTable();
      return;
    }
    const row = ev.target.closest('[data-row-county]');
    if (row) {
      selectedId = row.dataset.rowCounty;
      renderMap();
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

  container.querySelector('#btn-toggle-county-table').addEventListener('click', (ev) => {
    showTable = !showTable;
    const tblPanel = container.querySelector('#counties-table-panel');
    tblPanel.hidden = !showTable;
    ev.currentTarget.textContent = showTable ? 'Hide Table ↑' : '15-County Table ↓';
    if (showTable) tblPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  container.querySelector('#btn-export-counties').addEventListener('click', () => {
    const headers = ['Code', 'County', 'Seat', 'Population_2025', 'Median_Gross_Wage_EUR', 'Unemployment_Pct', 'GDP_Index_EE100', 'Area_km2', 'Industries', 'Source'];
    const rows = COUNTIES.map((c) => [c.code, c.name, c.seat, c.population, c.wageEur, c.unempPct, c.gdpIndex, c.areaKm2, c.industries, c.source]);
    exportRowsAsCsv('estonia-15-counties-2025.csv', headers, rows);
  });

  renderMap();
  renderScorecard();
  renderTable();
}
