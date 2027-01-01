// Recognition, community and learning, as stated on Kazeem's CV. Each entry keeps the
// actual nature of the achievement: participation is not described as a win, and a community
// role is not described as employment.

export const recognition = [
  {
    title: "Winner, FORTIFY 2026 Security Challenge",
    org: "NITHUB UNILAG Cybersecurity Community",
    date: "December 2026",
    note: "Prize: one month of TryHackMe Premium.",
  },
  {
    title: "Hack The Holidays 2026 CTF",
    org: "Peshawar Pentesters / WebVerse Labs",
    date: "December 2026",
    note: "Finished 130th of 1,071 players from 92 countries. Nine web, API and server-side challenges solved. Certificate of participation.",
  },
  {
    title: "Advent of Cyber 2026 and its SideQuest",
    org: "TryHackMe",
    date: "December 2026",
    note: "Completed the main event and the SideQuest. Certificates THM-KYIAUH16WW and THM-KIIKNGBYDZ.",
  },
  {
    title: "SecLeaf Q4 Operations CTF",
    org: "Capture the flag, team event",
    date: "October 2026",
    note: "Finished 179th of 378+ teams. Certificate of participation.",
  },
  {
    title: "Responsible disclosure to the University of Lagos",
    org: "Student portal, passive checks only",
    date: "October 2026",
    note: "Reported missing HTTPS redirect, HSTS and security headers to the IT directorate; acknowledged by the director.",
  },
];

export const community = [
  {
    title: "Technical team, NITHUB UNILAG Cybersecurity Community",
    date: "2026",
    points: [
      "One of seven organisers for a community of over 50 members (a volunteer community role).",
      "Plan mini-CTFs and red, blue and purple team training tracks.",
    ],
  },
  {
    title: "55 days of public security work",
    date: "2026",
    points: ["Posted daily progress publicly, with screenshots and terminal output."],
  },
];

export const training: { title: string; detail: string; status: string }[] = [
  { title: "Offensive Security Foundations (OSF), Cohort 1", detail: "Exploit Forge Academy, certificate no. 10102331", status: "Completed December 2026" },
  { title: "PortSwigger Web Security Academy, server-side path", detail: "All 52 labs, including all 12 access control labs", status: "Completed October 2026" },
  { title: "Ethical Hacking Bootcamp, Cohort 3", detail: "CyberProwess", status: "Certified October 2026" },
  { title: "C3SA Certified Cyber Security Analyst", detail: "CyberWarfare Labs", status: "2026" },
  { title: "NITHUB Cybersecurity Cohort 1", detail: "NITHUB, University of Lagos", status: "Completed" },
  { title: "Cyber Kill Chain and Network Fundamentals exams", detail: "Hackviser", status: "Passed October 2026" },
  { title: "Networking course", detail: "Cisco Networking Academy", status: "Completed" },
  { title: "Pre Security learning path", detail: "TryHackMe, certificate THM-DLGCQMAOOF", status: "Completed December 2026" },
  { title: "Cyber Security 101 path", detail: "TryHackMe", status: "Completed" },
  { title: "Jr Penetration Tester path", detail: "TryHackMe", status: "In progress" },
  { title: "Ethical Hacking", detail: "Cisco Networking Academy", status: "In progress" },
  { title: "Certified in Cybersecurity (CC)", detail: "ISC2", status: "Planned, December 2026" },
];

// Third-party tools Kazeem uses, kept separate from the tools he built.
export const toolsUsed: { group: string; items: string[] }[] = [
  { group: "Web and API testing", items: ["Burp Suite", "OWASP ZAP", "sqlmap", "ffuf", "curl"] },
  { group: "Reconnaissance", items: ["Nmap", "httpx", "subfinder", "nuclei"] },
  { group: "Exploitation and post-exploitation", items: ["Metasploit Framework", "Netcat"] },
  { group: "Network analysis", items: ["Wireshark", "Scapy"] },
  { group: "Mobile", items: ["MobSF"] },
  { group: "Environments", items: ["Kali Linux", "VirtualBox (host-only labs)", "Docker"] },
];

export const languages: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "TypeScript", "JavaScript", "C", "SQL", "Bash"] },
  { group: "Frameworks and data", items: ["FastAPI", "Django", "Next.js", "React", "PostgreSQL", "Supabase", "Celery"] },
  { group: "Engineering", items: ["pytest", "Ruff", "GitHub Actions", "Docker Compose", "Netlify Functions"] },
];
