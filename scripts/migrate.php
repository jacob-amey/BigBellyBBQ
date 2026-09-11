<?php
declare(strict_types=1);
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require dirname(__DIR__) . '/server/database.php';
try {
    $db=database(projectConfig());
    // MySQL DDL commits implicitly. Preflight avoids silently reusing unrelated tables.
    $existing=$db->query("SHOW TABLES LIKE 'bbq\\_portal\\_%'")->fetchAll();
    if ($existing) throw new RuntimeException('Portal tables already exist. Migration was not run. Review their schema; do not drop existing data.');
    $db->exec(file_get_contents(dirname(__DIR__).'/database/001-portal.sql'));
    echo "Three portal tables created. Next: create a staff account.\n";
} catch(Throwable $error) { fwrite(STDERR,'Migration failed: '.($error instanceof PDOException?'Check database credentials, permissions and server version. A partial migration may need review.':$error->getMessage())."\n");exit(1); }
