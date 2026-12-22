-- Run from the project root in PowerShell with Docker Compose running.
-- Get-Content -Raw backend/examples/step-6-1.sql | docker compose exec -T postgres psql -X -v ON_ERROR_STOP=1 -U postgres -d discord_db
-- This lesson uses only temporary tables. Run all sections in the same session.
BEGIN;
SET LOCAL search_path = pg_temp;

-- 1. Stand in for the existing User model with just the fields we need.
CREATE TEMP TABLE users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE
);

-- 2. Prisma's table definitions with TEMP added for this exercise.
-- String @default(uuid()) has no SQL default here. Supply id in raw INSERTs.
CREATE TEMP TABLE servers (
    id TEXT NOT NULL,
    name TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    CONSTRAINT servers_pkey PRIMARY KEY (id)
);

CREATE TEMP TABLE server_members (
    "serverId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT server_members_pkey PRIMARY KEY ("serverId", "userId")
);

-- 3. Speed up "Which servers do I own?" and "Which servers did I join?"
-- The primary key already indexes memberships by server first.
CREATE INDEX "servers_ownerId_idx" ON servers ("ownerId");
CREATE INDEX "server_members_userId_idx" ON server_members ("userId");

-- 4. Enforce the three relationships.
ALTER TABLE servers ADD CONSTRAINT "servers_ownerId_fkey"
    FOREIGN KEY ("ownerId") REFERENCES users(id)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE server_members ADD CONSTRAINT "server_members_serverId_fkey"
    FOREIGN KEY ("serverId") REFERENCES servers(id)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE server_members ADD CONSTRAINT "server_members_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE;

-- 5. Use short text IDs to make the joins easy to trace.
INSERT INTO users (id, username) VALUES ('U1', 'Rahul'), ('U2', 'Aman');
INSERT INTO servers (id, name, "ownerId") VALUES
    ('S1', 'Valorant India', 'U1'),
    ('S2', 'Coding Club', 'U2');

-- No memberships yet. Choosing an owner does not insert a membership.
SELECT COUNT(*) AS memberships_before_insert FROM server_members;

-- Add both owners as members, then have Rahul join Aman's server too.
INSERT INTO server_members ("serverId", "userId") VALUES
    ('S1', 'U1'), ('S2', 'U2'), ('S2', 'U1')
RETURNING *;

-- 6. Compare Rahul's owned servers (one row) with his joined servers (two).
SELECT name FROM servers WHERE "ownerId" = 'U1';

SELECT u.username, s.name, s."ownerId" = u.id AS is_owner
FROM server_members AS m
JOIN users AS u ON u.id = m."userId"
JOIN servers AS s ON s.id = m."serverId"
WHERE m."userId" = 'U1'
ORDER BY s.id;

-- 7. The exception handlers let the lesson continue after expected errors.
-- Each RAISE EXCEPTION fails the test if PostgreSQL accepts an invalid change.
DO $$
BEGIN
    BEGIN
        INSERT INTO server_members ("serverId", "userId") VALUES ('S1', 'U1');
        RAISE EXCEPTION 'Duplicate membership was accepted';
    EXCEPTION WHEN unique_violation THEN
        RAISE NOTICE 'Duplicate membership blocked by the primary key';
    END;

    BEGIN
        INSERT INTO server_members ("serverId", "userId") VALUES ('S1', 'U9');
        RAISE EXCEPTION 'Missing user was accepted';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'Missing user blocked by the foreign key';
    END;

    BEGIN
        DELETE FROM users WHERE id = 'U1';
        RAISE EXCEPTION 'Server owner was deleted';
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'RESTRICT protected the server owner';
    END;
END $$;

-- 8. CASCADE removes S2's two memberships. Both users and S1 remain.
DELETE FROM servers WHERE id = 'S2';
SELECT * FROM server_members;
SELECT * FROM users ORDER BY id;

-- 9. Aman no longer owns a server. Deleting him removes his new membership.
INSERT INTO server_members ("serverId", "userId") VALUES ('S1', 'U2');
DELETE FROM users WHERE id = 'U2';
SELECT * FROM server_members;

-- Undo all demo operations, including creation of the temporary tables.
ROLLBACK;
