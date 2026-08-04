import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getRegions, getCategories } from "@/lib/data";
import { getActiveUser } from "@/lib/session";
import { updateExpense, deleteExpense } from "@/lib/actions";
import { ExpenseForm } from "@/components/ExpenseForm";

export default async function EditExpensePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [expense, regions, categories, activeUser] = await Promise.all([
    db.expense.findUnique({ where: { id } }),
    getRegions(),
    getCategories(),
    getActiveUser(),
  ]);

  if (!expense) notFound();

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="mb-5 font-display text-2xl font-semibold tracking-tight">
        Rediger udgift
      </h1>
      <ExpenseForm
        kind={expense.kind}
        regions={regions}
        categories={categories}
        defaultUser={activeUser}
        initial={{
          description: expense.description,
          date: expense.date.toISOString().slice(0, 10),
          amountLocal: String(expense.amountLocal),
          currencyCode: expense.currencyCode,
          regionId: expense.regionId,
          categoryId: expense.categoryId,
          paidBy: expense.paidBy as "Bjarke" | "Ida",
          notes: expense.notes ?? "",
          settled: expense.settled,
        }}
        onSubmit={updateExpense.bind(null, expense.id)}
        onDelete={deleteExpense.bind(null, expense.id)}
        backHref={expense.kind === "PLANNED" ? "/budget" : "/expenses"}
      />
    </div>
  );
}
