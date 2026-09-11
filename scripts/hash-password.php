<?php
declare(strict_types=1);
// Run locally to prepare a staff password for phpMyAdmin. Never upload this script.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$interactive = stream_isatty(STDIN);
function readPassword(string $prompt, bool $interactive): string {
    if ($interactive) { fwrite(STDERR, $prompt); system('stty -echo'); }
    try { return rtrim(fgets(STDIN) ?: '', "\r\n"); }
    finally { if ($interactive) { system('stty echo'); fwrite(STDERR, "\n"); } }
}
$password = readPassword('New staff password: ', $interactive);
$confirmation = readPassword('Confirm password: ', $interactive);
if (strlen($password) < 14 || strlen($password) > 72 || str_contains($password, "\0") || $password !== $confirmation) {
    fwrite(STDERR, "Passwords must match and contain 14–72 bytes.\n");
    exit(1);
}
fwrite(STDOUT, password_hash($password, PASSWORD_BCRYPT) . "\n");
