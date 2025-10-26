/*
  Warnings:

  - The `status` column on the `Proposal` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "public"."ProposalStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REFUSED');

-- AlterTable
ALTER TABLE "public"."Proposal" DROP COLUMN "status",
ADD COLUMN     "status" "public"."ProposalStatus" NOT NULL DEFAULT 'PENDING';
