# Technology Stack

**Analysis Date:** 2026-12-15

## Languages

**Primary:**
- JavaScript (ES Modules, `"type": "module"` in `client/package.json` and `server/package.json`) - Backend API (`server/src/**/*.js`), Socket.IO server (`server/src/sockets/index.js`), and React JSX frontend (`client/src/**/*.jsx`, `client/src/**/*.js`).
- Legacy/Unwired CommonJS: Three unused scaffold files (`server/src/app.js`, `server/src/config/cloudinary.js`, `server/src/middleware/uploadMiddleware.js`) still use `require`/`module.exports`.

**Secondary:**
- CSS3 - Tailwind CSS v4 design tokens (`@theme`), base typography, keyframe animations, and print media rules in `client/src/index.css`.
- HTML5 - SPA entry document in `client/index.html`.

## Runtime

**Environment:**
- Node.js `v24.20.0` (verified locally; no `.nvmrc` or `engines` constraint declared in `package.json`).
- Modern browser runtime for the React SPA (`client/`).

**Package Manager:**
- npm `11.19.0` (independent workspaces in `client/` and `server/`, no root `package.json`).
- Lockfiles: Present (`client/package-lock.json` and `server/package-lock.json`).

## Frameworks

**Core:**
- React `^18.3.1` & React DOM `^18.3.1` (`client/package.json`) - Component-based SPA rendered at `client/src/main.jsx`.
- React Router DOM `^7.1.5` (`client/src/App.jsx`) - Client-side routing across customer (`/`, `/table/:tableId`, `/menu`, `/cart`, `/checkout`, `/track`, `/bill`), staff auth (`/login`), admin (`/admin/*`), kitchen (`/kitchen`), and waiter (`/waiter`) views.
- Redux Toolkit `^2.5.0` & React Redux `^9.2.0` (`client/src/redux/store.js`) - Global state management across `auth`, `cart`, `menu`, `orders`, and `ui` slices in `client/src/redux/slices/`.
- Express `^4.21.2` (`server/src/server.js`, `server/src/routes/index.js`) - REST API HTTP server mounted under `/api`.
- Mongoose `^8.9.5` (`server/src/config/db.js`, `server/src/models/*.js`) - MongoDB ODM with schemas for `User`, `Category`, `Product`, `Table`, `Order`, `DiningSession`, `WaiterCall`, and `Feedback`.
- Socket.IO `^4.8.1` (`server/src/sockets/index.js`) & `socket.io-client` `^4.8.4` (`client/src/services/socket.js`) - Real-time WebSocket/polling communication for orders, dining sessions, billing, and waiter calls.

**Styling & UI:**
- Tailwind CSS `^4.3.5` & `@tailwindcss/vite` `^4.3.5` (`client/vite.config.js`, `client/src/index.css`) - Utility-first styling with custom TableTap `@theme` palette (`cream`, `sand`, `espresso`, `brand`, `basil`, `saffron`, `crimson`) and `Inter`/`Manrope` font families.
- Framer Motion `^15.0.2` (`client/src/App.jsx`, `client/src/components/motion/MotionPrimitives.jsx`) - Page transitions, scroll reveals, staggered grids, and `MotionConfig reducedMotion="user"`.
- Lucide React `^0.475.0` (`client/package.json`) - Iconography across layouts and dashboards.

**Testing:**
- Not detected (no test runner dependencies, test scripts, or `*.test.*`/`*.spec.*` files in `client/` or `server/`).

**Build/Dev:**
- Vite `^6.0.11` & `@vitejs/plugin-react` `^4.3.4` (`client/vite.config.js`) - Frontend dev server, HMR, and production bundler (`client/dist/`).
- Nodemon `^3.1.9` (`server/package.json`) - Auto-reloading backend dev runner (`npm run dev`).

## Key Dependencies

**Critical:**
- `axios` `^1.7.9` (`client/src/services/api.js`) - Preconfigured HTTP client (`baseURL: import.meta.env.VITE_API_BASE_URL || '/api'`, `10000ms` timeout) with bearer token injection from `sessionStorage` and `response.data` unwrapping.
- `qrcode` `^1.5.4` (`client/src/pages/admin/TableManagementPage.jsx`) - Client-side QR code PNG data-URL generation encoding `/table/<TABLE_NUMBER>?token=<qrToken>`.
- `jsonwebtoken` `^9.0.3` (`server/src/controllers/authController.js`, `server/src/middleware/authMiddleware.js`, `server/src/sockets/index.js`) - Signs and verifies HS256 JWTs for staff authentication (`admin`, `kitchen`, `waiter`).
- `bcryptjs` `^3.0.3` (`server/src/models/User.js`) - Hashes staff passwords (10 salt rounds) via Mongoose pre-save hook and verifies credentials.

**Infrastructure:**
- `helmet` `^8.0.0` (`server/src/server.js`) - Sets HTTP security headers on Express responses.
- `cors` `^2.8.5` (`server/src/server.js`, `server/src/sockets/index.js`) - Enforces dynamic origin allowlist (`env.clientUrl`, `localhost`/`127.0.0.1`, LAN IPv4 subnets `192.168.*`/`10.*`, and `*.trycloudflare.com`) with `credentials: true`.
- `express-rate-limit` `^8.7.6` (`server/src/server.js`) - Caps `/api` traffic at 400 requests per 15-minute window per IP.
- `morgan` `^1.10.0` (`server/src/server.js`) - HTTP request logger enabled in `dev` format when `NODE_ENV !== 'test'`.
- `dotenv` `^16.4.7` (`server/src/config/env.js`) - Loads server environment variables from `.env`.
- `@types/react` `^18.3.18` & `@types/react-dom` `^18.3.5` (`client/package.json`) - Editor/IDE type definitions only (no TypeScript compiler configured).

## Configuration

**Environment:**
- Server environment parsed in `server/src/config/env.js` from `server/.env` (template at `server/.env.example`): `NODE_ENV`, `PORT` (default `5000`), `CLIENT_URL` (default `http://localhost:5173`), `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` (default `7d`).
- Client environment read via Vite `import.meta.env` (template at `client/.env.example`): `VITE_API_BASE_URL`, `VITE_SOCKET_URL`, `VITE_APP_NAME`, and optional `VITE_PUBLIC_URL` (`client/src/pages/admin/TableManagementPage.jsx`).

**Build:**
- `client/vite.config.js`: Runs Vite on port `5173` with `host: true` and `allowedHosts: true` (enabling LAN/mobile QR testing and tunnels), and proxies `/api` and `/socket.io` (`ws: true`) to `http://localhost:5000`.
- `client/package.json`: `dev` (`vite`), `build` (`vite build`), `preview` (`vite preview`).
- `server/package.json`: `start` (`node src/server.js`), `dev` (`nodemon src/server.js`).

## Platform Requirements

**Development:**
- Node.js and npm installed locally.
- Reachable MongoDB Atlas cluster (or MongoDB URI) configured in `server/.env` (server boots without exiting in non-production if `MONGO_URI` is missing, returning `503` on DB-backed endpoints).
- Separate terminal processes for `server/` (port `5000`) and `client/` (port `5173`).

**Production:**
- Node.js process running `server/src/server.js` with `NODE_ENV=production` (process exits with code `1` if MongoDB connection fails in production per `server/src/config/db.js`).
- Built static SPA bundle (`client/dist/` generated via `npm run build` in `client/`).
- MongoDB Atlas database (`MONGO_URI`).

---

*Stack analysis: 2026-12-15*
