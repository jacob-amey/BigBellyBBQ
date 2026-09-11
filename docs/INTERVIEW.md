# Application walkthrough

Use a local/staging database with explicitly fictional records. Never demonstrate with production customer data.

1. **Purpose (45 seconds).** Explain that Big Belly BBQ needed a clearer catering website and a way for staff to track requests. Show the food-led homepage, menu categories, mobile navigation, and contact form.
2. **One complete journey (90 seconds).** Submit a labeled sample request. Sign in to the staff portal, find the inquiry, filter it, open its details, write a short note, and mark it contacted. Refresh or sign out/back in to show real database persistence. The local preview intentionally disables email; point out that the request survives this failure.
3. **Architecture (60 seconds).** Open `src/build.ts`, `src/portal/Inbox.tsx`, `src/portal/api.ts`, and `server/database.php`. Explain public HTML generation, React only for the portal, a server-side API, and credentials outside the browser. Explain why PHP/MySQL fits the existing Hostinger environment.
4. **Reliability (60 seconds).** Show `updateInquiry` and its SQL version condition. Explain the 409 response if another staff member saved first, and the transaction linking an update to its activity record. Show the regression test rather than claiming this is “fully secure.”
5. **Verification (60 seconds).** Run `npm run check` with the documented local database config. Discuss actual Lighthouse results, responsive screenshots, validation failure handling, and the distinction between local tests and hosted SMTP verification.
6. **Tradeoffs (45 seconds).** Explain why there is no payment system or customer registration, why there is no background mail worker yet, and what would trigger adopting managed identity or a larger framework.

## Engineering decisions

- Why store the inquiry before sending email? A transport failure must not lose a valid request or encourage a duplicate.
- Why no browser token storage? Server sessions with HttpOnly cookies reduce token exposure; server checks still decide access.
- What stops SQL injection? Bound values in native prepared statements, allowlisted statuses, and validated numeric pagination. A table name never comes from user input.
- What happens if two staff members edit? The expected version condition admits one update; the next receives a conflict and keeps its draft.
- What was preserved? All seven original routes, eight categories/anchors, fifteen photos, two videos and original menu artwork.
- Remaining verification: SMTP inbox delivery, broader assistive-technology coverage, and live traffic performance. The operator has confirmed deployment and staff sign-in.
