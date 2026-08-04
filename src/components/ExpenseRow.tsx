import { CheckCircle2 } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";
import { categoryColorVar } from "@/lib/palette";
import { formatDkk, formatShortDate } from "@/lib/format";
import { CURRENCIES } from "@/lib/currency";

export type ExpenseRowData = {
  id: string;
  description: string;
  date: Date;
  amountLocal: number;
  currencyCode: string;
  amountDkk: number;
  paidBy: string;
  notes?: string | null;
  kind?: "PLANNED" | "ACTUAL";
  settled?: boolean;
  region: { name: string; emoji: string };
  category: { name: string; icon: string; order: number };
};

export function ExpenseRow({
  expense,
  action,
}: {
  expense: ExpenseRowData;
  action?: React.ReactNode;
}) {
  const symbol = CURRENCIES[expense.currencyCode]?.symbol ?? expense.currencyCode;

  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-black/5 dark:hover:bg-white/5">
      <div className="relative shrink-0">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-full"
          style={{
            color: categoryColorVar(expense.category.order),
            backgroundColor: `color-mix(in oklab, ${categoryColorVar(expense.category.order)} 16%, transparent)`,
          }}
        >
          <CategoryIcon name={expense.category.icon} className="h-5 w-5" />
        </div>
        {expense.kind === "ACTUAL" && expense.settled && (
          <span
            title="Afregnet"
            className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-viz-good text-white ring-2 ring-background-elevated"
          >
            <CheckCircle2 className="h-2.5 w-2.5" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{expense.description}</p>
        <p className="truncate text-xs text-foreground-muted">
          {expense.region.emoji} {expense.region.name} · {formatShortDate(expense.date)} ·{" "}
          {expense.paidBy}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-sm font-medium tabular-nums">
          {formatDkk(expense.amountDkk)} kr
        </p>
        {expense.currencyCode !== "DKK" && (
          <p className="text-xs text-foreground-muted tabular-nums">
            {new Intl.NumberFormat("da-DK", { maximumFractionDigits: 2 }).format(
              expense.amountLocal
            )}{" "}
            {symbol}
          </p>
        )}
      </div>

      {action}
    </div>
  );
}
