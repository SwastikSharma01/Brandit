// Minimal in-memory rate limiter (per IP, per route group).
// Good enough for a single server instance; swap for
// express-rate-limit + a shared store if the backend is scaled out.

const rateLimit = ({ windowMs, max, message }) => {
    const hits = new Map();

    return (req, res, next) => {
        if (process.env.DISABLE_RATE_LIMIT === "true") return next();

        const now = Date.now();
        const key = req.ip || req.socket?.remoteAddress || "unknown";
        const entry = hits.get(key);

        if (!entry || now > entry.resetAt) {
            hits.set(key, { count: 1, resetAt: now + windowMs });
            return next();
        }

        entry.count += 1;
        if (entry.count > max) {
            res.set("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
            return res.status(429).json({ success: false, message, data: null });
        }

        return next();
    };
};

module.exports = rateLimit;
