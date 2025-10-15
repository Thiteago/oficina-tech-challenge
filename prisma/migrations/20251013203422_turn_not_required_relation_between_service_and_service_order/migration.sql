-- DropForeignKey
ALTER TABLE "public"."Service" DROP CONSTRAINT "Service_serviceOrderId_fkey";

-- AlterTable
ALTER TABLE "public"."Service" ALTER COLUMN "serviceOrderId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Service" ADD CONSTRAINT "Service_serviceOrderId_fkey" FOREIGN KEY ("serviceOrderId") REFERENCES "public"."Service_Order"("id") ON DELETE SET NULL ON UPDATE CASCADE;
