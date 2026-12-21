# WOVO Love ? private V1 website preview

This branch continues the company-owned standalone landing prototype at 76d580d. It is a static, dependency-free site for www.wovo.love with separate pages for the connection journey, safety, support, privacy, terms, community guidelines, account deletion and availability. Brand typography and the original knot mark are retained. The new cinematic home uses original AI-generated fictional editorial photography and a sculptural cord artwork, encoded locally as responsive JPEG assets. Product-stage illustrations use HTML and CSS and represent the existing connection journey. The four-stage selection and mobile navigation are progressively enhanced with local JavaScript; all content is readable without JavaScript. Fonts are served locally with the included licenses.

## Verify and preview

- Node 22 or newer: `npm run build`, then `npm test`.
- `npm run preview` serves only 127.0.0.1:5195 with the actual preview headers.
- Browser tests: installed Chrome and the pinned Playwright 1.65.1 / axe-core Playwright 4.14.1 tools. Set `WOVO_BROWSER_TOOL_ROOT` to the existing Admin release checkout containing those dependencies, or install the same pinned tools into local node_modules and omit this variable. Run `node scripts/check-browser.mjs`. Tests cover every page at 1440, 768, 390 and 320 pixels, WCAG 2.2 AA checks, no external requests, layout and delivery of headers. Local screenshots are ignored.
- All links are real routes. The account-deletion assistance mailto opens the company contact with a neutral request; it never requests personal data or deletes an account. Actual in-app account deletion uses the existing authenticated workflow.

## Review and hosting

The repository was public before this work. This preview branch stays local. Do not publish drafts or push this branch to the public remote. The build currently contains noindex/nofollow and robots disallow, no analytics, no external calls, no forms and a strict CSP. For external company review use an access-restricted preview on company infrastructure. No public deployment has been performed.

Before public release: confirm the company entity/contact information from the existing prototype; obtain counsel-approved Privacy Policy, Terms, Community Guidelines, safety wording (and jurisdiction-specific biometric notice/retention rules where required), effective dates, approved active intake mailboxes and a secure ownership-verification workflow for deletion-assistance requests. Replace the preview policy drafts with authorized text. Confirm actual Apple/Google availability and use store links only once verified. Remove preview indexing restrictions only from approved public content, generate a canonical sitemap, and re-run the same tests.

The existing apex and www domain respond with HTTPS 200 through Hostinger CDN, and the public HTML matches remote main 76d580d. Preserve that deployment. On an independently access-restricted Hostinger preview document root, the built dist/.htaccess provides equivalent preview headers to _headers; Hostinger web/cloud plans support .htaccess (https://www.hostinger.com/support/1583307-how-to-create-an-htaccess-file-at-hostinger/). Verify the plan, access protection, header delivery and directory routes before upload. The existing public repo has no visible Actions workflows or Pages, but deployment history exists and hook visibility was unavailable. Keep the premium branch local until publication safety and legal approval are confirmed. Verify CSP, HSTS, HTTPS, stable legal/support URLs, support and account-deletion intake, and deployed hashes. Keep the original accepted release artifact available for rollback. No privileged WOVO configuration or member database belongs in this site.

## Final quality checkpoint

Owner review: http://127.0.0.1:5195. The original hero, cord artwork, knot and locally hosted fonts remain. The closing editorial photograph is original generated fictional campaign imagery (story-1300.jpg and story-780.jpg), depicting two adults in conversation on a tree-lined city walk at golden dusk. All photography and CSS product examples are identified as illustrative. The four stages now have independent keyboard/touch controls, selected examples and explanations; no account, external call, analytics or private data is involved. The website has no submission form.

### V1 website coverage

| Requirement / route | Source and acceptance |
| --- | --- |
| Home / and brand philosophy | Hero, connection philosophy, original art and closing CTA; browser and responsive checks. Owner visual acceptance pending. |
| Compass, Tonight, Vibe, Connected /#journey | Four tabs, stage back/next, local choice illustrations and status feedback; keyboard, touch, reduced motion and no-JS fallback verified. Actual app remains in private testing. |
| Trust & Safety /safety/ | Safety, report/block and privacy guidance; real links to support and policy; browser and route checks. |
| Privacy /privacy/ | Route, reading, metadata and support links verified; draft, counsel and company approval pending. |
| Terms /terms/ | Route verified; draft, counsel and company approval pending. |
| Community Guidelines /community-guidelines/ | Route verified; security/safety guidance and draft approval pending. |
| Support /support/ | Existing company contact, accessible FAQ disclosures and accessibility feedback link; keyboard and mailto target checked. Actual monitored mailbox and intake workflow require company confirmation. |
| Account deletion /account-deletion/ | In-app authenticated route guidance and neutral deletion-assistance mailto verified; public assistance requires approved ownership verification and retention/response procedure. |
| Availability /availability/ | Accurate private-testing information and support; no simulated store downloads. Store listing links require verified release. |
| All route navigation, footer, accessibility | All eight routes, local links/anchors, mobile menu, legal/support/contact links, metadata and static assets checked. No external requests, no embedded member or Admin data. |
| Hosting and security | Local preview only; CSP, noindex, local fonts and images. Private hosting access and public publication require separate authorization. |

The final browser matrix covers all eight pages at 1440, 768, 390 and 320 pixels in installed Chrome and Edge, including keyboard/touch, media failure, 200% CSS zoom, accessibility checks, resource budget and layout stability. These are local browser checks; they do not certify legal text, mailbox delivery or live hosting. Screenshot evidence is kept locally under test-results; owner visual acceptance is outstanding.
