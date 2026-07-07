// 面接対策ガイドの構造図（SVG）。教材の mockups.js と同じ仕組みで PNG 化する。
const F = {};

F['arch'] = {
  title: 'MyPage契約照会サイトのアーキテクチャ図',
  win: [780, 520], docW: 620,
  html: `<div style="background:#fff; padding:20px;">
<svg viewBox="0 0 720 460" xmlns="http://www.w3.org/2000/svg" width="740" height="472" font-family="'Segoe UI','Yu Gothic',sans-serif">
<defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#514f4d"/></marker></defs>

<rect x="20" y="20" width="140" height="46" rx="6" fill="#ecebea" stroke="#c9c7c5"/>
<text x="90" y="40" text-anchor="middle" font-size="13" fill="#080707">会員</text>
<text x="90" y="56" text-anchor="middle" font-size="11" fill="#514f4d">ブラウザ</text>

<rect x="20" y="100" width="440" height="90" rx="6" fill="#efe9fb" stroke="#7f77dd"/>
<text x="240" y="122" text-anchor="middle" font-size="13" fill="#3c3489">Experience Cloud サイト（MyPage）</text>
<text x="240" y="140" text-anchor="middle" font-size="11" fill="#534ab7">LWR / Build Your Own</text>
<text x="45" y="160" font-size="10" fill="#534ab7">ホーム</text>
<text x="115" y="160" font-size="10" fill="#534ab7">契約照会▾（一覧/詳細/履歴）</text>
<text x="340" y="160" font-size="10" fill="#534ab7">保全手続き/お知らせ</text>
<text x="45" y="176" font-size="10" fill="#534ab7">お問い合わせ（FAQ統合）</text>

<rect x="40" y="230" width="260" height="50" rx="6" fill="#e1f5ee" stroke="#1d9e75"/>
<text x="170" y="250" text-anchor="middle" font-size="13" fill="#085041">LWC: contractInquiryHistory</text>
<text x="170" y="266" text-anchor="middle" font-size="10" fill="#0f6e56">@wire(一覧) / 命令的呼び出し(検索)</text>

<rect x="360" y="230" width="260" height="50" rx="6" fill="#e1f5ee" stroke="#1d9e75"/>
<text x="490" y="250" text-anchor="middle" font-size="13" fill="#085041">Apex: ContractController</text>
<text x="490" y="266" text-anchor="middle" font-size="10" fill="#0f6e56">getContracts / searchContracts</text>

<rect x="360" y="320" width="260" height="46" rx="6" fill="#faece7" stroke="#d85a30"/>
<text x="490" y="340" text-anchor="middle" font-size="12" fill="#712b13">WITH USER_MODE</text>
<text x="490" y="355" text-anchor="middle" font-size="10" fill="#993c1d">バインド変数（SOQL注入対策）</text>

<rect x="40" y="320" width="260" height="46" rx="6" fill="#faeeda" stroke="#ba7517"/>
<text x="170" y="338" text-anchor="middle" font-size="12" fill="#412402">権限セット</text>
<text x="170" y="353" text-anchor="middle" font-size="10" fill="#854f0b">Contract_Access ／ Knowledge_Access（分離）</text>

<rect x="220" y="400" width="130" height="46" rx="6" fill="#ecebea" stroke="#c9c7c5"/>
<text x="285" y="420" text-anchor="middle" font-size="12" fill="#080707">Contract__c</text>
<text x="285" y="435" text-anchor="middle" font-size="10" fill="#514f4d">契約データ</text>

<rect x="400" y="400" width="180" height="46" rx="6" fill="#ecebea" stroke="#c9c7c5"/>
<text x="490" y="420" text-anchor="middle" font-size="12" fill="#080707">Knowledge（FAQ）</text>
<text x="490" y="435" text-anchor="middle" font-size="10" fill="#514f4d">Article + Data Category</text>

<line x1="90" y1="66" x2="90" y2="100" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>
<line x1="170" y1="190" x2="170" y2="230" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>
<line x1="300" y1="255" x2="360" y2="255" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>
<line x1="490" y1="280" x2="490" y2="320" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>
<line x1="170" y1="280" x2="170" y2="320" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>
<line x1="440" y1="366" x2="330" y2="400" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>
<line x1="490" y1="366" x2="490" y2="400" stroke="#514f4d" stroke-width="1.5" marker-end="url(#arrow)"/>

<text x="20" y="470" font-size="10" fill="#706e6b">紫＝サイト層　　緑＝ロジック層（LWC/Apex）　　橙＝権限層　　グレー＝データ層</text>
</svg>
</div>`
};

module.exports = F;
