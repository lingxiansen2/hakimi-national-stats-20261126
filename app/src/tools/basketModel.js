export const COICOP_CATEGORIES = [
  { key: 'food', label: 'Food & Non-Alc.', cpiPct: 6.9 },
  { key: 'housing', label: 'Housing & Utilities', cpiPct: 3.8 },
  { key: 'transport', label: 'Transport & Auto Tax', cpiPct: 4.6 },
  { key: 'services', label: 'Services & Dining', cpiPct: 5.4 },
  { key: 'goods', label: 'Core Goods & Apparel', cpiPct: -0.8 },
];

export const BASKET_PRESETS = {
  avg: { label: 'Estonia Avg (COICOP)', weights: { food: 24, housing: 19, transport: 14, services: 22, goods: 21 } },
  renter: { label: 'Young Urban Renter', weights: { food: 18, housing: 28, transport: 12, services: 28, goods: 14 } },
  family: { label: 'Family with Children', weights: { food: 29, housing: 20, transport: 17, services: 16, goods: 18 } },
  retired: { label: 'Retired Homeowner', weights: { food: 32, housing: 27, transport: 8, services: 14, goods: 19 } },
};

export function evaluatePersonalBasket(presetKey, nominalWageGrowthPct = 4.6) {
  const preset = BASKET_PRESETS[presetKey] || BASKET_PRESETS.avg;
  let weightedSum = 0;
  let totalWeight = 0;
  for (const cat of COICOP_CATEGORIES) {
    const w = preset.weights[cat.key] || 0;
    weightedSum += w * cat.cpiPct;
    totalWeight += w;
  }
  const personalInflationPct = totalWeight > 0 ? weightedSum / totalWeight : 4.1;
  const realWageDeltaPct = nominalWageGrowthPct - personalInflationPct;
  return {
    presetKey,
    label: preset.label,
    weights: preset.weights,
    personalInflationPct,
    realWageDeltaPct,
  };
}
