import { MACRO_ANNUAL, MACRO_QUARTERLY, RELEASES } from '../data/datasets.js';
import { renderDualSeriesChart } from '../charts/svgCharts.js';
import { renderHeadlineStrip } from '../headline.js';

const DOMAIN_DIRECTORY = [
  { tag: 'Economy & GDP', stat: '€41.2B', desc: '+1.6% real growth (Stats EE / IMF, 2025)', href: '#economy' },
  { tag: 'Prices & CPI', stat: '4.1% HICP', desc: '160.2 index, 2015=100 (Eurostat, 2025)', href: '#economy' },
  { tag: 'Labour & Wages', stat: '€2,072/mo', desc: '7.1% ILO unemp. (Wage Survey, 2025)', href: '#economy' },
  { tag: 'Population', stat: '1,373,101', desc: '42.4 yrs median age (Register, Jan 2025)', href: '#demographics' },
  { tag: '15 Counties', stat: 'Harju 47.0%', desc: '645,277 residents; Tartu €2,045 (2025)', href: '#regions' },
  { tag: 'Energy & Gov', stat: '38.4% Clean', desc: '99% e-services; 24.4% debt (RIA/Elering)', href: '#releases' },
];

export function renderView(container, routeCtx) {
  if (routeCtx?.strip && !routeCtx.strip.hasChildNodes()) {
    renderHeadlineStrip(routeCtx.strip);
  }
  let range = '10y';
  let lineMetric = 'cpiPct';
  let activeIdx = null;
  let lastCompact = window.innerWidth <= 680;

  container.innerHTML = `
    <div class="grid-main">
      <section class="panel" aria-labelledby="hero-chart-title">
        <div class="panel-head">
          <div>
            <h2 id="hero-chart-title" class="panel-title">Macroeconomic Cycle: Real GDP vs. <span id="hero-line-name">CPI Inflation</span></h2>
            <p class="panel-sub">Aligned dual-axis: Real GDP volume bars (left) &amp; <span id="hero-axis-sub">CPI % (right)</span></p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;">
            <div class="seg-group" role="group" aria-label="Timeframe">
              <button class="seg-btn is-active" data-range="10y" type="button">2016–2025</button>
              <button class="seg-btn" data-range="5y" type="button">2020–2025</button>
              <button class="seg-btn" data-range="qtr" type="button">Quarterly</button>
            </div>
            <div class="seg-group" role="group" aria-label="Overlay series">
              <button class="seg-btn is-active" data-line="cpiPct" type="button">CPI %</button>
              <button class="seg-btn" data-line="realWagePct" type="button">Real Wage %</button>
            </div>
          </div>
        </div>
        <div class="readout-bar">
          <div class="legend-row">
            <span class="legend-item"><span class="swatch" style="background:#146B5C;"></span> GDP (+)</span>
            <span class="legend-item"><span class="swatch" style="background:#A63A3A;"></span> GDP (-)</span>
            <span class="legend-item"><span class="swatch" style="background:#C97A16;"></span> <span id="legend-line-text">CPI %</span></span>
          </div>
          <div id="chart-readout" class="tnum" style="font-family:var(--mono);font-size:0.71rem;color:var(--ink);"></div>
        </div>
        <div id="hero-chart-box" class="chart-wrap"></div>
        <p class="cite-line">Source: Statistics Estonia National Accounts &amp; HICP, Eesti Pank, IMF WEO (2016–2025).</p>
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
              (r) => `
            <li class="release-item">
              <div class="release-meta"><span>${r.date} · ${r.code}</span><span class="badge">${r.domain}</span></div>
              <a class="release-title" href="#releases">${r.title}</a>
              <div class="release-detail">${r.detail} <em>(${r.source})</em></div>
            </li>`,
            )
            .join('')}
        </ul>
        <div class="bench-box">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <strong style="font-size:0.78rem;font-family:var(--serif);">Estonia vs. EU-27 Benchmark</strong>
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
      <div class="panel-head" style="margin-bottom:6px;">
        <div>
          <h2 id="topics-title" class="panel-title">6-Domain National Statistical Directory</h2>
        </div>
        <div style="display:flex;gap:6px;">
          <a class="btn" href="#regions">County Map →</a>
          <a class="btn btn-primary" href="#economy">CPI Calculator &amp; Tables →</a>
        </div>
      </div>
      <div class="topic-grid">
        ${DOMAIN_DIRECTORY.map(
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
  const readoutEl = container.querySelector('#chart-readout');

  function getSeries() {
    return range === '5y' ? MACRO_ANNUAL.slice(4) : range === 'qtr' ? MACRO_QUARTERLY : MACRO_ANNUAL;
  }

  function updateReadout(series) {
    const idx = activeIdx !== null && activeIdx < series.length ? activeIdx : series.length - 1;
    const p = series[idx];
    const lbl = p.year ?? p.label;
    const gSign = p.gdpGrowth > 0 ? '+' : '';
    const v = p[lineMetric];
    const vSign = v > 0 ? '+' : '';
    const lName = lineMetric === 'cpiPct' ? 'CPI' : 'Real Wage';
    const wageNote = p.avgWage ? ` · Wage €${p.avgWage.toLocaleString('en-US')}` : '';
    readoutEl.textContent = `${lbl}: GDP ${gSign}${p.gdpGrowth}% · ${lName} ${vSign}${v}%${wageNote}`;
  }

  function updateChart() {
    const series = getSeries();
    const lineLabel = lineMetric === 'cpiPct' ? 'CPI Inflation' : 'Real Wage Growth';
    lineNameEl.textContent = lineLabel;
    axisSubEl.textContent = lineMetric === 'cpiPct' ? 'CPI % (right)' : 'Real Wage % (right)';
    legendTextEl.textContent = `${lineLabel} (%)`;
    chartBox.innerHTML = renderDualSeriesChart(series, {
      lineKey: lineMetric,
      lineLabel: lineMetric === 'cpiPct' ? 'CPI' : 'Real Wage',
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

  container.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.seg-btn');
    if (!btn) return;
    if (btn.dataset.range) {
      range = btn.dataset.range;
      activeIdx = null;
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
