import { NextRequest, NextResponse } from "next/server";
import { getExchangeRateToDkk, convertToDkk, formatMoney } from "@/lib/currency";
import { travelerForWidgetToken } from "@/lib/travelers";

export const dynamic = "force-dynamic";

// Kaldes fra en Genveje (Shortcuts)-genvej på telefonen for at omregne et
// beløb til DKK uden at åbne selve appen. Beskyttet af en widget-token
// (se .env.example) i stedet for login-cookien, som Genveje ikke har.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const token = searchParams.get("token");
  if (!travelerForWidgetToken(token)) {
    return NextResponse.json({ error: "Forkert token" }, { status: 401 });
  }

  const amount = Number(searchParams.get("amount"));
  const currency = (searchParams.get("currency") ?? "").toUpperCase();

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Ugyldigt beløb" }, { status: 400 });
  }
  if (!currency) {
    return NextResponse.json({ error: "Valuta mangler" }, { status: 400 });
  }

  const rate = await getExchangeRateToDkk(currency);
  if (!rate) {
    return NextResponse.json(
      { error: `Kunne ikke hente valutakurs for ${currency}` },
      { status: 502 }
    );
  }

  const amountDkk = await convertToDkk(amount, currency);
  return NextResponse.json({
    amountDkk,
    rate,
    formatted: `${formatMoney(amount, currency)} ≈ ${formatMoney(amountDkk, "DKK")}`,
  });
}
