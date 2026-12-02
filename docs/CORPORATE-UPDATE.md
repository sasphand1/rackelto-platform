# Rackelto corporate website update — 2026-12-02

## Central public design contract
- `public/assets/corporate.css`: single public stylesheet and design tokens, component rules and responsive breakpoints.
- `public/assets/site.js`: single public rendering module with shared header, footer, navigation, company details, page introductions, content sections and CTA.
- HTML entry points are lightweight shells. Admin and IMS assets deliberately remain isolated.
- Locked viewport acceptance widths: 390, 1024, 1440, 1920 and 2560 CSS pixels. Wide content is capped at 1856px and centered; the exact cap is inferred from scaled Pulsr references, not original CSS.
- Primary navigation: Home, Services, Company, Partners, Contact. Legal pages are footer-only. Old service and industry URLs return HTTP 301 on the Node server; static fallback pages also forward visitors.
- Partner registration remains on the existing partner subdomain. Existing API contracts, forms, database, admin and IMS implementation retained. No schema migration required for this change.

## Validation and release
- Existing Node test suite: 46 passed, 0 failed.
- Isolated Chromium DOM/layout tests: nine public pages at five widths; 45 passed, including overflow, shared header/footer and form presence; mobile menu opens and closes with Escape. Homepage image assets verified locally.
- Environment blocks browser HTTP navigation. Tests injected actual CSS and JS into isolated browser documents and selected the page key explicitly. This is not a live-server, mobile-device, accessibility, SEO or API integration test. Preview captures use local embedded copies of existing images.
- Before deployment, run `npm ci`, `npm test` and smoke-test each existing corporate/partners/admin deployment role with actual environment variables and MySQL. Check contact and partner submission, CSRF, mail delivery, redirects, cache refresh, and real-device rendering. No production deployment was performed.
- Corporate number and address checked against available Companies House officer record and corroborating company records on 2026-12-02. Confirm official register before release: https://find-and-update.company-information.service.gov.uk/company/17532291. Telephone supplied in prior corporate materials, not independently called. Legal notices are initial drafts and require review against actual privacy/retention practices before publication.
- Public content is client-rendered as in the original application; search indexing should be verified after deployment.
