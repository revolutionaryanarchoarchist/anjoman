import { BLOG_POSTS, BlogPost } from '../data/blog';
import { HOME_CONTENT } from '../data/siteContent';
import { EventItem } from '../types/i18n';

const PREVIEW_STORAGE_KEY = 'physics_society_preview_content_v1';

export interface SiteContentState {
  events: EventItem[];
  posts: BlogPost[];
  backendAvailable: boolean;
  updatedAt?: string | null;
}

export interface AuthStatusResponse {
  backendAvailable: boolean;
  configured: boolean;
  authenticated: boolean;
  storageMode?: 'outside_webroot' | 'protected_storage';
}

export function sanitizeSafeUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('..')) return undefined;
  if (/^(\.?\/)?(uploads|assets)\/[a-zA-Z0-9/_\-.%]+$/.test(trimmed)) {
    const clean = trimmed.replace(/^\.?\//, '');
    return `./${clean}`;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function buildAuthHeaders(token: string | null, extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['X-Admin-Token'] = token;
  }
  return headers;
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
  const ct = res.headers.get('content-type') ?? '';
  if (!ct.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    const parsed: unknown = await res.json();
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function readPreviewStorage(): { events: EventItem[]; posts: BlogPost[] } | null {
  try {
    const raw = window.localStorage.getItem(PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { events?: EventItem[]; posts?: BlogPost[] };
    return {
      events: Array.isArray(parsed.events) ? parsed.events : HOME_CONTENT.events.items,
      posts: Array.isArray(parsed.posts) ? parsed.posts : BLOG_POSTS,
    };
  } catch {
    return null;
  }
}

export function savePreviewStorage(events: EventItem[], posts: BlogPost[]): void {
  try {
    window.localStorage.setItem(PREVIEW_STORAGE_KEY, JSON.stringify({ events, posts }));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchLiveContent(): Promise<SiteContentState> {
  try {
    const res = await fetch('./api/content.php', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });
    const data = await parseJsonSafe(res);
    if (res.ok && data && data.ok === true) {
      const hasSaved = Boolean(data.hasSavedContent);
      const events =
        hasSaved && Array.isArray(data.events)
          ? (data.events as EventItem[])
          : HOME_CONTENT.events.items;
      const posts =
        hasSaved && Array.isArray(data.posts)
          ? (data.posts as BlogPost[])
          : BLOG_POSTS;
      return {
        events,
        posts,
        backendAvailable: true,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
      };
    }
  } catch {
    // PHP backend unavailable (local Vite preview)
  }

  const localPreview = readPreviewStorage();
  return {
    events: localPreview?.events ?? HOME_CONTENT.events.items,
    posts: localPreview?.posts ?? BLOG_POSTS,
    backendAvailable: false,
    updatedAt: null,
  };
}

export async function fetchAuthStatus(token: string | null): Promise<AuthStatusResponse> {
  try {
    const res = await fetch('./api/auth.php?action=status', {
      method: 'GET',
      headers: buildAuthHeaders(token, { Accept: 'application/json' }),
      cache: 'no-store',
    });
    const data = await parseJsonSafe(res);
    if (res.ok && data && data.ok === true) {
      return {
        backendAvailable: true,
        configured: Boolean(data.configured),
        authenticated: Boolean(data.authenticated),
        storageMode:
          data.storageMode === 'outside_webroot' || data.storageMode === 'protected_storage'
            ? data.storageMode
            : undefined,
      };
    }
  } catch {
    // PHP backend unavailable
  }

  return {
    backendAvailable: false,
    configured: false,
    authenticated: false,
  };
}

export async function setupAdminPassword(
  password: string
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const res = await fetch('./api/auth.php?action=setup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ password }),
  });
  const data = await parseJsonSafe(res);
  if (res.ok && data && data.ok === true && typeof data.token === 'string') {
    return { ok: true, token: data.token };
  }
  return {
    ok: false,
    error: typeof data?.error === 'string' ? data.error : 'Setup failed on server.',
  };
}

export async function loginAdmin(
  password: string
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const res = await fetch('./api/auth.php?action=login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ password }),
  });
  const data = await parseJsonSafe(res);
  if (res.ok && data && data.ok === true && typeof data.token === 'string') {
    return { ok: true, token: data.token };
  }
  return {
    ok: false,
    error: typeof data?.error === 'string' ? data.error : 'Sign in failed.',
  };
}

export async function changeAdminPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true; token: string } | { ok: false; error: string }> {
  const res = await fetch('./api/auth.php?action=change_password', {
    method: 'POST',
    headers: buildAuthHeaders(token, {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }),
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const data = await parseJsonSafe(res);
  if (res.ok && data && data.ok === true && typeof data.token === 'string') {
    return { ok: true, token: data.token };
  }
  return {
    ok: false,
    error: typeof data?.error === 'string' ? data.error : 'Unable to update password.',
  };
}

export async function saveLiveContent(
  token: string,
  events: EventItem[],
  posts: BlogPost[]
): Promise<
  | { ok: true; events: EventItem[]; posts: BlogPost[]; updatedAt: string | null }
  | { ok: false; error: string }
> {
  const res = await fetch('./api/content.php', {
    method: 'POST',
    headers: buildAuthHeaders(token, {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    }),
    body: JSON.stringify({ events, posts }),
  });
  const data = await parseJsonSafe(res);
  if (res.ok && data && data.ok === true) {
    return {
      ok: true,
      events: Array.isArray(data.events) ? (data.events as EventItem[]) : events,
      posts: Array.isArray(data.posts) ? (data.posts as BlogPost[]) : posts,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : null,
    };
  }
  return {
    ok: false,
    error: typeof data?.error === 'string' ? data.error : 'Failed to save changes.',
  };
}

export type UploadPhase = 'uploading' | 'processing' | 'done' | 'error';

export interface UploadProgress {
  percent: number;
  loaded: number;
  total: number;
  phase: UploadPhase;
}

export type UploadResult =
  | { ok: true; url: string; filename: string; kind: 'pdf' | 'image' | 'video' }
  | { ok: false; error: string; status?: number };

const UPLOAD_CHUNK_BYTES = 384 * 1024;
const CHUNK_TIMEOUT_MS = 30000;

function uint8ToBase64(bytes: Uint8Array): string {
  const sliceSize = 0x4000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += sliceSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + sliceSize));
  }
  return btoa(binary);
}

async function postUploadJson(
  token: string,
  payload: Record<string, unknown>
): Promise<{ status: number; data: Record<string, unknown> | null; timedOut?: boolean }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CHUNK_TIMEOUT_MS);

  try {
    const res = await fetch('./api/upload.php', {
      method: 'POST',
      headers: buildAuthHeaders(token, {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const data = await parseJsonSafe(res);
    return { status: res.status, data };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { status: 0, data: null, timedOut: true };
    }
    return { status: 0, data: null };
  } finally {
    window.clearTimeout(timer);
  }
}

function formatChunkHttpError(
  status: number,
  data: Record<string, unknown> | null,
  timedOut?: boolean
): string {
  if (typeof data?.error === 'string' && data.error) {
    return data.error;
  }
  if (timedOut) {
    return 'Request timed out waiting for the server.';
  }
  if (status === 413) {
    return 'Chunk exceeded server request limit (HTTP 413).';
  }
  if (status === 401) {
    return 'Admin session expired (HTTP 401). Please sign in again.';
  }
  if (status === 403) {
    return 'Server rejected the upload request (HTTP 403). Check ModSecurity or folder permissions.';
  }
  return `Server could not save file (HTTP ${status || 'network error'}).`;
}

async function uploadViaChunks(
  mode: 'pdf' | 'media',
  token: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  const totalSize = file.size || 0;
  if (totalSize <= 0) {
    return { ok: false, error: 'Selected file is empty (0 bytes).' };
  }

  const totalChunks = Math.max(1, Math.ceil(totalSize / UPLOAD_CHUNK_BYTES));
  onProgress?.({ percent: 0, loaded: 0, total: totalSize, phase: 'uploading' });

  const initRes = await postUploadJson(token, {
    action: 'init',
    mode,
    filename: file.name,
    size: totalSize,
    totalChunks,
  });

  if (
    initRes.status < 200 ||
    initRes.status >= 300 ||
    !initRes.data ||
    initRes.data.ok !== true ||
    typeof initRes.data.uploadId !== 'string'
  ) {
    onProgress?.({ percent: 0, loaded: 0, total: totalSize, phase: 'error' });
    return {
      ok: false,
      error: formatChunkHttpError(initRes.status, initRes.data, initRes.timedOut),
      status: initRes.status,
    };
  }

  const uploadId = initRes.data.uploadId;

  for (let index = 0; index < totalChunks; index++) {
    const start = index * UPLOAD_CHUNK_BYTES;
    const end = Math.min(totalSize, start + UPLOAD_CHUNK_BYTES);
    const sliceBuffer = await file.slice(start, end).arrayBuffer();
    const dataBase64 = uint8ToBase64(new Uint8Array(sliceBuffer));

    let chunkRes = await postUploadJson(token, {
      action: 'chunk',
      uploadId,
      index,
      dataBase64,
    });

    // Retry transient network/timeout failures up to 2 times per chunk
    for (let attempt = 1; attempt <= 2; attempt++) {
      if (
        chunkRes.status >= 200 &&
        chunkRes.status < 300 &&
        chunkRes.data?.ok === true
      ) {
        break;
      }
      if (chunkRes.status >= 400 && chunkRes.status < 500 && chunkRes.status !== 408 && chunkRes.status !== 429) {
        break;
      }
      chunkRes = await postUploadJson(token, {
        action: 'chunk',
        uploadId,
        index,
        dataBase64,
      });
    }

    if (
      chunkRes.status < 200 ||
      chunkRes.status >= 300 ||
      !chunkRes.data ||
      chunkRes.data.ok !== true
    ) {
      onProgress?.({ percent: 0, loaded: 0, total: totalSize, phase: 'error' });
      return {
        ok: false,
        error: formatChunkHttpError(chunkRes.status, chunkRes.data, chunkRes.timedOut),
        status: chunkRes.status,
      };
    }

    const isLast = index === totalChunks - 1;
    const pct = Math.min(98, Math.max(1, Math.round((end / totalSize) * 98)));
    onProgress?.({
      percent: pct,
      loaded: end,
      total: totalSize,
      phase: isLast ? 'processing' : 'uploading',
    });
  }

  const finishRes = await postUploadJson(token, {
    action: 'finish',
    uploadId,
  });

  if (
    finishRes.status >= 200 &&
    finishRes.status < 300 &&
    finishRes.data &&
    finishRes.data.ok === true &&
    typeof finishRes.data.url === 'string'
  ) {
    onProgress?.({ percent: 100, loaded: totalSize, total: totalSize, phase: 'done' });
    const rawKind = finishRes.data.kind;
    const kind: 'pdf' | 'image' | 'video' =
      rawKind === 'video' ? 'video' : rawKind === 'image' ? 'image' : 'pdf';
    return {
      ok: true,
      url: finishRes.data.url,
      filename: typeof finishRes.data.filename === 'string' ? finishRes.data.filename : file.name,
      kind,
    };
  }

  onProgress?.({ percent: 0, loaded: 0, total: totalSize, phase: 'error' });
  return {
    ok: false,
    error: formatChunkHttpError(finishRes.status, finishRes.data, finishRes.timedOut),
    status: finishRes.status,
  };
}

export async function uploadPdfFile(
  token: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<{ ok: true; url: string; filename: string } | { ok: false; error: string; status?: number }> {
  const res = await uploadViaChunks('pdf', token, file, onProgress);
  if (res.ok) {
    return { ok: true, url: res.url, filename: res.filename };
  }
  return res;
}

export async function uploadMediaFile(
  token: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  return uploadViaChunks('media', token, file, onProgress);
}

