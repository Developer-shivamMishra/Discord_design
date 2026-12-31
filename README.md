# Gaming Community Platform (Discord-Inspired)

A real-time gaming community and communication platform built to practice production-oriented backend engineering: layered architecture, REST APIs, relational data modeling with PostgreSQL + Prisma, real-time messaging with Socket.IO, caching/presence with Redis, background jobs with BullMQ, and Dockerized deployment.

---

## Tech Stack

- Runtime & Framework: Node.js (CommonJS), Express 5
- Database & ORM: PostgreSQL (Docker) + Prisma ORM
- Real-Time & Background Jobs: Socket.IO, Redis (Docker, ioredis), BullMQ
- Auth & Security: JWT (Access + Refresh tokens), Google OAuth 2.0, bcryptjs, cookie-parser, helmet, cors, express-rate-limit, zod, morgan
- Frontend (planned): React, React Router, Axios, React Hook Form, Socket.IO Client

---

## Project Roadmap & Progress

- [x] Step 1: Project Setup & Layered Folder Skeleton (chore/step-1-project-setup)
- [x] Step 2: Express Core Middlewares & Centralized Error Handling (feat/step-2-express-middlewares-errors)
- [x] Step 3: PostgreSQL 101, Docker Compose (Postgres + Redis), & Prisma ORM Setup (feat/step-3-postgres-docker-prisma)
- [x] Step 4: Auth & User Management — Register, Login, JWT Access/Refresh Rotation & Sessions (feat/step-4-auth-jwt-sessions)
- [x] Step 5: Email Verification, OTP Password Reset (Nodemailer) & Google OAuth 2.0 (feat/step-5-email-otp-google-oauth)
- [x] Step 6: Servers, Invites, Membership & Role-Based Access Control (feat/step-6-servers-invites-rbac)
  - [x] Step 6.1 — Server and membership database design
  - [x] Step 6.2 — Generate, inspect and apply the PostgreSQL migration
  - [x] Step 6.3 — Server CRUD, membership queries and owner-only updates and deletion
  - [x] Step 6.4 — Server invitations, preview, revocation and joining by invite code
  - [x] Step 6.5 — Server member listing and leave-server guardrails
  - [x] Step 6.6 — Custom roles, PostgreSQL TEXT[] RBAC middleware, kick, ban and unban
- [x] Step 7: Channels, Categories & Server Sidebar
  - [x] Step 7.1 — PostgreSQL tables and relationships for channels and categories
  - [x] Step 7.2 — Category creation, listing, renaming and deletion
  - [x] Step 7.3 — Text and voice channel CRUD with server-level permissions
  - [x] Step 7.4 — Server sidebar with grouped and uncategorized channels
- [x] Step 8 — Channel messaging and one-to-one conversations
  - [x] Step 8.1 — Message schema, foreign keys and indexes
  - [x] Step 8.2 — Send text channel messages
  - [x] Step 8.3 — Cursor-based history
  - [x] Step 8.4 — Edit your own messages
  - [x] Step 8.5 — Soft deletion and moderation
  - [x] Step 8.6 — Replies and previews
  - [x] Step 8.7 — Channel reactions and emoji counts
  - [x] Step 8.8 — Authenticated Socket.IO rooms, message events and channel typing indicators
  - [x] Step 8.9 — Direct conversations, history and live delivery
- [x] Step 9 — Online presence and Socket.IO acknowledgements
  - [x] Step 9.1 — Detect online and offline transitions
  - [x] Step 9.2 — Count active connections across tabs and devices
  - [x] Step 9.3 — Send presence updates to shared server and conversation members
  - [x] Step 9.4 — Acknowledge channel joins, leaves and errors
  - [x] Step 9.5 — Verify presence transitions and channel responses
- [ ] Messaging follow-up — Group conversations
- [ ] Step 10: Redis Caching, Socket.IO Redis Adapter & BullMQ Background Notification Workers
- [ ] Step 11: File/Image Uploads (Multer + ImageKit), Rate Limiting & PostgreSQL Indexing
- [ ] Step 12: React Frontend (Router, Axios Refresh Interceptors, Hook Form, Socket.IO Client)
- [ ] Step 13: Dockerization & Production Deployment

---

## Architecture (Layered Architecture)

Every HTTP request follows a strict separation of concerns so each layer has a single responsibility:

    Client Request
      -> Route Layer       (maps HTTP method + URL to controller)
      -> Middleware Layer  (auth, RBAC permissions, Zod validation, rate limits)
      -> Controller Layer  (parses req, calls service, sends HTTP res)
      -> Service Layer     (business rules, workflows, transactions)
      -> DAO Layer         (data access queries via Prisma)
      -> PostgreSQL        (relational tables, foreign keys, indexes)

Socket.IO handlers will also reuse the Service Layer so business rules are never duplicated across HTTP and WebSockets.

---

## Local Setup

    cd backend
    npm install
    cp .env.example .env
    npm run dev

Note: Never commit .env; .env.example documents the required environment variables.

---

## Learning & Progress Log

### [x] Step 1 — Project Setup & Layered Skeleton (chore/step-1-project-setup)

What was built:
- Initialized Git and created a CommonJS Node.js backend (backend/package.json).
- Created the layered backend/src/ folder skeleton (config, routes, middlewares, controllers, services, dao, models, sockets, queues, utils, validators, constants).
- Added .gitignore, .env.example, and local .env, plus starter src/app.js and src/server.js.

Startup & Layered Separation Flow:

    npm run dev (nodemon)
      -> src/server.js
           -> loads .env via dotenv (process.env)
           -> imports configured Express app from src/app.js
           -> creates HTTP server & binds PORT
                -> incoming requests flow through src/ layered folders:
                   routes/ -> middlewares/ -> controllers/ -> services/ -> dao/ -> PostgreSQL

Key Engineering Concepts Learned:
1. Layered Architecture: Keeping routes, middlewares, controllers, services, and database queries (DAO) in separate layers prevents messy "spaghetti routes," makes logic reusable across REST and Socket.IO, and makes testing/debugging much easier.
2. Environment Variable Trio (.env, .env.example, .gitignore): .env stores real secrets locally and stays ignored by Git; .env.example documents required keys without values; .gitignore prevents leaking node_modules/ and .env.
3. dependencies vs devDependencies: Runtime packages go in dependencies; dev-only tools like nodemon belong in devDependencies.
4. Splitting app.js and server.js: app.js configures Express without binding a port; server.js handles environment loading, server startup, and database/Socket.IO wiring.
5. How Git Tracks Folders: Git tracks file contents rather than empty directories, so empty src/ subfolders appear once files are added to each layer.

Step 1 Interview Questions & Answers:

1. Q: Why do we separate app.js and server.js instead of calling app.listen() inside app.js?
   A: Separating them decouples Express configuration (app.js) from network/process startup (server.js). That lets integration tests (e.g., Supertest) import app directly without opening a real port or colliding on ports, and keeps server.js focused on environment loading, database connections, graceful shutdown, and attaching Socket.IO to the HTTP server.

2. Q: What is the difference between dependencies and devDependencies in package.json, and why does nodemon belong in devDependencies?
   A: dependencies are packages required for the app to run in production (express, helmet, cors), whereas devDependencies are only used during local development or testing (nodemon, test runners). Putting nodemon in devDependencies keeps production builds/Docker images smaller and faster via npm ci --omit=dev, since production runs node src/server.js (or a process manager) rather than file-watching hot reload.

3. Q: Why do teams keep both .env (gitignored) and .env.example (committed), and what should you do if .env is accidentally pushed to GitHub?
   A: .env holds real, environment-specific secrets (DB credentials, JWT secrets, API keys) that must never enter version control, while .env.example documents the exact variable names needed so new developers can bootstrap the project immediately. If .env is ever pushed to GitHub, merely deleting it in a new commit is not enough because it remains in Git history — you must immediately rotate/revoke every exposed secret (and optionally scrub Git history with git filter-repo).

4. Q: In Layered Architecture (Route -> Middleware -> Controller -> Service -> DAO), why shouldn't a Controller query the database directly?
   A: Controllers belong to the HTTP transport layer (reading req, calling a service, returning HTTP status + JSON). Putting database queries or business rules inside controllers tightly couples your logic to HTTP — making it hard to unit-test business rules without mocking req/res, hard to reuse across Socket.IO events or BullMQ workers, and painful if you ever swap ORMs or database tables.

---

### [x] Step 2 — Express Core Middlewares & Centralized Error Handling (feat/step-2-express-middlewares-errors)

What was built:
- Created backend/src/utils/ApiError.js (ApiError extending Error with statusCode, errors, success: false, and Error.captureStackTrace).
- Created backend/src/middlewares/error.middleware.js with notFoundHandler and a 4-parameter centralized errorHandler.
- Wired core middlewares in backend/src/app.js (helmet, cors with credentials: true, morgan("dev"), express.json(), cookie-parser), added GET /api/health, and placed notFoundHandler + errorHandler last.
- Updated backend/src/server.js to load dotenv first and wrap app in http.createServer(app) listening on process.env.PORT.

