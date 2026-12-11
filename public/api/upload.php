<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')) !== 'POST') {
  send_json(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

require_admin_auth();
verify_same_origin_if_present();

if (empty($_FILES['pdf']) || !is_array($_FILES['pdf'])) {
  send_json(['ok' => false, 'error' => 'No PDF file uploaded.'], 400);
}

$file = $_FILES['pdf'];
$err = (int)($file['error'] ?? UPLOAD_ERR_NO_FILE);
if ($err !== UPLOAD_ERR_OK) {
  send_json(['ok' => false, 'error' => 'File upload failed with error code ' . $err . '.'], 400);
}

$maxBytes = 20 * 1024 * 1024;
$size = (int)($file['size'] ?? 0);
if ($size <= 0 || $size > $maxBytes) {
  send_json(['ok' => false, 'error' => 'PDF must be between 1 byte and 20 MB.'], 400);
}

$tmpPath = (string)($file['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
  send_json(['ok' => false, 'error' => 'Invalid upload source.'], 400);
}

$origName = (string)($file['name'] ?? 'document.pdf');
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
if ($ext !== 'pdf') {
  send_json(['ok' => false, 'error' => 'Only .pdf files are allowed.'], 400);
}

$fh = @fopen($tmpPath, 'rb');
$magic = $fh !== false ? fread($fh, 5) : '';
if ($fh !== false) {
  fclose($fh);
}
if ($magic !== '%PDF-') {
  send_json(['ok' => false, 'error' => 'Uploaded file does not have a valid PDF signature.'], 400);
}

if (class_exists('finfo')) {
  $finfo = new finfo(FILEINFO_MIME_TYPE);
  $mime = $finfo->file($tmpPath);
  if ($mime !== false && !in_array($mime, ['application/pdf', 'application/x-pdf'], true)) {
    send_json(['ok' => false, 'error' => 'Invalid file MIME type: ' . $mime], 400);
  }
}

$webRoot = realpath(__DIR__ . DIRECTORY_SEPARATOR . '..');
if ($webRoot === false) {
  send_json(['ok' => false, 'error' => 'Unable to resolve public web root.'], 500);
}

$uploadsDir = $webRoot . DIRECTORY_SEPARATOR . 'uploads';
if (!is_dir($uploadsDir) && !@mkdir($uploadsDir, 0755, true)) {
  send_json(['ok' => false, 'error' => 'Unable to create uploads directory.'], 500);
}

$resolvedUploads = realpath($uploadsDir);
if ($resolvedUploads === false || strpos($resolvedUploads . DIRECTORY_SEPARATOR, $webRoot . DIRECTORY_SEPARATOR) !== 0) {
  send_json(['ok' => false, 'error' => 'Invalid uploads path.'], 500);
}

// Harden uploads directory against executing uploaded scripts
$htaccess = $resolvedUploads . DIRECTORY_SEPARATOR . '.htaccess';
if (!is_file($htaccess)) {
  @file_put_contents(
    $htaccess,
    "Options -Indexes\n<IfModule mod_php.c>\nphp_flag engine off\n</IfModule>\n<FilesMatch \"\\.(php|phtml|php\\d|cgi|pl|py|sh)$\">\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n</FilesMatch>\n"
  );
}
$indexPhp = $resolvedUploads . DIRECTORY_SEPARATOR . 'index.php';
if (!is_file($indexPhp)) {
  @file_put_contents($indexPhp, "<?php\nhttp_response_code(403);\nexit;\n");
}

$base = pathinfo($origName, PATHINFO_FILENAME);
$slug = strtolower(trim((string)preg_replace('/[^a-zA-Z0-9_-]+/', '-', $base), '-'));
if ($slug === '') {
  $slug = 'article';
}
$slug = substr($slug, 0, 48);
$filename = $slug . '-' . bin2hex(random_bytes(4)) . '.pdf';
$dest = $resolvedUploads . DIRECTORY_SEPARATOR . $filename;

if (strpos($dest, $resolvedUploads . DIRECTORY_SEPARATOR) !== 0) {
  send_json(['ok' => false, 'error' => 'Path traversal blocked.'], 400);
}

if (!@move_uploaded_file($tmpPath, $dest)) {
  send_json(['ok' => false, 'error' => 'Failed to save uploaded PDF.'], 500);
}
@chmod($dest, 0644);

send_json([
  'ok' => true,
  'filename' => $filename,
  'url' => './uploads/' . $filename,
]);
