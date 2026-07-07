// 教材第8章の管理画面モックアップ（HTML 断片）。
// 出典：ユーザー提供のスクリーンショット（Builder / メニューエディター / ナビ設定）を基準に再現。
// 未確認のラベルは含めない方針。8-2/8-3 は SLDS 標準配色 + 査証済みラベルによる「イメージ図」。
// win = ヘッドレス Chrome スクショ用のウィンドウサイズ、docW = Word 表示幅(px)。

const F = {};

F['8-2'] = {
  title: 'デジタルエクスペリエンスを有効化（8-2）',
  win: [760, 360], docW: 560,
  html: `<div style="background:#f3f2f2; padding:16px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:660px; margin:0 auto; background:#fff; border:1px solid #dddbda; border-radius:6px; overflow:hidden;">
    <div style="display:flex; align-items:center; gap:8px; background:#f3f2f2; border-bottom:1px solid #dddbda; padding:10px 16px; font-size:12px; color:#514f4d;">
      <span style="color:#706e6b;">設定</span><span style="color:#b0adab;">›</span>
      <span style="color:#080707;">デジタルエクスペリエンス</span><span style="color:#b0adab;">›</span>
      <span style="color:#080707;">設定</span>
    </div>
    <div style="padding:22px 24px;">
      <div style="font-size:20px; color:#080707; margin-bottom:4px;">デジタルエクスペリエンス</div>
      <div style="font-size:13px; color:#706e6b; margin-bottom:20px; padding-bottom:16px; border-bottom:1px solid #ecebea;">設定</div>
      <label style="display:flex; align-items:flex-start; gap:10px; margin-bottom:20px;">
        <span style="width:16px; height:16px; border:1px solid #0176d3; background:#0176d3; border-radius:2px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:11px; flex-shrink:0; margin-top:1px;">✓</span>
        <span style="font-size:14px; color:#080707;">デジタルエクスペリエンスを有効化</span>
      </label>
      <div style="background:#f3f9ff; border:1px solid #cfe3fb; border-radius:4px; padding:12px 14px; margin-bottom:20px;">
        <div style="font-size:12px; color:#514f4d; margin-bottom:6px;">デジタルエクスペリエンスドメイン</div>
        <div style="font-size:14px; color:#080707; font-family:monospace;">mindful-bear-hr9rec-dev-ed.<b style="color:#0176d3;">my.site.com</b></div>
        <div style="font-size:11px; color:#c23934; margin-top:8px;">⚠ 一度有効化すると無効化できません。ドメインは後から変更不可。</div>
      </div>
      <div style="display:flex; justify-content:flex-end; gap:10px; padding-top:16px; border-top:1px solid #ecebea;">
        <span style="font-size:13px; color:#0176d3; border:1px solid #dddbda; background:#fff; border-radius:4px; padding:7px 18px;">キャンセル</span>
        <span style="font-size:13px; color:#fff; background:#0176d3; border-radius:4px; padding:7px 18px;">保存</span>
      </div>
    </div>
  </div>
</div>`
};