Request & Error Pipeline Flow:

    Incoming HTTP Request
      -> helmet()         (adds security headers, hides X-Powered-By)
      -> cors()           (validates origin, allows credentials/cookies)
      -> morgan("dev")    (logs method, URL, status, latency)
      -> express.json()   (parses JSON body -> req.body)
      -> cookieParser()   (parses cookies -> req.cookies)
      -> Route Match?
           |-- YES (e.g. GET /api/health) -> 200 JSON response
           |-- NO  -> notFoundHandler -> next(new ApiError(404, "Not Found"))
                                             |
                                             v
                                      errorHandler(err, req, res, next)
                                             -> Standardized JSON error response
                                                (+ stack only in development)

Key Engineering Concepts Learned:
1. Helmet: Removes X-Powered-By and sets defensive HTTP response headers (X-Content-Type-Options: nosniff, X-Frame-Options, CSP, HSTS) to reduce browser-side attack surfaces.
2. Morgan: Logs each HTTP request (method, route, status, response time, size) in real time for debugging and latency visibility.
3. CORS (credentials: true): Controls which frontend origins may call the API and enables cross-origin HttpOnly auth cookies.
4. Middleware Order & 4-Parameter Error Handler: Express runs middlewares top-to-bottom and only recognizes error handlers with 4 parameters (err, req, res, next). Putting notFoundHandler after routes and errorHandler last standardizes all error responses as JSON.
5. Middleware Factory vs Middleware Reference: Factory helpers like helmet() are invoked to return a middleware function, whereas custom middlewares like errorHandler and notFoundHandler are passed by reference (app.use(errorHandler) without ()).
6. http.createServer(app): Wraps Express in a raw Node HTTP server so Socket.IO can attach to the same server and port later.

Step 2 Interview Questions & Answers:

1. Q: How does Express know a middleware is an error-handling middleware vs a normal middleware, and why must it be registered last?
   A: Express inspects the function's parameter count (fn.length). Normal middlewares take 3 arguments (req, res, next), whereas an error-handling middleware must declare 4 arguments (err, req, res, next) — even if next isn't called inside it. Because Express executes middleware sequentially in registration order, errorHandler must be registered last (after all routes and notFoundHandler) so any error thrown or passed to next(err) anywhere above skips normal handlers and lands in one central place.

2. Q: Why did app.use(errorHandler()) crash at startup while app.use(helmet()) worked?
   A: helmet() is a middleware factory — calling it at startup returns the (req, res, next) middleware function. In contrast, our errorHandler already is the (err, req, res, next) middleware function itself. Calling errorHandler() executed it immediately during app initialization with err = undefined, crashing on err.statusCode. Passing it by reference (app.use(errorHandler)) lets Express invoke it only when an error actually occurs.

3. Q: What security issues does helmet() mitigate (name 2-3 headers), and what does it not protect against?
   A: helmet() hardens browser-side HTTP headers by: (1) removing X-Powered-By so attackers don't easily fingerprint Express, (2) setting X-Frame-Options / CSP frame-ancestors to mitigate clickjacking, and (3) setting X-Content-Type-Options: nosniff (plus Content-Security-Policy and HSTS) to prevent MIME-sniffing and reduce XSS impact. However, Helmet does not protect against broken authentication/authorization, SQL/NoSQL injection, missing input validation, or DDoS/brute-force attacks — those require JWT/RBAC, parameterized queries/ORMs, Zod validation, and rate limiting.

4. Q: Why do we pass credentials: true in cors(...), and why did we wrap app with http.createServer(app) instead of calling app.listen() directly?
   A: With credentials: true (paired with an explicit origin, never wildcard), browsers are allowed to attach HttpOnly cookies (like our upcoming refresh token cookie) on cross-origin requests from the React frontend. Wrapping app in http.createServer(app) gives us direct access to Node's underlying http.Server instance so we can attach Socket.IO to the exact same HTTP server and port in later phases without refactoring.

---

### [x] Step 3 — PostgreSQL 101, Docker Compose (Postgres + Redis) & Prisma ORM (feat/step-3-postgres-docker-prisma)

What was built:
- Created docker-compose.yml in the repo root running PostgreSQL 16 (port 5432) and Redis 7 (host port 6380 mapped to container port 6379) with persistent Docker volumes and healthchecks.
- Installed Prisma v6 (prisma and @prisma/client) and configured backend/prisma/schema.prisma with our first User table (UUID primary key, unique username/email/googleId, nullable passwordHash for Google OAuth, mapped to PostgreSQL table users).
- Ran our first database migration (20261217123840_init_user/migration.sql) and verified real SQL table creation inside PostgreSQL via psql.
- Created a shared PrismaClient singleton and connectDB() in backend/src/config/db.js.
- Updated backend/src/server.js for fail-fast startup (connectDB() before httpServer.listen) and updated GET /api/health in backend/src/app.js to ping PostgreSQL with prisma.$queryRaw SELECT 1.

Database & Startup Flow:

    docker compose up -d
      -> PostgreSQL 16 container (localhost:5432 -> 5432, volume postgres_data)
      -> Redis 7 container       (localhost:6380 -> 6379, volume redis_data)

    npm run dev (src/server.js)
      -> dotenv loads DATABASE_URL & REDIS_URL from .env
      -> connectDB() calls prisma.$connect() (fail-fast: exits process if DB unreachable)
      -> httpServer.listen(PORT)
           -> GET /api/health -> prisma.$queryRaw SELECT 1 -> PostgreSQL -> 200 OK

PostgreSQL 101 & Engineering Concepts Learned:
1. Relational Hierarchy: Database -> Table -> Row -> Column with strict data types (TEXT, BOOLEAN, TIMESTAMP) enforced by the database engine.
2. Primary Keys (UUID vs Auto-Increment): @id @default(uuid()) creates non-guessable unique row IDs instead of sequential 1, 2, 3 IDs.
3. Database Constraints: UNIQUE indexes block duplicate emails/usernames even under concurrent requests; NOT NULL and nullable columns (String? for OAuth users without a password) enforce data integrity; ON DELETE CASCADE cleans up dependent child rows automatically.
4. Migrations as Git for Your Database: Every schema change generates a timestamped migration.sql file containing the exact DDL SQL (CREATE TABLE, PRIMARY KEY, CREATE UNIQUE INDEX) applied to PostgreSQL.
5. PrismaClient Singleton & Connection Pooling: Instantiating PrismaClient once in config/db.js shares one connection pool across the entire app instead of exhausting PostgreSQL's connection limit.
6. Fail-Fast Startup & $-Prefixed Methods: Calling await prisma.$connect() before httpServer.listen catches broken DB credentials or stopped containers at boot instead of failing on the first user request; $ prefixes separate Prisma's built-in methods from model names.
7. prisma migrate dev vs prisma generate vs prisma migrate deploy: migrate dev creates and applies local SQL migrations; generate updates the local JS client in node_modules; migrate deploy safely applies existing migrations in production without prompting to reset data.
8. Docker Volumes & Port Mapping: Named volumes mapped to /var/lib/postgresql/data persist database data across container restarts, and HOST:CONTAINER port mapping (6380:6379) avoids host port collisions with other local projects.

Reading migration.sql Line by Line (Your First Real PostgreSQL SQL):
1. CREATE TABLE "users": DDL (Data Definition Language) command that defines table structure, whereas DML (SELECT, INSERT, UPDATE, DELETE) reads or modifies rows.
2. TEXT vs VARCHAR: In PostgreSQL, TEXT and VARCHAR use identical internal storage and performance — TEXT stores any string length without arbitrary limits.
3. NOT NULL vs Nullable: NOT NULL rejects any INSERT missing that field; omitting NOT NULL allows NULL (meaning unknown/no value — not empty string or 0, so SQL checks IS NULL instead of = NULL).
4. DEFAULT & TIMESTAMP(3): PostgreSQL automatically populates defaults (like false or CURRENT_TIMESTAMP with millisecond precision) even when rows are inserted directly via psql.
5. CONSTRAINT "users_pkey" PRIMARY KEY ("id"): Guarantees id is unique and never NULL, and automatically creates a B-Tree index for instant lookups.
6. CREATE UNIQUE INDEX "users_email_key" ON "users"("email"): Replaces slow O(n) Sequential Scans with O(log n) B-Tree Index Scans while physically blocking duplicate values at the database level.

Step 3 Interview Questions, Answers & Cross-Questions:

1. Q: Why choose PostgreSQL (Relational / SQL) over MongoDB (NoSQL) for a Discord-like platform?
   A: Discord data is deeply relational: users belong to many servers, servers have roles, permissions, and channels, and channels hold messages. PostgreSQL enforces referential integrity with Foreign Keys (preventing orphan channels or invalid member references), supports fast JOINs across tables, enforces strict schemas at the DB level, and provides full ACID transactions out of the box.
   Cross-Question: When would MongoDB be a better fit than PostgreSQL?
   A: When data is genuinely document-shaped with rapidly changing or unpredictable fields per record (such as a CMS, product catalogs with varying attributes, or high-volume event logs) where you mostly fetch whole self-contained documents without cross-table joins.

