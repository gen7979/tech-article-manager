# DB ライブラリに Drizzle を使う

- 状態: 採用
- 日付: 2027-01-01

## 理由

- 比べた Drizzle、Prisma、TypeORM のうち、AWS が DSQL 用アダプターを案内しているのは Drizzle だけだった
- SQL に近い書き方で、取得結果の型が自動で付く

## 影響

- DSQL でのマイグレーションの制限は未確認。難しければ SQL ファイルを手で管理する
- Prisma と TypeORM は、MVP の後に学習用ブランチで同じ機能を作って比べる
