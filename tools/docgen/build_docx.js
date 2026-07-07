const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  HeadingLevel, BorderStyle, WidthType, ShadingType, AlignmentType,
  PageBreak, TableOfContents, LevelFormat, ImageRun
} = require('docx');

const ROOT = 'G:\\FightWithLWC\\Experience Cloud\\docs\\教材';
const MOCKUPS = require('G:/FightWithLWC/Experience Cloud/docs/教材/assets/mockups.js');
const MOCKDIR = 'G:/FightWithLWC/Experience Cloud/docs/教材/assets/mockups';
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

const border = { style: BorderStyle.SINGLE, size: 2, color: 'CCCCCC' };
const borders = { top: border, bottom: border, left: border, right: border };
const CONTENT_WIDTH = 9360; // US Letter, 1in margins

function textRunsFromInline(str) {
  // handle **bold** and `code` inline spans, minimal
  const runs = [];
  let rest = str;
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/;
  while (rest.length) {
    const m = rest.match(re);
    if (!m) {
      runs.push(new TextRun({ text: rest }));
      break;
    }
    if (m.index > 0) runs.push(new TextRun({ text: rest.slice(0, m.index) }));
    const token = m[0];
    if (token.startsWith('**')) {
      runs.push(new TextRun({ text: token.slice(2, -2), bold: true }));
    } else if (token.startsWith('`')) {
      runs.push(new TextRun({ text: token.slice(1, -1), font: 'Consolas', shading: { fill: 'EFEFEF', type: ShadingType.CLEAR } }));
    }
    rest = rest.slice(m.index + token.length);
  }
  if (runs.length === 0) runs.push(new TextRun({ text: str }));
  return runs;
}

function codeBlockParagraphs(lines) {
  return lines.map((line) => new Paragraph({
    shading: { fill: 'F5F5F5', type: ShadingType.CLEAR },
    spacing: { before: 0, after: 0 },
    children: [new TextRun({ text: line.length ? line : ' ', font: 'Consolas', size: 18 })]
  }));
}

function parseTable(lines) {
  // lines: header, separator, rows...
  const rows = lines.filter((l, i) => i !== 1).map((l) =>
    l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
  );
  const colCount = rows[0].length;
  const colWidth = Math.floor(CONTENT_WIDTH / colCount);
  const colWidths = new Array(colCount).fill(colWidth);
  colWidths[colCount - 1] = CONTENT_WIDTH - colWidth * (colCount - 1);

  const tableRows = rows.map((cells, rowIdx) => new TableRow({
    children: cells.map((cell, colIdx) => new TableCell({
      borders,
      width: { size: colWidths[colIdx], type: WidthType.DXA },
      shading: rowIdx === 0 ? { fill: 'D9E6F2', type: ShadingType.CLEAR } : undefined,
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({ children: textRunsFromInline(cell).map((r) => {
        if (rowIdx === 0) {
          return new TextRun({ text: r.text, bold: true, font: r.font, shading: r.shading, size: r.size });
        }
        return r;
      }) })]
    }))
  }));

  return new Table({
    width: { size: CONTENT_WIDTH, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: tableRows
  });
}

function parseMarkdown(md) {
  const lines = md.split('\n');
  const nodes = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    const mk = line.match(/^<!--MOCKUP:(.+?)-->$/);
    if (mk && MOCKUPS[mk[1]]) {
      const m = MOCKUPS[mk[1]];
      const pngPath = path.join(MOCKDIR, mk[1] + '.png');
      const dispW = m.docW;
      const dispH = Math.round(dispW * (m.win[1] / m.win[0]));
      nodes.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 160, after: 40 },
        children: [new ImageRun({
          type: 'png',
          data: fs.readFileSync(pngPath),
          transformation: { width: dispW, height: dispH },
          altText: { title: m.title, description: m.title, name: mk[1] }
        })]
      }));
      nodes.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [new TextRun({ text: m.title, size: 18, color: '706e6b' })]
      }));
      i++; continue;
    }

    if (line.startsWith('```')) {
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      nodes.push(...codeBlockParagraphs(codeLines));
      continue;
    }

    if (/^\|.*\|\s*$/.test(line) && lines[i + 1] && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const tableLines = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) {
        tableLines.push(lines[i]);
        i++;
      }
      nodes.push(parseTable(tableLines));
      nodes.push(new Paragraph({ text: '' }));
      continue;
    }

    if (line.startsWith('# ')) {
      nodes.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: textRunsFromInline(line.slice(2)) }));
      i++; continue;
    }
    if (line.startsWith('## ')) {
      nodes.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: textRunsFromInline(line.slice(3)) }));
      i++; continue;
    }
    if (line.startsWith('### ')) {
      nodes.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: textRunsFromInline(line.slice(4)) }));
      i++; continue;
    }
    if (line.startsWith('> ')) {
      nodes.push(new Paragraph({
        indent: { left: 400 },
        border: { left: { style: BorderStyle.SINGLE, size: 12, color: '999999', space: 8 } },
        children: textRunsFromInline(line.slice(2)).map((r) => new TextRun({ ...r, italics: true }))
      }));
      i++; continue;
    }
    if (/^[-*]\s+/.test(line)) {
      nodes.push(new Paragraph({
        numbering: { reference: 'bullets', level: 0 },
        children: textRunsFromInline(line.replace(/^[-*]\s+/, ''))
      }));
      i++; continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      nodes.push(new Paragraph({
        numbering: { reference: 'numbers', level: 0 },
        children: textRunsFromInline(line.replace(/^\d+\.\s+/, ''))
      }));
      i++; continue;
    }
    if (line.trim() === '') {
      nodes.push(new Paragraph({ text: '' }));
      i++; continue;
    }
    nodes.push(new Paragraph({ children: textRunsFromInline(line), spacing: { after: 120 } }));
    i++;
  }
  return nodes;
}

