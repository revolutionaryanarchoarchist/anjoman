<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')) !== 'POST') {
  send_json(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

require_admin_auth();
verify_same_origin_if_present();

$uploadField = null;
$uploadMode = 'pdf';

if (!empty($_FILES['pdf']) && is_array($_FILES['pdf'])) {
  $uploadField = $_FILES['pdf'];
  $uploadMode = 'pdf';
} elseif (!empty($_FILES['media']) && is_array($_FILES['media'])) {
  $uploadField = $_FILES['media'];
  $uploadMode = 'media';
}

if ($uploadField === null) {
  send_json(['ok' => false, 'error' => 'No file uploaded.'], 400);
}

$err = (int)($uploadField['error'] ?? UPLOAD_ERR_NO_FILE);
if ($err !== UPLOAD_ERR_OK) {
  send_json(['ok' => false, 'error' => 'File upload failed with error code ' . $err . '.'], 400);
}

$tmpPath = (string)($uploadField['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
  send_json(['ok' => false, 'error' => 'Invalid upload source.'], 400);
}

$origName = (string)($uploadField['name'] ?? 'upload');
$ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
$size = (int)($uploadField['size'] ?? 0);

$resolvedExt = $ext;
$mediaKind = 'pdf';

if ($uploadMode === 'pdf') {
  $maxBytes = 20 * 1024 * 1024;
  if ($size <= 0 || $size > $maxBytes) {
    send_json(['ok' => false, 'error' => 'PDF must be between 1 byte and 20 MB.'], 400);
  }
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
} else {
  $maxBytes = 15 * 1024 * 1024;
  if ($size <= 0 || $size > $maxBytes) {
    send_json(['ok' => false, 'error' => 'Media file must be between 1 byte and 15 MB.'], 400);
  }

  $allowedMediaMimes = [
    'image/png' => 'png',
    'image/jpeg' => 'jpg',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
    'video/mp4' => 'mp4',
    'video/webm' => 'webm',
  ];

  $allowedExts = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm'];
  if (!in_array($ext, $allowedExts, true)) {
    send_json(['ok' => false, 'error' => 'Only PNG, JPG, WebP, GIF, MP4, or WebM files are allowed.'], 400);
  }

  $detectedMime = '';
  if (class_exists('finfo')) {
    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($tmpPath);
    if (is_string($mime)) {
      $detectedMime = strtolower($mime);
    }
  }

  if ($detectedMime !== '' && !isset($allowedMediaMimes[$detectedMime])) {
    send_json(['ok' => false, 'error' => 'Unsupported media MIME type: ' . $detectedMime], 400);
  }

  $isVideo = ($ext === 'mp4' || $ext === 'webm' || strpos($detectedMime, 'video/') === 0);
  if (!$isVideo) {
    $imgInfo = @getimagesize($tmpPath);
    if ($imgInfo === false) {
      send_json(['ok' => false, 'error' => 'Uploaded file is not a valid image.'], 400);
    }
    $imgMime = isset($imgInfo['mime']) ? strtolower((string)$imgInfo['mime']) : '';
    if (!isset($allowedMediaMimes[$imgMime]) || strpos($imgMime, 'image/') !== 0) {
      send_json(['ok' => false, 'error' => 'Unsupported image format.'], 400);
    }
    $resolvedExt = $allowedMediaMimes[$imgMime];
    $mediaKind = 'image';
  } else {
    $fh = @fopen($tmpPath, 'rb');
    $header = $fh !== false ? fread($fh, 16) : '';
    if ($fh !== false) {
      fclose($fh);
    }
    $validMp4 = ($ext === 'mp4' && strlen($header) >= 8 && substr($header, 4, 4) === 'ftyp');
    $validWebm = ($ext === 'webm' && strlen($header) >= 4 && substr($header, 0, 4) === "\x1a\x45\xdf\xa3");
    if (!$validMp4 && !$validWebm) {
      send_json(['ok' => false, 'error' => 'Uploaded video does not have a valid MP4 or WebM signature.'], 400);
    }
    $resolvedExt = $ext;
    $mediaKind = 'video';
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
    "Options -Indexes\n<IfModule mod_php.c>\nphp_flag engine off\n</IfModule>\n<FilesMatch \"\\.(php|phtml|php\\d|cgi|pl|py|sh|html|htm|svg)$\">\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n</FilesMatch>\n"
  );
}
$indexPhp = $resolvedUploads . DIRECTORY_SEPARATOR . 'index.php';
if (!is_file($indexPhp)) {
  @file_put_contents($indexPhp, "<?php\nhttp_response_code(403);\nexit;\n");
}

$base = pathinfo($origName, PATHINFO_FILENAME);
$slug = strtolower(trim((string)preg_replace('/[^a-zA-Z0-9_-]+/', '-', $base), '-'));
if ($slug === '') {
  $slug = $uploadMode === 'pdf' ? 'article' : 'figure';
}
$slug = substr($slug, 0, 48);
$filename = $slug . '-' . bin2hex(random_bytes(4)) . '.' . $resolvedExt;
$dest = $resolvedUploads . DIRECTORY_SEPARATOR . $filename;

if (strpos($dest, $resolvedUploads . DIRECTORY_SEPARATOR) !== 0) {
  send_json(['ok' => false, 'error' => 'Path traversal blocked.'], 400);
}

if (!@move_uploaded_file($tmpPath, $dest)) {
  send_json(['ok' => false, 'error' => 'Failed to save uploaded file.'], 500);
}
@chmod($dest, 0644);

send_json([
  'ok' => true,
  'kind' => $mediaKind,
  'filename' => $filename,
  'size' => $size,
  'url' => './uploads/' . $filename,
]);
