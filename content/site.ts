// Single source for identity and links. Facts here come from Kazeem's CV and GitHub.

export const site = {
  name: "Kazeem Abubakri",
  url: "https://kazeem-abubakri.netlify.app",
  role: "Application and API security",
  headline: "Finding where software trusts too much.",
  intro:
    "I study how web applications and APIs decide who is allowed to do what, test where those decisions fail, build open-source tools that check them, and write up what I find.",
  location: "Lagos, Nigeria",
  education: "BSc Computer Science, University of Lagos (in progress)",
  email: "kazeemabubakri20255@gmail.com",
  github: "https://github.com/kazeemabubakri20255-prog",
  linkedin: "https://www.linkedin.com/in/kazeem-abubakri-9b8209386",
  cv: "/kazeem-abubakri-cv.pdf",
  availability: "Open to application security internships and junior roles.",
} as const;

export const nav = [
  { href: "/work/", label: "Work" },
  { href: "/tools/", label: "Tools" },
  { href: "/research/", label: "Research" },
  { href: "/writing/", label: "Writing" },
  { href: "/bola/", label: "BOLA explained" },
  { href: "/about/", label: "About" },
] as const;
