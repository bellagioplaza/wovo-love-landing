# WOVO Love ? private V1 website preview

This branch continues the company-owned standalone landing prototype at 76d580d. It is a static, dependency-free site for www.wovo.love with separate pages for the connection journey, safety, support, privacy, terms, community guidelines, account deletion and availability. Brand typography and the knot artwork are reused from the established WOVO design. Fonts are served locally with the included licenses.

## Verify and preview

- Node 22 or newer: `npm run build`, then `npm test`.
- `npm run preview` serves only localhost:5188 with the actual preview headers.
- Browser tests: installed Chrome and the pinned Playwright 1.65.1 / axe-core Playwright 4.14.1 tools. Set `WOVO_BROWSER_TOOL_ROOT` to the existing Admin release checkout containing those dependencies, or install the same pinned tools into local node_modules and omit this variable. Run `node scripts/check-browser.mjs`. Tests cover every page at 1440, 390 and 320 pixels, WCAG 2.2 AA checks, no external requests, layout and delivery of headers. Local screenshots are ignored.
- All links are real routes. The account-deletion assistance mailto opens the company contact with a neutral request; it never requests personal data or deletes an account. Actual in-app account deletion uses the existing authenticated workflow.

## Review and hosting

The repository was public before this work. This preview branch stays local. Do not publish drafts or push this branch to the public remote. The build currently contains noindex/nofollow and robots disallow, no analytics, no external calls, no forms and a strict CSP. For external company review use an access-restricted preview on company infrastructure. No public deployment has been performed.

Before public release: confirm the company entity/contact information from the existing prototype; obtain counsel-approved Privacy Policy, Terms, Community Guidelines, safety wording (and jurisdiction-specific biometric notice/retention rules where required), effective dates, approved active intake mailboxes and a secure ownership-verification workflow for deletion-assistance requests. Replace the preview policy drafts with authorized text. Confirm actual Apple/Google availability and use store links only once verified. Remove preview indexing restrictions only from approved public content, generate a canonical sitemap, and re-run the same tests.

Host the static `dist` directory on a company-owned HTTPS static hosting account that honors `_headers` and directory index routes. Confirm registrar/DNS ownership for www.wovo.love and redirect the apex only after owner approval. Verify CSP, HSTS, HTTPS, stable legal/support URLs, support and account-deletion intake, and deployed hashes. Keep the original accepted release artifact available for rollback. No privileged WOVO configuration or member database belongs in this site.
