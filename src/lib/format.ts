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
