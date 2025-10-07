/*
  Warnings:

  - Added the required column `mechanicId` to the `Service_Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Mechanic" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "public"."Service_Order" ADD COLUMN     "mechanicId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Service_Order" ADD CONSTRAINT "Service_Order_mechanicId_fkey" FOREIGN KEY ("mechanicId") REFERENCES "public"."Mechanic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
