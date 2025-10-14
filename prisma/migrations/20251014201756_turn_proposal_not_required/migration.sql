-- DropForeignKey
ALTER TABLE "public"."Service_Order" DROP CONSTRAINT "Service_Order_proposalId_fkey";

-- AlterTable
ALTER TABLE "public"."Service_Order" ALTER COLUMN "proposalId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Service_Order" ADD CONSTRAINT "Service_Order_proposalId_fkey" FOREIGN KEY ("proposalId") REFERENCES "public"."Proposal"("id") ON DELETE SET NULL ON UPDATE CASCADE;
