import { INDICATORS_CATALOG, RELEASES } from '../data/datasets.js';
import { ensureSubviewStyles } from '../tools/subviewStyles.js';

export function renderView(container) {
  ensureSubviewStyles();
  let query = '';
  let domain = 'All';
  const domains = ['All', 'Economy', 'Prices', 'Labour', 'Energy', 'Public Finance', 'Demographics'];

  container.innerHTML = `
    <div class="slim-strip">
      <div class="slim-strip-left">
        <h1>Statistical Release Calendar &amp; Indicator Catalog</h1>
        <span class="slim-strip-meta">Published bulletins, scheduled releases &amp; standardized series codes</span>
      </div>
    </div>

    <section class="panel">
      <div class="filter-bar">
        <input id="release-search" type="search" placeholder="Filter releases &amp; indicators (e.g. GDP, CPI, wage, renewable, Harju)…" aria-label="Search releases and indicators">
        <div class="seg-group" role="group" aria-label="Filter by domain">
          ${domains.map((d) => `<button class="seg-btn ${d === 'All' ? 'is-active' : ''}" data-domain="${d}" type="button">${d}</button>`).join('')}
        </div>
      </div>
      <h2 class="panel-title" style="margin-bottom:8px;">Release Schedule (2025)</h2>
      <div id="releases-table-box" class="table-wrap"></div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <h2 class="panel-title">Official Indicator Reference Catalog</h2>
          <p class="panel-sub">Standardized codes, units, latest values, and primary reporting bodies</p>
        </div>
      </div>
      <div id="catalog-table-box" class="table-wrap"></div>
    </section>
  `;

  const searchEl = container.querySelector('#release-search');
  const releasesBox = container.querySelector('#releases-table-box');
  const catalogBox = container.querySelector('#catalog-table-box');

  function renderTables() {
    const q = query.trim().toLowerCase();
    const filteredReleases = RELEASES.filter((r) => {
      const domainOk = domain === 'All' || r.domain === domain;
      const textOk = !q || `${r.code} ${r.domain} ${r.title} ${r.detail} ${r.source}`.toLowerCase().includes(q);
      return domainOk && textOk;
    });

    releasesBox.innerHTML = filteredReleases.length
      ? `<table class="data-table">
          <thead>
            <tr><th>Date</th><th>Code</th><th>Domain</th><th>Release Title &amp; Key Finding</th><th>Status</th><th>Source</th></tr>
          </thead>
          <tbody>
            ${filteredReleases
              .map(
                (r) => `
              <tr>
                <td class="tnum">${r.date}</td>
                <td><span class="badge">${r.code}</span></td>
                <td>${r.domain}</td>
                <td><strong>${r.title}</strong><div style="font-size:0.75rem;color:var(--muted);white-space:normal;">${r.detail}</div></td>
                <td><span class="badge ${r.status === 'Published' ? 'badge-spruce' : 'badge-amber'}">${r.status}</span></td>
                <td>${r.source}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>`
      : '<p style="color:var(--muted);">No releases match the current filter.</p>';

    const filteredCatalog = INDICATORS_CATALOG.filter((c) => !q || `${c.code} ${c.name} ${c.source} ${c.year}`.toLowerCase().includes(q));
    catalogBox.innerHTML = filteredCatalog.length
      ? `<table class="data-table">
          <thead>
            <tr><th>Code</th><th>Indicator</th><th class="num">Latest</th><th>Unit</th><th>Ref. Year</th><th>Freq.</th><th>Source Institution</th></tr>
          </thead>
          <tbody>
            ${filteredCatalog
              .map(
                (c) => `
              <tr>
                <td><span class="badge">${c.code}</span></td>
                <td><strong>${c.name}</strong></td>
                <td class="num"><strong>${c.value}</strong></td>
                <td>${c.unit}</td>
                <td class="tnum">${c.year}</td>
                <td>${c.freq}</td>
                <td>${c.source}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>`
      : '<p style="color:var(--muted);">No indicators match the search query.</p>';
  }

  searchEl.addEventListener('input', () => {
    query = searchEl.value;
    renderTables();
  });

  container.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-domain]');
    if (!btn) return;
    domain = btn.dataset.domain;
    for (const b of container.querySelectorAll('[data-domain]')) b.classList.toggle('is-active', b === btn);
    renderTables();
  });

  renderTables();
}
