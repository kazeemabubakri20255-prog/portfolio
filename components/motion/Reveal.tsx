"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// One observer for the whole site:
//   [data-reveal]   fades and rises into place the first time it scrolls into view.
//   [data-scramble] decodes from noise into its real text (mono labels only, which are aria-hidden;
//                   the heading next to each one carries the meaning).
// Content is visible by default; hiding only starts once this has run, so no-JS visitors see everything.

const GLYPHS = "ABCDEF0123456789/#$%&*<>=+";

function scramble(el: HTMLElement) {
  const final = el.dataset.text ?? el.textContent ?? "";
  el.dataset.text = final;
  const start = performance.now();
  const dur = 700;
  const tick = (now: number) => {
    const p = Math.min(1, (now - start) / dur);
    const fixed = Math.floor(p * final.length);
    let out = final.slice(0, fixed);
    for (let i = fixed; i < final.length; i++) {
      out += final[i] === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = final;
  };
  requestAnimationFrame(tick);
}

export function Reveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-scramble]"));
    if (!items.length) return;

    const show = (el: HTMLElement) => {
      el.classList.add("is-in");
      if (el.hasAttribute("data-scramble")) scramble(el);
    };

    // Anything already on screen is shown in the same frame the hiding starts, so nothing flickers.
    const vh = window.innerHeight;
    for (const el of items) if (el.getBoundingClientRect().top < vh * 0.92) el.classList.add("is-in");
    root.classList.add("motion");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          show(el);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of items) {
      if (el.classList.contains("is-in")) {
        if (el.hasAttribute("data-scramble")) scramble(el);
      } else io.observe(el);
    }
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
