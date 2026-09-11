<?php
declare(strict_types=1);
require __DIR__ . '/_server/booking.php';
require __DIR__ . '/_server/database.php';
require __DIR__ . '/_server/mail/Exception.php';
require __DIR__ . '/_server/mail/PHPMailer.php';
require __DIR__ . '/_server/mail/SMTP.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");

function respond(int $code, string $message, array $errors = []): never
{
    http_response_code($code);
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json; charset=UTF-8');
        echo json_encode(['ok' => $code === 200, 'message' => $message, 'errors' => $errors]);
    } elseif ($code === 200) {
        header('Location: thank-you.html', true, 303);
    } else {
        header('Content-Type: text/html; charset=UTF-8');
        $template = file_get_contents(__DIR__ . '/_server/contact-error.html');
        $alert = '<div role="alert" class="server-error">' . htmlspecialchars($message, ENT_QUOTES, 'UTF-8') . '</div>';
        $html = str_replace('<!--SERVER-ERROR-->', $alert, $template);
        // Re-render escaped values so a normal (no-JavaScript) POST does not discard the inquiry.
        foreach (['name', 'email', 'phone', 'event_date', 'message'] as $field) {
            $raw = $_POST[$field] ?? '';
            $value = is_string($raw) ? htmlspecialchars(mb_substr($raw, 0, 2000), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') : '';
            if ($field === 'message') {
                $html = preg_replace_callback('/(<textarea[^>]*>)\s*(<\/textarea>)/', fn($m) => $m[1] . $value . $m[2], $html);
            } else {
                $html = str_replace('id="' . $field . '" name="' . $field . '"', 'id="' . $field . '" name="' . $field . '" value="' . $value . '"', $html);
            }
        }
        $eventType = $_POST['event_type'] ?? '';
        if (is_string($eventType)) {
            $safe = htmlspecialchars($eventType, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
            $html = str_replace('<option>' . $safe . '</option>', '<option selected>' . $safe . '</option>', $html);
        }
        foreach ($errors as $field => $error) {
            $safeError = htmlspecialchars($error, ENT_QUOTES, 'UTF-8');
            $html = preg_replace_callback('/(id="' . preg_quote($field, '/') . '-error">)\s*(<\/span>)/', fn($match) => $match[1] . $safeError . $match[2], $html);
        }
        echo $html;
    }
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, 'Please submit an inquiry using the form below.');
}
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
    respond(413, 'This request is too large. Keep event details under 2,000 characters.');
}
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$originHost = $origin !== '' ? parse_url($origin, PHP_URL_HOST) : null;
$originPort = $origin !== '' ? parse_url($origin, PHP_URL_PORT) : null;
$originAuthority = $originHost . ($originPort ? ':' . $originPort : '');
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site' || ($origin !== '' && $originAuthority !== $host)) {
    respond(403, 'Please send your inquiry directly from the Big Belly BBQ website.');
}
$honeypot = $_POST['website'] ?? '';
if (!is_string($honeypot)) { respond(422, 'Please review the form.'); }
if (trim($honeypot) !== '') { respond(200, 'Inquiry accepted.'); }
$loaded = $_POST['form_loaded_at'] ?? '';
if (!is_string($loaded) || ($loaded !== '' && (!ctype_digit($loaded) || (int)$loaded > time() || time() - (int)$loaded > 86400))) {
    respond(422, 'Please refresh the page and send your inquiry again.');
}
$eventTypes = require __DIR__ . '/_server/event-types.php';
$checked = validateInquiry($_POST, $eventTypes);
if ($checked['errors']) { respond(422, 'Please correct the highlighted fields and try again.', $checked['errors']); }
try {
    $configFile = getenv('BBQ_CONFIG_FILE') ?: dirname(__DIR__) . '/bbq-private/config.php';
    $config = ['transport' => 'mail', 'recipient' => 'bigbellybarbeque@yahoo.com', 'from_email' => 'no-reply@bigbellybarbeque.com'];
    if (is_file($configFile)) { $config = array_replace($config, require $configFile); }
    $rateDir = getenv('BBQ_RATE_DIR') ?: ($config['rate_dir'] ?? sys_get_temp_dir() . '/bbq-inquiry-' . substr(hash('sha256', __DIR__), 0, 12));
    if (!allowInquiry($_SERVER['REMOTE_ADDR'] ?? 'unknown', $rateDir, time())) {
        header('Retry-After: 900');
        respond(429, 'Too many inquiries from this connection. Please wait 15 minutes or call 716-628-8234.');
    }
    if (!empty($config['database'])) {
        $db = database($config);
        $id = saveInquiry($db, $checked['values']);
        // Once stored, an email outage must not tell the customer to submit a duplicate.
        $delivery = 'sent';
        try { sendInquiry($checked['values'], $config); }
        catch (Throwable $error) { $delivery = 'failed'; error_log('Big Belly BBQ notification failed: ' . get_class($error)); }
        try { $db->prepare('UPDATE bbq_portal_inquiries SET email_status=? WHERE id=?')->execute([$delivery, $id]); }
        catch (Throwable $error) { error_log('Big Belly BBQ delivery status failed: ' . get_class($error)); }
        respond(200, 'Your inquiry has been received by Big Belly BBQ.');
    }
    sendInquiry($checked['values'], $config);
    respond(200, 'Your inquiry has been accepted for email delivery.');
} catch (Throwable $error) {
    // Do not log messages, credentials, SMTP transcripts, or visitor data.
    error_log('Big Belly BBQ inquiry service failed: ' . get_class($error));
    respond(503, 'We could not send your inquiry. Your details are still here. Please try again later or call 716-628-8234.');
}
