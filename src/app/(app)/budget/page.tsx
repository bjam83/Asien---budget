import Link from "next/link";
import { Plus } from "lucide-react";
import { getExpenses, getRegions, getCategories, getSummary } from "@/lib/data";
import { ExpenseFilters } from "@/components/ExpenseFilters";
import { ExpenseRow } from "@/components/ExpenseRow";
import { BudgetMeter } from "@/components/BudgetMeter";
import { formatDkk } from "@/lib/format";

export default async function BudgetPage({
  searchParams,
}: {
  searchParams: Promise<{ regionId?: string; categoryId?: string; paidBy?: string }>;
}) {
  const params = await searchParams;
  const [plannedItems, regions, categories, summary] = await Promise.all([
    getExpenses({ kind: "PLANNED", ...params }),
    getRegions(),
    getCategories(),
    getSummary(),
  ]);

  const total = plannedItems.reduce((sum, e) => sum + e.amountDkk, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Budget</h1>
        <Link
          href="/budget/new"
          className="hidden items-center gap-2 rounded-xl bg-sunset-500 px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-sunset-600 sm:flex"
        >
          <Plus className="h-4 w-4" />
          Ny budgetpost
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {summary.byRegion.map(({ region, plannedDkk, actualDkk }) => (
          <BudgetMeter
            key={region.id}
            title={region.name}
            emoji={region.emoji}
            plannedDkk={plannedDkk}
            actualDkk={actualDkk}
          />
        ))}
      </div>

      <ExpenseFilters regions={regions} categories={categories} />

      <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
        <div className="mb-2 flex items-center justify-between text-sm text-foreground-muted">
          <span>{plannedItems.length} planlagte poster</span>
          <span className="font-medium text-foreground tabular-nums">
            I alt {formatDkk(total)} kr
          </span>
        </div>
        {plannedItems.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">
            Ingen planlagte budgetposter endnu — læg jeres forventede udgifter ind
            før afgang.
          </p>
        ) : (
          <div className="divide-y divide-border-soft">
            {plannedItems.map((item) => (
              <Link key={item.id} href={`/expenses/${item.id}`} className="block">
                <ExpenseRow expense={item} />
              </Link>
            ))}
          </div>
        )}
      </div>

      <Link
        href="/budget/new"
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sunset-500 text-white shadow-lift transition hover:bg-sunset-600 active:scale-95 sm:hidden"
        aria-label="Tilføj budgetpost"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
