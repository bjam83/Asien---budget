import { NextRequest, NextResponse } from "next/server";
import { CURRENCIES, refreshExchangeRate } from "@/lib/currency";

export const dynamic = "force-dynamic";

// Kaldes dagligt af Vercel Cron (se vercel.json). Vercel sender
// "Authorization: Bearer $CRON_SECRET", når CRON_SECRET er sat som env-variabel.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const codes = Object.keys(CURRENCIES).filter((c) => c !== "DKK");
  const results: Record<string, number | string> = {};

  await Promise.all(
    codes.map(async (code) => {
      try {
        results[code] = await refreshExchangeRate(code);
      } catch (e) {
        results[code] = e instanceof Error ? e.message : "fejl";
      }
    })
  );

  const failed = Object.values(results).some((v) => typeof v === "string");
  return NextResponse.json({ ok: !failed, results }, { status: failed ? 207 : 200 });
}
