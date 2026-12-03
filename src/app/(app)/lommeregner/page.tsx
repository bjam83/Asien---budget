import { db } from "@/lib/db";
import { CURRENCIES, getExchangeRateToDkk } from "@/lib/currency";
import { CurrencyCalculator } from "@/components/CurrencyCalculator";

export const dynamic = "force-dynamic";

export default async function LommeregnerPage() {
  const codes = Object.keys(CURRENCIES).filter((c) => c !== "DKK");
  const entries = await Promise.all(
    codes.map(async (code) => [code, await getExchangeRateToDkk(code)] as const)
  );
  // 0 = kurs ikke tilgængelig (ingen cache og ingen netadgang) — filtreres fra.
  const rates = Object.fromEntries(entries.filter(([, rate]) => rate > 0));

  const cached = await db.exchangeRateCache.findMany({
    where: { target: "DKK", base: { in: codes } },
    select: { fetchedAt: true },
    orderBy: { fetchedAt: "asc" },
    take: 1,
  });
  const updatedAt = cached[0]?.fetchedAt.toISOString() ?? null;

  // Forvælg valutaen for den destination, I er i lige nu (hvis datoerne passer).
  const now = new Date();
  const region = await db.region.findFirst({
    where: { startDate: { lte: now }, endDate: { gte: now } },
    orderBy: { order: "asc" },
  });
  const defaultCurrency =
    region && rates[region.currencyCode] ? region.currencyCode : Object.keys(rates)[0];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Lommeregner</h1>
      {defaultCurrency ? (
        <CurrencyCalculator
          rates={rates}
          defaultCurrency={defaultCurrency}
          updatedAt={updatedAt}
        />
      ) : (
        <p className="text-sm text-foreground-muted">
          Der er ingen kurser tilgængelige endnu. Prøv igen, når der er netforbindelse.
        </p>
      )}
    </div>
  );
}
