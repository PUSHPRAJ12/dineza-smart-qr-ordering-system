# Codebase Concerns

**Analysis Date:** 2026-12-15

## Tech Debt

**Unused & Broken Legacy CommonJS Files:**
- Issue: Several server files use CommonJS (`require`/`module.exports`) inside an ESM package (`"type": "module"` in `server/package.json`), reference uninstalled dependencies (`cookie-parser`, `cloudinary`, `multer`), or import non-existent modules (`./middleware/errorMiddleware`, `../utils/api`).
- Files: `server/src/app.js`, `server/src/config/cloudinary.js`, `server/src/middleware/uploadMiddleware.js`
- Impact: Importing any of these files crashes at runtime with `ERR_REQUIRE_ESM` / `ReferenceError: require is not defined` or `ERR_MODULE_NOT_FOUND`.
- Fix approach: Remove these unused files or migrate them to ESM with proper dependencies and wired routes if image uploads are planned.

**Empty Stubs & Unused Modules:**
- Issue: Placeholder/unused files remain in both `server/` and `client/` alongside stale phase metadata (`phase: 'Phase 1 - Foundation'` in `server/src/server.js`).
- Files: `server/src/services/index.js` (empty `export {};` stub), `server/src/models/index.js` (unused barrel), `client/src/hooks/useHealthCheck.js` (unused hook)
- Impact: Adds dead surface area and confuses future contributors about where domain services and health polling belong.
- Fix approach: Delete unused stubs/hooks or extract controller business logic (e.g., billing/payment in `server/src/controllers/sessionController.js`) into `server/src/services/`.

**Orphaned Schema References:**
- Issue: Multiple Mongoose schemas define `restaurantId` with `ref: 'Restaurant'`, but no `Restaurant` model exists in `server/src/models/`.
- Files: `server/src/models/DiningSession.js` (line 6), `server/src/models/User.js` (line 10), `server/src/models/WaiterCall.js` (line 7)
- Impact: Calling `.populate('restaurantId')` will throw a `MissingSchemaError`; multi-tenant isolation is incomplete.
- Fix approach: Either implement a `Restaurant` model and tenant scoping across queries, or remove the unused `restaurantId` fields.

**Hardcoded Fallback & Configuration Data:**
- Issue: Restaurant identity, tax rates, promo coupons, menu catalog, default table numbers, UPI VPA, and admin reset target are hardcoded in source rather than stored in DB/config.
- Files:
  - `server/src/controllers/sessionController.js` (lines 10-15: `RESTAURANT_INFO` name, address, phone, GSTIN)
  - `server/src/controllers/orderController.js` (lines 13-16: `COUPONS` `TABLE10`/`WELCOME15`, line 139: 5% tax rate)
  - `server/src/utils/resetAdminPassword.js` (line 8: hardcoded `admin@example.com`)
  - `client/src/redux/slices/menuSlice.js` (lines 50-51) & `client/src/data/menuData.js` (fallback `CATEGORIES` and `MENU_ITEMS` with synthetic string IDs, only replaced when API returns `length > 0`)
  - `client/src/redux/slices/uiSlice.js` (lines 17, 32) & `client/src/pages/customer/CustomerHomePage.jsx` (line 157: default table `'T-04'`)
  - `client/src/redux/slices/cartSlice.js` (lines 4-7) & `client/src/pages/customer/CartPage.jsx` (lines 38, 43: duplicated `TABLE10`/`WELCOME15` coupon logic)
  - `client/src/pages/customer/BillPage.jsx` (line 96: hardcoded `pa=tabletap@upi`)
  - `client/src/utils/foodImages.js` (lines 1-48) & `client/src/pages/auth/LoginPage.jsx` (lines 10-11: hardcoded external Unsplash URLs)
- Impact: If the API returns an empty menu or fails, customers see synthetic dishes whose IDs do not match MongoDB records; restaurant branding, tax, and coupons require code edits and duplicate client/server logic.
- Fix approach: Move restaurant settings, tax, and coupons into MongoDB/config endpoints, remove `menuData.js` auto-seeding from `menuSlice.js`, and require explicit table/QR selection instead of `'T-04'`.

