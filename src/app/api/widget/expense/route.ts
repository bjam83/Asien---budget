import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createExpense } from "@/lib/actions";
import { formatMoney } from "@/lib/currency";
import { travelerForWidgetToken } from "@/lib/travelers";

export const dynamic = "force-dynamic";

// Kaldes fra en Genveje (Shortcuts)-genvej på telefonen for at oprette en
// udgift direkte uden at åbne selve appen. Beskyttet af en widget-token
// (se .env.example), som også afgør hvem udgiften er "betalt af".
// Kategori sættes til "Andet" og destination til "Hele turen" (eller
// nærmeste fallback) — ret dem i appen bagefter hvis det ikke passer.
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ugyldig JSON" }, { status: 400 });
  }

  const { token, description, amount, currency } = (body ?? {}) as Record<string, unknown>;

  const paidBy = travelerForWidgetToken(typeof token === "string" ? token : null);
  if (!paidBy) {
    return NextResponse.json({ error: "Forkert token" }, { status: 401 });
  }

  const amountLocal = Number(amount);
  const currencyCode = String(currency ?? "DKK").toUpperCase();
  const descriptionText = String(description ?? "").trim() || "Hurtig udgift";

  if (!Number.isFinite(amountLocal) || amountLocal <= 0) {
    return NextResponse.json({ error: "Ugyldigt beløb" }, { status: 400 });
  }

  const [fallbackRegion, wholeTrip, fallbackCategory, other] = await Promise.all([
    db.region.findFirst({ orderBy: { order: "asc" } }),
    db.region.findFirst({ where: { name: "Hele turen" } }),
    db.category.findFirst({ orderBy: { order: "asc" } }),
    db.category.findFirst({ where: { name: "Andet" } }),
  ]);
  const region = wholeTrip ?? fallbackRegion;
  const category = other ?? fallbackCategory;

  if (!region || !category) {
    return NextResponse.json(
      { error: "Ingen destinationer/kategorier oprettet endnu i appen" },
      { status: 409 }
    );
  }

  const formData = new FormData();
  formData.set("kind", "ACTUAL");
  formData.set("description", descriptionText);
  formData.set("date", new Date().toISOString().slice(0, 10));
  formData.set("amountLocal", String(amountLocal));
  formData.set("currencyCode", currencyCode);
  formData.set("regionId", region.id);
  formData.set("categoryId", category.id);
  formData.set("paidBy", paidBy);

  try {
    await createExpense(formData);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Der skete en fejl";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  return NextResponse.json({
    ok: true,
    formatted: `${descriptionText}: ${formatMoney(amountLocal, currencyCode)} gemt for ${paidBy}`,
  });
}
