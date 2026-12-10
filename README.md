# kazeem-abubakri.netlify.app

Source for my portfolio: application and API security tools, assessment reports and writing.

The site is a static export of a Next.js app. It has no analytics and no cookies, and every page gets its own Content-Security-Policy in which scripts are allowed only by hash.

## Run it

Requires Node.js 22.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/, plus out/_headers
npm run start      # serve out/ locally
npm run typecheck
```

## Structure

```
app/                 routes (App Router), one folder per section
  work/[slug]/       project case studies
  research/[slug]/   assessment reports
  writing/[slug]/    articles
  bola/              interactive BOLA explainer
  fonts/             self-hosted fonts (OFL licences included)
components/          shared UI; bola/ holds the explainer and its simulated model
content/
  site.ts            name, links, navigation
  projects.ts        every project, with the source of each claim
  record.ts          recognition, community, training, tools used
  research/*.md      reports (front matter: scope, method, severity counts, limitations)
  writing/*.md       articles (front matter: references, related projects)
lib/                 Markdown rendering and content loading
scripts/
  csp-headers.mjs    post-build: hashes inline scripts and writes out/_headers
public/              CV, Open Graph image, favicon, screenshots
```

### Adding content

- **Project:** add an object to `content/projects.ts`. Set `evidence: "cv"` for anything without public source; it's shown with a hollow status dot and gets no case-study page.
- **Report or article:** add a Markdown file to `content/research/` or `content/writing/` with the same front matter as the existing ones. It appears in the lists, the sitemap and search automatically.

## Security headers

`scripts/csp-headers.mjs` runs after `next build`. Next.js inlines small scripts into each page, so instead of allowing `unsafe-inline` the script hashes them and writes a `Content-Security-Policy` for each path into `out/_headers`. The policy is never set in the catch-all rule, because Netlify joins same-name headers from overlapping rules into one value, which browsers treat as several policies. The build fails if any page contains an inline `style` attribute.

Netlify's free plan injects a badge into every page, so the policy also allows that badge's one inline script by hash, inline CSS and a form to app.netlify.com. [`scripts/netlify-badge.md`](scripts/netlify-badge.md) explains each allowance and what to do if Netlify changes the badge. A weekly workflow (`.github/workflows/live-csp.yml`) loads the live site in Chromium and fails on any CSP violation.

## Deploy

On Netlify, import this repository. `netlify.toml` sets the build command (`npm run build`) and publish directory (`out`), so no settings need changing.

Netlify's free plan charges credits for every production deploy, so a push only deploys when its commit message contains `[deploy]`, for example `content: new article [deploy]`. Every other push is skipped by Netlify. The `Build` workflow on GitHub still builds and type-checks every push.

## Content rules

Every finding comes from an authorized lab or a passive check reported to the system's owner. Severities are my own judgement unless a report gives a CVSS vector. Items without public source are labelled as such.

## Licences

Written content (reports, articles) is © Kazeem Abubakri. Fonts are under the SIL Open Font License; see `app/fonts/`.
