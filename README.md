# JMX — Jonathan Mendoza portfolio

Premium 3D portfolio. Static HTML / CSS / JS — no build step. Upload the whole folder to GitHub Pages (or any static host) as-is.

## Folder structure

```
index.html  work.html  libre.html  dreamsculpt.html  north-city-roofing.html
automation.html  amazon.html  creative.html  about.html  contact.html
CNAME

css/
  global.css        shared design system: tokens, type, nav + mobile drawer, loader, cursor,
                    buttons, reveals, lightbox, video modal, Reed case study, gallery, CTA, footer
  home.css  work.css  libre.css  dreamsculpt.css  ncr.css  automation.css  amazon.css  creative.css  about.css  contact.css

js/
  global.js         shared behaviour: loader, smooth scroll, nav + mobile drawer, cursor, magnetic
                    buttons, split-text reveals, tilt, parallax, counters, lightbox, video modal, gallery
  data.js           portfolio data — HVAC / roofing / Garage Rooms creatives, website builds, highlights
  home.js  work.js  libre.js  dreamsculpt.js  ncr.js  automation.js  amazon.js  creative.js  about.js  contact.js

assets/
  brand/            logos + favicons
  logos/            tool logos (incl. Yelp)
  docs/             Precision Appliance Repair case study PDF
  video/            reels (H.264, 720p, web-optimised) + covers/
                    ncr/  North City Roofing series (720p) + covers/ + preview/ (7-second muted loops)
                    ds-hero.mp4  DreamSculpt hero film
  img/
    profile/        portrait
    builds/         desktop/ + mobile/ screenshots for every website build
    creative/       hvac/  roofing/ (new-set/, memes/)  garage-rooms/  reed/
    automation/     GHL / Zapier / Make screenshots + precision/
    libre/          LIBRE case study: site + workflow screenshots, 14b consent workflow, Make/Clover scenario, logo, emblem
    dreamsculpt/    DreamSculpt case study: desktop/mobile + 8 page screenshots, logo, monogram, partner seals
    ncr/            North City Roofing: thumbnail design, logo badge
    amazon/  proof/  social/
```

## What's on each page

| Page       | Sections (in order) · signature 3D / motion |
|------------|---------------------------------------------|
| Home       | Infinite portal-frames hero (Three.js) · 3D kinetic type ring · About · Four disciplines · Tools & platforms (tilted 3D deck, incl. Yelp) · Website builds (scroll-driven 3D browser stack + phone, 7 sites incl. IsaPlus + Lovesick) · Reed Brothers case · Creative orbit · Automation cover flow · Amazon card stack · Social system · CTA |
| LIBRE case | Tide hero + live “system pulse” log · drag-to-compare before/after · scroll-pinned isometric stack (7 layers) · device duo + EN/ES flip card · Laura chat simulation that fires her actions · 161→5 countdown + flip calendars · pinned pipeline with a travelling patient card · workflow map with folder filters · consent fan · Clover → Make → GHL wire · drawn timeline |
| Work       | Rotating gallery wall · Website builds (hover-to-expand) · Reed case · Creative library · Automation · Amazon |
| Automation | Live workflow graph · Precision Appliance case study (scroll-assembled 3D screenshots, tilting stats, 3D journey) · GHL workflows · Voice AI · Zaps · Make |
| Creative   | Parallax hero · Reed Brothers case (first) · 5 auto-playing video reels in 3D cover flow · Ignite Agency Garage Rooms scroll-fanned 3D deck · Horizontal scroll gallery · Full library (HVAC / Roofing / Garage Rooms) |
| About      | 3D portrait · Story · Experience (current + previous roles) · Client feedback |
| Contact    | Glass service cube · WhatsApp / email / phone / LinkedIn / Instagram · Inquiry form |

Libraries (CDN): Lenis 1.1.13 (smooth scroll), Three.js r128 (home hero only).
No WebGL → CSS fallback. Reduced motion → animations off, videos stay paused on their covers.

## Editing content

- Creatives, website builds and homepage highlights live in `js/data.js`.
- To add a website build: drop a desktop screenshot in `assets/img/builds/desktop/`, a mobile one in `assets/img/builds/mobile/`, and add an entry to `builds` in `js/data.js` (it appears on Home and Work automatically).
- To add a reel: put the `.mp4` in `assets/video/` and its cover in `assets/video/covers/`, then copy one `.reel` block in `creative.html`. Keep videos ~720p H.264 so they autoplay smoothly.
- LIBRE appears in: `libre.html` (full case study), `js/data.js` (first website build + 2 automation highlights), the Home iris-reveal teaser, the Work featured section, the Automation folder rail and the About timeline. Update all of them if the numbers change (26 workflows, 38 pages, 5 calendars).
- The Reed Brothers case-study markup appears on Home, Work and Creative — edit all three if numbers change.

## v2 · December 2026 update

- **Top bar** on every page (inside the nav): open-to-projects status, a rotating case-study ticker, email and the WhatsApp number **+63 956 978 4942**. It folds away once you scroll.
- **Case Studies dropdown** in the nav (01 LIBRE · 02 DreamSculpt · 03 North City Roofing); the mobile menu shows the three as cards at the top.
- **Home**: Case studies section right after the hero (01 LIBRE featured first, then 02 and 03), then the North City Roofing video shelf (6 new reels, previews auto-play, tap to watch with sound).
- **dreamsculpt.html (02)**: gold film hero with dust, live countdown to the Jan 15, 2027 masterclass, scroll-drawn brief, curtain-reveal devices, pinned 8-page strip, 22-step dial, 10-stage snake pipeline with a travelling student, AI Natalie call simulation, 2027 flip-board with filters, upgrade-credit coin, student portal, turning partner seals, timeline.
- **north-city-roofing.html (03)**: rain + lightning hero with a shuffling phone fan, cinema with venetian-blind transitions between the 6 new videos, California city-test map, render pipeline, thumbnail scan with callouts, film-strip of earlier reels, three-speed static wall.
- **libre.html (01)**: new interactive consent console (22 treatments, workflow 14b), Clover → Make → GHL module chain + live scenario screenshot, client words from Dr. Thomas, updated timeline, W26 live.
- **Work / Automation / Creative / About** updated with the new case studies, DreamSculpt workflows, the Clover scenario, 6 new reels and new experience entries.
- Reels: only the 5 reels nearest the front play; new reels use light 7-second previews and load the full video only when opened.
