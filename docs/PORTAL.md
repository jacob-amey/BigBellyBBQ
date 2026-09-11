# Staff portal and database setup

The portal is for authorized catering staff. It supports email/password sign-in, a searchable and paginated inquiry inbox, status filtering, full request details, private notes, an activity history, safe concurrent editing, and sign-out. The public event form persists new inquiries to MySQL before attempting email. There is no public account registration or default production password.

## Production database

The owner identified **Hostinger MySQL/MariaDB**. No credentials or existing table schema were provided. This project adds three tables with a `bbq_portal_` prefix; it does not modify or import existing records. Hostinger supports MySQL and PDO on its Web and Cloud plans. [Official database support](https://www.hostinger.com/support/which-databases-and-data-tools-are-supported-at-hostinger/)

1. Export the existing database through hPanel/phpMyAdmin and keep the backup privately.
2. In hPanel, locate the database name, assigned username, password, and host. Use the exact prefixed names shown there. Enable PHP `pdo_mysql`.
3. Check that `bbq_portal_staff`, `bbq_portal_inquiries`, and `bbq_portal_activity` do not already exist. If they do, stop and compare schemas; do not drop or overwrite them.
4. Import `database/001-portal.sql` once in phpMyAdmin into the chosen database. Alternatively, run `BBQ_CONFIG_FILE=/private/config.php php scripts/migrate.php` via SSH from a private source directory. The migration preflights table collisions. MySQL DDL is not transactional; if an import fails midway, inspect the created tables and restore/reconcile before retrying.
5. Set the `database` section of `bbq-private/config.php`, outside `public_html`, using `server/config.example.php`. Use a database user scoped to this database. The runtime needs SELECT/INSERT/UPDATE; migrations need CREATE, and an administrator needs DELETE for retention cleanup.
6. Create the first staff account as described below. Verify real sign-in and an actual inquiry on a staging deployment before switching live traffic.

The connection uses native PDO prepared statements, UTF-8, exception handling, and UTC timestamps. Dates of events remain calendar dates. Credentials never go into JavaScript, HTML, ZIPs, or URLs. Database outages return a real error and preserve entered inquiry details. Once an inquiry is stored, failed email is recorded on it and the customer receives an acknowledgement; staff can follow up from the portal.

## Staff account creation and recovery

The CLI files belong in a **private source directory**, never the public web root. Run on the host through SSH, or from a trusted local machine with explicitly configured database access. Do not expose a web-based setup endpoint.

```sh
BBQ_CONFIG_FILE=/absolute/private/config.php php scripts/staff.php create staff@your-domain.example 'Staff Name'
BBQ_CONFIG_FILE=/absolute/private/config.php php scripts/staff.php reset staff@your-domain.example
BBQ_CONFIG_FILE=/absolute/private/config.php php scripts/staff.php disable staff@your-domain.example
```

`create` and `reset` prompt for a hidden password on a terminal. Use a unique password of 14–72 bytes. No password appears in command history. A reset or disable invalidates existing sessions on their next request. A disabled account stays disabled when its password is reset. Re-enable only through a reviewed administrative database change.

If SSH is unavailable, use this local workflow:

1. On your computer, open a terminal in the extracted source project. With PHP installed, run `php scripts/hash-password.php`. Enter a unique 14–72 byte password twice. Input is hidden; the script prints only a bcrypt hash compatible with PHP 8.2+. Keep the password in your password manager.
2. In hPanel, open the selected database in phpMyAdmin. Select `bbq_portal_staff`, then **Insert**.
3. Leave `id` blank for automatic numbering. Set `email` to your lowercase staff email, `name` to your actual name, and `password_hash` to the complete printed hash. Leave the Function dropdown empty—do not choose MD5 or PASSWORD. Keep `active` = 1, `auth_version` = 1 and the default `created_at` timestamp. Save the row.
4. Open `https://www.bigbellybarbeque.com/portal.html` and sign in with that email and the original password, not the hash. The staff password is separate from your database and SMTP passwords. There is no default login.

Do not upload the hash utility or expose a password setup page. For a reset, generate a new hash, replace only the account's hash and increment `auth_version` to invalidate existing sessions. The preferred SSH CLI handles these details automatically.

## Local demo with real persistence

Requirements: Docker Desktop running, PHP with `pdo_mysql`, and the normal Node/Composer dependencies. Local credentials in Compose are intentionally public test values. This is a real local MariaDB instance, not simulated responses. It contains no production records.

```sh
docker compose up -d --wait
export BBQ_CONFIG_FILE="$PWD/scripts/local-config.example.php"
php scripts/migrate.php
php scripts/staff.php create staff@example.com 'Review Staff'
npm run dev
```

Choose your own local review password when prompted. Visit `/portal.html`, sign in, and submit a clearly labeled sample through `/contact.html`. The preview disables email, so the request is stored and shows an email-notification warning to staff. Refresh and sign in again to verify persistence. `docker compose down` stops the database while retaining its named volume. Do not run `down -v` unless you intend to delete all local review records.

To run the database integration test:

```sh
BBQ_TEST_CONFIG="$PWD/scripts/local-config.example.php" npm run check
```

The test refuses any database other than `bbq_review` on `127.0.0.1`. It creates and removes only its own `integration-test@example.com` fixture. Normal `npm run check` skips this test if `BBQ_TEST_CONFIG` is absent; the other checks still run. CI provisions MariaDB and runs it. The workflow file is supplied but a remote GitHub Actions run has not been performed.

## Security and operational boundaries

- Server-enforced authentication on every data operation, active-account and version checks.
- Password hashing and verification with PHP's maintained APIs; no plaintext password storage.
- Regenerated session IDs, HttpOnly/SameSite Strict cookies, Secure cookies on HTTPS. Non-local HTTP is rejected. Idle expiry: 30 minutes; absolute expiry: 8 hours.
- CSRF tokens on sign-in, updates and sign-out; no cross-origin API access.
- Five sign-in attempts per 15 minutes per IP and normalized account; generic credential errors. The limit includes successful attempts. Account-based limiting can temporarily inconvenience a targeted staff member; MFA/managed identity is a future improvement if exposure increases.
- Status/notes validation, parameterized search, a 20-row page size, bounded inputs, and escaped React text.
- Optimistic version checks prevent silent overwrites. The update and activity row commit in one transaction. A conflict preserves the local draft and offers a deliberate reload.
- Every staff account has the same small operational role. No public signup, customer accounts, payment data, arbitrary SQL UI, or destructive inquiry controls.
- Staff notes must not contain payment details or unnecessary sensitive information. Decide a retention period and periodically remove obsolete inquiries through a reviewed administrator process; activity rows cascade with their inquiry. Backups must follow the same retention policy.
- Public submissions are rate-limited, but not fully idempotent across an uncertain network retry. The UI avoids automatic retries and warns to check before resubmitting. Email has no automatic retry queue; staff see pending/failed notifications and can follow up.

## Recovery

For portal outages, ask staff for the support reference shown in the error. Match it to the JSON record in the PHP error log (service `bbq-portal`, field `requestId`). The response header `X-Request-ID` carries the same value. Logs include the exception class, not its message or customer content; investigate configuration privately. See [the latest verification report](HEADER-AND-LOGIN.md) for the outage regression test.

Keep the database and private configuration when rolling back public files. Before removing this portal, export its new tables: they may contain inquiries accepted during an email outage. Restoring an old mail-only site without checking those records could leave requests unanswered. Never drop portal tables just to undo the visual redesign. Full database restore can overwrite newer records, so prefer restoring into a separate database and reconciling changes.
