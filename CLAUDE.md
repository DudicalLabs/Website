# CLAUDE.md

Notes for agents working on the Dudical website (dudical.co). This repo is **public**
and GitHub Pages serves **every file in it**, including this one — so nothing private
goes in the repo: no personal emails, keys, drafts, or unreleased pages.

## What this is

A static site: plain HTML, `styles.css`, `script.js`, `favicon.svg`. No build step, no
framework, no Jekyll (`.nojekyll` turns it off so files are served exactly as written).

| Page | File | URL |
|---|---|---|
| Home | `index.html` | `/` |
| Support | `support.html` | `/support` |
| Terms | `terms.html` | `/terms` |
| Website privacy policy | `privacy.html` | `/privacy` |
| Hooker privacy policy | `hooker/privacy.html` | `/hooker/privacy` |

GitHub Pages serves `foo.html` at `/foo` too, so links and published URLs use the
extensionless form. A trailing slash (`/hooker/privacy/`) is a **404** — never publish
one.

## Publishing

**`main` is production.** Pushing to `main` deploys to dudical.co in about a minute
(GitHub Pages, legacy build from `main` /root). There is no staging; check before you
push.

- `CNAME` holds `dudical.co`. Deleting it unbinds the custom domain.
- Enforce HTTPS must stay on. Check with `gh api repos/DudicalLabs/Website/pages --jq .https_enforced`.
- To check a page on GitHub's servers regardless of DNS:
  `curl --resolve dudical.co:80:185.199.108.153 http://dudical.co/hooker/privacy`
- Build status: `gh api repos/DudicalLabs/Website/pages/builds/latest`.

Keep this checkout in `~/Developer/Repos/Website`. The site used to live in the
iCloud-synced `~/Documents`, where iCloud can evict file contents and leave empty files
behind; that old copy is stale — never edit or upload it.

## Domain and DNS

- **Registrar and DNS: Porkbun** (nameservers `*.ns.porkbun.com`, since 2026-12-02).
  The site was previously hosted at IONOS, whose DNS was in charge until then.
- Website records: apex A → `185.199.108–111.153`, apex AAAA →
  `2606:50c0:8000–8003::153`, `www` CNAME → `dudicallabs.github.io`.
- **Email is iCloud Mail on the custom domain.** The MX (`mx01/mx02.mail.icloud.com`),
  the SPF and `apple-domain=` TXT records, and the `sig1._domainkey` CNAME must never be
  removed or changed when touching DNS — doing so breaks all `@dudical.co` email.
- Plain `dig` from the owner's network has been unreliable (dropped queries, and
  Porkbun returning REFUSED under repeated polling). Prefer DNS over HTTPS:
  `curl -s -H 'accept: application/dns-json' 'https://cloudflare-dns.com/dns-query?name=dudical.co&type=A'`.

## Privacy policies — one per product

**The website and each app have their own, standalone privacy policy** (the owner's
decision, 2026-12-02): `/privacy` for the website, `/<app>/privacy` for each app.

- An app policy is complete on its own (overview, data sections, security, children,
  changes, contact). It does not "add to" the website policy, and the website policy
  only links to the app policies.
- **Published URLs are contracts.** `https://dudical.co/hooker/privacy` is compiled into
  the Hooker app (`LegalLinks.privacyPolicyURL`) and entered in App Store Connect.
  Moving or renaming it breaks a shipped app — add a redirect page if it ever must move.
- **Update the effective date** on any substantive change to a policy.
- The Hooker policy was written from the Hooker app's source (the `Hooker` repo). When
  the app's data handling changes — new data sent to Firebase, a new provider, new
  retention — the policy must change with it, and so must the App Privacy answers in
  App Store Connect.
- Pages in a subfolder use **root-absolute** asset paths (`/styles.css`, `/script.js`,
  `/favicon.svg`, `href="/"`); relative paths break one level down.
- Copy that a lawyer should see before it ships: anything about keeping the Hooker
  terms-acceptance record permanently, and the Terms of Service themselves.

## Gotchas

- `script.js` fades `.reveal` elements in with an `IntersectionObserver`. Its
  `threshold` must stay **0**: at 0.18 a page taller than ~5 screens never reaches the
  threshold and stays blank (this hit the long privacy page).
- The support form (`support.html`) only opens the visitor's mail app with a prefilled
  message to `help@dudical.co`. A real server-backed form was discussed: route it
  through a Cloud Function in the Hooker Firebase project with a server-verified bot
  check (Turnstile/reCAPTCHA), per-IP and global caps, and no automatic emails to the
  address entered — never let the page write to Firestore directly, because anonymous
  sign-in from a browser can't be rate-limited per user.
- Commits use the owner's GitHub noreply address (global git config). Never commit
  with a personal email; this repo's history was rewritten once to remove one.