2. Q: What is an Index in PostgreSQL, how does it speed up queries, and why shouldn't you index every column?
   A: An index (default: B-Tree) is a separate sorted data structure pointing to table rows. It turns a full-table Sequential Scan O(n) into a fast tree lookup Index Scan O(log n).
   Cross-Question: What is the downside of adding too many indexes on a write-heavy table like messages?
   A: Every INSERT, UPDATE, or DELETE must update both the table and every index on that table, slowing down writes and consuming extra RAM and disk. On write-heavy tables, you only index columns you frequently filter or sort by (such as channel_id and created_at).

3. Q: What is the difference between a Primary Key, a Unique Constraint, and a Foreign Key?
   A: A Primary Key uniquely identifies each row (only one per table, never allows NULL). A Unique Constraint prevents duplicate values in a column or column pair (many allowed per table, allows NULL). A Foreign Key is a column in a child table referencing a Primary/Unique Key in a parent table so child rows cannot point to nonexistent parents.
   Cross-Question: Why didn't our UNIQUE index on googleId crash when multiple email/password users all have googleId = NULL?
   A: In standard SQL (and PostgreSQL by default), NULL means unknown, and two NULL values are never considered equal — so a UNIQUE index allows multiple NULL rows while blocking duplicate non-null Google IDs.

