<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET')) !== 'POST') {
  send_json(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

require_admin_auth();
verify_same_origin_if_present();

function ensure_uploads_dir(): string {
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

  if (!is_writable($resolvedUploads)) {
    send_json(['ok' => false, 'error' => 'The uploads directory is not writable by PHP (check folder permissions 755/775).'], 500);
  }

  // Harden uploads directory against executing uploaded scripts
  $htaccess = $resolvedUploads . DIRECTORY_SEPARATOR . '.htaccess';
  if (!is_file($htaccess)) {
    @file_put_contents(
      $htaccess,
      "<FilesMatch \"\\.(php|phtml|php\\d|cgi|pl|py|sh|html|htm|svg)$\">\n<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n</FilesMatch>\n"
    );
  }
  $indexPhp = $resolvedUploads . DIRECTORY_SEPARATOR . 'index.php';
  if (!is_file($indexPhp)) {
    @file_put_contents($indexPhp, "<?php\nhttp_response_code(403);\nexit;\n");
  }

  return $resolvedUploads;
}

function get_upload_tmp_dir(): string {
  $info = get_data_dir_info();
  $tmpDir = $info['dir'] . DIRECTORY_SEPARATOR . 'upload_tmp';
  if (!is_dir($tmpDir) && !@mkdir($tmpDir, 0750, true)) {
    send_json(['ok' => false, 'error' => 'Unable to create temporary upload directory.'], 500);
  }
  ensure_private_protection($tmpDir);
  if (!is_writable($tmpDir)) {
    send_json(['ok' => false, 'error' => 'Temporary upload directory is not writable.'], 500);
  }
  return $tmpDir;
}

function prune_stale_chunks(string $tmpDir): void {
  $now = time();
  $entries = @scandir($tmpDir);
  if (!is_array($entries)) {
    return;
  }
  foreach ($entries as $entry) {
    if (strpos($entry, 'upload_') !== 0) {
      continue;
    }
    $path = $tmpDir . DIRECTORY_SEPARATOR . $entry;
    $mtime = @filemtime($path);
    if (is_file($path) && $mtime !== false && ($now - $mtime) > 3600) {
      @unlink($path);
    }
  }
}

function validate_and_resolve_upload(string $filePath, string $origName, string $uploadMode, int $size): array {
  $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
  $resolvedExt = $ext;
  $mediaKind = 'pdf';

  if ($uploadMode === 'pdf') {
    $maxBytes = 20 * 1024 * 1024;
    if ($size <= 0 || $size > $maxBytes) {
      return ['ok' => false, 'error' => 'PDF must be between 1 byte and 20 MB.'];
    }
    if ($ext !== 'pdf') {
      return ['ok' => false, 'error' => 'Only .pdf files are allowed.'];
    }
    $fh = @fopen($filePath, 'rb');
    $head = $fh !== false ? fread($fh, 1024) : '';
    if ($fh !== false) {
      fclose($fh);
    }
    if (!is_string($head) || strpos($head, '%PDF-') === false) {
      return ['ok' => false, 'error' => 'Uploaded file does not have a valid PDF signature (%PDF-).'];
    }
    if (class_exists('finfo')) {
      $finfo = new finfo(FILEINFO_MIME_TYPE);
      $mime = $finfo->file($filePath);
      $allowedPdfMimes = [
        'application/pdf',
        'application/x-pdf',
        'application/acrobat',
        'application/vnd.pdf',
        'application/octet-stream',
        'binary/octet-stream',
      ];
      if (is_string($mime) && $mime !== '' && !in_array(strtolower($mime), $allowedPdfMimes, true)) {
        return ['ok' => false, 'error' => 'Invalid file MIME type: ' . $mime];
      }
    }
  } else {
    $maxBytes = 15 * 1024 * 1024;
    if ($size <= 0 || $size > $maxBytes) {
      return ['ok' => false, 'error' => 'Media file must be between 1 byte and 15 MB.'];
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
      return ['ok' => false, 'error' => 'Only PNG, JPG, WebP, GIF, MP4, or WebM files are allowed.'];
    }

    $detectedMime = '';
    if (class_exists('finfo')) {
      $finfo = new finfo(FILEINFO_MIME_TYPE);
      $mime = $finfo->file($filePath);
      if (is_string($mime)) {
        $detectedMime = strtolower($mime);
      }
    }

    if ($detectedMime !== '' && !isset($allowedMediaMimes[$detectedMime])) {
      return ['ok' => false, 'error' => 'Unsupported media MIME type: ' . $detectedMime];
    }

    $isVideo = ($ext === 'mp4' || $ext === 'webm' || strpos($detectedMime, 'video/') === 0);
    if (!$isVideo) {
      $imgInfo = @getimagesize($filePath);
      if ($imgInfo === false) {
        return ['ok' => false, 'error' => 'Uploaded file is not a valid image.'];
      }
      $imgMime = isset($imgInfo['mime']) ? strtolower((string)$imgInfo['mime']) : '';
      if (!isset($allowedMediaMimes[$imgMime]) || strpos($imgMime, 'image/') !== 0) {
        return ['ok' => false, 'error' => 'Unsupported image format.'];
      }
      $resolvedExt = $allowedMediaMimes[$imgMime];
      $mediaKind = 'image';
    } else {
      $fh = @fopen($filePath, 'rb');
      $header = $fh !== false ? fread($fh, 16) : '';
      if ($fh !== false) {
        fclose($fh);
      }
      $validMp4 = ($ext === 'mp4' && strlen($header) >= 8 && substr($header, 4, 4) === 'ftyp');
      $validWebm = ($ext === 'webm' && strlen($header) >= 4 && substr($header, 0, 4) === "\x1a\x45\xdf\xa3");
      if (!$validMp4 && !$validWebm) {
        return ['ok' => false, 'error' => 'Uploaded video does not have a valid MP4 or WebM signature.'];
      }
      $resolvedExt = $ext;
      $mediaKind = 'video';
    }
  }

  return [
    'ok' => true,
    'ext' => $resolvedExt,
    'kind' => $mediaKind,
  ];
}

function build_unique_upload_dest(string $resolvedUploads, string $origName, string $uploadMode, string $resolvedExt): array {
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

  return [$filename, $dest];
}

// Route 1: Chunked JSON upload (bypasses multipart WAF stalls & PHP upload_max_filesize caps)
$contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
if (strpos($contentType, 'application/json') !== false) {
  $body = read_json_body();
  $action = isset($body['action']) && is_string($body['action']) ? $body['action'] : '';
  $tmpDir = get_upload_tmp_dir();

  if ($action === 'init') {
    prune_stale_chunks($tmpDir);

    $mode = isset($body['mode']) && $body['mode'] === 'media' ? 'media' : 'pdf';
    $origName = isset($body['filename']) && is_string($body['filename']) ? basename($body['filename']) : 'upload';
    $size = isset($body['size']) ? (int)$body['size'] : 0;
    $totalChunks = isset($body['totalChunks']) ? (int)$body['totalChunks'] : 0;

    $maxBytes = $mode === 'pdf' ? 20 * 1024 * 1024 : 15 * 1024 * 1024;
    if ($size <= 0 || $size > $maxBytes) {
      $mb = $mode === 'pdf' ? '20' : '15';
      send_json(['ok' => false, 'error' => "File size must be between 1 byte and {$mb} MB."], 400);
    }
    if ($totalChunks <= 0 || $totalChunks > 120) {
      send_json(['ok' => false, 'error' => 'Invalid chunk count.'], 400);
    }

    $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
    if ($mode === 'pdf' && $ext !== 'pdf') {
      send_json(['ok' => false, 'error' => 'Only .pdf files are allowed.'], 400);
    }
    if ($mode === 'media' && !in_array($ext, ['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm'], true)) {
      send_json(['ok' => false, 'error' => 'Only PNG, JPG, WebP, GIF, MP4, or WebM files are allowed.'], 400);
    }

    // Verify uploads directory is writable before accepting chunks
    ensure_uploads_dir();

    $uploadId = bin2hex(random_bytes(16));
    $partPath = $tmpDir . DIRECTORY_SEPARATOR . "upload_{$uploadId}.part";
    $metaPath = $tmpDir . DIRECTORY_SEPARATOR . "upload_{$uploadId}.meta.json";

    $meta = [
      'mode' => $mode,
      'origName' => $origName,
      'expectedSize' => $size,
      'totalChunks' => $totalChunks,
      'receivedChunks' => 0,
      'receivedBytes' => 0,
      'createdAt' => time(),
    ];

    if (@file_put_contents($partPath, '', LOCK_EX) === false || @file_put_contents($metaPath, json_encode($meta), LOCK_EX) === false) {
      @unlink($partPath);
      @unlink($metaPath);
      send_json(['ok' => false, 'error' => 'Unable to initialize temporary upload file on server.'], 500);
    }

    send_json(['ok' => true, 'uploadId' => $uploadId]);
  }

  if ($action === 'chunk') {
    $uploadId = isset($body['uploadId']) && is_string($body['uploadId']) ? $body['uploadId'] : '';
    $index = isset($body['index']) ? (int)$body['index'] : -1;
    $dataBase64 = isset($body['dataBase64']) && is_string($body['dataBase64']) ? $body['dataBase64'] : '';

    if (!preg_match('/^[a-f0-9]{32}$/', $uploadId)) {
      send_json(['ok' => false, 'error' => 'Invalid upload ID.'], 400);
    }

    $partPath = $tmpDir . DIRECTORY_SEPARATOR . "upload_{$uploadId}.part";
    $metaPath = $tmpDir . DIRECTORY_SEPARATOR . "upload_{$uploadId}.meta.json";
    if (!is_file($partPath) || !is_file($metaPath)) {
      send_json(['ok' => false, 'error' => 'Upload session expired or missing. Please try again.'], 404);
    }

    $metaRaw = @file_get_contents($metaPath);
    $meta = is_string($metaRaw) ? json_decode($metaRaw, true) : null;
    if (!is_array($meta)) {
      send_json(['ok' => false, 'error' => 'Corrupt upload session metadata.'], 500);
    }

    $expectedIndex = (int)($meta['receivedChunks'] ?? -1);
    $totalChunks = (int)($meta['totalChunks'] ?? 0);
    if ($index < 0 || $index >= $totalChunks) {
      send_json(['ok' => false, 'error' => 'Chunk index out of range.'], 400);
    }
    if ($index < $expectedIndex) {
      // Idempotent retry of already-persisted chunk
      send_json(['ok' => true, 'index' => $index, 'receivedBytes' => (int)($meta['receivedBytes'] ?? 0)]);
    }
    if ($index > $expectedIndex) {
      send_json(['ok' => false, 'error' => 'Unexpected out-of-order chunk.'], 409);
    }

    $binary = base64_decode($dataBase64, true);
    if ($binary === false || strlen($binary) === 0 || strlen($binary) > 1024 * 1024) {
      send_json(['ok' => false, 'error' => 'Invalid chunk payload.'], 400);
    }

    $newBytes = (int)($meta['receivedBytes'] ?? 0) + strlen($binary);
    $maxBytes = (($meta['mode'] ?? 'pdf') === 'pdf') ? 20 * 1024 * 1024 : 15 * 1024 * 1024;
    if ($newBytes > $maxBytes || $newBytes > (int)($meta['expectedSize'] ?? 0) + 1024) {
      @unlink($partPath);
      @unlink($metaPath);
      send_json(['ok' => false, 'error' => 'Uploaded bytes exceeded declared file size.'], 400);
    }

    if (@file_put_contents($partPath, $binary, FILE_APPEND | LOCK_EX) === false) {
      send_json(['ok' => false, 'error' => 'Failed writing chunk to server disk.'], 500);
    }

    $meta['receivedChunks'] = $expectedIndex + 1;
    $meta['receivedBytes'] = $newBytes;
    @file_put_contents($metaPath, json_encode($meta), LOCK_EX);

    send_json([
      'ok' => true,
      'index' => $index,
      'receivedBytes' => $newBytes,
    ]);
  }

  if ($action === 'finish') {
    $uploadId = isset($body['uploadId']) && is_string($body['uploadId']) ? $body['uploadId'] : '';
    if (!preg_match('/^[a-f0-9]{32}$/', $uploadId)) {
      send_json(['ok' => false, 'error' => 'Invalid upload ID.'], 400);
    }

    $partPath = $tmpDir . DIRECTORY_SEPARATOR . "upload_{$uploadId}.part";
    $metaPath = $tmpDir . DIRECTORY_SEPARATOR . "upload_{$uploadId}.meta.json";
    if (!is_file($partPath) || !is_file($metaPath)) {
      send_json(['ok' => false, 'error' => 'Upload session not found.'], 404);
    }

    $metaRaw = @file_get_contents($metaPath);
    $meta = is_string($metaRaw) ? json_decode($metaRaw, true) : null;
    if (!is_array($meta)) {
      @unlink($partPath);
      @unlink($metaPath);
      send_json(['ok' => false, 'error' => 'Invalid upload metadata.'], 500);
    }

    if ((int)($meta['receivedChunks'] ?? 0) !== (int)($meta['totalChunks'] ?? -1)) {
      send_json(['ok' => false, 'error' => 'Upload incomplete; missing chunks.'], 400);
    }

    clearstatcache(true, $partPath);
    $actualSize = (int)@filesize($partPath);
    $uploadMode = ($meta['mode'] ?? 'pdf') === 'media' ? 'media' : 'pdf';
    $origName = (string)($meta['origName'] ?? 'upload');

    $check = validate_and_resolve_upload($partPath, $origName, $uploadMode, $actualSize);
    if (!$check['ok']) {
      @unlink($partPath);
      @unlink($metaPath);
      send_json(['ok' => false, 'error' => $check['error']], 400);
    }

    $resolvedUploads = ensure_uploads_dir();
    [$filename, $dest] = build_unique_upload_dest($resolvedUploads, $origName, $uploadMode, $check['ext']);

    $moved = @rename($partPath, $dest);
    if (!$moved) {
      $moved = @copy($partPath, $dest);
      @unlink($partPath);
    }
    @unlink($metaPath);

    if (!$moved) {
      send_json(['ok' => false, 'error' => 'Failed to save uploaded file into uploads/.'], 500);
    }
    @chmod($dest, 0644);

    send_json([
      'ok' => true,
      'kind' => $check['kind'],
      'filename' => $filename,
      'size' => $actualSize,
      'url' => './uploads/' . $filename,
    ]);
  }

  send_json(['ok' => false, 'error' => 'Unknown upload action.'], 400);
}

// Route 2: Fallback standard multipart/form-data upload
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
  $contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
  if ($contentLength > 0) {
    $postMax = (string)(ini_get('post_max_size') ?: 'unknown');
    $uploadMax = (string)(ini_get('upload_max_filesize') ?: 'unknown');
    send_json([
      'ok' => false,
      'error' => "File exceeded the server PHP limit (upload_max_filesize={$uploadMax}, post_max_size={$postMax}).",
    ], 413);
  }
  send_json(['ok' => false, 'error' => 'No file uploaded.'], 400);
}

