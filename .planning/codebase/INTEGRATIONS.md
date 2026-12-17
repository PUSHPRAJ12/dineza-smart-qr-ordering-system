# External Integrations

**Analysis Date:** 2026-12-15

## APIs & External Services

**Backend REST API (Internal Client-to-Server):**
- TableTap Express API (`server/src/routes/index.js`) - Consumed by the React frontend via `client/src/services/api.js` and domain service modules (`authService.js`, `menuService.js`, `orderService.js`, `sessionService.js`, `tableService.js`, `waiterCallService.js`, `feedbackService.js`, `healthService.js`).
  - SDK/Client: `axios` `^1.7.9` (`client/src/services/api.js`)
  - Auth: `Authorization: Bearer <token>` header from `sessionStorage.getItem('tabletap_token')`

**Real-Time Bidirectional Transport:**
- Socket.IO Server & Client (`server/src/sockets/index.js`, `client/src/services/socket.js`) - Real-time updates for orders, dining sessions, billing, payments, and waiter calls across `role:admin`, `role:kitchen`, `role:waiter`, `user:<id>`, and `table:<TABLE_NUMBER>` rooms.
  - SDK/Client: `socket.io` `^4.8.1` (server) / `socket.io-client` `^4.8.4` (client)
  - Auth: Optional JWT in `socket.handshake.auth.token` for staff rooms; unauthenticated clients join table rooms via `socket.emit('join:table', tableNumber)`

**Web Fonts & Stock Media:**
- Google Fonts (`https://fonts.googleapis.com`, `https://fonts.gstatic.com`) - Loaded in `client/index.html` for `Inter` (400/500/600/700) and `Manrope` (600/700/800).
- Unsplash Image CDN (`https://images.unsplash.com`) - Static dish and category image URLs used as presets/fallbacks in `client/src/utils/foodImages.js`.

**Image Hosting (Scaffolded / Unwired):**
- Cloudinary - `server/src/config/cloudinary.js` and `server/src/middleware/uploadMiddleware.js` contain CommonJS stubs referencing `cloudinary` and `multer`, and `server/.env.example` lists `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` as Phase 2+ placeholders. Neither `cloudinary` nor `multer` is installed in `server/package.json`, and neither file is imported by `server/src/server.js` or `server/src/routes/productRoutes.js`.

**Payments:**
- No external payment gateway SDK (such as Razorpay or Stripe) is integrated. `server/src/controllers/sessionController.js` (`processSessionPayment`) handles `cash` (waiter/admin confirmation via `confirm_cash`) and internal `upi` initiation/verification using generated `TT-...` references and `UPI-...` transaction IDs.

## Data Storage

**Databases:**
- MongoDB Atlas (via Mongoose `^8.9.5`)
  - Connection: `MONGO_URI` in `server/.env` (parsed in `server/src/config/env.js`, connected in `server/src/config/db.js` with `strictQuery: true` and `serverSelectionTimeoutMS: 5000`).
  - Client: Mongoose models in `server/src/models/` (`Category.js`, `DiningSession.js`, `Feedback.js`, `Order.js`, `Product.js`, `Table.js`, `User.js`, `WaiterCall.js`).

**File Storage:**
- None active (product visuals use icon/accent metadata or external image URLs via `client/src/utils/foodImages.js`; Cloudinary upload stubs in `server/src/config/cloudinary.js` are inactive).

**Caching:**
- None (no Redis or server-side cache; client stores the staff JWT in browser `sessionStorage` under `tabletap_token` in `client/src/redux/slices/authSlice.js`).

## Authentication & Identity

**Auth Provider:**
- Custom JWT + bcryptjs authentication (`server/src/controllers/authController.js`, `server/src/middleware/authMiddleware.js`, `server/src/models/User.js`).
  - Implementation: Staff accounts (`admin`, `kitchen`, `waiter`) authenticate via `POST /api/auth/login` and receive a signed JWT (`JWT_SECRET`, `JWT_EXPIRES_IN`). Route middleware (`protect`, `authorize`) validates the `Bearer` token and user `isActive` status.
  - Customer QR Table Access: Customers do not use user accounts; table sessions (`POST /api/sessions/start`, `GET /api/sessions/active-by-table`) validate `tableNumber` + `qrToken` against `Table` documents in `server/src/controllers/sessionController.js`.

## Monitoring & Observability

**Error Tracking:**
- None external; centralized Express `notFoundHandler` and `errorHandler` middleware in `server/src/middleware/errorHandler.js` map Mongoose/JWT/API errors to structured JSON responses.

**Logs:**
- `morgan('dev')` HTTP access logging in `server/src/server.js` (disabled when `NODE_ENV === 'test'`).
- Standard `console.log`/`console.warn`/`console.error` diagnostics in `server/src/server.js` and `server/src/config/db.js`.

**Health & Network Discovery:**
- `GET /api/health` (`server/src/controllers/healthController.js`) reports server uptime, MongoDB connection state (`getDBStatus()`), and host LAN IPv4 address via Node `os.networkInterfaces()` so `client/src/pages/admin/TableManagementPage.jsx` can build LAN-scannable QR URLs.

## CI/CD & Deployment

**Hosting:**
- Local/LAN development (`http://localhost:5173` / `http://localhost:5000`) and ad-hoc Cloudflare Quick Tunnels (`https://*.trycloudflare.com` explicitly allowlisted in CORS in `server/src/server.js` and `server/src/sockets/index.js`, paired with `allowedHosts: true` in `client/vite.config.js`). No cloud deployment manifest detected.

**CI Pipeline:**
- None (no `.github/workflows` or CI configuration files detected).

## Environment Configuration

**Required env vars:**
- Server (`server/.env.example`, `server/src/config/env.js`):
  - `NODE_ENV` (`development` | `production` | `test`)
  - `PORT` (default `5000`)
  - `CLIENT_URL` (default `http://localhost:5173`)
  - `MONGO_URI` (MongoDB Atlas connection string)
  - `JWT_SECRET` (JWT signing secret; falls back to dev default in `server/src/config/env.js`)
  - `JWT_EXPIRES_IN` (default `7d`)
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (unused Phase 2+ placeholders in `server/.env.example`)
- Client (`client/.env.example`, `client/src/services/api.js`, `client/src/services/socket.js`, `client/src/pages/admin/TableManagementPage.jsx`):
  - `VITE_API_BASE_URL` (e.g., `http://localhost:5000/api`)
  - `VITE_SOCKET_URL` (e.g., `http://localhost:5000`)
  - `VITE_APP_NAME` (`TableTap`)
  - `VITE_PUBLIC_URL` (optional override for QR code base URL)

**Secrets location:**
- `server/.env` and `client/.env` exist locally and are git-ignored via `.gitignore` (contents never read or exposed).

## Webhooks & Callbacks

**Incoming:**
- None.

**Outgoing:**
- None (real-time notifications are emitted over Socket.IO in `server/src/controllers/orderController.js`, `server/src/controllers/sessionController.js`, and `server/src/controllers/waiterCallController.js`).

---

*Integration audit: 2026-12-15*
