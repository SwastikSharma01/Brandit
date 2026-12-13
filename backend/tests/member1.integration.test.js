// Member 1 integration tests – run against a REAL MongoDB.
// Uses only Node built-ins (node:test + fetch), no extra packages.
//
// Usage (from backend/):
//   MONGO_URI_TEST="mongodb+srv://.../brandit_test" npm run test:member1
//
// Use a SEPARATE test database: every collection used here is wiped.

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-for-member1";
process.env.NODE_ENV = "test";
process.env.DISABLE_RATE_LIMIT = "true";

const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");

const MONGO_URI = process.env.MONGO_URI_TEST;
if (!MONGO_URI) {
    console.error("Set MONGO_URI_TEST to a throwaway database to run these tests.");
    process.exit(1);
}
if (MONGO_URI === process.env.MONGO_URI) {
    console.error("MONGO_URI_TEST must not be the main database.");
    process.exit(1);
}

const app = require("../src/app");
const User = require("../src/modules/member1/models/User");
const BrandProfile = require("../src/modules/member1/models/BrandProfile");
const CreatorProfile = require("../src/modules/member1/models/CreatorProfile");

let server;
let base;

const api = async (method, path, { body, token } = {}) => {
    const res = await fetch(`${base}${path}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: body ? JSON.stringify(body) : undefined
    });
    return { status: res.status, body: await res.json() };
};

const state = {};

before(async () => {
    await mongoose.connect(MONGO_URI);
    await Promise.all([User.deleteMany({}), BrandProfile.deleteMany({}), CreatorProfile.deleteMany({})]);
    await Promise.all([User.syncIndexes(), BrandProfile.syncIndexes(), CreatorProfile.syncIndexes()]);

    await User.create({ name: "Admin", email: "admin@test.com", password: "Admin1234", role: "ADMIN" });

    server = app.listen(0);
    base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
    server?.close();
    await mongoose.disconnect();
});

test("register brand creates user + brand profile and returns a token", async () => {
    const r = await api("POST", "/auth/register", {
        body: {
            name: "Asha Bakery",
            email: "Brand@Test.com",
            password: "Brand1234",
            role: "brand",
            profile: { businessName: "Asha's Bakery", city: "Panchkula", category: "Food" }
        }
    });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    assert.equal(r.body.data.user.email, "brand@test.com");
    assert.equal(r.body.data.user.role, "BRAND");
    assert.equal(r.body.data.user.password, undefined);
    assert.equal(r.body.data.profile.businessName, "Asha's Bakery");
    assert.ok(r.body.data.token);
    state.brandToken = r.body.data.token;
    state.brandId = r.body.data.user._id;
});

test("register creator creates creator profile with defaults", async () => {
    const r = await api("POST", "/auth/register", {
        body: {
            name: "Rohan Eats",
            email: "creator@test.com",
            password: "Creator123",
            role: "CREATOR",
            profile: { city: "Chandigarh", categories: ["Food", "Food", "Lifestyle"] }
        }
    });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    assert.equal(r.body.data.profile.displayName, "Rohan Eats");
    assert.deepEqual(r.body.data.profile.categories, ["Food", "Lifestyle"]);
    assert.equal(r.body.data.profile.verification.status, "UNVERIFIED");
    state.creatorToken = r.body.data.token;
    state.creatorId = r.body.data.user._id;
});

test("registration rejects ADMIN role, duplicates, weak passwords and missing profile fields", async () => {
    const admin = await api("POST", "/auth/register", {
        body: { name: "Evil", email: "evil@test.com", password: "Evil12345", role: "ADMIN" }
    });
    assert.equal(admin.status, 400);

    const dup = await api("POST", "/auth/register", {
        body: { name: "Dup", email: "brand@test.com", password: "Brand1234", role: "BRAND", profile: { businessName: "X", city: "Y" } }
    });
    assert.equal(dup.status, 409);

    const weak = await api("POST", "/auth/register", {
        body: { name: "Weak", email: "weak@test.com", password: "short", role: "CREATOR", profile: { city: "Y" } }
    });
    assert.equal(weak.status, 400);

    const noCity = await api("POST", "/auth/register", {
        body: { name: "No City", email: "nocity@test.com", password: "Brand1234", role: "BRAND", profile: { businessName: "X" } }
    });
    assert.equal(noCity.status, 400);
    assert.equal(await User.countDocuments({ email: "nocity@test.com" }), 0);
});

test("login works, wrong password fails with a generic message", async () => {
    const ok = await api("POST", "/auth/login", { body: { email: "brand@test.com", password: "Brand1234" } });
    assert.equal(ok.status, 200);
    assert.ok(ok.body.data.token);

    const bad = await api("POST", "/auth/login", { body: { email: "brand@test.com", password: "Wrong1234" } });
    assert.equal(bad.status, 401);
    const unknown = await api("POST", "/auth/login", { body: { email: "nobody@test.com", password: "Wrong1234" } });
    assert.equal(unknown.status, 401);
    assert.equal(bad.body.message, unknown.body.message);

    const admin = await api("POST", "/auth/login", { body: { email: "admin@test.com", password: "Admin1234" } });
    assert.equal(admin.status, 200);
    state.adminToken = admin.body.data.token;
    state.adminId = admin.body.data.user._id;
});

test("GET /auth/me requires a valid token", async () => {
    assert.equal((await api("GET", "/auth/me")).status, 401);
    assert.equal((await api("GET", "/auth/me", { token: "garbage" })).status, 401);

    const me = await api("GET", "/auth/me", { token: state.creatorToken });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.role, "CREATOR");
    assert.equal(me.body.data.profile.city, "Chandigarh");
});

test("PATCH /users/profile updates name and whitelisted profile fields only", async () => {
    const r = await api("PATCH", "/users/profile", {
        token: state.creatorToken,
        body: {
            name: "Rohan Singh",
            role: "ADMIN",
            profile: {
                bio: "Food reviewer",
                platforms: [
                    { platform: "instagram", handle: "@rohaneats", followers: 4200 },
                    { platform: "YOUTUBE", handle: "RohanEats", followers: 800 }
                ],
                verification: { status: "VERIFIED" }
            }
        }
    });
    assert.equal(r.status, 200, JSON.stringify(r.body));
    assert.equal(r.body.data.user.name, "Rohan Singh");
    assert.equal(r.body.data.user.role, "CREATOR");
    assert.equal(r.body.data.profile.totalFollowers, 5000);
    assert.equal(r.body.data.profile.verification.status, "UNVERIFIED");

    const bad = await api("PATCH", "/users/profile", {
        token: state.creatorToken,
        body: { profile: { platforms: [{ platform: "MYSPACE", handle: "x" }] } }
    });
    assert.equal(bad.status, 400);
});

test("GET /users/:id hides private fields from other users", async () => {
    const asBrand = await api("GET", `/users/${state.creatorId}`, { token: state.brandToken });
    assert.equal(asBrand.status, 200);
    assert.equal(asBrand.body.data.user.email, undefined);
    assert.equal(asBrand.body.data.profile.bio, "Food reviewer");

    const asSelf = await api("GET", `/users/${state.creatorId}`, { token: state.creatorToken });
    assert.equal(asSelf.body.data.user.email, "creator@test.com");

    assert.equal((await api("GET", "/users/not-an-id", { token: state.brandToken })).status, 400);
    assert.equal((await api("GET", `/users/${new mongoose.Types.ObjectId()}`, { token: state.brandToken })).status, 404);
});

test("creator verification flow: request → admin rejects → request → admin verifies", async () => {
    const brandTry = await api("POST", "/users/profile/verification-request", { token: state.brandToken });
    assert.equal(brandTry.status, 403);

    const req1 = await api("POST", "/users/profile/verification-request", { token: state.creatorToken });
    assert.equal(req1.status, 200);
    assert.equal(req1.body.data.verification.status, "PENDING");

    const again = await api("POST", "/users/profile/verification-request", { token: state.creatorToken });
    assert.equal(again.status, 409);

    const pending = await api("GET", "/admin/creators", { token: state.adminToken });
    assert.equal(pending.status, 200);
    assert.equal(pending.body.data.length, 1);

    const rejectNoNote = await api("PATCH", `/admin/creators/${state.creatorId}/verify`, {
        token: state.adminToken, body: { status: "REJECTED" }
    });
    assert.equal(rejectNoNote.status, 400);

    const reject = await api("PATCH", `/admin/creators/${state.creatorId}/verify`, {
        token: state.adminToken, body: { status: "REJECTED", note: "Add your Instagram link" }
    });
    assert.equal(reject.status, 200);
    assert.equal(reject.body.data.verification.status, "REJECTED");

    await api("POST", "/users/profile/verification-request", { token: state.creatorToken });
    const verify = await api("PATCH", `/admin/creators/${state.creatorId}/verify`, {
        token: state.adminToken, body: { status: "verified" }
    });
    assert.equal(verify.status, 200);
    assert.equal(verify.body.data.verification.status, "VERIFIED");

    const notCreator = await api("PATCH", `/admin/creators/${state.brandId}/verify`, {
        token: state.adminToken, body: { status: "VERIFIED" }
    });
    assert.equal(notCreator.status, 404);
});

test("admin routes are ADMIN-only", async () => {
    assert.equal((await api("GET", "/admin/users")).status, 401);
    assert.equal((await api("GET", "/admin/users", { token: state.brandToken })).status, 403);
    assert.equal((await api("GET", "/admin/stats", { token: state.creatorToken })).status, 403);
});

test("admin can list, filter and search users", async () => {
    const all = await api("GET", "/admin/users", { token: state.adminToken });
    assert.equal(all.status, 200);
    assert.equal(all.body.pagination.total, 3);

    const creators = await api("GET", "/admin/users?role=creator", { token: state.adminToken });
    assert.equal(creators.body.data.length, 1);
    assert.equal(creators.body.data[0].profile.city, "Chandigarh");

    const search = await api("GET", "/admin/users?search=asha", { token: state.adminToken });
    assert.equal(search.body.data.length, 1);

    const badRole = await api("GET", "/admin/users?role=king", { token: state.adminToken });
    assert.equal(badRole.status, 400);

    const stats = await api("GET", "/admin/stats", { token: state.adminToken });
    assert.equal(stats.body.data.totalUsers, 3);
    assert.equal(stats.body.data.creatorVerification.VERIFIED, 1);
});

test("suspension blocks login and existing tokens; reactivation restores access", async () => {
    const self = await api("PATCH", `/admin/users/${state.adminId}/status`, {
        token: state.adminToken, body: { status: "SUSPENDED" }
    });
    assert.equal(self.status, 400);

    const suspend = await api("PATCH", `/admin/users/${state.brandId}/status`, {
        token: state.adminToken, body: { status: "suspended", reason: "Spam campaigns" }
    });
    assert.equal(suspend.status, 200);
    assert.equal(suspend.body.data.status, "SUSPENDED");

    assert.equal((await api("GET", "/auth/me", { token: state.brandToken })).status, 403);
    assert.equal((await api("POST", "/auth/login", { body: { email: "brand@test.com", password: "Brand1234" } })).status, 403);
    assert.equal((await api("GET", `/users/${state.brandId}`, { token: state.creatorToken })).status, 404);

    const activate = await api("PATCH", `/admin/users/${state.brandId}/status`, {
        token: state.adminToken, body: { status: "ACTIVE" }
    });
    assert.equal(activate.status, 200);
    assert.equal((await api("GET", "/auth/me", { token: state.brandToken })).status, 200);
});

test("forgot + reset password; old tokens stop working", async () => {
    const unknown = await api("POST", "/auth/forgot-password", { body: { email: "nobody@test.com" } });
    assert.equal(unknown.status, 200);
    assert.equal(unknown.body.data, null);

    const forgot = await api("POST", "/auth/forgot-password", { body: { email: "creator@test.com" } });
    assert.equal(forgot.status, 200);
    const resetToken = forgot.body.data.devResetToken;
    assert.ok(resetToken);

    // Wait so the new password timestamp is strictly after the old token's iat.
    await new Promise((r) => setTimeout(r, 1100));

    const reset = await api("POST", `/auth/reset-password/${resetToken}`, { body: { password: "NewPass123" } });
    assert.equal(reset.status, 200, JSON.stringify(reset.body));

    const reuse = await api("POST", `/auth/reset-password/${resetToken}`, { body: { password: "Another123" } });
    assert.equal(reuse.status, 400);

    assert.equal((await api("GET", "/auth/me", { token: state.creatorToken })).status, 401);
    assert.equal((await api("GET", "/auth/me", { token: reset.body.data.token })).status, 200);

    const login = await api("POST", "/auth/login", { body: { email: "creator@test.com", password: "NewPass123" } });
    assert.equal(login.status, 200);
    state.creatorToken = login.body.data.token;
});

test("change password requires the current password and returns a fresh token", async () => {
    const wrong = await api("PATCH", "/auth/change-password", {
        token: state.creatorToken, body: { currentPassword: "Nope12345", newPassword: "Fresh1234" }
    });
    assert.equal(wrong.status, 401);

    await new Promise((r) => setTimeout(r, 1100));
    const ok = await api("PATCH", "/auth/change-password", {
        token: state.creatorToken, body: { currentPassword: "NewPass123", newPassword: "Fresh1234" }
    });
    assert.equal(ok.status, 200);
    assert.equal((await api("GET", "/auth/me", { token: ok.body.data.token })).status, 200);
});

test("Member 2 compatibility: protect sets req.user = { id, role }", async () => {
    const { protect } = require("../src/middleware/authMiddleware");
    const me = await api("POST", "/auth/login", { body: { email: "brand@test.com", password: "Brand1234" } });

    const req = { headers: { authorization: `Bearer ${me.body.data.token}` } };
    await new Promise((resolve, reject) => {
        protect(req, { status: () => ({ json: (b) => reject(new Error(b.message)) }) }, resolve);
    });
    assert.equal(typeof req.user.id, "string");
    assert.equal(req.user.id, state.brandId);
    assert.equal(req.user.role, "BRAND");
});
