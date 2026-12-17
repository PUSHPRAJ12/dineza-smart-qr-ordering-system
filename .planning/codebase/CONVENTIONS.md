# Coding Conventions

**Analysis Date:** 2026-12-15

## Naming Patterns

**Files:**
- React components, layouts, and pages: `PascalCase.jsx` (`client/src/components/Button.jsx`, `client/src/components/customer/DishCard.jsx`, `client/src/pages/admin/AdminDashboardPage.jsx`).
- Frontend utilities, hooks, Redux slices, and service modules: `camelCase.js` (`client/src/utils/formatters.js`, `client/src/utils/foodImages.js`, `client/src/hooks/useHealthCheck.js`, `client/src/redux/slices/authSlice.js`, `client/src/services/orderService.js`).
- Backend Mongoose models and utility classes: `PascalCase.js` (`server/src/models/Order.js`, `server/src/utils/ApiError.js`, `server/src/utils/ApiResponse.js`).
- Backend controllers, routes, middleware, config, and helper scripts: `camelCase.js` (`server/src/controllers/orderController.js`, `server/src/routes/orderRoutes.js`, `server/src/middleware/authMiddleware.js`, `server/src/utils/asyncHandler.js`, `server/src/utils/seedData.js`).
- Barrel files: `index.js` (`client/src/components/index.js`, `server/src/routes/index.js`, `server/src/models/index.js`).

**Functions:**
- React components: `PascalCase` function declarations (`export function Button(...)`, `export function DishCard(...)`, `export function Modal(...)`).
- Hooks: `use` prefix in `camelCase` (`useHealthCheck` in `client/src/hooks/useHealthCheck.js`).
- Event handlers: `handle` prefix in `camelCase` (`handleAdd` in `client/src/components/customer/DishCard.jsx`, `handleSubmit` in `client/src/components/customer/CallWaiterModal.jsx`, `handleKeyDown` in `client/src/components/Modal.jsx`).
- Redux async thunks: verb + `Async` or descriptive verb (`loginAsync`, `fetchMeAsync` in `client/src/redux/slices/authSlice.js`; `fetchOrders` in `client/src/App.jsx`).
- Backend helpers and controller handlers: `camelCase` (`ensureDb`, `signToken`, `listOrders`, `createOrder` in `server/src/controllers/orderController.js`, `server/src/controllers/authController.js`).

**Variables:**
- Local state and parameters: `camelCase` (`activeTable`, `qrToken`, `isOpen`, `statusCode`).
- Module-level lookup tables and configuration constants: `UPPER_SNAKE_CASE` (`VARIANT_CLASSES`, `SIZE_CLASSES` in `client/src/components/Button.jsx`; `DISH_IMAGE_MAP`, `CATEGORY_FALLBACKS`, `HERO_FOOD_IMAGE` in `client/src/utils/foodImages.js`; `STATUS_SEQUENCE`, `COUPONS` in `server/src/controllers/orderController.js`; `SEED_CATEGORIES`, `SEED_TABLES`, `SEED_ORDERS` in `server/src/utils/seedData.js`).
- Boolean props and state flags: `is` / `has` / `just` prefix (`isOpen`, `isDisabled`, `isVeg`, `isActive`, `isFeatured`, `isAvailable`, `justAdded`).

**Types:**
- Not applicable — both `client/` and `server/` use plain JavaScript (`"type": "module"`) with no TypeScript (`tsconfig.json` not present) and no PropTypes.
- JSDoc `@param` annotations are used selectively on shared backend utilities (`server/src/utils/ApiError.js`, `server/src/utils/ApiResponse.js`, `server/src/sockets/index.js`).

## Code Style

