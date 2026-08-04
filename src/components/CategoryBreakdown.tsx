import { CategoryIcon } from "@/components/CategoryIcon";
import { budgetStatus, statusColorVar } from "@/lib/palette";
import { formatDkk } from "@/lib/format";

type Row = {
  category: { id: string; name: string; icon: string; order: number };
  plannedDkk: number;
  actualDkk: number;
};

export function CategoryBreakdown({ rows }: { rows: Row[] }) {
  const sorted = [...rows].sort(
    (a, b) => b.actualDkk + b.plannedDkk - (a.actualDkk + a.plannedDkk)
  );

  if (sorted.every((r) => r.plannedDkk === 0 && r.actualDkk === 0)) {
    return (
      <p className="py-6 text-center text-sm text-foreground-muted">
        Ingen udgifter registreret endnu.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {sorted.map(({ category, plannedDkk, actualDkk }) => {
        const status = budgetStatus(actualDkk, plannedDkk);
        const color = statusColorVar(status);
        const ratio = plannedDkk > 0 ? actualDkk / plannedDkk : actualDkk > 0 ? 1 : 0;
        const widthPct = Math.min(100, Math.max(0, ratio * 100));

        return (
          <div key={category.id}>
            <div className="mb-1.5 flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium">
                <CategoryIcon
                  name={category.icon}
                  className="h-4 w-4"
                />
                {category.name}
              </span>
              <span className="tabular-nums text-foreground-muted">
                {formatDkk(actualDkk)}
                {plannedDkk > 0 && (
                  <span> / {formatDkk(plannedDkk)} kr</span>
                )}
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: `color-mix(in oklab, ${color} 16%, transparent)` }}
            >
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${widthPct}%`, backgroundColor: color }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
