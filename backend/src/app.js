const express = require("express");
const cors = require("cors");

const campaignRoutes = require("./modules/member2/campaigns/routes/campaignRoutes");
const applicationRoutes = require("./modules/member2/applications/routes/applicationRoutes");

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

// API routes
app.use("/api/campaigns", campaignRoutes);
app.use("/api", applicationRoutes);

module.exports = app;