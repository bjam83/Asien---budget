import Link from "next/link";
import { Plus } from "lucide-react";
import { getExpenses, getRegions, getCategories } from "@/lib/data";
import { ExpenseFilters } from "@/components/ExpenseFilters";
import { ExpenseRow } from "@/components/ExpenseRow";
import { formatDkk } from "@/lib/format";

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ regionId?: string; categoryId?: string; paidBy?: string }>;
}) {
  const params = await searchParams;
  const [expenses, regions, categories] = await Promise.all([
    getExpenses({ kind: "ACTUAL", ...params }),
    getRegions(),
    getCategories(),
  ]);

  const total = expenses.reduce((sum, e) => sum + e.amountDkk, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Udgifter</h1>
        <Link
          href="/expenses/new"
          className="hidden items-center gap-2 rounded-xl bg-sunset-500 px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-sunset-600 sm:flex"
        >
          <Plus className="h-4 w-4" />
          Ny udgift
        </Link>
      </div>

      <ExpenseFilters regions={regions} categories={categories} />

      <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
        <div className="mb-2 flex items-center justify-between text-sm text-foreground-muted">
          <span>{expenses.length} udgifter</span>
          <span className="font-medium text-foreground tabular-nums">
            I alt {formatDkk(total)} kr
          </span>
        </div>
        {expenses.length === 0 ? (
          <p className="py-10 text-center text-sm text-foreground-muted">
            Ingen udgifter matcher filtrene endnu.
          </p>
        ) : (
          <div className="divide-y divide-border-soft">
            {expenses.map((expense) => (
              <Link key={expense.id} href={`/expenses/${expense.id}`} className="block">
                <ExpenseRow expense={expense} />
              </Link>
            ))}
          </div>
        )}
      </div>

      <Link
        href="/expenses/new"
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sunset-500 text-white shadow-lift transition hover:bg-sunset-600 active:scale-95 sm:hidden"
        aria-label="Tilføj udgift"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
