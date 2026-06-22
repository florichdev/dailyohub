/*
  Warnings:

  - You are about to drop the column `githubId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `githubName` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `githubUsername` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `googleEmail` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `googleId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `googleName` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegramAuthDate` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegramFirstName` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegramId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegramLastName` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegramPhotoUrl` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegramUsername` on the `users` table. All the data in the column will be lost.
  - Made the column `email` on table `users` required. This step will fail if there are existing NULL values in that column.
  - Made the column `passwordHash` on table `users` required. This step will fail if there are existing NULL values in that column.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "displayName" TEXT,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "avatar" TEXT,
    "hasCustomAvatar" BOOLEAN NOT NULL DEFAULT false,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "emailVerificationCode" TEXT,
    "emailVerificationExpires" DATETIME,
    "passwordResetCode" TEXT,
    "passwordResetExpires" DATETIME,
    "isProfilePublic" BOOLEAN NOT NULL DEFAULT true,
    "subscriptionStatus" TEXT NOT NULL DEFAULT 'FREE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "lastActiveAt" DATETIME
);
INSERT INTO "new_users" ("avatar", "createdAt", "displayName", "email", "hasCustomAvatar", "id", "isProfilePublic", "lastActiveAt", "passwordHash", "role", "slug", "status", "subscriptionStatus", "updatedAt", "username") SELECT "avatar", "createdAt", "displayName", "email", "hasCustomAvatar", "id", "isProfilePublic", "lastActiveAt", "passwordHash", "role", "slug", "status", "subscriptionStatus", "updatedAt", "username" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "users_slug_key" ON "users"("slug");
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "users_username_idx" ON "users"("username");
CREATE INDEX "users_slug_idx" ON "users"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