const chapterTitles = [
  '第0章 概念扫盲：LWC / Experience Cloud / SFDX',
  '第1章 环境准备：org 授权 + DX 项目创建',
  '第2章 数据建模：契約 カスタムオブジェクトと項目',
  '第3章 Apex Controller：SOQL で契約を取得する',
  '第4章 LWC 组件：契約照会履歴の画面を作る',
  '第5章 デプロイと内部プレビュー',
  '第6章 検索フォーム：命令的 Apex 呼び出し',
  '第8章 Experience Cloud：建站・导航・发布',
  '第9章 FAQ（Knowledge）を「お問い合わせ」ページに統合する'
];
const chapterNumbers = ['00', '01', '02', '03', '04', '05', '06', '08', '09'];

let body = [];

// Title page
body.push(new Paragraph({ text: '', spacing: { before: 2400 } }));
body.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: 'MyPage 契約照会履歴 開発教材', size: 56, bold: true })]
}));
body.push(new Paragraph({ text: '', spacing: { after: 200 } }));
body.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: 'LWC × Experience Cloud 実践ガイド（中文解説）', size: 30, color: '555555' })]
}));
body.push(new Paragraph({ text: '', spacing: { after: 800 } }));
body.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  children: [new TextRun({ text: '第07章「契約詳細ビュー」は未着手のため、本稿には含まれていません。今後追記予定。', size: 22, italics: true, color: '888888' })]
}));
body.push(new Paragraph({ children: [new PageBreak()] }));

// TOC (manual, since these are Chinese/Japanese mixed markdown-driven files rather than Word-native multi-doc)
body.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun('目次')] }));
chapterTitles.forEach((t, idx) => {
  body.push(new Paragraph({
    children: [new TextRun({ text: `${chapterNumbers[idx]}　${t}` })],
    spacing: { after: 100 }
  }));
});
body.push(new Paragraph({ children: [new PageBreak()] }));

// Chapters
files.forEach((f, idx) => {
  const md = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const nodes = parseMarkdown(md);
  body.push(...nodes);
  if (idx !== files.length - 1) {
    body.push(new Paragraph({ children: [new PageBreak()] }));
  }
});

const doc = new Document({
  styles: {
    default: { document: { run: { font: 'Yu Gothic', size: 22 } } },
    paragraphStyles: [
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 36, bold: true, font: 'Yu Gothic', color: '1B4F72' },
        paragraph: { spacing: { before: 360, after: 240 }, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 28, bold: true, font: 'Yu Gothic', color: '21618C' },
        paragraph: { spacing: { before: 280, after: 160 }, outlineLevel: 1 } },
      { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 24, bold: true, font: 'Yu Gothic', color: '2874A6' },
        paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 } }
    ]
  },
  numbering: {
    config: [
      { reference: 'bullets', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 560, hanging: 280 } } } }] },
      { reference: 'numbers', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 560, hanging: 280 } } } }] }
    ]
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    children: body
  }]
});

Packer.toBuffer(doc).then((buffer) => {
  const out = path.join(ROOT, 'MyPage教材.docx');
  fs.writeFileSync(out, buffer);
  console.log('written:', out);
});
