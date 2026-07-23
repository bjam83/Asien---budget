import Link from "next/link";
import { Wallet, ReceiptText, PiggyBank, Plus } from "lucide-react";
import { getSummary, getSpendTimeline } from "@/lib/data";
import { TripHero } from "@/components/TripHero";
import { StatCard } from "@/components/StatCard";
import { BudgetMeter } from "@/components/BudgetMeter";
import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { SpendTimelineChart } from "@/components/SpendTimelineChart";
import { ExpenseRow } from "@/components/ExpenseRow";

export default async function DashboardPage() {
  const [summary, timeline] = await Promise.all([
    getSummary(),
    getSpendTimeline(),
  ]);

  const remainingTone =
    summary.remainingDkk < 0
      ? "critical"
      : summary.remainingDkk < summary.totalPlannedDkk * 0.15
        ? "warning"
        : "good";

  return (
    <div className="flex flex-col gap-6">
      <TripHero tripStart={timeline.tripStart} tripEnd={timeline.tripEnd} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Samlet budget" amountDkk={summary.totalPlannedDkk} icon={PiggyBank} />
        <StatCard label="Brugt indtil nu" amountDkk={summary.totalActualDkk} icon={ReceiptText} />
        <StatCard
          label={summary.remainingDkk >= 0 ? "Tilbage" : "Over budget"}
          amountDkk={Math.abs(summary.remainingDkk)}
          icon={Wallet}
          tone={remainingTone}
        />
      </div>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold tracking-tight">
          Destinationer
        </h2>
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft lg:col-span-3">
          <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">
            Forbrug over tid
          </h2>
          <SpendTimelineChart points={timeline.points} />
        </div>

        <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft lg:col-span-2">
          <h2 className="mb-4 font-display text-xl font-semibold tracking-tight">
            Fordelt på kategori
          </h2>
          <CategoryBreakdown rows={summary.byCategory} />
        </div>
      </div>

      <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold tracking-tight">
            Seneste udgifter
          </h2>
          <Link
            href="/expenses"
            className="text-sm font-medium text-sunset-500 hover:text-sunset-600"
          >
            Se alle
          </Link>
        </div>
        {summary.recentExpenses.length === 0 ? (
          <p className="py-6 text-center text-sm text-foreground-muted">
            Ingen udgifter registreret endnu.
          </p>
        ) : (
          <div className="divide-y divide-border-soft">
            {summary.recentExpenses.map((expense) => (
              <ExpenseRow key={expense.id} expense={expense} />
            ))}
          </div>
        )}
      </div>

      <Link
        href="/expenses/new"
        className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-sunset-500 text-white shadow-lift transition hover:bg-sunset-600 active:scale-95 sm:bottom-8 sm:right-8"
        aria-label="Tilføj udgift"
      >
        <Plus className="h-6 w-6" />
      </Link>
    </div>
  );
}
