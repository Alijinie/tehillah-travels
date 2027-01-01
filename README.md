# Nshara Bay Resort Website

Static, single-page website for **Nshara Bay Resort** — a working farm and lakeside retreat on the Lake Kakyeera Peninsula, South Western Uganda — presented in partnership with **Tehillah Travels**, which arranges safaris and Rwenzori treks.

- **Staging URL:** https://alijinie.github.io/tehillah-travels/
- **Repository:** https://github.com/Alijinie/tehillah-travels
- **No build step:** plain HTML, Tailwind Play CDN, custom CSS and vanilla JavaScript.

## Pages and Features

The site is a single-page app with four hash-routed page chapters. The root URL defaults to **Nshara Bay Resort** (`#lodge`); explicit `#home` links still open Adventure.

| Tab | Hash | Highlights |
| --- | --- | --- |
| Nshara Bay Resort | `#lodge` | Cottages, wildlife, dining, farm experiences, unique experiences, filterable gallery, manager welcome teaser, cottage availability request dialog |
| Trips by Tehillah | `#safaris` | Searchable/filterable safari packages and Rwenzori trekking routes (internal Packages / Rwenzori tabs), plus a shared Safari Field Guide with weather, animal facts and conservation FAQs |
| Adventure | `#home` | Hero carousel, interactive expedition atlas, Amazing Uganda facts, FAQ |
| About & Contact | `#about` | Word from the Manager, story, mission/vision, values, contact details, enquiry form |

Other features:

- Nshara Bay Resort availability-request dialog with optional flexible dates, guest/cottage preference checks, a stable request reference, WhatsApp/email handoff and copy fallback; no backend, instant confirmation or payment collection. Booking aliases `#booking`, `#book-lodge`, `#lodge-booking`, `#check-availability` and `#availability` open the dialog on `#lodge`.
- Enquiry form that opens WhatsApp or the visitor's email app with a pre-filled message.
- Safari search/category filters and 23-image Nshara Bay Resort gallery (including farm-life photos) with lightbox and keyboard controls.
- Desktop page tabs and a fixed mobile dock, plus a premium full-screen hamburger menu (page image previews, quick links, concierge contact, My Trip handoff, swipe-to-dismiss, Escape/cancel handling and focus return).
- Native `<dialog>` menu and ARIA tabs with keyboard support; route changes update the title, meta description, focus target and screen-reader announcement. Deep links, aliases, back/forward and manual scroll restoration are handled by the router in `index.html`.
- Route transitions use the View Transitions API with a reduced-motion-aware fallback. Without JavaScript, all four chapters, both Safari views and the enquiry form remain visible; the menu button and dock stay hidden.
- Staging SEO metadata, Open Graph/Twitter tags, JSON-LD `TravelAgency` schema.
- Static `404.html` that redirects known legacy routes to the matching hash route.
- Adventure includes “Uganda, Beyond the Guidebook” fact cards (`#uganda-facts`, aliases `#facts`) that open an accessible native `<dialog>` detail modal with a relevant photo, caption/credit, expanded story, field notes, source link and related-safari CTA. The modal closes on its button, Escape, backdrop click, CTA activation or route change, and returns focus to the card that opened it. Without JavaScript, each card remains a functional link to its related section. A native `<details>`/`<summary>` FAQ (`#faq`, aliases `#faqs`) sits below the cards; both are linked from the menu quick links and registered in the router, and FAQ items allow multiple open panels and support keyboard toggling and deep links.
- Shared **Safari Field Guide** below both Safari views (inside `#safaris`): a live Uganda rain-forecast embed from Windy (`#uganda-weather`, aliases `#safari-weather`) with a seasonal comparison and external full-forecast link; six photo-led **Animal Facts** cards (`#animal-facts`) for the mountain gorilla, shoebill, tree-climbing lions, chimpanzee, hippopotamus and plains zebra. The cards reuse the Adventure `#fact-modal`, its focus handling and CTA-to-route behaviour, with copy, images, credits and CTAs stored in `ANIMAL_FACTS`. Without JavaScript they remain ordinary links to the relevant safari, lodge or enquiry section. Below them, an eight-question native `<details>` FAQ (`#safari-faq`, alias `#park-faq`) covers protected-area types, UWA’s park/reserve network, itinerary parks, permits, wildlife locations, community conservancies, park rules and conservation funding. All three sections are anchored for deep links (`#uganda-weather`, `#animal-facts`, `#safari-faq` with the aliases above), show in both Packages and Rwenzori views, and offset scroll targets for the sticky header and Safari switch bar.
- Interactive Leaflet expedition atlas on Adventure (`#expedition-map-section`) with nine Uganda waypoints, circuit filters (All Destinations, Western Circuit, 12-Day Grand Safari, Lake Victoria Day Trips), sidebar fly-to, three basemaps (Terrain, Night, Satellite), and popup actions for the lodge, safari dossiers, Rwenzori treks and WhatsApp enquiries. It is initialized lazily by `assets/js/map.js` when Adventure becomes visible, so direct deep links to other chapters do not create a zero-size map. The Night basemap uses CARTO raster tiles and requires the client-side API key configured as `CARTO_API_KEY` at the top of `assets/js/map.js`; use a separate key restricted to `localhost`/`127.0.0.1` for local testing, and restrict the production key to the deployed site host in the CARTO dashboard. Keep the CARTO and OpenStreetMap attribution visible. Map tiles require JavaScript and an internet connection.

