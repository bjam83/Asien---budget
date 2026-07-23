import { CheckCircle2, AlertTriangle, AlertCircle } from "lucide-react";
import { formatDkk } from "@/lib/format";
import { budgetStatus, statusColorVar } from "@/lib/palette";

const STATUS_META = {
  good: { label: "Under budget", Icon: CheckCircle2 },
  warning: { label: "Tæt på budget", Icon: AlertTriangle },
  critical: { label: "Over budget", Icon: AlertCircle },
};

export function BudgetMeter({
  title,
  emoji,
  actualDkk,
  plannedDkk,
}: {
  title: string;
  emoji?: string;
  actualDkk: number;
  plannedDkk: number;
}) {
  const status = budgetStatus(actualDkk, plannedDkk);
  const { label, Icon } = STATUS_META[status];
  const color = statusColorVar(status);
  const ratio = plannedDkk > 0 ? actualDkk / plannedDkk : actualDkk > 0 ? 1 : 0;
  const widthPct = Math.min(100, Math.max(0, ratio * 100));

  return (
    <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          {emoji && <span className="text-lg">{emoji}</span>}
          {title}
        </div>
        <div
          className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
          style={{
            color,
            backgroundColor: `color-mix(in oklab, ${color} 14%, transparent)`,
          }}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </div>
      </div>

      <div
        className="relative mt-4 h-2.5 w-full overflow-hidden rounded-full"
        style={{ backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` }}
      >
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${widthPct}%`, backgroundColor: color }}
        />
      </div>

      <div className="mt-2 flex items-baseline justify-between text-sm">
        <span className="font-medium tabular-nums">
          {formatDkk(actualDkk)} kr
        </span>
        <span className="text-foreground-muted tabular-nums">
          af {formatDkk(plannedDkk)} kr
        </span>
      </div>
    </div>
  );
}
