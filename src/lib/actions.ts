"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { convertToDkk, getExchangeRateToDkk } from "@/lib/currency";
import { ExpenseKind } from "@/generated/prisma/enums";

async function resolveExpensePayload(formData: FormData) {
  const description = String(formData.get("description") ?? "").trim();
  const dateStr = String(formData.get("date") ?? "");
  const amountLocal = Number(formData.get("amountLocal"));
  const currencyCode = String(formData.get("currencyCode") ?? "");
  const regionId = String(formData.get("regionId") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const paidBy = String(formData.get("paidBy") ?? "");
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const kind = String(formData.get("kind") ?? "ACTUAL") as ExpenseKind;
  const settled = formData.get("settled") === "on";
  const manualRate = formData.get("manualRate");

  if (!description) throw new Error("Beskrivelse mangler");
  if (!dateStr) throw new Error("Dato mangler");
  if (!Number.isFinite(amountLocal) || amountLocal <= 0)
    throw new Error("Beløb skal være et positivt tal");
  if (!currencyCode) throw new Error("Valuta mangler");
  if (!regionId) throw new Error("Destination mangler");
  if (!categoryId) throw new Error("Kategori mangler");
  if (!paidBy) throw new Error("Betalt af mangler");

  let exchangeRateToDkk: number;
  if (manualRate && Number(manualRate) > 0) {
    exchangeRateToDkk = Number(manualRate);
  } else {
    exchangeRateToDkk = await getExchangeRateToDkk(currencyCode);
    if (!exchangeRateToDkk) {
      throw new Error(
        `Kunne ikke hente valutakurs for ${currencyCode}. Angiv en manuel kurs.`
      );
    }
  }

  const amountDkk = Math.round(amountLocal * exchangeRateToDkk * 100) / 100;

  return {
    kind,
    description,
    date: new Date(dateStr),
    amountLocal,
    currencyCode,
    exchangeRateToDkk,
    amountDkk,
    regionId,
    categoryId,
    paidBy,
    settled,
    notes,
  };
}

export async function createExpense(formData: FormData) {
  const payload = await resolveExpensePayload(formData);
  await db.expense.create({ data: payload });
  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/budget");
}

export async function updateExpense(id: string, formData: FormData) {
  const payload = await resolveExpensePayload(formData);
  await db.expense.update({ where: { id }, data: payload });
  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/budget");
}

export async function deleteExpense(id: string) {
  await db.expense.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/budget");
}

export async function setExpenseSettled(id: string, settled: boolean) {
  await db.expense.update({ where: { id }, data: { settled } });
  revalidatePath("/afregning");
  revalidatePath("/expenses");
  revalidatePath("/");
}

export async function settleAllUnsettled() {
  await db.expense.updateMany({
    where: { kind: "ACTUAL", settled: false },
    data: { settled: true },
  });
  revalidatePath("/afregning");
  revalidatePath("/expenses");
  revalidatePath("/");
}

export async function previewDkkAmount(amountLocal: number, currencyCode: string) {
  if (!Number.isFinite(amountLocal) || amountLocal <= 0 || !currencyCode) {
    return null;
  }
  const rate = await getExchangeRateToDkk(currencyCode);
  if (!rate) return null;
  return { rate, amountDkk: await convertToDkk(amountLocal, currencyCode) };
}

export async function upsertRegion(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const emoji = String(formData.get("emoji") ?? "🌏").trim() || "🌏";
  const currencyCode = String(formData.get("currencyCode") ?? "").trim();
  const startDate = new Date(String(formData.get("startDate")));
  const endDate = new Date(String(formData.get("endDate")));
  const order = Number(formData.get("order") ?? 0);

  if (!name || !currencyCode) throw new Error("Navn og valuta er påkrævet");

  const data = { name, emoji, currencyCode, startDate, endDate, order };

  if (id) {
    await db.region.update({ where: { id }, data });
  } else {
    await db.region.create({ data });
  }
  revalidatePath("/settings");
  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/budget");
}

export async function deleteRegion(id: string) {
  await db.region.delete({ where: { id } });
  revalidatePath("/settings");
}

export async function upsertCategory(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const icon = String(formData.get("icon") ?? "Wallet").trim() || "Wallet";
  const colorHex = String(formData.get("colorHex") ?? "#0ea5a3").trim();
  const order = Number(formData.get("order") ?? 0);

  if (!name) throw new Error("Navn er påkrævet");

  const data = { name, icon, colorHex, order };

  if (id) {
    await db.category.update({ where: { id }, data });
  } else {
    await db.category.create({ data });
  }
  revalidatePath("/settings");
  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/budget");
}

export async function deleteCategory(id: string) {
  await db.category.delete({ where: { id } });
  revalidatePath("/settings");
}
