// Post-build step: writes out/_headers for Netlify.
//
// Next.js inlines small <script> blocks (the RSC payload) into every page. Instead of allowing
// 'unsafe-inline', this hashes each page's inline scripts and emits a Content-Security-Policy
// for that exact path. Same-name headers from overlapping Netlify rules are merged into one
// comma-separated value (which browsers read as several policies that must all pass), so the CSP
// is only ever set per path, never in the catch-all rule.
//
// The 404 page is served for unknown paths, which no per-path rule matches, so its policy is
// added as a <meta> tag instead.

import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";

// Netlify injects a badge into every page on its free plan (/.netlify/scripts/hud). The badge
// builds a srcdoc iframe, which inherits this page's policy, so it needs three allowances:
//   - its one inline <script>, allowed by hash (pinned below; see scripts/netlify-badge.md);
//   - inline <style>, because its CSS embeds the viewport size and so has no stable hash;
//   - form-action to app.netlify.com, for the badge's "build a site" prompt.
// Scripts stay hash-only. Inline CSS cannot execute code.
export const NETLIFY_BADGE_SCRIPT = "sha256-BkKP2XO6WOEc3kXOiLr2ZoY83hamalKjPY9xBcbXVuw=";

const base = [
  "default-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action https://app.netlify.com",
  "object-src 'none'",
];

const common = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains",
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const inlineScripts = (html) => {
  const found = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  for (let m; (m = re.exec(html)); ) {
    const attrs = m[1];
    if (/\bsrc\s*=/.test(attrs)) continue;
    const type = /\btype\s*=\s*"([^"]*)"/i.exec(attrs)?.[1];
    if (type && !/^(text|application)\/javascript$|^module$/i.test(type)) continue; // JSON-LD etc. never execute
    found.push(m[2]);
  }
  return found;
};

const policy = (hashes, { meta = false } = {}) =>
  [
    ...base,
    `script-src 'self' '${NETLIFY_BADGE_SCRIPT}' ${hashes.map((h) => `'${h}'`).join(" ")}`.trim(),
    // frame-ancestors is ignored in <meta>; X-Frame-Options covers that case.
    ...(meta ? [] : ["frame-ancestors 'none'", "upgrade-insecure-requests"]),
  ].join("; ");

const rules = [];
let pages = 0;

for (const file of walk(OUT).filter((f) => f.endsWith(".html"))) {
  const rel = relative(OUT, file).split(sep).join("/");
  const html = readFileSync(file, "utf8");
  const hashes = [...new Set(inlineScripts(html).map((s) => `sha256-${createHash("sha256").update(s).digest("base64")}`))];

  if (/\bstyle\s*=\s*"/i.test(html.replace(/<script\b[\s\S]*?<\/script>/gi, ""))) {
    console.error(`csp-headers: ${rel} contains an inline style attribute. Keep styles in CSS files: the site's own markup never needs them.`);
    process.exit(1);
  }

  if (rel === "404.html" || rel === "404/index.html" || rel === "_not-found/index.html") {
    const tag = `<meta http-equiv="Content-Security-Policy" content="${policy(hashes, { meta: true })}">`;
    writeFileSync(file, html.replace(/<head>/i, `<head>${tag}`));
    pages++;
    continue;
  }

  const paths =
    rel === "index.html"
      ? ["/", "/index.html"]
      : rel.endsWith("/index.html")
        ? [`/${rel.slice(0, -"index.html".length)}`, `/${rel.slice(0, -"/index.html".length)}`, `/${rel}`]
        : [`/${rel}`, `/${rel.replace(/\.html$/, "")}`];

  for (const p of paths) rules.push(`${p}\n  Content-Security-Policy: ${policy(hashes)}`);
  pages++;
}

const commonBlock = `/*\n${Object.entries(common)
  .map(([k, v]) => `  ${k}: ${v}`)
  .join("\n")}`;

const cache = `/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable`;
const fonts = `/kazeem-abubakri-cv.pdf\n  Content-Disposition: inline; filename="Kazeem-Abubakri-CV.pdf"`;

writeFileSync(join(OUT, "_headers"), [commonBlock, cache, fonts, ...rules].join("\n\n") + "\n");
console.log(`csp-headers: wrote per-path CSP for ${pages} pages (${rules.length} rules) to ${OUT}/_headers`);
