# TableTap — Project Handoff Documentation

> **Project:** TableTap — Smart QR-Based Restaurant Ordering & Management System  
> **Stack:** MERN (MongoDB, Express, React, Node.js) + Vite + Tailwind CSS v4 + Redux Toolkit + Framer Motion + Socket.IO  
> **Purpose:** Complete technical handoff for continuing development without re-exploring the codebase.

---

## 1. Complete Folder Structure

```text
smart-qr-ordering/
├── .gitignore
├── README.md
├── CHATGPT_HANDOFF.md
│
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── assets/
│       │   └── logo.svg
│       ├── components/
│       │   ├── index.js
│       │   ├── Badge.jsx
│       │   ├── Button.jsx
│       │   ├── Card.jsx
│       │   ├── EmptyState.jsx
│       │   ├── FoodImage.jsx
│       │   ├── Input.jsx
│       │   ├── Loader.jsx
│       │   ├── Modal.jsx
│       │   ├── Select.jsx
│       │   ├── StatusBadge.jsx
│       │   ├── Toast.jsx
│       │   ├── customer/
│       │   │   ├── CartDrawer.jsx
│       │   │   ├── DishCard.jsx
│       │   │   ├── OrderTimeline.jsx
│       │   │   ├── ProductCustomizeModal.jsx
│       │   │   └── VegIndicator.jsx
│       │   └── motion/
│       │       └── MotionPrimitives.jsx
│       ├── data/
│       │   └── menuData.js
│       ├── hooks/
│       │   └── useHealthCheck.js
│       ├── layouts/
│       │   ├── AdminLayout.jsx
│       │   ├── CustomerLayout.jsx
│       │   └── KitchenLayout.jsx
│       ├── pages/
│       │   ├── admin/
│       │   │   ├── AdminDashboardPage.jsx
│       │   │   ├── MenuManagementPage.jsx
│       │   │   ├── OrdersPage.jsx
│       │   │   └── TableManagementPage.jsx
│       │   ├── customer/
│       │   │   ├── CartPage.jsx
│       │   │   ├── CheckoutPage.jsx
│       │   │   ├── CustomerHomePage.jsx
│       │   │   ├── MenuPage.jsx
│       │   │   ├── OrderTrackingPage.jsx
│       │   │   └── ProductDetailPage.jsx
│       │   └── kitchen/
│       │       └── KitchenBoardPage.jsx
│       ├── redux/
│       │   ├── store.js
│       │   └── slices/
│       │       ├── authSlice.js
│       │       ├── cartSlice.js
│       │       ├── menuSlice.js
│       │       ├── orderSlice.js
│       │       └── uiSlice.js
│       ├── services/
│       │   ├── api.js
│       │   ├── healthService.js
│       │   ├── menuService.js
│       │   ├── orderService.js
│       │   └── tableService.js
│       └── utils/
│           ├── foodImages.js
│           └── formatters.js
│
└── server/
    ├── .env                  # Local environment config (gitignored; do not commit)
    ├── .env.example
    ├── package.json
    ├── package-lock.json
    └── src/
        ├── app.js            # Legacy unused CommonJS app file (see note in Section 3)
        ├── server.js         # Active ESM Express + HTTP + Socket.IO entry point
        ├── config/
        │   ├── cloudinary.js # Unused CommonJS placeholder for future media uploads
        │   ├── db.js         # Mongoose connection & status helper
        │   └── env.js        # dotenv loader & config exports
        ├── controllers/
        │   ├── categoryController.js
        │   ├── healthController.js
        │   ├── orderController.js
        │   ├── productController.js
        │   └── tableController.js
        ├── middleware/
        │   ├── errorHandler.js
        │   └── uploadMiddleware.js # Unused CommonJS multer placeholder
        ├── models/
        │   ├── index.js
        │   ├── Category.js
        │   ├── Order.js
        │   ├── Product.js
        │   ├── Table.js
        │   └── User.js       # CommonJS model ready for Phase 2 Auth conversion
        ├── routes/
        │   ├── index.js
        │   ├── categoryRoutes.js
        │   ├── healthRoutes.js
        │   ├── orderRoutes.js
        │   ├── productRoutes.js
        │   └── tableRoutes.js
        ├── services/
        │   └── index.js
        ├── sockets/
        │   └── index.js
        └── utils/
            ├── ApiError.js
            ├── ApiResponse.js
            ├── asyncHandler.js
            ├── seedData.js
            └── seedMoreData.js
```

