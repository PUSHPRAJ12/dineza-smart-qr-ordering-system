# Smart QR-Based Restaurant Ordering & Management System

A full-stack MERN application enabling contactless QR-based table ordering for customers, real-time kitchen order management via Socket.IO, and comprehensive restaurant administration.

## Project Structure

```text
smart-qr-ordering/
│
├── client/
│   └── src/
│       ├── assets/        # Static assets & brand visuals
│       ├── components/    # Reusable UI components
│       ├── pages/
│       │   ├── customer/  # QR landing, menu, cart & order tracking
│       │   ├── admin/     # Admin dashboard, menu, tables & QR manager
│       │   └── kitchen/   # Live kitchen display system (KDS)
│       ├── layouts/       # Customer, Admin, and Kitchen shell layouts
│       ├── redux/         # Redux Toolkit store & slices
│       ├── services/      # Axios API client & service modules
│       ├── hooks/         # Custom React hooks
│       └── App.jsx        # Application router & theme provider
│
├── server/
│   └── src/
│       ├── config/        # Database, Cloudinary, and environment config
│       ├── controllers/   # Route request handlers
│       ├── middleware/    # Auth, error handling & validation middleware
│       ├── models/        # Mongoose schemas & models
│       ├── routes/        # Express API route definitions
│       ├── services/      # Business logic & external integrations
│       ├── sockets/       # Socket.IO real-time event handlers
│       ├── utils/         # Shared helpers, errors & response formatters
│       └── server.js      # Express + HTTP server entry point
│
├── .gitignore
└── README.md
```

## Tech Stack

- **Frontend:** React, Vite, React Router, Redux Toolkit, Axios, Lucide React
- **Backend:** Node.js, Express, MongoDB Atlas (Mongoose), Socket.IO, JWT, Helmet, Morgan, CORS

## Getting Started (Phase 1)

### 1. Backend Setup

```bash
cd server
cp .env.example .env
# Update MONGO_URI in .env with your MongoDB Atlas connection string
npm install
npm run dev
```

### 2. Frontend Setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

## Implementation Roadmap

1. **Phase 1 – Project Setup & Foundation** *(Current)*: React + Vite, Express + MongoDB Atlas config, folder structure, UI theme & reusable components.
2. **Phase 2 – Authentication & Admin**: Admin auth, JWT, role-based authorization, admin dashboard.
3. **Phase 3 – Menu & QR Generation**: Categories, Food CRUD, Cloudinary uploads, Table & QR code generation.
4. **Phase 4 – Customer Ordering**: QR landing, digital menu, customization, cart & checkout.
5. **Phase 5 – Real-Time Management**: Kitchen dashboard, Socket.IO live tracking, status management, payments.
6. **Phase 6 – Testing & Deployment**: Postman API tests, responsiveness, security audit, production deployment.
