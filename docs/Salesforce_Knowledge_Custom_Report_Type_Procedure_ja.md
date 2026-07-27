# Salesforce Knowledge カスタムレポートタイプ作成手順書

## 1. 目的

本手順書では、Lightning Knowledge 用のカスタムレポートタイプ（Custom Report Type、以下 CRT）を作成し、次の要件を実現する方法を説明します。

- `Knowledge__kav` の標準項目およびカスタム項目をレポートに表示する。
- データカテゴリの階層を使用してレポートを絞り込む。
- CRT とレポートを Metadata として管理・デプロイする。

> 本手順書で扱うのは **カスタムレポートタイプ** です。
> **レコードタイプ** ではありません。レコードタイプはレコードの業務区分、ページレイアウト、選択リストを制御します。カスタムレポートタイプは、レポートで使用できるオブジェクト、リレーションおよび項目を定義します。

本書の画像は操作イメージです。項目名と API 参照名は `trailheadOrg` で実際に検証した内容に基づいています。

---

## 2. 最終的なデータ構造

![Knowledge CRT のデータ構造](./images/custom-report-type-ja/01-architecture.svg)

正しい構造：

```text
Knowledge__ka
    └── Knowledge__kav（外部結合）
```

設計上のポイント：

1. 主オブジェクトには `Knowledge__ka` を使用する。
2. `Knowledge__kav` を関連オブジェクトとして追加する。
3. `Knowledge__kav` を CRT の最上位オブジェクトにしない。
4. Data Category Selection を通常の関連オブジェクトとして CRT に追加しない。
5. データカテゴリの階層条件は、個別のレポートに設定する。

---

## 3. 前提条件

### 3.1 Lightning Knowledge が有効であること

設定画面：

```text
設定
→ Knowledge 設定
→ Lightning Knowledge を有効化
```

Metadata：

```xml
<KnowledgeSettings xmlns="http://soap.sforce.com/2006/04/metadata">
    <enableKnowledge>true</enableKnowledge>
</KnowledgeSettings>
```

> Lightning Knowledge は、有効化した後に無効化できません。

### 3.2 KAV カスタム項目の権限

レポートを実行するユーザには、`Knowledge__kav` のカスタム項目に対する参照権限が必要です。

本 POC で作成した項目：

| API 参照名 | データ型 |
|---|---|
| `FAQ_Code__c` | テキスト |
| `FAQ_Audience__c` | 選択リスト |
| `FAQ_ReviewDate__c` | 日付 |

項目レベルセキュリティの参照権限がない場合、CRT に項目が定義されていても、レポートビルダーに表示されないことがあります。

---

## 4. カスタムレポートタイプの新規作成

次の画面を開きます。

```text
設定
→ レポートタイプ
→ 新規カスタムレポートタイプ
```

![カスタムレポートタイプの新規作成](./images/custom-report-type-ja/02-create-report-type.svg)

入力内容：

| 項目 | 設定値 |
|---|---|
| 主オブジェクト | `Knowledge` |
| 主オブジェクト API 参照名 | `Knowledge__ka` |
| レポートタイプの表示ラベル | `FAQ Knowledge with Categories` |
| レポートタイプ名 | `FAQ_Knowledge_with_Categories` |
| カテゴリ | `その他のレポート` |
| リリース状況 | `リリース済み` |

注意事項：

- 画面上では通常、オブジェクトの表示ラベル `Knowledge` を選択します。
- `Knowledge__kav` を主オブジェクトにしないでください。
- デプロイ後、レポートから参照するレポートタイプ名は次の形式になります。

```text
FAQ_Knowledge_with_Categories__c
```

---

## 5. Knowledge バージョンとのリレーション設定

CRT を保存した後、レコードセットの定義画面を開きます。

```text
レポートレコードセットを定義
→ クリックして別のオブジェクトを関連付け
→ Knowledge バージョン
```

主レコードに関連バージョンが存在しない場合も表示できる外部結合を選択します。

![Knowledge バージョンの外部結合](./images/custom-report-type-ja/03-join-version.svg)

対応する Metadata：

```xml
<baseObject>Knowledge__ka</baseObject>

<join>
    <outerJoin>true</outerJoin>
    <relationship>Knowledge__kav</relationship>
</join>
```

