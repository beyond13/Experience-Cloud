const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const F = require('G:/FightWithLWC/Experience Cloud/docs/assets/interview_mockups.js');
const OUTDIR = 'G:/FightWithLWC/Experience Cloud/docs/assets/interview_mockups';
const CHROME = 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe';

if (!fs.existsSync(OUTDIR)) fs.mkdirSync(OUTDIR, { recursive: true });

for (const id of Object.keys(F)) {
  const m = F[id];
  const htmlFile = path.join(OUTDIR, id + '.html');
  const pngFile = path.join(OUTDIR, id + '.png');
  const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0}</style></head><body>${m.html}</body></html>`;
  fs.writeFileSync(htmlFile, doc, 'utf8');

  const url = 'file:///' + htmlFile.replace(/\\/g, '/');
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=2', '--virtual-time-budget=2500',
    `--screenshot=${pngFile}`,
    `--window-size=${m.win[0]},${m.win[1]}`,
    url
  ], { stdio: 'ignore' });

  console.log(`${id}.png  ${fs.statSync(pngFile).size} bytes`);
}
console.log('done');
