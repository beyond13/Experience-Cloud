# 開発ルール（CONVENTIONS）

このプロジェクトで繰り返し踏んだ落とし穴・守るべきルールをここに集約する。
再利用できる罠を踏んだら、ここと memory を両方更新する。

## コード

- **コメントは日本語**（中程度の密度。日本語プロジェクトを模擬）。
- Apex はクラス名 PascalCase、メソッドは camelCase。
- LWC はフォルダ/ファイル名 camelCase（Salesforce の制約）。
- `@AuraEnabled` メソッドは必要に応じて `cacheable=true`（読み取り専用なら付ける）。

## Salesforce 特有の落とし穴（順次追記）

- カスタムオブジェクト/項目の API 名は自動で `__c` が付く。日本語ラベルでも API 名は英語推奨。
- Experience Cloud に LWC を出すには meta.xml の `target` に `lightningCommunity__Page` が必要（第4章で詳述）。
- ゲストユーザーはデフォルトでオブジェクトを見られない。共有・権限設定が要る（第7章）。
- **必須項目（`required=true`）は権限セットで FLS 指定不可**。`必須項目 … にはリリースできません` エラーになる → 権限セットから外す。
- **FlexiPage のコンポーネント配置**は `flexiPageRegions > itemInstances > componentInstance > componentName` の入れ子。直下に `componentInstances` と書くと `Property 'componentInstances' not valid` エラー（API 67.0）。
- メタデータで作った項目は既定で FLS が付かず SOQL/データ投入で読めないことがある → 権限セットで明示付与。
- `sf` の警告が stderr に出るため、PowerShell で `--json` 出力を `ConvertFrom-Json` する時は `2>&1` を混ぜず、`{` 以降を切り出してパースする。

## デプロイ

- 前期は**手動デプロイ**（`sf project deploy start`）。画面が OK になってから自動化を検討。
- commit 後にデプロイする運用にする場合も、半完成品を org に上げないよう検証してから。

## ドキュメント同期

- ユーザーに見える機能を変えたら、README / 教材 / TODOLIST を同期更新。
- TODOLIST は速览表と详情区の両方を必ず同期。

## Git

- 機密（パスワード・鍵・`.sf/`・`.sfdx/`）は絶対に commit しない（`.gitignore` 済み）。
- master ではなく作業ブランチで進めることを基本とする（必要時）。
