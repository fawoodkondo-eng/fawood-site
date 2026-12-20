// お客さんが見るページ（トップ・物件・お問い合わせ・プライバシーポリシー）

import { esc, br, lines, html, parseJSON } from "./util.js";
import { card, priceHtml, imgUrl, extraFor, extraOf, yieldOf, bodyHtml, isNew } from "./props.js";

const FONTS =
  '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Noto+Serif+JP:wght@500;600&family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">';

const CSS = `
*{box-sizing:border-box}body{margin:0;background:#fff;font-family:'Noto Sans JP',sans-serif;color:#2B2F33;line-height:1.8}
a{color:var(--c)}img{max-width:100%}
.wrap{max-width:1240px;margin:0 auto}.pad{padding-left:max(4%,16px);padding-right:max(4%,16px)}
.serif{font-family:'Noto Serif JP',serif}.en{font-family:'Cormorant Garamond',serif}.unit{font-size:13px}
header.site{border-bottom:1px solid #E6EAEC;background:#fff}
header.site .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;min-height:72px}
.logo{display:inline-flex;flex-direction:column;align-items:center;gap:4px;padding:10px 0;text-decoration:none;color:#2B2F33}
.logo img{height:34px;width:auto;display:block}.logo b{font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:600;line-height:1;color:var(--c)}
.logo span{font-size:11px;color:#5C666C;letter-spacing:.2em;line-height:1.2}
header.site nav{display:flex;flex-wrap:wrap;align-items:center;gap:6px 28px;font-size:14px}
header.site nav a{color:#2B2F33;text-decoration:none;min-height:44px;display:inline-flex;align-items:center}
header.site nav a:hover,header.site nav a[aria-current]{color:var(--c)}
.hero{position:relative;min-height:600px;display:flex;align-items:center;background:#E9EEF0}
.hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero .panel{position:relative;max-width:480px;background:rgba(255,255,255,.9);padding:44px}.hero .panel.bare{background:none;padding:0 0 8px;max-width:560px}
.hero .sub{margin:0;font-size:15px;color:#3E474C}.shade{position:absolute;inset:0;pointer-events:none}
.on-dark .panel.bare h1,.on-dark .panel.bare .sub,.on-dark .panel.bare .en{color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.35)}
.area-box{background:rgba(255,255,255,.88);padding:28px 32px}
.hero h1{margin:0 0 22px;font-family:'Noto Serif JP',serif;font-weight:600;font-size:42px;line-height:1.35}
.label{font-family:'Cormorant Garamond',serif;font-size:20px;letter-spacing:.14em;color:#5C666C;margin:0 0 6px}
.sec{padding-top:112px;padding-bottom:112px}.gray{background:#F4F6F7}
.h2{margin:0 0 28px;font-family:'Noto Serif JP',serif;font-weight:600;font-size:30px;line-height:1.5}
.lead{font-size:15px;line-height:2;color:#3E474C;margin:0}
.svc{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px}
.svc div{background:#fff;padding:30px 28px;border-top:3px solid var(--c)}.svc h3{margin:0 0 10px;font-size:18px}.svc p{margin:0;font-size:14px;color:#3E474C}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 30px;background:var(--c);color:#fff;text-decoration:none;border:0;font:inherit;font-size:15px;cursor:pointer}
.btn:hover{filter:brightness(.9);color:#fff}.btn.line{background:#fff;color:#2B2F33;border:1px solid #2B2F33}
.more{font-size:14px;color:var(--c);text-decoration:none;border-bottom:1px solid var(--c);padding-bottom:2px}
.pick-wrap{overflow:hidden;padding:14px 0 34px}
.pick-track{display:flex;width:max-content;animation:marquee var(--dur,48s) linear infinite;padding-left:4%}
.pick-wrap:hover .pick-track{animation-play-state:paused}
@keyframes marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.card{display:block;background:#fff;text-decoration:none;color:#2B2F33;box-shadow:0 10px 28px rgba(31,47,58,.14);transition:transform .25s}
.card:hover{transform:translateY(-4px);color:#2B2F33}
.pick-track .card{flex:0 0 300px;margin-right:28px}
.card .ph{position:relative;aspect-ratio:4/3;background:#EEF2F4}.card .ph img{width:100%;height:100%;object-fit:cover;display:block}
.card .body{padding:16px 18px 18px}.card .meta{font-size:12px;color:#5C666C}.card .price{font-family:'Noto Serif JP',serif;font-size:21px;color:var(--c)}
.badge{position:absolute;top:-8px;right:14px}.badge span{display:flex;justify-content:center;width:34px;height:66px;padding-top:9px;background:#C62828;clip-path:polygon(0 0,100% 0,100% 74%,50% 100%,0 74%)}
.badge b{writing-mode:vertical-rl;color:#fff;font-size:13px;letter-spacing:.25em;line-height:1}
.soldtag{position:absolute;left:10px;top:10px;background:#2B2F33;color:#fff;font-size:12px;padding:2px 10px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:36px 28px}
dl.spec{margin:0;display:grid;grid-template-columns:8em minmax(0,1fr);font-size:14px}
dl.spec dt,dl.spec dd{margin:0;padding:10px 0;border-bottom:1px solid #E6EAEC}dl.spec dt{color:#5C666C}
.map{position:relative;min-height:340px;background:#DDE1E3}
.map iframe{position:absolute;inset:0;width:100%;height:100%;border:0;filter:grayscale(1) contrast(1.05);pointer-events:none}
.map .pin{position:absolute;left:50%;top:50%;width:30px;height:44px;transform:translate(-50%,-100%);pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))}
.map .gmap{position:absolute;left:10px;top:10px;background:#fff;color:#2B2F33;font-size:13px;padding:7px 12px;box-shadow:0 1px 4px rgba(0,0,0,.3);text-decoration:none}
.tabs{display:flex;flex-wrap:wrap;gap:8px}.tabs a{min-height:40px;padding:6px 20px;border-radius:999px;border:1px solid #C7D3D8;color:#2B2F33;text-decoration:none;font-size:14px;display:inline-flex;align-items:center}
.tabs a[aria-current]{background:var(--c);border-color:var(--c);color:#fff}
.gallery-main{aspect-ratio:4/3;background:#EEF2F4}.gallery-main img{width:100%;height:100%;object-fit:contain;display:block}
.thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;padding:10px 0}.thumbs button{aspect-ratio:4/3;padding:0;border:2px solid transparent;background:#eee;cursor:pointer}
.thumbs button[aria-current]{border-color:var(--c)}.thumbs img{width:100%;height:100%;object-fit:cover;display:block}
.blocks h3{font-family:'Noto Serif JP',serif;font-size:21px;margin:36px 0 12px;padding-left:14px;border-left:3px solid var(--c)}
.blocks p{margin:0 0 16px;font-size:16px;line-height:2}.blocks figure{margin:24px 0;text-align:center}.blocks ul{padding-left:1.4em}
.form label{display:block;font-size:14px;margin:0 0 18px}.form input,.form textarea,.form select{display:block;width:100%;margin-top:6px;padding:12px;border:1px solid #C7D3D8;font:inherit;font-size:16px;background:#fff}
.hp{position:absolute;left:-9999px}
.note{padding:14px 18px;margin:0 0 20px}.note.ok{background:#E6F4EA}.note.ng{background:#FDECEA}
footer.site{padding:28px max(4%,16px);border-top:1px solid #E6EAEC}
footer.site .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 24px;font-size:12px;color:#5C666C}
footer.site a{color:#5C666C}
.mbar{display:none}
@media (max-width:720px){.hero{min-height:520px;align-items:flex-start;padding-top:36px}.hero h1{font-size:32px}.hero .panel{padding:28px}
.sec{padding-top:72px;padding-bottom:72px}.h2{font-size:24px}header.site nav{gap:0 16px;font-size:13px}
.mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:20;background:#fff;box-shadow:0 -2px 10px rgba(0,0,0,.12);padding:8px 10px calc(8px + env(safe-area-inset-bottom));gap:8px}
.mbar a{flex:1;display:flex;align-items:center;justify-content:center;min-height:48px;border:1px solid var(--c);color:var(--c);text-decoration:none;font-weight:700}.mbar a.go{background:var(--c);color:#fff}
body{padding-bottom:72px}}
@media (prefers-reduced-motion:reduce){.pick-track{animation:none}.pick-wrap{overflow-x:auto}}
`;

