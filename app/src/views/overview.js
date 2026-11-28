import { EU27_ANNUAL, MACRO_ANNUAL, MACRO_QUARTERLY, RELEASES } from '../data/datasets.js';
import { renderDualSeriesChart } from '../charts/svgCharts.js';
import { renderHeadlineStrip } from '../headline.js';

const STRUCTURAL_HIGHLIGHTS = [
  { tag: 'Foreign Trade', stat: '€29.9B Exports', desc: '€17.4B goods + €12.5B svcs · +€2.9B svc surplus (Stats EE, 2024)', href: '#economy' },
  { tag: 'Digital Republic', stat: '99.0% Online', desc: '10.8% ICT GVA · #1 EU e-Gov (RIA / Stats EE, 2025)', href: '#methodology' },
  { tag: 'Clean Power', stat: '38.4% Renew.', desc: '+6.1 pp YoY · Wind & solar growth (Elering, 2024)', href: '#releases' },
  { tag: 'Education (PISA)', stat: '#1 in EU', desc: '510 Math · 511 Read · 526 Sci (OECD PISA 2022)', href: '#demographics' },
  { tag: 'Regional Spread', stat: '1.50× Wage', desc: 'Harju €2,310 vs Valga €1,535 (Stats EE, 2025)', href: '#regions' },
  { tag: 'Housing & CPI', stat: '+46.8% 5-Yr', desc: '2020–2025 cumulative HICP jump (Eurostat, 2025)', href: '#economy' },
];

