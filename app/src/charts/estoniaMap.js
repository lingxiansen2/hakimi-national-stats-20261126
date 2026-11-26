const COUNTY_GEOM = {
  hiiu: { lx: 80, ly: 120, d: 'M52,118 L72,102 L100,104 L106,124 L88,136 L58,134 Z' },
  saare: { lx: 82, ly: 184, d: 'M36,162 L66,148 L108,154 L126,174 L112,202 L72,216 L46,204 L34,182 Z' },
  laane: { lx: 152, ly: 132, d: 'M128,112 L168,100 L176,120 L168,148 L158,162 L130,152 Z' },
  harju: { lx: 234, ly: 96, d: 'M168,100 L182,78 L224,66 L268,66 L292,78 L286,114 L240,120 L176,120 Z' },
  rapla: { lx: 208, ly: 144, d: 'M176,120 L240,120 L244,162 L234,174 L192,166 L168,148 Z' },
  parnu: { lx: 194, ly: 208, d: 'M138,162 L158,162 L168,148 L192,166 L234,174 L238,236 L192,256 L170,236 L162,196 L136,184 Z' },
  'laane-viru': { lx: 322, ly: 106, d: 'M292,78 L348,74 L356,128 L314,136 L286,114 Z' },
  'ida-viru': { lx: 390, ly: 106, d: 'M348,74 L424,78 L434,116 L402,138 L356,128 Z' },
  jarva: { lx: 276, ly: 146, d: 'M240,120 L286,114 L314,136 L300,174 L244,162 Z' },
  viljandi: { lx: 264, ly: 208, d: 'M234,174 L244,162 L300,174 L298,174 L292,238 L254,244 L238,236 Z' },
  jogeva: { lx: 348, ly: 158, d: 'M314,136 L356,128 L392,144 L384,184 L300,174 Z' },
  tartu: { lx: 344, ly: 206, d: 'M298,174 L300,174 L384,184 L390,226 L342,236 L302,226 L292,238 Z' },
  valga: { lx: 294, ly: 266, d: 'M254,244 L292,238 L302,226 L334,242 L322,292 L268,284 Z' },
  polva: { lx: 370, ly: 252, d: 'M342,236 L390,226 L408,262 L366,274 L334,242 Z' },
  voru: { lx: 368, ly: 288, d: 'M322,292 L334,242 L366,274 L408,262 L412,298 L354,308 Z' },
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
  const span = Math.max(0.01, maxVal - minVal);
  const ramp = metricCfg.tone === 'amber' ? RAMP_AMBER : RAMP_SPRUCE;

  const paths = counties
    .map((c) => {
      const g = COUNTY_GEOM[c.id];
      if (!g) return '';
      const ratio = (c[metricKey] - minVal) / span;
      const { fill, dark } = colorForRatio(ratio, metricCfg.tone);
      const selected = c.id === selectedId;
      const textFill = dark ? '#FFFFFF' : '#13222F';
      const valText = metricCfg.shortFmt ? metricCfg.shortFmt(c) : metricCfg.fmt(c);
      return `
        <g class="map-county-group">
          <path class="map-county ${selected ? 'is-selected' : ''}" data-county="${c.id}" d="${g.d}" fill="${fill}" stroke="${selected ? '#C97A16' : '#FFFFFF'}" stroke-width="${selected ? '2.5' : '1.5'}" stroke-linejoin="round">
            <title>${c.name} (${c.seat}): ${metricCfg.fmt(c)} · Pop ${c.population.toLocaleString('en-US')}</title>
          </path>
          <text x="${g.lx}" y="${g.ly - 3}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${textFill}" style="pointer-events:none;">${c.code}</text>
          <text x="${g.lx}" y="${g.ly + 8}" text-anchor="middle" font-size="8.2" font-weight="600" fill="${textFill}" font-family="ui-monospace, monospace" style="pointer-events:none;">${valText}</text>
        </g>`;
    })
    .join('');

  const legendSwatches = ramp
    .map((clr, i) => `<rect x="${18 + i * 24}" y="274" width="24" height="8" fill="${clr}" stroke="#FFFFFF" stroke-width="0.6"/>`)
    .join('');

  return `<svg viewBox="0 26 465 284" role="img" aria-label="Geographic choropleth map of Estonia 15 counties">
    <rect x="0" y="26" width="465" height="284" rx="8" fill="#EBF3F5"/>
    <text x="235" y="45" text-anchor="middle" font-size="9.5" letter-spacing="2" fill="#5D7D8C" font-style="italic">GULF OF FINLAND</text>
    <text x="108" y="242" text-anchor="middle" font-size="8.5" letter-spacing="1.4" fill="#5D7D8C" font-style="italic">GULF OF RIGA</text>
    <path d="M402,138 L428,154 L434,224 L410,262 L390,226 L384,184 L392,144 Z" fill="#D5E7EC" stroke="#B6D2DB" stroke-width="1"/>
    <text x="412" y="196" text-anchor="middle" font-size="8" fill="#496E7D" font-style="italic">Lake Peipus</text>
    ${paths}
    <path d="M292,196 L306,196 L304,234 L290,232 Z" fill="#D5E7EC" stroke="#B6D2DB" stroke-width="0.9"/>
    <circle cx="216" cy="78" r="3.4" fill="#13222F" stroke="#FFFFFF" stroke-width="1.2"/>
    <text x="216" y="61" text-anchor="middle" font-size="8.5" font-weight="700" fill="#13222F">★ Tallinn</text>
    ${legendSwatches}
    <text x="18" y="269" font-size="8.5" font-weight="700" fill="#13222F">${metricCfg.label}:</text>
    <text x="18" y="293" font-size="8" fill="#4B5D6B" font-family="ui-monospace, monospace">Low</text>
    <text x="138" y="293" text-anchor="end" font-size="8" fill="#4B5D6B" font-family="ui-monospace, monospace">High</text>
  </svg>`;
}
