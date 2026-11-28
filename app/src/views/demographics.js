import { AGE_PYRAMID, AGE_PYRAMID_2000, DEMOGRAPHIC_KPI } from '../data/datasets.js';
import { renderPopulationPyramid } from '../charts/svgCharts.js';
import { exportRowsAsCsv } from '../tools/exportCsv.js';
import { ensureSubviewStyles } from '../tools/subviewStyles.js';

const BROAD_COHORTS = [
  { group: 'Youth (0–14 years)', male: 107400, female: 102050, total: 209450, share: '15.3%', note: '2025 pre-school & basic school cohorts' },
  { group: 'Working Age (15–64 years)', male: 444900, female: 438800, total: 883700, share: '64.4%', note: 'Core labour supply base (ILO 15–74 subset)' },
  { group: 'Senior (65+ years)', male: 102980, female: 176971, total: 279951, share: '20.4%', note: 'Female longevity 83.2 yrs vs Male 74.5 yrs' },
];

export function renderView(container) {
  ensureSubviewStyles();
  let show2000 = true;

  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Demographics &amp; Population Structure</h1>
        <span class="slim-strip-meta">1 Jan 2025 Register: 1,373,101 residents · 2000 Census comparison &amp; PISA 2022</span>
      </div>
      <div style="display:flex;gap:6px;">
        <button id="btn-demo-2000" class="btn btn-primary" type="button">2000 Overlay</button>
        <button id="btn-export-demo" class="btn" type="button">Download Pyramid CSV</button>
      </div>
    </div>

    <div class="grid-main">
      <section class="panel" aria-labelledby="pyramid-title">
        <div class="panel-head">
          <div>
            <h2 id="pyramid-title" class="panel-title">Estonia Population Pyramid (2025 vs. 2000 Census Dashed)</h2>
            <p class="panel-sub">Male 655,280 (47.7%) vs. Female 717,821 (52.3%)</p>
          </div>
          <span class="badge badge-spruce">Census &amp; Register 2025</span>
        </div>
        <div id="pyramid-box" class="chart-wrap"></div>
        <p class="cite-line">Source: Statistics Estonia Demographic Yearbook (2025) &amp; 2000 Population Census.</p>
      </section>

      <aside class="panel" aria-labelledby="demo-kpi-title">
        <div class="panel-head">
          <div>
            <h2 id="demo-kpi-title" class="panel-title">Vital, Longevity &amp; Education Indicators</h2>
            <p class="panel-sub">Births, deaths, dependency &amp; OECD PISA 2022</p>
          </div>
        </div>
        <div class="scorecard-dl">
          ${DEMOGRAPHIC_KPI.map(
            (k) => `<div class="scorecard-item">
              <dt>${k.label}</dt>
              <dd class="tnum">${k.value}</dd>
              <div style="font-size:0.7rem;color:var(--muted);margin-top:2px;">${k.detail}</div>
              <div style="font-size:0.62rem;color:var(--spruce-dark);margin-top:2px;font-family:var(--mono);">${k.source}</div>
            </div>`,
          ).join('')}
        </div>
      </aside>
    </div>

    <section class="panel" aria-labelledby="cohort-title">
      <div class="panel-head">
        <div>
          <h2 id="cohort-title" class="panel-title">Broad Age Cohort Summary (2025)</h2>
          <p class="panel-sub">Reconciled against 1,373,101 resident total</p>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>Age Cohort</th><th class="num">Male</th><th class="num">Female</th><th class="num">Total Residents</th><th class="num">Share (%)</th><th>Demographic Note</th></tr>
          </thead>
          <tbody>
            ${BROAD_COHORTS.map(
              (c) => `<tr>
                <td><strong>${c.group}</strong></td>
                <td class="num">${c.male.toLocaleString('en-US')}</td>
                <td class="num">${c.female.toLocaleString('en-US')}</td>
                <td class="num"><strong>${c.total.toLocaleString('en-US')}</strong></td>
                <td class="num">${c.share}</td>
                <td>${c.note}</td>
              </tr>`,
            ).join('')}
            <tr>
              <td><strong>All Ages Total</strong></td>
              <td class="num"><strong>655,280</strong></td>
              <td class="num"><strong>717,821</strong></td>
              <td class="num"><strong>1,373,101</strong></td>
              <td class="num"><strong>100.0%</strong></td>
              <td>Statistics Estonia Population Register, 1 Jan 2025</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  `;

  const box = container.querySelector('#pyramid-box');
  const toggleBtn = container.querySelector('#btn-demo-2000');
  const draw = () => {
    toggleBtn.classList.toggle('btn-primary', show2000);
    box.innerHTML = renderPopulationPyramid(AGE_PYRAMID, { overlay2000: show2000 ? AGE_PYRAMID_2000 : null });
  };
  toggleBtn.addEventListener('click', () => {
    show2000 = !show2000;
    draw();
  });
  draw();

  container.querySelector('#btn-export-demo').addEventListener('click', () => {
    exportRowsAsCsv('estonia-population-pyramid-2025.csv', ['Age_Group', 'Male_2025', 'Female_2025', 'Total_2025', 'Source'], AGE_PYRAMID.map((b) => [b.group, b.male, b.female, b.male + b.female, 'Statistics Estonia 2025']));
  });
}