---

## 2. Actual Tech Stack & Dependencies

### Frontend (`client/package.json` — ES Modules)
| Package | Version | Purpose |
|---|---|---|
| `react`, `react-dom` | `^18.3.1` | Core UI framework |
| `vite`, `@vitejs/plugin-react` | `^6.0.11`, `^4.3.4` | Build tool & dev server (`port 5173`) |
| `tailwindcss`, `@tailwindcss/vite` | `^4.3.5` | Styling & `@theme` design tokens |
| `react-router-dom` | `^7.1.5` | Client-side routing |
| `@reduxjs/toolkit`, `react-redux` | `^2.5.0`, `^9.2.0` | Global state management |
| `axios` | `^1.7.9` | HTTP client with response unwrapping |
| `framer-motion` | `^15.0.2` | Page, scroll, drawer, modal, and KPI animations |
| `lucide-react` | `^0.475.0` | Icon library |
| `qrcode` | `^1.5.4` | Client-side QR data URL generation & PNG download |

### Backend (`server/package.json` — `"type": "module"`)
| Package | Version | Purpose |
|---|---|---|
| `express` | `^4.21.2` | REST API framework |
| `mongoose` | `^8.9.5` | MongoDB ODM |
| `socket.io` | `^4.8.1` | Real-time WebSocket server (`order:created`, `order:statusUpdated`) |
| `cors` | `^2.8.5` | Cross-origin configuration |
| `helmet` | `^8.0.0` | Security headers |
| `morgan` | `^1.10.0` | HTTP request logging |
| `dotenv` | `^16.4.7` | Environment variable loading |
| `nodemon` | `^3.1.9` | Dev auto-restart (devDependency) |

---

## 3. Frontend & Backend Architecture

### Frontend Architecture
- **Entry (`client/src/main.jsx`)**: Mounts React inside Redux `<Provider store={store}>`.
- **Root (`client/src/App.jsx`)**:
  - Wraps app in `<MotionConfig reducedMotion="user">` for `prefers-reduced-motion` accessibility.
  - On mount (`useEffect`), dispatches `fetchOrders()`, `fetchCategories()`, and `fetchProducts()` to hydrate Redux from MongoDB.
  - Mounts global `<Toast />` alongside `<BrowserRouter>`.
- **Design System (`client/src/index.css` & `client/index.html`)**:
  - Fonts: `Manrope` (headings) and `Inter` (body).
  - Warm editorial color palette: Primary Orange (`#E85D2A`), Deep Charcoal (`#25221F`), Warm Background (`#FAF8F4`), Pure White (`#FFFFFF`), Soft Peach (`#FFF0E8`), Muted Text (`#817A73`), Border (`#EAE5DE`), Success Green (`#159B72`), Warning Amber (`#E9A23B`), Error Red (`#D94C4C`).
- **Vite Proxy (`client/vite.config.js`)**: Proxies `/api/*` requests to `http://localhost:5000`.
- **No `localStorage`**: Cart and orders run via Redux + MongoDB APIs (no `localStorage` persistence).

### Backend Architecture
- **Active Entry (`server/src/server.js`)**:
  - Uses ES Modules (`import`/`export`).
  - Connects to MongoDB via `connectDB()` (`server/src/config/db.js`).
  - Configures `helmet`, `cors({ origin: env.clientUrl, credentials: true })`, `express.json({ limit: '10mb' })`, `morgan`.
  - Attaches `Socket.IO` instance (`initSocketServer`) to Express via `app.set('io', io)`.
  - Mounts all routes under `/api` via `server/src/routes/index.js`.
  - Handles 404s and errors via `notFoundHandler` and `errorHandler` (`server/src/middleware/errorHandler.js`).
- **Important Legacy Note**: `server/src/app.js`, `server/src/config/cloudinary.js`, `server/src/middleware/uploadMiddleware.js`, and `server/src/models/User.js` are unmounted/CommonJS placeholder files left from earlier scaffolding and are **not** imported by `server.js`.

