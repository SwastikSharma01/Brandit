export const ROLES = Object.freeze({ BRAND: "BRAND", CREATOR: "CREATOR", ADMIN: "ADMIN" });

// Where to send someone right after they log in.
// Other members can change BRAND/CREATOR targets once their dashboards exist.
export const homePathForRole = (role) => {
  if (role === ROLES.ADMIN) return "/admin";
  return "/profile";
};

export const roleLabel = (role) =>
  ({ BRAND: "Business", CREATOR: "Creator", ADMIN: "Admin" })[role] || role;

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—";

export const formatNumber = (n) => new Intl.NumberFormat("en-IN").format(Number(n) || 0);

// Mirrors the backend rule so users see problems before submitting.
export const passwordProblem = (pw) => {
  if (!pw || pw.length < 8) return "At least 8 characters";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Include at least one letter and one number";
  return null;
};

export const splitList = (text) =>
  String(text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
