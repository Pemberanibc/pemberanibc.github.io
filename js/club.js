// Pemberani Badminton Club homepage: BM/EN switch, hero letters, scroll-lit captain's words,
// "satu" gathering, count-up numbers, photo reels + lightbox, roll call, nav.
import { ROSTER, ORGANISERS } from './config.js';

const root = document.documentElement;
root.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lang = () => (root.lang === 'en' ? 'en' : 'ms');
// a BM/EN pair as markup; the stylesheet shows the one for the current language
const pair = (ms, en) => `<span lang="ms">${esc(ms)}</span><span lang="en">${esc(en)}</span>`;

// ── opening: hold the crest on the net, then open the court and fly the crest to the nav ──
(function intro() {
  const ov = $('#intro');
  if (!ov) return;
  if (!root.classList.contains('intro')) { ov.remove(); return; }
  window.__pbcIntro = true; // tells the failsafe in <head> the script is in charge
  try { sessionStorage.setItem('pbc-intro', '1'); } catch { /* fine: it may play again next visit */ }
  const mark = $('#ioMark');
  let gone = false;
  const go = () => {
    if (gone) return;
    gone = true;
    const a = mark.getBoundingClientRect(), b = $('.brand img').getBoundingClientRect();
    root.classList.add('io-fly');
    root.classList.remove('intro'); // the hero starts its own entrance as the court opens
    ov.classList.add('go');
    if (b.width && a.width) mark.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})`;
    else mark.style.opacity = '0';
    setTimeout(() => { root.classList.remove('io-fly'); ov.remove(); }, 1050);
  };
  // time the opening from when the CSS animations actually began (slow phones start them later)
  const began = $('.io-net', ov).getAnimations?.()[0]?.startTime;
  const now = document.timeline?.currentTime ?? performance.now();
  const t = setTimeout(go, Math.max(400, (typeof began === 'number' ? began : now) + 2900 - now));
  ov.addEventListener('click', () => { clearTimeout(t); go(); });
  addEventListener('keydown', () => { clearTimeout(t); go(); }, { once: true });
})();

// ── hero title: one span per letter, each rises in turn ──
$$('[data-split]').forEach(el => {
  el.innerHTML = [...el.textContent].map((c, i) => `<span class="ch" style="--i:${i}" aria-hidden="true">${esc(c)}</span>`).join('');
});

// ── captain's words (both languages): split into words, light them up as the section scrolls past ──
function splitWords(node) {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.append(part);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
      });
      n.replaceWith(frag);
    } else splitWords(n);
  });
}
const quotes = $$('[data-words]').map(p => { splitWords(p); return $$('.w', p); });
const kapten = $('#kapten');
function lightWords() {
  const r = kapten.getBoundingClientRect();
  const span = Math.max(1, r.height - innerHeight);
  // start a little after the section pins, finish before it lets go
  const p = Math.min(1, Math.max(0, (-r.top + innerHeight * 0.15) / (span * 0.75)));
  quotes.forEach(words => {
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  });
}
if (reduced) quotes.flat().forEach(w => w.classList.add('on'));

// ── photos: [file, BM caption, EN caption] ──
const PHOTOS = [
  ['group', 'Edisi 3.0, semua sekali', 'Edition 3.0, everyone'],
  ['action1', 'Peringkat kumpulan', 'Group stage'],
  ['net', 'High five di net', 'A high five over the net'],
  ['syahir-samad', 'Tengah rali', 'Mid-rally'],
  ['selfie', 'Selfie yang tak ada siapa terlepas', 'The selfie nobody escaped'],
  ['podium', 'Podium', 'The podium'],
  ['m-yellow', 'Sebelum servis pertama', 'Before the first serve'],
  ['racket', 'Salam di net', 'Handshake at the net'],
  ['rally', 'Setiap mata dikira', 'Every point counted'],
  ['smash', 'Lompat, smash', 'Jump smash'],
  ['gift', 'Masa hadiah', 'Prize time'],
  ['bench', 'Menunggu perlawanan seterusnya', 'Waiting for the next match'],
  ['m-kid', 'Penyokong paling muda', 'Our youngest supporter'],
  ['nizam-awie', 'Mata pada bulu tangkis', 'Eyes on the shuttle'],
  ['final', 'Wajah hari akhir', 'Final day faces'],
  ['m-poses', 'Gambar skuad', 'Squad photo'],
  ['action2', 'Dua gelanggang, sepanjang hari', 'Two courts, all day'],
  ['strings', 'Penyampaian hadiah', 'Prize giving'],
  ['candid', 'Antara perlawanan', 'Between matches'],
  ['m-five', 'Gambar perlawanan', 'Match photo'],
  ['m-floor', 'Skuad', 'Squad goals'],
  ['m-shuttle', 'Senyum sampai telinga', 'All smiles'],
];
const shot = (p, i) => `<button class="shot" type="button" data-i="${i}" data-cap="${i}"><img src="assets/club/sm/${p[0]}.jpg" alt="" loading="lazy" decoding="async" draggable="false"></button>`;
const half = Math.ceil(PHOTOS.length / 2);
const rowA = PHOTOS.slice(0, half).map((p, k) => shot(p, k)).join('');
const rowB = PHOTOS.slice(half).map((p, k) => shot(p, k + half)).join('');
// each row twice, so the loop is seamless; the copy is hidden from screen readers
$('#reelA').innerHTML = `<div class="reel-track">${rowA}<div style="display:contents" aria-hidden="true">${rowA}</div></div>`;
$('#reelB').innerHTML = `<div class="reel-track">${rowB}<div style="display:contents" aria-hidden="true">${rowB}</div></div>`;
$$('[aria-hidden="true"] .shot').forEach(b => b.tabIndex = -1);
const cap = i => PHOTOS[i][lang() === 'en' ? 2 : 1];

// ── lightbox ──
const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
let cur = 0, lastFocus = null;
function show(i) {
  cur = (i + PHOTOS.length) % PHOTOS.length;
  lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
  lbImg.src = `assets/club/${PHOTOS[cur][0]}.jpg`;
  lbImg.alt = cap(cur);
  lbCap.textContent = `${cap(cur)} · ${cur + 1} / ${PHOTOS.length}`;
  [cur + 1, cur - 1].forEach(k => { new Image().src = `assets/club/${PHOTOS[(k + PHOTOS.length) % PHOTOS.length][0]}.jpg`; });
}
function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbX').focus(); }
function close() { lb.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); }
document.addEventListener('click', e => { const t = e.target.closest('.shot'); if (t) open(+t.dataset.i); });
$('#openAll').onclick = () => open(0);
$('#lbX').onclick = close;
$('#lbPrev').onclick = () => show(cur - 1);
$('#lbNext').onclick = () => show(cur + 1);
lb.addEventListener('click', e => { if (e.target === lb) close(); });
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') show(cur + 1);
  if (e.key === 'ArrowLeft') show(cur - 1);
});
let sx = null;
lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => {
  if (sx === null) return;
  const dx = e.changedTouches[0].clientX - sx; sx = null;
  if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
});

// ── roll call: the Edition 3.0 players, then the crew ──
const chip = (name, tag = '', cls = '') => `<span class="chip ${cls}"><b>${esc(name)}</b>${tag ? `<small>${tag}</small>` : ''}</span>`;
const players = ROSTER.map(n => chip(n)).join('');
const crew = ORGANISERS.map(o => chip(o.name, o.role === 'Head Judge' ? pair('Ketua Hakim', 'Head Judge') : pair('Jawatankuasa', 'Committee'), 'crew')).join('');
$('#rollPlayers').innerHTML = players + `<span style="display:contents" aria-hidden="true">${players}</span>`;
$('#rollCrew').innerHTML = crew + `<span style="display:contents" aria-hidden="true">${crew}${crew}${crew}</span>`;

// ── language: BM by default, remembered per browser ──
const ARIA = {
  ms: { burger: 'Menu', lbX: 'Tutup', lbPrev: 'Gambar sebelum', lbNext: 'Gambar seterusnya', lb: 'Paparan gambar', open: 'Buka gambar' },
  en: { burger: 'Menu', lbX: 'Close', lbPrev: 'Previous photo', lbNext: 'Next photo', lb: 'Photo viewer', open: 'Open photo' },
};
function applyLang(l) {
  root.lang = l;
  try { localStorage.setItem('pbc-lang', l); } catch { /* private mode: fine, just not remembered */ }
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === l)));
  const a = ARIA[l];
  ['burger', 'lbX', 'lbPrev', 'lbNext'].forEach(id => $('#' + id).setAttribute('aria-label', a[id]));
  lb.setAttribute('aria-label', a.lb);
  $$('.shot').forEach(b => b.setAttribute('aria-label', `${a.open}: ${cap(+b.dataset.i)}`));
  if (!lb.hidden) show(cur);
  lightWords();
}
let swapping = false;
$$('.lang button').forEach(b => b.addEventListener('click', () => {
  const l = b.dataset.set;
  if (l === lang() || swapping) return;
  if (reduced) return applyLang(l);
  // fade out, swap, fade back in
  swapping = true;
  root.classList.add('swap');
  setTimeout(() => { applyLang(l); requestAnimationFrame(() => { root.classList.remove('swap'); swapping = false; }); }, 230);
}));

// ── reveals ──
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
$$('.rv').forEach(el => { if (!el.classList.contains('vcard')) io.observe(el); });
// fully clipped cards never count as visible, so their grid triggers them
const once = (el, threshold, fn) => new IntersectionObserver((en, obs) => { if (en[0].isIntersecting) { fn(); obs.disconnect(); } }, { threshold }).observe(el);
const vgrid = $('.vgrid');
once(vgrid, 0.15, () => $$('.vcard', vgrid).forEach(c => c.classList.add('in')));
const satu = $('#satu');
once(satu, 0.35, () => satu.classList.add('in'));

// ── numbers: count up once, staggered ──
const stats = $('#stats');
$$('.stat', stats).forEach((s, i) => s.style.setProperty('--sd', `${i * 0.12}s`));
const nums = $$('[data-count]', stats);
if (!reduced) nums.forEach(n => { n.textContent = '0'; });
once(stats, 0.4, () => {
  stats.classList.add('in');
  if (reduced) return;
  nums.forEach((n, i) => {
    const end = +n.dataset.count, dur = 1400 + end * 12, t0 = performance.now() + i * 120;
    const step = now => {
      const k = Math.min(1, Math.max(0, (now - t0) / dur));
      n.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
});

// ── nav ──
const nav = $('#nav');
const links = $$('.links a');
const sio = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); });
}, { rootMargin: '-45% 0px -50% 0px' });
['kapten', 'juara', 'galeri', 'keluarga'].forEach(id => sio.observe(document.getElementById(id)));

const burger = $('#burger'), menu = $('#menu');
const setMenu = on => {
  burger.setAttribute('aria-expanded', on);
  menu.hidden = !on;
  document.body.style.overflow = on ? 'hidden' : '';
  onScroll();
};
burger.onclick = () => setMenu(menu.hidden);
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

// ── one scroll handler, throttled to the frame ──
const heroBg = $('.hero-bg');
let ticking = false;
function onScroll() {
  nav.classList.toggle('solid', scrollY > 40 || !menu.hidden);
  if (!reduced) {
    if (scrollY < innerHeight * 1.2) heroBg.style.translate = `0 ${scrollY * 0.22}px`;
    lightWords();
  }
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);
applyLang(lang());
onScroll();
