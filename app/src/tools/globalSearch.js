import { ensureSubviewStyles } from './subviewStyles.js';

let datasetPromise = null;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function runGlobalSearch(input, box) {
  ensureSubviewStyles();
  const q = input.value.trim().toLowerCase();
  if (!q) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  if (!datasetPromise) datasetPromise = import('../data/datasets.js');
  const ds = await datasetPromise;
  const hits = [];
  for (const c of ds.INDICATORS_CATALOG) {
    if (`${c.code} ${c.name} ${c.source}`.toLowerCase().includes(q)) {
      hits.push({ href: '#economy', kind: c.code, title: c.name, meta: `${c.value} · ${c.source}, ${c.year}` });
    }
  }
  for (const r of ds.COUNTIES) {
    if (`${r.name} ${r.seat} ${r.code} ${r.industries}`.toLowerCase().includes(q)) {
      hits.push({ href: `#regions/${r.id}`, kind: `${r.code} County`, title: `${r.name} (${r.seat})`, meta: `Pop ${r.population.toLocaleString('en-US')} · Wage €${r.wageEur}` });
    }
  }
  for (const rel of ds.RELEASES) {
    if (`${rel.code} ${rel.domain} ${rel.title}`.toLowerCase().includes(q)) {
      hits.push({ href: '#releases', kind: rel.domain, title: rel.title, meta: `${rel.date} · ${rel.source}` });
    }
  }
  box.innerHTML = hits.length
    ? hits.slice(0, 7).map((h) => `<a class="search-hit" href="${h.href}"><span class="badge">${esc(h.kind)}</span><div><strong>${esc(h.title)}</strong><div class="search-meta">${esc(h.meta)}</div></div></a>`).join('')
    : '<div class="search-empty">No matching indicators, counties, or releases.</div>';
  box.hidden = false;
}
