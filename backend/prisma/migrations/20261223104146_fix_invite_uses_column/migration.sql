/*
  Warnings:

  - You are about to drop the column `users` on the `server_invites` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "server_invites" DROP COLUMN "users",
ADD COLUMN     "uses" INTEGER NOT NULL DEFAULT 0;
