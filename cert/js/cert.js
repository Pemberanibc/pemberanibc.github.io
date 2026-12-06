// Edition 3.0 e-certificate generator: draws the recipient's name and pair onto
// the right certificate background in the browser and offers it as PDF or image.
// Each download is logged (name, pair, kind, format) to Firebase so the committee
// can see who has theirs in the scorer console (/score/).

import { GROUPS, ORGANISERS } from '../../js/config.js';
import { openStore } from '../../js/store.js';

// Final standings → which certificate each pair receives.
const AWARDS = {
  g1p4: 'champions',   // Rosli & Am
  g2p3: 'runners-up',  // Syahir & Samad
  g1p6: 'third',       // Fauzie Gigi & Jai
};
const KINDS = {
  participation: { title: 'Certificate of Participation', note: 'Thank you for playing in Edition 3.0.', color: 'radial-gradient(circle at 35% 30%, #fff4c2, #FFC61A 55%, #8a6200)', badge: '3.0' },
  champions: { title: 'Champions · 1st place', note: 'Certificate of Achievement with the gold seal.', color: 'radial-gradient(circle at 35% 30%, #fff4c2, #FFC61A 55%, #8a6200)', badge: '1' },
  'runners-up': { title: 'Runners-up · 2nd place', note: 'Certificate of Achievement with the silver seal.', color: 'radial-gradient(circle at 35% 30%, #fff, #c9ccd2 55%, #5f636b)', badge: '2' },
  third: { title: 'Third place · 3rd', note: 'Certificate of Achievement with the bronze seal.', color: 'radial-gradient(circle at 35% 30%, #ffe2c4, #c8814a 55%, #6a3a14)', badge: '3' },
  organiser: { title: 'Organising Committee', note: 'Certificate of Appreciation. Thank you for making it happen.', color: 'radial-gradient(circle at 35% 30%, #fff4c2, #FFC61A 55%, #8a6200)', badge: '★' },
  'head-judge': { title: 'Head Judge', note: 'Certificate of Appreciation. Thank you for keeping it fair.', color: 'radial-gradient(circle at 35% 30%, #fff4c2, #FFC61A 55%, #8a6200)', badge: '★' },
};

// Positions on the 3508 × 2480 background (A4 landscape at 300 dpi), matching tools/cert/template.html.
// The name must fit between the "presented to" line and the gold rule (top..bottom), whatever its letters.
const NAME = { cx: 1754, top: 1140, bottom: 1385, maxWidth: 2150, size: 240, minSize: 120 };
const PAIR = { x: 330, y: 2116, maxWidth: 700, size: 48 };

const $ = s => document.querySelector(s);
const canvas = $('#cert');
const ctx = canvas.getContext('2d');
const templates = {};

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400);
}