## Project Structure

```text
.
├── index.html                  # Page markup, inline styles, modals, router, menu and scripts
├── 404.html                    # Branded not-found page + legacy path redirects
├── favicon.svg                 # Temporary TT favicon
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/custom.css          # Custom utilities, sheets, drawer, gallery, buttons
│   ├── js/data.js              # Safari packages, Rwenzori routes, gallery items, lodge booking config
│   ├── js/map.js               # Lazy-initialized Leaflet expedition atlas
│   ├── js/app.js               # Legacy/dormant helpers used by index1.html only
│   ├── images/                 # Site imagery, including nshara/ owner-supplied lodge photos and manager portrait
│   └── placeholders/           # Branded SVGs for missing original photos
└── README.md
```

## Run Locally

From the project root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Use a local server rather than opening `index.html` directly so relative asset paths resolve consistently.

## Editing Content

- **Safari packages, Rwenzori routes and gallery items:** edit `assets/js/data.js` (`window.TEHILLAH_DATA`). Keep `id`, `category`, image paths and array order consistent; cards, filters, modals and gallery render from this file. The gallery uses `wildlife`, `farm`, `accommodation` and `scenery` categories, and the “All” count is populated from the array length.
- **Nshara Bay Resort availability request:** configured by the `lodge` object in `assets/js/data.js` (`whatsapp`, `email`, `minNights`, `maxNights`, `maxGuests`, `rateNote`, `transferNote` and `roomPreferences`). The active dialog markup, validation, summary, WhatsApp/email/copy handoff and route aliases are inline in `index.html`. Preferences restore from `localStorage` key `nshara-lodge-stay-v1` and store only non-sensitive stay fields (dates, flexibility, guests, cottage preference, transfer interest) — never contact details or notes. There is no online payment or instant confirmation; rates are confirmed with availability.
- **Page copy, anchors, routing aliases, menu and contact details:** edit `index.html`.
- **Nshara Bay Resort photos & manager welcome:** owner-supplied photos live in `assets/images/nshara/` (`manager.jpg` is the portrait used in the “Word from the Manager” section on About and its teaser on the Resort page; the other files are the farm, lake, herd and lodge-exterior gallery images). The manager message and signature are static markup inside `#manager-word` on the About page. Update the manager copy and photo alt text together if they change.
- **Amazing Uganda facts:** card summaries and no-JavaScript links live inside `#uganda-facts` on Adventure. Expanded modal copy lives in the `FACTS` object in the inline script near the end of `index.html`; each card's `data-fact` key must match a `FACTS` entry, including its `image`, `imageAlt`, optional `credit`, and `cta`. Update Uganda Wildlife Authority figures in both places, and keep each CTA aligned with the related package anchors.
- **FAQ:** static markup lives inside `#faq` on Adventure. Keep FAQ answers aligned with package durations, Rwenzori grades, transfer arrangements and booking terms elsewhere in the site.
- **Safari Field Guide weather:** markup and iframe URL live in `#uganda-weather` inside `#safaris`. The live map is a third-party Windy embed and needs an internet connection; update the iframe coordinates/overlay and the matching `windy.com` fallback link together. Seasonal notes sit alongside it and should stay consistent with the Uganda climate description and safari itineraries. If Windy is unavailable, the external link remains usable.
- **Safari Animal Facts:** card markup lives in `#animal-facts`; expanded copy lives in the `ANIMAL_FACTS` object in the inline script near the end of `index.html`. Each card’s `data-animal` key must match an `ANIMAL_FACTS` entry, including `title`, `image`, `imageAlt`, `href`, `cta`, and the optional `credit` fields. Cards and modals share the existing `enhanceCards()` / `openFact()` flow with Adventure facts. The mountain gorilla image credit (Thomas Fuhrmann, CC BY-SA 4.0) must stay visible in both places; other animal cards reuse existing local photography with no new downloads.
- **Safari FAQ:** static markup lives inside `#safari-faq` and covers parks, reserves, conservation areas, permits, wildlife, community conservancies, visitor rules and conservation funding. Keep it aligned with current Uganda Wildlife Authority figures and the itinerary descriptions in `assets/js/data.js`; do not add exact permit prices, visa, health or medical advice unless those details are verified and maintained. The shared sections are visible in both Packages and Rwenzori views, so update them in one place rather than duplicating them per view.
- **Phones, WhatsApp number and email:** contact data is repeated in `assets/js/app.js` (`CONTACT`), `index.html` (links/labels), `404.html` and the SEO/JSON-LD block. Update every occurrence if the numbers change.
- **Social links:** the footer has three placeholder social anchors (Facebook, Instagram, X/Twitter) with `href="#"` and `data-placeholder-social="..."`. In the current build, clicking them opens a "coming soon" toast. Replace `href` with the real profile URL and **remove** the `data-placeholder-social` attribute so the click handler no longer intercepts it.
- **Contact details to confirm:** `+256 774 147 056` (WhatsApp/phone), `info@tehillahtravels.com`, Nshara Bay Resort, Lake Kakyeera Peninsula, South Western Uganda.

