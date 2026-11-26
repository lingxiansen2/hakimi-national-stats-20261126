export function calculatePurchasingPower(amountEur, fromYear, toYear, macroSeries) {
  const safeAmount = Number.isFinite(amountEur) && amountEur >= 0 ? amountEur : 0;
  const fromRow = macroSeries.find((r) => r.year === Number(fromYear));
  const toRow = macroSeries.find((r) => r.year === Number(toYear));
  if (!fromRow || !toRow) return null;

  const ratio = toRow.cpiIndex / fromRow.cpiIndex;
  const equivalentEur = safeAmount * ratio;
  const cumulativePct = (ratio - 1) * 100;
  const years = Math.abs(toRow.year - fromRow.year);
  const annualizedPct = years > 0 ? (Math.pow(ratio, 1 / (toRow.year - fromRow.year)) - 1) * 100 : 0;

  return {
    amountEur: safeAmount,
    fromYear: fromRow.year,
    toYear: toRow.year,
    fromIndex: fromRow.cpiIndex,
    toIndex: toRow.cpiIndex,
    equivalentEur,
    cumulativePct,
    annualizedPct,
  };
}