4. Q: What are ACID transactions in PostgreSQL? Give a real example from this Discord project.
   A: Atomicity (all queries succeed or all roll back), Consistency (every transaction leaves DB constraints valid), Isolation (concurrent transactions do not corrupt each other's intermediate state), and Durability (committed data survives crashes). In Discord, creating a server inserts the Server, default roles, the owner ServerMember row, and a #general channel — wrapping all four in one transaction guarantees no half-created server is left behind if a step fails.
   Cross-Question: How does PostgreSQL guarantee Durability if power fails 1 millisecond after COMMIT?
   A: Through WAL (Write-Ahead Logging): before reporting COMMIT as complete, PostgreSQL sequentially appends the change to the WAL on disk. On restart after a crash, PostgreSQL replays the WAL to recover every committed transaction.

5. Q: What is the difference between DELETE, TRUNCATE, and DROP in PostgreSQL?
   A: DELETE removes specific rows matching an optional WHERE clause (logs each row, fires triggers, slower on huge tables). TRUNCATE instantly wipes all rows while keeping the empty table definition intact. DROP removes both the data and the table structure completely from the database.

6. Q: What is the difference between npx prisma migrate dev, npx prisma generate, and npx prisma migrate deploy?
   A: migrate dev creates a new .sql migration file, applies it to the local database, and regenerates the client; generate only rebuilds the JS client in node_modules without touching PostgreSQL; migrate deploy applies already-committed SQL migrations in CI/production.
   Cross-Question: Why should you NEVER run prisma migrate dev in production?
   A: migrate dev checks for schema drift against a shadow database and can prompt to reset or drop the database, destroying live user data. Production deployments must always use migrate deploy.

7. Q: Why do we create a single PrismaClient instance in config/db.js instead of instantiating new PrismaClient() in every route or DAO?
   A: Each PrismaClient manages its own TCP connection pool to PostgreSQL. Creating new instances across files or requests quickly exhausts PostgreSQL's connection limit and triggers "too many clients already" errors; a singleton shares one pool across the Node process.
   Cross-Question: What happens if your Node app scales horizontally to 20 server instances and each opens a pool of 10 connections?
   A: Those 200 combined connections exceed PostgreSQL's default max_connections (typically 100). Production architectures place an external connection pooler such as PgBouncer (or RDS Proxy) in front of PostgreSQL to multiplex many app connections onto fewer database connections.

---

### [x] Step 4 (Part 1) — PostgreSQL Foreign Keys, Zod Validation, bcrypt & Register Flow (feat/step-4-auth-jwt-sessions)

What was built:
- Added the Session model and One-to-Many Foreign Key relation in backend/prisma/schema.prisma (User 1 -> Many Sessions, ON DELETE CASCADE, non-unique B-Tree index on userId, unique index on refreshTokenHash) and ran migration 20261217190019_add_sessions/migration.sql.
- Added Zod v4 input validation schemas (backend/src/validators/auth.validator.js) and a reusable validation middleware factory (backend/src/middlewares/validate.middleware.js).
- Added timing-attack-safe password hashing/comparison (backend/src/utils/password.js) and dual-token JWT + SHA-256 + HttpOnly cookie helpers (backend/src/utils/token.js).
- Added DAO layer files (backend/src/dao/user.dao.js with safe profileFields projection and backend/src/dao/session.dao.js).
- Built and verified end-to-end POST /api/auth/register across all layers (auth.routes.js -> validate -> auth.controllers.js -> auth.service.js -> user.dao + session.dao -> PostgreSQL).

Register Request Flow:

    POST /api/auth/register
      -> auth.routes.js
      -> validate(registerSchema)   (Zod v4: validates types/formats, trims/lowercases email, strips extra fields)
      -> auth.controllers.js        (reads req.body, user-agent, IP)
      -> auth.service.js            (checks duplicate email/username -> 409, hashes password with bcrypt cost 12,
                                     generates sessionId, Access JWT, Refresh JWT, SHA-256 refreshTokenHash)
      -> user.dao.js + session.dao.js -> Prisma -> PostgreSQL ("users" + linked "sessions" row)
      -> auth.controllers.js        (sets HttpOnly refreshToken cookie, returns JSON with user + accessToken)

Key Engineering & PostgreSQL Concepts Learned:
1. Prisma Schema vs Real PostgreSQL SQL: schema.prisma is Prisma's DSL that compiles into real PostgreSQL DDL SQL; single @ sets column rules (@id, @unique, @relation) while double @@ sets table rules (@@index, @@map).
2. One-to-Many Foreign Keys (users -> sessions): Child rows in sessions store a userId column referencing users(id) via ALTER TABLE ... ADD CONSTRAINT ... FOREIGN KEY ... ON DELETE CASCADE; the parent users table never stores an array of session IDs.
3. Non-Unique vs Unique B-Tree Indexes: refreshTokenHash gets a UNIQUE index (blocks duplicates + fast lookup), while userId gets a regular non-unique CREATE INDEX because one user can have multiple active device sessions.
4. Why Backend Zod Validation Is Mandatory: Client-side React validation can be bypassed via Postman/curl, and PostgreSQL only checks column data types (not email format or password rules). Zod validates early, normalizes email case, and strips unexpected fields.
5. Dual-Token Auth Architecture: Short-lived Access JWT (15m) stays fast and stateless for API calls, while long-lived Refresh JWT (7d) lives in an HttpOnly cookie with its SHA-256 hash stored in PostgreSQL sessions for revocation and rotation.

Step 4 (Part 1) Interview Questions, Answers & Cross-Questions:

1. Q: In PostgreSQL, how is a One-to-Many relationship modeled (such as User -> Sessions), and why did we add a non-unique CREATE INDEX on userId?
   A: PostgreSQL models One-to-Many by placing a Foreign Key column (userId) on the child "many" table (sessions) pointing to the parent table's Primary Key (users.id); the parent table does not store an array of child IDs. Because PostgreSQL automatically indexes Primary Keys and UNIQUE constraints but does not auto-index Foreign Keys, adding a non-unique CREATE INDEX on userId makes queries like "fetch or revoke all sessions for user X" use an O(log n) Index Scan instead of scanning the entire sessions table, while still allowing one user to hold multiple device sessions.
   Cross-Question: What is the difference between ON DELETE CASCADE, ON DELETE SET NULL, and ON DELETE RESTRICT on a Foreign Key?
   A: ON DELETE CASCADE automatically deletes child rows when the parent row is deleted (ideal for sessions owned by a deleted user). ON DELETE SET NULL keeps the child row and sets its foreign key to NULL (useful for preserving chat messages as "Deleted User"). ON DELETE RESTRICT blocks deleting the parent row if any child rows still reference it.

2. Q: Why do production backends use BOTH a short-lived Access Token and a long-lived Refresh Token stored in PostgreSQL instead of one long-lived JWT?
   A: A single long-lived JWT cannot be revoked early without checking the database on every request, meaning a stolen token stays valid for days, whereas a single short-lived JWT forces users to log in repeatedly. Combining a short-lived stateless Access JWT (15m) with a long-lived Refresh JWT (7d) backed by a PostgreSQL sessions table gives fast API verification plus immediate server-side session revocation on logout or suspicious activity.
   Cross-Question: Why did we hash the user's password with bcrypt (cost 12) but hash the Refresh Token with SHA-256?
   A: Passwords are short and human-guessable, so they need a deliberately slow, salted hash like bcrypt to defeat brute-force cracking. Refresh JWTs are already high-entropy cryptographic strings that cannot be brute-forced, so fast deterministic SHA-256 lets PostgreSQL look up the exact token hash directly via the UNIQUE index on sessions.refreshTokenHash.

3. Q: Why do we validate request bodies with Zod on the backend if the React frontend already validates forms and PostgreSQL enforces column types?
   A: Attackers can bypass frontend JavaScript completely using Postman or curl, and PostgreSQL only checks column storage types (for instance, PostgreSQL accepts "not-an-email" or a 1-character password as valid TEXT). Zod rejects malformed input at the Express middleware layer before touching the service or database, normalizes fields like trimming and lowercasing emails, and returns structured field-level 400 errors.
   Cross-Question: What is a Mass Assignment vulnerability, and how does req.body = result.data in our Zod middleware prevent it?
   A: Mass Assignment happens when an endpoint passes raw req.body directly into a database insert/update, letting an attacker inject extra fields like isEmailVerified: true or role: "ADMIN". By default, z.object(...) strips any keys not explicitly declared in the schema, so reassigning req.body = result.data ensures only whitelisted fields reach the controller and database.

4. Q: Explain the httpOnly, secure, sameSite, and path flags on our Refresh Token cookie — which specific web attacks do they mitigate?
   A: httpOnly: true blocks browser JavaScript (document.cookie) from reading the cookie, protecting it from XSS token theft. secure: true restricts cookie transmission to HTTPS in production so network sniffers cannot intercept it over plain HTTP. sameSite: "lax" (or "strict") prevents third-party sites from silently triggering authenticated cross-site requests, mitigating CSRF attacks. path: "/api/auth" ensures the browser only attaches the refresh cookie to auth endpoints rather than every API request.
   Cross-Question: Why should you never put sensitive data like passwordHash inside a JWT payload even though JWTs are signed?
   A: Standard JWTs are signed, not encrypted — the header and payload are merely Base64URL-encoded and anyone holding the token can decode and read every field in plain text. Signing only guarantees tamper detection, not confidentiality.

---

### [x] Step 4 (Part 2 — Completed) — Login, Protected Route (/api/user/me), Refresh Token Rotation & Logout (feat/step-4-auth-jwt-sessions)

What was built:
- Completed POST /api/auth/login with timing-attack-safe password verification (dummyhash fallback), generic 401 responses, passwordHash stripping via object rest destructuring, and multi-device session creation in PostgreSQL.
- Built stateless JWT auth middleware (backend/src/middlewares/auth.middleware.js) verifying Authorization: Bearer tokens and distinguishing TokenExpiredError from invalid tokens.
- Built protected GET /api/user/me (backend/src/routes/user.route.js, getMeController, getMyProfile) fetching fresh profile fields from PostgreSQL using req.user.id.
- Built POST /api/auth/refresh with Refresh Token Rotation, atomic compare-and-swap updateMany in PostgreSQL (revokedRefreshToken), and automatic stolen-token reuse detection (revokedAllSession).
- Built idempotent POST /api/auth/logout revoking the current device session in PostgreSQL and clearing the HttpOnly cookie with matching path/flags.

Auth Flows (Login, Protected Route, Refresh Rotation & Logout):

    POST /api/auth/login
      -> validate(loginSchema) -> loginController -> auth.service.login
      -> findUserByEmail(email) (selects profileFields + passwordHash)
      -> comparePassword(password, user ? user.passwordHash : null) (always runs bcrypt)
      -> invalid? throw 401 "Invalid email or password"
      -> strip passwordHash -> create new Session row (1 row per device)
      -> set HttpOnly refreshToken cookie + return 200 JSON { user, accessToken }

    GET /api/user/me
      -> authMiddleware reads Authorization: Bearer <accessToken>
      -> verifyAccessToken() in memory (zero DB query!) -> attaches req.user = { id, username }
      -> getMeController -> getMyProfile(req.user.id) -> PostgreSQL SELECT profileFields -> 200 JSON

    POST /api/auth/refresh
      -> reads req.cookies.refreshToken (no body, no Bearer header)
      -> verifyRefreshToken() -> findSessionById(sid) (JOINs safe user via FK)
      -> checks session exists, belongs to userId, not revoked, not expired
      -> compares SHA-256 hash: mismatch -> revokedAllSession(userId) + 401 reuse detected
      -> generates new Access JWT + new Refresh JWT (same sessionId)
      -> atomic SQL UPDATE WHERE id = sid AND refreshTokenHash = oldHash AND revokedAt IS NULL
      -> count === 0 (concurrent replay/race condition) -> revokedAllSession(userId) + 401
      -> sets rotated HttpOnly refreshToken cookie + returns 200 JSON { user, accessToken }

    POST /api/auth/logout
      -> reads req.cookies.refreshToken -> revokedSession(sid, sub) (sets revokedAt = NOW())
      -> res.clearCookie(refreshToken, matching path/httpOnly/sameSite/secure) -> 200 JSON

Step 4 (Part 2) Interview Questions, Answers & Cross-Questions:

1. Q: What is Refresh Token Rotation, and how does Reuse Detection protect users if a Refresh Token is stolen?
   A: With rotation, every call to POST /api/auth/refresh replaces the old refresh token with a brand-new refresh token and updates the stored hash in PostgreSQL. If an attacker steals an older token and tries to replay it after the real user already refreshed, the incoming hash no longer matches the database hash — signaling token theft, so the backend immediately revokes all sessions for that user and forces a fresh login.
   Cross-Question: How do you prevent a race condition if the attacker and the real user both send the same valid refresh token at the exact same millisecond?
   A: Perform an atomic compare-and-swap SQL UPDATE using WHERE id = $1 AND refreshTokenHash = $oldHash AND revokedAt IS NULL (Prisma updateMany). PostgreSQL row-level locking guarantees only one request matches and gets count === 1; the second request gets count === 0, triggering reuse detection and revoking all sessions.

2. Q: Why do we use a dummy bcrypt hash comparison when a user logs in with an email that does not exist, and why return the same 401 message for both wrong email and wrong password?
   A: Returning the identical generic message ("Invalid email or password") prevents User Enumeration attacks where attackers probe which emails are registered. Running bcrypt.compare against a precomputed dummy hash when user is null equalizes response time (~200ms in both cases), preventing Timing Attacks where attackers distinguish real emails from nonexistent ones by measuring latency.
   Cross-Question: Why do we also need this null-safe path when supporting Google OAuth users?
   A: Users who signed up exclusively through Google OAuth have passwordHash = NULL in PostgreSQL. Passing null falls through to the dummy hash comparison and safely returns false without crashing or revealing whether the account exists.

3. Q: Why does authMiddleware verify the Access JWT purely in memory instead of querying PostgreSQL on every request?
   A: Stateless JWT signature verification avoids an extra database round-trip on every single API request (messages, channels, reactions), keeping latency low and reducing load on PostgreSQL. Because the Access Token expires quickly (15 minutes), exposure from a revoked or deleted account is tightly bounded while sensitive operations or refreshes still verify against PostgreSQL.
   Cross-Question: What is the difference between HTTP 401 Unauthorized and HTTP 403 Forbidden?
   A: 401 means the client is not authenticated (missing, invalid, or expired token — "who are you?"). 403 means the client IS authenticated, but lacks permission to perform the action (for example, a normal server member trying to delete a server — "I know who you are, but you are not allowed").

4. Q: Why does POST /api/auth/logout need to pass matching cookie options (especially path: "/api/auth") to res.clearCookie(), and why should logout be idempotent?
   A: Browsers identify cookies by the combination of name, domain, and path. Calling res.clearCookie("refreshToken") without the matching path ("/api/auth") fails silently because the browser treats "/" as a different cookie and keeps the old token. Making logout idempotent (succeeding and clearing the cookie even if the token is already expired or missing) guarantees users are never trapped in a broken logged-in state.
   Cross-Question: What happens to the user's still-valid 15-minute Access Token immediately after they click Logout?
   A: Because Access Tokens are stateless, it remains technically valid until its 15-minute expiry unless a token blocklist (e.g., in Redis) is checked. In practice, the frontend discards the Access Token from memory immediately on logout, and the revoked PostgreSQL session blocks any future /api/auth/refresh call.

---

### [x] Step 5 (Part 1) — Email Verification, OTP Password Reset & PostgreSQL Transactions (feat/step-5-email-otp-google-oauth)

What was built:
- Installed nodemailer and google-auth-library, and added SMTP / OTP_SECRET / GOOGLE_CLIENT_ID env keys to .env.example.
- Added PostgreSQL TokenType ENUM (EMAIL_VERIFY, PASSWORD_RESET) and VerificationToken model in backend/prisma/schema.prisma with a composite B-Tree index on (userId, type) and ON DELETE CASCADE foreign key to users.
- Ran migration 20261221173542_add_verification_tokens/migration.sql.
- Built Nodemailer SMTP config (backend/src/config/mailer.js), secure OTP/token generator with HMAC-SHA256 + timingSafeEqual (backend/src/utils/otp.js), and verification token DAO (backend/src/dao/varificationToken.dao.js).
- Implemented and tested POST /api/auth/send-verification, POST /api/auth/verify-email, POST /api/auth/forgot-pass, and POST /api/auth/reset-pass using PostgreSQL ACID transactions (prisma.$transaction).

Email Verification & OTP Password Reset Flows:

    POST /api/auth/send-verification (protected by authMiddleware)
      -> invalidates old unused EMAIL_VERIFY tokens for userId
      -> generates random 64-char rawToken -> stores HMAC-SHA256 hash (24h TTL)
      -> Nodemailer emails rawToken via SMTP (Ethereal in local dev)

    POST /api/auth/verify-email
      -> Zod checks token -> hashes incoming token -> looks up unused, unexpired EMAIL_VERIFY row
      -> prisma.$transaction (all-or-nothing BEGIN ... COMMIT):
           1. marks token usedAt = NOW() (single-use)
           2. updates users.isEmailVerified = true

    POST /api/auth/forgot-pass
      -> Zod normalizes email -> looks up user
      -> user missing? returns silent 200 (stops User Enumeration)
      -> invalidates old unused PASSWORD_RESET OTPs -> generates 6-digit OTP via crypto.randomInt
      -> stores HMAC-SHA256 hash (10m TTL, attempts = 0) -> Nodemailer emails OTP

    POST /api/auth/reset-pass
      -> Zod validates email, 6-digit otp, newPassword
      -> loads latest active PASSWORD_RESET row (hits composite index userId, type)
      -> attempts >= 5? invalidates OTP & throws 429 Too Many Requests
      -> wrong OTP? atomic SQL attempts = attempts + 1 & throws 400
      -> right OTP? prisma.$transaction (all-or-nothing BEGIN ... COMMIT):
           1. marks OTP usedAt = NOW()
           2. updates users.passwordHash with new bcrypt hash
           3. sets revokedAt = NOW() on ALL active sessions (forces stolen devices out)

Key PostgreSQL & Security Concepts Learned:
1. PostgreSQL ENUM Type: CREATE TYPE "TokenType" AS ENUM ('EMAIL_VERIFY', 'PASSWORD_RESET') restricts column values inside PostgreSQL itself so typos or invalid types are rejected at the database layer.
2. Composite B-Tree Index & Leftmost Prefix Rule: CREATE INDEX on (userId, type) sorts first by userId and then by type, accelerating WHERE userId = X AND type = Y as well as WHERE userId = X, while skipping userId (WHERE type = Y alone) cannot use the index effectively.
3. Table Normalization: Keeping one-time tokens in a dedicated verification_tokens table avoids polluting every row in the users table with nullable OTP/expiry/attempt columns.
4. Atomic Counters & Transactions: Prisma increment: 1 compiles to atomic SQL (SET attempts = attempts + 1), preventing lost updates under concurrent guesses; prisma.$transaction wraps multi-table writes in BEGIN/COMMIT so partial failures roll back completely.

Step 5 (Part 1) Interview Questions, Answers & Cross-Questions:

1. Q: What is a Composite Index in PostgreSQL, and what is the Leftmost Prefix Rule?
   A: A composite index is a single B-Tree index built across multiple columns in a specific order, such as (userId, type). Because PostgreSQL sorts entries first by userId and then by type inside each userId, queries filtering on (userId AND type) or just (userId) use the index efficiently, whereas queries filtering only on the trailing column (type) cannot jump directly into the tree.
   Cross-Question: In what order should you place columns in a composite index (equality vs range columns)?
   A: Always put equality columns (like userId = X, channelId = X) before range/sort columns (like createdAt < Y or ORDER BY createdAt DESC). Equality narrows the search to one contiguous slice of the B-Tree, so PostgreSQL can read the range or sorted order straight off the index.

2. Q: Why did we hash a 6-digit OTP using HMAC-SHA256 with a server secret (OTP_SECRET) instead of plain SHA-256?
   A: A 6-digit OTP has only 1,000,000 possible values (000000 to 999999). With plain SHA-256, an attacker who leaks the database can compute all 1,000,000 hashes in under a second and recover every active OTP. HMAC-SHA256 mixes in a server-side secret key (OTP_SECRET) that is not stored in PostgreSQL, so leaked hashes cannot be reversed without also compromising the application server.
   Cross-Question: Why do we compare OTP hashes with crypto.timingSafeEqual instead of ===?
   A: Standard === stops comparing at the first mismatched byte, leaking tiny timing differences that can enable timing side-channel attacks; timingSafeEqual always inspects every byte in constant time.

3. Q: Why wrap the password reset flow (mark OTP used, update passwordHash, revoke all sessions) inside prisma.$transaction?
   A: Without a transaction, each query commits independently — a failure halfway through could burn the OTP without updating the password, or update the password while leaving an attacker's existing refresh sessions active. Wrapping all three inside one ACID transaction guarantees all-or-nothing execution (COMMIT if all succeed, ROLLBACK if any fails).
   Cross-Question: Why do we revoke ALL active sessions in PostgreSQL immediately after a password reset?
   A: Password resets frequently happen after suspected account compromise. Revoking every active refresh session forces all devices (including any attacker session) to re-authenticate with the new password.

4. Q: Why does POST /api/auth/forgot-pass return the same 200 message whether the email exists or not, and why store attempts in PostgreSQL with an atomic increment?
   A: Returning 404 for unknown emails lets attackers enumerate valid user accounts; a uniform 200 response hides whether an email is registered. Storing attempts with atomic SQL (attempts = attempts + 1) guarantees concurrent requests cannot bypass the 5-guess limit due to read-modify-write race conditions.
   Cross-Question: Why use crypto.randomInt instead of Math.random() when generating OTPs?
   A: Math.random() is a non-cryptographic pseudo-random generator whose output can be predicted from observed state; crypto.randomInt draws entropy from the operating system's cryptographically secure random number generator (CSPRNG).

---

### [x] Step 5 (Part 2 — Completed) — Google OAuth 2.0 (feat/step-5-email-otp-google-oauth)

What was built:
- Created backend/src/config/google.js using google-auth-library (OAuth2Client) to verify Google ID tokens with audience validation against GOOGLE_CLIENT_ID.
- Added googleSchema in backend/src/validators/auth.validator.js.
- Added findUserByGoogleId, linkGoogleAccount, and createGoogleUser in backend/src/dao/user.dao.js (passwordHash remains NULL and isEmailVerified is true for Google accounts).
- Implemented 3-case googleAuth in backend/src/services/auth.service.js (returning Google user, linking existing email/password account without duplicates, or creating a new user with a collision-safe username).
- Added googleController and POST /api/auth/google, tested live with a real Google ID token from OAuth 2.0 Playground.

Google OAuth 2.0 Flow:

    Client (React / OAuth Playground)
      -> User authenticates with Google -> receives signed id_token (JWT)
      -> POST /api/auth/google { idToken }
      -> validate(googleSchema) -> googleController -> auth.service.googleAuth
      -> verifyGoogleIdToken(idToken) (verifies Google signature, expiry, and audience === GOOGLE_CLIENT_ID)
      -> verifies payload.email_verified === true
      -> Case 1: findUserByGoogleId(sub) -> found -> log in
      -> Case 2: findUserByEmail(email) -> found -> linkGoogleAccount() (no duplicate account)
      -> Case 3: not found -> generate unique username -> createGoogleUser() (passwordHash = NULL)
      -> createSession() + sign our own Access JWT (15m) & HttpOnly Refresh JWT (7d)
      -> returns 200 JSON { user, accessToken } + HttpOnly refreshToken cookie

Step 5 (Part 2) Interview Questions, Answers & Cross-Questions:

1. Q: Why must the backend verify Google's id_token with audience set to GOOGLE_CLIENT_ID instead of trusting email and googleId sent directly from the frontend?
   A: Any client can forge plain JSON fields like { email: "admin@gmail.com" } in Postman or curl. Calling verifyIdToken verifies Google's cryptographic signature, checks expiration, and ensures the token's aud claim matches our GOOGLE_CLIENT_ID so tokens issued for a different app cannot be replayed against our backend.
   Cross-Question: Why store Google's sub claim as googleId instead of matching returning users solely by email?
   A: A user can change their email address inside Google, while the sub (subject) claim is a permanent, immutable identifier assigned by Google to that account.

2. Q: How does the backend safely handle returning Google users, existing email/password users, and brand-new Google users without creating duplicate rows?
   A: First it looks up the user by googleId (returning user). If not found, it checks by email — if an email/password account exists, it links googleId to that row instead of failing on the UNIQUE email constraint or creating a duplicate (and preserves any existing custom avatar). Only if neither exists does it insert a new row with passwordHash = NULL and isEmailVerified = true.
   Cross-Question: Why verify payload.email_verified === true before linking an existing email/password account?
   A: If an identity provider has not verified that the user owns the email address, an attacker could create an account claiming a victim's email and hijack the victim's existing account through automatic email linking.

3. Q: What is the difference between an OAuth Authorization Code, an OAuth Access Token, and an OpenID Connect ID Token (id_token)?
   A: The Authorization Code is a short-lived one-time code exchanged by a client/server for tokens. The Access Token authorizes calling the provider's APIs (for example, reading Google Drive or Calendar). The ID Token (JWT) is OpenID Connect's proof of identity — it tells our app who the user is (sub, email, name, picture).
   Cross-Question: Why issue our own Access/Refresh JWTs and PostgreSQL Session row after verifying Google's token instead of reusing Google's id_token on every API request?
   A: Google's id_token typically expires in about 1 hour, cannot be customized with our app's sessionId/revocation rules, and ties every endpoint to Google's token lifecycle. Issuing our own tokens backed by PostgreSQL sessions gives uniform auth, refresh rotation, and instant logout across email/password and Google logins.

---

### [x] Step 6.1 — Server and Membership Database Design

What was built:
- Added Server and ServerMember to the Prisma schema and connected both models to User.
- Defined one owner per server and allowed users to join multiple servers.
- Added a composite primary key to prevent duplicate memberships and indexes for finding servers a user owns or has joined.
- Validated the schema and tested the relationships with temporary PostgreSQL tables before applying the permanent migration in Step 6.2.

Server Ownership & Membership Flow:

    Rahul creates Valorant India
      -> The server records Rahul as its owner
      -> A separate membership records when Rahul joined
      -> Rahul joins Aman's Coding Club and gains a second membership
      -> Rahul now owns one server and belongs to two

Key Engineering Concepts Learned:
1. One-to-Many Relationships: A user can own several servers. Each server stores its owner's user ID.
2. Many-to-Many Relationships: The ServerMember junction table connects users to servers and records when each member joined.
3. Referential Integrity: Foreign keys ensure that every membership refers to an existing user and server.
4. Deletion Rules: PostgreSQL blocks deletion of an account that still owns a server. Deleting a server removes its memberships and leaves the user accounts intact.

Step 6.1 Interview Questions, Answers & Cross-Questions:

1. Q: Why store ownership and membership separately?
   A: Ownership identifies who controls a server. Membership records everyone who belongs to it, including the owner.
   Cross-Question: Does creating a server automatically make its owner a member?
   A: No. The application must create both records in one transaction so they succeed or fail together.

2. Q: How does a composite primary key prevent duplicate memberships?
   A: Each combination of server ID and user ID can appear only once. A user can still join other servers, and other users can join the same server.
   Cross-Question: Why add a separate index on the user ID?
   A: The primary key index starts with the server ID, which helps list members of one server. The user ID index helps find all servers one person has joined.

3. Q: What happens when a server owner wants to delete their account?
   A: The owner must transfer ownership or delete the server first. This protects the community from accidental deletion.
   Cross-Question: What happens when a regular member leaves?
   A: Removing their membership leaves the server, the user's account and all other memberships intact.

---

### [x] Step 6.2 — PostgreSQL Migration for Servers and Memberships

What was built:
- Generated and reviewed the fourth Prisma migration before applying it to the local development database.
- Created the servers and server_members tables with two primary keys, three foreign keys and two additional indexes.
- Verified the table definitions in PostgreSQL and read both empty tables through Prisma Client.

Migration Flow:

    Prisma compares the model definitions with the migration history
      -> Generates a SQL migration for review
      -> Applies the reviewed changes to PostgreSQL
      -> Records the migration in the database
      -> The application can query the new tables using an updated Prisma Client

Key Engineering Concepts Learned:
1. Migration History: Each migration records a database change so other environments can apply the same changes in order.
2. Shadow Database: Prisma replays migrations in a separate database during development to detect unexpected schema changes.
3. Verification: Migration history shows which changes ran. PostgreSQL table descriptions show the columns, indexes and constraints that exist.

Step 6.2 Interview Questions, Answers & Cross-Questions:

1. Q: Why review a migration before applying it?
   A: Reviewing the SQL helps catch unintended changes such as dropping a table or removing a column that contains data.
   Cross-Question: What changed in the existing users table?
   A: No columns changed. The new tables store the foreign keys that reference users.

2. Q: Why are the new tables empty after a successful migration?
   A: This migration created the table structures and rules. It contained no instructions to insert rows.
   Cross-Question: How will the first membership be created?
   A: The create-server API will save the server and its owner's membership in a single transaction.

---

### [x] Step 6.3 & 6.4 — Server CRUD, Invitations, Revocation & Joining by Invite Code (feat/step-6-servers-invites-rbac)

What was built:
- Built Server CRUD across all layers (POST /api/server, GET /api/server, GET /api/server/:id, PATCH /api/server/:id, DELETE /api/server/:id) with automatic owner membership creation, member-scoped visibility, and owner-only update/delete enforcement.
- Added the ServerInvite model to backend/prisma/schema.prisma (unique code, maxUses, uses counter, expiresAt, soft-revocation revokedAt, ON DELETE CASCADE foreign keys to servers and users) and applied migrations 20261223095057_add_server_invites and 20261223104146_fix_invite_uses_column.
- Built Zod validation (backend/src/validators/invite.validator.js), invite DAO (backend/src/dao/invite.dao.js), invite service (backend/src/services/invite.service.js), invite controller (backend/src/controllers/invite.controller.js), and routes (POST/GET /api/server/:id/invites, GET/DELETE /api/invite/:code, POST /api/invite/:code/join).

Server & Invite Lifecycle Flow:

    POST /api/server { name }
      -> creates Server + inserts Owner into server_members atomically (nested Prisma write)

    POST /api/server/:id/invites { maxUses, expiresInHours }
      -> verifies requester is server owner (403 if not)
      -> generates URL-safe code via crypto.randomBytes(8).toString("base64url")
      -> inserts into server_invites (retries on P2002 unique code collision)

    GET /api/invite/:code (public preview — no auth required)
      -> computes derived status (REVOKED -> EXPIRED -> EXHAUSTED -> ACTIVE)
      -> not ACTIVE? returns 410 Gone
      -> returns server name, server id, expiresAt, and live memberCount

    POST /api/invite/:code/join (authenticated)
      -> verifies invite exists (404) and derived status === ACTIVE (410)
      -> checks composite primary key (serverId, userId) -> already member? 409 Conflict
      -> increments uses + inserts row into server_members

    DELETE /api/invite/:code (owner only)
      -> stamps revokedAt = NOW() so code immediately transitions to REVOKED (410)

Key PostgreSQL & Backend Engineering Concepts Learned:
1. Avoiding N+1 Queries with SQL Aggregation (_count): Fetching servers alongside _count: { select: { members: true } } computes member counts inside one SQL query instead of running a separate COUNT query per server.
2. Derived State vs Stored Status Column: Computing invite status dynamically from revokedAt, expiresAt <= NOW(), and uses >= maxUses avoids stale database state (for example, an invite expiring at midnight immediately becomes EXPIRED without needing a cron job to flip a status column).
3. Collision-Safe Random Codes & P2002 Retries: Generating cryptographic base64url codes and catching PostgreSQL unique constraint violations (P2002) avoids check-then-insert race conditions.
4. Composite Primary Key Lookups: Querying serverId_userId directly hits PostgreSQL's B-Tree composite primary key index on server_members in O(log n).

Step 6.3 & 6.4 Interview Questions, Answers & Cross-Questions:

1. Q: What is the N+1 Query Problem when listing a user's servers with member counts, and how did we avoid it?
   A: The N+1 problem happens when an API runs 1 query to fetch N servers and then runs N separate queries in a loop to count members for each server (101 queries for 100 servers). Using Prisma's _count relation aggregation pushes the count into PostgreSQL as a single aggregated/subquery SELECT, returning all servers and their member counts in 1 round-trip.
   Cross-Question: Why must creating a Server and inserting the owner's ServerMember row succeed atomically?
   A: Because every member-scoped query (like GET /api/server and GET /api/server/:id) filters by server_members. If the server row succeeded while the membership insert failed, the owner would own a ghost server they could not even view or manage.

2. Q: Why derive invite status (ACTIVE, EXPIRED, EXHAUSTED, REVOKED) dynamically from timestamps and counters instead of storing a status column in PostgreSQL?
   A: Time-based expiration (expiresAt <= NOW()) happens continuously without any database write occurring at the exact millisecond an invite expires. Storing a static status column creates a dual source of truth that goes stale unless background jobs constantly sweep the table; computing status from revokedAt, expiresAt, and uses >= maxUses is always 100% accurate in real time.
   Cross-Question: Why return 404 Not Found (instead of 403 Forbidden) when a non-member requests GET /api/server/:id, and why return 410 Gone on dead invites?
   A: Returning 403 confirms to outsiders that a private server ID exists (resource enumeration/existence leakage), whereas 404 hides private servers completely (the same pattern GitHub uses for private repositories). For public invite links, 410 Gone specifically tells the client the invite once existed at that URL and has permanently expired, exhausted its uses, or been revoked.

3. Q: Why catch Prisma's P2002 unique constraint error when generating invite codes instead of checking findUnique before create?
   A: Checking findUnique before create suffers from a TOCTOU (Time-of-Check to Time-of-Use) race condition: two concurrent requests could both see a code as unused and one would still crash on INSERT. Letting PostgreSQL's UNIQUE index enforce uniqueness directly and retrying on P2002 is faster (saves an extra SELECT on 99.9999% of requests) and concurrency-safe.
   Cross-Question: Why soft-revoke invites by stamping revokedAt = NOW() instead of deleting the row with DELETE?
   A: Soft revocation preserves the audit trail for server owners (who created the invite, how many members joined through it, and when it was revoked) and allows returning a clear 410 Gone ("invite expired/revoked") rather than an ambiguous 404.

---

### [x] Step 6.5 & 6.6 — Membership, Custom Roles, RBAC Permissions & Moderation (feat/step-6-servers-invites-rbac)

What was built:
- Added GET /api/server/:id/members (public member list hiding private emails and password hashes) and POST /api/server/:id/leave (blocking the server owner from leaving without transferring ownership or deleting the server).
- Added ServerRole, ServerMemberRole, and ServerBan models to backend/prisma/schema.prisma and applied migration 20261224173407_add_roles_and_bans/migration.sql.
- Created single-source-of-truth permissions constants (backend/src/constants/permissions.js) and Zod validation against allowed permissions (backend/src/validators/role.validators.js).
- Built reusable RBAC middleware factory requirePermission(permission) (backend/src/middlewares/permissions.middlware.js) querying member ownership, default roles, and assigned roles in one database call via composite primary key serverId_userId.
- Built Role CRUD and assignment endpoints (POST/GET/DELETE /api/server/:id/roles and POST/DELETE /api/server/:id/members/:userId/roles/:roleId).
- Built Kick, Ban, Unban, and List Bans endpoints (DELETE /api/server/:id/members/:userId and POST/DELETE/GET /api/server/:id/bans) and blocked banned users inside POST /api/invite/:code/join.

RBAC Authorization & Moderation Flow:

    Protected Server Request (e.g. POST /api/server/:id/roles)
      -> authMiddleware               (verifies Access JWT -> sets req.user)
      -> requirePermission(PERMISSION)
           1. Loads member + server.ownerId + default roles + assigned roles via serverId_userId
           2. Not a member? -> 404 Not Found (hides private server existence)
           3. Is server owner? -> next() (owner bypasses role checks)
           4. Collects all permissions into a Set for O(1) lookup
           5. Missing required permission? -> 403 Forbidden
      -> validate(schema)             (checks req.body against allowed Zod rules)
      -> Controller -> Service -> DAO -> PostgreSQL

    Kick vs Ban Flow:
      Kick -> deletes row from server_members (ON DELETE CASCADE clears server_member_roles)
              user can rejoin later using a valid invite code
      Ban  -> inserts row into server_bans (records bannedById + optional reason)
              removes row from server_members if currently inside
              joinServerByInvite checks server_bans -> 403 Forbidden until unbanned

Key PostgreSQL & Backend Engineering Concepts Learned:
1. PostgreSQL Native Array Column (TEXT[]): server_roles.permissions stores allowed permission strings natively as TEXT[] without requiring an extra role_permissions join table for small fixed permission sets.
2. Composite Unique Constraint (serverId, name): Guarantees role names stay unique inside each server while allowing different servers to both create a "Moderator" role.
3. Composite Foreign Key (serverId, userId): server_member_roles references server_members(serverId, userId) with ON DELETE CASCADE so kicking or removing a member automatically cleans up all assigned roles in PostgreSQL.
4. Named Multi-Relations (BannedUser & BannedBy): ServerBan references users twice (target user and issuing moderator), using named Prisma relations so each foreign key remains unambiguous.
5. Middleware Composition Order: authMiddleware -> requirePermission -> validate -> controller ensures unauthenticated or unauthorized requests are rejected before parsing or executing business logic.

Step 6.5 & 6.6 Interview Questions, Answers & Cross-Questions:

1. Q: What is a Composite Foreign Key in PostgreSQL (server_member_roles referencing server_members on serverId and userId), and what does ON DELETE CASCADE guarantee when a member is kicked or leaves?
   A: A composite foreign key links a group of columns in a child table to a matching composite primary key or unique key in the parent table. Here, it guarantees a role can only be assigned to an existing member of that exact server, and ON DELETE CASCADE automatically deletes all assigned role rows in server_member_roles the instant the member row is removed from server_members.
   Cross-Question: Why did ServerBan need two named relations (BannedUser and BannedBy) pointing to the users table?
   A: Because server_bans holds two separate foreign keys referencing users.id — one for the user being banned (userId) and one for the moderator issuing the ban (bannedById). Named relations distinguish both edges clearly for Prisma queries and JOINs.

2. Q: How does our requirePermission RBAC middleware evaluate permissions across server owners, default roles, and multiple assigned roles?
   A: It loads the requester's server_members row along with server.ownerId, any server roles where isDefault is true, and all custom roles linked through server_member_roles in a single database query. If the requester is not a member it returns 404; if they are the server owner it grants access immediately; otherwise it unions all default and assigned role permissions and checks membership against the required permission, returning 403 if missing.
   Cross-Question: Why collect permissions into a Set, and why return 404 for non-members vs 403 for unauthorized members?
   A: A Set deduplicates overlapping permissions across multiple roles and provides O(1) lookup with has(). Returning 404 for non-members prevents outsiders from discovering whether a private server ID exists, while 403 tells verified members they lack the required role permission.

3. Q: What are the tradeoffs between storing permissions in a PostgreSQL TEXT[] array column vs a BIGINT bitmask (like real Discord) vs a normalized role_permissions join table?
   A: TEXT[] is human-readable, easy to debug in SQL, and avoids extra joins while supporting GIN indexes if needed. A BIGINT bitmask is ultra-compact and checks permissions with fast bitwise AND operations, but is harder to read directly in SQL and limited to 64 bits per column. A normalized role_permissions join table offers strict foreign-key integrity on every permission name and clean relational reporting, at the cost of extra rows and joins.
   Cross-Question: How does PostgreSQL ensure role names are unique inside one server while allowing two different servers to both have a "Moderator" role?
   A: Through a composite unique constraint on (serverId, name). Uniqueness is enforced on the pair as a whole rather than on name alone.

4. Q: What is the difference between Kicking and Banning a member, and why must the server owner never be kicked, banned, or allowed to leave without transferring ownership?
   A: Kicking removes the user's membership row from server_members (cascading away their roles), allowing them to rejoin later via an invite. Banning removes their membership AND inserts a record into server_bans so joinServerByInvite blocks them with 403 until unbanned. Allowing the owner to leave, be kicked, or be banned would leave an orphaned server whose ownerId points to a non-member, breaking server governance.
   Cross-Question: Why does banMember still insert a ServerBan row even if the target user is not currently a member of the server?
   A: That enables pre-banning or banning users who just left the server before moderators acted, ensuring they cannot immediately rejoin using an existing active invite link.

---

### [x] Steps 7.1–7.3 — Categories and Channels (feat/step-7-channels-categories-permissions)

What was built:
- Added ServerCategory and Channel models. Every channel belongs to one server and can optionally belong to a category.
- Added category creation, listing, renaming and deletion. Each category in the list includes its channel count.
- Added endpoints to create, list, view, update and delete text and voice channel records. Users can edit topics, move channels between categories or leave them uncategorized. Live voice communication remains outside this phase.
- Reused server permissions. VIEW_CHANNELS allows reading public channels and MANAGE_CHANNELS allows managing channels and categories. Server owners pass both checks.
- Verified 16 local API requests against PostgreSQL, including validation, permission failures, cross-server access checks and category deletion. The test transaction was rolled back.

Channel Creation Flow:

    A server member submits a channel name and optional category
      -> Authentication identifies the member
      -> Permission middleware checks membership and MANAGE_CHANNELS
      -> Zod validates the request and defaults the channel type to TEXT
      -> The service checks that the category belongs to this server
      -> The DAO finds the highest position in the group and inserts the channel
      -> The API returns the created channel with HTTP 201

Key Engineering Concepts Learned:
1. Nullable foreign keys: Deleting a category clears the category reference on its channels. Deleting a server removes its categories and channels.
2. Partial updates: Omitting a field preserves its value. Sending null for the topic or category clears that value.
3. Server boundaries: A category ID can exist in another server. Checking both IDs prevents a channel from being linked to the wrong community.
4. Channel positions: Each category and the uncategorized group have separate positions. Concurrent creation or moving channels can produce ties, so the sidebar needs a stable secondary sort.

Step 7 Interview Questions, Answers & Cross-Questions:

1. Q: Why does deleting a category preserve its channels?
   A: A category organizes channels. PostgreSQL clears the optional category reference while preserving each channel's server membership.
   Cross-Question: How can a user move one channel out of a category without deleting the category?
   A: Set the channel's category reference to null in a partial update.

2. Q: Why check the server ID again after the permission middleware succeeds?
   A: The middleware checks the caller's rights in the requested server. The database query must also check that the target channel belongs to that server.
   Cross-Question: What happens if a manager supplies a channel ID from another server?
   A: The scoped query finds no matching channel and the API returns 404.

---

### [x] Step 7.4 — Server Sidebar (feat/step-7-channels-categories-permissions)

What was built:
- GET /api/server/:id/sidebar returns the server's ID, name, owner ID, uncategorized channels and categories in one response.
- Server owners and members with VIEW_CHANNELS can open the sidebar. Both channel lists exclude private channels.
- Categories appear even when they have no visible channels. Categories and channels sort by position, then by ID when positions match.

Server Sidebar Flow:

    A member opens Minecraft India
      -> Authentication identifies the caller
      -> Permission middleware checks membership and VIEW_CHANNELS
      -> The controller reads the server ID from the URL
      -> The DAO loads categories with their channels and separately selects channels without a category
      -> The service names that second list uncategorizedChannels
      -> The controller returns both lists in one response

Worked example:
The server has three public channels. News has no category. Rules and Welcome belong to Information. Events is empty.

    Minecraft India
      News
      Information
        Rules
        Welcome
      Events (empty)

Deleting Information clears the category reference on Rules and Welcome. The next sidebar request shows both alongside News. Events stays visible. No channel needs to be copied or recreated.

Verification:
Six local requests covered missing authentication (401), a member without permission (403), a non-member (404), the owner (200), a member granted VIEW_CHANNELS (200) and a refresh after category deletion (200). The checks also covered ordering, empty categories, hidden private channels and isolation from another server. All test rows were rolled back.

Step 7.4 Interview Questions, Answers & Cross-Questions:

1. Q: Why fetch channels through two relationships?
   A: The category relationship finds Rules and Welcome. The direct server relationship also reaches News, whose category reference is empty.
   Cross-Question: How do we prevent duplicates?
   A: The top-level channel list only includes rows with a null category ID. Categorized channels appear under their parent.

2. Q: Why does Events appear even though it has no channels?
   A: The query selects the server's categories first. Each category receives a list of matching channels, which can be empty.
   Cross-Question: What would happen with an inner join between categories and channels?
   A: An empty category would disappear because it has no matching channel row.

3. Q: What is the N+1 query problem?
   A: Loading all categories and then making a separate channel query for each category adds one database request per category.
   Cross-Question: Does a single Prisma call guarantee one SQL statement?
   A: No. Prisma can load related rows in batches and assemble them into one result. The sidebar avoids issuing a separate query inside a loop.

4. Q: Why sort by ID after position?
   A: Two channels can share a position. A unique ID gives them a consistent order across requests.
   Cross-Question: Does sorting repair duplicate positions?
   A: No. It only determines display order. The stored positions remain unchanged.

Phase 7 scope: Drag-and-drop ordering, automatic default channels, private channel access and channel-specific permission overrides remain deferred.

---

### [x] Steps 8.1–8.7 — Channel Messages, Replies and Reactions (codex/step-8-messaging)

**What was built**
- Members can send messages and read history in text channels. Authors can edit their own messages. Authors, server owners and members with MANAGE_MESSAGES can soft-delete messages.
- History shows the newest messages first. PostgreSQL indexes the destination, creation time and message ID together. The ID breaks ties when timestamps match.
- A reply stores the original message ID. The service hides the preview if the original was deleted or belongs to another destination.
- Each user can add an emoji once per message. History groups reactions by message and emoji for the current page.

**Worked example**

    A user asks for two messages
      -> Prisma fetches up to three, newest first
      -> The service returns messages A and B
      -> The extra row C tells the client that more history exists
      -> The next request uses B as its cursor and starts with C

**Interview questions, answers and cross-questions**

1. **Why use the last visible message as the cursor?**
   Using the extra row would skip it on the next page.
   **What if someone deletes the cursor message?**
   Soft deletion preserves its timestamp and ID. The cursor lookup can still locate it while history hides deleted rows.

2. **Why keep a reply when its original message is deleted?**
   The reply has its own author and content. Hiding the preview preserves the conversation without displaying the deleted text.
   **Does soft deletion erase the original text from PostgreSQL?**
   No. It records a deletion time. The application must filter what readers can see.

3. **What prevents duplicate reactions when two requests arrive together?**
   PostgreSQL enforces a combined primary key on the message, user and emoji. Prisma skips duplicate inserts.
   **Can the same user add a different emoji?**
   Yes. A different emoji creates a distinct key.

---

### [x] Steps 8.8–8.9 — Real-Time Channels and Direct Messages (codex/step-8-messaging)

**What was built**
- Socket.IO verifies the access token when a client connects. Each connection joins its user's personal room. Joining a text channel also requires membership and VIEW_CHANNELS.
- Channel subscribers receive new, edited and deleted message events. Other sockets in the room receive typing updates. A three-second inactivity timer clears the indicator.
- Opening a direct conversation sorts the two user IDs into a unique pair key. Either person can reopen the same conversation.
- A PostgreSQL check constraint requires exactly one destination per message, either a channel or a conversation. The schema allows a group type, but group creation and membership management remain pending.

**Direct message flow**

    A sender submits a message using the conversation ID
      -> Authentication identifies the sender
      -> The service checks conversation membership
      -> One transaction updates the conversation timestamp and saves the message
      -> After commit, the controller emits dm:new to both members' personal rooms
      -> Connected devices receive the message and offline users can fetch history later

**Verification**

Postman testing covered channel history, edits, deletion, replies, reactions and typing. Two authenticated sockets confirmed direct message delivery in both directions. During testing, one test message went to a different chat because the request reused its conversation ID. Checking the conversation's member IDs in PostgreSQL identified the URL to use.

**Interview questions, answers and cross-questions**

1. **How do the three IDs differ when sending a reply?**
   The access token identifies the sender. The conversation ID selects the chat. The reply ID identifies the original message.
   **Can a user reply to a message from another chat?**
   The database lookup requires the original message to belong to this conversation and have no deletion timestamp.

2. **Why update the conversation and insert the message in one transaction?**
   If the insert fails, the timestamp rolls back too. A failed send cannot move the chat to the top of the list.
   **Why emit the socket event after commit?**
   Otherwise clients could display a message that PostgreSQL later rolls back.

3. **Why use a personal room for direct messages?**
   One user can have several open devices. Each joins the same room and can receive messages without opening that chat first.
   **Does a successful HTTP response prove both users received the event?**
   No. It confirms the send request succeeded. A disconnected device can recover through history. Step 9 adds acknowledgements for channel actions. DM delivery receipts remain separate.

---

### [x] Steps 9.1–9.5 — Online Presence and Socket.IO Acknowledgements

**What was built**

- Each authenticated socket joins a personal room. Its size gives the number of active connections for that user on this server.
- Prisma finds other users who share a server or conversation with the user whose status changed. Each matching user appears once, even if they share several servers.
- Socket.IO sends `presence:update` with the user ID and current status to those users' personal rooms. An empty recipient list stops the broadcast.
- Clients can request an acknowledgement (ACK) when joining or leaving a channel. A successful ACK contains the channel details. A failed ACK contains a false success flag and a message.
- Clients that skip ACK receive `channel:joined`, `channel:left` or `channel:error` instead.

**Worked example**

| Action | Active connections | What a connected conversation partner sees |
|---|---:|---|
| Open the first tab | 1 | ONLINE |
| Open a second tab | 2 | No change |
| Close the first tab | 1 | No change |
| Close the last tab | 0 | OFFLINE |

**Verification**

Postman checks covered multiple connections, presence updates in both directions and successful join and leave acknowledgements. A separate local simulation checked 20 channel cases with ACK enabled and disabled. Each request produced one response. Simulated presence checks covered the first connection, the last disconnect, recipient targeting and an empty recipient list.

**Current limits**

Presence updates describe changes. A newly connected client still needs an initial list to see who was already online. Room counts are local to one server process. Running several backend instances will require shared presence tracking.

**Step 9 interview questions, answers and cross-questions**

1. **Why check presence before joining the personal room?**
   Once the new socket joins, the count is already at least one. Checking first lets the server recognize the transition from zero connections.
   **Why check after disconnect?**
   Socket.IO has removed that socket from its rooms by then. Any remaining connections belong to other open sessions.

2. **Can two connections mean one device?**
   Yes. Two browser tabs can open separate connections on one laptop.
   **What happens when one tab closes?**
   The remaining socket keeps the account online.

3. **Why read PostgreSQL when presence lives in memory?**
   PostgreSQL records who shares a server or conversation. The socket adapter tracks who is currently connected.
   **Why check the status again after the query?**
   A user may reconnect while the database is finding recipients. Reading the latest count reduces stale updates.

4. **How does an ACK differ from a broadcast?**
   An ACK answers one request. A broadcast can reach several connected clients.
   **Why return immediately after invoking the callback?**
   It prevents the fallback event from sending a second response for the same action.
