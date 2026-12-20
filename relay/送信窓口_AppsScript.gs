/**
 * fawood ホームページ共通の「お問い合わせメール送信窓口」
 * 各お客さんのサイトのフォームから届いた内容を、そのサイトの届け先アドレスへメールで送る。
 *
 * 置き場所：fawood近藤（fawood.kondo@gmail.com）の Google Apps Script
 * 公開のしかた：デプロイ → ウェブアプリ（実行するユーザー：自分／アクセスできるユーザー：全員）
 * 送信キー：関数「setup」を一度だけ実行すると自動で作られ、実行ログに表示されます。
 *           （プロジェクトの設定 → スクリプト プロパティ「RELAY_KEY」でも確認できます）
 *           各サイトの管理画面「お問い合わせ」に、このキーと公開URLを入れます。
 *
 * 無料のGmailでは、1日に送れるのは合計100通までです（Googleの上限）。
 */

var PER_SITE_PER_DAY = 30; // 1つのサイトから1日に送れる上限（いたずら対策）

// はじめに1回だけ実行：送信キーを作って表示する（すでにあれば、今のキーを表示するだけ）
function setup() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty("RELAY_KEY");
  if (!key) {
    key = "fw_" + Utilities.getUuid().replace(/-/g, "");
    props.setProperty("RELAY_KEY", key);
  }
  MailApp.getRemainingDailyQuota(); // メール送信の許可をここで確認しておく
  Logger.log("送信キー：" + key);
}

function doGet() {
  return out_({ ok: true, service: "fawood relay" });
}

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, msg: "bad request" }); }
  var key = PropertiesService.getScriptProperties().getProperty("RELAY_KEY");
  if (!key || d.key !== key) return out_({ ok: false, msg: "key" });

  var to = String(d.to || "").split(/[,，\s]+/).filter(function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x); }).slice(0, 3);
  var email = String(d.email || "").trim();
  if (!to.length || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return out_({ ok: false, msg: "address" });

  // 1つのサイトから送れる数を1日ごとに数える
  var host = String(d.host || "").slice(0, 100);
  var day = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMdd");
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var props = PropertiesService.getScriptProperties();
    var ck = "n_" + day + "_" + host;
    var n = Number(props.getProperty(ck) || 0);
    if (n >= PER_SITE_PER_DAY) return out_({ ok: false, msg: "limit" });
    props.setProperty(ck, String(n + 1));
  } finally {
    lock.releaseLock();
  }

  var site = String(d.site || host).slice(0, 80);
  var cut = function (v, n) { return String(v || "").slice(0, n); };
  var body = [
    site + " のホームページから、お問い合わせが届きました。",
    "",
    "■ 種類：" + cut(d.type, 40),
    d.property ? "■ 物件：" + cut(d.property, 200) : "",
    "■ お名前：" + cut(d.name, 60),
    "■ メール：" + email,
    d.tel ? "■ 電話：" + cut(d.tel, 30) : "",
    "",
    "■ 内容：",
    cut(d.message, 3000),
    "",
    "――――",
    "このメールに返信すると、お問い合わせした方に届きます。",
    "送信元サイト：https://" + host,
  ].filter(function (x, i, a) { return x !== "" || a[i - 1] !== ""; }).join("\n");

  MailApp.sendEmail({
    to: to.join(","),
    subject: "【ホームページからのお問い合わせ】" + site + "（" + cut(d.type, 20) + "）",
    body: body,
    name: site + " ホームページ",
    replyTo: email,
  });
  return out_({ ok: true });
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// 古い送信数の記録を片付ける（任意：週1回の時間トリガーで動かすとよい）
function cleanup() {
  var props = PropertiesService.getScriptProperties();
  var keep = Utilities.formatDate(new Date(), "Asia/Tokyo", "yyyyMMdd");
  Object.keys(props.getProperties()).forEach(function (k) {
    if (k.indexOf("n_") === 0 && k.indexOf("n_" + keep) !== 0) props.deleteProperty(k);
  });
}
