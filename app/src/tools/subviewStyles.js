let injected = false;

const CSS = `
.search-dropdown{position:absolute;top:calc(100% + 4px);left:0;right:0;background:var(--surface);border:1px solid var(--border);border-radius:7px;box-shadow:0 8px 22px rgba(19,34,47,.14);z-index:50;max-height:310px;overflow-y:auto}
.search-hit{display:flex;align-items:flex-start;gap:7px;padding:6px 9px;border-bottom:1px solid var(--tint);color:var(--ink);font-size:.78rem}
.search-hit:last-child{border-bottom:0}
.search-hit:hover{background:var(--spruce-soft);text-decoration:none}
.search-meta{font-size:.68rem;color:var(--muted)}
.search-empty{padding:8px;font-size:.78rem;color:var(--muted)}
.slim-strip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;background:var(--tint);border:1px solid var(--border);border-radius:7px;padding:5px 11px;margin-bottom:8px}
.slim-strip-left{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px}
.slim-strip h1{margin:0;font:700 1.04rem var(--serif)}
.slim-strip-meta{font-size:.74rem;color:var(--muted)}
.grid-map{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:8px;margin-bottom:8px}
.grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px}
.grid-map .panel,.grid-2 .panel{margin-bottom:0}
.calc-form{display:grid;grid-template-columns:.72fr .88fr .88fr 1.32fr;gap:6px;margin-bottom:6px}
.field label{display:block;font-size:.68rem;font-weight:600;color:var(--muted);margin-bottom:2px}
.field input,.field select{width:100%;padding:4px 6px;border:1px solid var(--border);border-radius:5px;background:var(--surface);color:var(--ink);font-size:.77rem}
.calc-result{background:var(--spruce-soft);border:1px solid #B7DCD4;border-radius:5px;padding:6px 8px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:6px}
.calc-stat-label{font-size:.61rem;color:var(--spruce-dark);font-weight:700;text-transform:uppercase}
.calc-stat-val{font:700 1.02rem var(--serif)}
.table-wrap{width:100%;overflow-x:auto}
table.data-table{width:100%;border-collapse:collapse;font-size:.76rem}
table.data-table th,table.data-table td{text-align:left;padding:4px 6px;border-bottom:1px solid var(--tint);white-space:nowrap}
table.data-table th{font-size:.66rem;text-transform:uppercase;letter-spacing:.02em;color:var(--muted);background:var(--bg);border-bottom:1px solid var(--border)}
table.data-table th.num,table.data-table td.num{text-align:right;font-variant-numeric:tabular-nums}
.sort-btn{background:none;border:0;padding:0;font:inherit;text-transform:inherit;color:inherit;cursor:pointer;font-weight:700}
.sort-btn:hover{color:var(--spruce)}
.map-county{cursor:pointer;transition:opacity .12s}
.map-county:hover{opacity:.88}
.map-county.is-selected{stroke:#C97A16;stroke-width:2.5}
.mini-scorecard{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:5px}
.mini-stat{background:var(--bg);border:1px solid var(--border);border-radius:5px;padding:4px 6px}
.mini-stat-k{font-size:.6rem;font-weight:700;text-transform:uppercase;color:var(--muted)}
.mini-stat-v{font:700 .9rem var(--serif);color:var(--ink)}
.dep-bar{display:flex;height:14px;border-radius:4px;overflow:hidden;margin:5px 0 4px;border:1px solid var(--border)}
.dep-bar span{display:flex;align-items:center;justify-content:center;font:700 .6rem var(--mono);color:#fff;white-space:nowrap}
.scorecard-dl{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:6px 0}
.scorecard-item{background:var(--bg);border:1px solid var(--border);border-radius:5px;padding:6px 8px}
.scorecard-item dt{font-size:.64rem;color:var(--muted);text-transform:uppercase;font-weight:600}
.scorecard-item dd{margin:1px 0 0;font:700 1rem var(--serif)}
.filter-bar{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:8px}
.filter-bar input{flex:1 1 200px;padding:5px 8px;border:1px solid var(--border);border-radius:5px;font-size:.82rem}
@media(max-width:1060px){.grid-map,.grid-2{grid-template-columns:minmax(0,1fr)}}
@media(max-width:680px){.calc-form,.calc-result,.scorecard-dl{grid-template-columns:minmax(0,1fr)}.mini-scorecard{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

export function ensureSubviewStyles() {
  if (injected) return;
  injected = true;
  const el = document.createElement('style');
  el.textContent = CSS;
  document.head.appendChild(el);
}
