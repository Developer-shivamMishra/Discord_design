-- CreateTable
CREATE TABLE "server_roles" (
    "id" TEXT NOT NULL,
    "serverId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "permissions" TEXT[],
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "server_roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "server_member_roles" (
    "serverId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,

    CONSTRAINT "server_member_roles_pkey" PRIMARY KEY ("serverId","userId","roleId")
);

-- CreateTable
CREATE TABLE "server_bans" (
    "serverId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bannedById" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "server_bans_pkey" PRIMARY KEY ("serverId","userId")
);

-- CreateIndex
CREATE INDEX "server_roles_serverId_idx" ON "server_roles"("serverId");

-- CreateIndex
CREATE UNIQUE INDEX "server_roles_serverId_name_key" ON "server_roles"("serverId", "name");

-- CreateIndex
CREATE INDEX "server_member_roles_roleId_idx" ON "server_member_roles"("roleId");

-- CreateIndex
CREATE INDEX "server_bans_userId_idx" ON "server_bans"("userId");

-- AddForeignKey
ALTER TABLE "server_roles" ADD CONSTRAINT "server_roles_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "server_member_roles" ADD CONSTRAINT "server_member_roles_serverId_userId_fkey" FOREIGN KEY ("serverId", "userId") REFERENCES "server_members"("serverId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "server_member_roles" ADD CONSTRAINT "server_member_roles_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "server_roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "server_bans" ADD CONSTRAINT "server_bans_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "servers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "server_bans" ADD CONSTRAINT "server_bans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "server_bans" ADD CONSTRAINT "server_bans_bannedById_fkey" FOREIGN KEY ("bannedById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
