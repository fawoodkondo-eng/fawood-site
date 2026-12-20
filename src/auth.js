// ログイン（管理画面に入れる人）

import { cookies, randomHex, sha256, checkPassword } from "./util.js";

const COOKIE = "sid";
const DAYS = 30;
// 本番（https）では Secure を付ける。手元の試験（http）では付けない
const secure = (req) => (req && new URL(req.url).protocol === "http:" ? "" : " Secure;");

export async function currentUser(req, env) {
  const t = cookies(req)[COOKIE];
  if (!t) return null;
  const row = await env.DB.prepare(
    "SELECT u.email, u.name, u.role FROM sessions s JOIN users u ON u.email = s.email WHERE s.token_hash = ? AND s.expires > ?",
  ).bind(await sha256(t), Date.now()).first();
  return row || null;
}

export async function startSession(env, email, req) {
  const token = randomHex(32);
  const expires = Date.now() + DAYS * 864e5;
  await env.DB.prepare("INSERT INTO sessions (token_hash, email, expires) VALUES (?, ?, ?)").bind(await sha256(token), email, expires).run();
  await env.DB.prepare("DELETE FROM sessions WHERE expires < ?").bind(Date.now()).run();
  return `${COOKIE}=${token}; Path=/; HttpOnly;${secure(req)} SameSite=Lax; Max-Age=${DAYS * 86400}`;
}

export async function endSession(req, env) {
  const t = cookies(req)[COOKIE];
  if (t) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(t)).run();
  return `${COOKIE}=; Path=/; HttpOnly;${secure(req)} SameSite=Lax; Max-Age=0`;
}

// 5回まちがえると15分ロック
export async function tryLogin(env, email, pw) {
  const now = Date.now();
  const f = await env.DB.prepare("SELECT fails, locked_until FROM login_fails WHERE email = ?").bind(email).first();
  if (f && f.locked_until > now) return { ok: false, msg: "続けて間違えたため、15分ほどログインできません。" };
  const u = await env.DB.prepare("SELECT email, pw FROM users WHERE email = ?").bind(email).first();
  if (u && (await checkPassword(pw, u.pw))) {
    await env.DB.prepare("DELETE FROM login_fails WHERE email = ?").bind(email).run();
    return { ok: true };
  }
  const fails = (f ? f.fails : 0) + 1;
  const locked = fails >= 5 ? now + 15 * 60e3 : 0;
  await env.DB.prepare(
    "INSERT INTO login_fails (email, fails, locked_until) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET fails = excluded.fails, locked_until = excluded.locked_until",
  ).bind(email, locked ? 0 : fails, locked).run();
  return { ok: false, msg: "メールアドレスかパスワードが違います。" };
}

// 管理画面からの送信が、同じサイトの画面から来たかを確かめる（なりすまし送信の防止）
export function sameOrigin(req) {
  const o = req.headers.get("origin");
  return !o || o === new URL(req.url).origin;
}
