import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// The build ID ends up in the inline scripts that vercel.json allows by hash. Next's default is
// random, so Vercel's build would never match the committed hashes and the CSP would block them.
const sourceId = () => {
  const hash = createHash("sha256");
  for (const dir of ["app", "components", "content", "lib"]) {
    const files = readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name))
      .sort();
    for (const file of files) hash.update(file).update(readFileSync(file));
  }
  return hash.digest("hex").slice(0, 20);
};

// Static export: the whole site is prebuilt HTML, CSS and JS. Nothing runs on a server,
// so there's nothing on the server to attack, and Netlify only has to serve files.
const config: NextConfig = {
  output: "export",
  generateBuildId: sourceId,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default config;
