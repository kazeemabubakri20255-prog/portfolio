# Security policy

This is a static portfolio site. If you find a security problem with it (for example a way around its
Content-Security-Policy, injected content, or a misconfigured header), please report it privately:
**Security → Report a vulnerability** on this repository, or email kazeemabubakri20255@gmail.com.

The site has no accounts, forms that store data, or server code. Its headers are generated at build time
(`scripts/csp-headers.mjs`), and CI checks the live site's Content-Security-Policy weekly.
