/*
  Warnings:

  - You are about to drop the column `status` on the `Service_Order` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."Service_Order" DROP COLUMN "status";

-- CreateTable
CREATE TABLE "public"."Service_Order_Status_History" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'RECEIVED',
    "serviceOrderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "Service_Order_Status_History_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."Service_Order_Status_History" ADD CONSTRAINT "Service_Order_Status_History_serviceOrderId_fkey" FOREIGN KEY ("serviceOrderId") REFERENCES "public"."Service_Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
