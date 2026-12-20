// 共通の小さな道具（HTMLのエスケープ、レスポンス、パスワード、クッキー）

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// 改行を <br> にして表示（中身はエスケープ済み）
export const br = (v) => esc(v).replace(/\r?\n/g, "<br>");

// 1行ずつの配列にする（空行は除く）
export const lines = (v) => String(v ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);

export const SEC_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "strict-transport-security": "max-age=31536000",
};

export function html(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", ...SEC_HEADERS, ...headers } });
}

export function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", ...SEC_HEADERS } });
}

export function redirect(to, headers = {}) {
  return new Response(null, { status: 303, headers: { location: to, ...headers } });
}

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.get("cookie") || "").split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i)] = decodeURIComponent(part.slice(i + 1));
  }
  return out;
}

export function randomHex(bytes = 16) {
  const a = new Uint8Array(bytes);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function pbkdf2(pw, saltHex) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const salt = new Uint8Array(saltHex.match(/../g).map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hashPassword(pw) {
  const salt = randomHex(16);
  return `${salt}$${await pbkdf2(pw, salt)}`;
}

export async function checkPassword(pw, stored) {
  if (!stored || !stored.includes("$")) return false;
  const [salt, want] = stored.split("$");
  const got = await pbkdf2(pw, salt);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}

export const passwordProblem = (pw) =>
  pw.length < 10 ? "パスワードは10文字以上にしてください。" : pw.length > 100 ? "パスワードが長すぎます。" : "";

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export const num = (v) => {
  const s = String(v ?? "").replace(/[,，\s]/g, "");
  if (s === "") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

export const parseJSON = (s, fallback) => {
  try { return JSON.parse(s); } catch { return fallback; }
};
