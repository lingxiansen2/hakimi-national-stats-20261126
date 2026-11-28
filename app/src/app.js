const ROUTES = new Set(['overview', 'economy', 'demographics', 'regions', 'releases', 'methodology']);
const TITLES = {
  overview: 'Overview',
  economy: 'Economy & CPI Calculator',
  demographics: 'Demographics & Population Pyramid',
  regions: 'Estonia County Map & Demographics',
  releases: 'Statistical Release Calendar',
  methodology: 'Methodology & Quality Code',
};

function loadView(r) {
  switch (r) {
    case 'economy': return import('./views/economy.js');
    case 'demographics': return import('./views/demographics.js');
    case 'regions': return import('./views/regions.js');
    case 'releases': return import('./views/releases.js');
    case 'methodology': return import('./views/methodology.js');
    default: return import('./views/overview.js');
  }
}

function bindChrome() {
  const btn = document.getElementById('nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (btn && nav) {
    btn.addEventListener('click', () => btn.setAttribute('aria-expanded', String(nav.classList.toggle('is-open'))));
    nav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  const inp = document.getElementById('global-search');
  const box = document.getElementById('global-search-results');
  if (!inp || !box) return;
  let mod = null;
  const run = async () => (mod || (mod = await import('./tools/globalSearch.js'))).runGlobalSearch(inp, box);
  inp.addEventListener('input', () => { void run(); });
  inp.addEventListener('focus', () => { if (inp.value.trim()) void run(); });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') { box.hidden = true; inp.blur(); } });
  box.addEventListener('click', () => { box.hidden = true; });
  document.addEventListener('click', (e) => { if (!inp.contains(e.target) && !box.contains(e.target)) box.hidden = true; });
}

async function renderRoute() {
  const root = document.getElementById('view-root');
  const strip = document.getElementById('headline-strip');
  if (!root) return;
  const [r, param] = (window.location.hash || '').replace(/^#\/?/, '').trim().split('/');
  const route = ROUTES.has(r) ? r : 'overview';
  for (const a of document.querySelectorAll('#primary-nav a')) {
    const on = a.dataset.route === route;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.title = `${TITLES[route]} — Nordic Ledger (Estonia)`;
  if (strip) strip.hidden = route !== 'overview';
  try {
    (await loadView(route)).renderView(root, { route, param: param || null, strip });
  } catch (err) {
    root.innerHTML = `<section class="panel"><h2 class="panel-title">View Error</h2><p>${String(err)}</p></section>`;
  }
}

bindChrome();
window.addEventListener('hashchange', () => { void renderRoute(); });
void renderRoute();
