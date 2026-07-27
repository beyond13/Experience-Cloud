# 第3章 Apex Controller：SOQL で契約を取得する

LWC（前端）はデータベースに直接触れない。**Apex（後端）**を経由してデータを取る。この章でその橋渡しを作る。

## 3-1 なぜ Apex が要るのか

```
LWC（画面）  ──呼び出し──▶  Apex（サーバー側）  ──SOQL──▶  データベース
           ◀──データ返却──                  ◀──レコード──
```

- LWC から DB を直接叩くことはできない（セキュリティ上の設計）。
- Apex メソッドに `@AuraEnabled` を付けると、LWC から呼べるようになる。

## 3-2 SOQL とは

**SOQL**（Salesforce Object Query Language）は Salesforce 版の SQL。

```sql
SELECT Id, Name, Status__c FROM Contract__c WHERE Status__c = '有効'
```

SQL との主な違い：
- `SELECT *` は無い。**必要な項目を明示**する。
- テーブル名＝オブジェクト API 名（`Contract__c`）。

## 3-3 今回のコントローラ

`force-app/main/default/classes/ContractController.cls`：

```apex
public with sharing class ContractController {

    @AuraEnabled(cacheable=true)
    public static List<Contract__c> getContracts() {
        return [
            SELECT Id, Name, ContractNumber__c, ProductType__c, Status__c,
                   ContractDate__c, RenewalDate__c, MaturityDate__c,
                   MonthlyPremium__c, HolderName__c, AgentName__c,
                   PaymentMethod__c, Remarks__c
            FROM Contract__c
            WITH USER_MODE
            ORDER BY ContractDate__c DESC
        ];
    }
}
```

キーワードの意味：

| 要素 | 意味 |
|------|------|
| `public with sharing` | クラス公開。`with sharing` で実行ユーザーの共有ルールを尊重 |
| `@AuraEnabled(cacheable=true)` | LWC から呼び出し可能に。`cacheable=true` で `@wire` がキャッシュを使える（読み取り専用メソッド向け） |
| `static` | インスタンス不要で呼べる |
| `List<Contract__c>` | 契約レコードの配列を返す |
| `WITH USER_MODE` | 実行ユーザーの CRUD/FLS を自動適用（安全。第2章の権限セットが効く） |
| `ORDER BY … DESC` | 契約日の新しい順に並べる |

> 💡 `cacheable=true` を付けたメソッドは**データを変更してはいけない**（読み取り専用）。更新系は別メソッドにする。

## 3-4 メタファイル

Apex クラスには対になる `.cls-meta.xml` が必要：

```xml
<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">
    <apiVersion>67.0</apiVersion>
    <status>Active</status>
</ApexClass>
```

## 3-5 デプロイ

```powershell
sf project deploy start --source-dir "force-app/main/default/classes"
```

## この章で覚えること

1. LWC は DB を直接触れない。**Apex + SOQL** を経由する。
2. LWC から呼ぶメソッドには **`@AuraEnabled`** を付ける。読み取り専用なら **`cacheable=true`**。
3. SOQL は `SELECT 項目 FROM オブジェクト`。`*` は無い。
4. **`WITH USER_MODE`** でユーザー権限を自動適用（安全なクエリ）。
