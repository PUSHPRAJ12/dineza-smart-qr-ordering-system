# Testing Patterns

**Analysis Date:** 2026-12-15

## Test Framework

**Runner:**
- Not detected — no automated test runner (`vitest`, `jest`, `mocha`, `playwright`, or `cypress`) is installed in `client/package.json` or `server/package.json`.
- Config: Not detected (`jest.config.*`, `vitest.config.*` do not exist).
- No root `package.json` exists; scripts live separately in `client/package.json` and `server/package.json`.

**Assertion Library:**
- Not detected.

**Run Commands:**
```bash
# Client build & dev verification (run inside client/)
npm run dev            # Vite dev server on port 5173 with /api and /socket.io proxy
npm run build          # Production Vite bundle check
npm run preview        # Preview built bundle locally

# Server runtime & seeding (run inside server/)
npm run dev            # nodemon src/server.js
npm start              # node src/server.js
node src/utils/seedData.js       # Populate initial categories, products, tables, orders
node src/utils/seedMoreData.js   # Populate extended menu/table/order records
```
- Neither `client/package.json` nor `server/package.json` defines a `test` or `lint` script.

## Test File Organization

**Location:**
- No `*.test.*`, `*.spec.*`, or `__tests__/` directories exist anywhere in `client/` or `server/`.

**Naming:**
- Not established. When adding tests, match the codebase module format (`*.test.js` / `*.test.jsx`) under `client/src/` and `server/tests/` (or co-located alongside source modules).

**Structure:**
```text
client/src/              # No test files present
server/src/              # No test files present; seed/CLI scripts live in server/src/utils/
```

## Test Structure

**Suite Organization:**
- Not detected — no unit, integration, or E2E test suites exist yet.

**Existing Testability Hooks in Production Code:**
- **Import-safe Express app (`server/src/server.js`):** Exports `{ app, startServer }` and gates `startServer()` behind a direct-execution check (`fileURLToPath(import.meta.url) === path.resolve(process.argv[1])`), allowing future integration tests to import `app` without auto-connecting or binding port `5000`:
  ```js
  // server/src/server.js
  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }
  // ...
  const isDirectExecution =
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

  if (isDirectExecution) {
    startServer();
  }

  export { app, startServer };
  ```
- **Test environment awareness:** `server/src/server.js` suppresses `morgan('dev')` request logs when `NODE_ENV=test`.
- **Health probe (`server/src/controllers/healthController.js`, `client/src/hooks/useHealthCheck.js`):** `GET /api/health` returns `{ service, status, uptimeSeconds, timestamp, network: { lanIp }, database: { provider, state } }` for smoke-testing API and MongoDB Atlas connectivity.

## Mocking

**Framework:** Not detected.

**Patterns:**
- Not established in automated tests.
- Runtime fallback patterns in the app provide offline/unseeded defaults rather than test mocks (`client/src/data/menuData.js` and `client/src/redux/slices/menuSlice.js` / `orderSlice.js`).

**What to Mock (recommended when adding tests):**
- `server/`: Mock `User`, `Product`, `Table`, `Order`, `DiningSession`, and `WaiterCall` Mongoose models (or run against an isolated test MongoDB instance) and Socket.IO `app.get('io')` emitters.
- `client/`: Mock `client/src/services/api.js` (Axios) and `client/src/services/socket.js` (`getSocket`) when testing Redux thunks (`authSlice`, `orderSlice`) and socket-subscribed components (`CallWaiterModal`, `App`).

**What NOT to Mock:**
- Pure calculation/formatting helpers: `formatCurrency` and `calculateItemUnitPrice` in `client/src/utils/formatters.js`, `getDishImageUrl` in `client/src/utils/foodImages.js`, and `ApiError` / `ApiResponse` in `server/src/utils/`.

## Fixtures and Factories

**Test Data:**
- Reproducible database seed scripts exist in `server/src/utils/seedData.js` and `server/src/utils/seedMoreData.js`, plus CLI staff helpers in `server/src/utils/createAdmin.js` and `server/src/utils/resetAdminPassword.js`:
  ```js
  // server/src/utils/seedData.js
  const SEED_CATEGORIES = [/* 6 categories */];
  const buildProducts = (catMap) => [/* 8 products with sizes, addons, spiceOptions */];
  const SEED_TABLES = [/* 6 tables T-01..T-06 */];
  const SEED_ORDERS = [/* 4 orders ORD-1042..ORD-1045 */];
  ```
- Client static fallback data lives in `client/src/data/menuData.js`.

**Location:**
- `server/src/utils/seedData.js`
- `server/src/utils/seedMoreData.js`
- `client/src/data/menuData.js`

## Coverage

**Requirements:** None enforced.

**View Coverage:**
- Not configured.

## Test Types

**Unit Tests:**
- Not implemented. High-value targets with zero external I/O:
  - `client/src/utils/formatters.js` (`formatCurrency`, `calculateItemUnitPrice`)
  - `client/src/utils/foodImages.js` (`getDishImageUrl` fallback order)
  - `client/src/redux/slices/cartSlice.js` (`cartKey` determinism and `selectCartTotals` coupon/GST math)
  - `server/src/middleware/errorHandler.js` (`CastError`, `ValidationError`, `11000`, `SyntaxError`, `500` production redaction)
  - `server/src/middleware/authMiddleware.js` (`protect`, `authorize`)

**Integration Tests:**
- Not implemented. Target routes via `app` from `server/src/server.js`:
  - `GET /api/health`
  - `POST /api/auth/login` and RBAC enforcement on staff/admin/kitchen/waiter routes
  - `POST /api/orders` (QR token validation, server-side price recalculation, `DiningSession` creation, Socket.IO `order:created` emission)
  - `PATCH /api/orders/:id/status` (valid stage transitions)

**E2E Tests:**
- Not used. `README.md` notes Phase 6 planned Postman API testing, responsiveness checks, and a security audit, which remain manual/unautomated.

## Common Patterns

**Async Testing:**
- Not detected (no test suite present). Use `async`/`await` with `supertest` (or Node's built-in `node:test` + `fetch`) against `app` imported from `server/src/server.js` with `NODE_ENV=test`.

**Error Testing:**
- Not detected. Verify controller rejections return `{ success: false, statusCode, message, errors }` matching `server/src/middleware/errorHandler.js` and `client/src/services/api.js` rejects with `Error(message)`.

---

*Testing analysis: 2026-12-15*
