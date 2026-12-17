# Gaming Community Platform (Discord-Inspired)

A real-time gaming community and communication platform built to practice production-oriented backend engineering: layered architecture, REST APIs, relational data modeling with PostgreSQL + Prisma, real-time messaging with Socket.IO, caching/presence with Redis, background jobs with BullMQ, and Dockerized deployment.

---

## Tech Stack

- **Runtime & Framework:** Node.js (CommonJS), Express 5
- **Database & ORM:** PostgreSQL (Docker) + Prisma ORM
- **Real-Time & Background Jobs:** Socket.IO, Redis (Docker, `ioredis`), BullMQ
- **Auth & Security:** JWT (Access + Refresh tokens), Google OAuth 2.0, `bcryptjs`, `cookie-parser`, `helmet`, `cors`, `express-rate-limit`, `zod`, `morgan`
- **Frontend (planned):** React, React Router, Axios, React Hook Form, Socket.IO Client

---

## Architecture (Layered Architecture)

Every HTTP request follows a strict separation of concerns so each layer has a single responsibility:

```text
Client Request
  -> Route Layer       (maps HTTP method + URL to controller)
  -> Middleware Layer  (auth, RBAC permissions, Zod validation, rate limits)
  -> Controller Layer  (parses req, calls service, sends HTTP res)
  -> Service Layer     (business rules, workflows, transactions)
  -> DAO Layer         (data access queries via Prisma)
  -> PostgreSQL        (relational tables, foreign keys, indexes)
```

Socket.IO handlers will also reuse the **Service Layer** so business rules are never duplicated across HTTP and WebSockets.

---

## Local Setup

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

*(Note: Never commit `.env`; `.env.example` documents the required environment variables.)*

---

## Learning & Progress Log

### Step 1 — Project Setup & Layered Skeleton (`chore/step-1-project-setup`)

**What was built:**
- Initialized Git and created a CommonJS Node.js backend (`backend/package.json`).
- Created the layered `backend/src/` folder skeleton (`config`, `routes`, `middlewares`, `controllers`, `services`, `dao`, `models`, `sockets`, `queues`, `utils`, `validators`, `constants`).
- Added `.gitignore`, `.env.example`, and local `.env`, plus starter `src/app.js` and `src/server.js`.

**Key Engineering Concepts Learned:**
1. **Layered Architecture:** Keeping routes, middlewares, controllers, services, and database queries (DAO) in separate layers prevents messy "spaghetti routes," makes logic reusable across REST and Socket.IO, and makes testing/debugging much easier.
2. **Environment Variable Trio (`.env`, `.env.example`, `.gitignore`):**
   - `.env` stores real secrets locally (DB URLs, JWT secrets) and stays ignored by Git.
   - `.env.example` is committed without real values so teammates know what config keys the app expects.
   - `.gitignore` guarantees `node_modules/` and `.env` never accidentally leak into Git history.
3. **`dependencies` vs `devDependencies`:** Runtime packages (`express`, `helmet`, `cors`, etc.) go in `dependencies`; developer-only tools like `nodemon` (auto-restarts server on save) belong in `devDependencies` so production builds stay lean.
4. **Splitting `app.js` and `server.js`:** `app.js` configures Express (middlewares, routes, error handling) without opening a port, while `server.js` loads `.env`, creates the server, attaches Socket.IO/databases, and listens on a port.
5. **How Git Tracks Folders:** Git tracks *file contents*, not empty directories — empty `src/` subfolders appear in the repository automatically as files are added to each layer.

---

### Step 2 — Express Core Middlewares & Centralized Error Handling (`feat/step-2-express-middlewares-errors`)

**What was built:**
- Created `backend/src/utils/ApiError.js` (`ApiError` extending `Error` with `statusCode`, `errors`, `success: false`, and `Error.captureStackTrace`).
- Created `backend/src/middlewares/error.middleware.js` with `notFoundHandler` and a 4-parameter centralized `errorHandler`.
- Wired core middlewares in `backend/src/app.js` (`helmet`, `cors` with `credentials: true`, `morgan("dev")`, `express.json()`, `cookie-parser`), added `GET /api/health`, and placed `notFoundHandler` + `errorHandler` last.
- Updated `backend/src/server.js` to load `dotenv` first and wrap `app` in `http.createServer(app)` listening on `process.env.PORT`.

**Key Engineering Concepts Learned:**
1. **Helmet:** Removes `X-Powered-By` and sets defensive HTTP response headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options`, CSP, HSTS) to reduce browser-side attack surfaces like clickjacking and MIME sniffing.
2. **Morgan:** Logs each HTTP request (`method`, `route`, `status`, `response time`, `size`) in real time so latency and failing endpoints are immediately visible during development.
3. **CORS (`credentials: true`):** Controls which frontend origins may call the API and allows browsers to send `HttpOnly` auth cookies across origins.
4. **Middleware Order & 4-Parameter Error Handler:** Express runs middlewares top-to-bottom and only treats a function as an error handler when it declares 4 parameters `(err, req, res, next)`. Placing `notFoundHandler` after all routes and `errorHandler` last ensures every error returns consistent JSON (hiding stack traces outside `development`).
5. **Middleware Factory vs Middleware Reference:** Factory helpers like `helmet()` are invoked to return a middleware function, while custom middlewares like `errorHandler` and `notFoundHandler` are passed by reference (`app.use(errorHandler)` without `()`).
6. **`http.createServer(app)`:** Wraps Express in a raw Node HTTP server so Socket.IO can attach to the same server and port later without refactoring.