次の定義は Salesforce Knowledge の CRT で使用される特殊なリレーションです。

```xml
<relationship>Knowledge__kav</relationship>
```

次の定義は使用しません。

```xml
<relationship>DataCategorySelections</relationship>
```

`DataCategorySelections` は一部の SOQL で使用できますが、この CRT の通常の関連オブジェクトとしては使用できません。

---

## 6. CRT レイアウトの編集

次の画面を開きます。

```text
カスタムレポートタイプの詳細
→ レイアウトを編集
```

推奨セクション：

```text
Knowledge Article Fields
Knowledge Version Fields
```

![CRT レイアウトの設定](./images/custom-report-type-ja/04-layout-sections.svg)

### 6.1 Article セクション

追加する項目：

```text
ArticleNumber
```

Metadata：

```xml
<columns>
    <checkedByDefault>true</checkedByDefault>
    <field>ArticleNumber</field>
    <table>Knowledge__ka</table>
</columns>
```

### 6.2 Version セクション

推奨項目：

```text
Title
PublishStatus
Language
VersionNumber
IsLatestVersion
CreatedDate
FAQ_Code__c
FAQ_Audience__c
FAQ_ReviewDate__c
```

KAV 項目の `table` には完全なパスを指定します。

```xml
<columns>
    <checkedByDefault>true</checkedByDefault>
    <field>FAQ_Code__c</field>
    <table>Knowledge__ka.Knowledge__kav</table>
</columns>
```

次のように省略しないでください。

```xml
<table>Knowledge__kav</table>
```

### 6.3 セクションの意味

セクションは、レポートビルダー内で項目を整理するためのグループです。

例えば、次のような業務別セクションを作成できます。

```text
FAQ 基本情報
FAQ 公開管理
FAQ 運用管理
```

すべての項目が `Knowledge__kav` に属していても、複数のセクションに分けられます。セクションを作成しても、オブジェクトのリレーションは変更されません。

---

## 7. データカテゴリグループの設定

データカテゴリグループの適用先には、次を指定します。

```text
KnowledgeArticleVersion
```

カテゴリ階層例：

```text
All FAQ Categories
├── Insurance
│   ├── Automobile
│   └── Property
└── Account and Service
    ├── Claims
    └── Policy Changes
```

Metadata の重要部分：

```xml
<objectUsage>
    <object>KnowledgeArticleVersion</object>
</objectUsage>
```

次の指定は使用しません。

```xml
<object>Knowledge__kav</object>
```

---

## 8. レポートの新規作成

次の画面を開きます。

```text
レポート
→ 新規レポート
→ その他のレポート
→ FAQ Knowledge with Categories
```

追加する列の例：

```text
記事番号
タイトル
公開状況
言語
FAQ Code
FAQ Audience
FAQ Review Date
```

レポート Metadata における KAV 項目の指定方法は、CRT レイアウト内の指定方法と異なります。

正しい指定：

```xml
<field>Knowledge__ka.Knowledge__kav$FAQ_Code__c</field>
```

誤った指定：

```xml
<field>Knowledge__kav$FAQ_Code__c</field>
```

誤ったパスを使用すると、次のエラーになります。

```text
Invalid field name
```

---

## 9. データカテゴリ階層フィルタの追加

レポートビルダーの「検索条件」から、データカテゴリグループ、カテゴリ、および階層方向を指定します。

![データカテゴリ階層フィルタ](./images/custom-report-type-ja/05-category-filter.svg)

設定例：

```text
データカテゴリグループ = FAQ Categories
カテゴリ = Automobile
範囲 = Automobile およびその下位カテゴリ
```

Metadata：

```xml
<dataCategoryFilters>
    <dataCategory>Automobile</dataCategory>
    <dataCategoryGroup>FAQ_Categories</dataCategoryGroup>
    <operator>below</operator>
</dataCategoryFilters>
```

主な Operator：

| Operator | 意味 |
|---|---|
| `at` | 指定カテゴリのみ |
| `above` | 指定カテゴリおよび上位カテゴリ |
| `below` | 指定カテゴリおよび下位カテゴリ |
| `aboveOrBelow` | 指定カテゴリ、上位カテゴリ、下位カテゴリ |

