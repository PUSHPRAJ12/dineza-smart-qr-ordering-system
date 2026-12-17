# Codebase Structure

**Analysis Date:** 2026-12-15

## Directory Layout

```text
smart-qr-ordering/
├── .gitignore
├── CHATGPT_HANDOFF.md
├── README.md
├── client/                             # React 18 + Vite 6 + Tailwind v4 SPA
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js                  # Dev server (:5173) & /api + /socket.io proxy
│   ├── dist/                           # Generated Vite production bundle
│   └── src/
│       ├── App.jsx                     # Router, global fetches, Socket.IO order listeners
│       ├── index.css                   # Tailwind v4 & custom theme tokens
│       ├── main.jsx                    # ReactDOM root + Redux Provider
│       ├── assets/                     # Static SVG assets (`logo.svg`)
│       ├── components/                 # Shared UI primitives & customer widgets
│       │   ├── customer/               # Customer-specific modals, cards, drawers
│       │   └── motion/                 # Framer Motion wrappers (`MotionPrimitives.jsx`)
│       ├── data/                       # Static fallback menu (`menuData.js`)
│       ├── hooks/                      # Custom React hooks (`useHealthCheck.js`)
│       ├── layouts/                    # Role-specific page shells (Customer, Admin, Kitchen)
│       ├── pages/                      # Route views grouped by portal/role
│       │   ├── admin/                  # Restaurant management console pages
│       │   ├── auth/                   # Staff login page
│       │   ├── customer/               # Guest QR menu, cart, checkout, tracking, bill
│       │   ├── kitchen/                # Kitchen Display System (KDS) board
│       │   └── waiter/                 # Waiter dashboard & call/bill management
│       ├── redux/                      # Redux Toolkit store & domain slices
│       │   └── slices/
│       ├── services/                   # Axios client, API modules, Socket.IO singleton
│       └── utils/                      # Currency, pricing, and image helpers
└── server/                             # Node ESM + Express 4 + Mongoose 8 + Socket.IO 4 API
    ├── .env                            # Local environment secrets (do not read/commit)
    ├── .env.example                    # Environment variable template
    ├── package.json
    └── src/
        ├── server.js                   # Active ESM app setup, middleware, HTTP + WS startup
        ├── app.js                      # Legacy CommonJS app scaffold (unused)
        ├── config/                     # Env loader, MongoDB connection, legacy cloudinary
        ├── controllers/                # Route handlers & Socket.IO event emitters
        ├── middleware/                 # JWT auth, error handler, legacy upload middleware
        ├── models/                     # Mongoose schemas & barrel export
        ├── routes/                     # Express routers mounted at `/api`
        ├── services/                   # Placeholder directory (`index.js`)
        ├── sockets/                    # Socket.IO server & room membership setup
        └── utils/                      # `ApiResponse`, `ApiError`, `asyncHandler`, CLI seed scripts
```

## Directory Purposes

**`client/src/layouts/`:**
- Purpose: Top-level layout shells with persistent navigation, role actions, and `<Outlet />` transitions.
- Contains: `CustomerLayout.jsx` (header nav, table badge, cart drawer, waiter call modal, mobile sticky cart bar), `AdminLayout.jsx` (sidebar console nav + mobile drawer), `KitchenLayout.jsx` (KDS header with active ticket badge).

**`client/src/pages/`:**
- Purpose: Route-level screen components organized by user role.
- Key files:
  - `client/src/pages/customer/`: `CustomerHomePage.jsx`, `MenuPage.jsx`, `ProductDetailPage.jsx`, `CartPage.jsx`, `CheckoutPage.jsx`, `OrderTrackingPage.jsx`, `BillPage.jsx`
  - `client/src/pages/admin/`: `AdminDashboardPage.jsx`, `MenuManagementPage.jsx`, `OrdersPage.jsx`, `BillingManagementPage.jsx`, `TableManagementPage.jsx`, `StaffManagementPage.jsx`
  - `client/src/pages/kitchen/`: `KitchenBoardPage.jsx`
  - `client/src/pages/waiter/`: `WaiterDashboardPage.jsx`
  - `client/src/pages/auth/`: `LoginPage.jsx`

