<?php
declare(strict_types=1);

function projectConfig(): array
{
    $path = getenv('BBQ_CONFIG_FILE') ?: dirname(__DIR__, 2) . '/bbq-private/config.php';
    return is_file($path) ? require $path : [];
}

function database(array $config): PDO
{
    $db = $config['database'] ?? null;
    if (!is_array($db) || empty($db['name']) || empty($db['username'])) {
        throw new RuntimeException('Database is not configured.');
    }
    // All database credentials stay in the private PHP configuration, never in React.
    $host = $db['host'] ?? 'localhost';
    $port = (int)($db['port'] ?? 3306);
    if (!preg_match('/^[a-zA-Z0-9_.-]+$/', $host) || !preg_match('/^[a-zA-Z0-9_]+$/', $db['name'])) {
        throw new RuntimeException('Invalid database configuration.');
    }
    $pdo = new PDO("mysql:host=$host;port=$port;dbname={$db['name']};charset=utf8mb4", $db['username'], $db['password'] ?? '', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 5,
    ]);
    $pdo->exec("SET time_zone = '+00:00'");
    return $pdo;
}

function saveInquiry(PDO $db, array $values): int
{
    $statement = $db->prepare('INSERT INTO bbq_portal_inquiries (name,email,phone,event_date,event_type,message,notes) VALUES (?,?,?,?,?,?,\'\')');
    $statement->execute(array_map(fn($key) => $values[$key], ['name','email','phone','event_date','event_type','message']));
    return (int)$db->lastInsertId();
}

const INQUIRY_STATUSES = ['new', 'contacted', 'booked', 'closed'];

function updateInquiry(PDO $db, int $id, int $version, string $status, string $notes, int $actor): bool
{
    $db->beginTransaction();
    try {
        $update = $db->prepare('UPDATE bbq_portal_inquiries SET status=?,notes=?,version=version+1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND version=?');
        $update->execute([$status, $notes, $id, $version]);
        if ($update->rowCount() !== 1) { $db->rollBack(); return false; }
        $audit = $db->prepare('INSERT INTO bbq_portal_activity (inquiry_id,staff_id,status) VALUES (?,?,?)');
        $audit->execute([$id, $actor, $status]);
        $db->commit();
        return true;
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        throw $error;
    }
}
