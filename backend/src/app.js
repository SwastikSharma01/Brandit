
const express = require("express");
const cors = require("cors");

// Member 1 – Authentication, Profiles & Admin
const authRoutes = require("./modules/member1/routes/authRoutes");
const userRoutes = require("./modules/member1/routes/userRoutes");
const adminRoutes = require("./modules/member1/routes/adminRoutes");

// Member 2 – Campaigns & Applications
const campaignRoutes = require("./modules/member2/campaigns/routes/campaignRoutes");
const applicationRoutes = require("./modules/member2/applications/routes/applicationRoutes");

// Member 3 – Creator Discovery, Matching & Reviews
const matchRoutes = require("./modules/member3/routes/matchRoutes");
const creatorRoutes = require("./modules/member3/routes/creatorRoutes");
const shortlistRoutes = require("./modules/member3/routes/shortlistRoutes");
const reviewRoutes = require("./modules/member3/routes/reviewRoutes");

// Member 4 – Collaboration, Messaging & Payments
const collaborationRoutes = require("./modules/member4/routes/collaborationRoutes");
const messageRoutes = require("./modules/member4/routes/messageRoutes");
const paymentRoutes = require("./modules/member4/routes/paymentRoutes");

const app = express();

// Don't advertise the framework/version in response headers.
app.disable("x-powered-by");

// Middleware
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",").map((o) => o.trim());
app.use(cors({
    origin: allowedOrigins,
    credentials: true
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

// API routes – Member 2 & Member 3
app.use("/api/campaigns", matchRoutes);
app.use("/api/campaigns", campaignRoutes);
app.use("/api", applicationRoutes);
app.use("/api/creators", creatorRoutes);
app.use("/api/shortlists", shortlistRoutes);
app.use("/api/reviews", reviewRoutes);

// API routes – Member 4
app.use("/api/collaborations", collaborationRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/payments", paymentRoutes);

// Fallback error handler (keep LAST).
app.use((err, req, res, next) => {
    const isBadJson = err.type === "entity.parse.failed";
    const statusCode = isBadJson ? 400 : (err.statusCode || err.status || 500);

    if (statusCode >= 500) console.error(err);

    res.status(statusCode).json({
        success: false,
        message: isBadJson
            ? "Request body must be valid JSON"
            : (statusCode >= 500 ? "Internal server error" : err.message),
        data: null
    });
});

module.exports = app;