**`client/src/components/`:**
- Purpose: Reusable UI primitives and feature-specific subcomponents.
- Contains:
  - Core primitives (`index.js` barrel): `Badge.jsx`, `Button.jsx`, `Card.jsx`, `EmptyState.jsx`, `FoodImage.jsx`, `Input.jsx`, `Loader.jsx`, `Modal.jsx`, `Select.jsx`, `StatusBadge.jsx`
  - Standalone app components: `ProtectedRoute.jsx`, `Toast.jsx`
  - `client/src/components/customer/`: `CallWaiterModal.jsx`, `CartDrawer.jsx`, `DishCard.jsx`, `FeedbackModal.jsx`, `OrderTimeline.jsx`, `ProductCustomizeModal.jsx`, `VegIndicator.jsx`
  - `client/src/components/motion/`: `MotionPrimitives.jsx`

**`client/src/redux/`:**
- Purpose: Client-side global state store, async thunks, and selectors.
- Key files: `store.js`, `slices/authSlice.js`, `slices/cartSlice.js`, `slices/menuSlice.js`, `slices/orderSlice.js`, `slices/uiSlice.js`.

**`client/src/services/`:**
- Purpose: Backend HTTP and WebSocket integration boundary.
- Key files: `api.js` (Axios instance + JWT interceptor), `socket.js` (`getSocket`, `disconnectSocket`), `authService.js`, `menuService.js`, `orderService.js`, `sessionService.js`, `tableService.js`, `waiterCallService.js`, `feedbackService.js`, `healthService.js`.

**`client/src/utils/` and `client/src/data/` and `client/src/hooks/`:**
- Purpose: Pure formatting/calculation utilities (`utils/formatters.js`, `utils/foodImages.js`), static fallback catalog (`data/menuData.js`), and polling/health hooks (`hooks/useHealthCheck.js`).

**`server/src/config/`:**
- Purpose: Environment parsing and database lifecycle configuration.
- Key files: `env.js`, `db.js` (`connectDB`, `getDBStatus`), plus legacy `cloudinary.js`.

**`server/src/routes/`:**
- Purpose: Express route definitions and per-route `protect`/`authorize` middleware wiring.
- Key files: `index.js` (mounts `/health`, `/auth`, `/categories`, `/products`, `/tables`, `/orders`, `/sessions`, `/waiter-calls`, `/feedback`), plus one router file per domain.

**`server/src/controllers/`:**
- Purpose: Request validation, domain logic, database operations, and Socket.IO broadcasts.
- Key files: `authController.js`, `categoryController.js`, `feedbackController.js`, `healthController.js`, `orderController.js`, `productController.js`, `sessionController.js`, `tableController.js`, `waiterCallController.js`.

**`server/src/models/`:**
- Purpose: Mongoose schemas, indexes, and instance/hook methods.
- Key files: `index.js` (barrel export), `Category.js`, `Product.js`, `Table.js`, `User.js`, `DiningSession.js`, `Order.js`, `WaiterCall.js`, `Feedback.js`.

**`server/src/middleware/` and `server/src/sockets/` and `server/src/utils/`:**
- Purpose: Cross-cutting server infrastructure and CLI maintenance scripts.
- Key files: `middleware/authMiddleware.js`, `middleware/errorHandler.js`, `sockets/index.js`, `utils/ApiError.js`, `utils/ApiResponse.js`, `utils/asyncHandler.js`, and standalone scripts (`createAdmin.js`, `resetAdminPassword.js`, `seedData.js`, `seedMoreData.js`).

## Key File Locations

**Entry Points:**
- `client/src/main.jsx`: Client React/Redux mount
- `client/src/App.jsx`: Client routing table and global Socket.IO subscriptions
- `server/src/server.js`: Backend Express + HTTP + Socket.IO entrypoint

