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
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) {
    return /^\/(uploads|assets)\/[a-zA-Z0-9/_\-.%]+$/.test(trimmed)
      ? trimmed
      : undefined;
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
    const res = await fetch('/api/content.php', {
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
    const res = await fetch('/api/auth.php?action=status', {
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
  const res = await fetch('/api/auth.php?action=setup', {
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
  const res = await fetch('/api/auth.php?action=login', {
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
  const res = await fetch('/api/auth.php?action=change_password', {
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
  const res = await fetch('/api/content.php', {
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

export async function uploadPdfFile(
  token: string,
  file: File
): Promise<{ ok: true; url: string; filename: string } | { ok: false; error: string }> {
  const formData = new FormData();
  formData.append('pdf', file);

  const res = await fetch('/api/upload.php', {
    method: 'POST',
    headers: buildAuthHeaders(token, { Accept: 'application/json' }),
    body: formData,
  });
  const data = await parseJsonSafe(res);
  if (res.ok && data && data.ok === true && typeof data.url === 'string') {
    return {
      ok: true,
      url: data.url,
      filename: typeof data.filename === 'string' ? data.filename : 'document.pdf',
    };
  }
  return {
    ok: false,
    error: typeof data?.error === 'string' ? data.error : 'PDF upload failed.',
  };
}
