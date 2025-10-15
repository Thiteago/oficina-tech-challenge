/*
  Warnings:

  - You are about to drop the column `vehicleId` on the `Proposal` table. All the data in the column will be lost.
  - Added the required column `vehicleId` to the `Service_Order` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Proposal" DROP CONSTRAINT "Proposal_vehicleId_fkey";

-- AlterTable
ALTER TABLE "public"."Proposal" DROP COLUMN "vehicleId";

-- AlterTable
ALTER TABLE "public"."Service_Order" ADD COLUMN     "vehicleId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Service_Order" ADD CONSTRAINT "Service_Order_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "public"."Vehicle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