**Configuration:**
- `client/vite.config.js`: Vite dev server port (`5173`) and `/api` + `/socket.io` proxy to `:5000`
- `client/package.json`: Client dependencies and Vite scripts (`dev`, `build`, `preview`)
- `server/package.json`: Server ESM config (`"type": "module"`) and scripts (`start`, `dev`)
- `server/src/config/env.js`: Environment variable defaults (`PORT`, `CLIENT_URL`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`)
- `server/.env.example`: Documented backend environment variables

**Core Logic:**
- `client/src/redux/slices/orderSlice.js`: Order normalization, thunks, and socket upserts
- `client/src/redux/slices/cartSlice.js`: Cart key generation, item pricing, and coupon calculation
- `server/src/controllers/orderController.js`: Server-side order pricing, table QR verification, and `DiningSession` attachment
- `server/src/controllers/sessionController.js`: Dining session lifecycle, consolidated billing, and Cash/UPI payment processing
- `server/src/controllers/waiterCallController.js`: Table assistance request lifecycle and targeted waiter notifications
- `server/src/sockets/index.js`: Socket.IO JWT middleware and `role:*` / `user:*` / `table:*` room management

**Testing:**
- Not detected (no `*.test.*`, `*.spec.*`, Jest, or Vitest configuration present in `client/` or `server/`).

## Naming Conventions

**Files:**
- React components, layouts, and pages use `PascalCase.jsx` (`AdminLayout.jsx`, `DishCard.jsx`, `BillPage.jsx`).
- Client hooks, Redux slices, services, and utils use `camelCase.js` (`useHealthCheck.js`, `authSlice.js`, `orderService.js`, `formatters.js`).
- Backend Mongoose models use `PascalCase.js` (`DiningSession.js`, `WaiterCall.js`).
- Backend controllers, routes, middleware, and config use `camelCase.js` (`sessionController.js`, `waiterCallRoutes.js`, `authMiddleware.js`).

**Directories:**
- All directories use lowercase (`components/`, `layouts/`, `pages/customer/`, `redux/slices/`, `controllers/`, `models/`).

## Where to Add New Code

**New Feature (Full Stack):**
- Database schema: `server/src/models/<Entity>.js` and export from `server/src/models/index.js`.
- API handler & routes: `server/src/controllers/<domain>Controller.js` and `server/src/routes/<domain>Routes.js`, then mount in `server/src/routes/index.js`.
- Client API wrapper: `client/src/services/<domain>Service.js` importing `client/src/services/api.js`.
- Client state (if shared across pages): `client/src/redux/slices/<domain>Slice.js` registered in `client/src/redux/store.js`.
- UI page & route: `client/src/pages/<role>/<Feature>Page.jsx` wired into `client/src/App.jsx` (wrapped in `ProtectedRoute` if staff-only).

**New UI Component:**
- Shared primitive: `client/src/components/<Component>.jsx` and re-export from `client/src/components/index.js`.
- Customer-only widget: `client/src/components/customer/<Widget>.jsx`.

**New Server Domain Service / Helper:**
- Shared server domain logic: `server/src/services/` (currently contains only placeholder `server/src/services/index.js`).
- Server cross-cutting utilities: `server/src/utils/<helper>.js`.

**Utilities:**
- Client formatting/helpers: `client/src/utils/<helper>.js`.

## Special Directories

**`client/dist/`:**
- Purpose: Compiled Vite production assets (`index.html`, `assets/`).
- Generated: Yes (`npm run build` in `client/`).
- Committed: Check `.gitignore` before modifying; do not edit manually.

**`server/src/services/`:**
- Purpose: Reserved layer for extracted server domain services (`server/src/services/index.js` is currently an empty stub).
- Generated: No.
- Committed: Yes.

**Legacy CommonJS Files (`server/src/app.js`, `server/src/config/cloudinary.js`, `server/src/middleware/uploadMiddleware.js`):**
- Purpose: Earlier CommonJS Phase 1 scaffolding superseded by ESM `server/src/server.js` and `server/src/middleware/errorHandler.js`.
- Generated: No.
- Committed: Yes (avoid importing these in ESM modules).

---

*Structure analysis: 2026-12-15*
