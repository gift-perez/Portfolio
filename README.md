# Gift Moses Perez — Portfolio

A lightweight, responsive portfolio website built with plain HTML, CSS, and JavaScript. It showcases ABIIO SHOP, the Intelligent Ube Triage System, and IsKonek, with links to their live deployments and (where public) source repositories.

Project screenshots are stored by project under `assets/projects/`:

- `abiio-shop/home.png` — ABIIO SHOP homepage
- `abiio-shop/features/product-page.png` — Product Page
- `abiio-shop/features/checkout.mp4` — Checkout (video)
- `abiio-shop/features/admin-dashboard.png` — Admin Dashboard
- `uberated/home.png` — UbeRated homepage
- `uberated/features/grading-terminal.png` — Grading Terminal
- `uberated/features/inventory-ledger.png` — Inventory Ledger
- `uberated/features/marketplace.png` — Marketplace
- `iskonek/logo.png` — IsKonek logo (used as the card image)
- `iskonek/features/job-posting.mp4` — Job Postings (video)
- `iskonek/features/alumni-profile.png` — Profile Pages
- `iskonek/features/communications-figma.png` — Communications design (Figma)

The feature PNGs are transparent placeholders. Replace each file with its screenshot using the same filename; the portfolio will show it after a reload.

The two `.mp4` walkthroughs don't ship with the site: add each file at its path above. Until a file exists, its card shows a placeholder. Clips download only when scrolled into view, autoplay muted while visible, and show play controls instead for visitors who prefer reduced motion. Keep each clip short (ideally under 15 s), silent, and 1280px wide; a few MB is fine. Record a tight area (the browser window, zoomed in) so the UI stays readable at card size:

```
ffmpeg -i raw.mp4 -vf "scale=1280:-2:flags=lanczos,fps=30" -an -c:v libx264 -crf 20 -preset slow -pix_fmt yuv420p -movflags +faststart checkout.mp4
```

### Profile, CV, and contact placeholders

- `assets/profile.jpg`: your portrait for the hero card. `assets/profile_2.jpg`: the About card photo, pre-cropped to that card's wide shape (1600×925) and centred on your face. Until the file exists, the cards show a placeholder.
- `assets/cv.pdf`: your CV. Until the file exists, the hero's "View CV" button reads "CV coming soon" and is disabled.
- Email: it appears three times in `index.html` (the hero card icon, the contact box, and the footer icon). In the contact box it's in both the `mailto:` link and the visible text, so a change of address means updating four spots.

The skill logos are from [Simple Icons](https://simpleicons.org) (CC0). They're inlined as `<svg>` in the skills list in `index.html`, so they show even when the page is opened from disk; the original files are kept in `assets/skills/`. To add a skill, copy one of the `<li>` lines and replace the `d="…"` value with the path from that skill's Simple Icons SVG. Each `<li>` also sets `--brand` (the brand colour the chip fills with on hover, also listed on Simple Icons) and `--on-brand` (`#fff` or `var(--paper)`, whichever is easier to read on that colour).

The icons and decorative shapes in `assets/ui/` come from the Figma design. The GitHub and email icons, heading swirls, card dots and side lines are copied into a hidden SVG sprite at the top of `index.html` and reused with `<use>`, so they show even when you open `index.html` directly from disk, and they take their colours from the variables in `styles.css`. To change one of them, edit its `<symbol>` in that sprite; editing the file in `assets/ui/` has no effect on the page.

The fonts (Manrope, DM Sans, DM Mono and Caveat) are stored in `assets/fonts/` instead of loading from Google Fonts, so the site needs no outside services and the fonts also work when `index.html` is opened from disk without internet. They're the Latin-only subsets from Google Fonts (SIL Open Font License), about 165 KB in total. They're declared with `@font-face` at the top of `styles.css`, and Manrope and DM Sans are preloaded in `index.html` because the first screen uses them.

The tab icon is the "G." wordmark: `favicon.svg` for modern browsers, `favicon.ico` as the fallback, and `apple-touch-icon.png` for phone home screens. The letters are Manrope ExtraBold outlines rather than text, so the icon looks the same without the web font loaded. The colours are the site's (`--paper`, `--ink`, `--accent`), so if you change the palette, change the three `fill` values in `favicon.svg` and regenerate the other two files from it.

The first visit in a browser session opens on a wrapped gift that unwraps by itself: a thin amber ribbon and a line-drawn bow draw themselves in on the dark dot-grid panels, it holds for a moment (`holdClosed` in `script.js`, 900 ms), then the bow undraws, the ribbon slides away and the panels part to show the site, about 2.5 seconds in all. If the link is opened in a background tab, it waits until the tab is viewed. It shows once per tab session (`sessionStorage` key `gift-unwrapped`). To see it again, open a new tab or run `sessionStorage.clear()` in the browser console and reload. With reduced motion turned on it simply fades out. Without JavaScript it never appears. To remove it, delete the `.gift` block and the small inline script in `index.html`. The styles are under "Gift reveal" at the end of `styles.css`, and the behaviour is under the same heading in `script.js`.

## Run locally

Open `index.html` in a browser, or serve this folder with any static file server.

## Deploy on Vercel

This is a static site: it has no build step or runtime dependencies.

### Deploy with the Vercel CLI

1. Install the Vercel CLI if needed: `npm install --global vercel`.
2. Sign in: `vercel login`.
3. From this folder, run `vercel --prod`.
4. Follow the prompts to create a project and confirm the deployment.

### Deploy through the Vercel dashboard

Import a Git repository containing this folder, then set the Vercel **Root Directory** to `portfolio`. Leave the framework preset as **Other**, with no build command and `.` as the output directory.

The portfolio is intentionally separate from the `abiooshop` Laravel application. No deployment configuration or files in that project are required.
