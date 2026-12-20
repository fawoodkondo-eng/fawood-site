// データベース（D1）とサイト設定

import { parseJSON } from "./util.js";

let ready = false;

export async function ensureSchema(env) {
  if (ready) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS users (email TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'staff', pw TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, email TEXT NOT NULL, expires INTEGER NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS login_fails (email TEXT PRIMARY KEY, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS properties (
      id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', price_man INTEGER,
      ward TEXT NOT NULL DEFAULT '', town TEXT NOT NULL DEFAULT '', layout TEXT NOT NULL DEFAULT '', area_m2 REAL, land_m2 REAL,
      built TEXT NOT NULL DEFAULT '', station TEXT NOT NULL DEFAULT '', walk_min INTEGER, structure TEXT NOT NULL DEFAULT '',
      floor TEXT NOT NULL DEFAULT '', status_now TEXT NOT NULL DEFAULT '', delivery TEXT NOT NULL DEFAULT '',
      lead TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', photos TEXT NOT NULL DEFAULT '[]', extra TEXT NOT NULL DEFAULT '{}',
      featured INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 0, sold INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, updated_by TEXT NOT NULL DEFAULT '')`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_prop_pub ON properties (published, sold, created_at)`),
  ]);
  ready = true;
}

// 入力画面の初期値（はじめて作ったときに入っている見本の文章）
export const DEFAULTS = {
  type: "company", // company＝会社紹介（1ページ） / realestate＝不動産（物件登録つき）
  name: "",
  brand: "",
  color: "#1F6F93",
  catch: "暮らしに、\nもっと安心を。",
  heroText: "地域のみなさまに寄り添い、\n誠実な仕事でお応えします。",
  heroPanel: "1", // 文字を白い枠に入れる
  heroOverlay: "none", // 写真の上にかける色：none / bottom / left / dark / light
  heroShade: "45", // その濃さ（%）
  areaOverlay: "none",
  areaShade: "35",
  // 各ブロックの背景色
  bgHero: "#E9EEF0",
  bgPickup: "#F4F6F7",
  bgAbout: "#FFFFFF",
  bgService: "#F4F6F7",
  bgSell: "#FFFFFF",
  bgCompany: "#F4F6F7",
  bgContact: "#FFFFFF",
  aboutTitle: "地域に根ざした、暮らしのパートナー。",
  aboutText: "",
  services: "",
  areaText: "",
  areas: "",
  kinds: "マンション\n戸建て\n土地\n収益物件",
  sellTitle: "不動産の売却をご検討中の方へ",
  sellText: "地域密着の当社にお任せください。査定は無料です。",
  ceo: "",
  greeting: "",
  address: "",
  access: "",
  tel: "",
  fax: "",
  hours: "",
  holiday: "",
  license: "",
  business: "",
  groups: "",
  capital: "",
  founded: "",
  banks: "",
  latlng: "",
  contactOn: "", // "1" ならお問い合わせフォームを使う
  contactTo: "",
  // fawood共通の送信窓口（Apps Script）。変える必要はありません
  relayUrl: "https://script.google.com/macros/s/AKfycbxwaOzQju66z0euudDhtRzRLe2Hg-HPMrRkjxPc7QRNSs5hrB4arQ9vU8AXcoLeMhXd/exec",
  relayKey: "",
  privacy: "",
  description: "",
};

export async function getSettings(env) {
  const { results } = await env.DB.prepare("SELECT k, v FROM settings").all();
  const s = { ...DEFAULTS };
  for (const r of results) s[r.k] = parseJSON(r.v, "");
  return s;
}

export async function saveSettings(env, obj) {
  const stmts = Object.entries(obj).map(([k, v]) =>
    env.DB.prepare("INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(k, JSON.stringify(v)),
  );
  if (stmts.length) await env.DB.batch(stmts);
}

export async function userCount(env) {
  const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first();
  return r ? r.n : 0;
}
