import { LightningElement } from 'lwc';
import searchContracts from '@salesforce/apex/ContractController.searchContracts';

// 商品種別・ステータスの選択肢（本来はピックリストから取るのが理想。ここでは学習用に定数で持つ）
const PRODUCT_TYPES = ['医療保険', '生命保険', '自動車保険', '火災保険', '個人年金保険'];
const STATUSES = ['有効', '手続き中', '失効', '解約'];

/**
 * 契約照会履歴コンポーネント。
 * 検索フォームの条件で Apex を「命令的（imperative）」に呼び出し、
 * サマリーとカード一覧で結果を表示する。
 *
 * ＜@wire との違い＞
 * - @wire：宣言的。ページ表示時に自動で呼ばれる。読み取り専用・cacheable 向き。
 * - 命令的：好きなタイミング（ボタン押下など）で呼ぶ。引数で結果が変わる検索向き。
 */
export default class ContractInquiryHistory extends LightningElement {
    contracts;          // 表示用に加工した契約リスト
    error;              // エラー情報
    isLoading = false;  // 検索中フラグ

    // 検索条件（フォームの入力値を保持する）
    holderName = '';
    productType = '';
    status = '';
    dateFrom = '';
    dateTo = '';

    // 画面表示時に一度だけ呼ばれる。初期表示として全件検索する。
    connectedCallback() {
        this.runSearch();
    }

    // ---- 選択肢（select 用） ----
    get productTypeOptions() {
        return [{ label: 'すべて', value: '' }].concat(
            PRODUCT_TYPES.map((v) => ({ label: v, value: v }))
        );
    }

    get statusOptions() {
        return [{ label: 'すべて', value: '' }].concat(
            STATUSES.map((v) => ({ label: v, value: v }))
        );
    }

    // ---- 入力ハンドラ ----
    handleHolderNameChange(event) {
        this.holderName = event.target.value;
    }
    handleProductTypeChange(event) {
        this.productType = event.target.value;
    }
    handleStatusChange(event) {
        this.status = event.target.value;
    }
    handleDateFromChange(event) {
        this.dateFrom = event.target.value;
    }
    handleDateToChange(event) {
        this.dateTo = event.target.value;
    }

    // 「検索」ボタン
    handleSearch() {
        this.runSearch();
    }

    // 「クリア」ボタン：条件を初期化して再検索
    handleClear() {
        this.holderName = '';
        this.productType = '';
        this.status = '';
        this.dateFrom = '';
        this.dateTo = '';
        this.runSearch();
    }

    // Apex を命令的に呼び出す本体
    runSearch() {
        this.isLoading = true;
        searchContracts({
            holderName: this.holderName,
            productType: this.productType,
            status: this.status,
            dateFrom: this.dateFrom || null,
            dateTo: this.dateTo || null
        })
            .then((data) => {
                // ステータスに応じたバッジ用クラスを付与する
                this.contracts = data.map((c) => ({
                    ...c,
                    badgeClass: this.resolveBadgeClass(c.Status__c)
                }));
                this.error = undefined;
            })
            .catch((error) => {
                this.error = error;
                this.contracts = undefined;
            })
            .finally(() => {
                this.isLoading = false;
            });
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

    // データが空かどうか（検索は成功したが 0 件）
    get hasNoData() {
        return !this.isLoading && this.contracts && this.contracts.length === 0;
    }
}