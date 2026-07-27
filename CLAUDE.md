# CLAUDE.md — MyPage 契約照会履歴デモ（LWC + Experience Cloud）

> このファイルは新しい Claude セッションが自動読み込みする。プロジェクトの背景・作業習慣・現状をここに集約している。

## プロジェクト概要

Salesforce **Experience Cloud + LWC** で作る **MyPage（会員向け契約照会サイト）** のデモ。
メインは **契約照会履歴**（検索・一覧・詳細）。他の画面（ホーム / 保全手続き / お知らせ / お問い合わせ）は空プレースホルダ。
開発と並行して、LWC/Experience Cloud 初学者向けの**教材**（`docs/教材/`、中国語解説・日本語コメント）を作る。

MyPage ナビ構成（目標）:
```
MyPage
├── ホーム              空
├── 契約照会
│   ├── 契約一覧         空 or 簡易
│   ├── 契約詳細         空
│   └── 契約照会履歴 ★   検索 + 一覧 + 詳細（主戦場）
├── 保全手続き          空
├── お知らせ            空
└── お問い合わせ        空
```

## 作業スタイル（重要・厳守）

このプロジェクトは以下の習慣で進める（微信小程序プロジェクトから引き継ぎ）:

1. **「行動」まで着手しない** — コードを変える操作はユーザーが「行動」と言うまで開始しない。それまでは方針・計画の提示のみ。
2. **TODOLIST 二重同期** — `TODOLIST.md` の「速览表」と「详情区」は必ず両方更新。片方だけ直して誤判定しない。TODO 完了後は速览表を提示して次を相談。
3. **踩坑は二重記録** — 再利用できる落とし穴は `docs/CONVENTIONS.md` に追記。
4. **ドキュメント同期** — ユーザーに見える機能を変えたら README / 教材 / TODOLIST を同期更新。
5. **devlog** — 作業のまとまりごとに `devlog/YYYY-MM-DD_HH-mm.md`（北京時間 UTC+8）。
6. **方案は可視化优先** — 機能提案は文章だけでなく可視化（モックアップ）で見せると良い。
7. **修改纪律** — 変更前に境界を grep で確認、変更後に周辺を再スキャンし、無関係な機能を壊さない。長い議論の後は漏れ防止にチェックリストで逐一確認。
8. **時刻は北京時間 UTC+8** で理解・記述。
9. **コメントは日本語**（中程度の密度、日本語プロジェクトを模擬）。解説（教材）は中国語。

## 環境・org

- **org**: Trailhead Playground、ユーザー `zhangwenbo0123456@mindful-bear-hr9rec.com`、別名 `trailheadOrg`、API 67.0。
  - Instance: `https://mindful-bear-hr9rec-dev-ed.trailblaze.my.salesforce.com`
  - **パスワードは絶対にファイル/commit に書かない**。授権はブラウザ OAuth（`sf org login web`）。
  - 既定 org 設定済み（`.sf/`、gitignore 対象）。
- **CLI**: `sf`（`C:\Program Files\sf\bin`、自帯 node。システム PATH の node に依存しない）。
- **GitHub**: `github.com/beyond13/Experience-Cloud`（公開・主分支 `main`）。git 身份 beyond13。**公開仓庫なので機密を commit しない**。
- **パス**: `G:\FightWithLWC\Experience Cloud`（スペース含む → コマンドは引用符必須）。

## よく使うコマンド

```powershell
sf project deploy start --source-dir "force-app/main/default/lwc"   # 部分デプロイ
sf project deploy start                                             # 全体デプロイ
sf org open --path "lightning/n/Contract_Inquiry_History"          # 画面を開く
sf data import tree --files "data/Contracts.json"                  # サンプルデータ投入
sf data query --query "SELECT COUNT() FROM Contract__c"
```

> PowerShell で `sf --json` を `ConvertFrom-Json` する時、警告が stderr に出るので `2>&1` を混ぜない。`{` 以降を切り出してからパースする。

## プロジェクト構造

```
force-app/main/default/
├── objects/Contract__c/        契約 カスタムオブジェクト（11項目）
├── classes/ContractController  Apex（getContracts）
├── lwc/contractInquiryHistory  メイン LWC
├── permissionsets/Contract_Access  FLS 権限セット
├── flexipages/ + tabs/         内部プレビュー用ページ・タブ
data/Contracts.json             サンプル契約7件
docs/教材/                       学習教材（第0〜5章 完了）
docs/CONVENTIONS.md             開発ルール・踩坑集
devlog/                         開発ログ
TODOLIST.md                     タスク（速览表 + 详情、二重同期）
```

## 実装済み（2026-07-03 時点）

- `Contract__c`（契約番号/商品種別/ステータス/契約日/更新日/満期日/保険料/契約者名/担当者/支払方法/備考）。
- `Contract_Access` 権限セット（自分に割当済み）。
- サンプルデータ7件（田中太郎の契約履歴を想定）。
- `ContractController.getContracts()`（`@AuraEnabled(cacheable=true)` + `WITH USER_MODE`）。
- `contractInquiryHistory` LWC（一覧カード + サマリー + ステータスバッジ）。App Builder / Experience Cloud 両対応 targets。
- FlexiPage `Contract_Inquiry_History` + CustomTab（内部プレビュー）。
- 教材 第0〜5章。
- commit `2fe8032`（main、必要なら push）。

## 踩坑（CONVENTIONS にも記載）

1. **必須項目（`required=true`）は権限セットで FLS 指定不可** → 権限セットから外す。
2. **FlexiPage のコンポーネント**は `flexiPageRegions > itemInstances > componentInstance > componentName` の入れ子。直下 `componentInstances` は 67.0 で無効。
3. メタデータ項目は既定で FLS が付かず読めないことがある → 権限セットで明示付与。
4. **Experience Cloud に LWC を出すには** meta.xml の targets に `lightningCommunity__Page` が必要。

## 次にやること

- **検索フォーム**（名前/商品種別/ステータス/日付）＝ TODOLIST タスク11。命令的 Apex 呼び出しを学ぶ回。
- **詳細ビュー**（同コンポーネント内のビュー切替）＝ タスク12。
- その後 **Experience Cloud サイト作成・ナビ構成・LWC 配置・公開**（タスク7/8）。
- 最後に教材を全章仕上げて Word 出力（タスク10）。

詳細は `TODOLIST.md` 参照。