---

## 4. All Routes & API Endpoints

### Frontend Routes (`client/src/App.jsx`)
| Route | Layout | Page Component | Purpose |
|---|---|---|---|
| `/` | `CustomerLayout` | `CustomerHomePage` | QR dining home, hero, categories, featured dishes |
| `/table/:tableId` | `CustomerLayout` | `CustomerHomePage` | Binds `:tableId` to Redux `activeTableNumber` |
| `/menu` | `CustomerLayout` | `MenuPage` | Search, category filter, veg/non-veg filter, sort |
| `/menu/:itemId` | `CustomerLayout` | `ProductDetailPage` | Full-page dish customization & add to cart |
| `/cart` | `CustomerLayout` | `CartPage` | Quantity edits, promo codes (`TABLE10`, `WELCOME15`), GST |
| `/checkout` | `CustomerLayout` | `CheckoutPage` | Guest/table details, payment selector, order creation |
| `/track` | `CustomerLayout` | `OrderTrackingPage` | Latest order tracking dashboard |
| `/track/:orderId` | `CustomerLayout` | `OrderTrackingPage` | Specific order 4-stage timeline & recent orders |
| `/admin` | `AdminLayout` | `AdminDashboardPage` | KPIs, real-data analytics, recent orders, shortcuts |
| `/admin/menu` | `AdminLayout` | `MenuManagementPage` | Dish & category CRUD + Active/Inactive toggle |
| `/admin/orders` | `AdminLayout` | `OrdersPage` | Search, status filters, detail modal, stage updates |
| `/admin/tables` | `AdminLayout` | `TableManagementPage` | Table CRUD, Active/Inactive toggle, QR PNG download |
| `/kitchen` | `KitchenLayout` | `KitchenBoardPage` | 4-column Kitchen Display System |
| `*` | — | `<Navigate to="/" />` | Fallback redirect |

### Backend API Endpoints (`server/src/routes/index.js` -> `/api`)
| Method | Endpoint | Controller | Purpose |
|---|---|---|---|
| `GET` | `/` | `server.js` | API root metadata |
| `GET` | `/api/health` | `healthController.getHealth` | Server uptime & MongoDB connection state |
| `GET` | `/api/categories` | `categoryController.listCategories` | List active categories |
| `POST` | `/api/categories` | `categoryController.createCategory` | Create category (`name`, `emoji`, `description`) |
| `DELETE` | `/api/categories/:id` | `categoryController.deleteCategory` | Delete category by ID |
| `GET` | `/api/products` | `productController.listProducts` | List all products with populated `categoryId` |
| `POST` | `/api/products` | `productController.createProduct` | Create dish |
| `PUT` | `/api/products/:id` | `productController.updateProduct` | Update dish (including `isAvailable` toggle) |
| `DELETE` | `/api/products/:id` | `productController.deleteProduct` | Delete dish |
| `GET` | `/api/tables` | `tableController.listTables` | List all tables sorted by `tableNumber` |
| `POST` | `/api/tables` | `tableController.createTable` | Create table with generated `qrToken` |
| `PUT` | `/api/tables/:id` | `tableController.updateTable` | Update table (including `status`: `active`/`inactive`) |
| `DELETE` | `/api/tables/:id` | `tableController.deleteTable` | Delete table |
| `GET` | `/api/orders` | `orderController.listOrders` | List all orders sorted newest first |
| `POST` | `/api/orders` | `orderController.createOrder` | Create order + emit `order:created` via Socket.IO |
| `PATCH` | `/api/orders/:id/status` | `orderController.updateOrderStatus` | Set or advance order status + emit `order:statusUpdated` |

> All CRUD controllers check `mongoose.connection.readyState === 1` via `ensureDb()` and return `503` if MongoDB is disconnected.

---

## 5. Important Components & File Paths

- **Core UI Kit (`client/src/components/`)**:
  - `Button.jsx`, `Card.jsx` (`Card`, `CardHeader`, `CardBody`, `CardFooter`), `Badge.jsx`, `StatusBadge.jsx`, `Input.jsx`, `Select.jsx`, `Modal.jsx`, `Loader.jsx`, `EmptyState.jsx`, `Toast.jsx`, `FoodImage.jsx`