// "MOHD FAREEZ BIN SUHAILI" or "mohd fareez bin suhaili" → "Mohd Fareez bin Suhaili".
// Mixed-case input is left exactly as typed.
const PARTICLES = new Set(['bin', 'binti', 'bt', 'bte', 'a/l', 'a/p']);
function tidyName(raw) {
  const s = raw.replace(/\s+/g, ' ').trim();
  if (s !== s.toUpperCase() && s !== s.toLowerCase()) return s;
  return s.toLowerCase().split(' ')
    .map((w, i) => (i > 0 && PARTICLES.has(w) ? w : w.replace(/(^|[-'’])(\p{L})/gu, (_, p, c) => p + c.toUpperCase())))
    .join(' ');
}

function loadTemplate(kind) {
  templates[kind] ||= new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { delete templates[kind]; reject(new Error('Could not load ' + kind)); };
    img.src = `assets/bg/${kind}.jpg`;
  });
  return templates[kind];
}

// The select holds the 12 pairs and the organisers. For an organiser, their role is printed where a player's pair goes.
const PAIRS = GROUPS.flatMap(g => g.pairs);
const org = () => ORGANISERS.find(o => o.id === $('#pair').value);
const currentKind = () => org()?.kind || AWARDS[$('#pair').value] || 'participation';
const currentPair = () => { const o = org(); return o ? { name: o.role } : PAIRS.find(p => p.id === $('#pair').value); };

let drawSeq = 0;
let latest = Promise.resolve();
// Every change triggers a redraw; only the newest one paints.
function draw() {
  latest = paint(++drawSeq).catch(err => { console.error(err); $('#busy').textContent = 'Could not load. Check your connection.'; });
  return latest;
}
// Resolves once the most recent redraw has finished (used before exporting).
async function settled() {
  let p;
  do { p = latest; await p; } while (p !== latest);
}

async function paint(seq) {
  const kind = currentKind();
  $('#busy').textContent = 'Preparing…';
  $('#busy').classList.add('on');
  const [img] = await Promise.all([
    loadTemplate(kind),
    document.fonts.load(`${NAME.size}px "Great Vibes"`),
    document.fonts.load(`600 ${PAIR.size}px BC`),
  ]);
  if (seq !== drawSeq) return;
  $('#busy').classList.remove('on');

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const pair = currentPair();
  if (pair) {
    ctx.save();
    ctx.font = `600 ${PAIR.size}px BC`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.fillStyle = '#F3EEE2';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(pair.name.toUpperCase(), PAIR.x, PAIR.y, PAIR.maxWidth);
    ctx.restore();
  }

  const name = tidyName($('#name').value);
  if (!name) return;
  let size = NAME.size, m;
  const room = NAME.bottom - NAME.top;
  for (;;) {
    ctx.font = `${size}px "Great Vibes"`;
    m = ctx.measureText(name);
    const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if ((m.width <= NAME.maxWidth && tall <= room) || size <= NAME.minSize) break;
    size -= 4;
  }
  // Centre the actual ink (capitals, swashes, descenders) in the space.
  const y = (NAME.top + NAME.bottom) / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const fit = size <= NAME.minSize ? NAME.maxWidth : undefined;
  // Soft glow behind the lettering, then a bright gold gradient on top.
  ctx.shadowColor = 'rgba(255, 190, 40, .35)';
  ctx.shadowBlur = 40;
  const grad = ctx.createLinearGradient(0, y - m.actualBoundingBoxAscent, 0, y + m.actualBoundingBoxDescent);
  grad.addColorStop(0, '#FFF1B8');
  grad.addColorStop(0.35, '#FFD55A');
  grad.addColorStop(0.7, '#F0B21A');
  grad.addColorStop(1, '#B07A08');
  ctx.fillStyle = grad;
  ctx.fillText(name, NAME.cx, y, fit);
  ctx.restore();
}

function updateUi() {
  const pair = $('#pair').value;
  const ready = pair && tidyName($('#name').value).length >= 3;
  ['#pdfBtn', '#imgBtn', '#shareBtn'].forEach(id => { $(id).disabled = !ready; });
  const kind = currentKind(), k = KINDS[kind];
  $('#award').style.setProperty('--c', pair ? k.color : '#2a2a2a');
  $('#award').classList.toggle('win', !!pair && kind !== 'participation');
  $('#award i').textContent = pair ? k.badge : '';
  $('#award div').innerHTML = pair
    ? `<b>${k.title}</b><small>${k.note}</small>`
    : '<b>Choose your pair</b><small>We\'ll pick the right certificate for you.</small>';
}

// Record who generated a certificate so the committee can see it in the
// scorer console. Failures are ignored; the download still works offline.
const storeReady = openStore().catch(() => null);
const logged = new Set();
function logDownload(format) {
  const entry = { name: tidyName($('#name').value), pair: $('#pair').value, kind: currentKind(), format };
  const key = `${entry.name}|${entry.pair}|${format}`;
  if (logged.has(key)) return;
  logged.add(key);
  storeReady.then(s => s?.logCert?.(entry)).catch(err => { logged.delete(key); console.warn('Could not log certificate', err); });
}

const fileBase = () => `Pemberani-3.0-E-Certificate-${tidyName($('#name').value).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')}`;
const jpegBlob = () => new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92));

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

async function pdfBlob() {
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 297, 210);
  pdf.setProperties({ title: `Pemberani 3.0 E-Certificate · ${tidyName($('#name').value)}`, author: 'Pemberani Badminton Club' });
  return pdf.output('blob');
}

async function withBusy(fn) {
  $('#busy').textContent = 'Preparing…'; $('#busy').classList.add('on');
  try { draw(); await settled(); await fn(); } catch (e) { console.error(e); toast('Something went wrong, please try again.'); }
  finally { $('#busy').classList.remove('on'); }
}

$('#pdfBtn').onclick = () => withBusy(async () => { saveBlob(await pdfBlob(), fileBase() + '.pdf'); logDownload('pdf'); toast('Certificate downloaded'); });
$('#imgBtn').onclick = () => withBusy(async () => { saveBlob(await jpegBlob(), fileBase() + '.jpg'); logDownload('jpg'); toast('Image saved'); });
$('#shareBtn').onclick = () => withBusy(async () => {
  const file = new File([await jpegBlob()], fileBase() + '.jpg', { type: 'image/jpeg' });
  try { await navigator.share({ files: [file], title: 'My Pemberani 3.0 certificate' }); logDownload('share'); } catch {}
});

// Pair list from the tournament config, grouped like the site; podium pairs marked.
const MEDAL = { champions: ' 🥇', 'runners-up': ' 🥈', third: ' 🥉' };
$('#pair').innerHTML = '<option value="">Select your pair…</option>' + GROUPS.map(g =>
  `<optgroup label="${g.name}">${g.pairs.map(p => `<option value="${p.id}">${p.name}${MEDAL[AWARDS[p.id]] || ''}</option>`).join('')}</optgroup>`).join('') +
  `<optgroup label="Organisers">${ORGANISERS.map(o => `<option value="${o.id}">${o.name} · ${o.role}</option>`).join('')}</optgroup>`;

// Only offer Share where the phone can share files (most iPhones and Androids).
try {
  if (navigator.canShare?.({ files: [new File([''], 'x.jpg', { type: 'image/jpeg' })] })) $('#shareBtn').classList.remove('hide');
} catch {}

let t;
$('#name').addEventListener('input', () => { updateUi(); clearTimeout(t); t = setTimeout(draw, 120); });
$('#name').addEventListener('blur', () => { const v = tidyName($('#name').value); if (v !== $('#name').value) { $('#name').value = v; draw(); } });
$('#pair').addEventListener('change', () => { updateUi(); draw(); });

updateUi();
draw();
