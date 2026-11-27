function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function renderDualSeriesChart(points, opts = {}) {
  const compact = Boolean(opts.compact);
  const width = compact ? 380 : 680;
  const height = compact ? 198 : 228;
  const pad = compact
    ? { top: 24, right: 32, bottom: 24, left: 32 }
    : { top: 26, right: 42, bottom: 24, left: 40 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const lineKey = opts.lineKey || 'cpiPct';
  const useDual = lineKey === 'cpiPct';
  const leftMin = -5;
  const leftMax = 10;
  const rightMin = -10;
  const rightMax = useDual ? 20 : 10;

  const yLeft = (v) => pad.top + ((leftMax - Math.max(leftMin, Math.min(leftMax, v))) / (leftMax - leftMin)) * plotH;
  const yRight = (v) => pad.top + ((rightMax - Math.max(rightMin, Math.min(rightMax, v))) / (rightMax - rightMin)) * plotH;
  const zeroY = useDual ? yLeft(0) : yRight(0);

  const stepX = plotW / Math.max(1, points.length);
  const barW = compact ? Math.min(20, stepX * 0.52) : Math.min(28, stepX * 0.46);

  const gridLines = [-5, 0, 5, 10]
    .map((v) => {
      const y = (useDual ? yLeft(v) : yRight(v)).toFixed(1);
      const isZero = v === 0;
      const rVal = useDual ? v * 2 : v;
      return `
        <line x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"
          stroke="${isZero ? '#13222F' : '#E6E1D6'}" stroke-width="${isZero ? '1.2' : '1'}" stroke-dasharray="${isZero ? '' : '3 3'}"/>
        <text x="${pad.left - 5}" y="${Number(y) + 3.5}" text-anchor="end" font-size="${compact ? 10.5 : 10.5}" fill="#146B5C" font-family="ui-monospace, monospace">${v}%</text>
        <text x="${width - pad.right + 5}" y="${Number(y) + 3.5}" text-anchor="start" font-size="${compact ? 10.5 : 10.5}" fill="#9E5B08" font-family="ui-monospace, monospace">${rVal}%</text>`;
    })
    .join('');

  const barBoxes = [];
  const bars = points
    .map((p, idx) => {
      const cx = pad.left + stepX * (idx + 0.5);
      const x = cx - barW / 2;
      const yVal = useDual ? yLeft(p.gdpGrowth) : yRight(p.gdpGrowth);
      const topY = Math.min(yVal, zeroY);
      const barH = Math.max(2, Math.abs(zeroY - yVal));
      barBoxes.push({ x1: x - 2, x2: x + barW + 2, y1: topY - 2, y2: topY + barH + 2 });
      const fill = p.gdpGrowth >= 0 ? '#146B5C' : '#A63A3A';
      const rawLabel = String(p.year ?? p.label);
      const showTick = !compact || points.length <= 7 || idx === points.length - 1 || (idx % 2 === 0 && idx < points.length - 2);
      const xLabel = compact && /^\d{4}$/.test(rawLabel) ? `'${rawLabel.slice(2)}` : rawLabel;
      return `
        <rect x="${x.toFixed(1)}" y="${topY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="2" fill="${fill}" opacity="0.82"/>
        ${showTick ? `<text x="${cx.toFixed(1)}" y="${height - 6}" text-anchor="middle" font-size="${compact ? 10.5 : 10.5}" fill="#4B5D6B" font-family="ui-monospace, monospace">${esc(xLabel)}</text>` : ''}`;
    })
    .join('');

  const coords = points.map((p, idx) => ({
    idx,
    x: pad.left + stepX * (idx + 0.5),
    y: yRight(p[lineKey]),
    val: p[lineKey],
    gdp: p.gdpGrowth,
    label: String(p.year ?? p.label),
  }));

  const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  let maxIdx = 0;
  let minIdx = 0;
  coords.forEach((c, i) => {
    if (c.val > coords[maxIdx].val) maxIdx = i;
    if (c.val < coords[minIdx].val) minIdx = i;
  });
  const keyIndices = new Set([maxIdx, minIdx, coords.length - 1]);
  if (!compact && coords.length >= 6) keyIndices.add(Math.max(0, maxIdx + 1));

  const hitsBox = (cx, cy, w, h) =>
    barBoxes.some((b) => cx + w / 2 > b.x1 && cx - w / 2 < b.x2 && cy + h / 2 > b.y1 && cy - h / 2 < b.y2);

  const dots = coords
    .map((c) => {
      let labelMarkup = '';
      if (keyIndices.has(c.idx)) {
        const text = `${c.val > 0 ? '+' : ''}${c.val}%`;
        const isTroughNeg = c.gdp < 0 && c.val <= 0;
        const candidates = isTroughNeg
          ? [zeroY + 27, c.y - 14, c.y + 20]
          : [c.y - 11, c.y + 18, pad.top + 10];
        let chosenY = null;
        for (const ty of candidates) {
          if (ty < 16 || ty > height - pad.bottom - 3) continue;
          const midY = ty - 4;
          if (Math.abs(midY - c.y) < 11 || Math.abs(midY - zeroY) < 9) continue;
          if (!hitsBox(c.x, midY, 36, 12)) {
            chosenY = ty;
            break;
          }
        }
        if (chosenY === null) chosenY = isTroughNeg ? zeroY + 27 : c.y - 12;
        labelMarkup = `<text x="${c.x.toFixed(1)}" y="${chosenY.toFixed(1)}" text-anchor="middle" font-size="${compact ? 11 : 10.5}" font-weight="700" fill="#8A4B04" stroke="#FFFFFF" stroke-width="4.5" paint-order="stroke" stroke-linejoin="round" font-family="ui-monospace, monospace">${text}</text>`;
      }
      return `
        <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${compact ? 3.8 : 4}" fill="#FFFFFF" stroke="#C97A16" stroke-width="2.2"/>
        ${labelMarkup}`;
    })
    .join('');

  const hoverCols = coords
    .map(
      (c) => `<rect class="chart-hit" data-idx="${c.idx}" x="${(c.x - stepX / 2).toFixed(1)}" y="${pad.top}" width="${stepX.toFixed(1)}" height="${plotH}" fill="transparent" style="cursor:pointer;"><title>${esc(c.label)}: GDP ${c.gdp > 0 ? '+' : ''}${c.gdp}% · ${esc(opts.lineLabel || 'CPI')} ${c.val > 0 ? '+' : ''}${c.val}%</title></rect>`,
    )
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Real GDP growth bars and ${esc(opts.lineLabel || 'CPI inflation')} dual-axis chart">
    <text x="${pad.left}" y="11" font-size="10" font-weight="700" fill="#146B5C" font-family="ui-monospace, monospace">GDP %</text>
    <text x="${width - pad.right}" y="11" text-anchor="end" font-size="10" font-weight="700" fill="#9E5B08" font-family="ui-monospace, monospace">${esc(opts.lineLabel || 'CPI')} %</text>
    ${gridLines}
    ${bars}
    <path d="${pathD}" fill="none" stroke="#C97A16" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    ${hoverCols}
  </svg>`;
}

export function renderHorizontalBars(items, opts = {}) {
  const width = 560;
  const rowH = 24;
  const padTop = 4;
  const labelW = 246;
  const valW = 104;
  const barMaxW = width - labelW - valW - 10;
  const height = padTop + items.length * rowH + 4;
  const maxVal = Math.max(1, ...items.map((d) => d.value));

  const rows = items
    .map((d, idx) => {
      const y = padTop + idx * rowH;
      const bw = Math.max(4, (d.value / maxVal) * barMaxW);
      const fill = d.highlight ? '#C97A16' : '#146B5C';
      return `
        <text x="${labelW - 8}" y="${y + 15.5}" text-anchor="end" font-size="12" font-weight="600" fill="#13222F" font-family="system-ui, -apple-system, sans-serif">${esc(d.label)}</text>
        <rect x="${labelW}" y="${y + 4}" width="${barMaxW}" height="14" rx="3" fill="#F0ECE3"/>
        <rect x="${labelW}" y="${y + 4}" width="${bw.toFixed(1)}" height="14" rx="3" fill="${fill}"/>
        <text x="${labelW + barMaxW + 8}" y="${y + 15.5}" font-size="11.5" font-weight="700" fill="#13222F" font-family="system-ui, -apple-system, sans-serif" style="font-variant-numeric:tabular-nums;">${esc(d.formatted)}</text>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.ariaLabel || 'Ranked bar chart')}">${rows}</svg>`;
}

