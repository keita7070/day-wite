# day-write

チームで日報を書き込み、全員で閲覧できるシンプルな日報共有ツールです。
名前と4つの項目(本日の業務・明日の業務・困っていること・解決したこと)を入力して投稿すると、一覧やカレンダーから過去の日報を確認できます。

## 特徴

- 名前とレポート内容を入力するだけで投稿できる、ログイン不要の軽量な日報ツール
- 投稿された日報は全員が一覧・カレンダーから閲覧可能
- フロントエンド(Next.js)とバックエンド(Go)を分離したシンプルな構成

## 技術スタック

| 役割 | 技術 |
|---|---|
| フロントエンド | Next.js (App Router) / React / TypeScript / Tailwind CSS |
| バックエンド | Go (標準 `net/http`) |
| データベース | PostgreSQL |
| DBドライバ | `pgx` (`database/sql` 経由) |
| CORS | `rs/cors` |

## プロジェクト構成

```
day-write/
├── backend/            # Go API サーバー
│   ├── main.go          # エントリーポイント、ルーティング登録、サーバー起動
│   ├── db.go            # PostgreSQL への接続処理 (ConnectDB)
│   ├── report.go        # Report 構造体、DB操作 (CreateReport / GetReports)
│   ├── handler.go       # HTTPハンドラ (CreateReportHandler / GetReportsHandler)
│   ├── go.mod
│   └── go.sum
└── frontend/            # Next.js フロントエンド
    └── src/app/
        ├── page.tsx         # "/"       投稿フォーム
        └── reports/
            └── page.tsx     # "/reports" 日報一覧・カレンダー表示
```

## 機能

### 投稿フォーム (`/`)

- 名前、対象日、以下4項目を入力して送信
  - 本日終わらせる予定だった業務(終わったか、終わらなかった場合はその原因)
  - 明日予定している業務
  - 現在困っていること
  - 解決したこと
- 送信すると Go の `POST /api/reports` にJSON形式でデータが送られ、PostgreSQLに保存される

### 一覧・カレンダー表示 (`/reports`)

- `GET /api/reports/list` から全件を取得し、一覧表示
- カレンダー形式で日付ごとに日報の有無を確認できる(自作のカレンダーロジックで実装)

## セットアップ

### 前提条件

- Go (1.22以降推奨)
- Node.js
- Docker Desktop

### 1. データベースの起動

```bash
docker run --name day-write-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=daywrite \
  -p 5432:5432 \
  -d postgres
```

2回目以降は以下で起動できます。

```bash
docker start day-write-db
```

### 2. テーブルの作成

```bash
docker exec -it day-write-db psql -U postgres -d daywrite
```

psqlに入ったら以下を実行します。

```sql
CREATE TABLE reports (
    id            SERIAL PRIMARY KEY,
    name          TEXT NOT NULL,
    report_date   DATE NOT NULL,
    today_task    TEXT NOT NULL,
    tomorrow_task TEXT NOT NULL,
    problem       TEXT,
    resolved      TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

### 3. バックエンドの起動

```bash
cd backend
go run .
```

「DB接続成功」のログが出て、`:3000`番ポートでサーバーが起動します。

### 4. フロントエンドの起動

Goが`3000`番ポートを使うため、Next.jsは別のポート(`3001`)で起動します。

```bash
cd frontend
npm install
npm run dev -- -p 3001
```

### 5. アクセス

| ページ | URL |
|---|---|
| 投稿フォーム | http://localhost:3001 |
| 日報一覧・カレンダー | http://localhost:3001/reports |

## API仕様

| メソッド | パス | 内容 |
|---|---|---|
| `POST` | `/api/reports` | 日報を新規作成 |
| `GET` | `/api/reports/list` | 日報を全件取得(新着順) |
| `GET` | `/health` | 動作確認用のヘルスチェック |

### POST /api/reports リクエスト例

```bash
curl -X POST http://localhost:3000/api/reports \
  -H "Content-Type: application/json" \
  -d '{
    "Name": "山田太郎",
    "ReportDate": "2026-08-24T00:00:00Z",
    "TodayTask": "エラー対処(終わらず→時間がなかった)",
    "TomorrowTask": "エラー対処続き",
    "Problem": "腰痛",
    "Resolved": "一部エラーが解消"
  }'
```

### レスポンス例

```json
{
  "ID": 1,
  "Name": "山田太郎",
  "ReportDate": "2026-08-24T00:00:00Z",
  "TodayTask": "エラー対処(終わらず→時間がなかった)",
  "TomorrowTask": "エラー対処続き",
  "Problem": "腰痛",
  "Resolved": "一部エラーが解消",
  "CreatedAt": "2026-08-24T10:00:00Z"
}
```

## 開発時の注意点

- **ポートの衝突**: GoとNext.jsが両方とも3000番ポートを使おうとすると、片方が起動に失敗します。Next.jsは必ず`-p 3001`を指定して起動してください。
- **CORS設定**: `main.go`内の`AllowedOrigins`は、Next.jsの起動ポートと一致させる必要があります。ポート番号を変更した場合はここも修正してください。
- **DB未起動時のエラー**: `failed to connect to ... connection refused`というエラーが出た場合、Docker Desktopおよび`day-write-db`コンテナが起動しているか確認してください(`docker ps`)。
- **日付の形式**: `ReportDate`は`time.Time`型でやり取りするため、フロントから送信する際はISO8601形式(例: `2026-08-24T00:00:00Z`)に変換する必要があります(`new Date(reportDate).toISOString()`)。

## 今後の拡張案

- 投稿後のフォームリセット・送信完了メッセージの表示
- カレンダーから日付を選択して、その日の日報だけを表示する機能
- 投稿者本人のみが編集・削除できる仕組み(簡易トークン認証など)
- 日報一覧のページネーション・検索機能
- 本番環境へのデプロイ(フロント: Vercel / バックエンド: Railway, Fly.io 等 / DB: Neon, Supabase 等)
