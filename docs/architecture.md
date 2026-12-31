# 基本設計

技術を選んだ理由は `docs/adr/` にある。

## 構成

```
ブラウザ
 ├─ ログイン → Cognito
 └─ CloudFront
     ├─ /*     → S3（React の画面）
     └─ /api/* → API Gateway HTTP API（トークン検証・流量制限）
                  → Lambda（NestJS） → Aurora DSQL
                                     → CloudWatch（ログ・通知）
```

## テーブル定義

articles

| カラム | 型 | NULL | 説明 |
|---|---|---|---|
| id | uuid | 不可 | 主キー |
| user_id | text | 不可 | Cognito のユーザーID |
| url | text | 不可 | 入力された元のURL |
| normalized_url | text | 不可 | 整形後のURL |
| normalized_url_hash | text | 不可 | 整形後URLの SHA-256。重複判定用 |
| title | text | 不可 | 取得失敗時はURLを入れる |
| description | text | 可 | 概要 |
| fetch_status | text | 不可 | `succeeded` / `failed` |
| is_read | boolean | 不可 | 初期値 false |
| created_at | timestamptz | 不可 | 登録日時 |
| updated_at | timestamptz | 不可 | 更新日時 |

- UNIQUE (user_id, normalized_url_hash)

tags

| カラム | 型 | NULL | 説明 |
|---|---|---|---|
| id | uuid | 不可 | 主キー |
| user_id | text | 不可 | Cognito のユーザーID |
| name | text | 不可 | 30文字まで |
| created_at | timestamptz | 不可 | 作成日時 |

- UNIQUE (user_id, name)

articles_tags

| カラム | 型 | NULL | 説明 |
|---|---|---|---|
| article_id | uuid | 不可 | articles.id への外部キー |
| tag_id | uuid | 不可 | tags.id への外部キー |

- 主キー (article_id, tag_id)
- 1記事10個までの上限と、記事とタグの持ち主が同じことは NestJS 側で確認する

- タグの `AWS` と `aws` は別のタグとして扱う
- インデックス: articles (user_id, created_at, id)、articles_tags (tag_id, article_id)
- 記事を削除すると articles_tags も消す（`ON DELETE CASCADE`）

## API

| 機能 | API | 送る内容 |
|---|---|---|
| F2 登録 | `POST /articles` | `{ "url": "..." }` |
| F5・F8 一覧 | `GET /articles` | クエリ: `tag`（複数可）、`isRead`、`cursor` |
| F5 詳細 | `GET /articles/{id}` | なし |
| F6 編集 | `PATCH /articles/{id}` | `{ "title": "...", "tags": ["AWS"] }` |
| F7 既読・未読 | `PUT /articles/{id}/read` | `{ "isRead": true }` |
| F9 削除 | `DELETE /articles/{id}` | なし |
| タグの候補 | `GET /tags` | なし |

| 状況 | ステータス |
|---|---|
| 未ログイン | 401 |
| 入力エラー | 400 |
| 登録済みのURL | 409（既存の記事の `articleId` を付ける） |
| デモユーザーの書き込み操作 | 403 |
| 存在しない記事、他のユーザーの記事 | 404 |

- エラーの形: `{ "code": "...", "message": "..." }`

## IAM・費用

- API 用 Lambda の権限: `dsql:DbConnect`（自分のクラスターのみ）と、自分のロググループへの書き込みだけ
- API 用の DB ユーザーは、対象テーブルの SELECT / INSERT / UPDATE / DELETE だけを許可する
- `dsql:DbConnectAdmin` はマイグレーション用のロールだけに渡す
- 費用は無料枠にほぼ収まる見込み。東京の単価は未確認
- 新規アカウントの無料プランは、6か月後かクレジットを使い切った時点で自動で閉じる。継続には有料プランへの切り替えが必要

## SSRF 対策

- `http` / `https` 以外は拒否する。ポートは 80 / 443 のみ
- ホスト名を名前解決し、得られたIPアドレスがすべて公開アドレスの場合だけ接続する。ループバック、プライベート、リンクローカル（IPv6 を含む）は拒否する
- 検査したIPアドレスにそのまま接続する（検査後に別のIPへ変えられるのを防ぐ）
- リダイレクトは自動で追わず、1回ごとに同じ検査をする。最大3回
- 5秒で打ち切り、2MB を超えたら中断する。HTML 以外は解析しない

## 認証

- トークンは sessionStorage に保管する。使って不便なら localStorage に変更する
- トークンの有効期限は短くし、CSP で読み込めるスクリプトを制限する
- デモユーザーは Cognito の `demo` グループに入れ、NestJS が書き込み操作を 403 で拒否する

## 未確認の点

最小構成のデプロイで確かめる。

- VPC なしの Lambda から Aurora DSQL に接続できるか
- NestJS のコールドスタートの長さ
- DSQL で Drizzle のマイグレーションをどこまで使えるか
- 東京リージョンの各サービスの単価
- デモユーザーのパスワード変更を防ぐ Cognito の設定
