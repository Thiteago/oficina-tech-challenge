/*
  Warnings:

  - You are about to drop the column `serviceOrderId` on the `Proposal` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Proposal" DROP CONSTRAINT "Proposal_serviceOrderId_fkey";

-- DropIndex
DROP INDEX "public"."Proposal_serviceOrderId_key";

-- AlterTable
ALTER TABLE "public"."Proposal" DROP COLUMN "serviceOrderId";

-- AlterTable
ALTER TABLE "public"."Service_Order" ADD COLUMN     "proposalId" TEXT;

-- AddForeignKey
ALTER TABLE "public"."Service_Order" ADD CONSTRAINT "Service_Order_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "public"."Proposal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
