# docgen — 教材 / 面接対策ガイドの Word・HTML 生成スクリプト

`docs/教材/*.md` と `docs/面接対策_MyPage_ExperienceCloud.md` を Word（.docx）と HTML に
変換するためのスクリプト群。Markdown を正とし、Word/HTML は**都度再生成する成果物**。
Markdown を直接編集した後は、このスクリプトを再実行して同期すること。

## 依存

```powershell
npm install -g docx
```
Chrome（`C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`）が必要
（モックアップ画像を PNG にレンダリングするため、ヘッドレスモードで起動）。

## 使い方

```powershell
# 教材（docs/教材/*.md、00〜09章）
node tools/docgen/render_mockups.js     # 第8章の管理画面モックアップを PNG 化（mockups.js を編集した時だけ）
node tools/docgen/build_html.js         # docs/教材/MyPage教材.html を生成
node tools/docgen/build_docx.js         # docs/教材/MyPage教材.docx を生成

# 面接対策ガイド（docs/面接対策_MyPage_ExperienceCloud.md）
node tools/docgen/render_interview.js       # 構造図を PNG 化（interview_mockups.js を編集した時だけ）
node tools/docgen/build_interview_html.js   # .html を生成
node tools/docgen/build_interview_docx.js   # .docx を生成
```

生成後は Word 側だけ検証をかけるとよい（docx skill の validate.py、`PYTHONUTF8=1` を付けて実行）。

## ファイルの役割

| ファイル | 役割 |
|---|---|
| `docs/教材/assets/mockups.js` | 教材第8章の管理画面モックアップ（HTML断片）の定義。ここを編集する |
| `docs/教材/assets/mockups/*.png` | 上記を Chrome ヘッドレスでレンダリングした画像（Word用） |
| `docs/assets/interview_mockups.js` | 面接対策ガイドの構造図（SVG）の定義 |
| `docs/assets/interview_mockups/*.png` | 上記のレンダリング画像（Word用） |
| `build_html.js` / `build_interview_html.js` | Markdown → HTML（画像はインライン埋め込み） |
| `build_docx.js` / `build_interview_docx.js` | Markdown → Word（画像は PNG を挿入） |

## 章立てを追加・変更した時

- 教材：`build_html.js` / `build_docx.js` 冒頭の `files` 配列と `chapterTitles` / `chapterNumbers` を更新。
- モックアップを追加：対応する `mockups.js` に `F['id'] = {...}` を追加 → `render_*.js` を再実行 →
  `.md` 側に `<!--MOCKUP:id-->` を挿入 → `build_*` を再実行。
