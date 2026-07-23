// Kategorisk farvepalette til diagrammer — valideret med dataviz-skillets
// CVD/kontrast-tjek (se globals.css for lys/mørk CSS-variabler).
export const CATEGORY_PALETTE_VARS = [
  "--viz-cat-1",
  "--viz-cat-2",
  "--viz-cat-3",
  "--viz-cat-4",
  "--viz-cat-5",
  "--viz-cat-6",
  "--viz-cat-7",
  "--viz-cat-8",
] as const;

export function categoryColorVar(order: number) {
  return `var(${CATEGORY_PALETTE_VARS[order % CATEGORY_PALETTE_VARS.length]})`;
}

export type BudgetStatus = "good" | "warning" | "critical";

export function budgetStatus(actual: number, planned: number): BudgetStatus {
  if (planned <= 0) return actual > 0 ? "critical" : "good";
  const ratio = actual / planned;
  if (ratio > 1) return "critical";
  if (ratio >= 0.85) return "warning";
  return "good";
}

export function statusColorVar(status: BudgetStatus) {
  return `var(--viz-${status === "good" ? "good" : status === "warning" ? "warning" : "critical"})`;
}
