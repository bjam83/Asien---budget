"use client";

import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatDkk, formatShortDate } from "@/lib/format";

type Point = { date: string; actualDkk: number; paceDkk: number };

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number; name: string; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-background-elevated px-3 py-2 text-xs shadow-lift ring-1 ring-border-soft">
      <p className="mb-1 font-medium text-foreground-muted">
        {formatShortDate(new Date(label ?? ""))}
      </p>
      {payload.map((entry) => (
        <p key={entry.name} className="flex items-center gap-1.5 tabular-nums">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          {entry.name}: {formatDkk(entry.value)} kr
        </p>
      ))}
    </div>
  );
}

export function SpendTimelineChart({ points }: { points: Point[] }) {
  if (points.length < 2) {
    return (
      <p className="py-10 text-center text-sm text-foreground-muted">
        Ikke nok data til at vise en tidslinje endnu.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-4 text-xs text-foreground-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 rounded-full bg-viz-cat-1" />
          Faktisk forbrug
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-0.5 w-3 rounded-full bg-viz-baseline" />
          Jævnt budgettempo
        </span>
      </div>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid
            vertical={false}
            stroke="var(--viz-gridline)"
            strokeDasharray="0"
          />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => formatShortDate(new Date(v))}
            tick={{ fontSize: 11, fill: "var(--viz-text-muted)" }}
            axisLine={{ stroke: "var(--viz-baseline)" }}
            tickLine={false}
            minTickGap={40}
          />
          <YAxis
            tickFormatter={(v) => `${Math.round(v / 1000)}k`}
            tick={{ fontSize: 11, fill: "var(--viz-text-muted)" }}
            axisLine={false}
            tickLine={false}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="actualDkk"
            name="Faktisk forbrug"
            stroke="var(--viz-cat-1)"
            strokeWidth={2}
            fill="var(--viz-cat-1)"
            fillOpacity={0.1}
            dot={false}
            activeDot={{ r: 4, stroke: "var(--background-elevated)", strokeWidth: 2 }}
          />
          <Line
            type="linear"
            dataKey="paceDkk"
            name="Planlagt (jævnt tempo)"
            stroke="var(--viz-baseline)"
            strokeWidth={2}
            strokeDasharray="4 4"
            dot={false}
            activeDot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