const IMG = (key) => `/img/site%2F${key}`;

// 色の指定（#RRGGBB だけ受け付ける）
const bg = (v, d) => (/^#[0-9a-fA-F]{6}$/.test(String(v || "")) ? v : d);

// 写真の上にかける色（文字を読みやすくする）
function shade(kind, pct) {
  const a = Math.min(90, Math.max(0, Number(pct) || 0)) / 100;
  const g = {
    bottom: `linear-gradient(to top, rgba(0,0,0,${a}) 0%, rgba(0,0,0,${a * 0.4}) 45%, rgba(0,0,0,0) 80%)`,
    left: `linear-gradient(to right, rgba(0,0,0,${a}) 0%, rgba(0,0,0,${a * 0.4}) 50%, rgba(0,0,0,0) 85%)`,
    dark: `rgba(0,0,0,${a})`,
    light: `rgba(255,255,255,${a})`,
  }[kind];
  return g ? `<div class="shade" style="background:${g}"></div>` : "";
}

export function layout(s, { title, desc, body, current = "", origin = "", hasImg = {} }) {
  const re = s.type === "realestate";
  const nav = re
    ? [["/properties", "物件一覧", "list"], ["/#about", "会社紹介", "about"], ["/#sell", "売却のご相談", "sell"], ["/#company", "会社概要", "company"]]
    : [["/#about", "私たちについて", "about"], ["/#service", "事業内容", "service"], ["/#company", "会社概要", "company"]];
  const logo = hasImg.logo
    ? `<img src="${IMG("logo")}" alt="${esc(s.brand || s.name)}"><span>${esc(s.name)}</span>`
    : `<b>${esc(s.brand || s.name)}</b>${s.brand ? `<span>${esc(s.name)}</span>` : ""}`;
  return `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc || s.description || String(s.aboutText || "").slice(0, 110))}">
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website">${hasImg.hero ? `<meta property="og:image" content="${origin}${IMG("hero")}">` : ""}
${hasImg.logo ? `<link rel="icon" href="${IMG("logo")}">` : ""}${FONTS}<style>:root{--c:${esc(s.color || "#1F6F93")}}${CSS}</style></head><body>
<header class="site pad"><div class="wrap"><a class="logo" href="/">${logo}</a>
<nav aria-label="メインメニュー">${nav.map(([h, t, k]) => `<a href="${h}"${current === k ? ' aria-current="page"' : ""}>${t}</a>`).join("")}<a href="/contact"${current === "contact" ? ' aria-current="page"' : ""}>お問い合わせ</a></nav></div></header>
<main>${body}</main>
<footer class="site"><div class="wrap"><span>${esc(s.name)}${s.address ? `　${esc(s.address)}` : ""}${s.tel ? `　TEL ${esc(s.tel)}` : ""}${s.license ? `　${esc(s.license)}` : ""}</span>
<span><a href="/privacy">プライバシーポリシー</a>　© ${new Date().getFullYear()} ${esc(s.brand || s.name)}</span></div></footer>
${s.tel || s.contactOn === "1" ? `<div class="mbar">${s.tel ? `<a href="tel:${esc(String(s.tel).replace(/[^\d+]/g, ""))}"${s.contactOn === "1" ? "" : ' class="go"'}>電話する</a>` : ""}${s.contactOn === "1" ? '<a class="go" href="/contact">お問い合わせ</a>' : ""}</div>` : ""}
</body></html>`;
}

function mapHtml(s) {
  const m = String(s.latlng || "").match(/(-?\d+(?:\.\d+)?)\s*[,，\s]\s*(-?\d+(?:\.\d+)?)/);
  if (!m) return "";
  const q = `${m[1]},${m[2]}`;
  return `<div class="map" style="flex:1"><iframe title="${esc(s.name)} 地図" src="https://maps.google.com/maps?q=${q}&z=17&hl=ja&output=embed" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>
<svg class="pin" viewBox="0 0 30 44" aria-hidden="true"><path d="M15 1C7.3 1 1 7.1 1 14.8 1 25.3 15 43 15 43s14-17.7 14-28.2C29 7.1 22.7 1 15 1z" fill="#4FC3F7" stroke="#fff" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="#fff"/></svg>
<a class="gmap" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">Googleマップで開く</a></div>`;
}

function companyBlock(s, hasImg) {
  const rows = [
    ["商号", s.name], ["代表", s.ceo], ["所在地", s.address + (s.access ? `\n${s.access}` : "")], ["設立", s.founded], ["免許番号", s.license],
    ["TEL", s.tel], ["FAX", s.fax], ["営業時間", s.hours], ["定休日", s.holiday], ["事業内容", s.business],
    ["所属団体", lines(s.groups).join("\n")], ["資本金", s.capital], ["取引金融機関", s.banks],
  ].filter(([, v]) => String(v || "").trim());
  const map = mapHtml(s);
  const msg = s.greeting
    ? `<div style="display:flex;flex-wrap:wrap;gap:40px;align-items:stretch;margin-bottom:40px">
${hasImg.ceo ? `<img src="${IMG("ceo")}" alt="代表 ${esc(s.ceo)}" style="flex:0 1 320px;min-width:240px;aspect-ratio:3/4;object-fit:cover">` : ""}
<div style="flex:1 1 420px;min-width:0;background:#fff;padding:44px 48px"><p class="label">MESSAGE</p><h3 class="serif" style="margin:0 0 24px;font-size:26px">代表ごあいさつ</h3>
<p class="serif" style="margin:0 0 28px;font-size:17px;line-height:2.1;color:#3E474C">${br(s.greeting)}</p>
${s.ceo ? `<p style="margin:0;text-align:right;color:#5C666C">${esc(s.name)} 代表　<span class="serif" style="font-size:22px;color:#2B2F33">${esc(s.ceo)}</span></p>` : ""}</div></div>`
    : "";
  return `<section id="company" class="sec pad" style="background:${bg(s.bgCompany, "#F4F6F7")}"><div class="wrap"><p class="label">COMPANY</p><h2 class="h2">会社概要</h2>${msg}
<div style="background:#fff;padding:28px 30px;display:flex;flex-wrap:wrap;gap:40px;align-items:stretch">
<div style="flex:1 1 440px;min-width:0"><dl class="spec">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${br(v)}</dd>`).join("")}</dl></div>
${map ? `<div style="flex:1 1 380px;min-width:0;display:flex;flex-direction:column"><h3 class="serif" style="margin:0 0 12px;font-size:20px">アクセス</h3>${map}
<p style="margin:12px 0 0;font-size:14px;color:#3E474C">${esc(s.address)}${s.access ? `<br><span style="color:#5C666C">${esc(s.access)}</span>` : ""}</p></div>` : ""}
</div></div></section>`;
}

export async function homePage(env, s, origin, hasImg) {
  const re = s.type === "realestate";
  let pick = "";
  if (re) {
    let { results } = await env.DB.prepare("SELECT * FROM properties WHERE published=1 AND sold=0 AND featured=1 ORDER BY created_at DESC LIMIT 12").all();
    if (!results.length) ({ results } = await env.DB.prepare("SELECT * FROM properties WHERE published=1 AND sold=0 ORDER BY created_at DESC LIMIT 8").all());
    const now = Date.now();
    const loop = results.length ? [...results, ...results] : [];
    pick = `<section id="pickup" style="padding:96px 0 88px;background:${bg(s.bgPickup, "#F4F6F7")}">
