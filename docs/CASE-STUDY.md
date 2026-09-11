# Big Belly BBQ: from a static brochure to a dependable catering workflow

Current visual refresh and fresh verification results: [Final refresh review](REFRESH.md). Earlier measurements below are retained as historical context.

## Problem

The supplied site already described a real catering business and had worthwhile assets and a working PHP mail path. Its implementation mixed duplicated fallback markup with browser-fetched content, spread shared layout across seven documents, and had no reproducible build or test suite. Six gallery lightbox slides inferred missing image variants. Form validation disagreed between the browser and server, and failure redirects discarded entered details. Missing hosting files made deployment instructions unreliable.

The design needed a stronger hierarchy and better responsive behavior while retaining the business's purpose. The staff portal adds persistent inquiry management using the existing Hostinger PHP/MySQL environment.

## Implementation

The public pages use a small strict-TypeScript build system. Menu and service data are rendered once into HTML, so visitors get useful content without waiting for a JSON fetch. Shared layout, imagery and form components reduce repetition. All original routes, category fragments, photos, videos, and the downloadable menu survive.

The visual direction takes cues from printed BBQ menus: warm paper, charcoal, restrained red, Fraunces headings and DM Sans body text and real event photography. Dense content becomes readable menu rows and deliberate editorial sections. Forms, native image dialogs, error states and a mobile menu receive the same attention as the hero. Local fonts, responsive AVIF/WebP images and small public scripts keep delivery efficient.

The staff workspace adds React, TypeScript, Vite, a PHP JSON API and MySQL/MariaDB. The scope is a useful business operation: review, search and track catering inquiries. Passwords are hashed, sessions are regenerated, tokens protect writes, and authorization is enforced on the server. Public requests are persisted before email. Staff can see notification failures and respond from the saved record.

A version column protects concurrent edits. Updating a request and recording its activity happen in one transaction. Stale updates fail with a conflict instead of silently replacing another person's notes. Account version checks invalidate sessions on password reset/disable.

## Evidence

See [VERIFICATION.md](VERIFICATION.md) and the raw files in `evidence/`. Checks include strict typing, lint, content parity, local mail transport capture, failure handling, real MariaDB API tests, and desktop/mobile browser review. The original local homepage measured 99 Lighthouse performance; the revamped page scored 98 in the final comparable mobile run while reducing transferred bytes and eliminating its measured layout shift. The one-point difference is not treated as a meaningful speed regression in a single local run. These are individual local lab runs, not field metrics or a claim of increased bookings.

## Tradeoffs

- A custom TypeScript generator is smaller than a full content framework but requires maintaining a small build script. An Astro migration could make sense if editors need a larger content system.
- React is isolated to the authenticated workspace. Next.js/server rendering would introduce hosting requirements without clear value for this one-screen operational app.
- PHP matches the existing hosting and mail service. SQL uses PDO rather than an ORM because the schema and query surface are small and explicit.
- The schema is additive. No supplied inquiry database exists, and no unknown Hostinger records are changed or silently imported.
- Email is not an exactly-once queue. Pending/failed notifications are visible to staff; automatic retry/outbox processing is future work.
- Staff have a single operational role. Managed identity/MFA, invitation flows and a richer role model would be warranted for a larger team.

## Inquiry lifecycle

Trace one inquiry across validation, persistence, notification, authenticated retrieval and a versioned update. Explain why a failed notification should not erase a successfully saved inquiry. Demonstrate a stale update test and the transaction that prevents inconsistent audit history. Discuss the decision to keep public pages static and load React only where stateful interaction is useful.

## Limitations and future work

The operator has confirmed deployment and staff sign-in on Hostinger. SMTP inbox delivery and video captions remain outstanding. A privacy retention process, MFA, a durable mail outbox and additional screen-reader/device coverage are reasonable next steps after confirming real operational needs.
