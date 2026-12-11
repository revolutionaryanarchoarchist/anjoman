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

function uploadViaXhr(
  fieldName: 'pdf' | 'media',
  token: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<UploadResult> {
  return new Promise((resolve) => {
    const formData = new FormData();
    formData.append(fieldName, file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', './api/upload.php', true);
    xhr.timeout = 120000;
    xhr.setRequestHeader('Accept', 'application/json');
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      xhr.setRequestHeader('X-Admin-Token', token);
    }

    xhr.upload.onprogress = (evt) => {
      if (!onProgress) return;
      const total = evt.lengthComputable && evt.total > 0 ? evt.total : file.size || 1;
      const rawPercent = Math.min(100, Math.max(0, Math.round((evt.loaded / total) * 100)));
      const finishedTransfer = rawPercent >= 100 || evt.loaded >= total;
      onProgress({
        percent: finishedTransfer ? 99 : rawPercent,
        loaded: evt.loaded,
        total,
        phase: finishedTransfer ? 'processing' : 'uploading',
      });
    };

    xhr.onload = () => {
      let data: Record<string, unknown> | null = null;
      try {
        const parsed: unknown = JSON.parse(xhr.responseText);
        if (parsed && typeof parsed === 'object') {
          data = parsed as Record<string, unknown>;
        }
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && data && data.ok === true && typeof data.url === 'string') {
        onProgress?.({ percent: 100, loaded: file.size, total: file.size, phase: 'done' });
        const rawKind = data.kind;
        const kind: 'pdf' | 'image' | 'video' =
          rawKind === 'video' ? 'video' : rawKind === 'image' ? 'image' : 'pdf';
        resolve({
          ok: true,
          url: data.url,
          filename: typeof data.filename === 'string' ? data.filename : file.name,
          kind,
        });
        return;
      }

      onProgress?.({ percent: 0, loaded: 0, total: file.size || 1, phase: 'error' });

      let errorMsg = typeof data?.error === 'string' ? data.error : '';
      if (!errorMsg) {
        if (xhr.status === 413) {
          errorMsg = 'File exceeds server upload size limit (HTTP 413). Try a smaller file or raise upload_max_filesize / post_max_size in cPanel.';
        } else if (xhr.status === 401) {
          errorMsg = 'Admin session expired (HTTP 401). Please sign in again.';
        } else if (xhr.status === 403) {
          errorMsg = 'Server rejected the upload request (HTTP 403). Check ModSecurity or folder permissions.';
        } else {
          errorMsg = `Server could not save file (HTTP ${xhr.status || 'network error'}).`;
        }
      }

      resolve({
        ok: false,
        error: errorMsg,
        status: xhr.status,
      });
    };

    xhr.onerror = () => {
      onProgress?.({ percent: 0, loaded: 0, total: file.size || 1, phase: 'error' });
      resolve({ ok: false, error: 'Network error during file upload.' });
    };

    xhr.ontimeout = () => {
      onProgress?.({ percent: 0, loaded: 0, total: file.size || 1, phase: 'error' });
      resolve({ ok: false, error: 'Upload timed out waiting for the server to finish saving.' });
    };

    xhr.onabort = () => {
      onProgress?.({ percent: 0, loaded: 0, total: file.size || 1, phase: 'error' });
      resolve({ ok: false, error: 'Upload cancelled.' });
    };

    onProgress?.({ percent: 0, loaded: 0, total: file.size || 1, phase: 'uploading' });
    xhr.send(formData);
  });
}

export async function uploadPdfFile(
  token: string,
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<{ ok: true; url: string; filename: string } | { ok: false; error: string; status?: number }> {
  const res = await uploadViaXhr('pdf', token, file, onProgress);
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
  return uploadViaXhr('media', token, file, onProgress);
}

