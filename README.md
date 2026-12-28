# Diabetes Learning Hub (salsbury.co.uk)

Static quiz site served at https://salsbury.co.uk.

- `public_html/` mirrors the live web root `/var/www/salsbury.co.uk/public_html`.
- Plain HTML/CSS/JS with no build step and no backend.
- `hub.js` is shared by every page. It saves progress (scores, streak, badges, daily challenge)
  in the browser's localStorage under `dlh-progress-v1` (nothing is sent to a server), recommends
  unplayed or low-scoring games at the end of each game, and holds the game list (`GAMES`).
  When adding a game, add it to `GAMES` in `hub.js`, add a card to `index.html`, and call
  `Hub.record(id, score, max)` and `Hub.renderNext(el, id)` when the game finishes.

## Pages

| File | Quiz |
|---|---|
| `index.html` | Hub page: animated CGM hero (mmol/L or mg/dL), progress, badges, daily challenges, "Growing up with Type 1" stages, section for diabetes teams |
| `do-i-have-diabetes-quiz.html`, `does-my-child-have-diabetes.html` | Diabetes signs quiz (adult or child), drawn by `check.js`. See "Diabetes signs quiz" below |
| `diabetes-training.html` | Five-step training built from existing games: 80% in each unlocks a printable certificate |
| `poster.html` | Printable A4 clinic poster with QR code (`qr.svg` links to `https://salsbury.co.uk/?qr=1`, so scans show in the access log) |
| `day-with-sam.html` | A Day with Sam: day-long glucose simulation for parents |
| `symptom-sorter.html` | Symptom Sorter: low / high / get help now, against the clock |
| `type1-food-groups-quiz.html` | Type 1 Diabetes Food Groups |
| `type1-parent-quiz.html` | Type 1 Diabetes Parent Skills |
| `hybrid-closed-loop-quiz.html` | Hybrid Closed Loop Diet & Exercise |
| `indian-food-quiz.html` | Asian Food Choices |
| `uk-gi-quiz.html` | Glycemic Sort (UK GI) |

## SEO

- Every page has a unique title, meta description, canonical URL, Open Graph/Twitter tags and
  JSON-LD (home: WebSite, ItemList, FAQPage; games: LearningResource + BreadcrumbList).
- `robots.txt` and `sitemap.xml` (update `lastmod` when pages change), `og-image.png` share card,
  favicons and `site.webmanifest`. `404.html` links back to the games.
- `deploy/apache/salsbury.co.uk-seo.inc` is included from the :443 vhost
  (`/etc/apache2/sites-available/salsbury.co.uk-le-ssl.conf`). It 301s `www.` and `/index.html`
  to `https://salsbury.co.uk/`, sets the 404 page and caching headers. The :80 vhost redirects
  straight to `https://salsbury.co.uk`.
- When `hub.js` changes, bump the `?v=` query on its script tags (it's cached for a day).

## Deploying

Copy the contents of `public_html/` to the live web root.

## A Day with Sam daily adventures

- `public_html/sam-days.js` stores 90 six-moment day manifests: 30 settings with three story paths, built from shared teaching templates. Individual lessons recur; complete day scenarios do not repeat within the 90-day cycle.
- The daily index uses the Europe/London calendar date, anchored on 4 October 2026, including daylight-saving changes. Everyone sees the same adventure. Replay uses today's date; a game already underway remains on its starting day.
- Daily best decision points are saved only on the device in `dlh-sam-daily-v1`. General progress continues through `Hub.record`.
- Glucose values are fictional independent checkpoints, not physiological predictions. The game reports readings in range rather than clinical time in range.
- Care feedback links to Diabetes UK and NHS guidance; insulin decisions refer to the child's agreed care plan.
- Run `node tests/sam-days.cjs` for the 90-day schedule, UK midnight/DST, content validation and 180 complete game-script runs.

## Website language selector

Every HTML page loads `language.js`. It adds a keyboard-accessible language menu with flags and native names for English (en), Urdu (ur), Somali (so), Arabic (ar), Farsi (fa), Portuguese (pt), Italian (it), and Swedish (sv). Non-English links open the current public page in Google's automatic website-translation view; English returns to the original site. No external translation resource loads until a link is selected. This is external machine translation, not built-in reviewed translations, and availability depends on Google Translate. Scores in a translated copy may use a separate browser origin. Bump the language.js version in all pages when updating it.

## Installable app and offline games

The compact header contains the logo and language menu; FAQ is a collapsible footer section. All pages load `pwa.js`, which registers `/sw.js` on the original site and offers a footer Install app action. Chromium's native install prompt is used when available; other browsers receive platform-specific instructions. The manifest defines the app identity, scope, standalone display and 192/512 pixel icons.

The service worker precaches public English game pages and local assets, and uses network-first retrieval with a cache fallback. External translation and guidance links still need an internet connection. Browser scores remain local. On each release bump the cache name in sw.js and keep ASSETS query versions aligned with HTML script versions. Run `node tests/pwa.cjs` for manifest and offline-cache checks.

## Showcase (2026-11)

`showcase.js` (homepage only) draws the illustrative CGM day in the hero, runs the "Growing up with Type 1" tabs and the scroll reveals. The unit choice is saved in localStorage `dlh-unit`. `language.js` now offers Portuguese (Brazil), Portuguese (Portugal) and Spanish as well.


## Diabetes signs quiz (2026-12-28)

`check.js` asks about the signs on the NHS type 1, type 2 and DKA pages and sends people to 999, NHS 111, a GP, or Diabetes UK's Know Your Risk tool.

- **It must only signpost.** MHRA guidance (Medical devices: software applications, Appendix 1) says software that only signposts to care is unlikely to be a medical device. Adding a likelihood, percentage, score, list of matching conditions or diagnosis could make it one. The Leicester risk score is copyright and may not be copied, so the quiz links to Diabetes UK's tool instead.
- "Not sure" counts as yes. Any of the 4 Ts in a child means help the same day.
- Answers are never saved or sent.
- `tests/check.cjs` walks every possible set of answers. Run it after any change, and recheck the NHS pages (last checked 28 December 2026).

## Shared styles and fonts

`site.css` holds the site's own copies of Fredoka and Nunito (nothing is loaded from Google Fonts), the "About this game" text and links row, and the quiz and training page styles.

## Tests

`for t in check sam-days pwa site; do node tests/$t.cjs; done`. `site.cjs` checks links between pages, titles, the sitemap and that every `?v=` version matches `sw.js`.
