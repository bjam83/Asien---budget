import { Handshake, PartyPopper } from "lucide-react";
import { formatDkk } from "@/lib/format";
import { TRAVELERS } from "@/lib/travelers";
import { SettleAllButton } from "@/components/SettleAllButton";

export function SettlementSummary({
  paidByTraveler,
  owedAmountDkk,
  owedBy,
  owedTo,
  unsettledCount,
}: {
  paidByTraveler: Record<string, number>;
  owedAmountDkk: number;
  owedBy: string | null;
  owedTo: string | null;
  unsettledCount: number;
}) {
  const settled = owedBy === null;

  return (
    <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-lagoon-600 via-lagoon-500 to-sunset-500 p-6 text-white shadow-lift sm:p-8">
      <div className="flex items-center gap-2 text-sm font-medium text-white/80">
        {settled ? <PartyPopper className="h-4 w-4" /> : <Handshake className="h-4 w-4" />}
        Opgør mellem jer
      </div>

      {settled ? (
        <p className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          I er kvit! 🎉
        </p>
      ) : (
        <p className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {owedBy} skylder {owedTo}{" "}
          <span className="tabular-nums">{formatDkk(owedAmountDkk)} kr</span>
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        {TRAVELERS.map((traveler) => (
          <div key={traveler} className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-white/75">{traveler} har lagt ud</p>
            <p className="mt-0.5 font-medium tabular-nums">
              {formatDkk(paidByTraveler[traveler] ?? 0)} kr
            </p>
          </div>
        ))}
      </div>

      {unsettledCount > 0 && (
        <p className="mt-4 text-xs text-white/75">
          {unsettledCount} ikke-afregnede udgift{unsettledCount === 1 ? "" : "er"} — beløbet ovenfor
          er beregnet ud fra en 50/50-deling.
        </p>
      )}

      {!settled && (
        <div className="mt-5">
          <SettleAllButton count={unsettledCount} />
        </div>
      )}
    </div>
  );
}