- **Motion Primitives (`client/src/components/motion/MotionPrimitives.jsx`)**:
  - `EASE_SMOOTH`, `PageTransition`, `RevealSection`, `StaggerGrid`, `StaggerItem`, `AnimatedNumber`, `SkeletonCard`
- **Customer Components (`client/src/components/customer/`)**:
  - `DishCard.jsx`, `ProductCustomizeModal.jsx`, `CartDrawer.jsx`, `OrderTimeline.jsx`, `VegIndicator.jsx`
- **Utilities**:
  - `client/src/utils/formatters.js` (`formatCurrency`, `calculateItemUnitPrice`)
  - `client/src/utils/foodImages.js` (`getDishImageUrl`, `HERO_FOOD_IMAGE`)
  - `server/src/utils/ApiError.js`, `ApiResponse.js`, `asyncHandler.js`

---

## 6. State Management & Data Flow

### Redux Store (`client/src/redux/store.js`)
Combines 5 slices: `auth`, `cart`, `menu`, `orders`, `ui`.

1. **`menuSlice.js`**:
   - Hydrates `categories` & `products` from `/api/categories` and `/api/products` via `fetchCategories` and `fetchProducts`, with fallback initial state from `client/src/data/menuData.js`.
   - Customer views filter out `isAvailable === false` items.
2. **`cartSlice.js`**:
   - Builds a deterministic `cartKey` from `dishId`, `sizeId`, sorted `addonIds`, `spiceLevel`, and `notes` so differently customized identical dishes remain separate cart entries.
   - `selectCartTotals` calculates `subtotal`, `discount` (`TABLE10` 10%, `WELCOME15` 15%), `tax` (5% GST), and `total`.
3. **`orderSlice.js`**:
   - `fetchOrders`, `createOrderAsync`, `advanceOrderStatusAsync`, `setOrderStatusAsync` call `/api/orders` and keep Redux state in sync (with in-memory fallback if DB is unreachable).
   - Shared across Customer `OrderTrackingPage`, Admin `AdminDashboardPage` & `OrdersPage`, and Kitchen `KitchenBoardPage`.
4. **`uiSlice.js`**:
   - Manages `activeTableNumber` (default `'T-04'`), `cartDrawerOpen`, `sidebarOpen`, and `toast` (`showToast`, `clearToast`).
5. **`authSlice.js`**:
   - Minimal placeholder (`user`, `status`) ready for Phase 2 authentication wiring.

### Service Layer (`client/src/services/api.js`)
- Axios instance with `baseURL: import.meta.env.VITE_API_BASE_URL || '/api'` and a response interceptor that unwraps `response.data`.
- `menuService.js`, `tableService.js`, `orderService.js`, and `healthService.js` all return the unwrapped API envelope `{ statusCode, success, message, data }`.

---

## 7. Database Models & Schemas

### `Category` (`server/src/models/Category.js`)
- `name` (String, required, unique)
- `slug` (String)
- `emoji` (String, default `'🍽️'`)
- `description` (String)
- `isActive` (Boolean, default `true`)
- `timestamps: true`

### `Product` (`server/src/models/Product.js`)
- `name` (String, required), `description`, `tagline`, `price` (Number, required, min 0)
- `categoryId` (ObjectId ref `'Category'`, required)
- `isVeg` (Boolean, default `true`), `isAvailable` (Boolean, default `true`), `isFeatured` (Boolean, default `false`)
- `prepTime` (String, default `'15 min'`), `rating` (Number, default `4.8`), `icon`, `accent`
- `spiceOptions` (`[String]`)
- `sizes` (`[{ id, label, priceDelta }]`)
- `addons` (`[{ id, label, price }]`)
- `timestamps: true`

### `Table` (`server/src/models/Table.js`)
- `tableNumber` (String, required, unique)
- `seats` (Number, default `4`, min `1`)
- `area` (String, default `'Main Hall'`)
- `status` (`'active' | 'inactive'`, default `'active'`)
- `qrToken` (String, required)
- `timestamps: true`