**Monolithic UI Pages & Controllers:**
- Issue: Several pages and controllers combine state, socket subscriptions, modals, and rendering in single large files (380-500+ lines).
- Files: `client/src/pages/customer/BillPage.jsx` (504 lines), `client/src/pages/admin/MenuManagementPage.jsx` (479 lines), `client/src/pages/admin/AdminDashboardPage.jsx` (462 lines), `client/src/pages/customer/CustomerHomePage.jsx` (421 lines), `client/src/pages/admin/TableManagementPage.jsx` (414 lines), `client/src/pages/waiter/WaiterDashboardPage.jsx` (399 lines), `server/src/controllers/sessionController.js` (388 lines)
- Impact: High cognitive load, tight coupling between UI and Socket.IO/API logic, and higher regression risk on edits.
- Fix approach: Split page sub-views/modals into feature components and extract billing/payment state transitions from `sessionController.js` into service modules.

## Known Bugs

**Order Code Collision Risk (`ORD-XXXX`):**
- Symptoms: Order creation intermittently fails with HTTP 409 (`A record with this orderCode already exists`).
- Files: `server/src/controllers/orderController.js` (line 143), `server/src/models/Order.js` (line 31)
- Trigger: `orderCode` is generated via `Math.floor(1000 + Math.random() * 9000)` (only 9,000 values) with a `unique: true` MongoDB index and no collision retry.
- Workaround: None; birthday-paradox collision probability reaches ~50% after ~112 orders.

**Customer Order Tracking Exposes Staff Action & Leaks Global Orders:**
- Symptoms: `client/src/App.jsx` (line 36) dispatches `fetchOrders()` on startup for all visitors, `client/src/redux/slices/orderSlice.js` (lines 96-98) sets `latestOrderId` to the first order returned, and `client/src/pages/customer/OrderTrackingPage.jsx` (lines 71-83) renders a `"Simulate Next Stage"` button calling `advanceOrderStatusAsync` while immediately showing a success toast even though `PATCH /api/orders/:id/status` fails with 401 for unauthenticated customers.
- Files: `client/src/App.jsx`, `client/src/redux/slices/orderSlice.js`, `client/src/pages/customer/OrderTrackingPage.jsx`
- Trigger: Visiting `/track` without placing an order displays another guest's order; clicking `"Simulate Next Stage"` produces a false-positive toast.
- Workaround: Remove the demo button and scope customer order fetching to verified table/session orders.

**Shared Socket Listener Clobbering in Waiter Dashboard:**
- Symptoms: Unmounting `WaiterDashboardPage` removes *all* `bill:requested` listeners on the shared `socketInstance`, breaking any other mounted component listening to `bill:requested`.
- Files: `client/src/pages/waiter/WaiterDashboardPage.jsx` (lines 82-96), `client/src/services/socket.js`
- Trigger: `socket.off('bill:requested')` is called without passing the handler function reference.
- Workaround: Store the callback in a named variable and pass it to both `socket.on` and `socket.off`.

## Security Considerations

**Unauthenticated Menu, Order, Table, and Session Endpoints:**
- Risk: Multiple mutating and PII-bearing routes lack `protect` / `authorize` middleware or table `qrToken` validation:
  - `POST /api/categories`, `DELETE /api/categories/:id` (`server/src/routes/categoryRoutes.js` lines 11-12) and `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` (`server/src/routes/productRoutes.js` lines 12-14) allow anyone to alter or delete the entire menu.
  - `GET /api/orders` (`server/src/routes/orderRoutes.js` line 11) returns all orders (customer names, phone numbers, tables, totals) unauthenticated.
  - `GET /api/tables` (`server/src/routes/tableRoutes.js` line 16; `server/src/controllers/tableController.js` lines 53-63) returns all tables including every table's `qrToken` unauthenticated, defeating QR physical-presence checks.
  - `GET /api/sessions/:id`, `GET /api/sessions/:id/bill`, `POST /api/sessions/:id/request-bill`, and `POST /api/sessions/:id/payment` (`server/src/routes/sessionRoutes.js` lines 20-33) do not verify staff JWT or table `qrToken`.
- Files: `server/src/routes/categoryRoutes.js`, `server/src/routes/productRoutes.js`, `server/src/routes/orderRoutes.js`, `server/src/routes/tableRoutes.js`, `server/src/routes/sessionRoutes.js`, `server/src/controllers/tableController.js`
- Current mitigation: Frontend `<ProtectedRoute>` guards staff UI routes only; backend routes remain exposed.
- Recommendations: Require `protect` + `authorize('admin')` on category/product mutations and `GET /api/tables`; require staff auth or table/session token scoping on `GET /api/orders` and session routes.

