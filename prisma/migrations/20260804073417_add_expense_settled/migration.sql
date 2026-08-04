-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Expense" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kind" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "amountLocal" REAL NOT NULL,
    "currencyCode" TEXT NOT NULL,
    "exchangeRateToDkk" REAL NOT NULL,
    "amountDkk" REAL NOT NULL,
    "paidBy" TEXT NOT NULL,
    "settled" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "regionId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Expense_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Expense_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Expense" ("amountDkk", "amountLocal", "categoryId", "createdAt", "currencyCode", "date", "description", "exchangeRateToDkk", "id", "kind", "notes", "paidBy", "regionId", "updatedAt") SELECT "amountDkk", "amountLocal", "categoryId", "createdAt", "currencyCode", "date", "description", "exchangeRateToDkk", "id", "kind", "notes", "paidBy", "regionId", "updatedAt" FROM "Expense";
DROP TABLE "Expense";
ALTER TABLE "new_Expense" RENAME TO "Expense";
CREATE INDEX "Expense_regionId_idx" ON "Expense"("regionId");
CREATE INDEX "Expense_categoryId_idx" ON "Expense"("categoryId");
CREATE INDEX "Expense_kind_idx" ON "Expense"("kind");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
