/**
 * 契約照会用の Apex コントローラ。
 * LWC から呼び出され、契約データを返す。
 */
public with sharing class ContractController {
    /**
     * 契約一覧を取得する。
     * cacheable=true にすることで LWC の @wire でキャッシュ利用が可能になる。
     * WITH USER_MODE で実行ユーザーの CRUD/FLS を自動的に適用する。
     */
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

    /**
     * 条件を指定して契約を検索する。
     * cacheable を付けない → LWC からは「命令的（imperative）呼び出し」になる。
     * 引数ごとに結果が変わるため、キャッシュ対象にはしない。
     *
     * SOQL は文字列で組み立てるが、値は必ずバインド変数（:name）経由で渡す。
     * こうすると SOQL インジェクションを防げる（文字列連結で値を埋め込まない）。
     * Database.queryWithBinds + AccessLevel.USER_MODE でユーザー権限も自動適用する。
     */
    @AuraEnabled
    public static List<Contract__c> searchContracts(
        String holderName,
        String productType,
        String status,
        Date dateFrom,
        Date dateTo
    ) {
        String soql =
            'SELECT Id, Name, ContractNumber__c, ProductType__c, Status__c, ' +
            'ContractDate__c, RenewalDate__c, MaturityDate__c, ' +
            'MonthlyPremium__c, HolderName__c, AgentName__c, ' +
            'PaymentMethod__c, Remarks__c ' +
            'FROM Contract__c';

        // 入力された条件だけを WHERE 句に足していく
        List<String> conditions = new List<String>();
        Map<String, Object> binds = new Map<String, Object>();

        if (String.isNotBlank(holderName)) {
            // 部分一致（前方・後方どちらでもヒット）
            conditions.add('HolderName__c LIKE :holderName');
            binds.put('holderName', '%' + holderName + '%');
        }
        if (String.isNotBlank(productType)) {
            conditions.add('ProductType__c = :productType');
            binds.put('productType', productType);
        }
        if (String.isNotBlank(status)) {
            conditions.add('Status__c = :status');
            binds.put('status', status);
        }
        if (dateFrom != null) {
            conditions.add('ContractDate__c >= :dateFrom');
            binds.put('dateFrom', dateFrom);
        }
        if (dateTo != null) {
            conditions.add('ContractDate__c <= :dateTo');
            binds.put('dateTo', dateTo);
        }

        if (!conditions.isEmpty()) {
            soql += ' WHERE ' + String.join(conditions, ' AND ');
        }
        soql += ' ORDER BY ContractDate__c DESC';

        return Database.queryWithBinds(soql, binds, AccessLevel.USER_MODE);
    }
}
