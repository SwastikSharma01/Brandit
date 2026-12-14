const express = require("express");
const cors = require("cors");

// Member 1 – Authentication, Profiles & Admin
const authRoutes = require("../../../../../../Brandit-feature-member1-auth-admin/backend/src/modules/member1/routes/authRoutes");
const userRoutes = require("../../../../../../Brandit-feature-member1-auth-admin/backend/src/modules/member1/routes/userRoutes");
const adminRoutes = require("../../../../../../Brandit-feature-member1-auth-admin/backend/src/modules/member1/routes/adminRoutes");

const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to BrandIt API"
    });
});

// API routes – Member 1
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// Fallback error handler (keep LAST). Module routers handle their own
// errors; this catches app-level ones such as malformed JSON bodies
// so clients always get the standard JSON response, never HTML.
app.use((err, req, res, next) => {
    const isBadJson = err.type === "entity.parse.failed";
    const statusCode = isBadJson ? 400 : (err.statusCode || err.status || 500);

    if (statusCode >= 500) console.error(err);

    res.status(statusCode).json({
        success: false,
        message: isBadJson ? "Request body must be valid JSON" : (statusCode >= 500 ? "Internal server error" : err.message),
        data: null
    });
});

module.exports = app;