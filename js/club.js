// Pemberani Badminton Club homepage: hero letters, scroll-lit captain's words,
// "satu" gathering, photo reels + lightbox, roll call, nav.
import { ROSTER, ORGANISERS } from './config.js';

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── hero title: one span per letter, each rises in turn ──
$$('[data-split]').forEach(el => {
  el.innerHTML = [...el.textContent].map((c, i) => `<span class="ch" style="--i:${i}" aria-hidden="true">${esc(c)}</span>`).join('');
});

// ── captain's words: split into words, light them up as the section scrolls past ──
const quoteP = $('[data-words]');
(function splitWords(node) {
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
})(quoteP);
const words = $$('.w', quoteP);
const kapten = $('#kapten');
function lightWords() {
  const r = kapten.getBoundingClientRect();
  const span = Math.max(1, r.height - innerHeight);
  // start a little after the section pins, finish before it lets go
  const p = Math.min(1, Math.max(0, (-r.top + innerHeight * 0.15) / (span * 0.8)));
  const n = Math.round(p * words.length);
  words.forEach((w, i) => w.classList.toggle('on', i < n));
}
if (reduced) words.forEach(w => w.classList.add('on'));

// ── photos ──
const PHOTOS = [
  ['group', 'Edition 3.0, everyone'],
  ['action1', 'Group stage'],
  ['syahir-samad', 'Mid-rally'],
  ['selfie', 'The selfie nobody escaped'],
  ['podium', 'The podium'],
  ['m-yellow', 'Before the first serve'],
  ['racket', 'Handshake at the net'],
  ['rally', 'Every point counted'],
  ['gift', 'Prize time'],
  ['bench', 'Waiting for the next match'],
  ['m-kid', 'Our youngest supporter'],
  ['nizam-awie', 'Eyes on the shuttle'],
  ['final', 'Final day faces'],
  ['m-poses', 'Squad photo'],
  ['action2', 'Two courts, all day'],
  ['strings', 'Prize giving'],
  ['candid', 'Between matches'],
  ['m-five', 'Match photo'],
  ['m-floor', 'Squad goals'],
  ['m-shuttle', 'All smiles'],
];
const shot = ([n, cap], i) => `<button class="shot" type="button" data-i="${i}" aria-label="Open photo: ${esc(cap)}"><img src="assets/club/sm/${n}.jpg" alt="" loading="lazy" decoding="async" draggable="false"></button>`;
const half = Math.ceil(PHOTOS.length / 2);
const rowA = PHOTOS.slice(0, half).map((p, k) => shot(p, k)).join('');
const rowB = PHOTOS.slice(half).map((p, k) => shot(p, k + half)).join('');
// each row twice, so the loop is seamless; the copy is hidden from screen readers
$('#reelA').innerHTML = `<div class="reel-track">${rowA}<div style="display:contents" aria-hidden="true">${rowA}</div></div>`;
$('#reelB').innerHTML = `<div class="reel-track">${rowB}<div style="display:contents" aria-hidden="true">${rowB}</div></div>`;
$$('[aria-hidden="true"] .shot').forEach(b => b.tabIndex = -1);

// ── lightbox ──
const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
let cur = 0, lastFocus = null;
function show(i) {
  cur = (i + PHOTOS.length) % PHOTOS.length;
  const [n, cap] = PHOTOS[cur];
  lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
  lbImg.src = `assets/club/${n}.jpg`;
  lbImg.alt = cap;
  lbCap.textContent = `${cap} · ${cur + 1} / ${PHOTOS.length}`;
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
const chips = (list, cls = '') => list.map(([name, tag]) => `<span class="chip ${cls}"><b>${esc(name)}</b>${tag ? `<small>${esc(tag)}</small>` : ''}</span>`).join('');
const players = chips(ROSTER.map(n => [n, '']));
const crew = chips(ORGANISERS.map(o => [o.name, o.role === 'Organising Committee' ? 'Jawatankuasa' : o.role]), 'crew');
$('#rollPlayers').innerHTML = players + `<span style="display:contents" aria-hidden="true">${players}</span>`;
$('#rollCrew').innerHTML = crew + `<span style="display:contents" aria-hidden="true">${crew}${crew}${crew}</span>`;

// ── reveals ──
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
$$('.rv').forEach(el => { if (!el.classList.contains('vcard')) io.observe(el); });
// fully clipped cards never count as visible, so their grid triggers them
const vgrid = $('.vgrid');
new IntersectionObserver((en, obs) => { if (en[0].isIntersecting) { $$('.vcard', vgrid).forEach(c => c.classList.add('in')); obs.disconnect(); } }, { threshold: 0.15 }).observe(vgrid);
const satu = $('#satu');
new IntersectionObserver((en, obs) => { if (en[0].isIntersecting) { satu.classList.add('in'); obs.disconnect(); } }, { threshold: 0.35 }).observe(satu);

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
onScroll();
