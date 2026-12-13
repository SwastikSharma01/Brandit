const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET is not set. Add it to backend/.env");
    }
    return secret;
};

// Signs an access token. Payload stays small: the user is
// re-loaded from the database on every request by `protect`.
const signAccessToken = (user) => {
    return jwt.sign(
        { sub: user._id.toString(), role: user.role },
        getJwtSecret(),
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};

const verifyAccessToken = (token) => {
    return jwt.verify(token, getJwtSecret());
};

// Password-reset tokens: the raw token goes to the user,
// only its SHA-256 hash is stored.
const createResetToken = () => {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = hashToken(rawToken);
    return { rawToken, hashedToken };
};

const hashToken = (token) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};

module.exports = {
    signAccessToken,
    verifyAccessToken,
    createResetToken,
    hashToken
};
