# 画面は React＋Vite、認証は Cognito のログイン画面を使う

- 状態: 採用
- 日付: 2027-01-01

## 理由

- React＋Vite: ログイン後に使うアプリで検索エンジン対策が不要。API は別にあるため Next.js のサーバー機能と役割が重なる
- Cognito のログイン画面（認可コード＋PKCE）: パスワードが自分のアプリを通らない
- トークンは sessionStorage に保管する。HttpOnly Cookie が最も安全だが、構成が複雑になる

## 影響

- sessionStorage は XSS で読まれうるため、トークンの有効期限を短くし、CSP を設定する
- タブを閉じると再ログインが必要。不便なら localStorage を再検討する
