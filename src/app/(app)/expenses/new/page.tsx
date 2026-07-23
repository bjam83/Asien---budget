import { getRegions, getCategories } from "@/lib/data";
import { getActiveUser } from "@/lib/session";
import { createExpense } from "@/lib/actions";
import { ExpenseForm } from "@/components/ExpenseForm";

export default async function NewExpensePage() {
  const [regions, categories, activeUser] = await Promise.all([
    getRegions(),
    getCategories(),
    getActiveUser(),
  ]);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-5 font-display text-2xl font-semibold tracking-tight">
        Ny udgift
      </h1>
      <ExpenseForm
        kind="ACTUAL"
        regions={regions}
        categories={categories}
        defaultUser={activeUser}
        onSubmit={createExpense}
        backHref="/expenses"
      />
    </div>
  );
}
