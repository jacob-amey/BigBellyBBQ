<?php
declare(strict_types=1);
require dirname(__DIR__) . '/server/database.php';
$config=projectConfig();
if (($config['database']['name'] ?? '') !== 'bbq_review' || ($config['database']['host'] ?? '') !== '127.0.0.1') throw new RuntimeException('Tests require the isolated localhost bbq_review database.');
$db=database($config);
$email='integration-test@example.com';
$command=$argv[1] ?? '';
if ($command === 'setup' || $command === 'cleanup') {
    $db->prepare('DELETE FROM bbq_portal_inquiries WHERE email=?')->execute([$email]);
    $db->prepare('DELETE FROM bbq_portal_staff WHERE email=?')->execute([$email]);
}
if ($command === 'setup') {
    $db->prepare('INSERT INTO bbq_portal_staff(email,name,password_hash) VALUES (?,?,?)')->execute([$email,'Integration Test',password_hash('Test-Only-Password-2026!',PASSWORD_DEFAULT)]);
}
if ($command === 'revoke') $db->prepare('UPDATE bbq_portal_staff SET auth_version=auth_version+1 WHERE email=?')->execute([$email]);

if ($command === 'paginate') {
    $query=$db->prepare("INSERT INTO bbq_portal_inquiries(name,email,phone,event_date,event_type,message,notes) VALUES ('Pagination fixture',?,'7165550100','2030-06-01','Wedding','Local pagination test only.','')");
    for($i=0;$i<21;$i++) $query->execute([$email]);
}
