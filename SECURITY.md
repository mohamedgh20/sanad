# Security

## Threat model
SANAD is a client-side app. There is no server of our own: data lives in the browser (`localStorage`/IndexedDB) and, if enabled, in the owner's Firestore under `artifacts/{appId}/users/{uid}/sanad_state/main`.

## What is protected
| Risk | Control |
|---|---|
| Script injection (XSS) | CSP with script hashes, no `unsafe-inline`/`eval` for scripts, output escaping, sanitising of imported data |
| Data theft by a malicious script or extension page | `connect-src` limited to `*.googleapis.com`, `img-src` limited to listed hosts, `object-src 'none'`, `base-uri 'none'` |
| Reading other users' cloud data | Firestore rules: owner-only, fixed fields, size cap, no delete |
| Clickjacking | `security.js` hides and busts the page when framed |
| Downgrade to HTTP | `security.js` redirects to HTTPS (GitHub Pages also enforces it) |
| PIN guessing on a stolen phone | PBKDF2-SHA256 600k iterations, rising delay after failed attempts, auto-lock |
| Phone numbers leaking into caches/history | `?tel=` is removed from the URL on load and never used as a cache key |

## Known limits
- Call records in `localStorage` are **not encrypted at rest**; the PIN protects the UI and encrypted attachments. Use the device screen lock.
- The Gemini API key (if set) is stored in plain text in this browser. Use a key with a low quota and rotate it if the device is lost.
- GitHub Pages cannot send HTTP headers, so CSP is delivered via `<meta>`; `frame-ancestors` is therefore handled by `security.js`, not by CSP. For full header control, put Cloudflare or similar in front.
- Free-tier AI providers may use submitted prompts to improve their products. Do not send customer data in prompts.
- Android automation (MacroDroid/Tasker) that opens `?tel=` reads call numbers on your phone; only grant it to apps you trust.

## Owner checklist
- [ ] Firestore rules from `firestore.rules` published
- [ ] Firebase API key restricted to your Pages domain (HTTP referrers)
- [ ] Authorized domains contain only your domains
- [ ] GitHub account has 2FA; branch protection on `main`
- [ ] `config.js` contains only the public web config (never a service-account key)
- [ ] Run `python3 tools/update-csp.py` after editing `index.html`

## Reporting
Open a private security advisory on the repository (Security ▸ Advisories) rather than a public issue.