### `Order` (`server/src/models/Order.js`)
- `orderCode` (String, required, unique)
- `tableNumber` (String, required), `customerName`, `phone`
- `diningMode` (`'dine-in' | 'takeaway'`), `paymentMethod` (`'upi' | 'card' | 'counter'`)
- `status` (`'placed' | 'preparing' | 'ready' | 'served'`, default `'placed'`)
- `estimatedMinutes` (Number, default `15`)
- `items`: `[{ dishId, name, icon, isVeg, unitPrice, quantity, selectedSize, selectedAddons, spiceLevel, notes }]`
- `totals`: `{ subtotal, discount, tax, total }`
- `timestamps: true`

### `User` (`server/src/models/User.js`) — *Not yet mounted*
- CommonJS schema (`name`, `email`, `password` hashed via `bcryptjs`, `role`: `'admin' | 'staff' | 'kitchen'`, `restaurantId`, `isActive`).

---

## 8. Implemented & Pending Features

### Implemented
- Full warm-light Design System (`Tailwind v4 @theme`, `Manrope`/`Inter`, Framer Motion `<MotionConfig reducedMotion="user">`).
- Customer QR flow: Table route binding (`/table/:tableId`), Menu search/filter/sort, Dish customization modal & detail page, Cart drawer & Cart page with promo codes + GST, Checkout creating MongoDB orders, 4-stage Order Tracking timeline.
- Admin Console: Dashboard v2 with real-data KPIs & charts (`AnimatedNumber`, revenue bar chart, order pipeline, popular dishes, category mix), Menu & Category CRUD with 1-click Active/Inactive availability toggle, Order management with search/status controls, Table management with Active/Inactive toggle + QR generation & PNG download.
- Kitchen Display System: 4-column ticket board (`placed`, `preparing`, `ready`, `served`) with elapsed time alerts, highlighted special notes, and 1-click status progression.
- MongoDB connection + seed scripts (`seedData.js` & `seedMoreData.js`) with 8 categories, 16 products, 10 tables, and 8 orders.

### Pending / Future Phases
- **Authentication & Authorization**: Convert `User.js` to ESM, install `bcryptjs` and `jsonwebtoken`, build `/api/auth` routes + JWT `protect`/`authorize` middleware, and protect `/admin` & `/kitchen` routes on the frontend.
- **Client-Side Socket.IO Listener**: `server/src/sockets/index.js` and `orderController.js` already emit `order:created` and `order:statusUpdated`; install `socket.io-client` in `client/` and subscribe so Kitchen & Order Tracking auto-refresh without manual reload/click.
- **Cloudinary Image Uploads**: Wire `multer` + `cloudinary` in ESM if direct image file uploads are needed instead of URL/curated mapping.
- **Online Payment Gateway**: Integrate Razorpay/Stripe checkout verification (currently UI payment selector records `upi` / `card` / `counter`).
- **Bundle Code Splitting**: `vite build` currently emits a single `~617 kB` JS chunk; add `React.lazy` route splitting if desired.

---

## 9. Environment Setup & Run Commands

### Environment Variables (Reference Only)
- **`server/.env.example`**:
  - `NODE_ENV`, `PORT` (`5000`), `CLIENT_URL` (`http://localhost:5173`), `MONGO_URI` (local MongoDB or Atlas URI), `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **`client/.env.example`**:
  - `VITE_API_BASE_URL` (`http://localhost:5000/api`), `VITE_SOCKET_URL` (`http://localhost:5000`), `VITE_APP_NAME` (`TableTap`).

### Commands
```bash
# 1. Seed MongoDB (run inside server/)
cd server
npm install
node src/utils/seedData.js
node src/utils/seedMoreData.js

# 2. Start Backend API (port 5000)
npm run dev

# 3. Start Frontend (run inside client/, port 5173)
cd ../client
npm install
npm run dev

# 4. Production Frontend Build
npm run build
```

---

## 10. Important Files for Future Development

