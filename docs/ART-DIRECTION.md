# Big Belly BBQ: a simple catering brochure

## Cream palette and shorter pages

The latest refinement uses warm cream (#f8f5ee), near-white panels (#fffdf8), and soft stone secondary surfaces (#eee7db). Deep brown text and restrained brick actions give the barbecue identity warmth without a heavy tan cast. The sticky header is opaque for reliable contrast while scrolling.

Quiet linear tonal shifts add depth to the cream canvas and secondary sections. The top service strip is pale stone; the header is solid cream. Menu section links have a brick edge on interaction, and introductory headings align to the top of their explanatory copy. The header is explicitly sticky; the wordmark is the home control, leaving five useful destinations (Menu, Catering, Gallery, Our story, Contact) before the booking action. The footer retains Home in its full sitemap.

The homepage now contains its introduction, food preview and service links. Pete's full story is reserved for the story page; its repeated values/photo section has been removed. The catering page uses a distinct outdoor event photograph rather than repeating the homepage buffet portrait. Repeated booking bands remain only on the menu and catering pages, where they directly support the next step. The gallery keeps all 15 original images and both videos, so featured photos remain available in the complete archive.

The current build, functional and accessibility checks and a fresh Lighthouse run were rerun for this palette.

This is the current visual direction, superseding earlier refresh notes. The identity comes from Pete, the original mascot, food and event photographs, and clear service information.

## Rules for future changes

| Element     | Decision                                                 | Reason                                                        |
| ----------- | -------------------------------------------------------- | ------------------------------------------------------------- |
| Canvas      | Warm paper #f8f5ee; secondary surface #eee7db            | A quiet backdrop for colorful food and people                 |
| Text        | Deep brown #302820; muted text #594938                   | Warmth with readable contrast                                 |
| Accent      | Brick #793427                                            | Important actions, current navigation and occasional emphasis |
| Typography  | Self-hosted Fraunces 600; DM Sans 400/600                | Recognizable headings and straightforward practical content   |
| Headings    | Descriptive page titles; limited italic emphasis         | Make each page's purpose clear                                |
| Photography | Real archive images, natural color, stable aspect ratios | Show the actual business                                      |
| Layout      | Shared alignment, consistent spacing, simple rules       | Composition instead of decorative containers                  |
| Controls    | Compact corners, explicit labels, visible focus          | Familiar operation with restrained styling                    |

The homepage opens with Pete at a catered buffet and a photo-album link. Food photography follows in an evenly aligned preview. The promotional strip, numbered preview labels and decorative award symbols were removed. Menu, story, catering, gallery and contact titles are simpler; secondary backgrounds and booking sections share one treatment.

Photography remains archival, including original timestamps. A commissioned photo session is the most useful future visual investment. No images or business claims were fabricated.

Use shared rules in src/styles/tailwind.css before adding page-specific styles. Avoid another appended override block. Route structure remains in site.css. Preserve focus, reduced motion, feedback states and mobile access.

## Verification

- TypeScript, ESLint, PHP syntax and production build passed.
- All 29 Node tests passed, including real MariaDB authentication, persistence, search, concurrency, revocation and throttling. Zero skips.
- All 49 PHP assertions passed.
- All 15 browser checks passed across the full run, including the sticky-header/navigation test.
- Axe checks covered nine routes at 390px and 1440px. Overflow checks covered 320, 768, 1024 and 1920px.
- A separate audit found the logo's aria-label omitted its visible tagline. Removing that override lets the visible text provide its accessible name. A new regression check covers this.
- Keyboard/mobile navigation, gallery controls, downloads, video playback, deep links, reduced motion, failed submissions and the staff workflow passed.
- Current screenshots are in docs/evidence, including home-desktop.png, home-mobile.png, menu-desktop.png and the portal captures. Main public layouts and staff sign-in were visually reviewed.
- npm and Composer advisory checks reported no vulnerabilities on 10 September 2026.

Automated scans do not establish full WCAG conformance. Original videos still need captions/transcripts; actual screen-reader testing remains useful. Hosted database access, mail arrival and Apache/LiteSpeed behavior require the checks in HOSTINGER.md.

## Performance

The preceding tan-palette Lighthouse run used the production preview, Chromium and default simulated mobile settings. The earlier run is retained for comparison. These are individual lab observations, not statistical improvements or real-user measurements.

| Homepage metric          | Before  | After   |
| ------------------------ | ------- | ------- |
| Performance              | 98      | 99      |
| Accessibility            | 100     | 100     |
| Best practices           | 100     | 100     |
| SEO                      | 100     | 100     |
| First contentful paint   | 1.1 s   | 1.1 s   |
| Largest contentful paint | 2.5 s   | 2.2 s   |
| Blocking time            | 0 ms    | 0 ms    |
| Layout shift             | 0       | 0       |
| Audited transfer         | 339 KiB | 317 KiB |

The chosen event photography slightly increases transfer while making the business more personal. Original downloads and videos remain on demand. AVIF now has the same seven-day hosting cache policy as WebP. PHP's preview server does not apply .htaccess, so cache/compression behavior needs hosted verification.

The asset-budget regression check measures gzip estimates for the public and staff bundles. A new test enforces a 20 KiB public budget and 100 KiB staff budget, and prevents public routes from loading the portal bundle or third-party scripts. The existing CI workflow includes these checks; a remote GitHub Actions run has not been performed.

Raw reports: docs/evidence/art-direction-before.json, art-direction-after.json and tan-theme-lighthouse.json. Advisory reports: art-npm-audit.json and art-composer-audit.json.

## Workflow demonstration

Explore the menu, submit a fictional inquiry, sign in with a local staff account, find the inquiry and update it. Explain generated HTML for public content, React for staff operations, and SQL transactions/version checks for safe edits. Show outage-reference, concurrency, accessibility and asset-budget regression tests.

Hosted email delivery, broader accessibility coverage and refreshed photography remain future work.

## Reproduce

```sh
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run check
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run test:browser
npm run format:check
python3 scripts/package.py
```

The review database must be running. Deployment and account setup remain in HOSTINGER.md and PORTAL.md. This pass changes no schema, credentials or records.
