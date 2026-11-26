export const HEADLINE_METRICS = [
  {
    id: 'population',
    label: 'Resident Population',
    value: '1,373,101',
    delta: '-0.12% YoY (-1,586)',
    tone: 'neutral',
    source: 'Statistics Estonia & Population Register',
    year: 'Jan 2025',
    route: '#demographics',
  },
  {
    id: 'gdp-growth',
    label: 'Real GDP Growth',
    value: '+1.6%',
    delta: '+1.9 pp vs 2024 (-0.3%)',
    tone: 'positive',
    source: 'Statistics Estonia / IMF WEO',
    year: '2025 Est.',
    route: '#economy',
  },
  {
    id: 'cpi',
    label: 'Annual CPI Inflation',
    value: '4.1%',
    delta: '+0.6 pp vs 2024 (3.5%)',
    tone: 'amber',
    source: 'Statistics Estonia / Eurostat HICP',
    year: '2025 Avg.',
    route: '#economy',
  },
  {
    id: 'wage',
    label: 'Avg. Gross Wage',
    value: '€2,072',
    delta: '+4.6% YoY (+0.5% real)',
    tone: 'positive',
    source: 'Statistics Estonia Wage Survey',
    year: '2025 Q1–Q3',
    route: '#regions',
  },
];

export function renderHeadlineStrip(container) {
  if (!container) return;
  container.innerHTML = HEADLINE_METRICS.map(
    (m) => `
    <a class="kpi-card" href="${m.route}">
      <div class="kpi-top">
        <span class="kpi-label">${m.label}</span>
        <span class="kpi-year">${m.year}</span>
      </div>
      <div class="kpi-value tnum">${m.value}</div>
      <div class="kpi-delta tone-${m.tone} tnum">${m.delta}</div>
      <div class="kpi-source">Source: ${m.source}, ${m.year}</div>
    </a>`,
  ).join('');
}
