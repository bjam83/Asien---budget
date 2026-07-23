"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { TRAVELERS } from "@/lib/travelers";

type Region = { id: string; name: string; emoji: string };
type Category = { id: string; name: string };

export function ExpenseFilters({
  regions,
  categories,
}: {
  regions: Region[];
  categories: Category[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <select
        className="input w-auto py-2 text-sm"
        value={searchParams.get("regionId") ?? ""}
        onChange={(e) => updateParam("regionId", e.target.value)}
      >
        <option value="">Alle destinationer</option>
        {regions.map((r) => (
          <option key={r.id} value={r.id}>
            {r.emoji} {r.name}
          </option>
        ))}
      </select>

      <select
        className="input w-auto py-2 text-sm"
        value={searchParams.get("categoryId") ?? ""}
        onChange={(e) => updateParam("categoryId", e.target.value)}
      >
        <option value="">Alle kategorier</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        className="input w-auto py-2 text-sm"
        value={searchParams.get("paidBy") ?? ""}
        onChange={(e) => updateParam("paidBy", e.target.value)}
      >
        <option value="">Alle betalere</option>
        {TRAVELERS.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </div>
  );
}
