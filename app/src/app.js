const ROUTES = new Set(['overview', 'economy', 'demographics', 'regions', 'releases', 'methodology']);
const TITLES = {
  overview: 'Overview',
  economy: 'Economy & CPI Calculator',
  demographics: 'Demographics & Population Pyramid',
  regions: 'Estonia County Map & Demographics',
  releases: 'Statistical Release Calendar',
  methodology: 'Methodology & Quality Code',
};

function parseRoute(hash) {
  const [r, p] = (hash || '').replace(/^#\/?/, '').trim().split('/');
  return { route: ROUTES.has(r) ? r : 'overview', param: p || null };
}

function loadView(route) {
  switch (route) {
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
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', (e) => {
      if (e.target instanceof HTMLAnchorElement && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  const input = document.getElementById('global-search');
  const box = document.getElementById('global-search-results');
  if (!input || !box) return;
  let mod = null;
  const run = async () => {
    if (!mod) mod = await import('./tools/globalSearch.js');
    await mod.runGlobalSearch(input, box);
  };
  input.addEventListener('input', () => { void run(); });
  input.addEventListener('focus', () => { if (input.value.trim()) void run(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { box.hidden = true; input.blur(); } });
  box.addEventListener('click', () => { box.hidden = true; });
  document.addEventListener('click', (e) => { if (!input.contains(e.target) && !box.contains(e.target)) box.hidden = true; });
}

async function renderRoute() {
  const root = document.getElementById('view-root');
  const strip = document.getElementById('headline-strip');
  if (!root) return;
  const { route, param } = parseRoute(window.location.hash);
  for (const a of document.querySelectorAll('#primary-nav a[data-route]')) {
    const on = a.dataset.route === route;
    a.classList.toggle('is-active', on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.title = `${TITLES[route]} — Nordic Ledger (Estonia)`;
  if (strip) strip.hidden = route !== 'overview';
  try {
    (await loadView(route)).renderView(root, { route, param, strip });
  } catch (err) {
    root.innerHTML = `<section class="panel"><h2 class="panel-title">View Error</h2><p>${String(err)}</p></section>`;
  }
}

bindChrome();
window.addEventListener('hashchange', () => { void renderRoute(); });
void renderRoute();
