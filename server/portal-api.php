<?php
declare(strict_types=1);
require __DIR__ . '/_server/database.php';
require __DIR__ . '/_server/booking.php';
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');
header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
header('X-Robots-Tag: noindex');
$requestId = bin2hex(random_bytes(16));
header('X-Request-ID: ' . $requestId);

function apiResponse(int $code, array $body): never {
    http_response_code($code);
    echo json_encode($body, JSON_THROW_ON_ERROR | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function apiError(int $code, string $message): never {
    global $requestId;
    apiResponse($code, ['message' => $message, 'csrf' => $_SESSION['csrf'] ?? null, 'requestId' => $requestId]);
}
function body(): array {
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 12000) apiError(413, 'This request is too large.');
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) apiError(415, 'Send a JSON request.');
    try { $data = json_decode(file_get_contents('php://input', false, null, 0, 12001), true, 16, JSON_THROW_ON_ERROR); }
    catch (Throwable) { apiError(400, 'Invalid request.'); }
    if (!is_array($data)) apiError(400, 'Invalid request.');
    return $data;
}
function resetPortalSession(): void {
    $_SESSION = [];
    session_regenerate_id(true);
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
}

try {
    $config = projectConfig();
    $secure = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    $local = in_array($_SERVER['SERVER_ADDR'] ?? '', ['127.0.0.1', '::1'], true)
        || (PHP_SAPI === 'cli-server' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true));
    if (!$secure && !$local) apiError(403, 'Use HTTPS to access the staff portal.');
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('bbq_staff');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>$secure,'httponly'=>true,'samesite'=>'Strict']);
    session_start();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(32));
    if (isset($_SESSION['staff_id']) && (time() - ($_SESSION['last_seen'] ?? 0) > 1800 || time() - ($_SESSION['signed_in'] ?? 0) > 28800)) resetPortalSession();
    $action = $_GET['action'] ?? 'session';
    $method = $_SERVER['REQUEST_METHOD'];
    $methods = ['session'=>'GET','login'=>'POST','logout'=>'POST','inquiries'=>'GET','inquiry'=>'GET','update'=>'POST'];
    if (!is_string($action) || !isset($methods[$action])) apiError(404, 'Endpoint not found.');
    if ($methods[$action] !== $method) { header('Allow: ' . $methods[$action]); apiError(405, 'Method not allowed.'); }
    if ($method === 'POST') {
        if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') apiError(403, 'Reload the portal and try again.');
        $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!hash_equals($_SESSION['csrf'], $token)) apiError(403, 'Your session changed. Reload the portal and try again.');
    }
    // Configuration failure is explicit. There is no default account or production demo bypass.
    $db = database($config);
    $staff = null;
    if (isset($_SESSION['staff_id'])) {
        $query = $db->prepare('SELECT id,name,email,auth_version FROM bbq_portal_staff WHERE id=? AND active=1');
        $query->execute([$_SESSION['staff_id']]);
        $staff = $query->fetch() ?: null;
        if (!$staff || $staff['auth_version'] !== $_SESSION['auth_version']) { resetPortalSession(); $staff = null; }
        else $_SESSION['last_seen'] = time();
    }
    if ($action === 'session') apiResponse(200, ['user'=>$staff ? ['name'=>$staff['name'],'email'=>$staff['email']] : null, 'csrf'=>$_SESSION['csrf']]);
    if ($action === 'logout') { resetPortalSession(); apiResponse(200, ['csrf'=>$_SESSION['csrf']]); }
    if ($action === 'login') {
        $data = body();
        $email = $data['email'] ?? null; $password = $data['password'] ?? null;
        if (is_string($email)) $email = strtolower(trim($email));
        if (!is_string($email) || !is_string($password) || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email)>254 || strlen($password)>256 || str_contains($password,"\0")) apiError(422, 'Enter your staff email and password.');
        $rateDir = getenv('BBQ_RATE_DIR') ?: $config['rate_dir'] ?? sys_get_temp_dir() . '/bbq-portal-' . substr(hash('sha256', __DIR__), 0, 12);
        if (!allowInquiry('login-ip:' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'), $rateDir, time()) || !allowInquiry('login-account:' . strtolower($email), $rateDir, time())) {
            header('Retry-After: 900'); apiError(429, 'Too many sign-in attempts. Try again in 15 minutes.');
        }
        $query = $db->prepare('SELECT * FROM bbq_portal_staff WHERE email=? AND active=1');
        $query->execute([strtolower(trim($email))]);
        $user = $query->fetch();
        // A real bcrypt hash makes unknown-account failures perform password verification too.
        $hash = $user ? $user['password_hash'] : '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.';
        if (!password_verify($password, $hash) || !$user) apiError(401, 'Email or password is incorrect.');
        resetPortalSession();
        $_SESSION['staff_id'] = $user['id']; $_SESSION['auth_version'] = $user['auth_version'];
        $_SESSION['last_seen'] = $_SESSION['signed_in'] = time();
        if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
            $db->prepare('UPDATE bbq_portal_staff SET password_hash=? WHERE id=?')->execute([password_hash($password,PASSWORD_DEFAULT),$user['id']]);
        }
        apiResponse(200, ['user'=>['name'=>$user['name'],'email'=>$user['email']], 'csrf'=>$_SESSION['csrf']]);
    }
    if (!$staff) apiError(401, 'Please sign in to continue.');
    if ($action === 'inquiries') {
        $status = $_GET['status'] ?? ''; $search = $_GET['q'] ?? ''; $page = $_GET['page'] ?? '1';
        if (!is_string($status) || ($status !== '' && !in_array($status,INQUIRY_STATUSES,true)) || !is_string($search) || mb_strlen($search)>100 || !is_string($page) || !ctype_digit($page) || (int)$page<1 || (int)$page>100000) apiError(422,'Invalid search or page.');
        $where = '1=1'; $args = [];
        if ($status !== '') { $where .= ' AND status=?'; $args[]=$status; }
        if ($search !== '') {
            $where .= " AND (name LIKE ? ESCAPE '!' OR email LIKE ? ESCAPE '!' OR event_type LIKE ? ESCAPE '!')";
            $needle = '%' . str_replace(['!','%','_'],['!!','!%','!_'],$search) . '%';
            array_push($args,$needle,$needle,$needle);
        }
        $count = $db->prepare("SELECT COUNT(*) FROM bbq_portal_inquiries WHERE $where"); $count->execute($args);
        $total = (int)$count->fetchColumn(); $offset = ((int)$page-1)*20;
        $query = $db->prepare("SELECT id,name,event_date,event_type,status,email_status,created_at FROM bbq_portal_inquiries WHERE $where ORDER BY created_at DESC,id DESC LIMIT 20 OFFSET $offset");
        $query->execute($args);
        apiResponse(200,['items'=>$query->fetchAll(),'total'=>$total,'page'=>(int)$page]);
    }
    if ($action === 'inquiry') {
        $id = $_GET['id'] ?? '';
        if (!is_string($id) || !ctype_digit($id) || (int)$id<1) apiError(422,'Invalid inquiry.');
        $query = $db->prepare('SELECT * FROM bbq_portal_inquiries WHERE id=?'); $query->execute([$id]); $item=$query->fetch();
        if (!$item) apiError(404,'This inquiry could not be found.');
        $query = $db->prepare('SELECT a.status,a.created_at,s.name FROM bbq_portal_activity a JOIN bbq_portal_staff s ON a.staff_id=s.id WHERE a.inquiry_id=? ORDER BY a.id DESC LIMIT 20'); $query->execute([$id]);
        apiResponse(200,['item'=>$item,'activity'=>$query->fetchAll()]);
    }
    if ($action === 'update') {
        $data = body();
        if (!is_int($data['id'] ?? null) || $data['id']<1 || !is_int($data['version'] ?? null) || $data['version']<1 || !in_array($data['status'] ?? null,INQUIRY_STATUSES,true) || !is_string($data['notes'] ?? null) || !mb_check_encoding($data['notes'],'UTF-8') || mb_strlen($data['notes'])>4000 || str_contains($data['notes'],"\0")) apiError(422,'Choose a valid status and keep notes under 4,000 characters.');
        if (!updateInquiry($db,$data['id'],$data['version'],$data['status'],$data['notes'],(int)$staff['id'])) apiError(409,'Someone changed this inquiry. Reload it before saving again. Your draft is still here.');
        apiResponse(200,['message'=>'Inquiry updated.','version'=>$data['version']+1]);
    }
} catch (Throwable $error) {
    // Correlate failures without logging credentials, inquiry content, or SQL messages.
    error_log(json_encode(['service'=>'bbq-portal', 'requestId'=>$requestId, 'status'=>503, 'exception'=>get_class($error)], JSON_THROW_ON_ERROR));
    apiError(503, 'The staff portal is temporarily unavailable. Please try again later or contact the site administrator.');
}
