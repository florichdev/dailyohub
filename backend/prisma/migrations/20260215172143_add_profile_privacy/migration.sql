-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "displayName" TEXT,
    "email" TEXT,
    "passwordHash" TEXT,
    "avatar" TEXT,
    "hasCustomAvatar" BOOLEAN NOT NULL DEFAULT false,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "telegramId" TEXT,
    "telegramUsername" TEXT,
    "telegramFirstName" TEXT,
    "telegramLastName" TEXT,
    "telegramPhotoUrl" TEXT,
    "telegramAuthDate" DATETIME,
    "googleId" TEXT,
    "githubId" TEXT,
    "isProfilePublic" BOOLEAN NOT NULL DEFAULT true,
    "subscriptionStatus" TEXT NOT NULL DEFAULT 'FREE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "lastActiveAt" DATETIME
);
INSERT INTO "new_users" ("avatar", "createdAt", "displayName", "email", "githubId", "googleId", "hasCustomAvatar", "id", "lastActiveAt", "passwordHash", "role", "slug", "status", "subscriptionStatus", "telegramAuthDate", "telegramFirstName", "telegramId", "telegramLastName", "telegramPhotoUrl", "telegramUsername", "updatedAt", "username") SELECT "avatar", "createdAt", "displayName", "email", "githubId", "googleId", "hasCustomAvatar", "id", "lastActiveAt", "passwordHash", "role", "slug", "status", "subscriptionStatus", "telegramAuthDate", "telegramFirstName", "telegramId", "telegramLastName", "telegramPhotoUrl", "telegramUsername", "updatedAt", "username" FROM "users";
DROP TABLE "users";
ALTER TABLE "new_users" RENAME TO "users";
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");
CREATE UNIQUE INDEX "users_slug_key" ON "users"("slug");
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "users_telegramId_key" ON "users"("telegramId");
CREATE UNIQUE INDEX "users_googleId_key" ON "users"("googleId");
CREATE UNIQUE INDEX "users_githubId_key" ON "users"("githubId");
CREATE INDEX "users_email_idx" ON "users"("email");
CREATE INDEX "users_username_idx" ON "users"("username");
CREATE INDEX "users_slug_idx" ON "users"("slug");
CREATE INDEX "users_telegramId_idx" ON "users"("telegramId");
CREATE INDEX "users_googleId_idx" ON "users"("googleId");
CREATE INDEX "users_githubId_idx" ON "users"("githubId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
