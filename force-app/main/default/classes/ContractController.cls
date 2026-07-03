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
}
