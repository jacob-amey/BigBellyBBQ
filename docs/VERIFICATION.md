# Verification record

## Portal integration and recovery · 21 December 2026 UTC

[GitHub Actions run 50726785633](https://github.com/jacob-amey/BigBellyBBQ/actions/runs/50726785633) verified [712e36d](https://github.com/jacob-amey/BigBellyBBQ/commit/712e36d621c3a96fb3e5c9df66a46e3c266d035d) on Ubuntu 26.04 with Node 24.24.0, PHP 8.2.37, MariaDB 11.8 and Playwright 1.63.0. Type checks, lint, build and formatting passed. The run passed 29 Node tests with zero skips, 49 PHP assertions and 16 Chromium checks.

[The initial browser run](https://github.com/jacob-amey/BigBellyBBQ/actions/runs/50725562277) received a portal service error during invalid sign-in. Passing the absolute fixture path to the PHP server restored the database journey. The additional browser check simulates a history refresh failure after a successful save. It verifies a read-only retry, a preserved draft, conflict handling and session expiry. CI uses an isolated database and disabled mail delivery. It does not exercise production hosting, inbox delivery or customer records.

## Cream refresh — 10 September 2026

The current release uses cream/near-white surfaces, an opaque sticky header, stone secondary panels, and brown/brick text and controls. Desktop home, catering and staff sign-in screenshots and mobile menu/contact screenshots were visually reviewed for hierarchy, contrast and consistency. The existing route screenshots were refreshed by the browser suite.

The current check passed TypeScript, ESLint, PHP syntax, production build, all 29 Node tests with zero skips, and 49 PHP assertions. The additional test checks the offline password-hash helper, including matching passwords and rejection of invalid input. The first database check failed because Docker was stopped; restarting the existing database restored the integration checks without changing its schema.

The cream Lighthouse report scored 95 performance, 100 accessibility, 100 best practices and 100 SEO, with 2.2 s LCP, 200 ms blocking time and zero layout shift. This local simulated-mobile observation overlapped with browser testing, so it is not a controlled before/after performance comparison. Raw report: `evidence/cream-theme-lighthouse.json`. Asset-budget checks passed. The older measurements below remain historical.

Current visual refresh and fresh verification results: [Art direction](ART-DIRECTION.md). Earlier measurements below are retained as historical context.

The project was checked locally on 10 September 2026 with Node 24.19.0, npm 12.0.2, PHP 8.5.3, Composer 2, Chromium, and MariaDB 11.8. These checks describe the evidence that exists; they are not a claim that the hosted site has been verified.

`npm run check` passed with strict TypeScript checks, ESLint, PHP syntax checks, 28 Node tests, and 49 PHP validation/rate-limit assertions. With `BBQ_TEST_CONFIG` set to the isolated local MariaDB configuration, the portal suite also passed authentication, CSRF, session revocation, persistence, search, pagination, optimistic conflict handling, logout, and rate limiting.

The Playwright suite covers all public routes at 390px and 1440px, loaded media, no-JavaScript navigation, sticky-header behavior, concise navigation, keyboard menu and gallery behavior, form validation, controlled network failure, and a complete customer-to-staff workflow. The latest run passed all 15 checks.

The final browser evidence is in `docs/evidence/`: homepage and portal screenshots, mobile and desktop detail views, responsive route results, browser test output, Lighthouse JSON, and dependency audit JSON. The current tan-theme Lighthouse homepage run scored 99 performance, 100 accessibility, 100 best practices, and 100 SEO on the comparable mobile preset, with 2.2s LCP, 0ms TBT, 0 CLS, and 317 KiB transferred. The portal run scored 100 accessibility, 100 best practices, and 0.69 SEO because authenticated/noindex pages are intentionally not crawlable; its performance run is affected by the session/API boundary and is not a public-page target.

The following still require a staging or production check: Hostinger PHP and `pdo_mysql`, the actual database credentials and existing schema, real SMTP delivery and SPF/DKIM/DMARC, HTTPS/canonical redirects, backups and restore, video captions, and broader assistive-technology/device coverage. No live deployment, database mutation, or outbound test email was performed.
