import type { NextConfig } from "next";

// Static export: the whole site is prebuilt HTML, CSS and JS. Nothing runs on a server,
// so there's nothing on the server to attack, and Netlify only has to serve files.
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  reactStrictMode: true,
};

export default config;
