/*
  Warnings:

  - You are about to drop the column `HighScore` on the `User` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Match" ALTER COLUMN "Scores" SET DEFAULT ARRAY[]::INTEGER[];

-- AlterTable
ALTER TABLE "User" DROP COLUMN "HighScore",
ALTER COLUMN "DateJoined" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "RememberMe" SET DEFAULT false;
