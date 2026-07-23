import { getRegions, getCategories } from "@/lib/data";
import { getActiveUser } from "@/lib/session";
import { createExpense } from "@/lib/actions";
import { ExpenseForm } from "@/components/ExpenseForm";

export default async function NewBudgetItemPage() {
  const [regions, categories, activeUser] = await Promise.all([
    getRegions(),
    getCategories(),
    getActiveUser(),
  ]);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-1 font-display text-2xl font-semibold tracking-tight">
        Planlagt budgetpost
      </h1>
      <p className="mb-5 text-sm text-foreground-muted">
        Læg en forventet udgift ind — fx et hotel du forventer at booke, eller et
        skøn for mad per dag.
      </p>
      <ExpenseForm
        kind="PLANNED"
        regions={regions}
        categories={categories}
        defaultUser={activeUser}
        onSubmit={createExpense}
        backHref="/budget"
      />
    </div>
  );
}
