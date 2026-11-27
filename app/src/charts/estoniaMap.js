const COUNTY_GEOM = {
  hiiu: { lx: 78, ly: 120, d: 'M42,122 L58,118 L72,102 L92,100 L104,114 L96,132 L76,138 L62,130 Z' },
  saare: { lx: 80, ly: 184, d: 'M34,168 L54,154 L78,148 L108,154 L124,166 L126,180 L112,198 L92,204 L70,210 L58,226 L48,222 L52,202 L34,188 Z M126,160 L140,158 L142,172 L128,174 Z' },
  laane: { lx: 156, ly: 130, d: 'M138,114 L156,104 L172,102 L178,116 L176,138 L166,154 L148,156 L138,144 L144,132 L134,124 Z M124,124 L134,122 L136,130 L125,131 Z' },
  harju: { lx: 236, ly: 96, d: 'M172,102 L182,88 L196,86 L206,76 L218,80 L226,70 L242,74 L252,65 L268,68 L280,65 L296,76 L290,104 L268,116 L240,120 L204,118 L178,116 Z' },
  rapla: { lx: 208, ly: 144, d: 'M178,116 L204,118 L240,120 L244,158 L224,168 L194,164 L166,154 L176,138 Z' },
  parnu: { lx: 194, ly: 204, d: 'M148,156 L166,154 L194,164 L224,168 L234,178 L242,216 L232,240 L206,256 L186,254 L182,232 L176,204 L158,194 L144,180 Z' },
  'laane-viru': { lx: 324, ly: 104, d: 'M296,76 L316,68 L334,74 L352,74 L358,104 L352,130 L328,138 L308,132 L290,104 Z' },
  'ida-viru': { lx: 392, ly: 106, d: 'M352,74 L388,74 L424,80 L432,96 L426,118 L414,134 L394,138 L368,132 L352,130 L358,104 Z' },
  jarva: { lx: 278, ly: 144, d: 'M240,120 L268,116 L290,104 L308,132 L328,138 L316,164 L296,174 L244,158 Z' },
  viljandi: { lx: 263, ly: 208, d: 'M224,168 L244,158 L296,174 L294,196 L288,214 L294,234 L274,244 L248,242 L232,240 L242,216 L234,178 Z' },
  jogeva: { lx: 352, ly: 160, d: 'M328,138 L352,130 L368,132 L394,138 L392,162 L386,184 L344,182 L316,164 Z' },
  tartu: { lx: 346, ly: 208, d: 'M296,174 L316,164 L344,182 L386,184 L390,206 L388,228 L354,236 L326,232 L302,234 L294,234 L298,212 L294,196 Z' },
  valga: { lx: 294, ly: 262, d: 'M248,242 L274,244 L294,234 L302,234 L326,232 L334,254 L322,288 L298,292 L274,278 L256,262 Z' },
  polva: { lx: 370, ly: 254, d: 'M326,232 L354,236 L388,228 L396,246 L408,266 L386,274 L356,270 L334,254 Z' },
  voru: { lx: 368, ly: 288, d: 'M322,288 L334,254 L356,270 L386,274 L408,266 L414,292 L394,306 L356,312 L332,302 Z' },
};

const RAMP_SPRUCE = ['#E3F0ED', '#B2D8CF', '#73B8A9', '#2E8B79', '#146B5C'];
const RAMP_AMBER = ['#FBF1DF', '#F3D6A4', '#E5AE5E', '#D28A28', '#A85C08'];

function colorForRatio(ratio, tone) {
  const palette = tone === 'amber' ? RAMP_AMBER : RAMP_SPRUCE;
  const idx = Math.min(4, Math.max(0, Math.floor(ratio * 4.99)));
  return { fill: palette[idx], dark: idx >= 3 };
}

