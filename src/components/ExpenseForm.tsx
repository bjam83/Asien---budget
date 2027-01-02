"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { previewDkkAmount } from "@/lib/actions";
import { CURRENCIES } from "@/lib/currencies";
import { TRAVELERS, type Traveler } from "@/lib/travelers";
import type { ExpenseKind } from "@/generated/prisma/enums";
import { Field } from "@/components/Field";
import { todayLocalIsoDate } from "@/lib/format";

type Region = { id: string; name: string; emoji: string; currencyCode: string };
type Category = { id: string; name: string };

export type ExpenseFormValues = {
  id?: string;
  description: string;
  date: string;
  amountLocal: string;
  currencyCode: string;
  regionId: string;
  categoryId: string;
  paidBy: Traveler;
  notes: string;
  settled?: boolean;
};

export function ExpenseForm({
  kind,
  regions,
  categories,
  defaultUser,
  initial,
  onSubmit,
  onDelete,
  backHref,
}: {
  kind: ExpenseKind;
  regions: Region[];
  categories: Category[];
  defaultUser: Traveler;
  initial?: Partial<ExpenseFormValues>;
  onSubmit: (formData: FormData) => Promise<void>;
  onDelete?: () => Promise<void>;
  backHref: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [regionId, setRegionId] = useState(initial?.regionId ?? regions[0]?.id ?? "");
  const [currencyCode, setCurrencyCode] = useState(
    initial?.currencyCode ?? regions[0]?.currencyCode ?? "DKK"
  );
  const [amountLocal, setAmountLocal] = useState(initial?.amountLocal ?? "");
  const [preview, setPreview] = useState<{ rate: number; amountDkk: number } | null>(null);
  const [showManualRate, setShowManualRate] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const defaultCategoryId =
    categories.find((c) => c.name === "Mad & drikke")?.id ?? categories[0]?.id;

  useEffect(() => {
    const amount = Number(amountLocal);
    const handle = setTimeout(() => {
      if (!amount || !currencyCode || currencyCode === "DKK") {
        setPreview(null);
        setShowManualRate(false);
        return;
      }
      previewDkkAmount(amount, currencyCode).then((result) => {
        setPreview(result);
        setShowManualRate(!result);
      });
    }, 350);
    return () => clearTimeout(handle);
  }, [amountLocal, currencyCode]);

  function handleRegionChange(id: string) {
    setRegionId(id);
    const region = regions.find((r) => r.id === id);
    if (region) setCurrencyCode(region.currencyCode);
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      try {
        await onSubmit(formData);
        router.push(backHref);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Der skete en fejl");
      }
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="kind" value={kind} />

      <Field label="Beskrivelse">
        <input
          name="description"
          required
          defaultValue={initial?.description}
          placeholder={kind === "PLANNED" ? "Fx hotel i Bangkok" : "Fx aftensmad på gademarked"}
          className="input"
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Dato">
          <input
            type="date"
            name="date"
            required
            defaultValue={initial?.date ?? todayLocalIsoDate()}
            className="input"
          />
        </Field>
        <Field label="Betalt af">
          <select name="paidBy" defaultValue={initial?.paidBy ?? defaultUser} className="input">
            {TRAVELERS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Destination">
          <select
            name="regionId"
            value={regionId}
            onChange={(e) => handleRegionChange(e.target.value)}
            className="input"
          >
            {regions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.emoji} {r.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Kategori">
          <select name="categoryId" defaultValue={initial?.categoryId ?? defaultCategoryId} className="input">
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Beløb">
          <input
            type="number"
            name="amountLocal"
            required
            min="0.01"
            step="0.01"
            value={amountLocal}
            onChange={(e) => setAmountLocal(e.target.value)}
            className="input"
          />
        </Field>
        <Field label="Valuta">
          <select
            name="currencyCode"
            value={currencyCode}
            onChange={(e) => setCurrencyCode(e.target.value)}
            className="input"
          >
            {Object.entries(CURRENCIES).map(([code, info]) => (
              <option key={code} value={code}>
                {code} — {info.name}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="rounded-xl bg-black/[0.03] px-4 py-3 text-sm dark:bg-white/5">
        {preview ? (
          <p>
            ≈ <span className="font-medium tabular-nums">{Math.round(preview.amountDkk)} kr</span>{" "}
            <span className="text-foreground-muted">
              (kurs {preview.rate.toFixed(4)})
            </span>
          </p>
        ) : (
          <p className="text-foreground-muted">
            {currencyCode === "DKK"
              ? "Beløb angives direkte i DKK."
              : "Indtast et beløb for at se kursomregning."}
          </p>
        )}
        {showManualRate && currencyCode !== "DKK" && (
          <div className="mt-2">
            <label className="mb-1 block text-xs text-foreground-muted">
              Kunne ikke hente kurs automatisk — indtast manuel kurs (1 {currencyCode} = ? DKK)
            </label>
            <input
              type="number"
              name="manualRate"
              step="0.0001"
              min="0"
              placeholder="fx 4.55"
              className="input"
            />
          </div>
        )}
      </div>

      <Field label="Note (valgfri)">
        <textarea
          name="notes"
          defaultValue={initial?.notes}
          rows={2}
          className="input resize-none"
        />
      </Field>

      {kind === "ACTUAL" && (
        <label className="flex items-center gap-2.5 rounded-xl bg-black/[0.03] px-4 py-3 text-sm dark:bg-white/5">
          <input
            type="checkbox"
            name="settled"
            defaultChecked={initial?.settled ?? false}
            className="h-4 w-4 rounded accent-sunset-500"
          />
          Afregnet mellem jer to
        </label>
      )}

      {error && <p className="text-sm text-danger-500">{error}</p>}

      <div className="mt-2 flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sunset-500 py-3 font-medium text-white shadow-soft transition hover:bg-sunset-600 disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Gem
        </button>
        {onDelete && (
          <button
            type="button"
            disabled={isPending}
            onClick={() =>
              startTransition(async () => {
                await onDelete();
                router.push(backHref);
                router.refresh();
              })
            }
            className="flex h-12 w-12 items-center justify-center rounded-xl text-danger-500 ring-1 ring-border-soft transition hover:bg-danger-500/10"
            aria-label="Slet"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </form>
  );
}