<div class="wrap pad" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:24px"><div><p class="label">PICK UP</p><h2 class="h2" style="margin:0">おすすめの物件</h2></div><a class="more" href="/properties">物件一覧を見る →</a></div>
${loop.length ? `<div class="pick-wrap"><div class="pick-track" style="--dur:${Math.max(24, results.length * 9)}s">${loop.map((p, i) => card(p, now).replace('<a class="card"', i >= results.length ? '<a class="card" aria-hidden="true" tabindex="-1"' : '<a class="card"')).join("")}</div></div>` : '<p class="wrap pad" style="color:#5C666C">ただいま掲載準備中です。</p>'}
</section>`;
  }
  const services = lines(s.services).map((ln) => {
    const [t, ...rest] = ln.split(/[｜|]/);
    return `<div><h3>${esc(t)}</h3>${rest.length ? `<p>${esc(rest.join("｜"))}</p>` : ""}</div>`;
  });
  const form = s.contactOn === "1";
  const tel = s.tel ? `<a class="btn line" href="tel:${esc(String(s.tel).replace(/[^\d+]/g, ""))}">電話する（${esc(s.tel)}）</a>` : "";
  const heroDark = !s.heroPanel && s.heroOverlay && s.heroOverlay !== "none" && s.heroOverlay !== "light";
  const heroCta = re ? '<a class="btn" href="/properties">物件を探す →</a>' : form ? '<a class="btn" href="/contact">お問い合わせ →</a>' : "";
  const body = `