export function renderView(container, routeCtx) {
  if (routeCtx?.strip && !routeCtx.strip.hasChildNodes()) {
    renderHeadlineStrip(routeCtx.strip);
  }
  let range = '10y';
  let lineMetric = 'cpiPct';
  let showEu = false;
  let activeIdx = null;
  let secularCache = null;
  let lastCompact = window.innerWidth <= 680;

  container.innerHTML = `
    <div class="grid-main">
      <section class="panel" aria-labelledby="hero-chart-title">
        <div class="panel-head">
          <div>
            <h2 id="hero-chart-title" class="panel-title">Macroeconomic Cycle: Real GDP vs. <span id="hero-line-name">CPI Inflation</span></h2>
            <p class="panel-sub">Aligned dual-axis: Real GDP bars (left) &amp; <span id="hero-axis-sub">CPI % (right)</span></p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;align-items:center;">
            <div class="seg-group" role="group" aria-label="Timeframe">
              <button class="seg-btn" data-range="30y" type="button">1995–2025</button>
              <button class="seg-btn is-active" data-range="10y" type="button">2016–2025</button>
              <button class="seg-btn" data-range="qtr" type="button">Quarterly</button>
            </div>
            <div class="seg-group" role="group" aria-label="Overlay series">
              <button class="seg-btn is-active" data-line="cpiPct" type="button">CPI %</button>
              <button class="seg-btn" data-line="realWagePct" type="button">Real Wage %</button>
            </div>
            <button id="btn-eu-toggle" class="btn" type="button" style="font-size:0.69rem;padding:3px 7px;">+ EU-27</button>
          </div>
        </div>
        <div class="readout-bar">
          <div class="legend-row">
            <span class="legend-item"><span class="swatch" style="background:#146B5C;"></span> GDP (+)</span>
            <span class="legend-item"><span class="swatch" style="background:#A63A3A;"></span> GDP (-)</span>
            <span class="legend-item"><span class="swatch" style="background:#C97A16;"></span> <span id="legend-line-text">CPI %</span></span>
            <span id="legend-eu-item" class="legend-item" hidden><span class="swatch" style="background:#2B5B84;"></span> EU-27 Avg</span>
          </div>
          <div id="chart-readout" class="tnum" style="font-family:var(--mono);font-size:0.69rem;color:var(--ink);"></div>
        </div>
        <div id="hero-chart-box" class="chart-wrap"></div>
        <p id="hero-cite" class="cite-line">Source: Statistics Estonia National Accounts &amp; HICP, Eesti Pank, IMF WEO (2016–2025).</p>
      </section>

      <aside class="panel" aria-labelledby="latest-releases-title">
        <div class="panel-head">
          <div>
            <h2 id="latest-releases-title" class="panel-title">Latest Official Releases</h2>
            <p class="panel-sub">Recent bulletins &amp; Eurostat comparisons</p>
          </div>
          <a class="badge badge-spruce" href="#releases">Calendar →</a>
        </div>
        <ul class="release-list">
          ${RELEASES.slice(0, 3)
            .map(
              (r) => `<li class="release-item">
                <div class="release-meta"><span>${r.date} · ${r.code}</span><span class="badge">${r.domain}</span></div>
                <a class="release-title" href="#releases">${r.title}</a>
                <div class="release-detail">${r.detail} <em>(${r.source})</em></div>
              </li>`,
            )
            .join('')}
        </ul>
        <div class="bench-box">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <strong style="font-size:0.76rem;font-family:var(--serif);">Estonia vs. EU-27 Structural Benchmark</strong>
            <span class="badge">Eurostat / RIA 2024–25</span>
          </div>
          <div class="bench-grid">
            <div class="bench-item"><div class="bench-k">Debt / GDP</div><div class="bench-v tnum">24.4%</div><div class="bench-s">vs 81.6% EU-27</div></div>
            <div class="bench-item"><div class="bench-k">Digital Gov</div><div class="bench-v tnum">99.0%</div><div class="bench-s">10.8% ICT GVA</div></div>
            <div class="bench-item"><div class="bench-k">Renewables</div><div class="bench-v tnum">38.4%</div><div class="bench-s">+6.1 pp YoY</div></div>
          </div>
        </div>
      </aside>
    </div>

    <section class="panel" aria-labelledby="topics-title">
      <div class="panel-head" style="margin-bottom:5px;">
        <div><h2 id="topics-title" class="panel-title">Structural Benchmarks &amp; Sectoral Highlights</h2></div>
        <div style="display:flex;gap:6px;">
          <a class="btn" href="#regions">County Map →</a>
          <a class="btn btn-primary" href="#economy">CPI &amp; Basket Tool →</a>
        </div>
      </div>
      <div class="topic-grid">
        ${STRUCTURAL_HIGHLIGHTS.map(
          (t) => `<a class="topic-card" href="${t.href}">
            <span class="topic-tag">${t.tag}</span>
            <span class="topic-stat tnum">${t.stat}</span>
            <span class="topic-desc">${t.desc}</span>
          </a>`,
        ).join('')}
      </div>
    </section>
  `;

  const chartBox = container.querySelector('#hero-chart-box');
  const lineNameEl = container.querySelector('#hero-line-name');
  const axisSubEl = container.querySelector('#hero-axis-sub');
  const legendTextEl = container.querySelector('#legend-line-text');
  const legendEuEl = container.querySelector('#legend-eu-item');
  const readoutEl = container.querySelector('#chart-readout');
  const citeEl = container.querySelector('#hero-cite');
  const euBtn = container.querySelector('#btn-eu-toggle');

  function getSeries() {
    if (range === '30y' && secularCache) return secularCache;
    return range === 'qtr' ? MACRO_QUARTERLY : MACRO_ANNUAL;
  }

  function updateReadout(series) {
    const idx = activeIdx !== null && activeIdx < series.length ? activeIdx : series.length - 1;
    const p = series[idx];
    const lbl = p.year ?? p.label;
    const gSign = p.gdpGrowth > 0 ? '+' : '';
    const v = p[lineMetric] ?? p.cpiPct;
    const vSign = v > 0 ? '+' : '';
    const lName = range === '30y' || lineMetric === 'cpiPct' ? 'CPI' : 'Real Wage';
    const note = p.milestone ? ` · ${p.milestone}` : p.avgWage ? ` · Wage €${p.avgWage.toLocaleString('en-US')}` : '';
    readoutEl.textContent = `${lbl}: GDP ${gSign}${p.gdpGrowth}% · ${lName} ${vSign}${v}%${note}`;
  }

  function updateChart() {
    const series = getSeries();
    const isSecular = range === '30y';
    const effectiveLine = isSecular ? 'cpiPct' : lineMetric;
    const lineLabel = effectiveLine === 'cpiPct' ? 'CPI Inflation' : 'Real Wage Growth';
    lineNameEl.textContent = lineLabel;
    axisSubEl.textContent = effectiveLine === 'cpiPct' ? 'CPI % (right)' : 'Real Wage % (right)';
    legendTextEl.textContent = `${lineLabel} (%)`;
    const euOn = showEu && range === '10y' && effectiveLine === 'cpiPct';
    legendEuEl.hidden = !euOn;
    euBtn.hidden = range !== '10y' || effectiveLine !== 'cpiPct';
    euBtn.classList.toggle('btn-primary', euOn);
    citeEl.textContent = isSecular
      ? 'Source: World Bank WDI, IMF WEO, Eurostat & Statistics Estonia (1995–2025).'
      : 'Source: Statistics Estonia National Accounts & HICP, Eesti Pank, Eurostat (2016–2025).';

    chartBox.innerHTML = renderDualSeriesChart(series, {
      lineKey: effectiveLine,
      lineLabel: effectiveLine === 'cpiPct' ? 'CPI' : 'Real Wage',
      secular: isSecular,
      euSeries: euOn ? EU27_ANNUAL : null,
      compact: window.innerWidth <= 680,
    });
    updateReadout(series);
  }

  chartBox.addEventListener('mousemove', (ev) => {
    const hit = ev.target.closest('.chart-hit');
    if (!hit) return;
    activeIdx = Number(hit.dataset.idx);
    updateReadout(getSeries());
  });
  chartBox.addEventListener('mouseleave', () => {
    activeIdx = null;
    updateReadout(getSeries());
  });

  euBtn.addEventListener('click', () => {
    showEu = !showEu;
    updateChart();
  });

  container.addEventListener('click', async (ev) => {
    const btn = ev.target.closest('.seg-btn');
    if (!btn) return;
    if (btn.dataset.range) {
      range = btn.dataset.range;
      activeIdx = null;
      if (range === '30y' && !secularCache) {
        secularCache = (await import('../data/secularData.js')).SECULAR_1995_2025;
      }
      for (const b of container.querySelectorAll('[data-range]')) b.classList.toggle('is-active', b === btn);
      updateChart();
    } else if (btn.dataset.line) {
      lineMetric = btn.dataset.line;
      for (const b of container.querySelectorAll('[data-line]')) b.classList.toggle('is-active', b === btn);
      updateChart();
    }
  });

  const onResize = () => {
    if (!document.body.contains(chartBox)) {
      window.removeEventListener('resize', onResize);
      return;
    }
    const nowCompact = window.innerWidth <= 680;
    if (nowCompact !== lastCompact) {
      lastCompact = nowCompact;
      updateChart();
    }
  };
  window.addEventListener('resize', onResize);

  updateChart();
}
