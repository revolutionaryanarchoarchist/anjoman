<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$method = strtoupper((string)($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$info = get_data_dir_info();
$contentFile = $info['dir'] . DIRECTORY_SEPARATOR . 'content.json';

function read_stored_content(string $file): ?array {
  if (!is_file($file)) {
    return null;
  }
  $raw = @file_get_contents($file);
  if ($raw === false) {
    return null;
  }
  $decoded = json_decode($raw, true);
  return is_array($decoded) ? $decoded : null;
}

function normalize_bilingual($val): array {
  if (!is_array($val)) {
    return ['en' => '', 'fa' => ''];
  }
  return [
    'en' => isset($val['en']) && is_string($val['en']) ? trim($val['en']) : '',
    'fa' => isset($val['fa']) && is_string($val['fa']) ? trim($val['fa']) : '',
  ];
}

function validate_events($input): array {
  if (!is_array($input)) {
    send_json(['ok' => false, 'error' => 'Events must be an array.'], 400);
  }
  $out = [];
  foreach ($input as $ev) {
    if (!is_array($ev)) {
      continue;
    }
    $id = isset($ev['id']) && is_string($ev['id']) && trim($ev['id']) !== ''
      ? preg_replace('/[^a-zA-Z0-9_-]/', '-', trim($ev['id']))
      : 'ev-' . bin2hex(random_bytes(4));
    $date = normalize_bilingual($ev['date'] ?? null);
    $title = normalize_bilingual($ev['title'] ?? null);
    $body = normalize_bilingual($ev['body'] ?? null);
    if ($title['en'] === '' && $title['fa'] === '') {
      continue;
    }
    $out[] = [
      'id' => $id,
      'date' => $date,
      'title' => $title,
      'body' => $body,
    ];
  }
  return $out;
}

function validate_posts($input): array {
  if (!is_array($input)) {
    send_json(['ok' => false, 'error' => 'Posts must be an array.'], 400);
  }
  $allowedCats = ['essays', 'lab', 'seminars', 'papers'];
  $out = [];

  foreach ($input as $post) {
    if (!is_array($post)) {
      continue;
    }
    $idRaw = isset($post['id']) && is_string($post['id']) ? trim($post['id']) : '';
    $id = $idRaw !== ''
      ? strtolower(trim((string)preg_replace('/[^a-zA-Z0-9_-]+/', '-', $idRaw), '-'))
      : 'post-' . bin2hex(random_bytes(4));
    if ($id === '') {
      $id = 'post-' . bin2hex(random_bytes(4));
    }

    $cat = isset($post['category']) && is_string($post['category']) && in_array($post['category'], $allowedCats, true)
      ? $post['category']
      : 'essays';

    $title = normalize_bilingual($post['title'] ?? null);
    if ($title['en'] === '' && $title['fa'] === '') {
      continue;
    }

    $bodyEn = [];
    if (isset($post['body']['en']) && is_array($post['body']['en'])) {
      foreach ($post['body']['en'] as $p) {
        if (is_string($p) && trim($p) !== '') {
          $bodyEn[] = trim($p);
        }
      }
    }
    $bodyFa = [];
    if (isset($post['body']['fa']) && is_array($post['body']['fa'])) {
      foreach ($post['body']['fa'] as $p) {
        if (is_string($p) && trim($p) !== '') {
          $bodyFa[] = trim($p);
        }
      }
    }

    $item = [
      'id' => $id,
      'category' => $cat,
      'categoryLabel' => normalize_bilingual($post['categoryLabel'] ?? null),
      'date' => normalize_bilingual($post['date'] ?? null),
      'readTime' => normalize_bilingual($post['readTime'] ?? null),
      'author' => normalize_bilingual($post['author'] ?? null),
      'title' => $title,
      'excerpt' => normalize_bilingual($post['excerpt'] ?? null),
      'body' => [
        'en' => $bodyEn,
        'fa' => $bodyFa,
      ],
    ];

    if (isset($post['keyEquation']) && is_string($post['keyEquation']) && trim($post['keyEquation']) !== '') {
      $item['keyEquation'] = trim($post['keyEquation']);
    }

    if (isset($post['markdown']) && is_array($post['markdown'])) {
      $mdEn = isset($post['markdown']['en']) && is_string($post['markdown']['en']) ? trim($post['markdown']['en']) : '';
      $mdFa = isset($post['markdown']['fa']) && is_string($post['markdown']['fa']) ? trim($post['markdown']['fa']) : '';
      if ($mdEn !== '' || $mdFa !== '') {
        $item['markdown'] = [
          'en' => $mdEn,
          'fa' => $mdFa,
        ];
      }
    }

    if (isset($post['pdfUrl']) && is_string($post['pdfUrl']) && trim($post['pdfUrl']) !== '') {
      $safePdf = sanitize_safe_url($post['pdfUrl']);
      if ($safePdf === '') {
        send_json(['ok' => false, 'error' => 'Invalid PDF URL supplied.'], 400);
      }
      $item['pdfUrl'] = $safePdf;
    }

    if (isset($post['table']) && is_array($post['table'])) {
      $headersEn = isset($post['table']['headers']['en']) && is_array($post['table']['headers']['en'])
        ? array_values(array_map('strval', $post['table']['headers']['en']))
        : [];
      $headersFa = isset($post['table']['headers']['fa']) && is_array($post['table']['headers']['fa'])
        ? array_values(array_map('strval', $post['table']['headers']['fa']))
        : [];
      $rows = [];
      if (isset($post['table']['rows']) && is_array($post['table']['rows'])) {
        foreach ($post['table']['rows'] as $row) {
          if (is_array($row)) {
            $rows[] = [
              'en' => isset($row['en']) && is_array($row['en']) ? array_values(array_map('strval', $row['en'])) : [],
              'fa' => isset($row['fa']) && is_array($row['fa']) ? array_values(array_map('strval', $row['fa'])) : [],
            ];
          }
        }
      }
      if (!empty($headersEn) || !empty($headersFa) || !empty($rows)) {
        $item['table'] = [
          'headers' => ['en' => $headersEn, 'fa' => $headersFa],
          'rows' => $rows,
        ];
      }
    }

    $out[] = $item;
  }

  return $out;
}

if ($method === 'GET') {
  $stored = read_stored_content($contentFile);
  if ($stored === null) {
    send_json([
      'ok' => true,
      'hasSavedContent' => false,
      'events' => null,
      'posts' => null,
    ]);
  }
  send_json([
    'ok' => true,
    'hasSavedContent' => true,
    'events' => isset($stored['events']) && is_array($stored['events']) ? $stored['events'] : null,
    'posts' => isset($stored['posts']) && is_array($stored['posts']) ? $stored['posts'] : null,
    'updatedAt' => $stored['updatedAt'] ?? null,
  ]);
}

if ($method === 'POST' || $method === 'PUT') {
  require_admin_auth();
  verify_same_origin_if_present();
  $body = read_json_body();

  $existing = read_stored_content($contentFile) ?? [];
  $next = [
    'events' => array_key_exists('events', $body)
      ? validate_events($body['events'])
      : ($existing['events'] ?? []),
    'posts' => array_key_exists('posts', $body)
      ? validate_posts($body['posts'])
      : ($existing['posts'] ?? []),
    'updatedAt' => gmdate('c'),
  ];

  $encoded = json_encode($next, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  if ($encoded === false) {
    send_json(['ok' => false, 'error' => 'Failed to encode content JSON.'], 500);
  }

  $tmp = $contentFile . '.tmp.' . bin2hex(random_bytes(4));
  if (@file_put_contents($tmp, $encoded, LOCK_EX) === false || !@rename($tmp, $contentFile)) {
    @unlink($tmp);
    send_json(['ok' => false, 'error' => 'Unable to save content file on server.'], 500);
  }

  send_json([
    'ok' => true,
    'events' => $next['events'],
    'posts' => $next['posts'],
    'updatedAt' => $next['updatedAt'],
  ]);
}

send_json(['ok' => false, 'error' => 'Method not allowed.'], 405);
