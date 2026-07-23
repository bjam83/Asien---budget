import { getRegions, getCategories } from "@/lib/data";
import { db } from "@/lib/db";
import {
  upsertRegion,
  deleteRegion,
  upsertCategory,
  deleteCategory,
} from "@/lib/actions";
import {
  CATEGORY_ICONS,
  CATEGORY_ICON_LABELS,
  CategoryIcon,
} from "@/components/CategoryIcon";
import { DeleteButton } from "@/components/DeleteButton";
import { Field } from "@/components/Field";
import { CURRENCIES } from "@/lib/currencies";

export default async function SettingsPage() {
  const [regions, categories, rates] = await Promise.all([
    getRegions(),
    getCategories(),
    db.exchangeRateCache.findMany({ orderBy: { base: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Indstillinger</h1>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold tracking-tight">
          Destinationer
        </h2>
        <div className="flex flex-col gap-3">
          {regions.map((region) => (
            <form
              key={region.id}
              action={upsertRegion}
              className="flex flex-col gap-3 rounded-2xl bg-background-elevated p-4 shadow-soft ring-1 ring-border-soft"
            >
              <input type="hidden" name="id" value={region.id} />
              <input type="hidden" name="order" value={region.order} />
              <div className="flex gap-3">
                <Field label="Emoji" className="w-20 shrink-0">
                  <input name="emoji" defaultValue={region.emoji} className="input text-center" />
                </Field>
                <Field label="Navn" className="flex-1">
                  <input name="name" defaultValue={region.name} className="input" />
                </Field>
                <Field label="Valuta" className="w-28 shrink-0">
                  <select name="currencyCode" defaultValue={region.currencyCode} className="input">
                    {Object.keys(CURRENCIES)
                      .filter((c) => c !== "DKK")
                      .map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Startdato">
                  <input
                    type="date"
                    name="startDate"
                    defaultValue={region.startDate.toISOString().slice(0, 10)}
                    className="input"
                  />
                </Field>
                <Field label="Slutdato">
                  <input
                    type="date"
                    name="endDate"
                    defaultValue={region.endDate.toISOString().slice(0, 10)}
                    className="input"
                  />
                </Field>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-sunset-500 py-2.5 text-sm font-medium text-white transition hover:bg-sunset-600"
                >
                  Gem
                </button>
                <DeleteButton
                  action={deleteRegion.bind(null, region.id)}
                  confirmText={`Slet ${region.name}? Alle tilknyttede udgifter slettes også.`}
                />
              </div>
            </form>
          ))}

          <details className="rounded-2xl bg-background-elevated p-4 shadow-soft ring-1 ring-border-soft">
            <summary className="cursor-pointer text-sm font-medium text-sunset-500">
              + Tilføj destination
            </summary>
            <form action={upsertRegion} className="mt-3 flex flex-col gap-3">
              <div className="flex gap-3">
                <Field label="Emoji" className="w-20 shrink-0">
                  <input name="emoji" placeholder="🌏" defaultValue="🌏" className="input text-center" />
                </Field>
                <Field label="Navn" className="flex-1">
                  <input name="name" placeholder="Navn" required className="input" />
                </Field>
                <Field label="Valuta" className="w-28 shrink-0">
                  <select name="currencyCode" defaultValue="AUD" className="input">
                    {Object.keys(CURRENCIES)
                      .filter((c) => c !== "DKK")
                      .map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                  </select>
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Startdato">
                  <input type="date" name="startDate" required className="input" />
                </Field>
                <Field label="Slutdato">
                  <input type="date" name="endDate" required className="input" />
                </Field>
              </div>
              <input type="hidden" name="order" value={regions.length} />
              <button
                type="submit"
                className="rounded-xl bg-lagoon-500 py-2.5 text-sm font-medium text-white transition hover:bg-lagoon-600"
              >
                Opret destination
              </button>
            </form>
          </details>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold tracking-tight">
          Kategorier
        </h2>
        <div className="flex flex-col gap-3">
          {categories.map((category) => (
            <form
              key={category.id}
              action={upsertCategory}
              className="flex flex-col gap-3 rounded-2xl bg-background-elevated p-4 shadow-soft ring-1 ring-border-soft"
            >
              <input type="hidden" name="id" value={category.id} />
              <input type="hidden" name="colorHex" value={category.colorHex} />
              <input type="hidden" name="order" value={category.order} />
              <div className="flex gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/5 dark:bg-white/10">
                  <CategoryIcon name={category.icon} className="h-5 w-5 text-foreground-muted" />
                </div>
                <Field label="Ikon" className="w-36 shrink-0">
                  <select name="icon" defaultValue={category.icon} className="input">
                    {Object.keys(CATEGORY_ICONS).map((icon) => (
                      <option key={icon} value={icon}>
                        {CATEGORY_ICON_LABELS[icon] ?? icon}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Navn" className="flex-1">
                  <input name="name" defaultValue={category.name} className="input" />
                </Field>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-sunset-500 py-2.5 text-sm font-medium text-white transition hover:bg-sunset-600"
                >
                  Gem
                </button>
                <DeleteButton
                  action={deleteCategory.bind(null, category.id)}
                  confirmText={`Slet ${category.name}? Alle tilknyttede udgifter slettes også.`}
                />
              </div>
            </form>
          ))}

          <details className="rounded-2xl bg-background-elevated p-4 shadow-soft ring-1 ring-border-soft">
            <summary className="cursor-pointer text-sm font-medium text-sunset-500">
              + Tilføj kategori
            </summary>
            <form action={upsertCategory} className="mt-3 flex flex-col gap-3">
              <div className="flex gap-3">
                <Field label="Ikon" className="w-36 shrink-0">
                  <select name="icon" defaultValue="Wallet" className="input">
                    {Object.keys(CATEGORY_ICONS).map((icon) => (
                      <option key={icon} value={icon}>
                        {CATEGORY_ICON_LABELS[icon] ?? icon}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Navn" className="flex-1">
                  <input name="name" placeholder="Navn" required className="input" />
                </Field>
              </div>
              <input type="hidden" name="order" value={categories.length} />
              <button
                type="submit"
                className="rounded-xl bg-lagoon-500 py-2.5 text-sm font-medium text-white transition hover:bg-lagoon-600"
              >
                Opret kategori
              </button>
            </form>
          </details>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold tracking-tight">
          Valutakurser
        </h2>
        <div className="rounded-2xl bg-background-elevated p-4 shadow-soft ring-1 ring-border-soft">
          {rates.length === 0 ? (
            <p className="text-sm text-foreground-muted">
              Ingen kurser hentet endnu — de hentes automatisk første gang I
              registrerer en udgift i en valuta.
            </p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {rates.map((rate) => (
                <li key={rate.id} className="flex items-center justify-between">
                  <span>
                    1 {rate.base} = {rate.rate.toFixed(4)} DKK
                  </span>
                  <span className="text-xs text-foreground-muted">
                    opdateret {rate.fetchedAt.toLocaleString("da-DK")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
