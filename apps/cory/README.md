# cory

Cory P. Murphy's personal résumé site. Served at `https://cory.almostcertian.com`, and at `https://corypmurphy.com` once that domain points at the tunnel.

Rebuilt from the old Bootstrap template site (CPM.zip, last edited 2022). It is now one static page with no frameworks: `app/public/index.html`, `style.css`, a few images and a vCard. `app/server.js` only serves files; it stores nothing.

Changes from the old site:
- Fixed the email typo (`.com.com`), the office ZIP (92123), and spelling ("Sumary", "principals").
- Removed the birthday, the unused template sections (portfolio, testimonials, services, counters) and the PHP contact form that needed a mail server.
- Added a skills section, a "Save contact card" vCard download, and a print layout that turns the page into a one-page résumé.
- "Years in the field" and the copyright year update themselves.
- Photos were resized and re-saved without camera metadata.

## Pointing corypmurphy.com here

Caddy already answers for `corypmurphy.com` and redirects `www.corypmurphy.com` to it. Cloudflare needs to send the traffic:

1. Add `corypmurphy.com` to the Cloudflare account (Add a domain) and switch the registrar's nameservers to the two Cloudflare gives you. Skip this if it is already there.
2. Networking > Tunnels > `dumb-ideas` > Routes > Add route > Published application: hostname `corypmurphy.com`, service `http://caddy:80`.
3. Add a second route for `www.corypmurphy.com` with the same service.

Cloudflare creates the DNS records and the HTTPS certificates.
