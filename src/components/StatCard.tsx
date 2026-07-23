import type { LucideIcon } from "lucide-react";
import clsx from "clsx";
import { formatDkk } from "@/lib/format";

export function StatCard({
  label,
  amountDkk,
  icon: Icon,
  tone = "neutral",
  sublabel,
}: {
  label: string;
  amountDkk: number;
  icon: LucideIcon;
  tone?: "neutral" | "good" | "warning" | "critical";
  sublabel?: string;
}) {
  const toneClasses: Record<string, string> = {
    neutral: "text-foreground",
    good: "text-viz-good",
    warning: "text-viz-warning",
    critical: "text-viz-critical",
  };

  return (
    <div className="rounded-2xl bg-background-elevated p-5 shadow-soft ring-1 ring-border-soft">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground-muted">
        <Icon className={clsx("h-4 w-4", toneClasses[tone])} />
        {label}
      </div>
      <div
        className={clsx(
          "mt-2 font-display text-3xl font-semibold tracking-tight",
          toneClasses[tone]
        )}
      >
        {formatDkk(amountDkk)} <span className="text-lg font-medium">kr</span>
      </div>
      {sublabel && (
        <p className="mt-1 text-xs text-foreground-muted">{sublabel}</p>
      )}
    </div>
  );
}
