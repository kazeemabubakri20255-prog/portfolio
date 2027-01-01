// Post-build step: writes security headers for both hosts.
//   - out/_headers  : Netlify format (publish dir)
//   - vercel.json   : Vercel format (read from the repo root), committed to git
//
// Next.js inlines small <script> blocks (the RSC payload) into every page. Instead of allowing
// 'unsafe-inline', this hashes each page's inline scripts and emits a Content-Security-Policy
// for that exact path. The policy is only ever set per path, never in the catch-all rule.
//
// The 404 page is served for unknown paths, which no per-path rule matches, so its policy is
// added as a <meta> tag instead.

import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT = "out";

const base = [
  "default-src 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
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
    `script-src 'self' ${hashes.map((h) => `'${h}'`).join(" ")}`.trim(),
    // frame-ancestors is ignored in <meta>; X-Frame-Options covers that case.
    ...(meta ? [] : ["frame-ancestors 'none'", "upgrade-insecure-requests"]),
  ].join("; ");

const netlifyRules = [];
const vercelRules = [];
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

  const csp = policy(hashes);
  for (const p of paths) netlifyRules.push(`${p}\n  Content-Security-Policy: ${csp}`);
  // Vercel matches request paths, so skip the .html variants and de-duplicate.
  const sources = [...new Set(paths.filter((p) => !p.endsWith(".html")))];
  for (const source of sources) {
    vercelRules.push({ source, headers: [{ key: "Content-Security-Policy", value: csp }] });
  }
  pages++;
}

// --- Netlify: out/_headers ---
const commonBlock = `/*\n${Object.entries(common)
  .map(([k, v]) => `  ${k}: ${v}`)
  .join("\n")}`;
const cache = `/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable`;
const cvHeader = `/kazeem-abubakri-cv.pdf\n  Content-Disposition: inline; filename="Kazeem-Abubakri-CV.pdf"`;
writeFileSync(join(OUT, "_headers"), [commonBlock, cache, cvHeader, ...netlifyRules].join("\n\n") + "\n");

// --- Vercel: vercel.json (committed, read from the repo root) ---
const vercelConfig = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  // Serve out/ as plain files. Vercel's Next.js preset renames the chunks during its build,
  // which changes the inline scripts and breaks the hashes below.
  framework: null,
  buildCommand: "npm run build",
  outputDirectory: "out",
  trailingSlash: true,
  cleanUrls: true,
  headers: [
    { source: "/(.*)", headers: Object.entries(common).map(([key, value]) => ({ key, value })) },
    { source: "/_next/static/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    { source: "/kazeem-abubakri-cv.pdf", headers: [{ key: "Content-Disposition", value: 'inline; filename="Kazeem-Abubakri-CV.pdf"' }] },
    ...vercelRules,
  ],
};
writeFileSync("vercel.json", JSON.stringify(vercelConfig, null, 2) + "\n");

console.log(`csp-headers: wrote per-path CSP for ${pages} pages — ${netlifyRules.length} Netlify rules, ${vercelRules.length} Vercel rules`);
