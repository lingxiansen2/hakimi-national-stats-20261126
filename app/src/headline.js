export const HEADLINE_METRICS = [
  {
    id: 'population',
    label: 'Population',
    value: '1,373,101',
    delta: '-0.12% YoY (-1,586)',
    tone: 'neutral',
    source: 'Statistics Estonia',
    year: 'Jan 2025',
    route: '#demographics',
    spark: [1329, 1330, 1332, 1366, 1375, 1373],
    color: '#13222F',
  },
  {
    id: 'gdp-growth',
    label: 'GDP Growth',
    value: '+1.6%',
    delta: '+1.9 pp vs 2024 (-0.3%)',
    tone: 'positive',
    source: 'Statistics Estonia / IMF',
    year: '2025 Est.',
    route: '#economy',
    spark: [-1.0, 7.2, 0.1, -3.0, -0.3, 1.6],
    color: '#146B5C',
  },
  {
    id: 'cpi',
    label: 'CPI Inflation',
    value: '4.1%',
    delta: '+0.6 pp vs 2024 (3.5%)',
    tone: 'amber',
    source: 'Eurostat HICP',
    year: '2025 Avg.',
    route: '#economy',
    spark: [-0.4, 4.6, 19.4, 9.2, 3.5, 4.1],
    color: '#C97A16',
  },
  {
    id: 'wage',
    label: 'Gross Wage',
    value: '€2,072',
    delta: '+4.6% YoY (+0.5% real)',
    tone: 'positive',
    source: 'Wage Survey',
    year: '2025 Q1–Q3',
    route: '#regions',
    spark: [1448, 1548, 1685, 1832, 1981, 2072],
    color: '#146B5C',
  },
  {
    id: 'unemp',
    label: 'Unemployment',
    value: '7.1%',
    delta: '-0.4 pp vs 2024 (7.5%)',
    tone: 'positive',
    source: 'Labour Force Survey',
    year: '2025',
    route: '#regions',
    spark: [6.8, 6.2, 5.6, 6.4, 7.5, 7.1],
    color: '#2B5B84',
  },
];

function sparkSvg(vals, color) {
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(0.1, max - min);
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * 46 + 2;
    const y = 17 - ((v - min) / span) * 14;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = pts[pts.length - 1].split(',');
  return `<svg class="kpi-spark" width="50" height="20" viewBox="0 0 50 20" aria-hidden="true"><polyline fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" points="${pts.join(' ')}"/><circle cx="${last[0]}" cy="${last[1]}" r="2.3" fill="${color}"/></svg>`;
}

export function renderHeadlineStrip(container) {
  if (!container) return;
  container.innerHTML = HEADLINE_METRICS.map(
    (m) => `
    <a class="kpi-card" href="${m.route}">
      <div class="kpi-top">
        <span class="kpi-label">${m.label}</span>
        <span class="kpi-year">${m.year}</span>
      </div>
      <div class="kpi-main-row">
        <span class="kpi-value tnum">${m.value}</span>
        ${sparkSvg(m.spark, m.color)}
      </div>
      <div class="kpi-delta tone-${m.tone} tnum">${m.delta}</div>
      <div class="kpi-source">${m.source}, ${m.year}</div>
    </a>`,
  ).join('');
}
