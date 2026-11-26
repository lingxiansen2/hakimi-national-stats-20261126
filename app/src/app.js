import { renderHeadlineStrip } from './headline.js';

const VALID_ROUTES = new Set(['overview', 'economy', 'demographics', 'regions', 'releases', 'methodology']);

const ROUTE_TITLES = {
  overview: 'Overview',
  economy: 'Economy & CPI Calculator',
  demographics: 'Demographics & Population Pyramid',
  regions: '15 Counties Regional Atlas',
  releases: 'Statistical Release Calendar',
  methodology: 'Methodology & Quality Code',
};

function parseRoute(hash) {
  const raw = (hash || '').replace(/^#\/?/, '').trim();
  const [routePart, paramPart] = raw.split('/');
  const route = VALID_ROUTES.has(routePart) ? routePart : 'overview';
  return { route, param: paramPart || null };
}

function loadViewModule(route) {
  switch (route) {
    case 'economy':
      return import('./views/economy.js');
    case 'demographics':
      return import('./views/demographics.js');
    case 'regions':
      return import('./views/regions.js');
    case 'releases':
      return import('./views/releases.js');
    case 'methodology':
      return import('./views/methodology.js');
    case 'overview':
    default:
      return import('./views/overview.js');
  }
}

function updateActiveNav(route) {
  const links = document.querySelectorAll('#primary-nav a[data-route]');
  for (const link of links) {
    const active = link.dataset.route === route;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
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
  if (!root) return;
  const { route, param } = parseRoute(window.location.hash);
  updateActiveNav(route);
  document.title = `${ROUTE_TITLES[route]} — Nordic Ledger (Estonia)`;
  try {
    const mod = await loadViewModule(route);
    mod.renderView(root, { route, param });
  } catch (err) {
    root.innerHTML = `<section class="panel"><h2 class="panel-title">View Error</h2><p>Unable to render statistical module: ${String(err)}</p></section>`;
  }
}

function initPortal() {
  renderHeadlineStrip(document.getElementById('headline-strip'));
  setupMobileNav();
  window.addEventListener('hashchange', () => {
    void renderCurrentRoute();
  });
  void renderCurrentRoute();
}

initPortal();
