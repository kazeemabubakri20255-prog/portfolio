# The Netlify badge and the Content-Security-Policy

On the free plan, Netlify adds a badge to every page by injecting
`<script src="/.netlify/scripts/hud">` when the page is served. That script builds the badge inside a
`srcdoc` iframe, and a `srcdoc` document inherits the parent page's policy. Without allowances, the
policy blocks the badge and the browser logs two CSP errors on every page.

`scripts/csp-headers.mjs` allows exactly what the badge needs:

| Directive | Allowance | Why |
| --- | --- | --- |
| `script-src` | `'sha256-…'` (`NETLIFY_BADGE_SCRIPT`) | The badge's single inline script. Its text is the same at every viewport size, so it can be pinned by hash. |
| `style-src` | `'unsafe-inline'` | The badge's inline CSS embeds the window size, so its hash changes with every viewport. Inline CSS can't run code; scripts stay hash-only. |
| `form-action` | `https://app.netlify.com` | The badge contains a form that opens Netlify's site builder. |

The external script itself is served from this site's own origin, so `script-src 'self'` already covers it.

## When Netlify changes the badge

If Netlify edits the badge's inline script, its hash changes, the badge disappears and the browser
logs a CSP error. `.github/workflows/live-csp.yml` checks the live site every week and fails when that
happens. To fix it:

1. Open the live site in Chrome, open DevTools, and find the CSP error that mentions an inline script.
   Chrome prints the hash that would allow it (`'sha256-…'`).
2. Confirm the blocked script is the badge's: in the Elements panel it sits inside the iframe titled
   "Powered by Netlify".
3. Replace `NETLIFY_BADGE_SCRIPT` in `scripts/csp-headers.mjs`, commit and push.
