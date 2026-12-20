// 管理画面（はじめての設定・ログイン・サイトの設定・写真・物件・ログインできる人）

import { esc, br, lines, html, redirect, json, num, parseJSON, hashPassword, passwordProblem, isEmail, checkPassword } from "./util.js";
import { getSettings, saveSettings, userCount } from "./db.js";
import { currentUser, startSession, endSession, tryLogin, sameOrigin } from "./auth.js";
import { EXTRA, extraFor, imgUrl, priceHtml } from "./props.js";

const CSS = `
*{box-sizing:border-box}body{margin:0;background:#F3F5F6;font-family:system-ui,-apple-system,'Hiragino Sans','Noto Sans JP',sans-serif;color:#22282C;line-height:1.7;font-size:16px}
a{color:#1F6F93}header{background:#22282C;color:#fff;padding:0 16px}header .in{max-width:1080px;margin:0 auto;display:flex;flex-wrap:wrap;gap:6px 20px;align-items:center;min-height:56px}
header b{font-size:16px;margin-right:auto}header a{color:#fff;text-decoration:none;font-size:14px;padding:6px 2px}header a[aria-current]{border-bottom:2px solid #fff}
main{max-width:1080px;margin:0 auto;padding:24px 16px 80px}h1{font-size:24px;margin:0 0 16px}h2{font-size:18px;margin:0 0 4px}
.box{background:#fff;border:1px solid #DDE3E6;border-radius:8px;padding:20px;margin:0 0 20px}
.help{font-size:13px;color:#5C666C;margin:2px 0 10px}
label{display:block;font-weight:600;font-size:14px;margin:0 0 16px}label .help{font-weight:400}
input[type=text],input[type=email],input[type=password],input[type=number],input:not([type]),textarea,select{display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid #C7D3D8;border-radius:6px;font:inherit;font-size:16px;background:#fff}
textarea{min-height:110px}input:focus,textarea:focus,select:focus{outline:3px solid #9CC9DD;border-color:#1F6F93}
.row2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0 20px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:10px 24px;border-radius:6px;background:#1F6F93;color:#fff;border:0;font:inherit;font-weight:700;cursor:pointer;text-decoration:none}
.btn:hover{background:#16566F;color:#fff}.btn.sub{background:#fff;color:#22282C;border:1px solid #9AA6AB}.btn.del{background:#fff;color:#C62828;border:1px solid #C62828}
.bar{position:sticky;bottom:0;background:rgba(243,245,246,.95);padding:12px 0;display:flex;gap:10px;flex-wrap:wrap;border-top:1px solid #DDE3E6}
.note{padding:12px 16px;border-radius:6px;margin:0 0 16px}.ok{background:#E6F4EA}.ng{background:#FDECEA}.info{background:#E8F2F7}
.list .item{display:flex;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid #EEF1F2}.list img{width:96px;height:72px;object-fit:cover;border-radius:4px;background:#EEF1F2}
.pill{display:inline-block;font-size:12px;padding:1px 8px;border-radius:99px;background:#EEF1F2;margin-right:4px}.pill.on{background:#E6F4EA}.pill.off{background:#FDECEA}
.slots{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px}.slot{border:1px solid #DDE3E6;border-radius:8px;padding:12px;background:#fff}
.slot img{width:100%;aspect-ratio:16/10;object-fit:cover;background:#EEF1F2;border-radius:4px;display:block}.slot .empty{aspect-ratio:16/10;background:#EEF1F2;border-radius:4px;display:grid;place-items:center;color:#8A949A;font-size:13px}
.photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}.photos div{position:relative}.photos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:4px;display:block}
.photos span{position:absolute;left:4px;top:4px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;padding:0 6px;border-radius:3px}
.photos .tools{display:flex;gap:4px;margin-top:4px}.photos .tools button{flex:1;min-height:34px;font-size:12px;border:1px solid #C7D3D8;background:#fff;border-radius:4px;cursor:pointer}
.type{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.type label{border:2px solid #DDE3E6;border-radius:8px;padding:14px;cursor:pointer;font-weight:400}
.type label:has(input:checked){border-color:#1F6F93;background:#E8F2F7}.type input{margin-right:6px}
.steps{counter-reset:s;list-style:none;padding:0;margin:0}.steps li{counter-increment:s;padding:10px 0 10px 40px;position:relative;border-bottom:1px solid #EEF1F2}
.steps li::before{content:counter(s);position:absolute;left:0;top:10px;width:28px;height:28px;border-radius:50%;background:#1F6F93;color:#fff;display:grid;place-items:center;font-size:14px;font-weight:700}
.steps li.done::before{content:"✓";background:#2E7D32}
`;