カテゴリ条件は個別のレポートに設定します。CRT の Join には設定しません。

---

## 10. 日付範囲の確認

Salesforce によって「当会計四半期」などの標準日付検索条件が自動設定される場合があります。

全期間の POC データを対象にする場合は、期間検索条件を明示的に確認します。

本 POC の設定：

```xml
<timeFrameFilter>
    <dateColumn>Knowledge__ka.Knowledge__kav$CreatedDate</dateColumn>
    <endDate>2099-12-31</endDate>
    <interval>INTERVAL_CUSTOM</interval>
    <startDate>2000-01-01</startDate>
</timeFrameFilter>
```

`INTERVAL_ALL` は有効な Metadata の列挙値ではありません。

---

## 11. デプロイ

### 11.1 CRT の検証

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reportTypes/FAQ_Knowledge_with_Categories.reportType-meta.xml `
  --dry-run `
  --wait 10
```

### 11.2 CRT のデプロイ

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reportTypes/FAQ_Knowledge_with_Categories.reportType-meta.xml `
  --wait 10
```

### 11.3 レポートの検証

```powershell
sf project deploy start `
  --target-org trailheadOrg `
  --source-dir force-app/main/default/reports/FAQ_Knowledge_POC `
  --dry-run `
  --wait 10
```

---

## 12. 確認チェックリスト

- [ ] Lightning Knowledge が有効になっている。
- [ ] 主オブジェクトが `Knowledge__ka` である。
- [ ] 関連オブジェクトが `Knowledge__kav` である。
- [ ] リレーションが外部結合である。
- [ ] KAV 項目の Table が `Knowledge__ka.Knowledge__kav` である。
- [ ] ユーザに KAV カスタム項目の参照権限がある。
- [ ] データカテゴリグループが `KnowledgeArticleVersion` に適用されている。
- [ ] レポートビルダーに KAV カスタム項目が表示される。
- [ ] レポートビルダーにデータカテゴリ階層が表示される。
- [ ] `below` の検索結果が想定どおりである。
- [ ] 標準日付検索条件を確認した。
- [ ] `--dry-run` 成功後に正式デプロイした。

---

## 13. よくあるエラー

### `Knowledge__kav cannot be the outermost table`

原因：

```text
Knowledge__kav を baseObject に指定している
```

修正：

```xml
<baseObject>Knowledge__ka</baseObject>
```

### `No such relationship DataCategorySelections`

原因：

```text
SOQL の子リレーションを CRT の関連オブジェクトとして使用している
```

修正：

- CRT には `Knowledge__kav` のみを関連付ける。
- データカテゴリグループを `KnowledgeArticleVersion` に適用する。
- カテゴリ条件を個別のレポートに設定する。

### `Invalid field name: Knowledge__kav$Title`

修正：

```xml
<field>Knowledge__ka.Knowledge__kav$Title</field>
```

### オブジェクトに項目があるのにレポートビルダーに表示されない

確認項目：

1. CRT レイアウトに項目が追加されているか。
2. ユーザに項目の参照権限があるか。
3. 権限セットが割り当てられているか。
4. 正しい CRT を使用してレポートを作成しているか。

---

## 14. 関連するプロジェクトファイル

```text
force-app/main/default/
├── dataCategoryGroups/
│   └── FAQ_Categories.datacategorygroup-meta.xml
├── objects/Knowledge__kav/fields/
│   ├── FAQ_Code__c.field-meta.xml
│   ├── FAQ_Audience__c.field-meta.xml
│   └── FAQ_ReviewDate__c.field-meta.xml
├── permissionsets/
│   └── Knowledge_Report_POC.permissionset-meta.xml
├── reportTypes/
│   └── FAQ_Knowledge_with_Categories.reportType-meta.xml
├── reports/
│   ├── FAQ_Knowledge_POC.reportFolder-meta.xml
│   └── FAQ_Knowledge_POC/
│       ├── FAQ_All_Articles.report-meta.xml
│       ├── FAQ_Published_Articles.report-meta.xml
│       └── FAQ_Automobile_Category.report-meta.xml
└── settings/
    └── Knowledge.settings-meta.xml
```
