# 第6章 検索フォーム：命令的 Apex 呼び出し

第4章では `@wire` で契約一覧を「自動的に」取得した。この章では**検索フォーム**を作り、
ボタンを押したタイミングで Apex を呼ぶ「**命令的（imperative）呼び出し**」を学ぶ。

## 6-1 なぜ @wire ではダメなのか

`@wire` は宣言的で便利だが、**引数がユーザー入力で毎回変わる検索には向かない**。

| | `@wire`（宣言的） | 命令的（imperative） |
|---|---|---|
| 呼ばれるタイミング | ページ表示時・引数変化時に**自動** | 自分で好きな時に呼ぶ（ボタン押下など） |
| キャッシュ | できる（`cacheable=true` 必須） | しない |
| 向いている用途 | 読み取り・固定条件の一覧 | 検索・登録・更新など |
| 戻り値の受け方 | プロパティに自動注入 | `Promise`（`.then/.catch`） |

> 💡 覚え方：**「表示したら勝手に取る」なら @wire、「押したら取る」なら命令的**。

## 6-2 Apex 側：バインド変数で安全に検索する

`ContractController` に検索メソッドを追加した。ポイントは3つ。

```apex
@AuraEnabled
public static List<Contract__c> searchContracts(
    String holderName, String productType, String status,
    Date dateFrom, Date dateTo
) {
    String soql = 'SELECT Id, Name, ... FROM Contract__c';

    List<String> conditions = new List<String>();
    Map<String, Object> binds = new Map<String, Object>();

    if (String.isNotBlank(holderName)) {
        conditions.add('HolderName__c LIKE :holderName');
        binds.put('holderName', '%' + holderName + '%');   // 部分一致
    }
    if (String.isNotBlank(productType)) {
        conditions.add('ProductType__c = :productType');
        binds.put('productType', productType);
    }
    // status / dateFrom / dateTo も同様に足す ...

    if (!conditions.isEmpty()) {
        soql += ' WHERE ' + String.join(conditions, ' AND ');
    }
    soql += ' ORDER BY ContractDate__c DESC';

    return Database.queryWithBinds(soql, binds, AccessLevel.USER_MODE);
}
```

**① `cacheable` を付けない**
検索は引数で結果が変わるので、キャッシュしてはいけない。`@AuraEnabled` だけにする。
→ これにより LWC からは自動的に「命令的呼び出し」になる。

**② 値は必ずバインド変数（`:name`）で渡す**
`'... WHERE HolderName__c = \'' + holderName + '\''` のように**文字列連結で値を埋めるのは厳禁**。
SOQL インジェクション（不正な入力でクエリを乗っ取られる）の原因になる。
`Database.queryWithBinds(soql, binds, ...)` に `binds` マップで渡せば安全。

**③ `AccessLevel.USER_MODE`**
第3章の `WITH USER_MODE` と同じ効果。実行ユーザーの CRUD/FLS を自動適用する。

> ⚠️ 踩坑：入力された条件だけを WHERE に足すのがコツ。全部を無条件に `AND` でつなぐと、
> 空欄の項目まで「空文字と一致」を要求してしまい 0 件になる。

## 6-3 LWC 側：import と命令的呼び出し

### import の書き方（@wire と同じ）

```js
import searchContracts from '@salesforce/apex/ContractController.searchContracts';
```

### 呼び出し本体（ここが @wire と違う）

```js
runSearch() {
    this.isLoading = true;
    searchContracts({
        holderName: this.holderName,
        productType: this.productType,
        status: this.status,
        dateFrom: this.dateFrom || null,
        dateTo: this.dateTo || null
    })
        .then((data) => {          // 成功：結果を受け取る
            this.contracts = data.map((c) => ({
                ...c,
                badgeClass: this.resolveBadgeClass(c.Status__c)
            }));
            this.error = undefined;
        })
        .catch((error) => {        // 失敗：エラーを受け取る
            this.error = error;
            this.contracts = undefined;
        })
        .finally(() => {           // 成否に関わらず最後に実行
            this.isLoading = false;
        });
}
```

- **引数はオブジェクトで渡す**：`searchContracts({ holderName: ... })`。
  キー名は **Apex の引数名と完全一致**させる（`holderName` など）。
- 戻り値は `Promise`。`.then`（成功）/ `.catch`（失敗）/ `.finally`（後処理）で受ける。
- `isLoading` フラグで「検索中...」表示を出せる。

### 初期表示

画面を開いた瞬間に一度検索したいので、`connectedCallback`（ライフサイクル）で呼ぶ。

```js
connectedCallback() {
    this.runSearch();   // 条件空 → 全件表示
}
```

## 6-4 入力フォームのバインド

LWC の入力は**片方向バインド**。「値を表示」と「変更を受け取る」を別々に書く。

```html
<input type="text" value={holderName} onchange={handleHolderNameChange} />
```

```js
handleHolderNameChange(event) {
    this.holderName = event.target.value;   // 手動でプロパティに反映
}
```

> React の `useState` に慣れていると自動反映を期待しがちだが、LWC は
> `value=` で「出す」、`onchange=` で「受ける」を**明示的に両方書く**必要がある。

セレクトの選択肢は getter で組み立てて `for:each` で描画する。

```js
get statusOptions() {
    return [{ label: 'すべて', value: '' }]
        .concat(['有効','手続き中','失効','解約'].map(v => ({ label: v, value: v })));
}
```

## 6-5 動作確認（内部プレビュー）

デプロイして、第5章で作った内部プレビュー用タブで確認する。

```powershell
sf project deploy start --source-dir "force-app/main/default/classes" --source-dir "force-app/main/default/lwc"
sf org open --path "lightning/n/Contract_Inquiry_History"
```

確認する動き：
1. 開いた瞬間、全件（7件）が出る。
2. ステータス「有効」を選んで検索 → 有効な契約だけに絞られる。
3. 契約者名に「田中」→ 部分一致でヒットする。
4. 「クリア」→ 条件が消えて全件に戻る。

## この章で覚えること

1. **「押したら取る」検索は命令的呼び出し**。`cacheable` を付けず `@AuraEnabled` だけにする。
2. LWC からは `searchContracts({ 引数名: 値 })` で呼び、戻り値の `Promise` を `.then/.catch/.finally` で受ける。
3. 動的 SOQL でも**値は必ずバインド変数**。文字列連結で埋めない（インジェクション対策）。
4. 入力フォームは **`value=` で出す・`onchange=` で受ける**の片方向バインドを両方書く。
5. 初期表示は `connectedCallback` で一度呼ぶ。