$err = (int)($uploadField['error'] ?? UPLOAD_ERR_NO_FILE);
if ($err !== UPLOAD_ERR_OK) {
  $uploadMax = (string)(ini_get('upload_max_filesize') ?: 'unknown');
  $errMessages = [
    UPLOAD_ERR_INI_SIZE => "File exceeds server PHP upload_max_filesize ({$uploadMax}).",
    UPLOAD_ERR_FORM_SIZE => 'File exceeds the maximum allowed upload size.',
    UPLOAD_ERR_PARTIAL => 'File was only partially uploaded. Please try again.',
    UPLOAD_ERR_NO_FILE => 'No file was received by the server.',
    UPLOAD_ERR_NO_TMP_DIR => 'Server error: missing temporary upload directory.',
    UPLOAD_ERR_CANT_WRITE => 'Server error: failed to write uploaded file to disk.',
    UPLOAD_ERR_EXTENSION => 'Server error: a PHP extension stopped the file upload.',
  ];
  $msg = $errMessages[$err] ?? ('File upload failed with PHP error code ' . $err . '.');
  send_json(['ok' => false, 'error' => $msg], 400);
}

$tmpPath = (string)($uploadField['tmp_name'] ?? '');
if ($tmpPath === '' || !is_uploaded_file($tmpPath)) {
  send_json(['ok' => false, 'error' => 'Invalid upload source.'], 400);
}

$origName = (string)($uploadField['name'] ?? 'upload');
$size = (int)($uploadField['size'] ?? 0);
$check = validate_and_resolve_upload($tmpPath, $origName, $uploadMode, $size);
if (!$check['ok']) {
  send_json(['ok' => false, 'error' => $check['error']], 400);
}

$resolvedUploads = ensure_uploads_dir();
[$filename, $dest] = build_unique_upload_dest($resolvedUploads, $origName, $uploadMode, $check['ext']);

if (!@move_uploaded_file($tmpPath, $dest)) {
  send_json(['ok' => false, 'error' => 'Failed to move uploaded file into uploads/.'], 500);
}
@chmod($dest, 0644);

send_json([
  'ok' => true,
  'kind' => $check['kind'],
  'filename' => $filename,
  'size' => $size,
  'url' => './uploads/' . $filename,
]);
