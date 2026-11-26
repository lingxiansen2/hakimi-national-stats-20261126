import { MACRO_ANNUAL, MACRO_QUARTERLY, RELEASES } from '../data/datasets.js';
import { renderDualSeriesChart } from '../charts/svgCharts.js';

const TOPIC_HIGHLIGHTS = [
  { tag: 'Digital State', stat: '99.0% Online', desc: 'Public services digitized; ICT generates 10.8% of GVA (RIA / Stats EE, 2025)', href: '#economy' },
  { tag: 'Clean Power', stat: '38.4% Renewables', desc: 'Share of national electricity output from wind, solar & biomass (Elering, 2024)', href: '#releases' },
  { tag: 'Fiscal Anchor', stat: '23.6% Debt/GDP', desc: 'General government gross debt, lowest ratio in the EU (Eurostat, 2024)', href: '#economy' },
  { tag: 'Labour Market', stat: '7.1% Unemp.', desc: 'ILO unemployment down 0.4 pp from 2024 peak of 7.5% (LFS, 2025)', href: '#regions' },
  { tag: 'Age Structure', stat: '42.4 Yrs Median', desc: '1,373,101 residents; net migration +4,474 cushioned natural balance (2025)', href: '#demographics' },
  { tag: 'Regional Core', stat: '15 Counties', desc: 'Harju holds 47.0% of population; Tartu & Saare lead regional resilience (2025)', href: '#regions' },
];

export function renderView(container) {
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
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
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
          <div class="legend-row" style="margin:0;">
            <span class="legend-item"><span class="swatch" style="background:#146B5C;"></span> GDP (+)</span>
            <span class="legend-item"><span class="swatch" style="background:#A63A3A;"></span> GDP (-)</span>
            <span class="legend-item"><span class="swatch" style="background:#C97A16;"></span> <span id="legend-line-text">CPI %</span></span>
          </div>
          <div id="chart-readout" class="tnum" style="font-family:var(--mono);font-size:0.73rem;color:var(--ink);"></div>
        </div>
        <div id="hero-chart-box" class="chart-wrap"></div>
        <p class="cite-line">Source: Statistics Estonia National Accounts &amp; HICP, Eesti Pank, IMF WEO (2016–2025).</p>
      </section>

      <aside class="panel" aria-labelledby="latest-releases-title">
        <div class="panel-head">
          <div>
            <h2 id="latest-releases-title" class="panel-title">Latest Official Releases</h2>
            <p class="panel-sub">Recent statistical bulletins &amp; updates</p>
          </div>
          <a class="badge badge-spruce" href="#releases">Calendar →</a>
        </div>
        <ul class="release-list">
          ${RELEASES.slice(0, 4)
            .map(
              (r) => `
            <li class="release-item">
              <div class="release-meta">
                <span>${r.date} · ${r.code}</span>
                <span class="badge">${r.domain}</span>
              </div>
              <a class="release-title" href="#releases">${r.title}</a>
              <div class="release-detail">${r.detail} <em>(${r.source})</em></div>
            </li>`,
            )
            .join('')}
        </ul>
      </aside>
    </div>

    <section class="panel" aria-labelledby="topics-title">
      <div class="panel-head">
        <div>
          <h2 id="topics-title" class="panel-title">Explore National Statistical Domains</h2>
          <p class="panel-sub">Direct indicators with institutional sources and reference years</p>
        </div>
        <a class="btn" href="#economy">Open CPI Calculator &amp; Tables →</a>
      </div>
      <div class="topic-grid">
        ${TOPIC_HIGHLIGHTS.map(
          (t) => `
          <a class="topic-card" href="${t.href}">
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