F['8-3'] = {
  title: '新規サイト作成・テンプレート選択（8-3）',
  win: [760, 430], docW: 580,
  html: `<div style="background:#f3f2f2; padding:16px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:680px; margin:0 auto; background:#fff; border:1px solid #dddbda; border-radius:6px; overflow:hidden;">
    <div style="background:#032d60; color:#fff; padding:14px 20px; display:flex; align-items:center; justify-content:space-between;">
      <span style="font-size:16px;">新しいエクスペリエンスを作成</span><span style="font-size:16px; opacity:.8;">✕</span>
    </div>
    <div style="display:flex;">
      <div style="width:150px; border-right:1px solid #ecebea; padding:16px 12px; font-size:12px; color:#514f4d;">
        <div style="color:#080707; font-weight:600; margin-bottom:10px;">カテゴリ</div>
        <div style="padding:6px 8px; background:#eef4ff; color:#0176d3; border-radius:4px; margin-bottom:4px;">すべて</div>
        <div style="padding:6px 8px;">IT</div>
        <div style="padding:6px 8px;">マーケティング</div>
        <div style="padding:6px 8px;">サービス</div>
      </div>
      <div style="flex:1; padding:16px; display:grid; grid-template-columns:1fr 1fr; gap:14px;">
        <div style="border:2px solid #0176d3; border-radius:6px; overflow:hidden;">
          <div style="height:96px; background:linear-gradient(135deg,#e8f0fe,#d3e3fc); display:flex; align-items:center; justify-content:center; color:#0176d3; font-size:26px;">▧</div>
          <div style="padding:10px 12px;"><div style="font-size:13px; color:#080707; font-weight:600;">Build Your Own (LWR)</div><div style="font-size:11px; color:#706e6b; margin-top:3px;">白紙から構築・高速・LWC ベース</div></div>
        </div>
        <div style="border:1px solid #dddbda; border-radius:6px; overflow:hidden;">
          <div style="height:96px; background:#f3f2f2; display:flex; align-items:center; justify-content:center; color:#b0adab; font-size:26px;">▧</div>
          <div style="padding:10px 12px;"><div style="font-size:13px; color:#080707;">マイクロサイト (LWR)</div><div style="font-size:11px; color:#706e6b; margin-top:3px;">小規模な単一ページ向け</div></div>
        </div>
        <div style="border:1px solid #dddbda; border-radius:6px; overflow:hidden;">
          <div style="height:96px; background:#f3f2f2; display:flex; align-items:center; justify-content:center; color:#b0adab; font-size:26px;">▧</div>
          <div style="padding:10px 12px;"><div style="font-size:13px; color:#080707;">カスタマーサービス</div><div style="font-size:11px; color:#706e6b; margin-top:3px;">Aura・重量級（今回は使わない）</div></div>
        </div>
        <div style="border:1px solid #dddbda; border-radius:6px; overflow:hidden;">
          <div style="height:96px; background:#f3f2f2; display:flex; align-items:center; justify-content:center; color:#b0adab; font-size:26px;">▧</div>
          <div style="padding:10px 12px;"><div style="font-size:13px; color:#080707;">パートナーセントラル</div><div style="font-size:11px; color:#706e6b; margin-top:3px;">Aura・パートナー向け</div></div>
        </div>
      </div>
    </div>
    <div style="padding:14px 20px; background:#f3f2f2; border-top:1px solid #dddbda; display:flex; align-items:center; justify-content:space-between;">
      <span style="font-size:12px; color:#706e6b;">選択中：<b style="color:#080707;">Build Your Own (LWR)</b></span>
      <span style="font-size:13px; color:#fff; background:#0176d3; border-radius:4px; padding:8px 20px;">使用を開始する</span>
    </div>
  </div>
</div>`
};

F['8-4'] = {
  title: 'ページパネルで空白ページを作成（8-4）',
  win: [740, 430], docW: 540,
  html: `<div style="background:#f3f2f2; padding:16px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:420px; margin:0 auto; background:#fff; border:1px solid #c9c7c5; border-radius:6px; overflow:hidden; display:flex;">
    <div style="width:44px; background:#04326b; display:flex; flex-direction:column; align-items:center; padding-top:12px; gap:16px; color:#cfe0f5;">
      <span style="opacity:.7;">⚡</span><span style="opacity:.7;">✏️</span>
      <span style="background:#0b60c4; padding:7px; border-radius:5px;">☰</span><span style="opacity:.7;">⚙️</span>
    </div>
    <div style="flex:1; padding:14px 16px;">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
        <span style="font-size:14px; color:#080707;">ページ</span>
        <span style="font-size:12px; color:#0176d3; border:1px solid #0176d3; border-radius:4px; padding:4px 8px;">＋ 新規ページ</span>
      </div>
      <div style="height:28px; border:1px solid #dddbda; border-radius:4px; display:flex; align-items:center; padding:0 8px; color:#b0adab; font-size:12px; margin-bottom:12px;">🔍 ページを検索</div>
      <div style="display:flex; flex-direction:column; gap:4px; font-size:13px; color:#514f4d;">
        <div style="padding:7px 10px; background:#f4f6fe; border-radius:4px; color:#080707;">🏠 ホーム</div>
        <div style="padding:7px 10px;">契約一覧</div>
        <div style="padding:7px 10px;">契約詳細</div>
        <div style="padding:7px 10px;">契約照会履歴</div>
        <div style="padding:7px 10px;">保全手続き</div>
        <div style="padding:7px 10px;">お知らせ</div>
        <div style="padding:7px 10px;">お問い合わせ</div>
      </div>
    </div>
  </div>
</div>`
};

