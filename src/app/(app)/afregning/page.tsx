import { getSettlement } from "@/lib/data";
import { SettlementSummary } from "@/components/SettlementSummary";
import { ExpenseRow } from "@/components/ExpenseRow";
import { SettleButton } from "@/components/SettleButton";

export default async function AfregningPage() {
  const { unsettled, settled, paidByTraveler, owedAmountDkk, owedBy, owedTo } =
    await getSettlement();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-2xl font-semibold tracking-tight">Afregning</h1>

      <SettlementSummary
        paidByTraveler={paidByTraveler}
        owedAmountDkk={owedAmountDkk}
        owedBy={owedBy}
        owedTo={owedTo}
        unsettledCount={unsettled.length}
      />

      <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
        <h2 className="mb-2 font-display text-lg font-semibold tracking-tight">
          Ikke afregnet
        </h2>
        {unsettled.length === 0 ? (
          <p className="py-8 text-center text-sm text-foreground-muted">
            Alt er afregnet mellem jer. 👏
          </p>
        ) : (
          <div className="divide-y divide-border-soft">
            {unsettled.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                action={<SettleButton id={expense.id} settled={false} />}
              />
            ))}
          </div>
        )}
      </div>

      {settled.length > 0 && (
        <details className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
          <summary className="cursor-pointer font-display text-lg font-semibold tracking-tight">
            Afregnet historik ({settled.length})
          </summary>
          <div className="mt-3 divide-y divide-border-soft">
            {settled.map((expense) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                action={<SettleButton id={expense.id} settled={true} />}
              />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
