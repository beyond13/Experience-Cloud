# Experience-Cloud — MyPage 契約照会履歴デモ

Salesforce Experience Cloud + LWC で作る MyPage デモ。契約照会履歴（検索・一覧・詳細）がメイン。

## 構成

```
force-app/main/default/
├── objects/        契約 カスタムオブジェクト
├── classes/        Apex コントローラ
└── lwc/            契約照会履歴コンポーネント
docs/
├── 教材/           開発と並行して書く学習教材
└── CONVENTIONS.md  開発ルール
```

## セットアップ

```powershell
# 依存インストール（lint/prettier/jest 用）
npm install

# org 授権（未授権の場合）
sf org login web --alias trailheadOrg

# デプロイ
sf project deploy start
```

- 対象 org: Trailhead Playground（`sf config get target-org` で確認）
- API バージョン: 67.0

## ドキュメント

- 学習教材: [docs/教材/](docs/教材/README.md)
- 開発ルール: [docs/CONVENTIONS.md](docs/CONVENTIONS.md)
- 開発ログ: [devlog/](devlog/)
- タスク: [TODOLIST.md](TODOLIST.md)
