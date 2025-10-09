-- AlterTable
ALTER TABLE "public"."Resource" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "public"."StockTransaction" ADD COLUMN     "deletedAt" TIMESTAMP(3);
