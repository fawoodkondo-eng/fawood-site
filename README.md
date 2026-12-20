# fawood ホームページテンプレート

会社紹介（1ページ）と、不動産（物件登録つき）のホームページを、ボタンと入力画面だけで作るためのテンプレートです。

## 新しいサイトを作る

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/fawoodkondo-eng/fawood-site)

1. 上のボタンを押す（Cloudflareにログインする）
2. 「Worker の名前」をお客さんの名前にする（例：`lima-site`）→「作成してデプロイ」
3. できあがったURL（`https://○○.workers.dev`）を開く
4. 「はじめての設定」で、型・会社名・ログイン用のメールとパスワードを入れる
5. 管理画面の「やること」を上から順に進める

くわしい手順は、fawoodの手順書を見てください。

## 中身

- `src/` サイトのプログラム（Cloudflare Workers）
- `relay/` お問い合わせメールの共通送信窓口（Google Apps Script・fawoodで1つだけ使う）

データベース（D1）と写真の置き場所（KV）は、ボタンから作ると自動でできます。
