export function formatDkk(amount: number) {
  return new Intl.NumberFormat("da-DK", {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDate(date: Date) {
  return new Intl.DateTimeFormat("da-DK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(date: Date) {
  return new Intl.DateTimeFormat("da-DK", {
    day: "numeric",
    month: "short",
  }).format(date);
}

export function daysBetween(a: Date, b: Date) {
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Dags dato i brugerens egen tidszone, som YYYY-MM-DD (til <input type="date">).
 * `new Date().toISOString()` regner i UTC, så den kan vise "i går" tidligt om
 * morgenen i tidszoner foran UTC (fx Australien) — det undgår denne.
 */
export function todayLocalIsoDate() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
