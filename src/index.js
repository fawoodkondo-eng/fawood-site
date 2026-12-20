// fawood サイトテンプレート（会社紹介型・不動産型）
// Cloudflare Workers ＋ D1（文章・物件・ログイン）＋ KV（写真）
// はじめて開いたら /setup で型と会社名を決め、あとは /admin の画面から全部入れられる。

import { html, SEC_HEADERS } from "./util.js";
import { ensureSchema, getSettings, userCount } from "./db.js";
import { homePage, listPage, detailPage, contactPage, contactPost, privacyPage, layout } from "./public.js";
import { admin, setupPage } from "./admin.js";

async function serveImage(env, key) {
  const { value, metadata } = await env.IMG.getWithMetadata(key, { type: "arrayBuffer", cacheTtl: 3600 });
  if (!value) return new Response("Not found", { status: 404 });
  return new Response(value, {
    headers: { "content-type": (metadata && metadata.ct) || "image/jpeg", "cache-control": "public, max-age=3600", ...SEC_HEADERS },
  });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      await ensureSchema(env);
      if (p.startsWith("/img/")) return serveImage(env, decodeURIComponent(p.slice(5)));
      if (p === "/setup") return setupPage(req, env, url);
      if (p === "/admin" || p.startsWith("/admin/")) return admin(req, env, url);
      if (p === "/robots.txt") return new Response("User-agent: *\nDisallow: /admin\nDisallow: /setup\n", { headers: { "content-type": "text/plain" } });

      // まだ設定していないサイトは、はじめての設定へ案内する
      if ((await userCount(env)) === 0) return Response.redirect(`${url.origin}/setup`, 302);

      const s = await getSettings(env);
      const hasImg = s.images || {};
      if (req.method === "POST" && p === "/contact") return contactPost(req, env, s, url, hasImg);
      if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method Not Allowed", { status: 405 });
      if (p === "/" || p === "/index.html") return homePage(env, s, url.origin, hasImg);
      if (p === "/contact") return contactPage(env, s, url, hasImg);
      if (p === "/privacy") return privacyPage(s, hasImg);
      if (s.type === "realestate") {
        if (p === "/properties") return listPage(env, s, url, hasImg);
        const m = p.match(/^\/properties\/(\d+)$/);
        if (m) {
          const r = await detailPage(env, s, Number(m[1]), hasImg);
          if (r) return r;
        }
      }
      return html(layout(s, { title: "ページが見つかりません", body: '<section class="pad" style="padding:96px 0;text-align:center"><h1 class="h2">ページが見つかりません</h1><p><a href="/">トップへ戻る</a></p></section>', hasImg }), 404);
    } catch (e) {
      console.error(e);
      return html('<!doctype html><meta charset="utf-8"><p style="font-family:sans-serif;padding:24px">エラーが起きました。少し待ってから、もう一度開いてください。</p>', 500);
    }
  },
};