## Forms

There is no server-side form handler. The active forms validate in the browser and hand off a pre-filled message:

- **Nshara Bay Resort availability request:** the native `<dialog id="lodge-booking-dialog">` in `index.html` validates stay dates (unless “I’m flexible on dates” is selected), guest limits and contact details, then lets the visitor send via `https://wa.me/256774147056` or `mailto:info@tehillahtravels.com`, or copy the request text. The status message makes clear nothing is sent until the visitor presses Send in WhatsApp or their email app. Rates are confirmed with availability and no payment is taken online. The dialog opens from the Resort CTA, the booking route aliases, or the direct-WhatsApp fallback when JavaScript is unavailable.
- **Custom expedition enquiry:** the About form opens WhatsApp or the visitor’s email app with a pre-filled message.
- **Dormant legacy forms:** `submitBooking()` and `submitEnquiry()` in `assets/js/app.js` belong to `index1.html` and are not loaded by the active `index.html`. Replace the active inline logic when connecting a real backend or form service.

## Missing Assets and Placeholders

The following original image slots were not available in the downloaded asset set. Branded SVG fallbacks were generated in `assets/placeholders/`. The current page build uses real downloaded photography instead; the SVGs remain available for future replacement or documentation.

| Original asset | Status | Available replacement |
| --- | --- | --- |
| `assets/images/hero-bg-2.jpg` | Not available | `assets/placeholders/hero-bg-2.svg` |
| `assets/images/lodge/hero-bg.jpg` | Not available | `assets/placeholders/lodge-hero-bg.svg` |
| `assets/images/kakyeera-farm-lodge-LODGE.jpg` | Not available | `assets/placeholders/kakyeera-farm-lodge-LODGE.svg` |
| `assets/images/kakyeera-farm-lodge-SUNSET.jpg` | Not available | `assets/placeholders/kakyeera-farm-lodge-SUNSET.svg` |
| `assets/images/kakyeera-farm-lodge-ZEBRAS.jpg` | Not available | `assets/placeholders/kakyeera-farm-lodge-ZEBRAS.svg` |
| `assets/images/experiences/600x800/kakyeera-farm-lodge-wildlife.jpg` | Not available | `assets/placeholders/kakyeera-farm-lodge-wildlife.svg` |
| `assets/images/experiences/600x800/kakyeera-farm-lodge-farm-life.jpg` | Not available | `assets/placeholders/kakyeera-farm-lodge-farm-life.svg` |
| `assets/logo.png` | Not available | `favicon.svg` (temporary TT mark) |