F['8-5'] = {
  title: 'メニューエディター 完成状態（8-5）',
  win: [720, 680], docW: 600,
  html: `<div style="background:#f3f2f2; padding:16px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:640px; margin:0 auto; background:#fff; border-radius:8px; box-shadow:0 2px 12px rgba(0,0,0,.15); overflow:hidden;">
    <div style="padding:18px 24px; border-bottom:1px solid #e5e5e5; text-align:center; position:relative;">
      <span style="font-size:19px; color:#080707;">メニューエディター</span>
      <span style="position:absolute; right:20px; top:16px; color:#706e6b; font-size:18px;">✕</span>
    </div>
    <div style="padding:20px 24px;">
      <div style="font-size:12px; color:#3e3e3c; margin-bottom:4px;"><span style="color:#c23934;">*</span> メニュー名</div>
      <div style="height:36px; border:1px solid #dddbda; border-radius:4px; background:#ecebea; display:flex; align-items:center; padding:0 12px; color:#514f4d; font-size:14px; margin-bottom:20px;">Default Navigation</div>
      <div style="display:flex; gap:20px;">
        <div style="flex:1;">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:10px;">
            <span style="font-size:13px; color:#3e3e3c;">メニュー構造</span>
            <span style="font-size:12px; color:#0176d3; border:1px solid #0176d3; border-radius:4px; padding:4px 8px; white-space:nowrap;">＋ メニュー項目を追加</span>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; font-size:13px;">
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px; color:#514f4d;"><span style="color:#c9c7c5;">☰</span><span>ホーム</span><span style="margin-left:auto; color:#b0adab;">🏠</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #1b96ff; border-radius:4px; padding:8px 10px; background:#eef4ff; color:#080707;"><span style="color:#c9c7c5;">☰</span><span>契約照会</span><span style="margin-left:auto; font-size:11px; color:#0176d3;">表示ラベル</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px 8px 28px; color:#514f4d; margin-left:20px; background:#fafafa;"><span style="color:#c9c7c5;">☰</span><span>契約一覧</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px 8px 28px; color:#514f4d; margin-left:20px; background:#fafafa;"><span style="color:#c9c7c5;">☰</span><span>契約詳細</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px 8px 28px; color:#514f4d; margin-left:20px; background:#fafafa;"><span style="color:#c9c7c5;">☰</span><span>契約照会履歴 ★</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px; color:#514f4d;"><span style="color:#c9c7c5;">☰</span><span>保全手続き</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px; color:#514f4d;"><span style="color:#c9c7c5;">☰</span><span>お知らせ</span></div>
            <div style="display:flex; align-items:center; gap:8px; border:1px solid #dddbda; border-radius:4px; padding:8px 10px; color:#514f4d;"><span style="color:#c9c7c5;">☰</span><span>お問い合わせ</span></div>
          </div>
        </div>
        <div style="flex:1;">
          <div style="font-size:13px; color:#3e3e3c; margin-bottom:10px;">メニュー項目</div>
          <div style="font-size:12px; color:#3e3e3c; margin-bottom:4px;"><span style="color:#c23934;">*</span> 名前</div>
          <div style="height:34px; border:1px solid #dddbda; border-radius:4px; display:flex; align-items:center; padding:0 10px; color:#080707; font-size:13px; margin-bottom:14px;">契約照会</div>
          <div style="font-size:12px; color:#3e3e3c; margin-bottom:4px;"><span style="color:#c23934;">*</span> 種別</div>
          <div style="height:34px; border:1px solid #dddbda; border-radius:4px; display:flex; align-items:center; justify-content:space-between; padding:0 10px; color:#080707; font-size:13px; margin-bottom:14px;"><span>メニューの表示ラベル</span><span style="color:#706e6b;">▾</span></div>
          <div style="display:flex; align-items:center; gap:6px; font-size:13px; color:#514f4d;"><span style="width:14px; height:14px; border:1px solid #b0adab; border-radius:2px; display:inline-block;"></span>一般公開</div>
        </div>
      </div>
    </div>
    <div style="padding:14px 24px; background:#f3f2f2; border-top:1px solid #e5e5e5; display:flex; justify-content:flex-end; gap:10px;">
      <span style="font-size:13px; color:#0176d3; border:1px solid #dddbda; background:#fff; border-radius:4px; padding:7px 16px;">キャンセル</span>
      <span style="font-size:13px; color:#fff; background:#0176d3; border-radius:4px; padding:7px 16px;">メニューを保存</span>
    </div>
  </div>
</div>`
};

