// Pemberani Badminton Club homepage: reveals, counters, gallery + lightbox, roll call, nav.
import { ROSTER, ORGANISERS } from './config.js';

document.documentElement.classList.add('js');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── gallery ──────────────────────────────────────────────
const PHOTOS = [
  ['group', 'Edition 3.0: everyone, one photo'],
  ['podium', 'The podium, trophy and hampers'],
  ['action1', 'Group stage on Court C4'],
  ['syahir-samad', 'In the thick of a rally'],
  ['selfie', 'The selfie nobody escaped'],
  ['m-yellow', 'Before the first serve'],
  ['racket', 'Handshake at the net'],
  ['rally', 'Every point counted'],
  ['final', 'Final day faces'],
  ['m-poses', 'Ready for the group stage'],
  ['bench', 'Waiting for the next match'],
  ['gift', 'Prize time'],
  ['action2', 'Two courts, all day'],
  ['m-kid', 'Our youngest supporter'],
  ['nizam-awie', 'Eyes on the shuttle'],
  ['m-five', 'Match photo'],
  ['candid', 'Between matches'],
  ['strings', 'Prize giving'],
  ['m-floor', 'Squad goals'],
  ['m-sheet', 'Score sheet signed'],
  ['m-shuttle', 'All smiles'],
  ['m-sheet2', 'One more for the album'],
];
const masonry = $('#masonry');
masonry.innerHTML = PHOTOS.map(([n, cap], i) =>
  `<button class="tile rv" type="button" data-i="${i}" aria-label="Open photo: ${esc(cap)}" style="--d:${(i % 4) * 0.06}s">
     <img src="assets/club/sm/${n}.jpg" alt="${esc(cap)}" loading="lazy" decoding="async">
   </button>`).join('');

// ── lightbox ──
const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
let cur = 0, lastFocus = null;
function show(i) {
  cur = (i + PHOTOS.length) % PHOTOS.length;
  const [n, cap] = PHOTOS[cur];
  lbImg.src = `assets/club/${n}.jpg`;
  lbImg.alt = cap;
  lbCap.textContent = `${cap} · ${cur + 1} / ${PHOTOS.length}`;
  // warm up the neighbours
  [cur + 1, cur - 1].forEach(k => { const p = PHOTOS[(k + PHOTOS.length) % PHOTOS.length]; new Image().src = `assets/club/${p[0]}.jpg`; });
}
function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lbX').focus(); }
function close() { lb.hidden = true; document.body.style.overflow = ''; lastFocus?.focus(); }
masonry.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) open(+t.dataset.i); });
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

// ── roll call (players from the Edition 3.0 roster, crew from the organisers) ──
const chips = (list, cls = '') => list.map(([name, tag]) => `<span class="chip ${cls}"><b>${esc(name)}</b>${tag ? `<small>${esc(tag)}</small>` : ''}</span>`).join('');
const players = ROSTER.map(n => [n, '']);
const crew = ORGANISERS.map(o => [o.name, o.role === 'Organising Committee' ? 'Committee' : o.role]);
$('#rollPlayers').innerHTML = chips(players) + chips(players);            // doubled for a seamless loop
$('#rollCrew').innerHTML = chips(crew, 'crew') + chips(crew, 'crew') + chips(crew, 'crew') + chips(crew, 'crew');

// ── reveals ──
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
$$('.rv').forEach(el => io.observe(el));
requestAnimationFrame(() => $$('.up').forEach(el => el.classList.add('in')));

// ── counters ──
const fmt = n => n.toLocaleString('en-MY');
const cio = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    cio.unobserve(en.target);
    const el = en.target, to = +el.dataset.count;
    if (reduced) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1400;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: 0.6 });
$$('[data-count]').forEach(el => { el.textContent = '0'; cio.observe(el); });

// ── nav: solid after the hero, current section, mobile menu ──
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const links = $$('.links a');
const sio = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
['club', 'edition3', 'fame', 'gallery', 'family'].forEach(id => { const s = document.getElementById(id); if (s) sio.observe(s); });

const burger = $('#burger'), menu = $('#menu');
const setMenu = on => {
  burger.setAttribute('aria-expanded', on);
  menu.hidden = !on;
  document.body.style.overflow = on ? 'hidden' : '';
  nav.classList.toggle('solid', on || scrollY > 40);
};
burger.onclick = () => setMenu(menu.hidden);
menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

// ── hero: gentle parallax on the photo ──
if (!reduced) {
  const bg = $('.hero-bg');
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y < innerHeight * 1.2) bg.style.translate = `0 ${y * 0.25}px`;
  }, { passive: true });
}
