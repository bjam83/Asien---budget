import { db } from "@/lib/db";
import { ExpenseKind } from "@/generated/prisma/enums";
import { TRAVELERS } from "@/lib/travelers";

export function getRegions() {
  return db.region.findMany({ orderBy: { order: "asc" } });
}

export function getCategories() {
  return db.category.findMany({ orderBy: { order: "asc" } });
}

export type ExpenseFilters = {
  kind?: ExpenseKind;
  regionId?: string;
  categoryId?: string;
  paidBy?: string;
};

export function getExpenses(filters: ExpenseFilters = {}) {
  return db.expense.findMany({
    where: {
      kind: filters.kind,
      regionId: filters.regionId || undefined,
      categoryId: filters.categoryId || undefined,
      paidBy: filters.paidBy || undefined,
    },
    include: { region: true, category: true },
    orderBy: { date: "desc" },
  });
}

export async function getSummary() {
  const [regions, categories, expenses] = await Promise.all([
    getRegions(),
    getCategories(),
    db.expense.findMany({ include: { region: true, category: true } }),
  ]);

  const planned = expenses.filter((e) => e.kind === "PLANNED");
  const actual = expenses.filter((e) => e.kind === "ACTUAL");

  const totalPlannedDkk = planned.reduce((sum, e) => sum + e.amountDkk, 0);
  const totalActualDkk = actual.reduce((sum, e) => sum + e.amountDkk, 0);

  const byRegion = regions.map((region) => {
    const regionPlanned = planned.filter((e) => e.regionId === region.id);
    const regionActual = actual.filter((e) => e.regionId === region.id);
    return {
      region,
      plannedDkk: regionPlanned.reduce((s, e) => s + e.amountDkk, 0),
      actualDkk: regionActual.reduce((s, e) => s + e.amountDkk, 0),
    };
  });

  const byCategory = categories.map((category) => {
    const categoryPlanned = planned.filter((e) => e.categoryId === category.id);
    const categoryActual = actual.filter((e) => e.categoryId === category.id);
    return {
      category,
      plannedDkk: categoryPlanned.reduce((s, e) => s + e.amountDkk, 0),
      actualDkk: categoryActual.reduce((s, e) => s + e.amountDkk, 0),
    };
  });

  return {
    totalPlannedDkk,
    totalActualDkk,
    remainingDkk: totalPlannedDkk - totalActualDkk,
    byRegion,
    byCategory,
    recentExpenses: actual
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 8),
  };
}

export async function getSpendTimeline() {
  const [regions, actualExpenses] = await Promise.all([
    getRegions(),
    db.expense.findMany({
      where: { kind: "ACTUAL" },
      orderBy: { date: "asc" },
    }),
  ]);

  if (regions.length === 0) return { points: [], tripStart: null, tripEnd: null };

  const tripStart = regions.reduce(
    (min, r) => (r.startDate < min ? r.startDate : min),
    regions[0].startDate
  );
  const tripEnd = regions.reduce(
    (max, r) => (r.endDate > max ? r.endDate : max),
    regions[0].endDate
  );

  const rangeStart =
    actualExpenses.length > 0 && actualExpenses[0].date < tripStart
      ? actualExpenses[0].date
      : tripStart;

  const totalPlannedDkk = (
    await db.expense.aggregate({
      where: { kind: "PLANNED" },
      _sum: { amountDkk: true },
    })
  )._sum.amountDkk ?? 0;

  const totalDays = Math.max(
    1,
    Math.round((tripEnd.getTime() - rangeStart.getTime()) / 86_400_000)
  );

  const points: { date: string; actualDkk: number; paceDkk: number }[] = [];
  let cumulativeActual = 0;
  let expenseIdx = 0;

  for (let d = 0; d <= totalDays; d++) {
    const day = new Date(rangeStart.getTime() + d * 86_400_000);
    while (
      expenseIdx < actualExpenses.length &&
      actualExpenses[expenseIdx].date <= day
    ) {
      cumulativeActual += actualExpenses[expenseIdx].amountDkk;
      expenseIdx++;
    }
    const paceFraction = Math.max(
      0,
      Math.min(1, (day.getTime() - tripStart.getTime()) / (tripEnd.getTime() - tripStart.getTime() || 1))
    );
    points.push({
      date: day.toISOString(),
      actualDkk: Math.round(cumulativeActual),
      paceDkk: Math.round(totalPlannedDkk * paceFraction),
    });
  }

  return { points, tripStart, tripEnd };
}

export async function getSettlement() {
  const actualExpenses = await db.expense.findMany({
    where: { kind: "ACTUAL" },
    include: { region: true, category: true },
    orderBy: { date: "desc" },
  });

  const unsettled = actualExpenses.filter((e) => !e.settled);
  const settled = actualExpenses.filter((e) => e.settled);

  const [travelerA, travelerB] = TRAVELERS;
  const paidByTraveler: Record<string, number> = { [travelerA]: 0, [travelerB]: 0 };
  for (const expense of unsettled) {
    paidByTraveler[expense.paidBy] =
      (paidByTraveler[expense.paidBy] ?? 0) + expense.amountDkk;
  }

  const diff = paidByTraveler[travelerA] - paidByTraveler[travelerB];
  const owedAmountDkk = Math.round((Math.abs(diff) / 2) * 100) / 100;
  const owedBy = diff === 0 ? null : diff > 0 ? travelerB : travelerA;
  const owedTo = diff === 0 ? null : diff > 0 ? travelerA : travelerB;

  return {
    unsettled,
    settled,
    paidByTraveler,
    owedAmountDkk,
    owedBy,
    owedTo,
    totalUnsettledDkk: unsettled.reduce((sum, e) => sum + e.amountDkk, 0),
  };
}
