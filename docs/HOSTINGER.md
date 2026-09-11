# Hostinger deployment and recovery

## Supported hosting

This package needs **custom PHP/HTML Web Hosting or Cloud Hosting**, PHP **8.2 or newer** with `mbstring`, `openssl`, and `pdo_mysql`, File Manager access, HTTPS, and an available mail transport. The staff portal requires MySQL 8+ or MariaDB 10.6+. It does not need a persistent Node process, scheduled jobs, a queue or server-side rendering of content pages.

For a new installation, confirm in hPanel that your website has **Dashboard → File Manager** and **PHP Configuration** before uploading. Hostinger’s Website Builder does not expose the same File Manager workflow. If your account is Builder-only, this package cannot replace it through a Builder import; use an existing PHP-capable website slot or ask Hostinger about a compatible plan before purchasing anything. [Official File Manager guide](https://www.hostinger.com/support/1869114-how-to-upload-backups-with-file-manager-in-hostinger/)

Official database documentation rechecked 10 September 2026. No account setting or live content was changed during this task. Hostinger documents the sequence of creating a database, importing SQL through phpMyAdmin, and updating private connection settings in its [database setup guide](https://www.hostinger.com/support/1864324-how-to-upload-and-set-up-your-database-at-hostinger/).

## Exact release artifact

Upload **`big-belly-bbq-hostinger.zip`**. It contains the **contents of `dist/` at the archive root**, including:

```text
index.html, menu.html, catering.html, about.html, gallery.html
contact.html, thank-you.html, 404.html, portal.html
form-handler.php, portal-api.php, portal.js, portal.css
.htaccess
_server/                     PHP functions, generated form template, mail classes
css/, js/, fonts/, images/, videos/, licenses/
assets/images/optimized/brand/og-1200x630.jpg
bbqmenu.png, icons, site.webmanifest, robots.txt, sitemap.xml
```

Do not upload the source ZIP, `node_modules`, `vendor`, `.env`, test fixtures, documentation, or a private mail configuration into `public_html`. The release already includes the exact runtime mail classes and font license notices it needs. The `_server` directory is denied direct web access by both the root and its own `.htaccess`.

No host build or start command is required for this upload workflow. Build locally with:

```sh
npm ci
composer install --no-dev --prefer-dist --no-interaction
npm run package
```

`npm run build` produces `dist/`; `npm run package` also verifies it and creates the two ZIPs next to the project folder. PHP is invoked by Hostinger when a visitor submits the form.

## Back up before replacing the existing website

1. Download a complete copy of the current `public_html`, including hidden files. Keep the backup on your computer or in a directory outside the public web root.
2. Record the current PHP version and any hosting-level redirects, mail settings or unrelated applications.
3. If the live directory contains files not represented by the supplied website, preserve them separately and review before replacing anything. Do not delete unrelated applications or data.
4. Prefer testing the release on a PHP-capable staging subdomain first. This release assumes the web root of a domain/subdomain; a subfolder preview needs the `ErrorDocument` path adjusted.

## Upload through hPanel

1. Open **Websites → the target website → Dashboard → File Manager**.
2. Open the correct domain’s **`public_html`**.
3. Upload `big-belly-bbq-hostinger.zip` and extract it into a temporary folder.
4. Confirm the extracted folder contains `index.html` and `.htaccess` directly. Move its contents into `public_html`, replacing the old project files only after the backup exists. Do not leave a nested `dist` or project-name folder.
5. Remove the uploaded archive and staging extraction directory from the public web root after verification. Archives can expose source/configuration if left publicly reachable.
6. Select PHP 8.2+ with pdo_mysql with the required extensions, and enable/confirm SSL in hPanel. Configure the canonical www/non-www redirect in hPanel to match `https://www.bigbellybarbeque.com` (retained from the source). The supplied `.htaccess` deliberately avoids guessing your proxy/HTTPS redirect setup.

Hostinger documents extracting archives and placing `index.html` directly in `public_html`. [Official upload procedure](https://www.hostinger.com/support/how-to-upload-a-website-from-backups/)

## Configure the database and staff account

The owner confirmed Hostinger MySQL/MariaDB. Follow [PORTAL.md](PORTAL.md) to back up the database, import `database/001-portal.sql` once, put database credentials in `bbq-private/config.php`, and create the first staff account privately. No existing tables are altered. Complete this before enabling the database config for the public form. Use HTTPS for the portal; non-local HTTP access is rejected.

## Configure email privately

The current PHP mail path remains available with the source’s recipient `bigbellybarbeque@yahoo.com` and a fixed `no-reply@bigbellybarbeque.com` sender. **Verify or replace the sender before production use.** Hostinger places limits on unauthenticated PHP mail and recommends SMTP; a local success test cannot establish that the production mailbox will accept the message. [Hostinger’s mail limits and SMTP guidance](https://www.hostinger.com/support/11393648-php-mail-limitation-explained-how-to-improve-email-delivery-with-smtp/)

1. Locate a sending mailbox you control. Use that provider’s actual SMTP host, port, credentials and encryption settings. The recipient can remain the Yahoo address; the sending mailbox need not be Yahoo.
2. Create **`bbq-private/` next to `public_html/`**, outside the web root.
3. Copy `server/config.example.php` from the source project to **`bbq-private/config.php`**.
4. Replace placeholders with the real sending mailbox. Use `transport => smtp`; select `smtps` with port 465 or `tls` with port 587 as instructed by your provider. Do not disable certificate verification.
5. Restrict the private directory and file permissions to the hosting account (typically 700 and 600, adjusted only if the PHP worker requires it).
6. Configure SPF/DKIM and applicable DMARC according to the sending provider. Confirm the sender address is permitted for that mailbox.

Expected layout:

```text
domain/
  bbq-private/
    config.php               Real credentials: never in the deployment ZIP
  public_html/
    index.html
    form-handler.php, portal-api.php, portal.js, portal.css
    _server/
```

The endpoint automatically reads `dirname(public_html) + /bbq-private/config.php`. If your provider uses a different private path, set **`BBQ_CONFIG_FILE`** to its absolute path in the PHP process environment. `.env.example` documents the names; this app does not load dotenv files. Do not put secrets in Apache `SetEnv` rules inside a public ZIP.

Rate limiting uses a private temporary directory by default. If your host restricts it, create `bbq-private/rate-limits/` and set `rate_dir` in the PHP config to its absolute path, or set **`BBQ_RATE_DIR`** in the PHP environment. Rate limits do not use database tables. Never point this directory at `public_html`.

## Production routing and assets

All page URLs correspond to physical HTML files, so refresh and direct visits work without an SPA fallback. Eight menu anchors retain their original IDs. Unknown URLs return `404.html` with a 404 status. Relative resources support the domain root; the error page has root-relative references for deeply nested missing URLs. Media stays on the same origin.

`.htaccess` disables directory listings, blocks private files, adds security headers, caches fonts/media, and compresses text when the relevant Apache-compatible modules are available. HTML revalidates; CSS/JS cache for up to one hour. During replacement, purge Hostinger/LiteSpeed caches if enabled and test in a private browser window.

## Verify before considering the site live-ready

- Open all seven original pages on desktop and phone. Confirm the logo, menus, images, footer links and navigation.
- Open `menu.html#sides` and refresh. Open and download the original PNG.
- Open all 15 gallery slides; test previous/next, Escape and focus return. Start and pause both videos.
- Confirm an invalid form shows errors. Send one clearly labeled test inquiry with an address you control. **Confirm its arrival in the recipient inbox**, check spam, and reply to verify Reply-To. Success in the browser is only mail-transport acceptance.
- Confirm `/_server/contact-error.html` and `/_server/booking.php` return 403, and a missing URL such as `/missing/nested/page` returns the styled 404 with a 404 status.
- Check response headers and developer console. Verify HTTPS and the chosen canonical redirect.
- Check mail logs and verify no credentials or inquiry bodies are being logged. The application logs only a generic failure class.

Keep the release in staging until actual email delivery has been confirmed. If sending fails, check the private file location, SMTP credentials/encryption, approved sender, DNS, port access and PHP error log. With a configured database, a saved inquiry remains available in the staff inbox even if email fails; staff can see its notification status. Without successful persistence or mail acceptance, visitors receive an error and a phone fallback. Browser-only storage is never substituted for server persistence.

## Roll back

Restore the backed-up project files into `public_html`, including its prior hidden files, and restore any PHP setting changed for this release. Keep the private configuration backup outside the web root. Purge host caches and verify the former homepage and form. Preserve and export the new portal tables before rollback; they may hold inquiries accepted while email was unavailable. No pre-existing tables are modified. Remove its unused private rate directory only after the rollback is confirmed.

## Portal verification and rollback additions

Visit `/portal.html` directly and refresh. Sign in with the new staff account. Submit one clearly labeled staging inquiry, find it in the inbox, update its status/notes, refresh to verify persistence, then sign out. Confirm `/portal-api.php?action=inquiries` returns 401 without an authenticated session. A successful local test does not verify your hosted database or inbox.

Before any rollback, export the portal tables and check for requests saved while email failed. Keep those tables and private credentials outside file replacement operations. Follow the recovery procedure in [PORTAL.md](PORTAL.md).
