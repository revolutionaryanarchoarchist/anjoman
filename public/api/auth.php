<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = strtolower(trim((string)($_GET['action'] ?? 'status')));

function read_attempts(string $file): array {
  if (!is_file($file)) {
    return [];
  }
  $raw = @file_get_contents($file);
  $decoded = $raw !== false ? json_decode($raw, true) : null;
  return is_array($decoded) ? $decoded : [];
}

function save_attempts(string $file, array $data): void {
  $tmp = $file . '.tmp.' . bin2hex(random_bytes(4));
  if (@file_put_contents($tmp, json_encode($data), LOCK_EX) !== false) {
    @chmod($tmp, 0600);
    @rename($tmp, $file);
  }
}

if ($method === 'GET' && $action === 'status') {
  $info = get_data_dir_info();
  $cfg = load_admin_config();
  $configured = $cfg !== null;
  $authenticated = false;
  if ($cfg !== null) {
    $token = extract_admin_token();
    $authenticated = verify_admin_token($token, $cfg['token_secret']);
  }
  send_json([
    'ok' => true,
    'configured' => $configured,
    'authenticated' => $authenticated,
    'storageMode' => $info['mode'],
  ]);
}

if ($method !== 'POST') {
  send_json(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

verify_same_origin_if_present();
$body = read_json_body();

if ($action === 'setup') {
  if (load_admin_config() !== null) {
    send_json(['ok' => false, 'error' => 'Admin password is already configured.'], 409);
  }

  $password = isset($body['password']) && is_string($body['password']) ? $body['password'] : '';
  if (strlen($password) < 8 || strlen($password) > 200) {
    send_json(['ok' => false, 'error' => 'Password must be between 8 and 200 characters.'], 400);
  }

  $privatePath = get_private_config_path();
  $hash = password_hash($password, PASSWORD_DEFAULT);
  $secret = bin2hex(random_bytes(32));

  $configPhp = "<?php\nreturn [\n  'password_hash' => " . var_export($hash, true) . ",\n  'token_secret' => " . var_export($secret, true) . ",\n];\n";

  $fp = @fopen($privatePath, 'xb');
  if ($fp === false) {
    send_json(['ok' => false, 'error' => 'Admin password was already claimed or directory is not writable.'], 409);
  }
  if (flock($fp, LOCK_EX)) {
    fwrite($fp, $configPhp);
    fflush($fp);
    flock($fp, LOCK_UN);
  }
  fclose($fp);
  @chmod($privatePath, 0600);

  $token = issue_admin_token($secret);
  send_json(['ok' => true, 'token' => $token]);
}

if ($action === 'login') {
  $cfg = load_admin_config();
  if ($cfg === null) {
    send_json(['ok' => false, 'error' => 'Admin password is not configured yet.'], 400);
  }

  $attemptsFile = $cfg['data_dir'] . DIRECTORY_SEPARATOR . 'login_attempts.json';
  $ipKey = hash('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
  $now = time();

  $attempts = read_attempts($attemptsFile);
  // Prune stale entries older than 15 minutes
  foreach ($attempts as $k => $entry) {
    if (!is_array($entry) || ($entry['last'] ?? 0) < $now - 900) {
      unset($attempts[$k]);
    }
  }

  $record = $attempts[$ipKey] ?? ['count' => 0, 'last' => $now, 'locked_until' => 0];
  if (($record['locked_until'] ?? 0) > $now) {
    $wait = (int)$record['locked_until'] - $now;
    send_json([
      'ok' => false,
      'error' => "Too many failed attempts. Try again in {$wait} seconds.",
    ], 429);
  }

  $password = isset($body['password']) && is_string($body['password']) ? $body['password'] : '';
  if ($password === '' || !password_verify($password, $cfg['password_hash'])) {
    $count = (int)($record['count'] ?? 0) + 1;
    $lockedUntil = $count >= 8 ? ($now + 300) : 0;
    $attempts[$ipKey] = [
      'count' => $count,
      'last' => $now,
      'locked_until' => $lockedUntil,
    ];
    save_attempts($attemptsFile, $attempts);
    send_json(['ok' => false, 'error' => 'Invalid admin password.'], 401);
  }

  unset($attempts[$ipKey]);
  save_attempts($attemptsFile, $attempts);

  $token = issue_admin_token($cfg['token_secret']);
  send_json(['ok' => true, 'token' => $token]);
}

if ($action === 'change_password') {
  $cfg = require_admin_auth();
  $current = isset($body['currentPassword']) && is_string($body['currentPassword']) ? $body['currentPassword'] : '';
  $next = isset($body['newPassword']) && is_string($body['newPassword']) ? $body['newPassword'] : '';

  if (!password_verify($current, $cfg['password_hash'])) {
    send_json(['ok' => false, 'error' => 'Current password is incorrect.'], 401);
  }
  if (strlen($next) < 8 || strlen($next) > 200) {
    send_json(['ok' => false, 'error' => 'New password must be between 8 and 200 characters.'], 400);
  }

  $newHash = password_hash($next, PASSWORD_DEFAULT);
  $newSecret = bin2hex(random_bytes(32));
  $configPhp = "<?php\nreturn [\n  'password_hash' => " . var_export($newHash, true) . ",\n  'token_secret' => " . var_export($newSecret, true) . ",\n];\n";

  $tmp = $cfg['path'] . '.tmp.' . bin2hex(random_bytes(4));
  if (@file_put_contents($tmp, $configPhp, LOCK_EX) === false || !@rename($tmp, $cfg['path'])) {
    @unlink($tmp);
    send_json(['ok' => false, 'error' => 'Unable to write updated password config.'], 500);
  }
  @chmod($cfg['path'], 0600);

  $token = issue_admin_token($newSecret);
  send_json(['ok' => true, 'token' => $token]);
}

send_json(['ok' => false, 'error' => 'Unknown auth action.'], 400);
