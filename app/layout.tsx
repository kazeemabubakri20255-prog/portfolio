import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";

import { SiteHeader } from "@/components/SiteHeader";
import { Reveal } from "@/components/motion/Reveal";
import { nav, site } from "@/content/site";

import "./globals.css";

const sans = localFont({
  src: [
    { path: "./fonts/schibsted-grotesk.woff2", style: "normal", weight: "400 900" },
    { path: "./fonts/schibsted-grotesk-italic.woff2", style: "italic", weight: "400 900" },
  ],
  variable: "--font-sans",
  display: "swap",
});

const mono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-mono-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});

const serif = localFont({
  src: [
    { path: "./fonts/instrument-serif.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.role}`, template: `%s | ${site.name}` },
  description: site.intro,
  authors: [{ name: site.name, url: site.github }],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name}: ${site.role}`,
    description: site.intro,
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name}: ${site.headline}` }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/favicon.svg" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#ecebe4", colorScheme: "light" };

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  jobTitle: "Computer Science student, application security",
  description: site.intro,
  address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "University of Lagos" },
  sameAs: [site.github, site.linkedin],
  knowsAbout: ["Application security", "API security", "Penetration testing", "Python", "Broken object level authorization"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p>
              {site.name}, {site.location}. Every finding on this site came from an authorized lab or a passive
              check reported to its owner. The site is static, has no analytics or cookies, and grades A on{" "}
              <a href="https://secheaders.netlify.app/?url=kazeem-abubakri.netlify.app">secheaders</a>.
            </p>
            <nav aria-label="Footer">
              {nav.map((n) => (
                <Link key={n.href} href={n.href}>{n.label}</Link>
              ))}
              <a href={site.github}>GitHub</a>
              <a href={site.linkedin}>LinkedIn</a>
            </nav>
          </div>
        </footer>
        <Reveal />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </body>
    </html>
  );
}
