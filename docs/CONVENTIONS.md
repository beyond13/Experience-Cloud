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
- **ナビゲーションメニューを作成しただけでは画面に出ない**（`Build Your Own (LWR)` は空の Header から始まる）。
  Header に「ナビゲーションメニュー」コンポーネントを**手動でドラッグ**し、プロパティでどのメニュー（例 `Default Navigation`）を使うか指定して初めて表示される（第8章 8-5b）。
- **LWR サイトのメタデータ型は `ExperienceBundle` ではなく `DigitalExperienceBundle`**。
  `sf project retrieve start --metadata "DigitalExperienceBundle:site/<サイト内部名>"` で取得できる
  （内部名は `sf org list metadata --metadata-type DigitalExperienceBundle` で確認。今回は `MyPage1`）。
  取得先は `force-app/main/default/digitalExperiences/site/<内部名>/`。中身の JSON は Salesforce 内部形式で
  **手書き編集は非推奨**（バックアップ/バージョン管理目的のみ、変更は Experience Builder 側で行う）。

## デプロイ

- 前期は**手動デプロイ**（`sf project deploy start`）。画面が OK になってから自動化を検討。
- commit 後にデプロイする運用にする場合も、半完成品を org に上げないよう検証してから。

## ドキュメント同期

- ユーザーに見える機能を変えたら、README / 教材 / TODOLIST を同期更新。
- TODOLIST は速览表と详情区の両方を必ず同期。

## Git

- 機密（パスワード・鍵・`.sf/`・`.sfdx/`）は絶対に commit しない（`.gitignore` 済み）。
- master ではなく作業ブランチで進めることを基本とする（必要時）。

# Salesforce 開発ベストプラクティス

Salesforce プラットフォーム上で堅牢でスケーラブルなアプリケーションを構築するための、主流のベストプラクティスと設計パターン。

## 1. Apex コーディング規約

### ガバナ制限を意識した設計
- **一括処理 (Bulkification)**: トリガーやクラスは、単一のレコードだけでなく、複数のレコード（最大200件）のリストを処理できるように設計する。`List<SObject>` を使って処理を行う。
- **SOQL/DMLのループ内での使用を避ける**: `for` ループ内で SOQL クエリや DML ステートメント（insert, update, delete）を実行すると、ガバナ制限（SOQL 101回、DML 151回）に非常に簡単に達してしまう。必要なデータはループの前に一度に取得し、DML操作はリストにまとめてループ外で一度に行う。

### クエリの効率化
- **必要なフィールドのみを問い合わせる**: `SELECT Id, Name, ... FROM Account` のように、必要なフィールドを明示的に指定する。`SELECT *` は使わない。
- **WHERE句で選択的なフィルターを使用する**: インデックス付きの項目（Id, Name, Master-Detail/Lookup関係, 外部IDなど）を `WHERE` 句で使い、クエリのパフォーマンスを向上させる。

### トリガーの設計
- **1オブジェクトに1トリガー**: 1つのsObjectに対して複数のトリガーを作成すると、実行順序が制御できず、デバッグが困難になる。1つのトリガーを作成し、その中で `Trigger.isBefore`, `Trigger.isAfter`, `Trigger.isInsert`, `Trigger.isUpdate` などのコンテキスト変数を使ってロジックを振り分ける（ハンドラクラス/ディスパッチャパターン）。
- **トリガー内に複雑なロジックを書かない**: トリガーはロジックの呼び出しに専念させ、実際の処理はヘルパークラスやハンドラクラスに委譲する。これにより、コードの再利用性とテストのしやすさが向上する。

### テストクラス
- **十分なコードカバレッジ**: Apexコードの75%以上をカバーするテストクラスを作成することがデプロイの必須条件だが、単なるカバレッジではなく、ロジックの正当性を検証するアサーションを重視する。
- **`@isTest(SeeAllData=false)`**: テストクラスは組織の既存データに依存しないように、原則として `SeeAllData=true` を使用しない。テストに必要なデータは、テストメソッド内で作成する。
- **一括処理のテスト**: 200件のレコードを処理するシナリオをテストし、ガバナ制限に抵触しないことを確認する。
- **`System.assert` の使用**: コードが期待通りに動作することを確認するために、`System.assertEquals()` や `System.assertNotEquals()` などを積極的に使用する。

## 2. Lightning Web Components (LWC)

### コンポーネント設計
- **コンポーネントの粒度**: 機能ごとにコンポーネントを小さく分割する。再利用可能で、関心が分離されたコンポーネントは、メンテナンス性が高い。
- **`<template>` の最適化**: `if:true` や `for:each` を多用すると、DOMの再レンダリングが頻繁に発生する。パフォーマンスが重要な場合は、要素の表示/非表示を CSS の `slds-hide` クラスで切り替えることも検討する。

### データ連携
- **`@wire` の活用**: Salesforce のデータをリアクティブに取得・表示する場合は、`@wire` を積極的に利用する。キャッシュ機能により、パフォーマンスが向上する。
- **命令形Apex (Imperative Apex)**: DML操作（作成、更新、削除）や、ボタンクリックなど特定のタイミングでサーバー処理を呼び出したい場合は、命令形Apexコールを使用する。
- **GraphQL Wire Adapter**: 複雑なオブジェクトツリーを一度に取得したい場合や、クライアント側でクエリを動的に構築したい場合に検討する。

### イベント通信
- **コンポーネント間の疎結合**: 親子間の通信はプロパティとイベントで行い、直接的なメソッド呼び出し (`@api` メソッド) は必要最低限に留める。
- **`Lightning Message Service (LMS)`**: DOMツリー上で直接の親子関係にないコンポーネント間で通信を行う場合は、LMS を使用して疎結合を保つ。

## 3. データモデルとセキュリティ

### オブジェクトと項目
- **命名規則**: カスタムオブジェクトやカスタム項目のAPI名は、意味が分かりやすい英語で命名し、単語間はアンダースコアで区切る (例: `Monthly_Premium__c`)。
- **説明 (Description) の活用**: すべてのカスタムオブジェクト、項目、自動化ルールには、その目的や意図を「説明」欄に必ず記入する。

### セキュリティ
- **`with sharing` / `without sharing`**: Apexクラスでは、共有ルールを適用するかどうかを明示的に宣言する (`with sharing` が推奨)。省略した場合、呼び出し元のコンテキストに依存するため、意図しない動作につながる可能性がある。
- **CRUD/FLSチェック**: `sObject.getSObjectType().getDescribe().isAccessible()` や `isUpdateable()` などを使って、ユーザーがオブジェクトや項目にアクセス権限を持っているかを確認してから操作を行う。特に `without sharing` のクラスでは重要。
- **SOQLインジェクション対策**: ユーザー入力を元に動的SOQLを生成する場合は、必ず `String.escapeSingleQuotes()` を使ってエスケープ処理を行う。