**Formatting:**
- No formatter config (`.prettierrc*`, `biome.json`) is present; formatting is maintained manually.
- Standard conventions across active ESM files: 2-space indentation, single quotes for JS strings, semicolons at statement ends, and trailing commas in multiline objects/arrays.
- Exception to avoid repeating: legacy/unmounted CommonJS files (`server/src/app.js`, `server/src/config/cloudinary.js`, `server/src/middleware/uploadMiddleware.js`) and `server/src/utils/createAdmin.js` / `server/src/utils/resetAdminPassword.js` use 4-space indentation or double quotes. Match the active 2-space, single-quote ESM style.
- Styling uses Tailwind CSS v4 `@theme` design tokens in `client/src/index.css` (`brand-500`, `cream-50`, `sand-200`, `espresso-900`, `basil-600`, `saffron-600`, `crimson-600`). Combine dynamic component classes via lookup maps (`VARIANT_CLASSES[variant]`) and template literals with `.trim()`.

**Linting:**
- No ESLint or Biome configuration (`.eslintrc*`, `eslint.config.*`, `biome.json`) exists in the repo, and neither `client/package.json` nor `server/package.json` defines a `lint` script.
- Keep unused parameters prefixed with `_` (e.g., `(_req, res)` in `server/src/controllers/healthController.js` and `(err, req, res, _next)` in `server/src/middleware/errorHandler.js`).

## Import Organization

**Order:**
1. Framework / runtime built-ins (`react`, `http`, `path`, `crypto`).
2. Third-party packages (`react-router-dom`, `framer-motion`, `lucide-react`, `express`, `mongoose`, `jsonwebtoken`).
3. Local sibling/barrel components, middleware, or models (`../index`, `../models/User.js`, `../config/env.js`).
4. Local Redux slices, services, hooks, and utilities (`../../redux/slices/uiSlice`, `../../services/socket`, `../../utils/formatters`, `../utils/ApiError.js`).

**Path Aliases:**
- None configured (`jsconfig.json`/`vite.config.js` aliases not used); use relative paths (`../index`, `../../utils/formatters`).
- In `server/src/`, always include the explicit `.js` extension on relative ESM imports (required by Node ESM resolution, e.g., `import { ApiError } from '../utils/ApiError.js'`).
- In `client/src/`, omit `.js`/`.jsx` extensions and let Vite resolve them.

## Error Handling

**Patterns:**
- **Backend async routes:** Wrap every Express controller handler in `asyncHandler` (`server/src/utils/asyncHandler.js`) so rejected promises pass automatically to `errorHandler` (`server/src/middleware/errorHandler.js`).
- **Backend domain & validation errors:** Throw `new ApiError(statusCode, message, errors)` (`server/src/utils/ApiError.js`) after checking `ensureDb()` (`mongoose.connection.readyState !== 1` -> `503`):
  ```js
  // server/src/controllers/authController.js
  export const login = asyncHandler(async (req, res) => {
    ensureDb();
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }
    // ...
    res.json(new ApiResponse(200, { token, user: user.toSafeObject() }, 'Login successful'));
  });
  ```
- **Centralized Express normalization:** `server/src/middleware/errorHandler.js` converts Mongoose `CastError` (`400`), `ValidationError` (`400`), duplicate key `11000` (`409`), and `SyntaxError` JSON body parse failures (`400`) into a consistent `{ success: false, statusCode, message, errors }` JSON payload, hiding `500` stack traces outside `NODE_ENV === 'development'`.
- **Frontend API client:** `client/src/services/api.js` unwraps `response.data` on success and rejects with `new Error(error.response?.data?.message || error.message || 'An unexpected network error occurred')`.
- **Frontend thunks & components:** Redux thunks catch errors and pass `err.message` to `rejectWithValue` (`client/src/redux/slices/authSlice.js`); interactive forms catch `err.message` into local `error` state and display inline alerts (`client/src/components/customer/CallWaiterModal.jsx`).

## Logging

**Framework:** `morgan` for HTTP access logging + native `console` (`console.log`, `console.warn`, `console.error`).

**Patterns:**
- Prefix server lifecycle and subsystem logs with bracketed tags: `[Server]`, `[DB]`, `[API Error]`, `[Seed]`, `[Create Admin Error]`, `[Password Reset]`.
- Enable `morgan('dev')` in `server/src/server.js` whenever `env.nodeEnv !== 'test'`.
- Guard verbose error stack logging behind `env.nodeEnv === 'development'` in `server/src/middleware/errorHandler.js`.
- Avoid `console.*` in `client/src/` UI components; surface user-facing feedback via `dispatch(showToast(...))` (`client/src/components/Toast.jsx`) or inline error banners.