| Area | Key Files |
|---|---|
| Router & App Hydration | `client/src/App.jsx` |
| Redux Store & Slices | `client/src/redux/store.js`, `client/src/redux/slices/*.js` |
| API Client & Services | `client/src/services/api.js`, `menuService.js`, `orderService.js`, `tableService.js` |
| Design Tokens & Motion | `client/src/index.css`, `client/src/components/motion/MotionPrimitives.jsx` |
| Express Entry & Routes | `server/src/server.js`, `server/src/routes/index.js` |
| Database & Seeders | `server/src/config/db.js`, `server/src/utils/seedData.js`, `seedMoreData.js` |
| Real-Time Sockets | `server/src/sockets/index.js`, `server/src/controllers/orderController.js` |
| Pending Auth Model | `server/src/models/User.js` (requires ESM conversion before mounting) |


---

## 11. Final Production Features & Interview Revision Summary

### 30-Second Project Pitch
> **TableTap** is a full-stack MERN + Socket.IO smart restaurant ordering platform. Customers scan a table-specific QR code (`/table/:tableId?token=...`) to browse the menu, customize dishes, place orders, track live kitchen progress, and call their assigned waiter—without installing an app. Staff use role-based dashboards (**Admin**, **Kitchen**, **Waiter**) secured with JWT authentication and powered by real-time WebSocket updates.

### Production Upgrades Added
1. **Staff Authentication & RBAC (`/login`, `/api/auth/*`)**:
   - `server/src/models/User.js` (ESM, `bcryptjs` password hashing, roles: `admin`, `kitchen`, `waiter`).
   - `server/src/middleware/authMiddleware.js` (`protect` JWT verification, `authorize(...roles)`).
   - `server/src/controllers/authController.js` & `server/src/routes/authRoutes.js` (`login`, `me`, `listStaff`, `createStaff`, `updateStaff`).
   - `client/src/pages/auth/LoginPage.jsx`, `client/src/components/ProtectedRoute.jsx`, `client/src/pages/admin/StaffManagementPage.jsx`.
2. **QR Verification & Server-Side Order Pricing**:
   - `GET /api/tables/verify?table=...&token=...` verifies `tableNumber`, `qrToken`, and `status === 'active'`.
   - `POST /api/orders` re-verifies the table QR token and recalculates `unitPrice`, `subtotal`, `discount`, `tax` (5% GST), and `total` on the server from MongoDB `Product` documents.
   - `PATCH /api/orders/:id/status` enforces valid transitions (`placed → preparing → ready → served`).
3. **Call Waiter & Waiter Dashboard (`/waiter`, `/api/waiter-calls/*`)**:
   - `server/src/models/WaiterCall.js` (`tableId`, `tableNumber`, `assignedWaiterId`, `requestType`, `message`, `status`: `pending | accepted | completed | cancelled`, `acceptedAt`, `completedAt`).
   - `Table.js` includes `assignedWaiterId` referencing `User`.
   - `client/src/components/customer/CallWaiterModal.jsx` + **Call Waiter** button in `CustomerLayout.jsx`.
   - `client/src/pages/waiter/WaiterDashboardPage.jsx` with notification bell, unread count, Accept/Complete call actions, Ready-to-Serve orders, and Assigned Tables.
4. **Authenticated Socket.IO Rooms (`server/src/sockets/index.js`, `client/src/services/socket.js`)**:
   - Staff authenticate via JWT handshake and join `user:<userId>` and `role:<role>` rooms.
   - Customers join `table:<tableNumber>` for live order & waiter call updates.
   - Events: `order:created`, `order:statusChanged`, `waiter-call:created`, `waiter-call:assigned`, `waiter-call:accepted`, `waiter-call:completed`, `waiter-call:cancelled`.

### Quick Interview Q&A
- **Why recalculate order totals on the backend?**  
  Never trust client-side prices; the server looks up `Product`, `sizes`, `addons`, and coupon rules in MongoDB.
- **How are duplicate waiter calls prevented?**  
  `createWaiterCall` checks `WaiterCall.findOne({ tableId, status: 'pending' })` and returns `409 Conflict` if a pending request already exists.
- **How are notifications routed to the right waiter?**  
  `WaiterCall` reads `table.assignedWaiterId` and emits to `user:<waiterId>` (or `role:waiter` if unassigned) plus `role:admin`.
- **How do identical dishes with different customizations stay separate in the cart?**  
  `cartSlice.js` builds a deterministic `cartKey` from `dishId + sizeId + sorted(addonIds) + spiceLevel + notes`.
