// Loads the deployed site in Chromium and fails if the browser reports any Content-Security-Policy
// violation or page error. Catches two things a local build can't: Netlify changing the badge
// it injects (so its pinned script hash goes stale), and drift between the build and what is served.
//
//   SITE_URL=https://kazeem-abubakri.netlify.app node scripts/check-live-csp.mjs
//
// Needs the playwright package and a Chromium build (npx playwright install chromium).

import { chromium } from "playwright";

const site = (process.env.SITE_URL ?? "https://kazeem-abubakri.netlify.app").replace(/\/$/, "");
const paths = ["/", "/work/", "/bola/", "/research/vampi-api-assessment/", "/writing/authenticated-is-not-authorized/", "/does-not-exist/"];

const browser = await chromium.launch();
const problems = [];

for (const path of paths) {
  const page = await browser.newPage();
  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error" && /Content Security Policy/i.test(text)) problems.push(`${path}  ${text.slice(0, 240)}`);
  });
  page.on("pageerror", (err) => problems.push(`${path}  page error: ${err.message}`));
  const res = await page.goto(site + path, { waitUntil: "load" });
  const expected = path === "/does-not-exist/" ? 404 : 200;
  if (res?.status() !== expected) problems.push(`${path}  status ${res?.status()}, expected ${expected}`);
  await page.waitForTimeout(2500); // the Netlify badge loads asynchronously
  await page.close();
}

await browser.close();

if (problems.length) {
  console.error(`check-live-csp: ${problems.length} problem(s) on ${site}\n` + problems.map((p) => `  ${p}`).join("\n"));
  console.error("\nIf the violation names a script hash, Netlify has changed its badge. See scripts/netlify-badge.md.");
  process.exit(1);
}
console.log(`check-live-csp: ${paths.length} pages on ${site}, no CSP violations or page errors`);
