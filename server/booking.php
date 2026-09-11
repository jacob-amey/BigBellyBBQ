<?php
declare(strict_types=1);

/** Validate before any email or filesystem mutation. Errors are safe to show to visitors. */
function validateInquiry(array $input, array $eventTypes, ?string $today = null): array
{
    $today ??= (new DateTimeImmutable('today', new DateTimeZone('America/New_York')))->format('Y-m-d');
    $values = [];
    $errors = [];
    foreach (['name', 'email', 'phone', 'event_date', 'event_type', 'message'] as $field) {
        $raw = $input[$field] ?? '';
        if (!is_string($raw) || !mb_check_encoding($raw, 'UTF-8') || str_contains($raw, "\0")) {
            $errors[$field] = 'Enter a valid text value.';
            $values[$field] = '';
        } else {
            $values[$field] = trim($raw);
        }
    }
    if (mb_strlen($values['name']) < 2 || mb_strlen($values['name']) > 120 || preg_match('/[\x00-\x1f]/', $values['name'])) {
        $errors['name'] = 'Enter your name (2–120 characters).';
    }
    if (strlen($values['email']) > 254 || !filter_var($values['email'], FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $values['email'])) {
        $errors['email'] = 'Enter a valid email address.';
    }
    $digits = preg_replace('/\D/', '', $values['phone']);
    if (strlen($digits) < 10 || strlen($digits) > 15 || mb_strlen($values['phone']) > 40 || preg_match('/[\x00-\x1f]/', $values['phone'])) {
        $errors['phone'] = 'Enter a phone number with 10–15 digits.';
    }
    if (!in_array($values['event_type'], $eventTypes, true)) {
        $errors['event_type'] = 'Choose an event type.';
    }
    $date = preg_match('/^\d{4}-\d{2}-\d{2}$/D', $values['event_date']) ? DateTimeImmutable::createFromFormat('!Y-m-d', $values['event_date'], new DateTimeZone('America/New_York')) : false;
    if (!$date || $date->format('Y-m-d') !== $values['event_date'] || $values['event_date'] < $today) {
        $errors['event_date'] = 'Choose a valid date on or after today (Eastern time).';
    }
    if (mb_strlen($values['message']) < 10 || mb_strlen($values['message']) > 2000 || str_contains($values['message'], "\0")) {
        $errors['message'] = 'Share 10–2,000 characters about your event.';
    }
    if (preg_match_all('/https?:\/\/|www\./i', $values['message']) > 4) {
        $errors['message'] = 'Please include no more than four links.';
    }
    return ['values' => $values, 'errors' => $errors];
}

/** Fixed-size rate storage: 256 locked buckets, hashed IP keys, timestamps only; no inquiry data. */
function allowInquiry(string $ip, string $directory, int $now, int $limit = 5): bool
{
    if (!is_dir($directory) && !mkdir($directory, 0700, true) && !is_dir($directory)) {
        throw new RuntimeException('Rate storage unavailable');
    }
    $hash = hash('sha256', $ip);
    $path = $directory . '/' . substr($hash, 0, 2) . '.json';
    $file = fopen($path, 'c+');
    if (!$file) { throw new RuntimeException('Rate storage unavailable'); }
    try {
        if (!flock($file, LOCK_EX)) { throw new RuntimeException('Rate lock unavailable'); }
        $content = stream_get_contents($file);
        $entries = $content === '' ? [] : json_decode($content, true, 512, JSON_THROW_ON_ERROR);
        foreach ($entries as $key => $entry) {
            if ($entry['since'] <= $now - 900) { unset($entries[$key]); }
        }
        $entry = $entries[$hash] ?? ['since' => $now, 'count' => 0];
        if ($entry['count'] >= $limit || count($entries) >= 1000) { return false; }
        $entry['count']++;
        $entries[$hash] = $entry;
        rewind($file);
        if (!ftruncate($file, 0) || fwrite($file, json_encode($entries, JSON_THROW_ON_ERROR)) === false || !fflush($file)) {
            throw new RuntimeException('Rate write failed');
        }
        chmod($path, 0600);
        return true;
    } finally { flock($file, LOCK_UN); fclose($file); }
}

function sendInquiry(array $values, array $config): void
{
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    $transport = $config['transport'] ?? 'mail';
    if ($transport === 'smtp') {
        $mail->isSMTP();
        $mail->Host = (string)($config['smtp_host'] ?? '');
        $mail->Port = (int)($config['smtp_port'] ?? 465);
        $encryption = $config['smtp_encryption'] ?? 'smtps';
        if (!in_array($encryption, ['smtps', 'tls'], true)) {
            throw new RuntimeException('Invalid SMTP encryption');
        }
        $mail->SMTPSecure = $encryption;
        $mail->SMTPAuth = true;
        $mail->Username = (string)($config['smtp_username'] ?? '');
        $mail->Password = (string)($config['smtp_password'] ?? '');
        $mail->Timeout = 12;
    } elseif ($transport !== 'mail') {
        throw new RuntimeException('Unknown mail transport');
    }
    // Fixed, configured sender: never derive mail headers from an untrusted Host header.
    $mail->CharSet = 'UTF-8';
    $mail->setFrom($config['from_email'], 'Big Belly BBQ Website');
    $mail->addAddress($config['recipient']);
    $mail->addReplyTo($values['email'], $values['name']);
    $mail->Subject = 'Big Belly BBQ inquiry — ' . $values['event_type'] . ' — ' . $values['event_date'];
    $mail->Body = "New booking inquiry\n\nName: {$values['name']}\nEmail: {$values['email']}\nPhone: {$values['phone']}\nEvent type: {$values['event_type']}\nEvent date: {$values['event_date']}\n\nEvent details:\n{$values['message']}\n";
    $mail->send(); // True acceptance by the transport does not prove inbox delivery.
}
