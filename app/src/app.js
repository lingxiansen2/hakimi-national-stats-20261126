import { renderHeadlineStrip } from './headline.js';

const VALID_ROUTES = new Set(['overview', 'economy', 'demographics', 'regions', 'releases', 'methodology']);

const ROUTE_TITLES = {
  overview: 'Overview',
  economy: 'Economy & CPI Calculator',
  demographics: 'Demographics & Population Pyramid',
  regions: 'Estonia County Map & Demographics',
  releases: 'Statistical Release Calendar',
  methodology: 'Methodology & Quality Code',
};

function parseRoute(hash) {
  const raw = (hash || '').replace(/^#\/?/, '').trim();
  const [routePart, paramPart] = raw.split('/');
  return { route: VALID_ROUTES.has(routePart) ? routePart : 'overview', param: paramPart || null };
}

function loadViewModule(route) {
  switch (route) {
    case 'economy': return import('./views/economy.js');
    case 'demographics': return import('./views/demographics.js');
    case 'regions': return import('./views/regions.js');
    case 'releases': return import('./views/releases.js');
    case 'methodology': return import('./views/methodology.js');
    case 'overview':
    default: return import('./views/overview.js');
  }
}

function setupGlobalSearch() {
  const input = document.getElementById('global-search');
  const box = document.getElementById('global-search-results');
  if (!input || !box) return;
  let searchMod = null;
  const trigger = async () => {
    if (!searchMod) searchMod = await import('./tools/globalSearch.js');
    await searchMod.runGlobalSearch(input, box);
  };
  input.addEventListener('input', () => { void trigger(); });
  input.addEventListener('focus', () => { if (input.value.trim()) void trigger(); });
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { box.hidden = true; input.blur(); }
  });
  box.addEventListener('click', () => { box.hidden = true; });
  document.addEventListener('click', (ev) => {
    if (!input.contains(ev.target) && !box.contains(ev.target)) box.hidden = true;
  });
}

function setupMobileNav() {
  const btn = document.getElementById('nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', (ev) => {
    if (ev.target instanceof HTMLAnchorElement && nav.classList.contains('is-open')) {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
}

async function renderCurrentRoute() {
  const root = document.getElementById('view-root');
  const strip = document.getElementById('headline-strip');
  if (!root) return;
  const { route, param } = parseRoute(window.location.hash);
  for (const link of document.querySelectorAll('#primary-nav a[data-route]')) {
    const active = link.dataset.route === route;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = `${ROUTE_TITLES[route]} — Nordic Ledger (Estonia)`;

  if (strip) {
    const showStrip = route === 'overview';
    strip.hidden = !showStrip;
    if (showStrip && !strip.hasChildNodes()) renderHeadlineStrip(strip);
  }

  try {
    const mod = await loadViewModule(route);
    mod.renderView(root, { route, param });
  } catch (err) {
    root.innerHTML = `<section class="panel"><h2 class="panel-title">View Error</h2><p>Unable to render module: ${String(err)}</p></section>`;
  }
}

setupMobileNav();
setupGlobalSearch();
window.addEventListener('hashchange', () => { void renderCurrentRoute(); });
void renderCurrentRoute();