export function renderPopulationPyramid(brackets, opts = {}) {
  const compact = Boolean(opts.compact);
  const width = compact ? 520 : 660;
  const rowH = compact ? 15.5 : 15;
  const padTop = 22;
  const padBottom = 18;
  const centerGap = 54;
  const marginX = 16;
  const halfW = (width - marginX * 2 - centerGap) / 2;
  const centerX = width / 2;
  const height = padTop + brackets.length * rowH + padBottom;
  const maxCohort = 60000;

  const grid = [0, 20000, 40000, 60000]
    .map((t) => {
      const dx = (t / maxCohort) * halfW;
      const lx = (centerX - centerGap / 2 - dx).toFixed(1);
      const rx = (centerX + centerGap / 2 + dx).toFixed(1);
      const label = `${t / 1000}k`;
      return `
        <line x1="${lx}" y1="${padTop}" x2="${lx}" y2="${height - padBottom}" stroke="#E7E2D7" stroke-dasharray="2 3"/>
        <line x1="${rx}" y1="${padTop}" x2="${rx}" y2="${height - padBottom}" stroke="#E7E2D7" stroke-dasharray="2 3"/>
        <text x="${lx}" y="${height - 4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#4B5D6B" font-family="ui-monospace, monospace">${label}</text>
        <text x="${rx}" y="${height - 4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#4B5D6B" font-family="ui-monospace, monospace">${label}</text>`;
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
        <rect x="${mx.toFixed(1)}" y="${y + 1.5}" width="${mw.toFixed(1)}" height="${rowH - 3.5}" rx="2" fill="#146B5C">
          <title>${esc(b.group)} Male: ${b.male.toLocaleString('en-US')}</title>
        </rect>
        <text x="${centerX}" y="${y + rowH - 3.5}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#13222F" font-family="ui-monospace, monospace">${esc(b.group)}</text>
        <rect x="${fx.toFixed(1)}" y="${y + 1.5}" width="${fw.toFixed(1)}" height="${rowH - 3.5}" rx="2" fill="#C97A16">
          <title>${esc(b.group)} Female: ${b.female.toLocaleString('en-US')}</title>
        </rect>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Estonia 2025 population pyramid by 5-year age brackets">
    <text x="${centerX - centerGap / 2 - 6}" y="15" text-anchor="end" font-size="11.5" font-weight="700" fill="#146B5C">MALE (655,280)</text>
    <text x="${centerX}" y="15" text-anchor="middle" font-size="10.5" font-weight="700" fill="#4B5D6B">AGE</text>
    <text x="${centerX + centerGap / 2 + 6}" y="15" text-anchor="start" font-size="11.5" font-weight="700" fill="#9E5B08">FEMALE (717,821)</text>
    ${grid}
    ${bars}
  </svg>`;
}
