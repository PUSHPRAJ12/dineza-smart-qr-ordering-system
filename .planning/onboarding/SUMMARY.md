# TableTap Onboarding Summary

**Project Root:** `smart-qr-ordering/`  
**Onboarded:** 2026-12-15

## Codebase Map (`.planning/codebase/`)
- `STACK.md` — React 18, Vite 6, Tailwind CSS v4, Framer Motion, Redux Toolkit, Node/Express (ESM), MongoDB/Mongoose, Socket.IO
- `INTEGRATIONS.md` — MongoDB, Socket.IO real-time rooms, QR code generation, Cloudflare tunnel & Vite proxy
- `ARCHITECTURE.md` — Multi-role SPA (`Customer`, `Admin`, `Kitchen`, `Waiter`), Redux slices, JWT RBAC, Pay-at-the-End `DiningSession` billing
- `STRUCTURE.md` — Complete `client/` and `server/` directory layout and file inventory
- `CONVENTIONS.md` — ESM backend conventions, named React exports, Tailwind `@theme` tokens, `ApiResponse` / `ApiError` envelopes
- `TESTING.md` — Build verification (`vite build`), API/workflow checks, and automated test coverage gaps
- `CONCERNS.md` — Legacy unmounted CommonJS files (`app.js`, `cloudinary.js`, `uploadMiddleware.js`), bundle size note, and test/security hardening notes

## Existing Planning / Handoff Docs Discovered
- `README.md`
- `CHATGPT_HANDOFF.md`

## Recommended Next Step
1. Run **`/gsd-ingest-docs`** to import `README.md` and `CHATGPT_HANDOFF.md` into `.planning/PROJECT.md`, `REQUIREMENTS.md`, `ROADMAP.md`, and `STATE.md`, **or**
2. Run **`/gsd-new-project`** to initialize `.planning/` milestones from scratch.