export function renderEstoniaChoropleth(counties, metricCfg, metricKey, selectedId) {
  const vals = counties.map((c) => c[metricKey]);
  const minVal = Math.min(...vals);
  const span = Math.max(0.01, Math.max(...vals) - minVal);
  const ramp = metricCfg.tone === 'amber' ? RAMP_AMBER : RAMP_SPRUCE;

  const paths = counties
    .map((c) => {
      const g = COUNTY_GEOM[c.id];
      if (!g) return '';
      const { fill, dark } = colorForRatio((c[metricKey] - minVal) / span, metricCfg.tone);
      const selected = c.id === selectedId;
      const textFill = dark ? '#FFFFFF' : '#13222F';
      const halo = dark ? '#0E4F44' : '#FFFFFF';
      const valText = metricCfg.shortFmt ? metricCfg.shortFmt(c) : metricCfg.fmt(c);
      return `
        <g class="map-county-group">
          <path class="map-county ${selected ? 'is-selected' : ''}" data-county="${c.id}" d="${g.d}" fill="${fill}" stroke="${selected ? '#C97A16' : '#FFFFFF'}" stroke-width="${selected ? '2.6' : '1.4'}" stroke-linejoin="round">
            <title>${c.name} (${c.seat}): ${metricCfg.fmt(c)} · Pop ${c.population.toLocaleString('en-US')}</title>
          </path>
          <text x="${g.lx}" y="${g.ly - 2}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${textFill}" stroke="${halo}" stroke-width="2.2" paint-order="stroke" style="pointer-events:none;">${c.code}</text>
          <text x="${g.lx}" y="${g.ly + 10}" text-anchor="middle" font-size="10.2" font-weight="700" fill="${textFill}" stroke="${halo}" stroke-width="2" paint-order="stroke" font-family="ui-monospace, monospace" style="pointer-events:none;">${valText}</text>
        </g>`;
    })
    .join('');

  const legendSwatches = ramp
    .map((clr, i) => `<rect x="${16 + i * 26}" y="284" width="26" height="9" fill="${clr}" stroke="#FFFFFF" stroke-width="0.6"/>`)
    .join('');

  return `<svg viewBox="0 36 462 288" role="img" aria-label="Geographic choropleth map of Estonia 15 counties">
    <rect x="0" y="36" width="462" height="288" rx="8" fill="#EBF3F5"/>
    <text x="235" y="54" text-anchor="middle" font-size="9.5" letter-spacing="2" fill="#5D7D8C" font-style="italic">GULF OF FINLAND</text>
    <text x="112" y="246" text-anchor="middle" font-size="8.5" letter-spacing="1.4" fill="#5D7D8C" font-style="italic">GULF OF RIGA</text>
    <path d="M394,138 L414,134 L428,148 L434,178 L428,212 L420,238 L412,262 L396,246 L388,228 L390,206 L386,184 L392,162 Z" fill="#D4E7ED" stroke="#AFCFD9" stroke-width="1.1"/>
    <text x="411" y="198" text-anchor="middle" font-size="8.5" fill="#496E7D" font-style="italic">Peipsi</text>
    ${paths}
    <path d="M294,196 C298,194 303,200 302,214 C301,226 298,236 293,235 C289,233 288,218 290,206 Z" fill="#D4E7ED" stroke="#AFCFD9" stroke-width="1"/>
    <circle cx="216" cy="77" r="3.4" fill="#13222F" stroke="#FFFFFF" stroke-width="1.2"/>
    <text x="216" y="67" text-anchor="middle" font-size="9.5" font-weight="700" fill="#13222F" stroke="#EBF3F5" stroke-width="2.5" paint-order="stroke">★ Tallinn</text>
    ${legendSwatches}
    <text x="16" y="278" font-size="9.5" font-weight="700" fill="#13222F">${metricCfg.label}:</text>
    <text x="16" y="305" font-size="9" fill="#4B5D6B" font-family="ui-monospace, monospace">Low</text>
    <text x="146" y="305" text-anchor="end" font-size="9" fill="#4B5D6B" font-family="ui-monospace, monospace">High</text>
  </svg>`;
}
