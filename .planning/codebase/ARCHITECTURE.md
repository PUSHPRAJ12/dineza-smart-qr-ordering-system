<!-- refreshed: 2026-12-15 -->
# Architecture

**Analysis Date:** 2026-12-15

## System Overview

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Client SPA (React 18 + Vite)                      │
├──────────────────────┬───────────────────────┬────────────────────────────┤
│   Customer Portal    │   Staff Consoles      │   Kitchen Display (KDS)    │
│ `client/src/layouts/ │ `client/src/pages/    │ `client/src/layouts/       │
│  CustomerLayout.jsx` │  admin/*`, `waiter/*` │  KitchenLayout.jsx`        │
└──────────┬───────────┴───────────┬───────────┴─────────────┬──────────────┘
           │                       │                         │
           ▼                       ▼                         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│               Redux Toolkit Store + Service / Socket Client               │
│     `client/src/redux/store.js`, `client/src/services/api.js`, `socket.js`│
└──────────────────────┬───────────────────────────────┬────────────────────┘
                       │ HTTP (/api/*)                 │ WebSocket (/socket.io)
                       ▼                               ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                 Express API + Socket.IO Server (Node ESM)                 │
│           `server/src/server.js`, `server/src/routes/index.js`,           │
│           `server/src/controllers/*`, `server/src/sockets/index.js`       │
└──────────────────────────────────┬────────────────────────────────────────┘
                                   │ Mongoose ODM
                                   ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                         MongoDB Atlas Database                            │
│    `server/src/config/db.js`, `server/src/models/*` (8 Mongoose models)   │
└───────────────────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Client Root & Router | Bootstraps initial data, binds global order Socket.IO listeners, defines role-based routes | `client/src/App.jsx` |
| Redux Store | Centralizes `auth`, `cart`, `menu`, `orders`, and `ui` client state | `client/src/redux/store.js` |
| HTTP API Client | Attaches `Bearer` JWT from `sessionStorage` and unwraps `response.data` envelopes | `client/src/services/api.js` |
| Socket Client | Manages singleton Socket.IO connection with dynamic JWT auth re-handshake | `client/src/services/socket.js` |
| Role Route Guard | Enforces authenticated staff roles (`admin`, `kitchen`, `waiter`) on protected routes | `client/src/components/ProtectedRoute.jsx` |
| API Entry & Middleware | Configures `helmet`, dynamic LAN/Tunnel `cors`, rate limiting, `/api` mount, and HTTP+WS server | `server/src/server.js` |
| Route Aggregator | Mounts 9 domain routers under `/api` | `server/src/routes/index.js` |
| Auth & RBAC Middleware | Verifies JWT tokens (`protect`) and enforces role allowlists (`authorize`) | `server/src/middleware/authMiddleware.js` |
| Domain Controllers | Execute request validation, server-side pricing, session billing, and Socket.IO broadcasts | `server/src/controllers/*` |
| Socket.IO Server | Authenticates staff sockets into `role:*`/`user:*` rooms and subscribes customers to `table:*` rooms | `server/src/sockets/index.js` |
| Mongoose Models | Define schemas, indexes, password hashing hooks, and entity relationships | `server/src/models/*` |

## Pattern Overview

**Overall:** Two-tier Client-Server Monolith with REST + Real-Time Event Push (MVC/Controller-heavy backend paired with a Redux-backed React SPA).

**Key Characteristics:**
- **Role-Segmented Multi-Portal SPA:** One React codebase serves anonymous QR dine-in/takeaway guests (`CustomerLayout`), kitchen staff (`KitchenLayout`), waiters (`WaiterDashboardPage`), and admins (`AdminLayout`).
- **Controller-Centric Backend:** `server/src/services/index.js` is an empty placeholder; business logic lives directly inside `server/src/controllers/*` alongside Mongoose model queries.
- **Session-Aggregated Dining & Billing:** Multiple `Order` documents during a table's visit roll up into a single `DiningSession` document (`server/src/models/DiningSession.js`) for consolidated invoicing and Cash/UPI settlement.
- **Event-Driven Real-Time Sync:** REST mutations trigger `io.to(...).emit(...)` updates from controllers via `req.app.get('io')` to synchronize KDS boards, waiter dashboards, admin billing, and customer order/bill views.

## Layers

**Client Presentation Layer (Layouts & Pages):**
- Purpose: Render role-specific shells, navigation, modals, and pages.
- Location: `client/src/layouts/*`, `client/src/pages/*`, `client/src/components/*`
- Contains: `CustomerLayout.jsx`, `AdminLayout.jsx`, `KitchenLayout.jsx`, domain pages under `pages/customer/`, `pages/admin/`, `pages/kitchen/`, `pages/waiter/`, `pages/auth/`.
- Depends on: Redux selectors/thunks (`client/src/redux/slices/*`) and service modules (`client/src/services/*`).
- Used by: `client/src/App.jsx` via React Router v7 `<Routes>`.

**Client State & Service Layer:**
- Purpose: Manage client-side cart, menu fallback cache, active QR table session, auth JWT, and API/Socket communication.
- Location: `client/src/redux/*`, `client/src/services/*`
- Contains: `store.js`, 5 Redux Toolkit slices (`authSlice.js`, `cartSlice.js`, `menuSlice.js`, `orderSlice.js`, `uiSlice.js`), `api.js`, `socket.js`, and 7 domain service wrappers.
- Depends on: `axios`, `socket.io-client`, `sessionStorage` (`tabletap_token`), and static fallback data in `client/src/data/menuData.js`.
- Used by: `client/src/App.jsx`, layouts, pages, and modals.

**Server HTTP & Middleware Layer:**
- Purpose: Enforce security headers, CORS, JSON parsing, rate limiting (`400` req / 15 min on `/api`), JWT authentication, and centralized error formatting.
- Location: `server/src/server.js`, `server/src/middleware/*`, `server/src/routes/*`
- Contains: `authMiddleware.js` (`protect`, `authorize`), `errorHandler.js` (`notFoundHandler`, `errorHandler`), and 9 route files under `server/src/routes/`.
- Depends on: `server/src/config/env.js`, `server/src/models/User.js`, `server/src/controllers/*`.
- Used by: Express HTTP server in `server/src/server.js`.

**Server Domain & Data Layer:**
- Purpose: Validate requests, compute authoritative prices/totals, manage dining session state machines, emit Socket.IO events, and persist to MongoDB Atlas.
- Location: `server/src/controllers/*`, `server/src/models/*`, `server/src/sockets/index.js`
- Contains: 9 controllers, 8 Mongoose schemas (`Category`, `Product`, `Table`, `User`, `DiningSession`, `Order`, `WaiterCall`, `Feedback`), and Socket.IO room initialization.
- Depends on: `mongoose`, `bcryptjs`, `jsonwebtoken`, `socket.io`, `server/src/utils/*`.
- Used by: `server/src/routes/*` and `server/src/server.js`.

## Data Flow

### Primary Request Path: QR Dine-In Order Lifecycle

1. Customer scans a table QR URL `/table/:tableId?token=...` handled by `CustomerHomePage` (`client/src/pages/customer/CustomerHomePage.jsx:44-138`), which calls `GET /api/tables/verify` and stores `activeTableNumber` and `qrToken` in `uiSlice` (`client/src/redux/slices/uiSlice.js`).
2. `App.jsx` (`client/src/App.jsx:35-42`) preloads categories, products, and orders on mount (`menuSlice` initializes with `client/src/data/menuData.js` and switches to DB records when `fetchCategories`/`fetchProducts` succeed).
3. Customer customizes dishes into `cartSlice` (`client/src/redux/slices/cartSlice.js`) and submits checkout via `CheckoutPage` (`client/src/pages/customer/CheckoutPage.jsx:45-81`), dispatching `createOrderAsync` -> `POST /api/orders`.
4. `orderController.createOrder` (`server/src/controllers/orderController.js:30-179`) verifies the table's `qrToken` and `status === 'active'`, finds or creates an open `DiningSession`, recalculates item prices and 5% GST server-side from `Product` documents, persists the `Order`, appends it to `DiningSession.orders`, and calls `recalculateSessionBilling`.
5. `orderController.createOrder` emits `order:created` to `role:admin`, `role:kitchen`, `role:waiter` and `order:added-to-session` to `role:admin` and `table:${tableNumber}` (`server/src/controllers/orderController.js:164-176`).
6. `App.jsx` (`client/src/App.jsx:44-57`) receives `order:created` / `order:statusChanged` via Socket.IO and updates `orderSlice` (`upsertOrderFromSocket`), keeping `KitchenBoardPage`, `OrdersPage`, `WaiterDashboardPage`, and `OrderTrackingPage` synchronized in real time.

### Secondary Flow: Consolidated Session Billing & Settlement

1. `BillPage` (`client/src/pages/customer/BillPage.jsx:41-87`) fetches `GET /api/sessions/active-by-table` (or `/api/sessions/:id/bill`), joins `table:${tableNumber}` via `socket.emit('join:table', tableNum)`, and listens for session/payment socket events.
2. Customer requests final bill (`POST /api/sessions/:id/request-bill` -> `bill:requested`) or selects Cash/UPI (`POST /api/sessions/:id/payment`).
3. For UPI, `processSessionPayment` (`server/src/controllers/sessionController.js:371-421`) generates `upiReference` (`TT-...`) which `BillPage` encodes into a client-side QR via `qrcode` (`client/src/pages/customer/BillPage.jsx:89-104`), then verifies via `action: 'verify'`.
4. For Cash, `WaiterDashboardPage` or `BillingManagementPage` calls `POST /api/sessions/:id/payment` with `action: 'confirm_cash'` (protected by `protect` + `authorize('admin', 'waiter')`), transitioning `DiningSession.status` to `paid` and emitting `payment:completed`, after which staff can close the session (`POST /api/sessions/:id/close`).

### Secondary Flow: Waiter Call Dispatch

1. Customer opens `CallWaiterModal` (`client/src/components/customer/CallWaiterModal.jsx`), joins `table:${activeTable}`, and posts to `POST /api/waiter-calls` with `tableNumber` and `qrToken`.
2. `waiterCallController.createWaiterCall` (`server/src/controllers/waiterCallController.js:15-60`) verifies table QR, blocks duplicate `pending` calls per table (`409`), persists `WaiterCall`, and emits `waiter-call:created` / `waiter-call:assigned` to `role:admin`, `user:${assignedWaiterId}` (or `role:waiter`), and `table:${tableNumber}`.
3. Waiter accepts/completes/cancels calls from `WaiterDashboardPage` (`client/src/pages/waiter/WaiterDashboardPage.jsx`) via `/api/waiter-calls/:id/{accept,complete,cancel}`.

**State Management:**
- Global Redux state (`client/src/redux/store.js`) holds `auth` (JWT persisted in `sessionStorage` under `tabletap_token`), `cart` (in-memory only), `menu` (DB-synced with static `menuData.js` initial seed), `orders` (all orders + socket upserts), and `ui` (`activeTableNumber` defaulting to `'T-04'`, `qrToken`, `cartDrawerOpen`, `toast`).
- Page-local state (`useState`) holds transient data in `BillingManagementPage`, `WaiterDashboardPage`, `TableManagementPage`, `StaffManagementPage`, and `MenuManagementPage`.

## Key Abstractions

**Standardized API Envelope & Async Wrapper:**
- Purpose: Uniform JSON responses (`{ statusCode, success, message, data }`) and centralized error propagation.
- Examples: `server/src/utils/ApiResponse.js`, `server/src/utils/ApiError.js`, `server/src/utils/asyncHandler.js`
- Pattern: Every controller wraps handlers in `asyncHandler(...)`, throws `new ApiError(status, message)`, and responds with `new ApiResponse(status, data, message)`.

**DiningSession State Machine:**
- Purpose: Aggregates multiple table orders into a single customer visit, invoice, and payment record.
- Examples: `server/src/models/DiningSession.js`, `server/src/controllers/sessionController.js`
- Pattern: Status transitions `active -> bill_requested -> bill_generated -> payment_pending -> paid -> closed`, with `recalculateSessionBilling` recomputing totals from referenced `Order` documents.

**Socket.IO Room Topology:**
- Purpose: Scopes broadcasts to staff roles, individual waiters, and physical dining tables.
- Examples: `server/src/sockets/index.js`, `client/src/services/socket.js`
- Pattern: Authenticated connections join `user:${_id}` and `role:${role}`; unauthenticated customer clients stay connected and emit `join:table` to join `table:${TABLE}`.

**Client Normalization & Static Fallback:**
- Purpose: Normalizes MongoDB `_id` / `orderCode` / populated `categoryId` shapes for UI components and provides offline/unconnected menu fallback.
- Examples: `client/src/redux/slices/menuSlice.js`, `client/src/redux/slices/orderSlice.js`
- Pattern: `normalizeProduct`, `normalizeCategory`, and `normalizeOrder` map backend documents to consistent `.id` fields on thunk fulfillment and socket events.

## Entry Points

**Client Entry:**
- Location: `client/src/main.jsx` -> `client/src/App.jsx`
- Triggers: Browser load on Vite dev server (`:5173`, proxying `/api` and `/socket.io` to `:5000` via `client/vite.config.js`) or built `client/dist/index.html`.
- Responsibilities: Mounts Redux `<Provider>`, initializes `<MotionConfig>`, fetches initial menu/orders/auth profile, opens Socket.IO listener, and renders React Router tree.

**Server Entry:**
- Location: `server/src/server.js`
- Triggers: `npm run dev` (`nodemon src/server.js`) or `npm start` (`node src/server.js`), gated by `isDirectExecution` (`server/src/server.js:85-91`).
- Responsibilities: Connects to MongoDB Atlas (`connectDB`), creates HTTP server, attaches Socket.IO (`initSocketServer`), stores `io` on Express `app`, and listens on `env.port` (`5000`).

**CLI Utility Scripts:**
- Location: `server/src/utils/createAdmin.js`, `server/src/utils/resetAdminPassword.js`, `server/src/utils/seedData.js`, `server/src/utils/seedMoreData.js`
- Triggers: Direct `node src/utils/<script>.js` execution.
- Responsibilities: Provision admin accounts, reset passwords, and seed categories, products, tables, and sample orders.

## Architectural Constraints

- **Single-Process Node Event Loop & In-Memory Socket Rooms:** `server/src/sockets/index.js` uses Socket.IO's default in-memory adapter; horizontal scaling across processes would require a Redis adapter.
- **Module-Level Socket Singleton:** `client/src/services/socket.js` keeps a mutable module-level `socketInstance` that tears down and reconnects whenever the `auth.token` changes.
- **Development-Friendly DB Degradation:** `server/src/config/db.js:35-41` only exits on DB connection failure when `NODE_ENV === 'production'`; in development, controllers guard each request with `ensureDb()` returning `503`.
- **Vite Dev Proxy Assumption:** `client/vite.config.js` proxies `/api` and `/socket.io` to `http://localhost:5000`, while `server/src/server.js` and `server/src/sockets/index.js` whitelist `env.clientUrl`, local LAN IPs (`192.168.*`, `10.*`), and `*.trycloudflare.com` origins via CORS.

## Anti-Patterns

### Unprotected Mutating Catalog Routes

**What happens:** `POST /api/categories`, `DELETE /api/categories/:id`, `POST /api/products`, `PUT /api/products/:id`, and `DELETE /api/products/:id` lack `protect` and `authorize('admin')` middleware (`server/src/routes/categoryRoutes.js:10-12`, `server/src/routes/productRoutes.js:11-14`), and `GET /api/orders` (`server/src/routes/orderRoutes.js:11`) exposes all orders publicly without auth or table scoping.
**Why it's wrong:** Any unauthenticated client can mutate menu categories/products or read all restaurant orders across tables.
**Do this instead:** Apply `protect, authorize('admin')` to catalog write routes (matching `server/src/routes/tableRoutes.js:17-19` and `server/src/routes/authRoutes.js:9-11`), and scope `GET /api/orders` by staff role or verified table/session.

### Legacy CommonJS Scaffold Files Left in ESM Server

**What happens:** `server/src/app.js`, `server/src/config/cloudinary.js`, and `server/src/middleware/uploadMiddleware.js` use CommonJS `require`/`module.exports` and reference missing modules (`./middleware/errorMiddleware`, `../utils/api`) and uninstalled packages (`cookie-parser`, `cloudinary`, `multer`), while `server/package.json` enforces `"type": "module"`.
**Why it's wrong:** Importing any of these files at runtime will throw ESM/module-not-found errors and misleads contributors about the active Express entry (`server/src/server.js`) and middleware (`server/src/middleware/errorHandler.js`).
**Do this instead:** Route all server changes through `server/src/server.js` and `server/src/routes/index.js`, and remove or migrate legacy CommonJS files to ESM if image uploads are later added.

### Duplicated Coupon & Tax Business Rules + Unused Thunk

**What happens:** Discount coupon definitions (`TABLE10`, `WELCOME15`) and 5% GST rounding are duplicated across `client/src/redux/slices/cartSlice.js:4-7,108-111` and `server/src/controllers/orderController.js:13-16,135-140`; additionally, `verifyTableQrAsync` is defined in `client/src/redux/slices/uiSlice.js:4-14` while `CustomerHomePage` (`client/src/pages/customer/CustomerHomePage.jsx:98-116`) calls `api.get('/tables/verify')` directly and dispatches `setQrSession`.
**Why it's wrong:** Coupon or tax changes require synchronized edits across client and server, and bypassing `verifyTableQrAsync` leaves `ui.qrStatus` (`verifying`/`invalid`) unused on the primary QR landing route.
**Do this instead:** Dispatch `verifyTableQrAsync` from `CustomerHomePage` to keep QR verification state centralized in `uiSlice`, and treat `orderController.js` as the single source of truth for pricing/discounts (optionally exposing a quote/validation endpoint).

### Client-Side Status Simulation Exposed to Customers

**What happens:** `OrderTrackingPage` (`client/src/pages/customer/OrderTrackingPage.jsx:71-83`) renders a `Simulate Next Stage` button that dispatches `advanceOrderStatusAsync`, which hits `PATCH /api/orders/:id/status` (`protect, authorize('admin', 'kitchen', 'waiter')`).
**Why it's wrong:** For unauthenticated customers this triggers a guaranteed `401` API failure while still showing a misleading success toast (`Order ... updated`) immediately on click.
**Do this instead:** Gate staff status-advancement controls to authenticated staff views (`KitchenBoardPage.jsx`, `OrdersPage.jsx`, `WaiterDashboardPage.jsx`) and await thunk resolution before showing success toasts.

## Error Handling

**Strategy:** Fail-fast throwing with `ApiError` on the backend, translated into uniform JSON by `errorHandler.js`; client Axios interceptor normalizes errors to `Error(message)` and Redux thunks surface `rejectWithValue` payloads or UI toasts.

**Patterns:**
- **Mongoose & JSON Normalization:** `server/src/middleware/errorHandler.js:20-56` maps `CastError` -> `400`, `ValidationError` -> `400` with field list, Mongo duplicate key `11000` -> `409`, and malformed JSON -> `400`, hiding 500 stack traces outside `development`.
- **Database Readiness Guard:** Controllers define local `ensureDb()` helpers checking `mongoose.connection.readyState !== 1` and throwing `503`.
- **Axios Response Unwrapping:** `client/src/services/api.js:19-28` returns `response.data` directly on success and rejects with `new Error(serverMessage)` on failure.

## Cross-Cutting Concerns

**Logging:** HTTP request logging via `morgan('dev')` in non-test environments (`server/src/server.js:41-43`), console diagnostics for DB/server lifecycle (`server/src/config/db.js`, `server/src/server.js`), and development error logging in `server/src/middleware/errorHandler.js:76-78`.
**Validation:** Hand-rolled inline validation in controllers (most thoroughly in `server/src/controllers/productController.js` and `categoryController.js` with field allowlists and type parsers; basic presence/enum checks in `orderController.js`, `sessionController.js`, `authController.js`) plus Mongoose schema constraints; no schema validation library (e.g., Zod/Joi) is used.
**Authentication:** Stateless JWT (`jsonwebtoken`, default `7d` expiry) signed on `/api/auth/login` (`bcryptjs` password hash comparison in `User`), stored client-side in `sessionStorage` (`tabletap_token`), sent via `Authorization: Bearer <token>` and Socket.IO `handshake.auth.token`, and verified against active `User` records in `protect` (`server/src/middleware/authMiddleware.js`) and `initSocketServer` (`server/src/sockets/index.js`). Customers do not log in; dine-in actions (`createOrder`, `createWaiterCall`, `getActiveSessionByTable`) authenticate via table-specific `qrToken` values stored on `Table`.

---

*Architecture analysis: 2026-12-15*
