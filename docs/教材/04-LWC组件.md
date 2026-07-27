# 第4章 LWC 组件：契約照会履歴の画面を作る

いよいよ画面本体。LWC（Lightning Web Component）で、Apex から取った契約を一覧表示する。

## 4-1 LWC の3点セット

1つのコンポーネントは、同名フォルダの中の複数ファイルで構成される：

```
force-app/main/default/lwc/contractInquiryHistory/
├── contractInquiryHistory.js          ← ロジック・データ
├── contractInquiryHistory.html        ← 見た目（テンプレート）
├── contractInquiryHistory.css         ← スタイル
└── contractInquiryHistory.js-meta.xml ← 配置設定
```

> ⚠️ フォルダ名・ファイル名は **camelCase**（先頭小文字）。Salesforce の制約。

## 4-2 JS：Apex を呼んでデータを持つ

```js
import { LightningElement, wire } from 'lwc';
import getContracts from '@salesforce/apex/ContractController.getContracts';

export default class ContractInquiryHistory extends LightningElement {
    contracts;

    @wire(getContracts)
    wiredContracts({ data, error }) {
        if (data) {
            this.contracts = data.map((c) => ({
                ...c,
                badgeClass: this.resolveBadgeClass(c.Status__c)
            }));
        } else if (error) {
            this.error = error;
        }
    }
    // …（バッジ用クラス判定、件数集計の getter など）
}
```

ポイント：

| 要素 | 意味 |
|------|------|
| `import getContracts from '@salesforce/apex/…'` | 第3章の Apex メソッドを読み込む |
| `@wire(getContracts)` | コンポーネント表示時に自動でメソッドを呼び、結果を受け取る（宣言的データ取得） |
| `{ data, error }` | 成功時は `data`、失敗時は `error` に入る |
| `data.map(...)` | 各レコードにステータス色クラスを付け足して加工 |
| `get activeCount()` | getter。テンプレートから `{activeCount}` で呼べる算出値 |

> 💡 `@wire` は「データを取ってきて」と宣言するだけ。呼ぶタイミングは Salesforce が管理する。ボタン押下など任意のタイミングで呼びたい場合は**命令的呼び出し**を使う（検索機能の章で扱う）。

## 4-3 HTML：テンプレートで描画

```html
<template>
    <div class="summary">
        <div class="summary-card">
            <div class="summary-label">契約件数</div>
            <div class="summary-value">{totalCount}</div>
        </div>
        <!-- … -->
    </div>

    <template if:true={contracts}>
        <template for:each={contracts} for:item="c">
            <div key={c.Id} class="card">
                <div class="card-name">{c.Name}</div>
                <span class={c.badgeClass}>{c.Status__c}</span>
            </div>
        </template>
    </template>
</template>
```

テンプレート構文：

| 構文 | 意味 |
|------|------|
| `{totalCount}` | JS の getter / プロパティを埋め込む |
| `if:true={contracts}` | 条件表示（データがある時だけ描画） |
| `for:each={contracts}` + `for:item="c"` | 繰り返し描画 |
| `key={c.Id}` | 繰り返しには**一意な key が必須** |
| `class={c.badgeClass}` | 属性値も JS から動的に指定できる |

## 4-4 meta.xml：どこに置けるか宣言する

**これが超重要。** `isExposed` と `targets` を書かないと、コンポーネントがどこにも出せない。

```xml
<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>67.0</apiVersion>
    <isExposed>true</isExposed>
    <targets>
        <target>lightning__AppPage</target>       <!-- 内部の Lightning ページ -->
        <target>lightning__HomePage</target>
        <target>lightning__RecordPage</target>
        <target>lightningCommunity__Page</target>  <!-- Experience Cloud -->
        <target>lightningCommunity__Default</target>
    </targets>
</LightningComponentBundle>
```

- `isExposed=true`：ページビルダーに出す。
- `lightningCommunity__Page`：**これが無いと Experience Cloud に置けない**（第6章で使う）。

## 4-5 デプロイして画面を出す

```powershell
sf project deploy start --source-dir "force-app/main/default/lwc"
```

内部で素早くプレビューするため、**FlexiPage（Lightning アプリケーションページ）**にこの LWC を載せ、**CustomTab**で開けるようにした（第5章）。App Launcher から「契約照会履歴」で開ける。

## この章で覚えること

1. LWC は **js / html / css / js-meta.xml** の3〜4点セット。名前は camelCase。
2. **`@wire`** で Apex を宣言的に呼ぶ。`{ data, error }` で受ける。
3. テンプレートは **`if:true` / `for:each` / `key`** が基本。
4. **`meta.xml` の `isExposed` と `targets`** が無いと、どこにも配置できない。Experience Cloud 用は `lightningCommunity__Page`。
