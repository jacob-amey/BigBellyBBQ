<?php
declare(strict_types=1);
// CLI only. Passwords are read from stdin, never command-line arguments or browser forms.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__) . '/server/database.php';
$command = $argv[1] ?? '';
$email = strtolower($argv[2] ?? '');
$name = $argv[3] ?? '';
if (!in_array($command, ['create','reset','disable'], true) || !filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($email)>254 || ($command === 'create' && (mb_strlen($name)<2 || mb_strlen($name)>120))) {
    fwrite(STDERR,"Usage: BBQ_CONFIG_FILE=/private/config.php php scripts/staff.php create email name\n       ... php scripts/staff.php reset email\n       ... php scripts/staff.php disable email\nPasswords are read from stdin. Use a unique 14–72 byte password.\n"); exit(1);
}
try {
    $db = database(projectConfig());
    if ($command === 'disable') {
        $query=$db->prepare('UPDATE bbq_portal_staff SET active=0,auth_version=auth_version+1 WHERE email=?'); $query->execute([$email]);
    } else {
        $interactive = stream_isatty(STDIN);
        if ($interactive) { fwrite(STDERR,'New password: '); system('stty -echo'); }
        try { $password = rtrim(fgets(STDIN) ?: '', "\r\n"); }
        finally { if ($interactive) { system('stty echo'); fwrite(STDERR,"\n"); } }
        if (strlen($password)<14 || strlen($password)>72 || str_contains($password,"\0")) throw new RuntimeException('Use a password of 14–72 bytes.');
        $hash=password_hash($password,PASSWORD_DEFAULT);
        if ($command === 'create') {
            $query=$db->prepare('INSERT INTO bbq_portal_staff (email,name,password_hash) VALUES (?,?,?)'); $query->execute([$email,$name,$hash]);
        } else {
            $query=$db->prepare('UPDATE bbq_portal_staff SET password_hash=?,auth_version=auth_version+1 WHERE email=?'); $query->execute([$hash,$email]);
        }
    }
    if ($query->rowCount()!==1) throw new RuntimeException('No matching account was changed.');
    fwrite(STDOUT,"Staff account updated. Existing sessions are invalidated on reset or disable.\n");
} catch (Throwable $error) { fwrite(STDERR,'Account operation failed: ' . ($error instanceof PDOException ? 'Check your private configuration, migration and account email.' : $error->getMessage()) . "\n"); exit(1); }
