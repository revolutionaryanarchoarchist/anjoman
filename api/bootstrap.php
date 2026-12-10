<?php
declare(strict_types=1);

if (basename((string)($_SERVER['SCRIPT_FILENAME'] ?? '')) === 'bootstrap.php') {
  http_response_code(403);
  exit;
}

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');

function send_json(array $data, int $status = 200): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function read_json_body(): array {
  $raw = file_get_contents('php://input');
  if ($raw === false || trim($raw) === '') {
    return [];
  }
  $decoded = json_decode($raw, true);
  if (!is_array($decoded)) {
    send_json(['ok' => false, 'error' => 'Invalid JSON payload.'], 400);
  }
  return $decoded;
}

function verify_same_origin_if_present(): void {
  if (empty($_SERVER['HTTP_ORIGIN'])) {
    return;
  }
  $originHost = parse_url((string)$_SERVER['HTTP_ORIGIN'], PHP_URL_HOST);
  $serverHostRaw = (string)($_SERVER['HTTP_X_FORWARDED_HOST'] ?? $_SERVER['HTTP_HOST'] ?? '');
  $serverHost = strtolower(explode(':', $serverHostRaw)[0]);
  if (!is_string($originHost) || strtolower($originHost) !== $serverHost) {
    send_json(['ok' => false, 'error' => 'Cross-origin request rejected.'], 403);
  }
}

function ensure_private_protection(string $dir): void {
  $htaccess = $dir . DIRECTORY_SEPARATOR . '.htaccess';
  if (!is_file($htaccess)) {
    @file_put_contents(
      $htaccess,
      "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n"
    );
  }
  $indexPhp = $dir . DIRECTORY_SEPARATOR . 'index.php';
  if (!is_file($indexPhp)) {
    @file_put_contents($indexPhp, "<?php\nhttp_response_code(403);\nexit;\n");
  }
}

function get_data_dir_info(): array {
  $docRoot = isset($_SERVER['DOCUMENT_ROOT']) ? realpath((string)$_SERVER['DOCUMENT_ROOT']) : false;
  if ($docRoot !== false) {
    $parent = dirname($docRoot);
    $outside = $parent . DIRECTORY_SEPARATOR . 'anjoman-data';
    if (is_dir($outside) && is_writable($outside)) {
      return ['dir' => $outside, 'mode' => 'outside_webroot'];
    }
    if (!file_exists($outside) && is_writable($parent) && @mkdir($outside, 0750, true)) {
      return ['dir' => $outside, 'mode' => 'outside_webroot'];
    }
  }

  $webRoot = realpath(__DIR__ . DIRECTORY_SEPARATOR . '..');
  if ($webRoot === false) {
    send_json(['ok' => false, 'error' => 'Server path resolution failed.'], 500);
  }
  $fallback = $webRoot . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'private';
  if (!is_dir($fallback) && !@mkdir($fallback, 0750, true)) {
    send_json(['ok' => false, 'error' => 'Unable to initialize storage directory.'], 500);
  }
  ensure_private_protection($webRoot . DIRECTORY_SEPARATOR . 'storage');
  ensure_private_protection($fallback);
  return ['dir' => $fallback, 'mode' => 'protected_storage'];
}

function get_manual_config_path(): string {
  return __DIR__ . DIRECTORY_SEPARATOR . 'config.php';
}

function get_private_config_path(): string {
  $info = get_data_dir_info();
  return $info['dir'] . DIRECTORY_SEPARATOR . 'config.php';
}

function load_or_create_token_secret(string $dataDir): string {
  $secretFile = $dataDir . DIRECTORY_SEPARATOR . 'token_secret.php';
  if (is_file($secretFile)) {
    $loaded = @include $secretFile;
    if (is_string($loaded) && strlen($loaded) >= 32) {
      return $loaded;
    }
  }
  $secret = bin2hex(random_bytes(32));
  $content = "<?php\nreturn " . var_export($secret, true) . ";\n";
  $tmp = $secretFile . '.tmp.' . bin2hex(random_bytes(4));
  if (@file_put_contents($tmp, $content, LOCK_EX) !== false) {
    @chmod($tmp, 0600);
    @rename($tmp, $secretFile);
  }
  return $secret;
}

