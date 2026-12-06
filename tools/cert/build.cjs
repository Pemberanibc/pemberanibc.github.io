// Renders the four Edition 3.0 certificate backgrounds from template.html.
//   node tools/cert/build.cjs            (needs Playwright + Chromium, and ffmpeg for the JPEG step)
// Writes cert/assets/bg/{participation,champions,runners-up,third,organiser,head-judge}.jpg (or only the kinds named) at 3508 × 2480 (A4 landscape, 300 dpi).
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.join(ROOT, 'cert/assets/bg');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 3508, height: 2480 } });
  for (const kind of process.argv.slice(2).length ? process.argv.slice(2) : ['participation', 'champions', 'runners-up', 'third', 'organiser', 'head-judge']) {
    await p.goto('file://' + path.join(__dirname, 'template.html') + '?kind=' + kind);
    await p.waitForSelector('body[data-ready="1"]');
    const png = path.join(OUT, kind + '.png');
    await p.locator('#c').screenshot({ path: png });
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', png, '-q:v', '3', path.join(OUT, kind + '.jpg')]);
    fs.unlinkSync(png);
    console.log(kind, (fs.statSync(path.join(OUT, kind + '.jpg')).size / 1024 | 0) + ' KB');
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
