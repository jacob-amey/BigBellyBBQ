# Header and staff login refinement — 10 September 2026

## What changed

The shared header now uses a slim warm tan service strip, a layered parchment navigation surface, the original mascot and a compact serif wordmark. A brick underline identifies the current page; a dark booking button has the strongest visual weight. This reduces competition between the header and the food photography. The latest tan palette and navigation reduction are documented in [ART-DIRECTION.md](ART-DIRECTION.md).

Two competing appended header style blocks were replaced with one responsive component section in the Tailwind source. The design-system review informed the shared typography, spacing, state treatment and mobile behavior. Public pages and the React portal use the same header.

The expanded mobile menu has six clear destinations and a booking action. Its content scrolls on short landscape screens. Escape returns focus to the menu button; clicking a link's nested arrow also closes the menu. Navigation remains available without JavaScript.

Login keeps the entered email after rejected credentials, moves focus to the actionable error, prevents repeated submission while pending, and keeps password visibility explicit. The server normalizes email before validation, lookup and rate limiting.

Every portal API response now carries a random server-generated X-Request-ID. Error bodies contain the same reference. On server failures, the React client displays that reference; the PHP log records it with the service, status and exception class. Logs deliberately omit exception messages, SQL, passwords, email addresses and inquiry content. This is lightweight operational diagnosis, not a replacement for monitoring or log retention.

No database migration is required for this update. Existing accounts, inquiries, session protections, CSRF checks and concurrency controls are preserved.

## Verification performed

On the local production build with PHP 8.5.3 and the existing MariaDB review database:

- TypeScript checks, ESLint, PHP syntax checks and production build passed.
- All 26 Node tests passed with zero skips, including the real database integration test.
- All 49 PHP validation and rate-limit assertions passed.
- All 13 Playwright tests passed in Chromium, including authenticated inquiry submission, search, update, persistence and logout.
- New regression checks cover normalized login email, unique response references, safe outage responses matching server logs, rejected-login focus and password visibility.
- New mobile-menu checks cover 320 × 568 and 844 × 390, including accessibility scanning, reaching the booking action and following its nested arrow.
- Automated accessibility checks passed on nine routes at 390px and 1440px. Overflow checks passed at 320, 768, 1024 and 1920px.
- Gallery interactions, original menu download, video playback, deep-link refresh, reduced-motion controls, no-JavaScript navigation and inquiry failure recovery passed.

Rendered screenshots were inspected for the header, home, menu, story, catering, gallery, contact and staff screens. Current full-page captures are in [evidence](evidence/); focused header views are in [screenshots](screenshots/). Historical audit files remain in evidence and do not represent fresh performance measurements. No new Lighthouse measurement was taken for this refinement.

These checks do not establish full WCAG conformance or verify live Hostinger database access, SMTP delivery, or real-user performance. Those remain deployment checks in [HOSTINGER.md](HOSTINGER.md).

## Reproduce

```sh
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run check
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run test:browser
npm run format:check
python3 scripts/package.py
```

The local MariaDB service must be running first. See [PORTAL.md](PORTAL.md) for account creation and configuration.

## Workflow demonstration

Show the mobile header and keyboard behavior, then deliberately enter an incorrect staff password and recover. Sign in with a local review account, submit a fictional inquiry, search it and update its status. Explain how optimistic concurrency prevents overwrites. Finally, show the outage regression test: the browser receives a safe support reference, and an administrator can match that reference to a server log without exposing customer data.

The stack remains proportionate: generated HTML and TypeScript for public content, React for the staff workspace, Tailwind for shared presentation, and PHP/PDO with MySQL/MariaDB for persistent operations. This runs on the existing PHP hosting model without requiring a Node application server.
