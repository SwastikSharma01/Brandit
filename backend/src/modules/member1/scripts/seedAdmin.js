// Creates (or promotes) the first ADMIN account.
// Public registration never allows the ADMIN role.
//
// Usage (from backend/):
//   1. Add ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD to backend/.env
//   2. npm run seed:admin

require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../../../config/db");
const User = require("../models/User");
const { ROLES, USER_STATUS } = require("../constants");

const run = async () => {
    const name = process.env.ADMIN_NAME || "BrandIt Admin";
    const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "";

    if (!email || password.length < 8) {
        console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in backend/.env");
        process.exit(1);
    }

    await connectDB();

    let user = await User.findOne({ email });

    if (user) {
        user.role = ROLES.ADMIN;
        user.status = USER_STATUS.ACTIVE;
        await user.save({ validateBeforeSave: false });
        console.log(`Existing user ${email} is now an ADMIN.`);
    } else {
        user = await User.create({ name, email, password, role: ROLES.ADMIN });
        console.log(`Admin account created for ${email}.`);
    }

    await mongoose.disconnect();
};

run().catch(async (error) => {
    console.error("Failed to seed admin:", error.message);
    await mongoose.disconnect();
    process.exit(1);
});
