# Big Belly BBQ

[Visit the catering site](https://bigbellybarbeque.com/) · [Staff inbox](docs/evidence/portal-inbox-desktop.png) · [Inquiry detail](docs/evidence/portal-detail-desktop.png)

The public site generates HTML from TypeScript so visitors can browse the menu without JavaScript. A separate React portal lets staff search and update catering inquiries through a PHP API backed by MySQL or MariaDB.

**What happens when two people edit one inquiry?** The [database update](server/database.php#L41) checks the version the editor opened. A stale save returns HTTP 409. A successful update and its activity entry commit together. The [integration test](tests/portal.test.mjs#L141) checks that a rejected edit leaves the saved notes intact.

The screenshots use local test data. The live portal is for staff. [Run the isolated demo](docs/PORTAL.md) or review the [verification record](docs/VERIFICATION.md).

![Big Belly BBQ homepage](docs/evidence/home-desktop.png)

## Quick start

Current direction: [visual guidelines, accessibility, performance and verification](docs/ART-DIRECTION.md). Previous refinement: [header and staff login](docs/HEADER-AND-LOGIN.md).

Requirements: Node.js **24 LTS**, npm **11 or 12**, PHP **8.2+** with `mbstring`, `openssl`, and `pdo_mysql`, Composer **2**, and Python **3** for ZIP packaging. Development was verified with Node 24.19.0, npm 12.0.2 and PHP 8.5.3. Both dependency lockfiles are included.

```sh
npm ci
composer install --no-dev --prefer-dist --no-interaction
npm run dev
```

Open `http://127.0.0.1:8081`. The local preview deliberately disables the operating system mail command. Without database configuration, a valid inquiry produces an honest delivery error while preserving its fields. With the local database enabled, the inquiry is saved and its notification is marked failed. This is a safe preview configuration, not a simulated production submission. Automated tests capture successful email locally in a temporary directory; no messages leave the machine.

For page/style changes, run `npm run build` in a second terminal and refresh. There is no background watcher or hot reload. Restart the preview only for PHP process/environment configuration changes.

## Commands

| Command                        | Purpose                                                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `npm run dev`                  | Build and start the safe PHP preview                                                                                  |
| `npm run build`                | Generate nine HTML pages, client JS, media, and PHP release into `dist/`                                              |
| `npm run preview`              | Serve the existing production build locally with mail disabled                                                        |
| `npm run typecheck`            | Strict TypeScript checks for build and browser code                                                                   |
| `npm run lint`                 | ESLint plus first-party PHP syntax checks                                                                             |
| `npm test`                     | Build; run content, browser-logic, HTTP integration and PHP tests                                                     |
| `npm run check`                | Typecheck, lint, build and Node/PHP checks. Portal integration needs `BBQ_TEST_CONFIG`. Run browser tests separately. |
| `npm run test:browser`         | Playwright public and staff journeys (install Chromium first)                                                         |
| `npm run format`               | Format maintained source and documentation                                                                            |
| `npm run package`              | Check and create separate deployment and source ZIPs                                                                  |
| `composer audit` / `npm audit` | Check dependency advisories                                                                                           |

## How it is organized

```text
src/
  build.ts                    Release assembly and route definitions
  components/                 Shared layout, image, CTA and form renderers
  pages/                      Page-specific HTML composition
  data/                       Menu, services, photos, public business settings
  portal/                     React sign-in, inbox, inquiry details and typed API client
  client/                     Navigation, native-dialog gallery, form, validation
  styles/site.css             Shared visual system and responsive page layouts
server/
  booking.php                 Validation, rate limiting, real mail transports
  form-handler.php            HTTP boundary and progressive-enhancement responses
  database.php                PDO queries and transactional updates
  portal-api.php              Authentication, sessions and authorized data endpoints
  config.example.php          Safe server configuration example
database/001-portal.sql       Additive staff/inquiries/activity tables
public/                       Only referenced business media and hosting rules
scripts/                      Reproducible release packaging and audit helpers
tests/                        Core logic and local HTTP regression tests
docs/                         Architecture, evidence, deployment and demo guides
dist/                         Generated Hostinger web root (do not edit by hand)
```

Public pages are generated as fast static HTML with small TypeScript enhancements. The staff portal uses **React, TypeScript, and Vite**, backed by a **PHP JSON API and MySQL/MariaDB**. It supports secure staff sign-in, search/filtering, pagination, private notes, status updates, activity history, and concurrency protection. React loads only on the portal route. No Node server is required on Hostinger. There is no checkout, payment flow, or public customer registration.

The visual system uses one deliberate light presentation: warm linen, deep brown type, brick red, and muted brass accents. Self-hosted Fraunces and DM Sans keep typography consistent across devices. Tailwind v4 compiles the shared brand components, while route-specific layouts retain their own structure. See [art direction](docs/ART-DIRECTION.md) and [verification](docs/VERIFICATION.md) for current evidence.

Read [Portal setup](docs/PORTAL.md) for the additive SQL migration, private database configuration, staff account creation, and a real local MariaDB demo. Production uses Hostinger MySQL/MariaDB with private connection settings. Existing tables are left untouched. New public inquiries are stored when database configuration is enabled, then email is attempted. Without database configuration, the original email-only workflow remains available and the portal reports unavailable.

### Local portal review

```sh
docker compose up -d --wait
export BBQ_CONFIG_FILE="$PWD/scripts/local-config.example.php"
php scripts/migrate.php
php scripts/staff.php create staff@example.com 'Review Staff'
npm run dev
```

Choose a local password at the prompt. Open `/portal.html`. Use only clearly labeled test requests. Run `BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run check` to include the MariaDB integration tests. Production has no seeded account or sample database.

## Editing content

- **Menu:** edit `src/data/menu.json`. Keep category IDs stable to preserve external links. Prices remain available by inquiry; the original downloadable menu is labeled as an archive whose prices need confirmation.
- **Catering and awards:** edit `src/data/services.json`. The three service types, specialties, process and award details feed the corresponding pages. `pitmaster_intro` is retained as source history; the revised story copy lives in `src/pages/about.ts`.
- **Photos:** edit `src/data/gallery.json`. Explicitly supply existing full-size and thumbnail paths. Never infer a file format that is not present.
- **Contact/domain:** edit `src/data/site.ts`, then review `server/config.example.php`, the handler’s default recipient/sender and the contact fallback wording together. Event-type options are generated into the form and the server allowlist from one source.
- **Page copy:** edit the relevant file in `src/pages/`. Business content is maintained alongside the page templates.
- **Media:** keep new assets under `public/`. The build includes referenced assets only. The `image()` helper uses existing AVIF/WebP and size variants; it does not generate new image files. Keep originals separately before replacing them.

Run `npm run check` after edits. Do not edit `dist/`: the next build recreates it.

## Booking and privacy

The form posts to `form-handler.php`. Native HTML submission works without JavaScript. With JavaScript, the same endpoint returns JSON and the form retains details on errors. The server independently validates every field, rejects malformed arrays and control characters, checks Eastern-time dates, uses a fixed configured sender, and limits valid attempts to five per connection per 15 minutes.

The default transport retains PHP `mail()` compatibility. Authenticated SMTP is recommended for the Hostinger release. Real credentials belong in a private configuration file **above** `public_html`. No API key or password belongs in `src/`, `public/`, `dist/` or a ZIP. See [Hostinger deployment](docs/HOSTINGER.md).

A successful response means the mail transport accepted the inquiry. It does not prove inbox delivery or reserve an event date. There is no automatic retry after an uncertain network result, because that could send duplicate inquiries.

## Review and demonstration

- [Feature preservation and final status](docs/FEATURE-PRESERVATION.md)
- [Architecture and tradeoffs](docs/ARCHITECTURE.md)
- [Engineering case study](docs/CASE-STUDY.md)
- [Verification evidence and limitations](docs/VERIFICATION.md)
- [Hostinger upload and recovery guide](docs/HOSTINGER.md)
- [Application walkthrough](docs/INTERVIEW.md)
- [Content and launch checklist](docs/CONTENT-CHECKLIST.md)
- [Asset and dependency notices](docs/THIRD-PARTY-NOTICES.md)

## Known limits

The site is deployed on Hostinger, and staff sign-in has been confirmed by the operator. SMTP inbox delivery and SPF/DKIM configuration still require verification. The two original videos have no supplied captions or transcripts. The site was visually reviewed and audited in Chromium; a broader physical-device and assistive-technology matrix remains future work. Lab performance numbers are not real-user measurements.

The original supplied folder remains unchanged. A SHA-256 inventory of its 261 files is included in `docs/evidence/original-inventory.json`. No inquiry database was supplied. The new portal uses an additive migration and leaves existing Hostinger tables untouched.

## Browser regression checks

After building, run `npx playwright install chromium`, then `BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run test:browser`. The suite starts a separate PHP test server on port 8085 and captures reviewed desktop/mobile screenshots. It includes all public routes, gallery/focus behavior, the authenticated inquiry journey, no-JavaScript public navigation, and a controlled frontend failure response. The separate HTTP suite exercises real mail failures. Set `CHROME_PATH` only if using an already-installed compatible Chromium binary. Test output directories are excluded from Git and ZIPs.
