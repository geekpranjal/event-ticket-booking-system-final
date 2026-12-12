const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/healthRoutes");
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

const app = express();

// Allow local development and the deployed frontend. FRONTEND_URL may contain
// additional comma-separated origins for preview deployments.
const allowedOrigins = new Set([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://event-ticket-booking-system-final.vercel.app"
]);

if (process.env.FRONTEND_URL) {
    process.env.FRONTEND_URL.split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean)
        .forEach((origin) => allowedOrigins.add(origin));
}

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
            return callback(null, true);
        }
        return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middleware
app.use(express.json());

// Keep login requests observable and hold them until the one startup MongoDB
// connection is ready. The promise is set by server.js and is absent in tests.
app.use("/api/auth", (req, res, next) => {
    if (req.method !== "POST" || req.path !== "/login") {
        return next();
    }

    const startedAt = Date.now();
    console.info(JSON.stringify({ event: "auth.login.received" }));
    res.once("finish", () => {
        console.info(JSON.stringify({
            event: "auth.login.completed",
            statusCode: res.statusCode,
            durationMs: Date.now() - startedAt
        }));
    });

    const dbReady = app.locals.dbReady;
    if (!dbReady) {
        return next();
    }

    return dbReady.then(() => next()).catch(() => {
        if (!res.headersSent) {
            return res.status(503).json({
                success: false,
                message: "The database is temporarily unavailable. Please try again shortly."
            });
        }
        return undefined;
    });
});

// Root route
app.get("/", (req, res) => {
    res.send("Event Ticket Booking System Backend is Running!");
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/bookings", bookingRoutes);

module.exports = app;