## Comments

**When to Comment:**
- Keep code self-explanatory; use short inline comments only for non-obvious behavior or invariants (e.g., `// Invalid token: allow connection as unauthenticated customer only` in `server/src/sockets/index.js`, `// Server-side price calculation from MongoDB Product records` in `server/src/controllers/orderController.js`, `// Start only when this file is executed directly.` in `server/src/server.js`).

**JSDoc/TSDoc:**
- Used sparingly on backend infrastructure classes/entrypoints (`ApiError` in `server/src/utils/ApiError.js`, `ApiResponse` in `server/src/utils/ApiResponse.js`, `asyncHandler` in `server/src/utils/asyncHandler.js`, `connectDB` in `server/src/config/db.js`, `initSocketServer` in `server/src/sockets/index.js`). Not used on React components or client utilities.

## Function Design

**Size:**
- Shared UI primitives (`client/src/components/*.jsx`) and client utilities (`client/src/utils/formatters.js`, `client/src/utils/foodImages.js`) are small and focused (13–106 lines).
- Controller handlers (`server/src/controllers/orderController.js`) remain inline per route; extract multi-step business helpers (like `recalculateSessionBilling` imported from `sessionController.js`) when shared across controllers.

**Parameters:**
- React components accept destructured props with sensible defaults and forward extra DOM/motion attributes via `...props` (`Button`, `Card`, `Badge`, `Input`, `Select`).
- Client utilities use optional chaining and numeric coercion (`Number(item?.price || 0)` in `client/src/utils/formatters.js`) to guard against partial objects.
- Express middleware uses `_req` / `_res` / `_next` when an argument is unused.

**Return Values:**
- Service modules return Axios promises that resolve to the unwrapped API envelope `{ statusCode, success, message, data }` (`client/src/services/api.js`, `client/src/services/orderService.js`).
- Backend controllers always respond with `new ApiResponse(statusCode, data, message)` (`server/src/utils/ApiResponse.js`).
- Client hooks return plain state/action objects (`return { health, loading, error, refresh }` in `client/src/hooks/useHealthCheck.js`).

## Module Design

**Exports:**
- Shared UI components (`client/src/components/*.jsx`), motion primitives (`client/src/components/motion/MotionPrimitives.jsx`), customer components (`client/src/components/customer/*.jsx`), and utility functions (`client/src/utils/*.js`) use named exports (`export function ...`, `export const ...`).
- Root app (`client/src/App.jsx`), Redux slice reducers (`client/src/redux/slices/*.js`), `client/src/services/api.js`, and `server/src/config/env.js` use `export default`.
- Service modules (`orderService`, `waiterCallService`) export a named object grouping endpoint methods (`export const orderService = { list, create, updateStatus }`).
- Note existing inconsistency in `client/src/App.jsx`: some admin pages (`MenuManagementPage`, `OrdersPage`, `BillingManagementPage`, `StaffManagementPage`, `TableManagementPage`) use default exports while `AdminDashboardPage` and customer/kitchen/waiter pages use named exports. Prefer named exports for new components and pages.
- Avoid creating or importing legacy CommonJS modules (`require`/`module.exports`): `server/src/app.js`, `server/src/config/cloudinary.js`, and `server/src/middleware/uploadMiddleware.js` are unmounted CommonJS files incompatible with `"type": "module"` in `server/package.json` (`uploadMiddleware.js` also references a non-existent `../utils/api` module and `multer`, which is not installed).

**Barrel Files:**
- `client/src/components/index.js` re-exports core UI kit components (`Button`, `Card`, `CardHeader`, `CardBody`, `CardFooter`, `Badge`, `StatusBadge`, `Input`, `Select`, `Modal`, `Loader`, `EmptyState`, `FoodImage`).
- `server/src/routes/index.js` mounts all domain routers under `/api`.

---

*Convention analysis: 2026-12-15*
