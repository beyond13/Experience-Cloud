const fs = require('fs');
const path = require('path');

const ROOT = 'G:\\FightWithLWC\\Experience Cloud\\docs\\教材';
const MOCKUPS = require('G:/FightWithLWC/Experience Cloud/docs/教材/assets/mockups.js');
const files = [
  '00-概念扫盲.md',
  '01-环境准备.md',
  '02-数据建模.md',
  '03-Apex-Controller.md',
  '04-LWC组件.md',
  '05-部署与内部预览.md',
  '06-检索表单与命令式Apex.md',
  '08-Experience-Cloud建站与发布.md',
  '09-FAQ知识库与お问い合わせ页面.md'
];

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function inline(s) {
  let out = esc(s);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  return out;
}

function mdToHtml(md) {
  const lines = md.split('\n');
  let html = '';
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const mk = line.match(/^<!--MOCKUP:(.+?)-->$/);
    if (mk && MOCKUPS[mk[1]]) {
      html += `<figure class="mockup">${MOCKUPS[mk[1]].html}<figcaption>${esc(MOCKUPS[mk[1]].title)}</figcaption></figure>\n`;
      i++; continue;
    }
    if (line.startsWith('```')) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) { code.push(lines[i]); i++; }
      i++;
      html += `<pre><code>${esc(code.join('\n'))}</code></pre>\n`;
      continue;
    }
    if (/^\|.*\|\s*$/.test(line) && lines[i+1] && /^\|[\s:|-]+\|\s*$/.test(lines[i+1])) {
      const tbl = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) { tbl.push(lines[i]); i++; }
      const rows = tbl.filter((l, idx) => idx !== 1).map(l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
      html += '<table>\n<thead><tr>' + rows[0].map(c => `<th>${inline(c)}</th>`).join('') + '</tr></thead>\n<tbody>\n';
      rows.slice(1).forEach(r => { html += '<tr>' + r.map(c => `<td>${inline(c)}</td>`).join('') + '</tr>\n'; });
      html += '</tbody></table>\n';
      continue;
    }
    if (line.startsWith('# ')) { html += `<h1>${inline(line.slice(2))}</h1>\n`; i++; continue; }
    if (line.startsWith('## ')) { html += `<h2>${inline(line.slice(3))}</h2>\n`; i++; continue; }
    if (line.startsWith('### ')) { html += `<h3>${inline(line.slice(4))}</h3>\n`; i++; continue; }
    if (line.startsWith('> ')) { html += `<blockquote>${inline(line.slice(2))}</blockquote>\n`; i++; continue; }
    if (/^[-*]\s+/.test(line)) {
      html += '<ul>\n';
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) { html += `<li>${inline(lines[i].replace(/^[-*]\s+/, ''))}</li>\n`; i++; }
      html += '</ul>\n';
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      html += '<ol>\n';
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) { html += `<li>${inline(lines[i].replace(/^\d+\.\s+/, ''))}</li>\n`; i++; }
      html += '</ol>\n';
      continue;
    }
    if (line.trim() === '') { i++; continue; }
    if (/^```$/.test(line)) { i++; continue; }
    html += `<p>${inline(line)}</p>\n`;
    i++;
  }
  return html;
}

let body = '';
files.forEach((f, idx) => {
  const md = fs.readFileSync(path.join(ROOT, f), 'utf8');
  body += `<section class="chapter">\n${mdToHtml(md)}\n</section>\n`;
});

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<title>MyPage 契約照会履歴 開発教材</title>
<style>
  body { font-family: "Yu Gothic", "Hiragino Kaku Gothic ProN", "Microsoft YaHei", sans-serif; max-width: 860px; margin: 0 auto; padding: 2rem 1.5rem 6rem; color: #222; line-height: 1.75; }
  .cover { text-align: center; padding: 4rem 0 3rem; border-bottom: 2px solid #eee; margin-bottom: 2rem; }
  .cover h1 { font-size: 2rem; margin-bottom: .5rem; color: #1b4f72; }
  .cover .subtitle { color: #666; font-size: 1.1rem; }
  .cover .note { margin-top: 1.5rem; color: #999; font-size: .9rem; font-style: italic; }
  h1 { font-size: 1.6rem; color: #1b4f72; border-bottom: 2px solid #d5e8f0; padding-bottom: .4rem; margin-top: 3rem; }
  h2 { font-size: 1.25rem; color: #21618c; margin-top: 2rem; }
  h3 { font-size: 1.05rem; color: #2874a6; }
  p { margin: .6rem 0; }
  pre { background: #f5f5f5; border: 1px solid #e0e0e0; border-radius: 6px; padding: .9rem 1.1rem; overflow-x: auto; font-size: .85rem; }
  code { font-family: Consolas, "SF Mono", monospace; background: #efefef; padding: .1rem .3rem; border-radius: 3px; }
  pre code { background: none; padding: 0; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: .9rem; }
  th, td { border: 1px solid #ccc; padding: .5rem .7rem; text-align: left; }
  th { background: #d9e6f2; }
  blockquote { border-left: 4px solid #999; margin: 1rem 0; padding: .3rem 1rem; color: #555; background: #fafafa; }
  .chapter { margin-bottom: 2rem; }
  figure.mockup { margin: 1.2rem 0; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; }
  figure.mockup figcaption { font-size: .8rem; color: #706e6b; text-align: center; padding: 8px; background: #fbfbfb; border-top: 1px solid #eee; }
  .toc { background: #fafafa; border: 1px solid #eee; border-radius: 8px; padding: 1.2rem 1.5rem; margin-bottom: 2rem; }
  .toc a { color: #21618c; text-decoration: none; }
  .toc a:hover { text-decoration: underline; }
</style>
</head>
<body>
  <div class="cover">
    <h1>MyPage 契約照会履歴 開発教材</h1>
    <div class="subtitle">LWC × Experience Cloud 実践ガイド（中文解説）</div>
    <div class="note">第07章「契約詳細ビュー」は未着手のため、本稿には含まれていません。今後追記予定。</div>
  </div>
  ${body}
</body>
</html>`;

const out = path.join(ROOT, 'MyPage教材.html');
fs.writeFileSync(out, html, 'utf8');
console.log('written:', out);
