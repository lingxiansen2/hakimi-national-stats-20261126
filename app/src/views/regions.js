import { AGE_PYRAMID, AGE_PYRAMID_2000, COUNTIES } from '../data/datasets.js';
import { renderEstoniaChoropleth } from '../charts/estoniaMap.js';
import { renderPopulationPyramid } from '../charts/svgCharts.js';
import { exportRowsAsCsv } from '../tools/exportCsv.js';
import { ensureSubviewStyles } from '../tools/subviewStyles.js';

const METRICS = {
  wageEur: { label: 'Median Gross Wage', fmt: (c) => `€${c.wageEur.toLocaleString('en-US')}`, shortFmt: (c) => `€${c.wageEur}`, scaleFmt: (v) => `€${Math.round(v).toLocaleString('en-US')}`, tone: 'spruce' },
  population: { label: 'Population (2025)', fmt: (c) => c.population.toLocaleString('en-US'), shortFmt: (c) => `${Math.round(c.population / 1000)}k`, scaleFmt: (v) => `${Math.round(v / 1000)}k`, tone: 'spruce' },
  unempPct: { label: 'Unemployment %', fmt: (c) => `${c.unempPct.toFixed(1)}%`, shortFmt: (c) => `${c.unempPct.toFixed(1)}%`, scaleFmt: (v) => `${v.toFixed(1)}%`, tone: 'amber' },
  gdpIndex: { label: 'GDP Index (EE=100)', fmt: (c) => `${c.gdpIndex}`, shortFmt: (c) => `${c.gdpIndex}`, scaleFmt: (v) => `${Math.round(v)}`, tone: 'spruce' },
};

const EE_AVG = { id: 'ee', name: 'Estonia Avg', population: 91540, wageEur: 2072, unempPct: 7.1, gdpIndex: 100 };

