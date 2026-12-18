
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const env = require("./config/env");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const healthRoutes = require("./routes/healthRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const productRoutes = require("./routes/productRoutes");
const tableRoutes = require("./routes/tableRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
    env.clientUrl,
    "https://dineza-smart-qr-ordering-system.vercel.app",
];

app.use(
    cors({
        origin: (origin, callback) => {
            if (
                !origin ||
                allowedOrigins.includes(origin) ||
                /^https:\/\/dineza-smart-qr-ordering-system-[a-z0-9-]+-pushpraj12\.vercel\.app$/.test(origin)
            ) {
                return callback(null, true);
            }

            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.get("/", (req, res) => {
    res.json({
        success: true,
        name: "Scan & Savor API",
        message: "Smart QR Ordering System backend is running.",
    });
});

app.use("/api/health", healthRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/tables", tableRoutes);

// Phase 2+ route mounts:
// app.use("/api/auth", require("./routes/authRoutes"));
// app.use("/api/orders", require("./routes/orderRoutes"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