function load_admin_config(): ?array {
  $manualPath = get_manual_config_path();
  $privatePath = get_private_config_path();
  $info = get_data_dir_info();

  $path = null;
  $source = null;
  if (is_file($manualPath)) {
    $path = $manualPath;
    $source = 'manual';
  } elseif (is_file($privatePath)) {
    $path = $privatePath;
    $source = 'private';
  }

  if ($path === null) {
    return null;
  }

  $loaded = @include $path;
  if (!is_array($loaded) || empty($loaded['password_hash']) || !is_string($loaded['password_hash'])) {
    return null;
  }

  $secret = !empty($loaded['token_secret']) && is_string($loaded['token_secret']) && strlen($loaded['token_secret']) >= 32
    ? $loaded['token_secret']
    : load_or_create_token_secret($info['dir']);

  return [
    'password_hash' => $loaded['password_hash'],
    'token_secret' => $secret,
    'path' => $path,
    'source' => $source,
    'data_dir' => $info['dir'],
    'storage_mode' => $info['mode'],
  ];
}

function b64url_encode(string $data): string {
  return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function b64url_decode(string $data) {
  $pad = strlen($data) % 4;
  if ($pad > 0) {
    $data .= str_repeat('=', 4 - $pad);
  }
  return base64_decode(strtr($data, '-_', '+/'), true);
}

function issue_admin_token(string $secret, int $ttlSeconds = 43200): string {
  $payload = json_encode([
    'iat' => time(),
    'exp' => time() + $ttlSeconds,
    'jti' => bin2hex(random_bytes(8)),
  ], JSON_UNESCAPED_SLASHES);
  if ($payload === false) {
    send_json(['ok' => false, 'error' => 'Failed to encode token.'], 500);
  }
  $encoded = b64url_encode($payload);
  $sig = b64url_encode(hash_hmac('sha256', $encoded, $secret, true));
  return $encoded . '.' . $sig;
}

function extract_admin_token(): string {
  if (!empty($_SERVER['HTTP_X_ADMIN_TOKEN'])) {
    return trim((string)$_SERVER['HTTP_X_ADMIN_TOKEN']);
  }

  $authHeader = '';
  if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
    $authHeader = (string)$_SERVER['HTTP_AUTHORIZATION'];
  } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
    $authHeader = (string)$_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
  } elseif (function_exists('apache_request_headers')) {
    $headers = apache_request_headers();
    if (is_array($headers)) {
      foreach ($headers as $k => $v) {
        if (strtolower((string)$k) === 'authorization') {
          $authHeader = (string)$v;
          break;
        }
        if (strtolower((string)$k) === 'x-admin-token') {
          return trim((string)$v);
        }
      }
    }
  }

  if (preg_match('/^\s*Bearer\s+(.+)$/i', $authHeader, $matches)) {
    return trim($matches[1]);
  }
  return '';
}

function verify_admin_token(?string $token, string $secret): bool {
  if (!is_string($token) || $token === '') {
    return false;
  }
  $parts = explode('.', $token);
  if (count($parts) !== 2) {
    return false;
  }
  [$encoded, $sig] = $parts;
  $expectedSig = b64url_encode(hash_hmac('sha256', $encoded, $secret, true));
  if (!hash_equals($expectedSig, $sig)) {
    return false;
  }
  $payloadJson = b64url_decode($encoded);
  if ($payloadJson === false) {
    return false;
  }
  $payload = json_decode($payloadJson, true);
  if (!is_array($payload) || !isset($payload['exp']) || !is_int($payload['exp'])) {
    return false;
  }
  return $payload['exp'] >= time();
}

function require_admin_auth(): array {
  $cfg = load_admin_config();
  if ($cfg === null) {
    send_json(['ok' => false, 'error' => 'Admin password is not configured yet.'], 401);
  }
  $token = extract_admin_token();
  if (!verify_admin_token($token, $cfg['token_secret'])) {
    send_json(['ok' => false, 'error' => 'Unauthorized or expired session.'], 401);
  }
  return $cfg;
}

function sanitize_safe_url(?string $raw): string {
  if ($raw === null) {
    return '';
  }
  $url = trim($raw);
  if ($url === '') {
    return '';
  }
  if (strpos($url, "\0") !== false || strpos($url, '..') !== false) {
    return '';
  }
  if (strpos($url, '/uploads/') === 0 || strpos($url, '/assets/') === 0) {
    return preg_match('#^/(uploads|assets)/[a-zA-Z0-9/_\-.%]+$#', $url) ? $url : '';
  }
  $scheme = parse_url($url, PHP_URL_SCHEME);
  if (!is_string($scheme) || !in_array(strtolower($scheme), ['http', 'https'], true)) {
    return '';
  }
  return filter_var($url, FILTER_VALIDATE_URL) !== false ? $url : '';
}