export function renderView(container, routeCtx) {
  ensureSubviewStyles();
  let activeMetric = 'wageEur';
  let selectedId = COUNTIES.some((c) => c.id === routeCtx?.param) ? routeCtx.param : 'harju';
  let compareId = 'ee';
  let show2000 = true;
  let sortCol = 'population';
  let sortDir = -1;
  let showTable = false;

  const compareOpts = [`<option value="ee">vs EE Avg (€2,072)</option>`]
    .concat(COUNTIES.map((c) => `<option value="${c.id}">vs ${c.name} (€${c.wageEur})</option>`))
    .join('');

  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Estonia 15 Counties &amp; Demographics</h1>
        <span class="slim-strip-meta">1,373,101 residents (2025 vs 2000 Census)</span>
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
            <p class="panel-sub">Click any county polygon to inspect &amp; benchmark</p>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <select id="compare-select" aria-label="Compare selected county against" style="padding:2px 6px;border:1px solid var(--border);border-radius:4px;font-size:0.72rem;background:var(--surface);">${compareOpts}</select>
          </div>
        </div>
        <div id="estonia-map-box" class="chart-wrap"></div>
        <div id="county-mini-scorecard"></div>
      </section>

      <section class="panel" aria-labelledby="pyramid-panel-title">
        <div class="panel-head">
          <div>
            <h2 id="pyramid-panel-title" class="panel-title">Population Pyramid (2025 vs. 2000)</h2>
            <p class="panel-sub">1,373,101 residents · Median age 42.4 yrs (vs 38.0 in 2000)</p>
          </div>
          <div style="display:flex;gap:5px;align-items:center;">
            <button id="btn-2000-overlay" class="btn btn-primary" type="button" style="font-size:0.68rem;padding:2px 7px;">2000 Overlay</button>
            <a class="badge badge-amber" href="#demographics">Full →</a>
          </div>
        </div>
        <div id="regions-pyramid-box" class="chart-wrap"></div>
        <div style="font-size:0.68rem;color:var(--muted);margin-top:2px;">
          <strong>Age Dependency Bands:</strong>
          <div class="dep-bar" aria-label="Dependency ratios 0-14 15.3%, 15-64 64.4%, 65+ 20.4%">
            <span style="width:15.3%;background:#2B5B84;">0–14: 15.3%</span>
            <span style="width:64.4%;background:#146B5C;">15–64 Working Age: 64.4%</span>
            <span style="width:20.4%;background:#C97A16;">65+: 20.4%</span>
          </div>
        </div>
        <div class="mini-scorecard" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:4px;">
          <div class="mini-stat"><div class="mini-stat-k">Life Expectancy</div><div class="mini-stat-v tnum">74.5M / 83.2F</div></div>
          <div class="mini-stat"><div class="mini-stat-k">Net Migration</div><div class="mini-stat-v tnum">+4,474</div></div>
          <div class="mini-stat"><div class="mini-stat-k">OECD PISA #1 EU</div><div class="mini-stat-v tnum">510M / 526S</div></div>
        </div>
        <p class="cite-line">Source: Statistics Estonia Register (2025), 2000 Census (dashed), OECD PISA 2022.</p>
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
  const pyramidBox = container.querySelector('#regions-pyramid-box');
  const overlayBtn = container.querySelector('#btn-2000-overlay');
  const compareSel = container.querySelector('#compare-select');
  const tbodyEl = container.querySelector('#counties-tbody');

  function renderPyramid() {
    overlayBtn.classList.toggle('btn-primary', show2000);
    pyramidBox.innerHTML = renderPopulationPyramid(AGE_PYRAMID, {
      compact: true,
      overlay2000: show2000 ? AGE_PYRAMID_2000 : null,
    });
  }

  function renderMap() {
    const cfg = METRICS[activeMetric];
    metricNameEl.textContent = cfg.label;
    mapBox.innerHTML = renderEstoniaChoropleth(COUNTIES, cfg, activeMetric, selectedId);
  }

  function renderScorecard() {
    const c = COUNTIES.find((x) => x.id === selectedId) || COUNTIES[0];
    const ref = compareId === 'ee' ? EE_AVG : COUNTIES.find((x) => x.id === compareId) || EE_AVG;
    const rankWage = [...COUNTIES].sort((a, b) => b.wageEur - a.wageEur).findIndex((x) => x.id === c.id) + 1;
    const wageDiffPct = (((c.wageEur - ref.wageEur) / ref.wageEur) * 100).toFixed(1);
    const unempDiffPp = (c.unempPct - ref.unempPct).toFixed(1);
    const sharePct = ((c.population / 1373101) * 100).toFixed(1);
    scorecardEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px;gap:6px;flex-wrap:wrap;">
        <strong id="scorecard-title" style="font-family:var(--serif);font-size:0.94rem;">${c.name} (${c.code}) · ${c.seat}</strong>
        <span class="badge badge-amber">#${rankWage} of 15 Wage · ${sharePct}% Pop</span>
      </div>
      <div class="mini-scorecard">
        <div class="mini-stat"><div class="mini-stat-k">Population</div><div class="mini-stat-v tnum">${c.population.toLocaleString('en-US')}</div></div>
        <div class="mini-stat"><div class="mini-stat-k">Gross Wage</div><div class="mini-stat-v tnum">€${c.wageEur.toLocaleString('en-US')} <span style="font-size:0.64rem;color:${Number(wageDiffPct) >= 0 ? 'var(--spruce)' : 'var(--danger)'};">(${Number(wageDiffPct) >= 0 ? '+' : ''}${wageDiffPct}%)</span></div></div>
        <div class="mini-stat"><div class="mini-stat-k">Unemp.</div><div class="mini-stat-v tnum">${c.unempPct.toFixed(1)}% <span style="font-size:0.64rem;color:${Number(unempDiffPp) <= 0 ? 'var(--spruce)' : 'var(--danger)'};">(${Number(unempDiffPp) >= 0 ? '+' : ''}${unempDiffPp}pp)</span></div></div>
        <div class="mini-stat"><div class="mini-stat-k">GDP (EE=100)</div><div class="mini-stat-v tnum">${c.gdpIndex}</div></div>
      </div>
      <p class="cite-line">vs ${ref.name} · Industries: ${c.industries} · Source: ${c.source}</p>
    `;
  }

  function renderTable() {
    const sorted = [...COUNTIES].sort((a, b) => (a[sortCol] - b[sortCol]) * sortDir);
    tbodyEl.innerHTML = sorted
      .map(
        (c) => `<tr data-row-county="${c.id}" style="cursor:pointer;${c.id === selectedId ? 'background:var(--spruce-soft);' : ''}">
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

  overlayBtn.addEventListener('click', () => {
    show2000 = !show2000;
    renderPyramid();
  });

  compareSel.addEventListener('change', () => {
    compareId = compareSel.value;
    renderScorecard();
  });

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
    exportRowsAsCsv('estonia-15-counties-2025.csv', headers, COUNTIES.map((c) => [c.code, c.name, c.seat, c.population, c.wageEur, c.unempPct, c.gdpIndex, c.areaKm2, c.industries, c.source]));
  });

  renderPyramid();
  renderMap();
  renderScorecard();
  renderTable();
}
