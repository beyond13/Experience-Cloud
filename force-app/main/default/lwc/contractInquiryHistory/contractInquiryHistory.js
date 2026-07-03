import { LightningElement, wire } from 'lwc';
import getContracts from '@salesforce/apex/ContractController.getContracts';

/**
 * 契約照会履歴コンポーネント。
 * Apex から契約一覧を取得し、サマリーとカード一覧で表示する。
 */
export default class ContractInquiryHistory extends LightningElement {
    contracts;   // 表示用に加工した契約リスト
    error;       // エラー情報

    // @wire で Apex を呼び出す。cacheable=true なので自動でキャッシュされる。
    @wire(getContracts)
    wiredContracts({ data, error }) {
        if (data) {
            // ステータスに応じたバッジ用クラスを付与する
            this.contracts = data.map((c) => ({
                ...c,
                badgeClass: this.resolveBadgeClass(c.Status__c)
            }));
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.contracts = undefined;
        }
    }

    // ステータス文字列から CSS クラスを決定する
    resolveBadgeClass(status) {
        switch (status) {
            case '有効':
                return 'badge badge-success';
            case '手続き中':
                return 'badge badge-warning';
            default:
                // 失効・解約 など
                return 'badge badge-muted';
        }
    }

    // 契約総件数
    get totalCount() {
        return this.contracts ? this.contracts.length : 0;
    }

    // 有効な契約の件数
    get activeCount() {
        return this.contracts
            ? this.contracts.filter((c) => c.Status__c === '有効').length
            : 0;
    }

    // 手続き中の件数
    get pendingCount() {
        return this.contracts
            ? this.contracts.filter((c) => c.Status__c === '手続き中').length
            : 0;
    }

    // データが空かどうか
    get hasNoData() {
        return this.contracts && this.contracts.length === 0;
    }
}
