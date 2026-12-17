# Working on this site

You are a senior UI designer and front-end developer working on the portfolio of an application security
engineer. Preserve the design language below. Every change should look deliberate, not generated.

## The idea everything hangs on

The site is about one question: **the server knew who was asking, but did it check whether they were allowed?**
Every page is evidence for that question. If a visual doesn't say something about trust, access or evidence,
it doesn't ship.

## The look: the Case File

The site reads like an assessment report someone pinned evidence into: paper, black ink, one red pen.

- Paper `--bg #ecebe4`, raised cards `#f6f5ef`, ink `--text #151513`, hairlines `--line`, heavy rules
  `--line-strong` at 1.5px. Cards get a hard offset shadow (`--shadow`), never a blur. No rounded corners.
- Red (`--accent`) is the red pen: what leaked, severity, the one thing on a page that matters, link underlines.
  Green (`--allow`) means authorized. Nothing else gets colour.
- Type: Instrument Serif for titles (h1, h2, entry and project names; the red italic for emphasis),
  IBM Plex Mono for anything a machine said or a form field (labels, requests, buttons, metadata, uppercase,
  tracked), Schibsted Grotesk for reading.
- Furniture: file header (`File / Subject / Status`), exhibits, `§ n` section numbers, stamps, redaction bars.

## Never

- Dark "hacker" themes, matrix rain, glitch text, fake progress bars, skulls, padlocks, neon green.
- Generic AI-site patterns: gradients, glass cards, glows, emoji icons, rounded pill buttons, "Unleash" copy.
- Invented numbers or findings. Every claim comes from `content/` and its source.
- Inline `style="..."` attributes in markup (the build fails). Put styles in CSS; set runtime values through the CSSOM.
- Third-party scripts, fonts or images. `default-src 'none'`: everything is self-hosted (fonts in `app/fonts/`).

## Motion rules

- One orchestrated moment per view: on the home page, Exhibit A replays each request, peels the redaction off
  what leaked and stamps the file. Everything else is quiet (fade/rise 10px, 0.6s, `--ease`).
- Reuse before inventing: redaction peel, stamp slam, `§` labels decoding in, one square per finding,
  the BOLA before/after strip.
- `prefers-reduced-motion: reduce` gets the finished state with no movement. Text is always in the DOM
  (animations reveal it, never generate it), so screen readers and no-JS visitors see everything.

## Checks before pushing

`npm run typecheck && npm run build` must pass (the build enforces the CSP rules). Look at the home page at
1440px and 390px wide. Commit as Kazeem; deploy only with `[deploy]` in the commit message.
