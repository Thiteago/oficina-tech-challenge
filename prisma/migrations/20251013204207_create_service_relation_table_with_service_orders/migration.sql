/*
  Warnings:

  - You are about to drop the column `serviceOrderId` on the `Service` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."Service" DROP CONSTRAINT "Service_serviceOrderId_fkey";

-- AlterTable
ALTER TABLE "public"."Service" DROP COLUMN "serviceOrderId";

-- CreateTable
CREATE TABLE "public"."Service_ServiceOrder" (
    "serviceId" TEXT NOT NULL,
    "serviceOrderId" TEXT NOT NULL,

    CONSTRAINT "Service_ServiceOrder_pkey" PRIMARY KEY ("serviceId","serviceOrderId")
);

-- AddForeignKey
ALTER TABLE "public"."Service_ServiceOrder" ADD CONSTRAINT "Service_ServiceOrder_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "public"."Service"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Service_ServiceOrder" ADD CONSTRAINT "Service_ServiceOrder_serviceOrderId_fkey" FOREIGN KEY ("serviceOrderId") REFERENCES "public"."Service_Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
