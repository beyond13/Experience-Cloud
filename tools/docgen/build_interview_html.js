const fs = require('fs');
const path = require('path');

const ROOT = 'G:\\FightWithLWC\\Experience Cloud\\docs';
const SRC = path.join(ROOT, '面接対策_MyPage_ExperienceCloud.md');
const MOCKUPS = require('G:/FightWithLWC/Experience Cloud/docs/assets/interview_mockups.js');

function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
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
    html += `<p>${inline(line)}</p>\n`;
    i++;
  }
  return html;
}

const md = fs.readFileSync(SRC, 'utf8');
const body = mdToHtml(md);

const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<title>面接対策ガイド — MyPage 契約照会サイト</title>
<style>
  body { font-family: "Yu Gothic", "Hiragino Kaku Gothic ProN", "Microsoft YaHei", sans-serif; max-width: 860px; margin: 0 auto; padding: 2rem 1.5rem 6rem; color: #222; line-height: 1.75; }
  h1 { font-size: 1.7rem; color: #1b4f72; border-bottom: 2px solid #d5e8f0; padding-bottom: .4rem; margin-top: 2.5rem; }
  h2 { font-size: 1.3rem; color: #21618c; margin-top: 2rem; }
  h3 { font-size: 1.05rem; color: #2874a6; }
  p { margin: .6rem 0; }
  pre { background: #f5f5f5; border: 1px solid #e0e0e0; border-radius: 6px; padding: .9rem 1.1rem; overflow-x: auto; font-size: .82rem; line-height: 1.5; }
  code { font-family: Consolas, "SF Mono", monospace; background: #efefef; padding: .1rem .3rem; border-radius: 3px; }
  pre code { background: none; padding: 0; }
  table { border-collapse: collapse; width: 100%; margin: 1rem 0; font-size: .88rem; }
  th, td { border: 1px solid #ccc; padding: .5rem .7rem; text-align: left; vertical-align: top; }
  th { background: #d9e6f2; }
  blockquote { border-left: 4px solid #999; margin: 1rem 0; padding: .3rem 1rem; color: #555; background: #fafafa; }
  figure.mockup { margin: 1.2rem 0; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden; text-align: center; }
  figure.mockup figcaption { font-size: .8rem; color: #706e6b; text-align: center; padding: 8px; background: #fbfbfb; border-top: 1px solid #eee; }
  figure.mockup svg { max-width: 100%; height: auto; }
</style>
</head>
<body>
${body}
</body>
</html>`;

const out = path.join(ROOT, '面接対策_MyPage_ExperienceCloud.html');
fs.writeFileSync(out, html, 'utf8');
console.log('written:', out);
