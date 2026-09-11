# Architecture decisions

## 1. Generate complete pages, retain the PHP boundary

**Context.** The original site consisted of seven HTML documents, six browser scripts, one 1,586-line stylesheet, two JSON data files, and a PHP mail handler. There was no package manifest, dependency lockfile, test suite, database, login, or server-rendered application. The business needs content, browsing, and event inquiries.

**Decision.** Use Node 24 and strict TypeScript at build time. Small named renderers compose the header, footer, buttons, images and form. Nine HTML documents are generated, preserving all seven original URLs and adding a 404 page and staff portal. CSS and tiny browser modules enhance the result. A PHP 8.2+ endpoint handles mail.

**Benefits.** Shared navigation and metadata do not drift across seven edited files. The menu and services have one authoritative data source rather than a JSON response and a second fallback copy. Content is available immediately, with no hydration, runtime fetch, router fallback, or production Node process.

**Alternatives.** React/Vite would work but would introduce a client rendering lifecycle for a mostly content site. Astro is a reasonable future migration if page count, reusable content collections or editor needs grow. A full PHP template system would remove the Node build but tie every content page to PHP execution. The present generator is intentionally small; it is not a home-grown framework.

**Tradeoff.** Template strings are less ergonomic than a framework’s HTML-aware templates. TypeScript verifies data and code, while the regression suite verifies emitted routes, assets and content. There is no automatic content editor or hot reload. Every content change requires a build.

## 2. Keep existing routes and data

`index.html`, `menu.html`, `catering.html`, `about.html`, `gallery.html`, `contact.html`, `thank-you.html` and all eight menu fragment IDs remain available. Production routing uses actual files, not an SPA rewrite. The custom error document uses root-relative resources so nested missing paths work.

Original menu and services records survive. Current prices require confirmation with the business. The original PNG and two MP4s are copied without modification. Unused image duplicates and unreferenced stock illustrations are omitted from the new working copy; the original folder remains the recovery source.

## 3. Progressive enhancement with bounded state

- Navigation state is one expanded/collapsed flag. A separate no-JavaScript stylesheet leaves links visible when scripts are disabled; it avoids collapsing a visible menu after first paint.
- The gallery uses native `<dialog>`, which provides modal focus containment and background inertness. Its only state is the current image index and the trigger to restore focus to. All image links remain directly usable without scripts.
- The form keeps current inputs in the DOM, not local storage. A disabled submit button prevents concurrent clicks. Server errors preserve values; a native POST re-renders escaped values. Network uncertainty is surfaced without silently retrying.
- Menu navigation is native fragment navigation. Smooth scrolling was removed after it made direct-link checks unstable; anchors now land above the sticky header consistently.

## 4. A real email service, with limited responsibilities

The server separates pure validation (`validateInquiry`), locked abuse counters (`allowInquiry`), transport (`sendInquiry`), and the HTTP response boundary. PHPMailer 7 is installed through Composer, but the deployment includes only the three required class files and their license rather than a full dependency directory.

Requests are limited to 20 KB. Fields are required scalar UTF-8 strings with limits; phone length, event allowlist and actual calendar dates are checked server-side. Honeypot submissions are silently accepted without sending. Explicit cross-site Origin/fetch metadata is rejected. The form is public and unauthenticated, so this is abuse reduction rather than an account CSRF-token workflow. Clients without Origin headers are still validated and rate-limited.

The rate limiter uses 256 possible bucket files, file locks and short-lived counters keyed by a hash of the remote IP. It stores no names, email addresses or messages. Expired entries are pruned when their bucket is accessed. A shared IP can exhaust its five attempts; visitors are given the phone fallback. Persistent coordinated spam would justify a stronger edge-level control.

There is no user-facing upload, booking calendar or payment system. Staff authentication and database persistence were added as described in decision 6. `mail()` acceptance is not durable database persistence or proof of delivery. SMTP credentials and DNS verification belong to the host account.

## 5. Design and performance

The visual identity combines the existing mascot and real photography with self-hosted Fraunces headings (normal and italic), DM Sans text, toasted tan surfaces, deep brown and brick accents. Subtle gradients add depth within that palette. Menu sections use numbered editorial rows, catering uses service rows, the story uses long-form photography, and booking uses a direct two-column layout. The sticky header keeps five focused destinations in view; Home remains in the wordmark and footer sitemap.

All fonts are local and licensed. Responsive media uses only formats present on disk. Videos use `preload="none"`; the 12.2 MB original PNG is downloaded only on request. One small shared script runs on all pages; gallery and contact logic load only where needed. There is no analytics, third-party embed or tracking cookie.

See the verification report for actual measurements and remaining accessibility work. Performance scores are evidence under stated conditions, not guarantees.

## 6. React staff portal and additive MySQL persistence

A later requirement added staff login and a Hostinger MySQL database. The public rendering architecture stays proportionate; React 19, strict TypeScript, and Vite power only `portal.html`. `Login`, `Inbox`, and `Detail` components own their view state, while `api.ts` owns request timeouts, errors, and CSRF token handling. Aborted reads cannot replace newer results. There is one staff workspace, so a routing or global state library would add little value. React's official guide describes the tradeoffs of starting with a build tool: framework features must be added deliberately if the application grows. [React guide](https://react.dev/learn/build-a-react-app-from-scratch)

PHP/PDO is a practical fit for the confirmed Hostinger MySQL provider and existing PHP hosting. A Node/Next backend would require confirming another hosting capability without improving this small workflow. PHP boundaries authenticate every protected request; prepared SQL stays in server code. The three new prefixed tables preserve existing data. `version` is an optimistic concurrency token: an update affects one expected version, and its audit event commits in the same transaction.

Email follows durable inquiry storage. A notification outage marks the saved inquiry failed rather than asking the visitor to resubmit. This avoids a common duplicate-producing failure mode, but is not a transactional outbox: there is no background retry worker. Staff handle pending/failed notifications explicitly. API responses and session data are never cached. Password reset/disable invalidates sessions via `auth_version`. Staff share one restricted operational role; no multi-tenant authorization is implied.

The supplied GitHub Actions workflow provisions MariaDB and runs the same checks. Its remote execution remains unverified until the repository is uploaded. SQL schema, session lifetimes, rate limits, and deployment assumptions are documented in [PORTAL.md](PORTAL.md).

The shared brand components are compiled with Tailwind v4 in `src/styles/tailwind.css`, including typography, colors, buttons, photography frames and responsive refinements. `site.css` supplies route-specific structure and existing interaction states; the compiled brand sheet loads last so the public pages and React portal share one appearance. No browser CDN or Tailwind runtime is required.
