"use client";

import { useState } from "react";
import { ArrowDownUp } from "lucide-react";
import clsx from "clsx";
import { CURRENCIES } from "@/lib/currencies";

const QUICK_AMOUNTS = [10, 50, 100, 500, 1000];

function parseAmount(input: string): number {
  // Tillad både komma og punktum som decimaltegn.
  const n = parseFloat(input.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function fmt(n: number, digits = 2) {
  return new Intl.NumberFormat("da-DK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(n);
}

export function CurrencyCalculator({
  rates,
  defaultCurrency,
  updatedAt,
}: {
  rates: Record<string, number>; // 1 enhed af valutaen i DKK
  defaultCurrency: string;
  updatedAt: string | null;
}) {
  const [currency, setCurrency] = useState(defaultCurrency);
  const [input, setInput] = useState("");
  const [reverse, setReverse] = useState(false); // false: lokal → DKK, true: DKK → lokal

  const rate = rates[currency];
  const amount = parseAmount(input);
  const result = reverse ? amount / rate : amount * rate;
  const info = CURRENCIES[currency];
  const inputUnit = reverse ? "kr" : info.symbol;
  const outputUnit = reverse ? info.symbol : "kr";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        {Object.keys(rates).map((code) => (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            className={clsx(
              "rounded-full px-4 py-2 text-sm font-medium transition",
              code === currency
                ? "bg-sunset-500 text-white shadow-soft"
                : "bg-background-elevated text-foreground-muted ring-1 ring-border-soft"
            )}
          >
            {code}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
        <label className="block text-sm font-medium text-foreground-muted">
          {reverse ? "Beløb i DKK" : `Beløb i ${info.name.toLowerCase()}`}
        </label>
        <div className="mt-2 flex items-baseline gap-2">
          <input
            type="text"
            inputMode="decimal"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[^0-9.,]/g, ""))}
            placeholder="0"
            className="w-full bg-transparent font-display text-4xl font-semibold tracking-tight outline-none placeholder:text-foreground-muted/40"
          />
          <span className="text-xl text-foreground-muted">{inputUnit}</span>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setInput(String(q))}
              className="rounded-full px-3 py-1 text-xs font-medium text-foreground-muted ring-1 ring-border-soft transition hover:bg-black/5 dark:hover:bg-white/5"
            >
              {fmt(q)}
            </button>
          ))}
        </div>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-border-soft" />
          <button
            type="button"
            onClick={() => {
              // Behold det viste resultat som nyt input, så man kan vende det om.
              if (amount > 0) setInput(String(Math.round(result * 100) / 100).replace(".", ","));
              setReverse((r) => !r);
            }}
            title="Skift retning"
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground-muted ring-1 ring-border-soft transition hover:bg-black/5 dark:hover:bg-white/5"
          >
            <ArrowDownUp className="h-4 w-4" />
          </button>
          <div className="h-px flex-1 bg-border-soft" />
        </div>

        <div className="text-sm font-medium text-foreground-muted">
          {reverse ? info.name : "Danske kroner"}
        </div>
        <div className="mt-1 font-display text-4xl font-semibold tracking-tight text-sunset-500">
          {fmt(result)} <span className="text-xl text-foreground-muted">{outputUnit}</span>
        </div>
      </div>

      <p className="text-center text-xs text-foreground-muted">
        1 {currency} = {fmt(rate, 4)} DKK
        {updatedAt &&
          ` · kurs opdateret ${new Date(updatedAt).toLocaleString("da-DK", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}`}
      </p>
    </div>
  );
}