**Client-Trusting UPI Payment Verification:**
- Risk: `sessionController.js` returns `upiReference` in `buildBillPayload` (`GET /api/sessions/:id`, `GET /api/sessions/:id/bill`, and payment initiation) and `processSessionPayment` (`action === 'verify'`) marks the session `'paid'` if the caller echoes back `upiReference` and does not pass `simulateFail: true`. Anyone who reads a session can self-mark any bill as paid without real payment.
- Files: `server/src/controllers/sessionController.js` (lines 100, 371-405), `client/src/pages/customer/BillPage.jsx` (lines 154-162)
- Current mitigation: None (simulated flow).
- Recommendations: Integrate a server-verified payment gateway webhook (e.g., Razorpay/Stripe/UPI PSP signature verification) or restrict payment confirmation to authenticated staff (`admin`/`waiter`).

**Hardcoded JWT Fallback Secret & Missing Login Rate Limiter:**
- Risk: `env.jwtSecret` falls back to `'tabletap_dev_jwt_secret_change_in_prod'` if `JWT_SECRET` is unset, allowing token forgery in misconfigured deployments. `/api/auth/login` shares the global 400 requests / 15 min limiter with no brute-force protection.
- Files: `server/src/config/env.js` (line 10), `server/src/server.js` (lines 45-51), `server/src/routes/authRoutes.js` (line 7)
- Current mitigation: `apiLimiter` caps all `/api` traffic at 400 req / 15 min.
- Recommendations: Fail startup in production when `JWT_SECRET` is missing, and add a strict per-IP/account rate limiter on `POST /api/auth/login`.

**Unauthenticated Socket.IO Room Joins & Broad CORS Regex:**
- Risk: `socket.on('join:table', ...)` lets any unauthenticated client subscribe to any `table:<NUMBER>` room (receiving live bills, orders, and waiter calls) without checking `qrToken`. Both HTTP and Socket.IO CORS allow any `https://*.trycloudflare.com` subdomain and any `192.168.*` / `10.*` origin; Vite dev server also configures `allowedHosts: true` and `host: true`.
- Files: `server/src/sockets/index.js` (lines 14-29, 54-58), `server/src/server.js` (lines 20-37), `client/vite.config.js` (lines 7-9)
- Current mitigation: Staff rooms (`role:*`, `user:*`) require a valid JWT on handshake.
- Recommendations: Validate `qrToken` (or staff JWT) before `socket.join('table:...')` and restrict CORS origins via explicit `CLIENT_URL` allowlists in production.

**Network/DB URI Exposure in Health & Seed Scripts:**
- Risk: Public `GET /api/health` exposes the host's LAN IP (`lanIp: getLanIp()`), and `seedData.js` prints `env.mongoUri` (which may contain DB credentials) to stdout.
- Files: `server/src/controllers/healthController.js` (lines 20-36), `server/src/utils/seedData.js` (line 346)
- Current mitigation: None.
- Recommendations: Remove `network.lanIp` from unauthenticated `/api/health` (or gate behind admin auth) and redact credentials before logging `mongoUri`.

## Performance Bottlenecks

**Oversized Single Frontend Bundle (>500 kB Warning):**
- Problem: Running `npm run build` in `client/` emits a Rollup/Vite chunk-size warning (`(!) Some chunks are larger than 500 kB after minification`): `dist/assets/index-wOowfBLJ.js` is `715.96 kB` (`226.16 kB` gzipped).
- Files: `client/src/App.jsx` (lines 10-25), `client/vite.config.js`
- Cause: `App.jsx` eagerly imports all customer, admin, kitchen, and waiter pages plus `framer-motion`, `lucide-react`, `qrcode`, and `socket.io-client` into a single entry chunk with no `React.lazy()` route splitting or `manualChunks` configuration.
- Improvement path: Lazy-load `/admin/*`, `/kitchen`, `/waiter`, and `/bill` routes with `React.lazy()` + `<Suspense>`, and configure `build.rollupOptions.output.manualChunks` in `client/vite.config.js` for vendor splitting.

