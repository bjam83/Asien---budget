import { CategoryIcon } from "@/components/CategoryIcon";
import { categoryColorVar } from "@/lib/palette";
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
  const max = Math.max(1, ...sorted.map((r) => Math.max(r.plannedDkk, r.actualDkk)));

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
        const color = categoryColorVar(category.order);
        const actualPct = Math.min(100, (actualDkk / max) * 100);
        const plannedPct = Math.min(100, (plannedDkk / max) * 100);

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
            <div className="relative h-2 w-full rounded-full bg-black/5 dark:bg-white/10">
              <div
                className="h-full rounded-full"
                style={{ width: `${actualPct}%`, backgroundColor: color }}
              />
              {plannedDkk > 0 && (
                <div
                  className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded-full bg-foreground/60"
                  style={{ left: `${plannedPct}%` }}
                  title={`Budget: ${formatDkk(plannedDkk)} kr`}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
