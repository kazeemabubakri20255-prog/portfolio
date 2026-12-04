# Portfolio

Source for my personal site: application and API security tools, assessment findings and record.

A static site with no framework and no build step: one HTML page, one stylesheet and a small script
that plays the request/response example in the header.

- **Self-hosted fonts:** Martian Mono and Schibsted Grotesk (SIL Open Font License; licences in [`fonts/`](fonts)).
- **Strict security headers** in [`_headers`](_headers): a CSP of `default-src 'none'` with no inline
  script or style, HSTS, framing denied. It grades A on
  [secheaders](https://github.com/kazeemabubakri20255-prog/secheaders).
- **Accessible:** keyboard-operable, visible focus, honours reduced motion and light/dark preference,
  responsive down to 320px wide.

Deployed on Netlify from this repository.
