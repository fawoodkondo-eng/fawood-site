// 物件（不動産型のときだけ使う）

import { esc, parseJSON } from "./util.js";

// 種類ごとの追加項目。kinds はその項目を出す物件の種類
export const EXTRA = [
  { k: "deal", label: "取引態様", kinds: "*", sel: ["", "媒介", "売主", "代理"] },
  { k: "inc_type", label: "物件種目", kinds: ["収益物件"], sel: ["", "一棟マンション", "一棟アパート", "区分マンション", "店舗・事務所", "その他"] },
  { k: "yield", label: "表面利回り（%）", kinds: ["収益物件"], ph: "例：7.5（空欄なら価格と満室想定年収から自動計算）" },
  { k: "full_income", label: "満室想定年収（万円）", kinds: ["収益物件"], ph: "例：480" },
  { k: "cur_income", label: "現況年収（万円）", kinds: ["収益物件"], ph: "例：432" },
  { k: "occupancy", label: "入居状況", kinds: ["収益物件"], ph: "例：9戸／10戸 入居中" },
  { k: "units", label: "総戸数", kinds: ["マンション", "収益物件"], ph: "例：48戸" },
  { k: "mgmt_fee", label: "管理費（月額）", kinds: ["マンション", "収益物件"], ph: "例：12,000円" },
  { k: "repair_fund", label: "修繕積立金（月額）", kinds: ["マンション", "収益物件"], ph: "例：9,800円" },
  { k: "balcony", label: "バルコニー面積", kinds: ["マンション"], ph: "例：10.5㎡" },
  { k: "parking", label: "駐車場", kinds: ["マンション", "戸建て", "収益物件"], ph: "例：有（月額15,000円）" },
  { k: "land_right", label: "土地の権利", kinds: "*", ph: "例：所有権" },
  { k: "chimoku", label: "地目", kinds: ["土地"], ph: "例：宅地" },
  { k: "zoning", label: "用途地域", kinds: ["戸建て", "土地", "収益物件"], ph: "例：第一種住居地域" },
  { k: "coverage", label: "建ぺい率・容積率", kinds: ["戸建て", "土地", "収益物件"], ph: "例：60%・200%" },
  { k: "road", label: "接道状況", kinds: ["戸建て", "土地", "収益物件"], ph: "例：南側 公道 幅員4.5m 接面6m" },
  { k: "build_cond", label: "建築条件", kinds: ["土地"], sel: ["", "建築条件なし", "建築条件付き"] },
  { k: "next_update", label: "次回更新予定日", kinds: "*", ph: "例：2027年1月10日" },
  { k: "note", label: "備考", kinds: "*", area: true, ph: "例：リフォーム履歴など" },
];

export const extraFor = (kind) => EXTRA.filter((f) => f.kinds === "*" || f.kinds.includes(kind));

export const extraOf = (p) => {
  const e = parseJSON(p && p.extra, {});
  return e && typeof e === "object" ? e : {};
};

export function yieldOf(p) {
  const e = extraOf(p);
  const y = parseFloat(e.yield);
  if (isFinite(y) && y > 0) return Math.round(y * 100) / 100;
  const inc = parseFloat(e.full_income);
  if (isFinite(inc) && inc > 0 && p.price_man > 0) return Math.round((inc / p.price_man) * 1e4) / 100;
  return null;
}

export const priceHtml = (p) =>
  p.price_man == null ? "価格未定" : `${Number(p.price_man).toLocaleString("ja-JP")}<span class="unit">万円</span>`;

export const imgUrl = (key) => (key ? `/img/${encodeURIComponent(key)}` : "");

export const isNew = (createdAt, now = Date.now()) => now - createdAt < 30 * 864e5;

export function summary(p) {
  if (p.kind === "土地") return p.land_m2 ? `土地 ${p.land_m2}㎡` : "";
  if (p.kind === "収益物件") {
    const y = yieldOf(p);
    return [extraOf(p).inc_type, y != null ? `表面利回り ${y}%` : ""].filter(Boolean).join("｜");
  }
  return [p.layout, p.area_m2 ? `${p.area_m2}㎡` : ""].filter(Boolean).join("｜");
}

export function card(p, now) {
  const photos = parseJSON(p.photos, []);
  return `<a class="card" href="/properties/${p.id}"><div class="ph">${
    photos[0] ? `<img src="${imgUrl(photos[0])}" alt="${esc(p.title || p.kind)}" loading="lazy">` : ""
  }${isNew(p.created_at, now) ? '<span class="badge"><span><b>新着</b></span></span>' : ""}${p.sold ? '<span class="soldtag">成約済み</span>' : ""}</div>
<div class="body"><div class="meta">${esc(p.kind)}｜${esc(p.ward)}${esc(p.town)}</div><div class="price">${priceHtml(p)}</div><div class="meta">${esc(summary(p))}</div></div></a>`;
}

// 本文：空行で段落、「## 」で始まる行は見出し、「・」で始まる行は箇条書き
export function bodyHtml(text, photos) {
  const out = [];
  let list = [];
  const flush = () => { if (list.length) { out.push(`<ul>${list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`); list = []; } };
  for (const para of String(text || "").split(/\r?\n\s*\r?\n/)) {
    for (const ln of para.split(/\r?\n/)) {
      const t = ln.trim();
      if (!t) continue;
      if (t.startsWith("## ")) { flush(); out.push(`<h3>${esc(t.slice(3))}</h3>`); }
      else if (/^[・\-]\s?/.test(t)) list.push(t.replace(/^[・\-]\s?/, ""));
      else {
        const m = t.match(/^\[写真(\d+)\]$/);
        flush();
        if (m && photos[Number(m[1]) - 1]) out.push(`<figure><img src="${imgUrl(photos[Number(m[1]) - 1])}" alt="" loading="lazy"></figure>`);
        else out.push(`<p>${esc(t)}</p>`);
      }
    }
    flush();
  }
  return out.join("");
}