<section class="hero pad${heroDark ? " on-dark" : ""}" style="background:${bg(s.bgHero, "#E9EEF0")}">${hasImg.hero ? `<img src="${IMG("hero")}" alt="">` : ""}${shade(s.heroOverlay, s.heroShade)}
<div class="wrap" style="width:100%;position:relative"><div class="${s.heroPanel ? "panel" : "panel bare"}">${s.brand ? `<p class="en" style="margin:0 0 6px;font-size:24px">${esc(s.brand)}</p>` : ""}<h1>${br(s.catch)}</h1><p class="sub">${br(s.heroText)}</p>
${heroCta ? `<p style="margin:24px 0 0">${heroCta}</p>` : ""}</div></div></section>
${pick}
<section id="about" class="sec pad" style="background:${bg(s.bgAbout, "#FFFFFF")}"><div class="wrap" style="display:flex;flex-wrap:wrap;gap:56px;align-items:center">
${hasImg.about ? `<img src="${IMG("about")}" alt="" style="flex:1 1 420px;min-width:0;aspect-ratio:16/10;object-fit:cover">` : ""}
<div style="flex:1 1 460px;min-width:0"><p class="label">ABOUT</p><h2 class="h2">${esc(s.aboutTitle)}</h2><p class="lead">${br(s.aboutText)}</p></div></div></section>
${services.length ? `<section id="service" class="sec pad" style="background:${bg(s.bgService, "#F4F6F7")}"><div class="wrap"><p class="label">SERVICE</p><h2 class="h2">事業内容</h2><div class="svc">${services.join("")}</div></div></section>` : ""}
${re && s.areaText ? `<section id="area" class="pad${s.areaOverlay && s.areaOverlay !== "none" && s.areaOverlay !== "light" ? " on-dark" : ""}" style="position:relative;min-height:380px;display:flex;align-items:center;padding-top:72px;padding-bottom:72px;background:#DCE9EF">
${hasImg.area ? `<img src="${IMG("area")}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">` : ""}${shade(s.areaOverlay, s.areaShade)}
<div class="wrap" style="position:relative;width:100%;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:24px">
<div class="area-box"><p class="label" style="font-size:18px">AREA</p><h2 class="serif" style="margin:0;font-size:26px;line-height:1.55">${esc(s.areaText)}で、<br>もっと心地よい暮らしを。</h2></div>
<a class="btn line" href="/properties">物件一覧を見る →</a></div></section>` : ""}
${re ? `<section id="sell" class="sec pad" style="text-align:center;background:${bg(s.bgSell, "#FFFFFF")}"><div style="max-width:760px;margin:0 auto"><p class="label">SELL</p><h2 class="h2" style="margin-bottom:12px">${esc(s.sellTitle)}</h2>
<p class="lead" style="margin-bottom:28px">${br(s.sellText)}</p>${form ? '<a class="btn" href="/contact?type=sell">無料査定・お問い合わせ →</a>' : tel}</div></section>` : ""}
${companyBlock(s, hasImg)}
<section class="sec pad" style="text-align:center;background:${bg(s.bgContact, "#FFFFFF")}"><p class="label">CONTACT</p><h2 class="h2" style="margin-bottom:12px">お問い合わせ</h2>
<p class="lead" style="margin-bottom:28px">${form ? (s.tel ? `お電話（${esc(s.tel)}${s.hours ? `／${esc(s.hours)}` : ""}）またはフォームからお気軽にどうぞ。` : "フォームからお気軽にお問い合わせください。") : s.tel ? `お電話（${esc(s.tel)}${s.hours ? `／${esc(s.hours)}` : ""}）でお気軽にどうぞ。` : ""}</p>
${form ? '<a class="btn" href="/contact">お問い合わせフォーム →</a>' : tel}</section>`;
  return html(layout(s, { title: s.name || "ホームページ", body, origin, hasImg }), 200, { "cache-control": "public, max-age=60" });
}

export async function listPage(env, s, url, hasImg) {
  const kinds = lines(s.kinds);
  const kind = kinds.includes(url.searchParams.get("kind")) ? url.searchParams.get("kind") : "";
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const per = 12;
  const where = "published=1" + (kind ? " AND kind=?" : "");
  const args = kind ? [kind] : [];
  const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM properties WHERE ${where}`).bind(...args).first()).n;
  const { results } = await env.DB.prepare(`SELECT * FROM properties WHERE ${where} ORDER BY sold ASC, created_at DESC LIMIT ? OFFSET ?`).bind(...args, per, (page - 1) * per).all();
  const pages = Math.max(1, Math.ceil(total / per));
  const link = (p) => `/properties?${new URLSearchParams({ ...(kind ? { kind } : {}), ...(p > 1 ? { page: p } : {}) })}`;
  const now = Date.now();
  const body = `<section class="pad" style="padding-top:56px;padding-bottom:96px"><div class="wrap">
<p class="label">PROPERTIES</p><h1 class="h2">物件一覧</h1>
<nav class="tabs" aria-label="種類で絞り込む" style="margin-bottom:28px"><a href="/properties"${kind ? "" : ' aria-current="page"'}>すべて</a>${kinds.map((k) => `<a href="/properties?kind=${encodeURIComponent(k)}"${k === kind ? ' aria-current="page"' : ""}>${esc(k)}</a>`).join("")}</nav>
<p style="color:#5C666C;font-size:14px">${total}件の物件</p>
${results.length ? `<div class="grid">${results.map((p) => card(p, now)).join("")}</div>` : '<p style="color:#5C666C">該当する物件はただいまありません。</p>'}
${pages > 1 ? `<nav style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:44px">${Array.from({ length: pages }, (_, i) => i + 1).map((p) => `<a class="btn${p === page ? "" : " line"}" style="min-width:48px;padding:8px 14px" href="${link(p)}">${p}</a>`).join("")}</nav>` : ""}
</div></section>`;
  return html(layout(s, { title: `物件一覧｜${s.name}`, body, current: "list", hasImg }));
}

export async function detailPage(env, s, id, hasImg) {
  const p = await env.DB.prepare("SELECT * FROM properties WHERE id=? AND published=1").bind(id).first();
  if (!p) return null;
  const photos = parseJSON(p.photos, []);
  const e = extraOf(p);
  const y = yieldOf(p);
  const spec = [
    ["価格", priceHtml(p), true],
    ...(p.kind === "収益物件" && y != null ? [["表面利回り", `${y}%`]] : []),
    ["所在地", `${p.ward}${p.town}`], ["交通", [p.station, p.walk_min ? `徒歩${p.walk_min}分` : ""].filter(Boolean).join(" ")],
    ["間取り", p.layout], ["専有・建物面積", p.area_m2 ? `${p.area_m2}㎡` : ""], ["土地面積", p.land_m2 ? `${p.land_m2}㎡` : ""],
    ["築年月", p.built], ["構造", p.structure], ["所在階", p.floor], ["現況", p.status_now], ["引渡し", p.delivery],
    ...extraFor(p.kind).filter((f) => f.k !== "yield").map((f) => [f.label.replace(/（.*）/, ""), e[f.k] || ""]),
  ].filter(([, v]) => String(v || "").trim());
  const body = `<section class="pad" style="padding-top:40px;padding-bottom:96px"><div class="wrap">
