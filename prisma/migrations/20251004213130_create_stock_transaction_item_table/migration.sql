/*
  Warnings:

  - You are about to drop the column `deletedAt` on the `StockTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `quantity` on the `StockTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `resourceId` on the `StockTransaction` table. All the data in the column will be lost.
  - You are about to drop the column `type` on the `StockTransaction` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."StockTransaction" DROP CONSTRAINT "StockTransaction_resourceId_fkey";

-- AlterTable
ALTER TABLE "public"."StockTransaction" DROP COLUMN "deletedAt",
DROP COLUMN "quantity",
DROP COLUMN "resourceId",
DROP COLUMN "type";

-- CreateTable
CREATE TABLE "public"."StockTransactionItem" (
    "id" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "type" "public"."transactionType" NOT NULL DEFAULT 'IN',
    "transactionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "StockTransactionItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."StockTransactionItem" ADD CONSTRAINT "StockTransactionItem_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "public"."Resource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StockTransactionItem" ADD CONSTRAINT "StockTransactionItem_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "public"."StockTransaction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
