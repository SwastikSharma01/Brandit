
const express = require("express");
const cors = require("cors");

// Member 1 - Authentication, Profiles & Admin
const authRoutes = require("./modules/member1/routes/authRoutes");
const userRoutes = require("./modules/member1/routes/userRoutes");
const adminRoutes = require("./modules/member1/routes/adminRoutes");

// Member 2 - Campaigns & Applications
const campaignRoutes = require("./modules/member2/campaigns/routes/campaignRoutes");
const applicationRoutes = require("./modules/member2/applications/routes/applicationRoutes");

// Member 3 - Creator Discovery, Matching, Shortlists & Reviews
const creatorRoutes = require("./modules/member3/routes/creatorRoutes");
const matchRoutes = require("./modules/member3/routes/matchRoutes");
const shortlistRoutes = require("./modules/member3/routes/shortlistRoutes");
const reviewRoutes = require("./modules/member3/routes/reviewRoutes");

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

// Member 1 routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);

// Member 3 campaign matching route
// Keep before Member 2 campaign routes
app.use("/api/campaigns", matchRoutes);

// Member 2 routes
app.use("/api/campaigns", campaignRoutes);
app.use("/api", applicationRoutes);

// Member 3 routes
app.use("/api/creators", creatorRoutes);
app.use("/api/shortlists", shortlistRoutes);
app.use("/api/reviews", reviewRoutes);

// Error handler - MUST remain last
app.use((err, req, res, next) => {
    const isBadJson = err.type === "entity.parse.failed";
    const statusCode = isBadJson
        ? 400
        : (err.statusCode || err.status || 500);

    if (statusCode >= 500) console.error(err);

    res.status(statusCode).json({
        success: false,
        message: isBadJson
            ? "Request body must be valid JSON"
            : (statusCode >= 500
                ? "Internal server error"
                : err.message),
        data: null
    });
});

module.exports = app;
