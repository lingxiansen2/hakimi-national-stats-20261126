import { AGE_PYRAMID, DEMOGRAPHIC_KPI } from '../data/datasets.js';
import { renderPopulationPyramid } from '../charts/svgCharts.js';
import { exportRowsAsCsv } from '../tools/exportCsv.js';

const BROAD_COHORTS = [
  { group: 'Youth (0–14 years)', male: 107400, female: 102050, total: 209450, share: '15.3%', note: '2025 pre-school & basic school cohorts' },
  { group: 'Working Age (15–64 years)', male: 444900, female: 438800, total: 883700, share: '64.4%', note: 'Core labour supply base (ILO 15–74 subset)' },
  { group: 'Senior (65+ years)', male: 102980, female: 176971, total: 279951, share: '20.4%', note: 'Female longevity 83.2 yrs vs Male 74.5 yrs' },
];

export function renderView(container) {
  container.innerHTML = `
    <div class="section-intro">
      <div>
        <h1>Demographics &amp; Population Structure</h1>
        <p>1 January 2025 resident register totals (1,373,101), five-year age pyramid, and vital balance.</p>
      </div>
      <button id="btn-export-demo" class="btn btn-primary" type="button">Download Pyramid CSV</button>
    </div>

    <div class="grid-main">
      <section class="panel" aria-labelledby="pyramid-title">
        <div class="panel-head">
          <div>
            <h2 id="pyramid-title" class="panel-title">Estonia Population Pyramid (1 Jan 2025)</h2>
            <p class="panel-sub">Five-year age cohorts by sex — Male 655,280 (47.7%) vs. Female 717,821 (52.3%)</p>
          </div>
          <span class="badge badge-spruce">Census &amp; Register 2025</span>
        </div>
        <div id="pyramid-box" class="chart-wrap"></div>
        <p class="cite-line">Source: Statistics Estonia Demographic Yearbook &amp; Population Register, Jan 2025.</p>
      </section>

      <aside class="panel" aria-labelledby="demo-kpi-title">
        <div class="panel-head">
          <div>
            <h2 id="demo-kpi-title" class="panel-title">Vital &amp; Longevity Indicators</h2>
            <p class="panel-sub">Registered births, deaths, migration &amp; dependency</p>
          </div>
        </div>
        <div class="scorecard-dl">
          ${DEMOGRAPHIC_KPI.map(
            (k) => `
            <div class="scorecard-item">
              <dt>${k.label}</dt>
              <dd class="tnum">${k.value}</dd>
              <div style="font-size:0.74rem;color:var(--muted);margin-top:2px;">${k.detail}</div>
              <div style="font-size:0.67rem;color:var(--spruce-dark);margin-top:3px;font-family:var(--mono);">${k.source}</div>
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
            <tr>
              <th>Age Cohort</th>
              <th class="num">Male</th>
              <th class="num">Female</th>
              <th class="num">Total Residents</th>
              <th class="num">Share (%)</th>
              <th>Demographic Note</th>
            </tr>
          </thead>
          <tbody>
            ${BROAD_COHORTS.map(
              (c) => `
              <tr>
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

  container.querySelector('#pyramid-box').innerHTML = renderPopulationPyramid(AGE_PYRAMID);

  container.querySelector('#btn-export-demo').addEventListener('click', () => {
    const headers = ['Age_Group', 'Male', 'Female', 'Total', 'Source'];
    const rows = AGE_PYRAMID.map((b) => [b.group, b.male, b.female, b.male + b.female, 'Statistics Estonia 2025']);
    exportRowsAsCsv('estonia-population-pyramid-2025.csv', headers, rows);
  });
}
