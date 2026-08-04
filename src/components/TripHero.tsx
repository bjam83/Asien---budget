import { daysBetween, formatDate } from "@/lib/format";

export function TripHero({
  tripStart,
  tripEnd,
}: {
  tripStart: Date | null;
  tripEnd: Date | null;
}) {
  if (!tripStart || !tripEnd) return null;

  const now = new Date();
  const totalDays = Math.max(1, daysBetween(tripStart, tripEnd));
  const elapsed = daysBetween(tripStart, now);
  const progress = Math.min(100, Math.max(0, (elapsed / totalDays) * 100));

  let statusText: string;
  if (now < tripStart) {
    const daysUntil = daysBetween(now, tripStart);
    statusText = `Afgang om ${daysUntil} ${daysUntil === 1 ? "dag" : "dage"} ✈️`;
  } else if (now > tripEnd) {
    statusText = "Turen er slut — på gensyn næste gang!";
  } else {
    const daysLeft = daysBetween(now, tripEnd);
    statusText = `Dag ${elapsed + 1} af ${totalDays} · ${daysLeft} ${
      daysLeft === 1 ? "dag" : "dage"
    } tilbage`;
  }

  return (
    <div className="animate-fade-in-up overflow-hidden rounded-3xl bg-gradient-to-br from-sunset-500 via-sunset-600 to-lagoon-600 p-6 text-white shadow-lift sm:p-8">
      <p className="text-sm font-medium uppercase tracking-wide text-white/80">
        {formatDate(tripStart)} – {formatDate(tripEnd)}
      </p>
      <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        Asien 2027 🌏
      </h1>
      <p className="mt-2 text-white/90">{statusText}</p>

      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-white/25">
        <div
          className="h-full rounded-full bg-white transition-[width] duration-700"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