Replace `favicon.svg` with the owner's final logo when supplied.

## Content and Asset Notes for Owner Confirmation

- **Years in business:** the original site mixes "Established 2010" with "14+ years". This build consistently uses **"14+ Years"**. Choose the accurate wording and update `index.html`; the current year is 2026, so "Established 2010" should be updated consistently if preferred.
- **Location:** the original site references both Mbarara and Lyantonde. This build uses **"Lyantonde / Masaka–Mbarara Highway"** and "Lake Kakyeera Peninsula, South Western Uganda". Confirm the address and directions.
- **Typos/link fixes applied:** "Experiences ultimate comfort" → "Experience ultimate comfort"; "Escape to nature and experiences the wild" → "experience the wild"; "Rwenzori turraco" → "Rwenzori Turaco". Broken legacy links are handled through hash aliases and `404.html`.
- **Imagery:** images were downloaded from the original site. Confirm rights and replace with higher-resolution originals where available.
- **Social and domain:** add final social URLs and, when going live on a custom domain, add a `CNAME` file and update the canonical/OG/Twitter/JSON-LD/sitemap/robots URLs in `index.html`, `sitemap.xml` and `robots.txt`.

## Image Credits

These images used by the Amazing Uganda Facts and Safari Animal Facts modals were sourced from Wikimedia Commons under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The modal displays the cropped image with its author and license credit; retain that attribution and license when reusing the files.

| Local file | Subject | Author | Source | License | Changes |
| --- | --- | --- | --- | --- | --- |
| `assets/images/facts/mountain-gorilla-bwindi.jpg` | A mountain gorilla in Bwindi Impenetrable | Thomas Fuhrmann | <https://commons.wikimedia.org/wiki/File:A_Mountain_gorilla_(Gorilla_beringei_beringei)_in_Bwindi_Impenetrable_02.jpg> | CC BY-SA 4.0 | Cropped for display |
| `assets/images/facts/murchison-falls-nile.jpg` | Murchison Falls on the Victoria Nile | Jedesto | <https://commons.wikimedia.org/wiki/File:Murchison_Falls_(19615).jpg> | CC BY-SA 4.0 | Cropped for display |

## Deploying to GitHub Pages

The repository is intended to be published from the `main` branch root.

```bash
git init
git add .
git commit -m "Launch Tehillah Travels website"
git branch -M main
gh repo create Alijinie/tehillah-travels --public --source=. --remote=origin --push
gh api -X POST repos/Alijinie/tehillah-travels/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

Then verify:

- https://alijinie.github.io/tehillah-travels/
- https://alijinie.github.io/tehillah-travels/404.html
- Legacy-style URLs such as `/tehillah-travels/lodge` and `/tehillah-travels/experiences#wildlife`

GitHub Pages can take a few minutes to publish after the first push.

## Custom Domain Checklist

1. Add a `CNAME` file at the repository root with the custom domain.
2. Configure the DNS record with the domain registrar.
3. Update canonical, Open Graph, Twitter and JSON-LD URLs in `index.html`.
4. Update `sitemap.xml` and the `Sitemap:` line in `robots.txt`.
5. Check that `404.html` base-path detection works at the domain root (it supports `/` and project subpaths; adjust if hosting under a different subpath).
