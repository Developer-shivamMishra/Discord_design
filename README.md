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
- [ ] Step 4: Auth & User Management — Register, Login, JWT Access/Refresh Rotation & Sessions
- [ ] Step 5: Email Verification, OTP Password Reset (Nodemailer) & Google OAuth 2.0
- [ ] Step 6: Servers, Invites, Membership & Role-Based Access Control (RBAC Permissions)
- [ ] Step 7: Channels, Categories & Channel-Level Permissions
- [ ] Step 8: Real-Time & REST Messaging, Replies, Reactions & Direct/Group Conversations
- [ ] Step 9: Socket.IO Rooms, Auth Middleware, Presence, Typing Indicators & Acknowledgements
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
   A: With credentials: true (paired with an explicit origin, never *), browsers are allowed to attach HttpOnly cookies (like our upcoming refresh token cookie) on cross-origin requests from the React frontend. Wrapping app in http.createServer(app) gives us direct access to Node's underlying http.Server instance so we can attach Socket.IO to the exact same HTTP server and port in later phases without refactoring.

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

Step 3 Interview Questions, Answers & Cross-Questions:

1. Q: Why use UUIDs instead of auto-incrementing integers (1, 2, 3) for User.id?
   A: UUIDs prevent ID enumeration attacks (users cannot guess /users/2 or infer total user count) and allow generating IDs safely across distributed systems without a central counter.
   Cross-Question: What is the downside of random UUID v4 as a PostgreSQL primary key at massive scale?
   A: Because UUID v4 values are random, inserts land at random positions in the B-tree primary key index, causing frequent page splits and cache misses (index fragmentation). At very high scale, teams solve this with time-ordered UUIDs (UUID v7 or ULID) so new rows append sequentially at the end of the index.

2. Q: What is the difference between npx prisma migrate dev, npx prisma generate, and npx prisma migrate deploy?
   A: migrate dev creates a new .sql migration file, applies it to the local database, and regenerates the client; generate only rebuilds the JS client in node_modules without touching PostgreSQL; migrate deploy applies already-committed migrations in CI/production.
   Cross-Question: Why should you NEVER run prisma migrate dev in production?
   A: migrate dev checks for schema drift and shadow databases and can prompt to reset or drop the database, which would destroy live user data. Production deployments must always use migrate deploy so only tested, committed SQL migrations run.

3. Q: Why do we create a single PrismaClient instance in config/db.js instead of instantiating new PrismaClient() in every route or DAO?
   A: Each PrismaClient manages its own TCP connection pool to PostgreSQL. Creating new instances across files or per request quickly exhausts PostgreSQL's connection limit and triggers "too many clients already" errors; a singleton module shares one pool across the whole Node process.
   Cross-Question: What happens if your Node app scales horizontally to 20 server instances and each opens a pool of 10 connections?
   A: Those 200 combined connections exceed PostgreSQL's default max_connections (typically 100). Production systems solve this by placing an external connection pooler like PgBouncer (or RDS Proxy) in front of PostgreSQL to multiplex many app connections onto fewer database connections.

4. Q: Prisma connects lazily on the first query — so why did we still call await prisma.$connect() before httpServer.listen()?
   A: Calling $connect() at startup enforces fail-fast behavior: if Docker Postgres is down or DATABASE_URL is misconfigured, the server exits immediately with a clear error instead of appearing healthy and failing only when the first user hits an API. It also warms the pool before traffic arrives.
   Cross-Question: What should /api/health check beyond returning a static { status: "ok" }?
   A: Running a lightweight query such as SELECT 1 verifies real end-to-end database connectivity, ensuring load balancers or Docker healthchecks do not route traffic to a process whose database connection is broken.

5. Q: Why do we mount a Docker volume at /var/lib/postgresql/data, and what does ports: "6380:6379" mean?
   A: Containers have ephemeral filesystems, so mounting a named Docker volume at /var/lib/postgresql/data keeps PostgreSQL's data files intact on disk even if the container is stopped, removed, or recreated. Mapping "6380:6379" exposes container port 6379 (Redis's default inside the container) on host port 6380 so it does not collide with another Redis container using 6379 on the host machine.
   Cross-Question: What happens if you accidentally mount the volume to the wrong container path (such as /var/lib/postgresql/postgres_data) and recreate the container?
   A: PostgreSQL still writes its data inside /var/lib/postgresql/data in the container's writable layer rather than the mounted volume, so recreating the container silently wipes all database data.
