-- DropForeignKey
ALTER TABLE "public"."Service_Order" DROP CONSTRAINT "Service_Order_mechanicId_fkey";

-- AlterTable
ALTER TABLE "public"."Service_Order" ALTER COLUMN "mechanicId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Service_Order" ADD CONSTRAINT "Service_Order_mechanicId_fkey" FOREIGN KEY ("mechanicId") REFERENCES "public"."Mechanic"("id") ON DELETE SET NULL ON UPDATE CASCADE;
