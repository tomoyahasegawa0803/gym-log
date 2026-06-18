# Gym Log

iPhoneで使う個人用のジム記録PWAです。カレンダーから日ごとのトレーニングを開き、種目、重量、回数、セット数、RPE、体重、トレーニング時間、気分、疲れ具合、筋肉痛、メモを保存できます。

## サーバー契約が不要な理由

このアプリは静的なWebアプリです。ログイン、サーバー、Firebase、Supabase、AWS、Vercel Functions、Cloudflare Workersなどは使いません。GitHub Pagesに置いたHTML/CSS/JavaScriptだけで動きます。

## データの保存場所

記録データはiPhone内のブラウザストレージ、具体的にはIndexedDBに保存されます。IndexedDB操作にはDexie.jsを使っています。外部データベースには送信しません。

ただし、iPhoneのPWAストレージは完全保証ではありません。空き容量不足、OSの判断、Safariの設定変更などで消える可能性があります。大事な記録は設定画面からJSONバックアップを書き出してください。

## ローカル起動方法

```bash
npm install
npm run dev
```

表示されたURLをブラウザで開きます。同じWi-Fi上のiPhoneから確認したい場合は、Viteが表示するNetwork URLをSafariで開いてください。

## ビルド方法

```bash
npm run build
```

`dist`フォルダにGitHub Pagesへ公開するファイルが作られます。

## GitHub Pagesへの公開方法

このリポジトリ名は `gym-log` 前提です。Viteの `base` は `/gym-log/` に設定済みです。

```bash
npm run deploy
```

`gh-pages` パッケージが `dist` を `gh-pages` ブランチへ公開します。その後、GitHubのリポジトリ設定で Pages の公開元を `gh-pages` ブランチにしてください。

## iPhoneでホーム画面に追加する方法

1. iPhoneのSafariでGitHub PagesのURLを開く
2. 共有ボタンを押す
3. 「ホーム画面に追加」を選ぶ
4. 名前を確認して「追加」を押す

追加後はホーム画面のアイコンから起動できます。PWAとしてオフラインでも閲覧・記録できます。

## バックアップと復元

設定画面で次の操作ができます。

- JSONバックアップのエクスポート
- JSONバックアップのインポート
- 最後にバックアップした日時の確認
- 全データ削除

バックアップJSONはiCloud Driveなど、iPhone本体以外にも保存しておくと安心です。

## よくあるトラブル

### 画面が古いまま更新されない

PWAのキャッシュが残っている可能性があります。Safariでページを再読み込みするか、ホーム画面のアイコンを一度削除して追加し直してください。

### データが消えた

iPhone内のPWAストレージが削除された可能性があります。設定画面から以前のJSONバックアップをインポートしてください。

### GitHub Pagesで真っ白になる

リポジトリ名が `gym-log` ではない場合、`vite.config.ts` の `base` を実際のリポジトリ名に合わせて変更してください。

### npm run deploy が失敗する

GitHubへの書き込み権限がない、またはリモートリポジトリが未設定の可能性があります。GitHubにログインしているか、`git remote -v` が正しいか確認してください。

## 実装メモ

- React
- TypeScript
- Vite
- Tailwind CSS
- Dexie.js
- Recharts
- date-fns
- vite-plugin-pwa
- gh-pages