function page(title, body, user, current = "") {
  const re = user && user.type === "realestate";
  const nav = user
    ? [["/admin", "ホーム", "home"], ["/admin/settings", "サイトの文章", "settings"], ["/admin/images", "写真", "images"],
       ...(re ? [["/admin/properties", "物件", "props"]] : []), ["/admin/users", "ログインできる人", "users"], ["/", "サイトを見る", ""], ["/admin/logout", "ログアウト", ""]]
    : [];
  return html(`<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>${esc(title)}｜管理画面</title><style>${CSS}</style></head><body>
<header><div class="in"><b>管理画面</b>${nav.map(([h, t, k]) => `<a href="${h}"${k && k === current ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</div></header>
<main>${body}</main></body></html>`, 200, { "cache-control": "no-store" });
}

const field = (name, label, val, { help = "", area = false, type = "text", ph = "", rows = 4 } = {}) =>
  `<label>${label}${help ? `<div class="help">${help}</div>` : ""}${
    area ? `<textarea name="${name}" rows="${rows}" placeholder="${esc(ph)}">${esc(val)}</textarea>` : `<input type="${type}" name="${name}" value="${esc(val)}" placeholder="${esc(ph)}">`
  }</label>`;

// ---------- はじめての設定 ----------
export async function setupPage(req, env, url) {
  if ((await userCount(env)) > 0) return redirect("/admin");
  let msg = "";
  const v = { type: "company", name: "", email: "" };
  if (req.method === "POST") {
    if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
    const f = await req.formData();
    v.type = f.get("type") === "realestate" ? "realestate" : "company";
    v.name = String(f.get("name") || "").trim();
    v.email = String(f.get("email") || "").trim().toLowerCase();
    const pw = String(f.get("pw") || "");
    msg = !v.name ? "会社名を入れてください。" : !isEmail(v.email) ? "メールアドレスの形を確かめてください。" : passwordProblem(pw) || (pw !== String(f.get("pw2") || "") ? "確認用のパスワードが一致しません。" : "");
    if (!msg) {
      if ((await userCount(env)) > 0) return redirect("/admin");
      await env.DB.prepare("INSERT INTO users (email, name, role, pw, created_at) VALUES (?, ?, 'owner', ?, ?)").bind(v.email, "", await hashPassword(pw), Date.now()).run();
      await saveSettings(env, { type: v.type, name: v.name });
      const c = await startSession(env, v.email, req);
      return redirect("/admin?welcome=1", { "set-cookie": c });
    }
  }
  return page("はじめての設定", `<h1>はじめての設定</h1>
<p class="note info">このサイトを最初に開いた人が、管理者になります。3つだけ入れて「はじめる」を押してください。あとから全部変えられます。</p>
${msg ? `<p class="note ng" role="alert">${esc(msg)}</p>` : ""}
<form method="post" class="box"><h2>① サイトの型</h2><div class="help">迷ったら、物件を載せるかどうかで選んでください。</div>
<div class="type"><label><input type="radio" name="type" value="company"${v.type === "company" ? " checked" : ""}><b>会社紹介</b><br><span class="help">会社の紹介・事業内容・会社概要・お問い合わせの1ページ（トラス型）</span></label>
<label><input type="radio" name="type" value="realestate"${v.type === "realestate" ? " checked" : ""}><b>不動産（物件登録つき）</b><br><span class="help">上に加えて、物件をブログのように登録して載せられる（リマ型）</span></label></div>
<h2 style="margin-top:20px">② 会社名</h2>${field("name", "会社名（例：株式会社リマ）", v.name)}
<h2>③ 管理画面に入るためのメールアドレスとパスワード</h2>
${field("email", "メールアドレス", v.email, { type: "email" })}${field("pw", "パスワード（10文字以上）", "", { type: "password" })}${field("pw2", "パスワード（もう一度）", "", { type: "password" })}
<button class="btn" type="submit">はじめる</button></form>`);
}

// ---------- ログイン ----------
export async function loginPage(req, env, url) {
  if ((await userCount(env)) === 0) return redirect("/setup");
  let msg = "";
  if (req.method === "POST") {
    if (!sameOrigin(req)) return new Response("Forbidden", { status: 403 });
    const f = await req.formData();
    const email = String(f.get("email") || "").trim().toLowerCase();
    const r = await tryLogin(env, email, String(f.get("pw") || ""));
    if (r.ok) return redirect("/admin", { "set-cookie": await startSession(env, email, req) });
    msg = r.msg;
  }
  return page("ログイン", `<h1>ログイン</h1>${msg ? `<p class="note ng" role="alert">${esc(msg)}</p>` : ""}
<form method="post" class="box" style="max-width:440px">${field("email", "メールアドレス", "", { type: "email" })}${field("pw", "パスワード", "", { type: "password" })}<button class="btn" type="submit">ログイン</button></form>`);
}

export async function logout(req, env) {
  return redirect("/admin/login", { "set-cookie": await endSession(req, env) });
}

// ---------- 管理画面の入口（ログインが必要なページ） ----------
export async function admin(req, env, url) {
  const p = url.pathname;
  if (p === "/admin/login") return loginPage(req, env, url);
  if (p === "/admin/logout") return logout(req, env);
  const user = await currentUser(req, env);
  if (!user) return redirect((await userCount(env)) === 0 ? "/setup" : "/admin/login");
  if (req.method === "POST" && !sameOrigin(req)) return new Response("Forbidden", { status: 403 });
  const s = await getSettings(env);
  user.type = s.type;
  if (p === "/admin") return home(env, s, user, url);
  if (p === "/admin/settings") return settings(req, env, s, user, url);
  if (p === "/admin/images") return images(req, env, s, user, url);
  if (p === "/admin/upload" && req.method === "POST") return upload(req, env, s, url);
  if (p === "/admin/users") return users(req, env, s, user, url);
  if (s.type === "realestate") {
    if (p === "/admin/properties") return propList(env, s, user, url);
    if (p === "/admin/properties/new") return propEdit(req, env, s, user, url, null);
    const m = p.match(/^\/admin\/properties\/(\d+)(\/copy|\/delete)?$/);
    if (m) {
      if (m[2] === "/copy" && req.method === "POST") return propCopy(env, user, Number(m[1]));
      if (m[2] === "/delete" && req.method === "POST") {
        await env.DB.prepare("DELETE FROM properties WHERE id=?").bind(Number(m[1])).run();
        return redirect("/admin/properties?m=deleted");
      }
      return propEdit(req, env, s, user, url, Number(m[1]));
    }
  }
  return page("見つかりません", "<h1>ページが見つかりません</h1>", user);
}

// ---------- ホーム（やることの一覧） ----------
async function home(env, s, user, url) {
  const im = s.images || {};
  const steps = [
    ["サイトの文章（会社概要・住所・電話など）を入れる", !!(s.address && s.tel), "/admin/settings"],
    ["写真を入れる（ロゴ・トップの写真）", !!(im.logo || im.hero), "/admin/images"],
    ["地図の位置（座標）を入れる", !!s.latlng, "/admin/settings#map"],
    ["お問い合わせの届け先と送信キーを入れる", !!(s.contactTo && s.relayKey && s.relayUrl), "/admin/settings#contact"],
    ...(s.type === "realestate" ? [["物件を1件登録する", ((await env.DB.prepare("SELECT COUNT(*) AS n FROM properties").first()).n || 0) > 0, "/admin/properties/new"]] : []),
    ["サイトを見て、お問い合わせフォームから試しに送ってみる", false, "/contact"],
  ];
  return page("ホーム", `<h1>${esc(s.name)} の管理画面</h1>
${url.searchParams.get("welcome") ? '<p class="note ok">準備ができました。下の順番で入れていけば、サイトが完成します。</p>' : ""}
<div class="box"><h2>やること</h2><div class="help">上から順に進めてください。終わったものには ✓ が付きます。</div>
<ol class="steps">${steps.map(([t, done, href]) => `<li class="${done ? "done" : ""}"><a href="${href}">${esc(t)}</a></li>`).join("")}</ol></div>
<p class="help">サイトの型：${s.type === "realestate" ? "不動産（物件登録つき）" : "会社紹介"}　／　ログイン中：${esc(user.email)}</p>`, user, "home");
}

// ---------- サイトの文章 ----------
const COLORS = [["#1F6F93", "青"], ["#2E7D5B", "緑"], ["#B5523B", "れんが"], ["#DA876A", "コーラル"], ["#4F382F", "こげ茶"], ["#2B2F33", "黒"]];

async function settings(req, env, s, user, url) {
  const re = s.type === "realestate";
  const keys = ["name", "brand", "color", "catch", "heroText", "aboutTitle", "aboutText", "services", "areaText", "areas", "kinds", "sellTitle", "sellText",
    "ceo", "greeting", "address", "access", "tel", "fax", "hours", "holiday", "license", "business", "groups", "capital", "founded", "banks",
    "latlng", "contactTo", "relayUrl", "relayKey", "privacy", "description"];
  let msg = url.searchParams.get("m") === "saved" ? { ok: true, t: "保存しました。" } : null;
  if (req.method === "POST") {
    const f = await req.formData();
    const v = {};
    for (const k of keys) if (f.has(k)) v[k] = String(f.get(k) || "").trim().slice(0, 5000);
    if (f.has("type") && user.role === "owner") v.type = f.get("type") === "realestate" ? "realestate" : "company";
    if (v.color && !/^#[0-9a-fA-F]{6}$/.test(v.color)) v.color = "#1F6F93";
    if (v.latlng && !/^-?\d+(\.\d+)?\s*[,，\s]\s*-?\d+(\.\d+)?$/.test(v.latlng)) msg = { ok: false, t: "地図の座標は「35.735697, 139.882645」のように、数字2つをカンマで区切って入れてください。" };
    else if (v.contactTo && !lines(v.contactTo.replace(/[,，]/g, "\n")).every(isEmail)) msg = { ok: false, t: "お問い合わせの届け先メールアドレスを確かめてください。" };
    else if (v.relayUrl && !/^https:\/\//.test(v.relayUrl)) msg = { ok: false, t: "送信窓口のURLは https:// で始まります。" };
    if (msg && !msg.ok) Object.assign(s, v);
    else { await saveSettings(env, v); return redirect("/admin/settings?m=saved"); }
  }
  const sec = (id, title, help, inner) => `<div class="box" id="${id}"><h2>${title}</h2>${help ? `<div class="help">${help}</div>` : ""}${inner}</div>`;
  return page("サイトの文章", `<h1>サイトの文章</h1>
${msg ? `<p class="note ${msg.ok ? "ok" : "ng"}" role="alert">${esc(msg.t)}</p>` : ""}
<p class="help">空欄の項目は、サイトに表示されません。入れ終わったら、いちばん下の「保存する」を押してください。</p>
<form method="post">
${sec("basic", "基本", "", `<div class="row2">${field("name", "会社名", s.name)}${field("brand", "ロゴの文字（英字など）", s.brand, { help: "ロゴ画像がないときに、この文字をロゴの代わりに出します。例：Lima estate" })}</div>
<label>サイトの色<div class="help">ボタンや見出しの色です。下から選ぶか、色を直接指定してください。</div>
<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px">${COLORS.map(([c, n]) => `<button type="button" class="btn sub" style="min-height:40px;padding:6px 12px" onclick="document.getElementById('color').value='${c}'"><span style="display:inline-block;width:16px;height:16px;border-radius:3px;background:${c};margin-right:6px"></span>${n}</button>`).join("")}
<input type="color" id="color" name="color" value="${esc(s.color)}" style="width:56px;height:40px;padding:2px;margin:0"></div></label>
${user.role === "owner" ? `<label>サイトの型<select name="type"><option value="company"${!re ? " selected" : ""}>会社紹介（1ページ）</option><option value="realestate"${re ? " selected" : ""}>不動産（物件登録つき）</option></select></label>` : ""}
${field("description", "検索結果に出る説明文（120文字くらい）", s.description, { area: true, rows: 2 })}`)}
${sec("top", "トップの大きな写真の上", "", `${field("catch", "キャッチコピー（改行できます）", s.catch, { area: true, rows: 2 })}${field("heroText", "キャッチコピーの下の文章", s.heroText, { area: true, rows: 3 })}`)}
${sec("about", "会社の紹介", "", `${field("aboutTitle", "見出し", s.aboutTitle)}${field("aboutText", "紹介文", s.aboutText, { area: true, rows: 5 })}`)}
${sec("service", "事業内容のカード", "1行に1つ。「見出し｜説明」の形で書くと、カードになって並びます。", field("services", "事業内容", s.services, { area: true, rows: 5, ph: "賃貸管理｜オーナー様の大切な建物を管理します\n不動産売買｜売りたい・買いたいをお手伝いします" }))}
${re ? sec("area", "不動産の設定", "", `${field("areaText", "対応エリア（トップの写真に表示）", s.areaText, { ph: "例：江戸川区・葛飾区" })}
<div class="row2">${field("areas", "物件の「区・市」の選択肢（1行に1つ）", s.areas, { area: true, rows: 4, ph: "江戸川区\n葛飾区" })}${field("kinds", "物件の種類（1行に1つ）", s.kinds, { area: true, rows: 4 })}</div>
${field("sellTitle", "売却の案内：見出し", s.sellTitle)}${field("sellText", "売却の案内：文章", s.sellText, { area: true, rows: 2 })}`) : ""}
${sec("ceo", "代表ごあいさつ", "", `${field("ceo", "代表者名", s.ceo)}${field("greeting", "ごあいさつの文章", s.greeting, { area: true, rows: 5 })}`)}
${sec("company", "会社概要", "", `<div class="row2">${field("address", "所在地", s.address)}${field("access", "アクセス（例：JR総武線 小岩駅より徒歩5分）", s.access)}
${field("tel", "電話番号", s.tel)}${field("fax", "FAX", s.fax)}${field("hours", "営業時間", s.hours)}${field("holiday", "定休日", s.holiday)}
${field("founded", "設立", s.founded)}${field("capital", "資本金", s.capital)}${field("license", "免許番号（宅建業など）", s.license)}</div>
${field("business", "事業内容", s.business, { area: true, rows: 2 })}${field("groups", "所属団体（1行に1つ）", s.groups, { area: true, rows: 2 })}${field("banks", "取引金融機関", s.banks, { area: true, rows: 2 })}`)}
${sec("map", "地図の位置", "Googleマップで会社の建物を右クリック → いちばん上に出る数字（例：35.735697, 139.882645）を押すとコピーされます。それをここに貼り付けてください。", field("latlng", "座標", s.latlng, { ph: "35.735697, 139.882645" }))}
${sec("contact", "お問い合わせ", "フォームから送られた内容が、届け先のメールアドレスに届きます。「送信キー」は、fawoodから受け取ったものを貼り付けてください。送信窓口のURLは最初から入っているので、変えないでください。", `${field("contactTo", "届け先のメールアドレス（複数ならカンマで区切る）", s.contactTo)}
<div class="row2">${field("relayUrl", "送信窓口のURL", s.relayUrl, { ph: "https://script.google.com/macros/s/…/exec" })}${field("relayKey", "送信キー", s.relayKey, { type: "password" })}</div>`)}
${sec("privacy", "プライバシーポリシー", "空欄なら、会社名と住所が入った標準の文章を表示します。「## 」で始まる行は見出しになります。", field("privacy", "本文", s.privacy, { area: true, rows: 8 }))}
<div class="bar"><button class="btn" type="submit">保存する</button><a class="btn sub" href="/" target="_blank">サイトを見る</a></div></form>`, user, "settings");
}

// ---------- 写真 ----------
const SLOTS = [
  ["logo", "ロゴ", "横長の画像。背景が透明なPNGがきれいです。"],
  ["hero", "トップの大きな写真", "横長の写真。いちばん目立つ写真です。"],
  ["about", "会社紹介の写真", "お店の外観や中の様子など。"],
  ["area", "エリアの写真（不動産型）", "街並みの写真など。"],
  ["ceo", "代表の写真", "縦長の写真がきれいです。"],
];

async function images(req, env, s, user, url) {
  const im = s.images || {};
  const slots = SLOTS.filter(([k]) => k !== "area" || s.type === "realestate");
  if (req.method === "POST") {
    const f = await req.formData();
    const k = String(f.get("del") || "");
    if (slots.some(([x]) => x === k)) {
      await env.IMG.delete(`site/${k}`);
      delete im[k];
      await saveSettings(env, { images: im });
    }
    return redirect("/admin/images?m=deleted");
  }
  const v = im.v || 0;
  return page("写真", `<h1>写真</h1>${url.searchParams.get("m") === "deleted" ? '<p class="note ok">消しました。</p>' : ""}
<p class="help">「写真を選ぶ」を押して、パソコンやスマホの写真を選ぶだけで入れ替わります。大きな写真は自動で小さくしてから保存します。</p>
<div class="slots">${slots.map(([k, t, h]) => `<div class="slot"><h2>${t}</h2><div class="help">${h}</div>
${im[k] ? `<img src="/img/site%2F${k}?v=${v}" alt="">` : '<div class="empty">まだありません</div>'}
<p style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0"><label class="btn" style="margin:0;font-weight:700">写真を選ぶ<input type="file" accept="image/*" data-slot="${k}" hidden></label>
${im[k] ? `<form method="post" style="margin:0"><input type="hidden" name="del" value="${k}"><button class="btn del" type="submit">消す</button></form>` : ""}</p>
<p class="help" data-msg="${k}"></p></div>`).join("")}</div>
${UPLOAD_JS}
<script>document.querySelectorAll('input[data-slot]').forEach(function(inp){inp.addEventListener('change',async function(){var k=inp.dataset.slot,m=document.querySelector('[data-msg="'+k+'"]');m.textContent='保存しています…';
try{await sendImage(inp.files[0],'slot='+k,k==='logo');location.reload()}catch(e){m.textContent=e.message}})});</script>`, user, "images");
}

// 写真を縮めてから送る（ロゴはPNGのまま、それ以外はJPEG）
const UPLOAD_JS = `<script>
async function shrink(file,keepPng){var max=keepPng?800:1800;var bmp=await createImageBitmap(file).catch(function(){return null});if(!bmp)throw new Error('この画像は読み込めませんでした。JPEGかPNGを選んでください。');
var k=Math.min(1,max/Math.max(bmp.width,bmp.height)),w=Math.round(bmp.width*k),h=Math.round(bmp.height*k),c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d');
if(!keepPng){g.fillStyle='#fff';g.fillRect(0,0,w,h)}g.drawImage(bmp,0,0,w,h);return await new Promise(function(ok){c.toBlob(ok,keepPng?'image/png':'image/jpeg',.85)})}
async function sendImage(file,query,keepPng){if(!file)throw new Error('写真が選ばれていません。');var b=await shrink(file,keepPng);var fd=new FormData();fd.append('file',b,keepPng?'a.png':'a.jpg');
var r=await fetch('/admin/upload?'+query,{method:'POST',body:fd});var j=await r.json().catch(function(){return{}});if(!r.ok||!j.ok)throw new Error(j.msg||'保存できませんでした。もう一度お試しください。');return j}
</script>`;

async function upload(req, env, s, url) {
  const f = await req.formData().catch(() => null);
  const file = f && f.get("file");
  if (!file || typeof file === "string") return json({ ok: false, msg: "写真が届きませんでした。" }, 400);
  if (file.size > 8 * 1024 * 1024) return json({ ok: false, msg: "写真が大きすぎます。" }, 400);
  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const buf = await file.arrayBuffer();
  const slot = url.searchParams.get("slot");
  if (slot) {
    if (!SLOTS.some(([k]) => k === slot)) return json({ ok: false, msg: "保存先が正しくありません。" }, 400);
    await env.IMG.put(`site/${slot}`, buf, { metadata: { ct: type } });
    const im = s.images || {};
    im[slot] = true;
    im.v = Date.now();
    await saveSettings(env, { images: im });
    return json({ ok: true });
  }
  const key = `p/${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  await env.IMG.put(key, buf, { metadata: { ct: type } });
  return json({ ok: true, key, url: imgUrl(key) });
}

// ---------- ログインできる人 ----------
async function users(req, env, s, user, url) {
  let msg = null;
  if (req.method === "POST") {
    const f = await req.formData();
    const act = f.get("act");
    if (act === "add" && user.role === "owner") {
      const email = String(f.get("email") || "").trim().toLowerCase();
      const pw = String(f.get("pw") || "");
      const pr = passwordProblem(pw);
      if (!isEmail(email)) msg = { ok: false, t: "メールアドレスの形を確かめてください。" };
      else if (pr) msg = { ok: false, t: pr };
      else {
        await env.DB.prepare("INSERT INTO users (email, name, role, pw, created_at) VALUES (?, ?, 'staff', ?, ?) ON CONFLICT(email) DO UPDATE SET pw=excluded.pw, name=excluded.name")
          .bind(email, String(f.get("name") || "").trim(), await hashPassword(pw), Date.now()).run();
        return redirect("/admin/users?m=added");
      }
    } else if (act === "del" && user.role === "owner") {
      const email = String(f.get("email") || "");
      if (email !== user.email) {
        await env.DB.prepare("DELETE FROM users WHERE email=? AND role!='owner'").bind(email).run();
        await env.DB.prepare("DELETE FROM sessions WHERE email=?").bind(email).run();
      }
      return redirect("/admin/users?m=deleted");
    } else if (act === "pw") {
      const cur = await env.DB.prepare("SELECT pw FROM users WHERE email=?").bind(user.email).first();
      const pw = String(f.get("pw") || "");
      if (!(await checkPassword(String(f.get("old") || ""), cur.pw))) msg = { ok: false, t: "今のパスワードが違います。" };
      else if (passwordProblem(pw)) msg = { ok: false, t: passwordProblem(pw) };
      else {
        await env.DB.prepare("UPDATE users SET pw=? WHERE email=?").bind(await hashPassword(pw), user.email).run();
        return redirect("/admin/users?m=pw");
      }
    }
  }
  const M = { added: "追加しました。", deleted: "消しました。", pw: "パスワードを変えました。" }[url.searchParams.get("m")];
  if (!msg && M) msg = { ok: true, t: M };
  const { results } = await env.DB.prepare("SELECT email, name, role FROM users ORDER BY created_at").all();
  return page("ログインできる人", `<h1>ログインできる人</h1>${msg ? `<p class="note ${msg.ok ? "ok" : "ng"}" role="alert">${esc(msg.t)}</p>` : ""}
<div class="box list">${results.map((u) => `<div class="item"><div style="flex:1"><b>${esc(u.email)}</b> ${u.name ? `（${esc(u.name)}）` : ""}<br><span class="pill">${u.role === "owner" ? "管理者" : "スタッフ"}</span></div>
${user.role === "owner" && u.role !== "owner" ? `<form method="post"><input type="hidden" name="act" value="del"><input type="hidden" name="email" value="${esc(u.email)}"><button class="btn del" type="submit" onclick="return confirm('この人を消しますか？')">消す</button></form>` : ""}</div>`).join("")}</div>
${user.role === "owner" ? `<form method="post" class="box"><h2>人を追加する</h2><div class="help">スタッフは、物件の登録とサイトの文章・写真の変更ができます。パスワードは、その人に直接伝えてください。</div><input type="hidden" name="act" value="add">
<div class="row2">${field("email", "メールアドレス", "", { type: "email" })}${field("name", "名前（メモ用）", "")}${field("pw", "パスワード（10文字以上）", "", { type: "text" })}</div><button class="btn" type="submit">追加する</button></form>` : ""}
<form method="post" class="box"><h2>自分のパスワードを変える</h2><input type="hidden" name="act" value="pw"><div class="row2">${field("old", "今のパスワード", "", { type: "password" })}${field("pw", "新しいパスワード（10文字以上）", "", { type: "password" })}</div><button class="btn" type="submit">変える</button></form>`, user, "users");
}

// ---------- 物件 ----------
async function propList(env, s, user, url) {
  const { results } = await env.DB.prepare("SELECT id, kind, title, price_man, ward, town, photos, featured, published, sold, updated_at FROM properties ORDER BY created_at DESC").all();
  const M = { saved: "保存しました。", deleted: "消しました。", copied: "コピーを作りました。中身を直して保存してください。" }[url.searchParams.get("m")];
  return page("物件", `<h1>物件</h1>${M ? `<p class="note ok">${M}</p>` : ""}
<p><a class="btn" href="/admin/properties/new">＋ 物件を登録する</a></p>
<div class="box list">${results.length ? results.map((p) => {
    const ph = parseJSON(p.photos, [])[0];
    return `<div class="item">${ph ? `<img src="${imgUrl(ph)}" alt="">` : "<img alt=\"\">"}<div style="flex:1;min-width:0"><a href="/admin/properties/${p.id}"><b>${esc(p.title || "（タイトルなし）")}</b></a><br>
<span class="pill ${p.published ? "on" : "off"}">${p.published ? "公開中" : "下書き"}</span>${p.featured ? '<span class="pill">おすすめ</span>' : ""}${p.sold ? '<span class="pill">成約済み</span>' : ""}
<span class="help">${esc(p.kind)}｜${esc(p.ward)}${esc(p.town)}｜${priceHtml(p)}</span></div></div>`;
  }).join("") : '<p class="help">まだ物件がありません。「物件を登録する」から始めてください。</p>'}</div>`, user, "props");
}

const BASE_FIELDS = [
  ["title", "タイトル（例：小岩駅徒歩5分 日当たり良好の3LDK）", "text"],
  ["price_man", "価格（万円・数字だけ。空欄なら「価格未定」）", "num"],
  ["town", "町名・番地まで（例：西小岩5丁目）", "text"],
  ["station", "最寄り駅（例：JR総武線 小岩駅）", "text"],
  ["walk_min", "駅から徒歩（分・数字だけ）", "num"],
  ["layout", "間取り（例：3LDK）", "text"],
  ["area_m2", "専有・建物面積（㎡・数字だけ）", "num"],
  ["land_m2", "土地面積（㎡・数字だけ）", "num"],
  ["built", "築年月（例：2005年3月）", "text"],
  ["structure", "構造（例：RC造）", "text"],
  ["floor", "所在階（例：5階／10階建て）", "text"],
  ["status_now", "現況（例：空室）", "text"],
  ["delivery", "引渡し（例：相談）", "text"],
];

async function propEdit(req, env, s, user, url, id) {
  const kinds = lines(s.kinds);
  const areas = lines(s.areas);
  let p = id ? await env.DB.prepare("SELECT * FROM properties WHERE id=?").bind(id).first() : null;
  if (id && !p) return redirect("/admin/properties");
  let msg = null;
  if (req.method === "POST") {
    const f = await req.formData();
    const get = (k, n = 200) => String(f.get(k) || "").trim().slice(0, n);
    const kind = kinds.includes(get("kind")) ? get("kind") : kinds[0] || "マンション";
    const extra = {};
    for (const x of extraFor(kind)) { const v = get("x_" + x.k, x.area ? 2000 : 200); if (v) extra[x.k] = v; }
    const photos = parseJSON(get("photos", 20000), []).filter((k) => typeof k === "string" && /^p\//.test(k)).slice(0, 40);
    const d = {
      kind, title: get("title"), price_man: num(get("price_man")), ward: get("ward", 60), town: get("town"), layout: get("layout", 40),
      area_m2: num(get("area_m2")), land_m2: num(get("land_m2")), built: get("built", 40), station: get("station"), walk_min: num(get("walk_min")),
      structure: get("structure", 60), floor: get("floor", 60), status_now: get("status_now", 60), delivery: get("delivery", 60),
      lead: get("lead", 1000), body: get("body", 20000), photos: JSON.stringify(photos), extra: JSON.stringify(extra),
      featured: f.get("featured") ? 1 : 0, published: f.get("published") ? 1 : 0, sold: f.get("sold") ? 1 : 0,
    };
    if (!d.title) { msg = "タイトルを入れてください。"; p = { ...(p || {}), ...d }; }
    else {
      const now = Date.now();
      const cols = Object.keys(d);
      if (id) await env.DB.prepare(`UPDATE properties SET ${cols.map((c) => `${c}=?`).join(",")}, updated_at=?, updated_by=? WHERE id=?`).bind(...cols.map((c) => d[c]), now, user.email, id).run();
      else await env.DB.prepare(`INSERT INTO properties (${cols.join(",")}, created_at, updated_at, updated_by) VALUES (${cols.map(() => "?").join(",")}, ?, ?, ?)`).bind(...cols.map((c) => d[c]), now, now, user.email).run();
      return redirect("/admin/properties?m=saved");
    }
  }
  p = p || { kind: kinds[0] || "マンション", photos: "[]", extra: "{}", published: 1 };
  const ex = parseJSON(p.extra, {});
  const photos = parseJSON(p.photos, []);
  const extraHtml = kinds.map((k) => `<div data-kind="${esc(k)}"${k === p.kind ? "" : " hidden"}><div class="row2">${extraFor(k).map((x) =>
    x.sel ? `<label>${x.label}<select name="x_${x.k}"${k === p.kind ? "" : " disabled"}>${x.sel.map((o) => `<option value="${esc(o)}"${(ex[x.k] || "") === o ? " selected" : ""}>${o || "選んでください"}</option>`).join("")}</select></label>`
      : `<label>${x.label}${x.area ? `<textarea name="x_${x.k}" rows="3" placeholder="${esc(x.ph || "")}"${k === p.kind ? "" : " disabled"}>${esc(ex[x.k] || "")}</textarea>` : `<input name="x_${x.k}" value="${esc(ex[x.k] || "")}" placeholder="${esc(x.ph || "")}"${k === p.kind ? "" : " disabled"}>`}</label>`).join("")}</div></div>`).join("");
  return page(id ? "物件を直す" : "物件を登録する", `<h1>${id ? "物件を直す" : "物件を登録する"}</h1>${msg ? `<p class="note ng" role="alert">${esc(msg)}</p>` : ""}
<form method="post" id="pf">
<div class="box"><h2>① 基本</h2><div class="row2"><label>種類<select name="kind" id="kind">${kinds.map((k) => `<option${k === p.kind ? " selected" : ""}>${esc(k)}</option>`).join("")}</select></label>
<label>区・市${areas.length ? `<select name="ward">${areas.map((a) => `<option${a === p.ward ? " selected" : ""}>${esc(a)}</option>`).join("")}${p.ward && !areas.includes(p.ward) ? `<option selected>${esc(p.ward)}</option>` : ""}</select>` : `<input name="ward" value="${esc(p.ward || "")}" placeholder="例：江戸川区">`}</label></div>
<div class="row2">${BASE_FIELDS.map(([k, l]) => `<label>${l}<input name="${k}" value="${esc(p[k] ?? "")}"${k === "title" ? " required" : ""}></label>`).join("")}</div></div>
<div class="box"><h2>② 種類ごとの項目</h2><div class="help">種類を変えると、ここの項目も変わります。わかる所だけで大丈夫です。</div>${extraHtml}</div>
<div class="box"><h2>③ 写真</h2><div class="help">何枚でも選べます（まとめて選べます）。いちばん左が一覧に出る写真です。「←」で前に動かせます。</div>
<div class="photos" id="photos"></div><p><label class="btn sub" style="margin:0">写真を追加する<input type="file" accept="image/*" multiple id="addph" hidden></label> <span class="help" id="phmsg"></span></p>
<input type="hidden" name="photos" id="photosIn" value="${esc(JSON.stringify(photos))}"></div>
<div class="box"><h2>④ おすすめポイント</h2>${field("lead", "ひとこと（一覧と物件ページの上に出ます）", p.lead || "", { area: true, rows: 2 })}
${field("body", "くわしい紹介（ブログのように書けます）", p.body || "", { area: true, rows: 10, help: "空行で段落が分かれます。「## 」で始まる行は見出し、「・」で始まる行は箇条書きになります。[写真2] と書いた行には、2枚目の写真が入ります。", ph: "## 日当たりのよいリビング\n南向きで、冬でも明るいお部屋です。\n\n[写真2]\n\n## まわりの環境\n・スーパーまで徒歩3分\n・小学校まで徒歩6分" })}</div>
<div class="box"><h2>⑤ 公開</h2>
<label style="font-weight:400"><input type="checkbox" name="published" value="1"${p.published ? " checked" : ""} style="width:auto;display:inline;margin-right:6px">サイトに公開する（外すと下書き）</label>
<label style="font-weight:400"><input type="checkbox" name="featured" value="1"${p.featured ? " checked" : ""} style="width:auto;display:inline;margin-right:6px">トップの「おすすめの物件」に出す</label>
<label style="font-weight:400"><input type="checkbox" name="sold" value="1"${p.sold ? " checked" : ""} style="width:auto;display:inline;margin-right:6px">成約済み（一覧の最後に「成約済み」として残ります）</label></div>
<div class="bar"><button class="btn" type="submit">保存する</button><a class="btn sub" href="/admin/properties">戻る</a>
${id ? `<a class="btn sub" href="/properties/${id}" target="_blank">サイトで見る</a><button class="btn sub" type="submit" formaction="/admin/properties/${id}/copy" formnovalidate>コピーして新しく作る</button>
<button class="btn del" type="submit" formaction="/admin/properties/${id}/delete" formnovalidate onclick="return confirm('この物件を消しますか？元に戻せません。')">消す</button>` : ""}</div></form>
${UPLOAD_JS}
<script>(function(){
var kind=document.getElementById('kind');kind.addEventListener('change',function(){document.querySelectorAll('[data-kind]').forEach(function(d){var on=d.dataset.kind===kind.value;d.hidden=!on;d.querySelectorAll('input,select,textarea').forEach(function(x){x.disabled=!on})})});
var inp=document.getElementById('photosIn'),box=document.getElementById('photos'),msg=document.getElementById('phmsg'),list=JSON.parse(inp.value||'[]');
function draw(){inp.value=JSON.stringify(list);box.innerHTML=list.map(function(k,i){return '<div><img src="/img/'+encodeURIComponent(k)+'" alt=""><span>'+(i+1)+'</span><div class="tools">'+(i?'<button type="button" data-mv="'+i+'">←</button>':'')+'<button type="button" data-rm="'+i+'">消す</button></div></div>'}).join('')}
box.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;if(b.dataset.rm){list.splice(+b.dataset.rm,1)}else if(b.dataset.mv){var i=+b.dataset.mv,t=list[i-1];list[i-1]=list[i];list[i]=t}draw()});
document.getElementById('addph').addEventListener('change',async function(){var fs=[].slice.call(this.files);for(var i=0;i<fs.length;i++){msg.textContent='保存しています… '+(i+1)+'/'+fs.length;try{var j=await sendImage(fs[i],'prop=1',false);list.push(j.key);draw()}catch(e){msg.textContent=e.message;return}}msg.textContent='追加しました。最後に「保存する」を押してください。';this.value=''});
draw()})();</script>`, user, "props");
}

async function propCopy(env, user, id) {
  const p = await env.DB.prepare("SELECT * FROM properties WHERE id=?").bind(id).first();
  if (!p) return redirect("/admin/properties");
  const now = Date.now();
  const cols = ["kind", "title", "price_man", "ward", "town", "layout", "area_m2", "land_m2", "built", "station", "walk_min", "structure", "floor", "status_now", "delivery", "lead", "body", "photos", "extra"];
  const r = await env.DB.prepare(`INSERT INTO properties (${cols.join(",")}, featured, published, sold, created_at, updated_at, updated_by) VALUES (${cols.map(() => "?").join(",")}, 0, 0, 0, ?, ?, ?)`)
    .bind(...cols.map((c) => (c === "title" ? `${p.title}（コピー）` : p[c])), now, now, user.email).run();
  return redirect(`/admin/properties/${r.meta.last_row_id}?m=copied`);
}
