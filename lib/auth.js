// ============================================================
// STVN — Minimal single-password gate using a signed cookie.
// No database, no user accounts — just "is this my person".
// ============================================================
import crypto from "node:crypto";

const COOKIE = "stvn_session";
const MAX_AGE_DAYS = 30;

function secret() {
  // SESSION_SECRET should be set in production. Fall back to the password
  // so the app still works if only APP_PASSWORD is configured.
  return process.env.SESSION_SECRET || process.env.APP_PASSWORD || "stvn-dev-secret";
}

function sign(value) {
  const h = crypto.createHmac("sha256", secret()).update(value).digest("hex");
  return `${value}.${h}`;
}

function verify(signed) {
  if (!signed || !signed.includes(".")) return false;
  const idx = signed.lastIndexOf(".");
  const value = signed.slice(0, idx);
  const expected = sign(value);
  // constant-time compare
  const a = Buffer.from(signed);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;
  // not expired
  const ts = Number(value.split(":")[1] || 0);
  const ageMs = Date.now() - ts;
  return ageMs < MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
}

export function passwordRequired() {
  return Boolean(process.env.APP_PASSWORD && process.env.APP_PASSWORD.length > 0);
}

export function checkPassword(input) {
  const real = process.env.APP_PASSWORD || "";
  if (!real) return true; // no password configured → open
  const a = Buffer.from(String(input));
  const b = Buffer.from(real);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function issueCookie(res) {
  const token = sign(`stvn:${Date.now()}`);
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE_DAYS * 24 * 60 * 60 * 1000,
    path: "/"
  });
}

export function clearCookie(res) {
  res.clearCookie(COOKIE, { path: "/" });
}

export function isAuthed(req) {
  if (!passwordRequired()) return true;
  return verify(req.cookies?.[COOKIE]);
}

// Express middleware: protect everything except the login flow & its assets.
export function requireAuth(openPaths = []) {
  return (req, res, next) => {
    if (!passwordRequired()) return next();
    const p = req.path;
    const open =
      openPaths.includes(p) ||
      p.startsWith("/css/") ||
      p.startsWith("/assets/") ||
      p === "/login.html" ||
      p === "/api/login" ||
      p === "/healthz";
    if (open) return next();
    if (isAuthed(req)) return next();
    // API calls get JSON 401; page loads get redirected to login.
    if (p.startsWith("/api/")) return res.status(401).json({ error: "unauthorized" });
    return res.redirect("/login.html");
  };
}
