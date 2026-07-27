# TODOLIST — MyPage 契約照会履歴デモ

> 速览表と详情区は必ず同期すること（片方だけ更新して誤判定しない）。

## 速览表

| # | タスク | 状態 |
|---|--------|------|
| 1 | 環境準備（org 授権・DX 項目・README/教材 骨格） | ✅ 完了 |
| 2 | 数据建模：契約 カスタムオブジェクト + 項目 | ✅ 完了 |
| 3 | サンプルデータ投入（契約7件） | ✅ 完了 |
| 4 | Apex Controller（一覧取得） | ✅ 完了（検索・詳細用は後で拡張） |
| 5 | LWC：契約照会履歴 | ⏳ 進行中（一覧+サマリー+検索完了 / 詳細 未） |
| 6 | デプロイ確認（内部プレビュー） | ✅ 完了（ユーザー目視待ち） |
| 7 | Experience Cloud サイト作成・ナビ構成 | ⏳ 進行中（教材第8章作成済み、ユーザー操作待ち） |
| 8 | LWC をページ配置・公開 | ⏳ 進行中（教材第8章に統合、ユーザー操作待ち） |
| 9 | ゲスト/認証権限・共通仕上げ | ⬜ 未着手 |
| 10 | 教材 全章仕上げ → Word 出力 | ⬜ 未着手 |
| 11 | 検索フォーム（名前/種別/ステータス/日付） | ✅ 完了（ユーザー目視待ち） |
| 12 | 詳細ビュー（同コンポーネント内切替） | ⬜ 未着手 |
| 13 | FAQ（Knowledge）を「お問い合わせ」ページに統合 | ⬜ 未着手 |

## 详情区

### 1. 環境準備 ✅
- `sf` CLI 確認（2.126.4）、org `zhangwenbo0123456@mindful-bear-hr9rec.com` 授権済み・Connected。
- DX 項目骨格生成、`sfdx-project.json` を API 67.0 / 正式名に調整。
- 既定 org 設定。README（開発者向け）+ 教材 第0/1章 作成。

### 2. 数据建模 ✅
- `Contract__c`（label 契約）+ 11 カスタム項目（契約番号/商品種別/ステータス/契約日/更新日/満期日/保険料/契約者名/担当者/支払方法/備考）。
- FLS 用に `Contract_Access` 権限セットを作成・割当。※必須項目 ContractNumber は権限セットで FLS 指定不可（踏んだ罠）。

### 3. サンプルデータ ✅
- `data/Contracts.json`（7件、田中太郎の契約履歴を想定）を `sf data import tree` で投入。

### 4. Apex Controller ✅
- `ContractController.getContracts()`：`@AuraEnabled(cacheable=true)` + `WITH USER_MODE`。
- 検索/詳細用メソッドは 11/12 で拡張予定。

### 5. LWC 契約照会履歴 ⏳
- 完了：一覧（カード）+ サマリー（総数/有効/手続き中）、ステータスバッジ、**検索フォーム**。
- 検索実装で `@wire` → 命令的呼び出し（`searchContracts`）に発展。
- 未：詳細ビュー（12）。

### 11. 検索フォーム ✅
- `ContractController.searchContracts(holderName, productType, status, dateFrom, dateTo)` を追加。`cacheable` なし＝命令的。
- 動的 SOQL だが値は全てバインド変数 + `Database.queryWithBinds(..., AccessLevel.USER_MODE)`（インジェクション対策）。
- LWC：検索フォーム（契約者名/商品種別/ステータス/契約日 From-To）+ `.then/.catch/.finally`、`isLoading`、初期表示は `connectedCallback`。
- 教材 第6章「検索表単与命令式 Apex」作成。目次を再採番（06=検索, 07=詳細, 08=Experience Cloud, 09=収尾）。

### 6. デプロイ確認 ✅
- 全メタデータを org にデプロイ成功。FlexiPage `Contract_Inquiry_History` + CustomTab を作り、App Launcher から開けるようにした（内部プレビュー）。

### 7. Experience Cloud サイト ⏳
- 確認済み：org はまだ Digital Experiences 未有効化（`Network` オブジェクトが SOQL で INVALID_TYPE）。
- コード側は準備済み：`contractInquiryHistory.js-meta.xml` に `lightningCommunity__Page` / `lightningCommunity__Default` target 設定済み。
- 教材 第8章「Experience Cloud 建站与发布」に手順を全部記載（Setup 操作は CLI 化できないため、ユーザーが実際に画面操作する）。
- ナビ：ホーム / 契約照会（一覧・詳細・履歴）/ 保全手続き / お知らせ / お問い合わせ。他は空プレースホルダ。
- 次：ユーザーが Digital Experiences 有効化 → LWR サイト作成 から着手し、進捗を都度報告してもらう。

### 8. ページ配置・公開 ⏳
- 契約照会履歴ページに LWC を配置し、権限設定（会員 Profile に Contract_Access、Guest には権限を与えない）、公開。
- 手順は教材第8章に統合済み（7と8はどちらも Experience Builder 操作のため同じ章にまとめた）。

### 13. FAQ（Knowledge）統合
- Salesforce Knowledge を有効化 → FAQ 記事を数件作成・公開。
- 「お問い合わせ」ページに Knowledge 系コンポーネント（Article List 等）を配置。
- 会員 Profile に Knowledge の閲覧権限を付与。**Guest には付与しない**（ユーザー決定：会員限定公開）。
- 教材 第9章として新規作成予定（Experience Builder 操作の続き）。

### 9. 権限・仕上げ
- ゲスト/認証ユーザーのオブジェクト参照権限、共有設定。よくある落とし穴を教材化。

### 10. 教材仕上げ
- 全章を通しで整え、docx スキルで Word 出力。
