# oxlint と Prettier を使い、TypeScript は 6.0 にそろえる

- 状態: 採用
- 日付: 2027-01-01

## 理由

- oxlint は api と web のひな形に入っていて、`any` や待ち忘れた Promise も検出できる
- 整形は、1.0 前の oxfmt ではなく、安定版で情報の多い Prettier にする
- Nest CLI 12.1 は TypeScript 6 に依存し、ビルドに使う `createProgram` が 7.1 の通常の入口にはない。版の違いによる差をなくすため、全パッケージを 6.0 にそろえる

## 影響

- Lint と整形の設定はルートに1つだけ置く。検査は `pnpm run check` でまとめて実行する
- TypeScript の共通設定は、厳しさに関する項目だけを `tsconfig.base.json` に置く。モジュール形式や出力は実行環境で違うため、各パッケージに残す
- TypeScript の版は `pnpm-workspace.yaml` の `catalog` で管理する。Nest CLI が 7 に対応したら、まとめて上げる
