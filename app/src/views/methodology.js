import { ensureSubviewStyles } from '../tools/subviewStyles.js';

export function renderView(container) {
  ensureSubviewStyles();
  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Methodology, Standards &amp; Data Governance</h1>
        <span class="slim-strip-meta">European Statistics Code of Practice · ESA 2010 · HICP · ILO Labour Standards</span>
      </div>
    </div>

    <div class="grid-2">
      <section class="panel">
        <h2 class="panel-title">European Statistics Code of Practice</h2>
        <p class="panel-sub">Institutional independence, confidentiality, and methodological soundness</p>
        <ul style="padding-left:18px;font-size:0.86rem;line-height:1.6;">
          <li><strong>National Accounts (ESA 2010):</strong> Chain-linked GDP volumes referenced to 2015 prices; quarterly figures seasonally and calendar-adjusted via X-13ARIMA-SEATS.</li>
          <li><strong>Consumer Prices (HICP / CPI):</strong> Laspeyres-type index (2015 = 100) updated annually with household final monetary consumption expenditure weights under COICOP classification.</li>
          <li><strong>Labour Force &amp; Wages:</strong> Unemployment measured per International Labour Organization (ILO) 15–74 criteria; average gross wages cover full-time equivalent employees from Tax and Customs Board declarations.</li>
          <li><strong>Population Register &amp; Census:</strong> Resident counts combine the Estonian Population Register with residency index verification (Statistics Estonia 2021–2025 methodology).</li>
        </ul>
      </section>

      <section class="panel">
        <h2 class="panel-title">Primary Custodians &amp; Revision Policy</h2>
        <p class="panel-sub">Institutional sources cited across Nordic Ledger tables and charts</p>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Institution</th><th>Domain Scope</th><th>Revision Cycle</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>Statistics Estonia</strong></td><td>GDP, CPI, Wages, Census, Counties</td><td>Flash T+30d, Final T+60d</td></tr>
              <tr><td><strong>Eesti Pank (Bank of Estonia)</strong></td><td>Macro Forecasts, Balance of Payments</td><td>Semi-annual &amp; Monthly</td></tr>
              <tr><td><strong>Eurostat</strong></td><td>HICP Harmonisation, Public Debt (EDP)</td><td>April &amp; October Notifications</td></tr>
              <tr><td><strong>Elering &amp; Environment Agency</strong></td><td>Electricity Generation &amp; Renewables</td><td>Monthly / Annual Verified</td></tr>
              <tr><td><strong>RIA (Information System Authority)</strong></td><td>Digital Public Services &amp; e-Estonia</td><td>Annual Digital State Audit</td></tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}