F['8-6'] = {
  title: 'コンポーネントをページにドラッグ（8-6）',
  win: [760, 450], docW: 600,
  html: `<div style="background:#f3f2f2; padding:14px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:700px; margin:0 auto; background:#fff; border:1px solid #c9c7c5; border-radius:6px; overflow:hidden;">
    <div style="background:#032d60; color:#fff; padding:8px 14px; display:flex; align-items:center; justify-content:space-between; font-size:12px;">
      <div style="display:flex; align-items:center; gap:12px;"><span>☰</span><span style="opacity:.85;">契約照会履歴 ▾</span><span style="opacity:.6;">↻</span></div>
      <div style="display:flex; align-items:center; gap:14px;"><span style="opacity:.7;">🖥</span><span style="opacity:.7;">?</span><span style="border:1px solid #5c86c4; border-radius:4px; padding:3px 12px;">プレビュー</span><span style="background:#0176d3; border-radius:4px; padding:3px 12px;">公開</span></div>
    </div>
    <div style="display:flex; height:340px;">
      <div style="width:44px; background:#04326b; display:flex; flex-direction:column; align-items:center; padding-top:12px; gap:16px; color:#cfe0f5;">
        <span style="background:#0b60c4; padding:7px; border-radius:5px;">⚡</span><span style="opacity:.7;">✏️</span><span style="opacity:.7;">☰</span><span style="opacity:.7;">⚙️</span>
      </div>
      <div style="width:210px; border-right:1px solid #dddbda; padding:12px;">
        <div style="height:30px; border:1px solid #dddbda; border-radius:4px; display:flex; align-items:center; padding:0 8px; color:#b0adab; font-size:12px; margin-bottom:12px;">🔍 コンポーネントを検索</div>
        <div style="font-size:11px; color:#706e6b; margin-bottom:6px;">カスタムコンポーネント</div>
        <div style="border:1px solid #0176d3; background:#eef4ff; border-radius:5px; padding:9px 10px; margin-bottom:8px; box-shadow:0 2px 6px rgba(1,118,211,.25);"><div style="font-size:12px; color:#080707;">▦ contractInquiryHistory</div></div>
        <div style="border:1px solid #ecebea; border-radius:5px; padding:9px 10px; color:#706e6b;"><div style="font-size:12px;">▦ その他のLWC…</div></div>
        <div style="font-size:22px; color:#0176d3; text-align:center; margin-top:14px;">⤵ ドラッグ</div>
      </div>
      <div style="flex:1; background:#f9f9f9; padding:16px;">
        <div style="border:1px dashed #c9c7c5; text-align:center; font-size:11px; color:#969492; padding:5px; margin-bottom:8px;">列 1</div>
        <div style="border:2px dashed #0176d3; background:#eef7ff; border-radius:6px; height:220px; display:flex; flex-direction:column; align-items:center; justify-content:center; color:#0176d3;">
          <div style="font-size:30px; margin-bottom:8px;">＋</div><div style="font-size:13px;">ここにドロップ</div><div style="font-size:11px; color:#706e6b; margin-top:4px;">contractInquiryHistory を配置</div>
        </div>
      </div>
    </div>
  </div>
</div>`
};

