import { db } from "@/lib/db";
import { CURRENCIES } from "@/lib/currencies";

export { CURRENCIES };

const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 timer (cron opdaterer dagligt)

/**
 * Henter den aktuelle kurs fra frankfurter.app og gemmer den i cachen.
 * Kaster en fejl hvis kursen ikke kunne hentes.
 */
export async function refreshExchangeRate(currencyCode: string): Promise<number> {
  const res = await fetch(
    `https://api.frankfurter.app/latest?from=${currencyCode}&to=DKK`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`frankfurter.app svarede ${res.status}`);
  const data = (await res.json()) as { rates?: Record<string, number> };
  const rate = data.rates?.DKK;
  if (!rate) throw new Error("Ingen DKK-kurs i svaret");

  await db.exchangeRateCache.upsert({
    where: { base_target: { base: currencyCode, target: "DKK" } },
    create: { base: currencyCode, target: "DKK", rate },
    update: { rate, fetchedAt: new Date() },
  });
  return rate;
}

/**
 * Henter kursen for 1 enhed af `currencyCode` i DKK.
 * Bruger frankfurter.app (ECB-baserede kurser, ingen API-nøgle),
 * cacher i databasen og falder tilbage til seneste kendte kurs hvis
 * netværket fejler (fx offline undervejs på rejsen).
 */
export async function getExchangeRateToDkk(
  currencyCode: string
): Promise<number> {
  if (currencyCode === "DKK") return 1;

  const cached = await db.exchangeRateCache.findUnique({
    where: { base_target: { base: currencyCode, target: "DKK" } },
  });

  const isFresh =
    cached && Date.now() - cached.fetchedAt.getTime() < CACHE_MAX_AGE_MS;

  if (isFresh) return cached.rate;

  try {
    return await refreshExchangeRate(currencyCode);
  } catch {
    if (cached) return cached.rate;
    // Ingen cache og ingen netadgang - kræver manuel kurs.
    return 0;
  }
}

export async function convertToDkk(amount: number, currencyCode: string) {
  const rate = await getExchangeRateToDkk(currencyCode);
  return Math.round(amount * rate * 100) / 100;
}

export function formatMoney(amount: number, currencyCode: string) {
  const info = CURRENCIES[currencyCode];
  const rounded = Math.round(amount * 100) / 100;
  const formatted = new Intl.NumberFormat("da-DK", {
    maximumFractionDigits: 2,
  }).format(rounded);
  if (!info) return `${formatted} ${currencyCode}`;
  return `${formatted} ${info.symbol}`;
}
