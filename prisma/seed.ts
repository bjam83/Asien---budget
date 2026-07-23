import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const url = (process.env.DATABASE_URL ?? "file:./prisma/dev.db").replace(
  /^file:/,
  ""
);
const db = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });

async function main() {
  const regions = [
    {
      name: "Australien",
      emoji: "🦘",
      currencyCode: "AUD",
      startDate: new Date("2026-09-01"),
      endDate: new Date("2026-09-30"),
      order: 0,
    },
    {
      name: "Thailand",
      emoji: "🛕",
      currencyCode: "THB",
      startDate: new Date("2026-10-01"),
      endDate: new Date("2026-10-31"),
      order: 1,
    },
    {
      name: "Malaysia/Borneo",
      emoji: "🌴",
      currencyCode: "MYR",
      startDate: new Date("2026-11-01"),
      endDate: new Date("2026-11-30"),
      order: 2,
    },
  ];

  const categories = [
    { name: "Fly", icon: "Plane", colorHex: "#f4623a", order: 0 },
    { name: "Ophold", icon: "Hotel", colorHex: "#0f8c82", order: 1 },
    { name: "Mad & drikke", icon: "UtensilsCrossed", colorHex: "#e09a1f", order: 2 },
    { name: "Transport", icon: "Bus", colorHex: "#3b82c4", order: 3 },
    { name: "Aktiviteter & ture", icon: "Compass", colorHex: "#8b5cf6", order: 4 },
    { name: "Forsikring & visum", icon: "ShieldCheck", colorHex: "#0ea5a3", order: 5 },
    { name: "Shopping", icon: "ShoppingBag", colorHex: "#ec4899", order: 6 },
    { name: "Andet", icon: "MoreHorizontal", colorHex: "#7a6c5d", order: 7 },
  ];

  for (const region of regions) {
    const existing = await db.region.findFirst({ where: { name: region.name } });
    if (!existing) await db.region.create({ data: region });
  }

  for (const category of categories) {
    const existing = await db.category.findFirst({ where: { name: category.name } });
    if (!existing) await db.category.create({ data: category });
  }

  console.log("Seed færdig: regioner og kategorier oprettet.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