F['8-7'] = {
  title: 'メンバー画面：権限セットを選択（8-7・実画面ベース）',
  win: [780, 470], docW: 600,
  html: `<div style="background:#f3f2f2; padding:16px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:680px; margin:0 auto; background:#fff; border:1px solid #dddbda; border-radius:6px; overflow:hidden;">
    <div style="padding:14px 20px 0;">
      <div style="font-size:11px; color:#706e6b;">管理</div>
      <div style="font-size:20px; color:#080707; margin:2px 0 12px;">MyPage</div>
      <div style="display:flex; gap:18px; font-size:13px; color:#514f4d; border-bottom:1px solid #ecebea; padding-bottom:10px;">
        <span>設定</span><span>詳細</span><span style="color:#0176d3; font-weight:600; border-bottom:2px solid #0176d3; padding-bottom:8px;">メンバー</span><span>寄稿者</span>
      </div>
    </div>
    <div style="padding:18px 24px;">
      <div style="font-size:17px; color:#080707; margin-bottom:4px;">メンバー</div>
      <div style="font-size:12px; color:#706e6b; margin-bottom:14px;">選択されたプロファイルまたは権限セットを持つすべてのユーザーはメンバーです。</div>

      <div style="font-size:12px; color:#3e3e3c; font-weight:600; margin-bottom:6px;">プロファイルの選択</div>
      <div style="display:flex; gap:14px; align-items:stretch; margin-bottom:8px;">
        <div style="flex:1;">
          <div style="font-size:11px; color:#706e6b; margin-bottom:4px;">選択可能なプロファイル</div>
          <div style="border:1px solid #dddbda; border-radius:4px; height:54px; font-size:12px; color:#b0adab; padding:6px 10px;">--なし--</div>
        </div>
        <div style="width:64px;"></div>
        <div style="flex:1;">
          <div style="font-size:11px; color:#706e6b; margin-bottom:4px;">選択済みプロファイル</div>
          <div style="border:1px solid #dddbda; border-radius:4px; height:54px; font-size:12px; color:#080707; padding:6px 10px;">システム管理者</div>
        </div>
      </div>

      <div style="font-size:12px; color:#3e3e3c; font-weight:600; margin:14px 0 6px;">権限セットを選択</div>
      <div style="display:flex; gap:14px; align-items:stretch;">
        <div style="flex:1;">
          <div style="font-size:11px; color:#706e6b; margin-bottom:4px;">利用可能な権限セット</div>
          <div style="border:1px solid #dddbda; border-radius:4px; height:70px; font-size:12px; color:#514f4d;">
            <div style="padding:6px 10px; border-bottom:1px solid #f0f0f0;">SCRT2 Integration User</div>
            <div style="padding:6px 10px; background:#eef4ff; color:#080707; font-weight:600;">契約照会アクセス</div>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; justify-content:center; gap:8px; width:64px;">
          <span style="font-size:12px; color:#fff; background:#0176d3; border-radius:4px; padding:5px 4px; text-align:center;">追加 ▶</span>
          <span style="font-size:12px; color:#706e6b; border:1px solid #dddbda; border-radius:4px; padding:5px 4px; text-align:center;">◀ 削除</span>
        </div>
        <div style="flex:1;">
          <div style="font-size:11px; color:#706e6b; margin-bottom:4px;">選択済みの権限セット</div>
          <div style="border:1px solid #dddbda; border-radius:4px; height:70px; font-size:12px; color:#b0adab; padding:6px 10px;">--なし--</div>
        </div>
      </div>

      <div style="display:flex; justify-content:flex-start; gap:10px; margin-top:18px; padding-top:14px; border-top:1px solid #ecebea;">
        <span style="font-size:13px; color:#0176d3; border:1px solid #dddbda; background:#fff; border-radius:4px; padding:7px 18px;">保存</span>
        <span style="font-size:13px; color:#706e6b; border:1px solid #dddbda; background:#fff; border-radius:4px; padding:7px 18px;">キャンセル</span>
      </div>
    </div>
  </div>
</div>`
};

F['8-8'] = {
  title: 'サイトを公開（8-8）',
  win: [640, 320], docW: 460,
  html: `<div style="background:#f3f2f2; padding:20px; font-family:'Segoe UI','Yu Gothic',sans-serif;">
  <div style="max-width:420px; margin:0 auto; background:#fff; border-radius:8px; box-shadow:0 2px 12px rgba(0,0,0,.15); overflow:hidden;">
    <div style="padding:18px 24px; border-bottom:1px solid #e5e5e5; text-align:center; font-size:17px; color:#080707;">サイトを公開しますか？</div>
    <div style="padding:20px 24px; font-size:13px; color:#514f4d; line-height:1.8;">
      公開すると、メンバーがこのサイトにアクセスできるようになります。<br>
      <span style="color:#706e6b;">URL：</span><span style="font-family:monospace; color:#0176d3;">…my.site.com/MyPage</span>
    </div>
    <div style="padding:14px 24px; background:#f3f2f2; border-top:1px solid #e5e5e5; display:flex; justify-content:flex-end; gap:10px;">
      <span style="font-size:13px; color:#0176d3; border:1px solid #dddbda; background:#fff; border-radius:4px; padding:7px 18px;">キャンセル</span>
      <span style="font-size:13px; color:#fff; background:#0176d3; border-radius:4px; padding:7px 18px;">公開</span>
    </div>
  </div>
</div>`
};

module.exports = F;
