# Big Belly BBQ — final visual refresh

The subsequent [header and login refinement](HEADER-AND-LOGIN.md) supersedes the header treatment and test counts below. The service strip now uses warm stone rather than dark brown.

## Design direction

A local catering business with a real pitmaster and a family photo archive should feel like a place and a team, rather than a product landing-page template. This refresh uses the existing mascot, actual food, and event photographs as its identity. Photography and business information come from the existing business archive.

- **Typography:** self-hosted Fraunces 600, in normal and italic, for expressive but readable headings. DM Sans for navigation, descriptions, forms, and staff operations. The font files and their licenses ship with the site; rendering no longer depends on a visitor having Baskerville installed.
- **Palette:** warm linen `#f7f4ee`, deep brown `#302820`, brick `#8b3e2f`, and restrained brass `#dab67d`. One light presentation throughout. High-contrast deep brown remains in the narrow location strip and footer.
- **Composition:** a compact food-led introduction, an offset selection of menu favorites, Pete's photograph and story, and useful service rows. The gallery alternates wide event scenes with smaller details. Secondary pages use quieter sentence-case headlines and consistent editorial spacing.
- **Photography:** natural colors, useful aspect ratios, and CSS crops on featured food images. Removed the heavy frame, color overlays, rotated stamp, and striped promotional band. Gallery originals and downloads remain unchanged. These are genuine archive images, including their original timestamps; a new business photoshoot would improve source quality further.
- **Interaction:** consistent primary and secondary actions, legible captions, visible focus, responsive mobile navigation, usable forms and staff controls, and reduced-motion support.

## Engineering choices

Tailwind v4 now compiles the shared brand styling, tokens, typography, buttons, image presentation, and responsive refinements in `src/styles/tailwind.css`. Existing route structures and interaction styles remain in `src/styles/site.css`. The compiled brand sheet loads after portal CSS, so the React workspace shares the same identity. Both public style sheets are minified for deployment.

The public pages remain generated HTML with focused TypeScript enhancements. React and its JavaScript bundle load only on the staff portal. PHP and MySQL/MariaDB preserve real server validation, sessions, inquiry storage, search, activity history, and concurrency protection. The refresh does not change database structures or existing records.

Font preloads and predictable mobile button stacking prevent the font-driven layout shift found during review. Media remains lazy loaded below the initial viewport; videos load on demand.

Official implementation references: [Tailwind directives](https://tailwindcss.com/docs/functions-and-directives), [Fontsource installation](https://fontsource.org/docs/getting-started/install).

## Verification

Run from the project root with the isolated local database described in `PORTAL.md`:

```sh
npm ci
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run check
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run test:browser
npm run format:check
```

- Clean lockfile installation completed, with zero npm audit findings at installation time.
- Production build, TypeScript checks, ESLint, and PHP syntax checks passed.
- All **25 application tests** passed, with **zero skips**. This includes real MariaDB login, session protections, CSRF rejection, persistence, search, transactions, concurrent-edit conflicts, logout, account revocation, and throttling.
- All **12 browser tests** passed, with **zero skips**. These cover every public route, staff login/inbox/detail/logout, validation, failure-draft preservation, 15 gallery images, category deep links, no-JavaScript public access, menu downloads, both videos playing, reduced motion, and visible focus.
- Axe checks returned zero violations for the selected WCAG A/AA rules on nine routes at 390px and 1440px, and in the authenticated staff screens exercised by the workflow.
- Overflow checks covered all nine routes at 320, 768, 1024, and 1920px. Full-page screenshots cover public routes at 390px and 1440px and staff login, inbox, and detail screens at mobile/desktop sizes.
- Visual review included the homepage, menu, catering, story, gallery, contact, confirmation, 404, and staff workspace. Image capture now waits for decoding, so a loaded-but-not-yet-painted photo cannot silently disappear from evidence.

Current logs: `docs/evidence/refresh-application-tests.txt` and `docs/evidence/refresh-browser-tests.txt`. Older logs and Lighthouse reports are historical, not evidence of this exact revision.

## Performance

Lighthouse mobile lab run against the production build served locally by PHP, using Chrome for Testing, default Lighthouse simulated mobile throttling:

| Measure                  | Final result |
| ------------------------ | -----------: |
| Performance              |           98 |
| Accessibility            |          100 |
| Best practices           |          100 |
| SEO                      |          100 |
| First contentful paint   |        1.1 s |
| Largest contentful paint |        2.5 s |
| Total blocking time      |        40 ms |
| Cumulative layout shift  |            0 |

Report: `docs/evidence/refresh-lighthouse-home-final.json`. These are local lab measurements, not real-user or Hostinger measurements. The earlier tuning run was 84 performance with 0.101 CLS; it ran alongside other tests, so its timing scores are not a controlled before/after benchmark. The specific font/button layout-shift cause was corrected and the final run recorded zero shift.

## Limits and deployment

Passing automated checks is not a claim of full WCAG conformance. Original archive videos still need accurate captions/transcripts. Their playback and downloads have been verified.

The database was verified against the existing isolated `bbq_review` MariaDB instance at 127.0.0.1:3307, using test fixtures that are cleaned up afterwards. Hostinger credentials and real outbound email delivery still require owner configuration and a staging verification, as documented in `HOSTINGER.md` and `PORTAL.md`. No live site was published.

Upload the contents of `big-belly-bbq-hostinger.zip` into the intended Hostinger `public_html` after backing up the existing files. Keep private database configuration outside the public directory. Preserve the existing database when uploading this visual refresh. The ZIP includes actual production assets, PHP endpoints, font licenses, and hosting configuration; it excludes source tests, development dependencies, secrets, and macOS metadata.

## Workflow walkthrough

1. Show the responsive homepage and explain why the design uses the real business archive and self-hosted typography.
2. Open the menu at a category deep link, then demonstrate the gallery with the keyboard and download the original menu.
3. Submit a clearly labeled local inquiry, sign in to the staff portal, find it, change status, and save private notes.
4. Explain the split between static public content and React staff interactions, with PHP/MySQL handling server state.
5. Show the passing database tests, accessibility checks, and production performance report. Explain the remaining caption and hosting-verification limits honestly.
