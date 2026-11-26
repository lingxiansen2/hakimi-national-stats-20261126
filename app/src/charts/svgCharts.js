function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderDualSeriesChart(points, opts = {}) {
  const width = 680;
  const height = 242;
  const pad = { top: 22, right: 24, bottom: 28, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const lineKey = opts.lineKey || 'cpiPct';
  const barVals = points.map((p) => p.gdpGrowth);
  const lineVals = points.map((p) => p[lineKey]);
  const allVals = [...barVals, ...lineVals, 0];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const minVal = Math.floor(rawMin / 2) * 2 - 2;
  const maxVal = Math.ceil(rawMax / 2) * 2 + 2;
  const span = Math.max(1, maxVal - minVal);

  const yOf = (v) => pad.top + ((maxVal - v) / span) * plotH;
  const zeroY = yOf(0);
  const stepX = plotW / Math.max(1, points.length);
  const barW = Math.min(30, Math.max(12, stepX * 0.46));

  const ticks = [];
  const tickStep = span > 20 ? 5 : 2;
  for (let v = Math.ceil(minVal / tickStep) * tickStep; v <= maxVal; v += tickStep) {
    ticks.push(v);
  }

  const gridLines = ticks
    .map((v) => {
      const y = yOf(v).toFixed(1);
      const isZero = v === 0;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"
          stroke="${isZero ? '#13222F' : '#E5E0D5'}" stroke-width="${isZero ? '1.2' : '1'}" stroke-dasharray="${isZero ? '' : '3 3'}"/>
        <text x="${pad.left - 7}" y="${Number(y) + 3.5}" text-anchor="end" font-size="10.5" fill="#4B5D6B" font-family="ui-monospace, monospace">${v}%</text>`;
    })
    .join('');

  const bars = points
    .map((p, idx) => {
      const cx = pad.left + stepX * (idx + 0.5);
      const x = cx - barW / 2;
      const yVal = yOf(p.gdpGrowth);
      const topY = Math.min(yVal, zeroY);
      const barH = Math.max(2, Math.abs(zeroY - yVal));
      const fill = p.gdpGrowth >= 0 ? '#146B5C' : '#A63A3A';
      const label = p.year ?? p.label;
      return `
        <rect x="${x.toFixed(1)}" y="${topY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="2" fill="${fill}" opacity="0.88">
          <title>${esc(label)}: Real GDP ${p.gdpGrowth > 0 ? '+' : ''}${p.gdpGrowth}%, ${opts.lineLabel || 'CPI'} ${p[lineKey]}%</title>
        </rect>
        <text x="${cx.toFixed(1)}" y="${height - 11}" text-anchor="middle" font-size="10.5" fill="#4B5D6B" font-family="ui-monospace, monospace">${esc(label)}</text>`;
    })
    .join('');

  const coords = points.map((p, idx) => ({
    x: pad.left + stepX * (idx + 0.5),
    y: yOf(p[lineKey]),
    val: p[lineKey],
    label: p.year ?? p.label,
  }));

  const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const dots = coords
    .map(
      (c) => `
      <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4" fill="#FFFFFF" stroke="#C97A16" stroke-width="2.2"/>
      <text x="${c.x.toFixed(1)}" y="${(c.y - 9).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#8A4B04" stroke="#FFFFFF" stroke-width="3.2" paint-order="stroke" font-family="ui-monospace, monospace">${c.val > 0 ? '+' : ''}${c.val}%</text>`,
    )
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Real GDP growth bars and ${esc(opts.lineLabel || 'CPI inflation')} line chart">
    ${gridLines}
    ${bars}
    <path d="${pathD}" fill="none" stroke="#C97A16" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
  </svg>`;
}

export function renderHorizontalBars(items, opts = {}) {
  const width = 560;
  const rowH = 30;
  const padTop = 10;
  const labelW = 215;
  const valW = 86;
  const barMaxW = width - labelW - valW - 14;
  const height = padTop + items.length * rowH + 10;
  const maxVal = Math.max(1, ...items.map((d) => d.value));

  const rows = items
    .map((d, idx) => {
      const y = padTop + idx * rowH;
      const bw = Math.max(4, (d.value / maxVal) * barMaxW);
      const fill = d.highlight ? '#C97A16' : '#146B5C';
      return `
        <text x="${labelW - 10}" y="${y + 17}" text-anchor="end" font-size="11.5" fill="#13222F">${esc(d.label)}</text>
        <rect x="${labelW}" y="${y + 5}" width="${barMaxW}" height="16" rx="3" fill="#F0ECE3"/>
        <rect x="${labelW}" y="${y + 5}" width="${bw.toFixed(1)}" height="16" rx="3" fill="${fill}"/>
        <text x="${labelW + barMaxW + 8}" y="${y + 17}" font-size="11" font-weight="700" fill="#13222F" font-family="ui-monospace, monospace">${esc(d.formatted)}</text>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.ariaLabel || 'Ranked bar chart')}">
    ${rows}
  </svg>`;
}

export function renderPopulationPyramid(brackets) {
  const width = 660;
  const rowH = 15;
  const padTop = 22;
  const padBottom = 20;
  const centerGap = 54;
  const marginX = 24;
  const halfW = (width - marginX * 2 - centerGap) / 2;
  const centerX = width / 2;
  const height = padTop + brackets.length * rowH + padBottom;
  const maxCohort = 60000;

  const ticks = [0, 20000, 40000, 60000];
  const grid = ticks
    .map((t) => {
      const dx = (t / maxCohort) * halfW;
      const lx = (centerX - centerGap / 2 - dx).toFixed(1);
      const rx = (centerX + centerGap / 2 + dx).toFixed(1);
      const label = `${t / 1000}k`;
      return `
        <line x1="${lx}" y1="${padTop}" x2="${lx}" y2="${height - padBottom}" stroke="#E7E2D7" stroke-dasharray="2 3"/>
        <line x1="${rx}" y1="${padTop}" x2="${rx}" y2="${height - padBottom}" stroke="#E7E2D7" stroke-dasharray="2 3"/>
        <text x="${lx}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#4B5D6B" font-family="ui-monospace, monospace">${label}</text>
        <text x="${rx}" y="${height - 8}" text-anchor="middle" font-size="10" fill="#4B5D6B" font-family="ui-monospace, monospace">${label}</text>`;
    })
    .join('');

  const bars = brackets
    .map((b, idx) => {
      const y = padTop + idx * rowH;
      const mw = Math.max(2, (b.male / maxCohort) * halfW);
      const fw = Math.max(2, (b.female / maxCohort) * halfW);
      const mx = centerX - centerGap / 2 - mw;
      const fx = centerX + centerGap / 2;
      return `
        <rect x="${mx.toFixed(1)}" y="${y + 2}" width="${mw.toFixed(1)}" height="11" rx="2" fill="#146B5C">
          <title>${esc(b.group)} Male: ${b.male.toLocaleString('en-US')}</title>
        </rect>
        <text x="${centerX}" y="${y + 11}" text-anchor="middle" font-size="10" font-weight="600" fill="#13222F" font-family="ui-monospace, monospace">${esc(b.group)}</text>
        <rect x="${fx.toFixed(1)}" y="${y + 2}" width="${fw.toFixed(1)}" height="11" rx="2" fill="#C97A16">
          <title>${esc(b.group)} Female: ${b.female.toLocaleString('en-US')}</title>
        </rect>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Estonia 2025 population pyramid by 5-year age brackets">
    <text x="${centerX - centerGap / 2 - 8}" y="16" text-anchor="end" font-size="11.5" font-weight="700" fill="#146B5C">MALE (655,280)</text>
    <text x="${centerX}" y="16" text-anchor="middle" font-size="10.5" fill="#4B5D6B">AGE</text>
    <text x="${centerX + centerGap / 2 + 8}" y="16" text-anchor="start" font-size="11.5" font-weight="700" fill="#9E5B08">FEMALE (717,821)</text>
    ${grid}
    ${bars}
  </svg>`;
}
