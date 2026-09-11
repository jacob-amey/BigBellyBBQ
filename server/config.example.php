<?php
// Copy this to ../bbq-private/config.php (one directory ABOVE public_html).
// Keep the real file out of Git and ZIP archives. SMTP credentials are server-only.
return [
    'transport' => 'smtp', // 'smtp' recommended; 'mail' uses the existing PHP mail() transport
    'recipient' => 'bigbellybarbeque@yahoo.com',
    'from_email' => 'website@your-domain.example', // Use your verified sending mailbox
    'smtp_host' => 'smtp.your-mail-provider.example',
    'smtp_port' => 465,
    'smtp_encryption' => 'smtps', // 'smtps' on 465, or 'tls' (STARTTLS) on 587
    'smtp_username' => 'website@your-domain.example',
    'smtp_password' => 'REPLACE_ON_SERVER',
    // Import database/001-portal.sql and create a staff account before enabling this section.
    'database' => [
        'host' => 'localhost', 'port' => 3306,
        'name' => 'u123456_your_database',
        'username' => 'u123456_your_user',
        'password' => 'REPLACE_ON_SERVER',
    ],
    // Optional private writable directory. Never put rate records inside public_html.
    // 'rate_dir' => '/home/u123456/domains/example.com/bbq-private/rate-limits',
];
