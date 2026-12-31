# Tehillah Travels Website

Static, single-page website for **Tehillah Travels** and **Kakyeera Farm Lodge** — Lake Kakyeera Peninsula, South Western Uganda.

- **Staging URL:** https://alijinie.github.io/tehillah-travels/
- **Repository:** https://github.com/Alijinie/tehillah-travels
- **No build step:** plain HTML, Tailwind Play CDN, custom CSS and vanilla JavaScript.

## Pages and Features

The site is a single-page app with four hash-routed tabs:

| Tab | Hash | Highlights |
| --- | --- | --- |
| Home | `#home` | Hero carousel, lodge overview, safari adventures, experiences, testimonials |
| Lodge | `#lodge` | Cottages, wildlife, dining, farm experiences, unique experiences, filterable gallery |
| Safaris & Treks | `#safaris` | Searchable/filterable safari packages, Rwenzori trekking routes |
| About & Contact | `#about` | Story, mission/vision, values, contact details, enquiry form |

Other features:

- Booking modal with WhatsApp or email submission; no backend or payment collection.
- Enquiry form that opens WhatsApp or the visitor's email app with a pre-filled message.
- Safari search/category filters and 15-image gallery with lightbox and keyboard controls.
- Mobile drawer, fixed mobile bottom navigation, floating WhatsApp button.
- Staging SEO metadata, Open Graph/Twitter tags, JSON-LD `TravelAgency` schema.
- Static `404.html` that redirects known legacy routes to the matching hash route.

## Project Structure

```text
.
├── index.html                  # All page markup, styles config, modals and scripts
├── 404.html                    # Branded not-found page + legacy path redirects
├── favicon.svg                 # Temporary TT favicon
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/custom.css          # Custom utilities, sheets, drawer, gallery, buttons
│   ├── js/data.js              # Safari packages, Rwenzori routes, gallery items
│   ├── js/app.js               # Routing, sliders, modals, forms, filters, lightbox
│   ├── images/                 # Downloaded real imagery used across the site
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

- **Safari packages, Rwenzori routes and gallery items:** edit `assets/js/data.js` (`window.TEHILLAH_DATA`). Keep `id`, `category`, image paths and array order consistent; cards, filters, modals and gallery render from this file.
- **Page copy, anchors and contact details:** edit `index.html`.
- **Phones, WhatsApp number and email:** contact data is repeated in `assets/js/app.js` (`CONTACT`), `index.html` (links/labels), `404.html` and the SEO/JSON-LD block. Update every occurrence if the numbers change.
- **Social links:** the footer has three placeholder social anchors (Facebook, Instagram, X/Twitter) with `href="#"` and `data-placeholder-social="..."`. In the current build, clicking them opens a "coming soon" toast. Replace `href` with the real profile URL and **remove** the `data-placeholder-social` attribute so the click handler no longer intercepts it.
- **Contact details to confirm:** `+256 774 147 056` (WhatsApp/phone), `info@tehillahtravels.com`, Kakyeera Farm Lodge, Lake Kakyeera Peninsula, South Western Uganda.

## Forms

There is no server-side form handler. Both forms validate in the browser and then:

- **WhatsApp:** opens `https://wa.me/256774147056` with the composed message.
- **Email:** opens a `mailto:info@tehillahtravels.com` compose window.

To connect a real backend or form service later, replace the logic in `submitBooking()` and `submitEnquiry()` in `assets/js/app.js` (roughly the booking/enquiry section).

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