<p style="font-size:13px"><a href="/properties">物件一覧</a> ＞ ${esc(p.title || p.kind)}</p>
<div style="display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start">
<div style="flex:1 1 520px;min-width:0"><div class="gallery-main">${photos[0] ? `<img id="gm" src="${imgUrl(photos[0])}" alt="${esc(p.title)}">` : ""}</div>
${photos.length > 1 ? `<div class="thumbs">${photos.map((k, i) => `<button type="button" data-src="${imgUrl(k)}"${i === 0 ? ' aria-current="true"' : ""} aria-label="写真${i + 1}"><img src="${imgUrl(k)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}</div>
<div style="flex:1 1 380px;min-width:0"><p style="margin:0;font-size:13px;color:#5C666C">${esc(p.kind)}${isNew(p.created_at) ? '　<b style="color:#C62828">新着</b>' : ""}</p>
<h1 class="serif" style="margin:4px 0 8px;font-size:26px;line-height:1.5">${esc(p.title || p.kind)}</h1>
${p.sold ? '<p class="note ng" style="font-weight:700">この物件は成約済みです。</p>' : ""}
<p class="serif" style="margin:0 0 12px;font-size:30px;color:var(--c)">${priceHtml(p)}</p>
${p.lead ? `<p style="font-size:15px;color:#3E474C">${br(p.lead)}</p>` : ""}
<dl class="spec">${spec.map(([k, v, raw]) => `<dt>${esc(k)}</dt><dd>${raw ? v : br(v)}</dd>`).join("")}</dl>
${p.sold ? "" : s.contactOn === "1" ? `<p style="margin-top:24px"><a class="btn" href="/contact?property=${p.id}">この物件について問い合わせる →</a></p>` : s.tel ? `<p style="margin-top:24px"><a class="btn" href="tel:${esc(String(s.tel).replace(/[^\d+]/g, ""))}">電話で問い合わせる（${esc(s.tel)}）</a></p>` : ""}</div></div>
${p.body ? `<div class="blocks" style="max-width:820px;margin:48px auto 0">${bodyHtml(p.body, photos)}</div>` : ""}
</div></section>
<script>(function(){var gm=document.getElementById('gm');document.querySelectorAll('.thumbs button').forEach(function(b){b.addEventListener('click',function(){gm.src=b.dataset.src;document.querySelectorAll('.thumbs button').forEach(function(x){x.removeAttribute('aria-current')});b.setAttribute('aria-current','true')})})})();</script>`;
  return html(layout(s, { title: `${p.title || p.kind}｜${s.name}`, desc: String(p.lead || "").slice(0, 110), body, current: "list", hasImg }));
}

export async function contactPage(env, s, url, hasImg, msg = null, vals = {}) {
  if (s.contactOn !== "1") {
    const body = `<section class="pad" style="padding-top:56px;padding-bottom:96px"><div class="wrap" style="max-width:720px">
<p class="label">CONTACT</p><h1 class="h2">お問い合わせ</h1>
${s.tel ? `<p class="lead">お電話でお問い合わせください。</p><p style="font-size:24px;margin:12px 0"><a href="tel:${esc(String(s.tel).replace(/[^\d+]/g, ""))}">${esc(s.tel)}</a></p>${s.hours ? `<p style="color:#5C666C">受付時間：${esc(s.hours)}${s.holiday ? `（${esc(s.holiday)}定休）` : ""}</p>` : ""}` : '<p class="lead">会社概要の連絡先までお問い合わせください。</p>'}
</div></section>`;
    return html(layout(s, { title: `お問い合わせ｜${s.name}`, body, current: "contact", hasImg }));
  }
  const re = s.type === "realestate";
  const types = re ? ["物件について", "売却・査定のご相談", "その他"] : ["ご相談・ご依頼", "その他"];
  const want = url.searchParams.get("type") === "sell" ? "売却・査定のご相談" : url.searchParams.get("property") ? "物件について" : "";
  const pid = url.searchParams.get("property") || vals.property || "";
  let prop = null;
  if (re && pid) prop = await env.DB.prepare("SELECT id, title, kind FROM properties WHERE id=? AND published=1").bind(pid).first();
  const v = (k) => esc(vals[k] || "");
  const body = `<section class="pad" style="padding-top:56px;padding-bottom:96px"><div class="wrap" style="max-width:720px">
<p class="label">CONTACT</p><h1 class="h2">お問い合わせ</h1>
${msg ? `<p class="note ${msg.ok ? "ok" : "ng"}" role="alert">${esc(msg.text)}</p>` : ""}
${msg && msg.ok ? "" : `${s.tel ? `<p style="color:#3E474C">お電話でも承ります：<a href="tel:${esc(String(s.tel).replace(/[^\d+]/g, ""))}">${esc(s.tel)}</a>${s.hours ? `（${esc(s.hours)}）` : ""}</p>` : ""}
<form class="form" method="post" action="/contact">
${prop ? `<p style="background:#F4F6F7;padding:12px 16px">対象の物件：${esc(prop.title || prop.kind)}</p><input type="hidden" name="property" value="${prop.id}">` : ""}
<label>お問い合わせの種類<select name="type">${types.map((t) => `<option${(vals.type || want) === t ? " selected" : ""}>${t}</option>`).join("")}</select></label>
<label>お名前（必須）<input name="name" required maxlength="60" autocomplete="name" value="${v("name")}"></label>
<label>メールアドレス（必須）<input name="email" type="email" required maxlength="120" autocomplete="email" value="${v("email")}"></label>
<label>電話番号<input name="tel" type="tel" maxlength="30" autocomplete="tel" value="${v("tel")}"></label>
<label>お問い合わせ内容（必須）<textarea name="message" rows="7" required maxlength="3000">${v("message")}</textarea></label>
<label class="hp" aria-hidden="true">ウェブサイト<input name="website" tabindex="-1" autocomplete="off"></label>
<input type="hidden" name="ts" value="${Math.floor(Date.now() / 1000)}">
<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="agree" value="1" required style="width:auto;margin:0"><span><a href="/privacy" target="_blank">プライバシーポリシー</a>に同意する</span></label>
<button class="btn" type="submit" style="width:100%">送信する</button></form>`}
</div></section>`;
  return html(layout(s, { title: `お問い合わせ｜${s.name}`, body, current: "contact", hasImg }), msg && !msg.ok ? 400 : 200);
}

const hasJa = (t) => /[\u3040-\u30ff\u4e00-\u9fff]/.test(t);

export async function contactPost(req, env, s, url, hasImg) {
  if (s.contactOn !== "1") return contactPage(env, s, url, hasImg);
  const origin = req.headers.get("origin");
  if (origin && origin !== url.origin) return contactPage(env, s, url, hasImg, { ok: false, text: "送信できませんでした。" });
  const f = await req.formData().catch(() => null);
  if (!f) return contactPage(env, s, url, hasImg, { ok: false, text: "送信できませんでした。" });
  const vals = Object.fromEntries(["name", "email", "tel", "message", "type", "property"].map((k) => [k, String(f.get(k) || "").trim()]));
  const fail = (text) => contactPage(env, s, url, hasImg, { ok: false, text }, vals);
  if (String(f.get("website") || "")) return contactPage(env, s, url, hasImg, { ok: true, text: "送信しました。" });
  const ts = Number(f.get("ts") || 0);
  if (!ts || Date.now() / 1000 - ts < 3) return fail("短時間での送信はできません。少し待ってからもう一度お試しください。");
  if (!vals.name || !vals.email || !vals.message) return fail("未入力の必須項目があります。");
  if (!f.get("agree")) return fail("プライバシーポリシーへの同意が必要です。");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vals.email)) return fail("メールアドレスの形式をご確認ください。");
  if (!hasJa(vals.message)) return fail("日本語を含めて入力してください。");
  if ((vals.message.match(/https?:\/\//gi) || []).length >= 3) return fail("URLが多すぎるため送信できません。");
  const phone = s.tel ? `お手数ですがお電話（${s.tel}）でお問い合わせください。` : "時間をおいてもう一度お試しください。";
  if (!s.relayUrl || !s.relayKey || !s.contactTo) return fail(`現在フォームは準備中です。${phone}`);
  let propTitle = "";
  if (vals.property) {
    const p = await env.DB.prepare("SELECT title, kind FROM properties WHERE id=?").bind(vals.property).first();
    if (p) propTitle = `${p.title || p.kind}（${url.origin}/properties/${vals.property}）`;
  }
  try {
    const r = await fetch(s.relayUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ key: s.relayKey, site: s.name, host: url.host, to: s.contactTo, ...vals, property: propTitle }),
      redirect: "follow",
    });
    const t = await r.text();
    if (!r.ok || !t.includes('"ok":true')) return fail(`送信できませんでした。${phone}`);
  } catch {
    return fail(`送信できませんでした。${phone}`);
  }
  return contactPage(env, s, url, hasImg, { ok: true, text: "送信しました。担当者よりご連絡いたします。" });
}

export function privacyText(s) {
  if (String(s.privacy || "").trim()) return s.privacy;
  return `${s.name || "当社"}（以下「当社」）は、お客様の個人情報を次のとおり取り扱います。

## 利用目的
お問い合わせへの回答、ご依頼いただいたサービスのご提供、ご連絡のために利用します。

## 第三者への提供
法令に基づく場合を除き、ご本人の同意なく第三者に提供しません。

## 管理
個人情報は、漏えい・紛失のないよう適切に管理します。

## お問い合わせ窓口
${s.name}${s.address ? `\n${s.address}` : ""}${s.tel ? `\nTEL ${s.tel}` : ""}`;
}

export function privacyPage(s, hasImg) {
  const body = `<section class="pad" style="padding-top:56px;padding-bottom:96px"><div class="wrap blocks" style="max-width:820px">
<p class="label">PRIVACY POLICY</p><h1 class="h2">プライバシーポリシー</h1>${bodyHtml(privacyText(s), [])}</div></section>`;
  return html(layout(s, { title: `プライバシーポリシー｜${s.name}`, body, hasImg }));
}
