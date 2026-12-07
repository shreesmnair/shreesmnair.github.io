# portfolio-site

Single-page portfolio for Shree Shankar Malamal. Plain static HTML built by a ~150-line Node script (`build.mjs`): no framework, no backend, no cookies, no analytics.

```
content.json        ALL the text: edit this, not the layout
build.mjs           turns content.json into dist/index.html (+ robots.txt, sitemap.xml)
src/style.css       layout and colours (inlined into the page)
src/script.js       fade-in on scroll + click-to-reveal email
public/             copied as-is: profile.jpg, favicon.svg, resumes/
.github/workflows/  deploys to GitHub Pages on every push to main
```

## Local development

Needs Node 20+ and Python 3 (only for the preview server).

```bash
npm install
npm run preview        # builds, then serves http://localhost:4321
```

`npm run build` alone writes `dist/`. The build stops with an error if the page ever contains "Kuwait", "jewel" or the plain email address.

## Editing content.json

- Every section's text is in `content.json`. Keep the JSON valid (quotes, commas).
- `stats`: the number strip under the hero.
- `experience`: newest first; shown as the timeline.
- `projects[].stat`: the highlighted number on a card; leave `""` for none.
- `lab.groups[].items[].tag`: `"in progress"`, `"planned"` or `""`. `lab.tools`: the chips under the Lab.
- `experience[].summary` shows by default; `experience[].details` (a list) sits behind "More details". An empty list hides the button.
- `contact.showPhone`: set to `true` and fill `contact.phone` to show a phone number.
- `contact.emailUser` / `emailDomain`: the address is split so it never sits whole in the HTML; the page shows it only when a visitor clicks "Show email address".
- `site.url`: the live address (used for canonical, Open Graph, sitemap). Change it when you add a custom domain.
- `site.plausibleDomain`: leave `""`. Set it to your domain only if you sign up for Plausible (privacy-friendly analytics, no cookies).

Then commit and push: the site redeploys in about a minute.

## Resume PDFs and photo

Drop the PDFs into `public/resumes/` with exactly these names (or change `resumes` in `content.json`):

| Button | File |
|---|---|
| Data Center Systems | `public/resumes/data-center.pdf` |
| Railway Systems | `public/resumes/rail.pdf` |
| SCADA & Controls Systems | `public/resumes/scada-controls.pdf` |

The hero "Download Resume" button scrolls to the "Download a resume" list in Contact, where all three are offered.

Photo: `public/profile.jpg` (square, about 480×480). Delete it and the photo slot disappears.

## Deploy (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`.
Repo named `<username>.github.io` → site at `https://<username>.github.io/`.

## Custom domain later (e.g. shreeshankar.dev)

1. At your domain registrar, add DNS records:
   - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` records for `@` → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` for `www` → `<username>.github.io`
2. GitHub repo → Settings → Pages → Custom domain → enter the domain → Save. Tick **Enforce HTTPS** once the certificate is ready (can take up to an hour).
3. Set `site.url` in `content.json` to `https://shreeshankar.dev/`, commit, push.

(With Actions deploys, GitHub stores the domain in the Pages setting, so no CNAME file is needed.)