**Unbounded List Queries Without Pagination:**
- Problem: `listOrders`, `listProducts`, `listSessions`, `listWaiterCalls`, and `listFeedback` execute `.find(...).sort(...)` without `limit` or pagination, while `listSessions` populates full `orders` documents.
- Files: `server/src/controllers/orderController.js` (line 26), `server/src/controllers/productController.js` (line 281), `server/src/controllers/sessionController.js` (lines 178-182), `server/src/controllers/waiterCallController.js` (line 68), `server/src/controllers/feedbackController.js` (line 39)
- Cause: Full-collection reads returned on initial load (`App.jsx` fetches all orders and products on mount).
- Improvement path: Add pagination/date-range filters and status query scoping (`?status=placed,preparing,ready`) for live boards.

## Fragile Areas

**Billing & Session State Machine (`sessionController.js`):**
- Files: `server/src/controllers/sessionController.js`, `server/src/controllers/orderController.js` (lines 60-83, 156-162)
- Why fragile: Non-atomic read-modify-write sequences (`session.orders.push(order._id)` followed by `recalculateSessionBilling`), `buildBillPayload` mutating/saving `session.billing` on read-only `GET /sessions/:id` and `GET /sessions/:id/bill` requests, and concurrent `startSession` / `createOrder` calls risking duplicate active sessions per table.
- Safe modification: Use MongoDB atomic updates or transactions and a partial unique index on `DiningSession` (`{ tableId: 1 }` where `status !== 'closed'`); keep `GET` endpoints side-effect-free.

**Menu & Cart Client-Server Coupling:**
- Files: `client/src/redux/slices/menuSlice.js`, `client/src/redux/slices/cartSlice.js`, `server/src/controllers/orderController.js` (lines 95-98)
- Why fragile: `orderController.js` falls back to `Product.findOne({ name: reqItem.name })` if `dishId` is not a valid ObjectId (supporting synthetic `menuData.js` IDs), and `menuSlice.js` silently keeps static `MENU_ITEMS` if the DB returns 0 items.
- Safe modification: Remove static menu fallback data and enforce valid ObjectId product references.

## Scaling Limits

**Single-Process In-Memory Socket.IO & Rate Limiter:**
- Current capacity: Single Node.js process (`server/src/server.js`) using default in-memory Socket.IO adapter and in-memory `express-rate-limit` store.
- Limit: Horizontal scaling (>1 server instance) breaks Socket.IO room broadcasts (`io.to('role:kitchen')`, `io.to('table:...')`) and splits rate-limit counters.
- Scaling path: Add `@socket.io/redis-adapter` and a Redis store for `express-rate-limit` before running multiple instances.

## Dependencies at Risk

**Outdated/Unreferenced Server Packages & Large Client Motion Dependency:**
- Risk: `client/package.json` depends on `framer-motion` `^15.0.2` (actually resolved/bundled across 2,250 Vite modules contributing heavily to the `715.96 kB` bundle); `server/src/app.js`, `cloudinary.js`, and `uploadMiddleware.js` reference packages (`cookie-parser`, `cloudinary`, `multer`) absent from `server/package.json`.
- Impact: Build bloat on client; broken dead modules on server.
- Migration plan: Prune dead CommonJS files on server; code-split or switch to `LazyMotion` (`domAnimation`) in `client/`.

## Missing Critical Features

**No Automated Server Startup Env Validation:**
- Problem: `server/src/config/db.js` (lines 9-15, 37-40) allows the server to boot without a valid `MONGO_URI` in non-production environments, and `server/src/config/env.js` silently supplies a weak `JWT_SECRET` default.
- Blocks: Fail-fast deployment verification; every controller must repeatedly call `ensureDb()` at request time.

## Test Coverage Gaps

**Zero Automated Tests Across Entire Codebase:**
- What's not tested: All backend controllers/routes/middleware (`auth`, `orders`, `sessions`, `tables`, `waiterCalls`, `products`, `categories`, `feedback`), Socket.IO room authorization and events, Redux slices (`authSlice`, `cartSlice`, `menuSlice`, `orderSlice`, `uiSlice`), and all React pages/checkout/billing flows.
- Files: `server/package.json` (no test script or test runner), `client/package.json` (no test script or test runner), 0 `*.test.*` or `*.spec.*` files in repo.
- Risk: Security regressions (missing auth middleware), billing calculation errors, order-code collisions, and broken checkout/socket flows go undetected.
- Priority: High

---

*Concerns audit: 2026-12-15*
