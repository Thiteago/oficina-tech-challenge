/*
  Warnings:

  - You are about to drop the column `proposalId` on the `Service_Order` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[serviceOrderId]` on the table `Proposal` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `serviceOrderId` to the `Proposal` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Service_Order" DROP CONSTRAINT "Service_Order_proposalId_fkey";

-- DropIndex
DROP INDEX "public"."Service_Order_proposalId_key";

-- AlterTable
ALTER TABLE "public"."Proposal" ADD COLUMN     "serviceOrderId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."Service_Order" DROP COLUMN "proposalId",
ALTER COLUMN "status" SET DEFAULT 'RECEIVED';

-- CreateIndex
CREATE UNIQUE INDEX "Proposal_serviceOrderId_key" ON "public"."Proposal"("serviceOrderId");

-- AddForeignKey
ALTER TABLE "public"."Proposal" ADD CONSTRAINT "Proposal_serviceOrderId_fkey" FOREIGN KEY ("serviceOrderId") REFERENCES "public"."Service_Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
