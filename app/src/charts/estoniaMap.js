const COUNTY_GEOM = {
  hiiu: { lx: 76, ly: 120, d: 'M36,124 L54,116 L68,100 L90,98 L104,112 L97,131 L77,139 L58,131 Z' },
  saare: { lx: 80, ly: 184, d: 'M32,168 L52,152 L78,146 L108,152 L124,164 L127,178 L112,198 L90,204 L70,211 L58,228 L47,223 L52,202 L34,187 Z M126,158 L142,156 L144,172 L128,174 Z' },
  laane: { lx: 155, ly: 130, d: 'M136,114 L154,102 L172,100 L178,116 L176,138 L166,154 L148,156 L136,144 L143,131 L133,123 Z M122,123 L133,121 L135,130 L124,131 Z' },
  harju: { lx: 236, ly: 96, d: 'M172,100 L184,87 L196,85 L206,75 L218,79 L226,69 L242,73 L253,64 L269,67 L281,64 L297,75 L290,104 L268,116 L240,120 L204,118 L178,116 Z' },
  rapla: { lx: 208, ly: 144, d: 'M178,116 L204,118 L240,120 L244,158 L224,168 L194,164 L166,154 L176,138 Z' },
  parnu: { lx: 194, ly: 204, d: 'M148,156 L166,154 L194,164 L224,168 L234,178 L242,216 L232,240 L206,256 L186,254 L182,232 L176,204 L158,194 L142,180 Z M153,216 C158,215 160,221 156,224 C152,225 150,219 153,216 Z' },
  'laane-viru': { lx: 324, ly: 104, d: 'M297,75 L317,67 L335,73 L353,73 L359,104 L352,130 L328,138 L308,132 L290,104 Z' },
  'ida-viru': { lx: 392, ly: 106, d: 'M353,73 L389,73 L425,79 L433,96 L427,118 L414,134 L394,138 L368,132 L352,130 L359,104 Z' },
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
  const maxVal = Math.max(...vals);
  const midVal = (minVal + maxVal) / 2;
  const span = Math.max(0.01, maxVal - minVal);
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
    .map((clr, i) => `<rect x="${14 + i * 29}" y="280" width="29" height="9" fill="${clr}" stroke="#FFFFFF" stroke-width="0.6"/>`)
    .join('');

  const fmtScale = metricCfg.scaleFmt || ((v) => String(Math.round(v)));

  return `<svg viewBox="0 36 462 282" role="img" aria-label="Geographic choropleth map of Estonia 15 counties">
    <rect x="0" y="36" width="462" height="282" rx="8" fill="#EBF3F5"/>
    <text x="235" y="53" text-anchor="middle" font-size="9.5" letter-spacing="2" fill="#5D7D8C" font-style="italic">GULF OF FINLAND</text>
    <text x="108" y="246" text-anchor="middle" font-size="8.5" letter-spacing="1.4" fill="#5D7D8C" font-style="italic">GULF OF RIGA</text>
    <path d="M394,138 C406,133 421,137 429,149 C436,172 433,204 422,235 C418,248 415,259 411,262 C403,254 393,240 388,226 C389,204 387,183 392,162 Z" fill="#D4E7ED" stroke="#AFCFD9" stroke-width="1.1"/>
    <text x="411" y="198" text-anchor="middle" font-size="8.5" fill="#496E7D" font-style="italic">Peipsi</text>
    ${paths}
    <path d="M294,196 C299,194 303,202 302,215 C301,227 298,236 293,234 C289,232 288,217 290,206 Z" fill="#D4E7ED" stroke="#AFCFD9" stroke-width="1"/>
    <circle cx="216" cy="77" r="3.4" fill="#13222F" stroke="#FFFFFF" stroke-width="1.2"/>
    <text x="216" y="66" text-anchor="middle" font-size="9.5" font-weight="700" fill="#13222F" stroke="#EBF3F5" stroke-width="2.5" paint-order="stroke">★ Tallinn</text>
    ${legendSwatches}
    <text x="14" y="274" font-size="9.5" font-weight="700" fill="#13222F">${metricCfg.label}:</text>
    <text x="14" y="302" font-size="8.8" font-weight="600" fill="#13222F" font-family="ui-monospace, monospace">${fmtScale(minVal)}</text>
    <text x="86" y="302" text-anchor="middle" font-size="8.8" font-weight="600" fill="#4B5D6B" font-family="ui-monospace, monospace">${fmtScale(midVal)}</text>
    <text x="159" y="302" text-anchor="end" font-size="8.8" font-weight="600" fill="#13222F" font-family="ui-monospace, monospace">${fmtScale(maxVal)}</text>
  </svg>`;
}
