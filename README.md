<p align="center"><img src=".github/social-preview.png" alt="Pemberani Tournament · Edition 3.0" width="760"></p>

# Pemberani Badminton Club

The club website, with the Pemberani Badminton Tournament inside it: results, champions, photos, e-certificates,
live scoring and the archives of every edition.
Live at **https://pemberanibc.github.io/**. Static site for GitHub Pages, with Firebase Realtime Database for live scoring. No build step and no frameworks:
plain HTML, CSS and JavaScript modules.

**Edition 3.0:** Saturday 5 December 2026 · 10 AM – 5 PM · Andalas Sports Complex · Courts C4 and C5.

The Edition 3.0 page and the Match Centre have an **EN / BM** switch at the top. The choice is remembered on that phone, and phones set to Malay open in BM.

| Page | Who uses it |
| --- | --- |
| [`/`](https://pemberanibc.github.io/) | Everyone: the club homepage in BM or English (switch at the top): the captain's words, values, the club in numbers, champions of every edition, photo gallery, roll call of players and crew, archive links |
| [`/cert/`](https://pemberanibc.github.io/cert/) | Players and organisers: Edition 3.0 e-certificates |
| [`/edition3/`](https://pemberanibc.github.io/edition3/) | The Edition 3.0 tournament page, kept as an archive (banner at the top links back to the club site) |
| [`/live/`](https://pemberanibc.github.io/live/) | The Match Centre (Edition 3.0 results): live courts, latest results, match of the day, fixtures, standings with the qualification race, bracket and pairs. Share this on the day |
| [`/score/`](https://pemberanibc.github.io/score/) | Umpires and committee: tap-to-score console (sign-in required) |
| [`/draw/`](https://pemberanibc.github.io/draw/) | The live group draw, run from a phone. See `draw/README.md` |
| [`/edition2/`](https://pemberanibc.github.io/edition2/) | Edition 2.0 site, kept as an archive |
| [`/edition1/`](https://pemberanibc.github.io/edition1/) | Edition 1.0, the first tournament site, kept as a read-only archive |

Old links (`live.html`, `score.html`, `cert.html`) still work: `404.html` sends them to the new address (`cert.html` → `/cert/`).

## Files

```
index.html              home page: the club (css/club.css, js/club.js, photos in assets/club/); every text comes as a lang="ms" / lang="en" pair; opens with a short crest animation once per visit (skipped for reduced motion and #section links)
edition3/               Edition 3.0 tournament page (archive; uses css/e3.css and js/e3/)
404.html                "page not found", and redirects for old links
live/                   Match Centre
score/                  scorer console (sign-in)
draw/                   live group draw (own README)
edition2/               Edition 2.0 archive: its own pages, code, styles and assets
edition1/               Edition 1.0 archive: one page, reads the saved results, never writes
edition2/cert.html      "Edition 2.0 certificates are closed" notice, links to /cert/
cert/                   Edition 3.0 e-certificate generator (page, script, backgrounds, fonts, jsPDF)
tools/cert/             design + build script for the certificate backgrounds (not part of the live site)

css/e3.css              Edition 3.0 styling
css/score.css           scorer console styling
js/config.js            ← dates, pairs, groups, rules, prizes, photos. Edit this one.
js/e3/                  campaign page, Match Centre, animations, EN / BM text
js/logic.js             scoring rules, standings, bracket
js/store.js             Firebase / demo data layer
js/score.js             scorer console behaviour
js/firebase-config.js   Firebase web config (public by design, see Security)
assets/                 crest.png and icon.png (shared by every page)
assets/e3/              Edition 3.0 tournament page photos and its link-preview image (og.jpg)
assets/club/            club homepage photos (full size + sm/ thumbnails) and its link-preview image (og.jpg)

firebase/               recommended database security rules (own README)
tools/draw-film/        source of the group-draw video; not part of the website (own README)
.github/                repository branding: avatar.png and social-preview.png (not published)
```

Everything in this repository is published by GitHub Pages, including `tools/`. Keep anything private out of it.

## Try it without Firebase

- `/?demo` or `/live/?demo`: empty tournament. Scores are kept in this browser only.
- `/?demo=sim`: fills in simulated results (all group matches, quarter-finals, a live semi-final)
  so you can see standings, bracket and scoreboards working. Clear site data to reset.
- Open `/score/?demo` in another tab and score a rally: the other tab updates instantly.

To preview locally, run this from the project folder and open http://localhost:8765/?demo=sim:

```bash
python3 -m http.server 8765
```

## Players and pots

`POTS` in `js/config.js` holds the 24 players. Pot A is the nine past podium finishers, each with
their titles (`[place, edition]`, e.g. `[1, '2.0']` = Edition 2.0 champion); Pot B is everyone else.
The pots are only used to draw the pairs. The tournament groups (A and B, six pairs each) come from the draw.

## Match-day features

- **Phone tab bar** (Live, Fixtures, Table, Bracket, Players) on both pages, plus quick buttons in the hero.
- **Latest results** strip in the Match Centre.
- **Standings:** top four in gold, 5th and 6th dimmed, ▲▼ arrows for 8 seconds when a result changes the order, and any row opens that pair's match history.
- **Qualification race** under each table: wins, losses and matches left for every pair, the current 4th-place line, and
  Qualified / In the race / Eliminated. A pair is only marked qualified or eliminated when it is mathematically certain;
  once the group is finished, the final table (with tiebreaks) decides.
- **Match of the day** and highlight cards (closest finish, biggest comeback, longest match, biggest win), worked out from the
  rally-by-rally scores the scorers enter. Each card shows a different match when there are enough to choose from.
- **Champion announcement** appears automatically at the top of both pages when the final is scored.

## Before the day: what to update in `js/config.js`

1. **The draw.** Done: the live draw on 20 November 2026 is in `GROUPS` and `DRAW_CONFIRMED = true`. Pair numbers
   1–6 follow the order each pair was drawn into its group and decide the order of play (`GROUP_ORDER`). Keep the
   `id`s as they are (`g1p1`…`g1p6` for Group A, `g2p1`…`g2p6` for Group B); scores are stored against them.
   Player changes on 28 November 2026: Awie replaces Satbeer (pair B1, now Nizam & Awie; Awie is in Pot A as Edition 1.0
   third place) and Raub replaces Adian (pair B5, now Raub & Pok). Scores are stored by pair id, so nothing else changes.
2. **Knockout rules.** The captain said "15 points, best of 3". The config assumes win by 2, capped at 21
   (`knockout: { bestOf: 3, target: 15, deuce: true, cap: 21 }`). Change `cap` or `deuce` if the captain decides otherwise.
3. **Prize amounts.** Update the Rewards text in `index.html` (English) and the `pz.cash` line in `js/e3/i18n.js` (BM).
4. **Photos.** Upload them to `assets/e3/` using these names, then list them in `PHOTOS`:

   | File | Where it shows | Best shape |
   | --- | --- | --- |
   | `hero.jpg` | Full-screen opening, behind the title | Landscape, action, subject on the right |
   | `story-1.jpg`, `story-2.jpg`, `story-3.jpg` | Behind "This is not just a game" lines | Landscape or portrait, dramatic |
   | `champions-e2.jpg` | Defending champions (Muizz & Daus) | Portrait (4:5) |
   | `gallery-01.jpg` … `gallery-16.jpg` | Drag-to-scroll gallery (set `GALLERY_COUNT`) | Any |

   Example: `export const PHOTOS = ['hero', 'champions-e2'];` and `export const GALLERY_COUNT = 9;`
   Phone photos are fine. Keep each under about 500 KB (long side about 2000 px). The site greys and darkens them to fit the look.

## Firebase

Edition 3.0 stores scores and the live draw under `/pt3`; Edition 2.0 results under `/pt2` stay untouched.
The database rules this site needs are in [`firebase/database.rules.json`](firebase/database.rules.json), with
instructions in [`firebase/README.md`](firebase/README.md). They are applied in the Firebase console, not from GitHub.
Scorer accounts and the `admins` list from Edition 2.0 keep working.

If Firebase can't be reached, the pages fall back to demo mode and show a yellow "Demo" badge, so a broken connection is visible.

## On the day

- **Share https://pemberanibc.github.io/live/** in the WhatsApp group. It loads fast and goes straight to the scores.
- **Umpires** open https://pemberanibc.github.io/score/, sign in, and pick their court (**C4 · Group A** or **C5 · Group B**). Tap **Start**,
  choose who serves, then tap a team's panel for every rally. Groups stop at 21; knockouts are best of three to 15.
  **Undo** reverses the last rally, even after a match has ended.
- **Knockouts fill themselves** once both groups are done (top 4 cross over: A1 v B4, B2 v A3, B1 v A4, A2 v B3).
  For a tie that needs a committee decision, use **Committee tools → Knockout draw overrides**.
- **Wrong result?** **Committee tools → Correct a result** resets a match so it can be rescored.

## Design notes

- Scroll animations use CSS `position: sticky` and one small scroll handler, with no animation library, so it stays smooth on cheaper phones.
- Visitors with "Reduce Motion" switched on get gentle fades instead of movement, and the statement lines are shown one after another.
- Any new text needs a BM version: add a `data-i18n` key in the HTML and the translation in `js/e3/i18n.js`.

## E-certificates

[`/cert/`](https://pemberanibc.github.io/cert/) is the Edition 3.0 generator. Players type their name, pick their pair
and download a PDF (A4 landscape) or an image; everything is drawn in the browser.

- **Which certificate.** `AWARDS` at the top of `cert/js/cert.js` maps the podium pairs to `champions`, `runners-up`
  and `third`; every other pair gets `participation`. Pairs come from `GROUPS` in `js/config.js`.
- **Organisers.** `ORGANISERS` in `js/config.js` lists the committee (and the head judge). They appear under
  "Organisers" in the same dropdown and get a Certificate of Appreciation (`organiser` or `head-judge`) with their role
  printed where a player's pair goes. Organisers who played can download both.
- **Backgrounds.** `cert/assets/bg/{participation,champions,runners-up,third,organiser,head-judge}.jpg` (3508 × 2480, 300 dpi) are rendered
  from `tools/cert/template.html`. To change the wording, signatory or design, edit the template and run
  `node tools/cert/build.cjs` (needs Playwright with Chromium, and ffmpeg). The name and pair are drawn on top by
  `cert/js/cert.js`; their positions (`NAME`, `PAIR`) must match the template.
- **Who downloaded.** Each download adds `{ name, pair, kind, format, at }` to `certLog3` in Firebase (`CERT_LOG` in
  `js/config.js`). Admins see it live at the top of the scorer console (`/score/`), grouped by pair, and can download
  it as CSV. The rules must allow it: publish `firebase/database.rules.json` (see `firebase/README.md`).
  Edition 2.0 entries stay in `certLog`, which is closed.
- **Try it without Firebase.** `/cert/?demo` logs to the browser instead, and `/score/?demo` shows that log.

## Security

The site is public and has no server of its own, so its safety rests on the Firebase settings. Checklist:

- **Database rules.** Publish the rules in `firebase/` (see its README). Public visitors can read scores; only admins
  can change them; the certificate log only accepts well-formed new entries; the old family-night scores are closed.
- **Firebase web config is not a secret.** `js/firebase-config.js` has to be in the page for the site to work. Access
  is controlled by the rules above. To stop the key being reused elsewhere, restrict it in
  [Google Cloud → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials?project=pemberani-badminton):
  *Website restrictions* → `pemberanibc.github.io/*` (add `localhost` while testing).
- **Scorer accounts.** In Firebase → **Authentication → Settings**: turn off *User actions → Enable create (sign-up)*
  so nobody can make their own account (the committee adds scorers under **Users**), keep *Email enumeration protection*
  on, and remove unused entries under *Authorized domains*. Delete scorer accounts nobody uses any more, and remove
  their uid from `admins`.
- **GitHub.** Turn on two-factor authentication for every account with write access. In the repository settings:
  *Pages → Enforce HTTPS*; *Code security → Secret scanning* and *Push protection*; and a branch rule on `main`
  that requires a pull request, so nothing reaches the live site by accident.
- **Never commit** passwords, admin emails, phone numbers or private photos: everything here is public, and removing a
  file later does not remove it from the git history.

