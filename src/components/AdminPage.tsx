import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  FileUp,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { BLOG_FILTERS, BlogCategoryKey, BlogPost } from '../data/blog';
import {
  AuthStatusResponse,
  UploadPhase,
  UploadProgress,
  changeAdminPassword,
  fetchAuthStatus,
  loginAdmin,
  sanitizeSafeUrl,
  saveLiveContent,
  savePreviewStorage,
  setupAdminPassword,
  uploadPdfFile,
} from '../services/contentStore';
import { EventItem, Lang } from '../types/i18n';
import { MarkdownLatexComposer } from './MarkdownLatexComposer';

interface AdminPageProps {
  lang: Lang;
  events: EventItem[];
  posts: BlogPost[];
  backendAvailable: boolean;
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  onContentChange: (events: EventItem[], posts: BlogPost[]) => void;
  onNavigateHome: (sectionId?: string) => void;
}

type AdminTab = 'events' | 'posts' | 'security';
type PostCategory = Exclude<BlogCategoryKey, 'all'>;

const CATEGORY_DEFAULTS: Record<PostCategory, { en: string; fa: string }> = {
  essays: { en: 'Essay', fa: 'یادداشت علمی' },
  lab: { en: 'Lab Note', fa: 'یادداشت آزمایشگاهی' },
  seminars: { en: 'Seminar', fa: 'گزارش سخنرانی' },
  papers: { en: 'Paper Club', fa: 'باشگاه مقاله' },
};

interface EventDraft {
  id: string;
  dateEn: string;
  dateFa: string;
  titleEn: string;
  titleFa: string;
  bodyEn: string;
  bodyFa: string;
}

interface PostDraft {
  id: string;
  category: PostCategory;
  categoryLabelEn: string;
  categoryLabelFa: string;
  dateEn: string;
  dateFa: string;
  readTimeEn: string;
  readTimeFa: string;
  authorEn: string;
  authorFa: string;
  titleEn: string;
  titleFa: string;
  excerptEn: string;
  excerptFa: string;
  keyEquation: string;
  pdfUrl: string;
  bodyEnText: string;
  bodyFaText: string;
}

function createEmptyEventDraft(): EventDraft {
  return {
    id: `ev-${Date.now().toString(36)}`,
    dateEn: '',
    dateFa: '',
    titleEn: '',
    titleFa: '',
    bodyEn: '',
    bodyFa: '',
  };
}

function eventToDraft(ev: EventItem): EventDraft {
  return {
    id: ev.id,
    dateEn: ev.date.en,
    dateFa: ev.date.fa,
    titleEn: ev.title.en,
    titleFa: ev.title.fa,
    bodyEn: ev.body.en,
    bodyFa: ev.body.fa,
  };
}

function createEmptyPostDraft(): PostDraft {
  return {
    id: '',
    category: 'essays',
    categoryLabelEn: CATEGORY_DEFAULTS.essays.en,
    categoryLabelFa: CATEGORY_DEFAULTS.essays.fa,
    dateEn: '',
    dateFa: '',
    readTimeEn: '5 min read',
    readTimeFa: '۵ دقیقه مطالعه',
    authorEn: 'Zarvan Physics Society',
    authorFa: 'انجمن فیزیک زروان',
    titleEn: '',
    titleFa: '',
    excerptEn: '',
    excerptFa: '',
    keyEquation: '',
    pdfUrl: '',
    bodyEnText: '',
    bodyFaText: '',
  };
}

function postToDraft(post: BlogPost): PostDraft {
  return {
    id: post.id,
    category: post.category,
    categoryLabelEn: post.categoryLabel.en,
    categoryLabelFa: post.categoryLabel.fa,
    dateEn: post.date.en,
    dateFa: post.date.fa,
    readTimeEn: post.readTime.en,
    readTimeFa: post.readTime.fa,
    authorEn: post.author.en,
    authorFa: post.author.fa,
    titleEn: post.title.en,
    titleFa: post.title.fa,
    excerptEn: post.excerpt.en,
    excerptFa: post.excerpt.fa,
    keyEquation: post.keyEquation ?? '',
    pdfUrl: post.pdfUrl ?? '',
    bodyEnText: post.markdown?.en || post.body.en.join('\n\n'),
    bodyFaText: post.markdown?.fa || post.body.fa.join('\n\n'),
  };
}

function slugifyId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `post-${Date.now().toString(36)}`;
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
}

function formatFileBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function AdminPage({
  lang,
  events,
  posts,
  backendAvailable,
  adminToken,
  onTokenChange,
  onContentChange,
  onNavigateHome,
}: AdminPageProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [previewUnlocked, setPreviewUnlocked] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('events');
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Event editing state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventDraft, setEventDraft] = useState<EventDraft>(createEmptyEventDraft);

  // Post editing state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postDraft, setPostDraft] = useState<PostDraft>(createEmptyPostDraft);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [pdfUploadProgress, setPdfUploadProgress] = useState<
    ({ filename: string; error?: string; savedUrl?: string } & UploadProgress) | null
  >(null);

  // Change password state
  const [currentPw, setCurrentPw] = useState('');
  const [nextPw, setNextPw] = useState('');
  const [confirmNextPw, setConfirmNextPw] = useState('');

  useEffect(() => {
    let active = true;
    setCheckingAuth(true);
    fetchAuthStatus(adminToken).then((status) => {
      if (!active) return;
      setAuthStatus(status);
      if (status.backendAvailable && !status.authenticated && adminToken) {
        onTokenChange(null);
      }
      setCheckingAuth(false);
    });
    return () => {
      active = false;
    };
  }, [adminToken, onTokenChange]);

  const isBackendLive = authStatus?.backendAvailable ?? backendAvailable;
  const isAuthenticated = isBackendLive
    ? Boolean(adminToken && authStatus?.authenticated)
    : previewUnlocked;

  const persistUpdate = async (nextEvents: EventItem[], nextPosts: BlogPost[], successLabel: string) => {
    setStatusMessage(null);
    if (!isBackendLive) {
      savePreviewStorage(nextEvents, nextPosts);
      onContentChange(nextEvents, nextPosts);
      setStatusMessage({ type: 'success', text: successLabel });
      return true;
    }

    if (!adminToken) {
      setStatusMessage({
        type: 'error',
        text: lang === 'fa' ? 'نشست شما منقضی شده است. دوباره وارد شوید.' : 'Session expired. Please sign in again.',
      });
      return false;
    }

    setSaving(true);
    const result = await saveLiveContent(adminToken, nextEvents, nextPosts);
    setSaving(false);

    if (result.ok) {
      onContentChange(result.events, result.posts);
      setStatusMessage({ type: 'success', text: successLabel });
      return true;
    }

    setStatusMessage({ type: 'error', text: result.error });
    return false;
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError(
        lang === 'fa'
          ? 'رمز عبور باید حداقل ۸ کاراکتر باشد.'
          : 'Password must be at least 8 characters.'
      );
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError(
        lang === 'fa'
          ? 'رمز عبور و تکرار آن یکسان نیستند.'
          : 'Passwords do not match.'
      );
      return;
    }

    setAuthBusy(true);
    const res = await setupAdminPassword(passwordInput);
    setAuthBusy(false);

    if (res.ok) {
      setPasswordInput('');
      setConfirmPasswordInput('');
      onTokenChange(res.token);
      setAuthStatus((prev) =>
        prev
          ? { ...prev, configured: true, authenticated: true }
          : { backendAvailable: true, configured: true, authenticated: true }
      );
    } else {
      setAuthError(res.error);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    const res = await loginAdmin(passwordInput);
    setAuthBusy(false);

    if (res.ok) {
      setPasswordInput('');
      onTokenChange(res.token);
      setAuthStatus((prev) =>
        prev
          ? { ...prev, configured: true, authenticated: true }
          : { backendAvailable: true, configured: true, authenticated: true }
      );
    } else {
      setAuthError(res.error);
    }
  };

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    const titleEn = eventDraft.titleEn.trim();
    const titleFa = eventDraft.titleFa.trim();
    if (!titleEn && !titleFa) {
      setStatusMessage({
        type: 'error',
        text: lang === 'fa' ? 'حداقل یک عنوان فارسی یا انگلیسی وارد کنید.' : 'Please enter an English or Persian title.',
      });
      return;
    }

    const nextItem: EventItem = {
      id: eventDraft.id || `ev-${Date.now().toString(36)}`,
      date: {
        en: eventDraft.dateEn.trim() || eventDraft.dateFa.trim(),
        fa: eventDraft.dateFa.trim() || eventDraft.dateEn.trim(),
      },
      title: {
        en: titleEn || titleFa,
        fa: titleFa || titleEn,
      },
      body: {
        en: eventDraft.bodyEn.trim() || eventDraft.bodyFa.trim(),
        fa: eventDraft.bodyFa.trim() || eventDraft.bodyEn.trim(),
      },
    };

    const nextEvents = editingEventId
      ? events.map((ev) => (ev.id === editingEventId ? nextItem : ev))
      : [nextItem, ...events];

    const ok = await persistUpdate(
      nextEvents,
      posts,
      lang === 'fa' ? 'رویداد با موفقیت ذخیره شد.' : 'Event saved.'
    );
    if (ok) {
      setEditingEventId(null);
      setEventDraft(createEmptyEventDraft());
    }
  };

  const handleDeleteEvent = async (id: string) => {
    const nextEvents = events.filter((ev) => ev.id !== id);
    await persistUpdate(
      nextEvents,
      posts,
      lang === 'fa' ? 'رویداد حذف شد.' : 'Event removed.'
    );
    if (editingEventId === id) {
      setEditingEventId(null);
      setEventDraft(createEmptyEventDraft());
    }
  };

  const handleMoveEvent = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= events.length) return;
    const nextEvents = [...events];
    const [moved] = nextEvents.splice(index, 1);
    nextEvents.splice(target, 0, moved);
    await persistUpdate(
      nextEvents,
      posts,
      lang === 'fa' ? 'ترتیب رویدادها به‌روز شد.' : 'Event order updated.'
    );
  };

  const handlePdfUpload = async (file: File) => {
    if (!isBackendLive || !adminToken) {
      const msg =
        lang === 'fa'
          ? 'آپلود فایل PDF فقط روی هاست cPanel فعال است. در پیش‌نمایش محلی می‌توانید نشانی PDF را وارد کنید.'
          : 'Direct PDF upload works once hosted on cPanel. In preview mode, paste a PDF URL instead.';
      setPdfUploadProgress({
        filename: file.name,
        percent: 0,
        loaded: 0,
        total: file.size || 1,
        phase: 'error',
        error: msg,
      });
      setStatusMessage({ type: 'error', text: msg });
      return;
    }

    setUploadingPdf(true);
    setPdfUploadProgress({
      filename: file.name,
      percent: 0,
      loaded: 0,
      total: file.size || 1,
      phase: 'uploading',
    });
    setStatusMessage(null);
    const res = await uploadPdfFile(adminToken, file, (progress) => {
      setPdfUploadProgress((prev) => ({
        filename: prev?.filename ?? file.name,
        ...progress,
      }));
    });
    setUploadingPdf(false);

    if (res.ok) {
      setPostDraft((prev) => ({ ...prev, pdfUrl: res.url }));
      setPdfUploadProgress({
        filename: res.filename,
        percent: 100,
        loaded: file.size,
        total: file.size,
        phase: 'done',
        savedUrl: res.url,
      });
      setStatusMessage({
        type: 'success',
        text:
          lang === 'fa'
            ? `فایل ${res.filename} با موفقیت آپلود شد. برای ثبت روی مقاله، دکمه‌ی پایین فرم را بزنید.`
            : `Uploaded ${res.filename} successfully. Click Save/Publish below to attach it to the article.`,
      });
    } else {
      if (res.status === 401) {
        onTokenChange(null);
      }
      setPdfUploadProgress({
        filename: file.name,
        percent: 0,
        loaded: 0,
        total: file.size || 1,
        phase: 'error',
        error: res.error,
      });
      setStatusMessage({ type: 'error', text: res.error });
    }
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    const titleEn = postDraft.titleEn.trim();
    const titleFa = postDraft.titleFa.trim();
    if (!titleEn && !titleFa) {
      setStatusMessage({
        type: 'error',
        text: lang === 'fa' ? 'حداقل یک عنوان فارسی یا انگلیسی وارد کنید.' : 'Please enter an English or Persian title.',
      });
      return;
    }

    const rawPdf = postDraft.pdfUrl.trim();
    let safePdfUrl: string | undefined;
    if (rawPdf) {
      safePdfUrl = sanitizeSafeUrl(rawPdf);
      if (!safePdfUrl) {
        setStatusMessage({
          type: 'error',
          text:
            lang === 'fa'
              ? 'نشانی PDF نامعتبر است. باید با ./uploads/ یا https:// شروع شود.'
              : 'Invalid PDF URL. Use an uploaded ./uploads/ path or an https:// URL.',
        });
        return;
      }
    }

    const existingPost = editingPostId
      ? posts.find((p) => p.id === editingPostId)
      : undefined;

    const finalId = editingPostId ?? slugifyId(postDraft.id || titleEn || titleFa);
    const enMarkdown = postDraft.bodyEnText.trim();
    const faMarkdown = postDraft.bodyFaText.trim();
    const enParagraphs = splitParagraphs(enMarkdown);
    const faParagraphs = splitParagraphs(faMarkdown);

    const nextPost: BlogPost = {
      id: finalId,
      category: postDraft.category,
      categoryLabel: {
        en: postDraft.categoryLabelEn.trim() || CATEGORY_DEFAULTS[postDraft.category].en,
        fa: postDraft.categoryLabelFa.trim() || CATEGORY_DEFAULTS[postDraft.category].fa,
      },
      date: {
        en: postDraft.dateEn.trim() || postDraft.dateFa.trim(),
        fa: postDraft.dateFa.trim() || postDraft.dateEn.trim(),
      },
      readTime: {
        en: postDraft.readTimeEn.trim() || '5 min read',
        fa: postDraft.readTimeFa.trim() || '۵ دقیقه مطالعه',
      },
      author: {
        en: postDraft.authorEn.trim() || 'Zarvan Physics Society',
        fa: postDraft.authorFa.trim() || 'انجمن فیزیک زروان',
      },
      title: {
        en: titleEn || titleFa,
        fa: titleFa || titleEn,
      },
      excerpt: {
        en: postDraft.excerptEn.trim() || postDraft.excerptFa.trim(),
        fa: postDraft.excerptFa.trim() || postDraft.excerptEn.trim(),
      },
      ...(postDraft.keyEquation.trim() ? { keyEquation: postDraft.keyEquation.trim() } : {}),
      ...(safePdfUrl ? { pdfUrl: safePdfUrl } : {}),
      ...(existingPost?.table ? { table: existingPost.table } : {}),
      ...(enMarkdown || faMarkdown
        ? {
            markdown: {
              en: enMarkdown || faMarkdown,
              fa: faMarkdown || enMarkdown,
            },
          }
        : {}),
      body: {
        en: enParagraphs.length > 0 ? enParagraphs : faParagraphs,
        fa: faParagraphs.length > 0 ? faParagraphs : enParagraphs,
      },
    };

    const nextPosts = editingPostId
      ? posts.map((p) => (p.id === editingPostId ? nextPost : p))
      : [nextPost, ...posts];

    const ok = await persistUpdate(
      events,
      nextPosts,
      lang === 'fa' ? 'مقاله با موفقیت ذخیره شد.' : 'Blog post saved.'
    );
    if (ok) {
      setEditingPostId(null);
      setPostDraft(createEmptyPostDraft());
      setPdfUploadProgress(null);
    }
  };

  const handleDeletePost = async (id: string) => {
    const nextPosts = posts.filter((p) => p.id !== id);
    await persistUpdate(
      events,
      nextPosts,
      lang === 'fa' ? 'مقاله حذف شد.' : 'Blog post deleted.'
    );
    if (editingPostId === id) {
      setEditingPostId(null);
      setPostDraft(createEmptyPostDraft());
    }
  };

  const handleMovePost = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= posts.length) return;
    const nextPosts = [...posts];
    const [moved] = nextPosts.splice(index, 1);
    nextPosts.splice(target, 0, moved);
    await persistUpdate(
      events,
      nextPosts,
      lang === 'fa' ? 'ترتیب مقالات به‌روز شد.' : 'Post order updated.'
    );
  };

  const handleChangePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    if (!adminToken) return;
    if (nextPw.length < 8) {
      setStatusMessage({
        type: 'error',
        text:
          lang === 'fa'
            ? 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد.'
            : 'New password must be at least 8 characters.',
      });
      return;
    }
    if (nextPw !== confirmNextPw) {
      setStatusMessage({
        type: 'error',
        text:
          lang === 'fa'
            ? 'رمز عبور جدید و تکرار آن یکسان نیستند.'
            : 'New passwords do not match.',
      });
      return;
    }

    setSaving(true);
    const res = await changeAdminPassword(adminToken, currentPw, nextPw);
    setSaving(false);

    if (res.ok) {
      onTokenChange(res.token);
      setCurrentPw('');
      setNextPw('');
      setConfirmNextPw('');
      setStatusMessage({
        type: 'success',
        text:
          lang === 'fa'
            ? 'رمز عبور مدیریت با موفقیت تغییر کرد.'
            : 'Admin password updated.',
      });
    } else {
      setStatusMessage({ type: 'error', text: res.error });
    }
  };

  return (
    <section className="page-section admin-section">
      <button
        type="button"
        className="faculty-back"
        onClick={() => onNavigateHome('top')}
      >
        {lang === 'fa' ? (
          <ArrowRight size={16} aria-hidden="true" />
        ) : (
          <ArrowLeft size={16} aria-hidden="true" />
        )}
        <span>
          {lang === 'fa' ? 'بازگشت به صفحه‌ی اصلی انجمن زروان' : 'Back to Zarvan Physics Society'}
        </span>
      </button>

      <div className="admin-header">
        <div>
          <h1>{lang === 'fa' ? 'پنل مدیریت انجمن' : 'Society Admin Panel'}</h1>
          <p className="lead" style={{ marginBottom: 0 }}>
            {lang === 'fa'
              ? 'مدیریت رویدادهای پیش رو، نوشته‌های وبلاگ، فرمول‌های ریاضی و فایل‌های PDF.'
              : 'Manage upcoming events, bilingual blog articles, LaTeX equations, and PDF uploads.'}
          </p>
        </div>

        {isAuthenticated && (
          <button
            type="button"
            className="btn alt admin-signout-btn"
            onClick={() => {
              if (isBackendLive) {
                onTokenChange(null);
              } else {
                setPreviewUnlocked(false);
              }
              setStatusMessage(null);
            }}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{lang === 'fa' ? 'خروج' : 'Sign out'}</span>
          </button>
        )}
      </div>

      {checkingAuth ? (
        <div className="card admin-auth-card">
          <p style={{ margin: 0 }}>
            {lang === 'fa' ? 'در حال بررسی وضعیت سرور...' : 'Checking server status...'}
          </p>
        </div>
      ) : !isAuthenticated ? (
        <div className="card admin-auth-card">
          {!isBackendLive ? (
            <div className="admin-auth-inner">
              <div className="admin-auth-head">
                <div className="contact-icon-box" aria-hidden="true">
                  <Lock size={18} />
                </div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {lang === 'fa' ? 'حالت پیش‌نمایش محلی' : 'Local Preview Mode'}
                </h2>
              </div>
              <p>
                {lang === 'fa'
                  ? 'سرور PHP در محیط پیش‌نمایش فعال نیست؛ اما می‌توانید ویرایش رویدادها و مقالات را به‌صورت آزمایشی در مرورگر ببینید. روی هاست cPanel، این صفحه با رمز عبور واقعی و ذخیره‌سازی روی سرور کار می‌کند.'
                  : 'The PHP backend is not running in local Vite preview, so changes here are stored in browser preview storage. Once deployed to cPanel, this page uses your server password and saves live files on the host.'}
              </p>
              <div className="btns" style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setPreviewUnlocked(true)}
                >
                  <KeyRound size={16} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'باز کردن ویرایشگر آزمایشی' : 'Open Preview Editor'}</span>
                </button>
              </div>
            </div>
          ) : !authStatus?.configured ? (
            <form className="admin-auth-inner" onSubmit={handleSetupSubmit}>
              <div className="admin-auth-head">
                <div className="contact-icon-box" aria-hidden="true">
                  <KeyRound size={18} />
                </div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {lang === 'fa' ? 'تنظیم اولیه رمز عبور مدیریت' : 'First-Time Admin Setup'}
                </h2>
              </div>
              <p>
                {lang === 'fa'
                  ? 'هنوز رمز عبوری روی سرور تنظیم نشده است. یک رمز عبور قوی (حداقل ۸ کاراکتر) انتخاب کنید تا روی سرور cPanel قفل و ذخیره شود.'
                  : 'No admin password has been set on the server yet. Choose a strong password (at least 8 characters) to lock and initialize the admin panel.'}
              </p>

              <label className="admin-field">
                <span>{lang === 'fa' ? 'رمز عبور جدید' : 'Admin password'}</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete="new-password"
                />
              </label>

              <label className="admin-field">
                <span>{lang === 'fa' ? 'تکرار رمز عبور' : 'Confirm password'}</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  autoComplete="new-password"
                />
              </label>

              {authError && <p className="admin-alert error">{authError}</p>}

              <div className="btns" style={{ marginTop: 8 }}>
                <button type="submit" className="btn" disabled={authBusy}>
                  {authBusy
                    ? lang === 'fa'
                      ? 'در حال ثبت...'
                      : 'Saving...'
                    : lang === 'fa'
                      ? 'ثبت رمز عبور و ورود'
                      : 'Set Password & Enter'}
                </button>
              </div>
            </form>
          ) : (
            <form className="admin-auth-inner" onSubmit={handleLoginSubmit}>
              <div className="admin-auth-head">
                <div className="contact-icon-box" aria-hidden="true">
                  <Lock size={18} />
                </div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {lang === 'fa' ? 'ورود به پنل مدیریت' : 'Admin Sign In'}
                </h2>
              </div>
              <p>
                {lang === 'fa'
                  ? 'برای افزودن یا ویرایش رویدادها و مطالب وبلاگ، رمز عبور مدیریت را وارد کنید.'
                  : 'Enter your society admin password to publish or edit events and blog posts.'}
              </p>

              <label className="admin-field">
                <span>{lang === 'fa' ? 'رمز عبور' : 'Password'}</span>
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  autoComplete="current-password"
                />
              </label>

              {authError && <p className="admin-alert error">{authError}</p>}

              <div className="btns" style={{ marginTop: 8 }}>
                <button type="submit" className="btn" disabled={authBusy}>
                  {authBusy
                    ? lang === 'fa'
                      ? 'در حال ورود...'
                      : 'Signing in...'
                    : lang === 'fa'
                      ? 'ورود'
                      : 'Sign In'}
                </button>
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="admin-workspace">
          {!isBackendLive && (
            <div className="admin-alert notice">
              {lang === 'fa'
                ? 'حالت پیش‌نمایش محلی فعال است (تغییرات فقط در همین مرورگر ذخیره می‌شوند تا روی هاست cPanel قرار بگیرند).'
                : 'Preview mode active: changes are saved to this browser only until deployed to your cPanel PHP host.'}
            </div>
          )}

          <div className="admin-toolbar">
            <div className="faculty-filters" role="tablist" aria-label="Admin sections">
              <button
                type="button"
                role="tab"
                className="faculty-filter-btn"
                aria-pressed={activeTab === 'events'}
                onClick={() => {
                  setActiveTab('events');
                  setStatusMessage(null);
                }}
              >
                {lang === 'fa'
                  ? `رویدادهای پیش رو (${events.length.toLocaleString('fa-IR')})`
                  : `Upcoming Events (${events.length})`}
              </button>
              <button
                type="button"
                role="tab"
                className="faculty-filter-btn"
                aria-pressed={activeTab === 'posts'}
                onClick={() => {
                  setActiveTab('posts');
                  setStatusMessage(null);
                }}
              >
                {lang === 'fa'
                  ? `نوشته‌های وبلاگ (${posts.length.toLocaleString('fa-IR')})`
                  : `Blog Posts (${posts.length})`}
              </button>
              {isBackendLive && (
                <button
                  type="button"
                  role="tab"
                  className="faculty-filter-btn"
                  aria-pressed={activeTab === 'security'}
                  onClick={() => {
                    setActiveTab('security');
                    setStatusMessage(null);
                  }}
                >
                  {lang === 'fa' ? 'تغییر رمز عبور' : 'Password'}
                </button>
              )}
            </div>
          </div>

          {statusMessage && (
            <div className={`admin-alert ${statusMessage.type}`}>
              {statusMessage.type === 'success' && <Check size={16} aria-hidden="true" />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="admin-grid">
              <div className="card admin-panel-card">
                <div className="admin-card-head">
                  <h3>{lang === 'fa' ? 'فهرست رویدادها' : 'Published Events'}</h3>
                  <button
                    type="button"
                    className="faculty-copy-btn"
                    onClick={() => {
                      setEditingEventId(null);
                      setEventDraft(createEmptyEventDraft());
                    }}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>{lang === 'fa' ? 'رویداد جدید' : 'New Event'}</span>
                  </button>
                </div>

                {events.length === 0 ? (
                  <p className="admin-empty">
                    {lang === 'fa'
                      ? 'هنوز رویدادی ثبت نشده است. از فرم روبه‌رو اولین رویداد را اضافه کنید.'
                      : 'No upcoming events yet. Use the form to add your first event.'}
                  </p>
                ) : (
                  <div className="admin-list">
                    {events.map((ev, index) => (
                      <div
                        key={ev.id}
                        className={`admin-list-row${editingEventId === ev.id ? ' active' : ''}`}
                      >
                        <div className="admin-list-meta">
                          <span className="admin-list-date tabular-nums">{ev.date[lang]}</span>
                          <strong>{ev.title[lang]}</strong>
                          <p>{ev.body[lang]}</p>
                        </div>
                        <div className="admin-list-actions">
                          <button
                            type="button"
                            className="faculty-copy-btn"
                            aria-label="Move up"
                            disabled={index === 0 || saving}
                            onClick={() => handleMoveEvent(index, -1)}
                          >
                            <ArrowUp size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="faculty-copy-btn"
                            aria-label="Move down"
                            disabled={index === events.length - 1 || saving}
                            onClick={() => handleMoveEvent(index, 1)}
                          >
                            <ArrowDown size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="faculty-copy-btn"
                            onClick={() => {
                              setEditingEventId(ev.id);
                              setEventDraft(eventToDraft(ev));
                            }}
                          >
                            <Pencil size={13} aria-hidden="true" />
                            <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            className="faculty-copy-btn admin-danger-btn"
                            disabled={saving}
                            onClick={() => handleDeleteEvent(ev.id)}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            <span>{lang === 'fa' ? 'حذف' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form className="card admin-panel-card" onSubmit={handleSaveEvent}>
                <div className="admin-card-head">
                  <h3>
                    {editingEventId
                      ? lang === 'fa'
                        ? 'ویرایش رویداد'
                        : 'Edit Event'
                      : lang === 'fa'
                        ? 'افزودن رویداد جدید'
                        : 'Add Upcoming Event'}
                  </h3>
                  {editingEventId && (
                    <button
                      type="button"
                      className="faculty-copy-btn"
                      onClick={() => {
                        setEditingEventId(null);
                        setEventDraft(createEmptyEventDraft());
                      }}
                    >
                      {lang === 'fa' ? 'انصراف' : 'Cancel'}
                    </button>
                  )}
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'تاریخ (فارسی)' : 'Date (Persian)'}</span>
                    <input
                      type="text"
                      placeholder="۲۲ آذر ۱۴۰۵"
                      value={eventDraft.dateFa}
                      onChange={(e) => setEventDraft((p) => ({ ...p, dateFa: e.target.value }))}
                    />
                  </label>
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'تاریخ (انگلیسی)' : 'Date (English)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Dec 13, 2026"
                      value={eventDraft.dateEn}
                      onChange={(e) => setEventDraft((p) => ({ ...p, dateEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'عنوان رویداد (فارسی)' : 'Title (Persian)'}</span>
                    <input
                      type="text"
                      value={eventDraft.titleFa}
                      onChange={(e) => setEventDraft((p) => ({ ...p, titleFa: e.target.value }))}
                    />
                  </label>
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'عنوان رویداد (انگلیسی)' : 'Title (English)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={eventDraft.titleEn}
                      onChange={(e) => setEventDraft((p) => ({ ...p, titleEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field admin-span-2">
                    <span>{lang === 'fa' ? 'توضیحات، ساعت و مکان (فارسی)' : 'Description, time & room (Persian)'}</span>
                    <textarea
                      rows={3}
                      value={eventDraft.bodyFa}
                      onChange={(e) => setEventDraft((p) => ({ ...p, bodyFa: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field admin-span-2">
                    <span>{lang === 'fa' ? 'توضیحات، ساعت و مکان (انگلیسی)' : 'Description, time & room (English)'}</span>
                    <textarea
                      rows={3}
                      dir="ltr"
                      value={eventDraft.bodyEn}
                      onChange={(e) => setEventDraft((p) => ({ ...p, bodyEn: e.target.value }))}
                    />
                  </label>
                </div>

                <div className="btns" style={{ marginTop: 18 }}>
                  <button type="submit" className="btn" disabled={saving}>
                    {saving
                      ? lang === 'fa'
                        ? 'در حال ذخیره...'
                        : 'Saving...'
                      : editingEventId
                        ? lang === 'fa'
                          ? 'به‌روزرسانی رویداد'
                          : 'Update Event'
                        : lang === 'fa'
                          ? 'انتشار رویداد'
                          : 'Publish Event'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'posts' && (
            <div className="admin-posts-stack">
              <div className="card admin-panel-card">
                <div className="admin-card-head">
                  <h3>{lang === 'fa' ? 'فهرست مقاله‌ها' : 'Published Articles'}</h3>
                  <button
                    type="button"
                    className="faculty-copy-btn"
                    onClick={() => {
                      setEditingPostId(null);
                      setPostDraft(createEmptyPostDraft());
                      setPdfUploadProgress(null);
                    }}
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>{lang === 'fa' ? 'نوشته‌ی جدید' : 'New Post'}</span>
                  </button>
                </div>

                {posts.length === 0 ? (
                  <p className="admin-empty">
                    {lang === 'fa'
                      ? 'هیچ نوشته‌ای در وبلاگ نیست. اولین مقاله را اضافه کنید.'
                      : 'No blog posts yet. Add your first article using the interactive editor below.'}
                  </p>
                ) : (
                  <div className="admin-list admin-list-horizontal">
                    {posts.map((post, index) => (
                      <div
                        key={post.id}
                        className={`admin-list-row${editingPostId === post.id ? ' active' : ''}`}
                      >
                        <div className="admin-list-meta">
                          <span className="admin-list-date">
                            {post.categoryLabel[lang]} · {post.date[lang]}
                          </span>
                          <strong>{post.title[lang]}</strong>
                          <p>{post.excerpt[lang]}</p>
                        </div>
                        <div className="admin-list-actions">
                          <button
                            type="button"
                            className="faculty-copy-btn"
                            aria-label="Move up"
                            disabled={index === 0 || saving}
                            onClick={() => handleMovePost(index, -1)}
                          >
                            <ArrowUp size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="faculty-copy-btn"
                            aria-label="Move down"
                            disabled={index === posts.length - 1 || saving}
                            onClick={() => handleMovePost(index, 1)}
                          >
                            <ArrowDown size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="faculty-copy-btn"
                            onClick={() => {
                              setEditingPostId(post.id);
                              setPostDraft(postToDraft(post));
                              setPdfUploadProgress(null);
                            }}
                          >
                            <Pencil size={13} aria-hidden="true" />
                            <span>{lang === 'fa' ? 'ویرایش' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            className="faculty-copy-btn admin-danger-btn"
                            disabled={saving}
                            onClick={() => handleDeletePost(post.id)}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            <span>{lang === 'fa' ? 'حذف' : 'Delete'}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <form className="card admin-panel-card" onSubmit={handleSavePost}>
                <div className="admin-card-head">
                  <h3>
                    {editingPostId
                      ? lang === 'fa'
                        ? 'ویرایشگر تعاملی مقاله'
                        : 'Interactive Post Editor'
                      : lang === 'fa'
                        ? 'نوشتن مقاله‌ی جدید'
                        : 'Write New Blog Post'}
                  </h3>
                  <div className="admin-head-actions">
                    {editingPostId && (
                      <button
                        type="button"
                        className="faculty-copy-btn"
                        onClick={() => {
                          setEditingPostId(null);
                          setPostDraft(createEmptyPostDraft());
                          setPdfUploadProgress(null);
                        }}
                      >
                        {lang === 'fa' ? 'انصراف' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="admin-form-grid">
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'دسته‌بندی' : 'Category'}</span>
                    <select
                      value={postDraft.category}
                      onChange={(e) => {
                        const cat = e.target.value as PostCategory;
                        setPostDraft((p) => ({
                          ...p,
                          category: cat,
                          categoryLabelEn: CATEGORY_DEFAULTS[cat].en,
                          categoryLabelFa: CATEGORY_DEFAULTS[cat].fa,
                        }));
                      }}
                    >
                      {BLOG_FILTERS.filter((f) => f.key !== 'all').map((f) => (
                        <option key={f.key} value={f.key}>
                          {f.label[lang]}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'شناسه یکتا (اختیاری)' : 'Slug / ID (optional)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      disabled={Boolean(editingPostId)}
                      placeholder="quantum-tunneling-notes"
                      value={postDraft.id}
                      onChange={(e) => setPostDraft((p) => ({ ...p, id: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'عنوان (فارسی)' : 'Title (Persian)'}</span>
                    <input
                      type="text"
                      value={postDraft.titleFa}
                      onChange={(e) => setPostDraft((p) => ({ ...p, titleFa: e.target.value }))}
                    />
                  </label>
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'عنوان (انگلیسی)' : 'Title (English)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={postDraft.titleEn}
                      onChange={(e) => setPostDraft((p) => ({ ...p, titleEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'تاریخ (فارسی)' : 'Date (Persian)'}</span>
                    <input
                      type="text"
                      placeholder="۲۰ آذر ۱۴۰۵"
                      value={postDraft.dateFa}
                      onChange={(e) => setPostDraft((p) => ({ ...p, dateFa: e.target.value }))}
                    />
                  </label>
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'تاریخ (انگلیسی)' : 'Date (English)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="Dec 11, 2026"
                      value={postDraft.dateEn}
                      onChange={(e) => setPostDraft((p) => ({ ...p, dateEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'نویسنده (فارسی)' : 'Author (Persian)'}</span>
                    <input
                      type="text"
                      value={postDraft.authorFa}
                      onChange={(e) => setPostDraft((p) => ({ ...p, authorFa: e.target.value }))}
                    />
                  </label>
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'نویسنده (انگلیسی)' : 'Author (English)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={postDraft.authorEn}
                      onChange={(e) => setPostDraft((p) => ({ ...p, authorEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'زمان مطالعه (فارسی)' : 'Read time (Persian)'}</span>
                    <input
                      type="text"
                      value={postDraft.readTimeFa}
                      onChange={(e) => setPostDraft((p) => ({ ...p, readTimeFa: e.target.value }))}
                    />
                  </label>
                  <label className="admin-field">
                    <span>{lang === 'fa' ? 'زمان مطالعه (انگلیسی)' : 'Read time (English)'}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={postDraft.readTimeEn}
                      onChange={(e) => setPostDraft((p) => ({ ...p, readTimeEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field admin-span-2">
                    <span>{lang === 'fa' ? 'خلاصه (فارسی)' : 'Excerpt (Persian)'}</span>
                    <textarea
                      rows={2}
                      value={postDraft.excerptFa}
                      onChange={(e) => setPostDraft((p) => ({ ...p, excerptFa: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field admin-span-2">
                    <span>{lang === 'fa' ? 'خلاصه (انگلیسی)' : 'Excerpt (English)'}</span>
                    <textarea
                      rows={2}
                      dir="ltr"
                      value={postDraft.excerptEn}
                      onChange={(e) => setPostDraft((p) => ({ ...p, excerptEn: e.target.value }))}
                    />
                  </label>

                  <label className="admin-field admin-span-2">
                    <span>
                      {lang === 'fa'
                        ? 'رابطه‌ی کلیدی LaTeX (اختیاری)'
                        : 'Key Equation in LaTeX (optional)'}
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="i\hbar \frac{\partial \psi}{\partial t} = \hat{H}\psi"
                      value={postDraft.keyEquation}
                      onChange={(e) => setPostDraft((p) => ({ ...p, keyEquation: e.target.value }))}
                    />
                  </label>

                  <div className="admin-field admin-span-2">
                    <span>{lang === 'fa' ? 'فایل PDF (آپلود یا نشانی)' : 'PDF Attachment (Upload or URL)'}</span>
                    <div className="admin-upload-row">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="./uploads/my-article.pdf or https://..."
                        value={postDraft.pdfUrl}
                        onChange={(e) => setPostDraft((p) => ({ ...p, pdfUrl: e.target.value }))}
                      />
                      <label className="faculty-copy-btn admin-upload-btn">
                        <FileUp size={14} aria-hidden="true" />
                        <span>
                          {uploadingPdf
                            ? pdfUploadProgress?.phase === 'processing'
                              ? lang === 'fa'
                                ? 'در حال ذخیره در سرور...'
                                : 'Saving on server...'
                              : lang === 'fa'
                                ? `در حال آپلود (${pdfUploadProgress?.percent ?? 0}%)`
                                : `Uploading (${pdfUploadProgress?.percent ?? 0}%)`
                            : lang === 'fa'
                              ? 'آپلود PDF'
                              : 'Upload PDF'}
                        </span>
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          style={{ display: 'none' }}
                          disabled={uploadingPdf}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) {
                              handlePdfUpload(f);
                            }
                            e.currentTarget.value = '';
                          }}
                        />
                      </label>
                    </div>

                    {pdfUploadProgress && (
                      <div className="admin-upload-progress" style={{ marginTop: 8 }}>
                        <div className="admin-upload-progress-meta">
                          <span className="admin-upload-filename">{pdfUploadProgress.filename}</span>
                          <span className="tabular-nums">
                            {pdfUploadProgress.phase === 'processing'
                              ? lang === 'fa'
                                ? 'در حال بررسی و ذخیره روی سرور...'
                                : 'Verifying & saving on server...'
                              : pdfUploadProgress.phase === 'error'
                                ? lang === 'fa'
                                  ? 'خطا در آپلود'
                                  : 'Upload failed'
                                : `${pdfUploadProgress.percent}% · ${formatFileBytes(pdfUploadProgress.loaded)} / ${formatFileBytes(pdfUploadProgress.total)}`}
                          </span>
                        </div>
                        <div
                          className="admin-progress-track"
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={pdfUploadProgress.percent}
                        >
                          <div
                            className={`admin-progress-fill${
                              pdfUploadProgress.phase === 'done'
                                ? ' done'
                                : pdfUploadProgress.phase === 'error'
                                  ? ' error'
                                  : ''
                            }`}
                            style={{
                              width: `${
                                pdfUploadProgress.phase === 'error' ? 100 : pdfUploadProgress.percent
                              }%`,
                            }}
                          />
                        </div>
                        {pdfUploadProgress.phase === 'error' && pdfUploadProgress.error && (
                          <p className="admin-alert error" style={{ padding: '8px 10px', fontSize: 13 }}>
                            {pdfUploadProgress.error}
                          </p>
                        )}
                        {pdfUploadProgress.phase === 'done' && pdfUploadProgress.savedUrl && (
                          <p className="admin-alert success" style={{ padding: '8px 10px', fontSize: 13 }}>
                            <Check size={14} aria-hidden="true" />
                            <span>
                              {lang === 'fa'
                                ? 'فایل روی سرور ذخیره شد. برای اتصال به مقاله، دکمه‌ی ثبت پایین فرم را بزنید.'
                                : 'Saved on server. Click Update/Publish below to attach it to the article.'}
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="admin-field admin-span-2">
                    <span>
                      {lang === 'fa'
                        ? 'ویرایشگر تعاملی Markdown و LaTeX (پیش‌نمایش زنده در سمت مقابل)'
                        : 'Interactive Markdown & LaTeX Composer (Live Split Preview)'}
                    </span>
                    <MarkdownLatexComposer
                      uiLang={lang}
                      valueFa={postDraft.bodyFaText}
                      valueEn={postDraft.bodyEnText}
                      onChangeFa={(val) => setPostDraft((p) => ({ ...p, bodyFaText: val }))}
                      onChangeEn={(val) => setPostDraft((p) => ({ ...p, bodyEnText: val }))}
                      previewMeta={{
                        categoryLabelFa: postDraft.categoryLabelFa,
                        categoryLabelEn: postDraft.categoryLabelEn,
                        dateFa: postDraft.dateFa,
                        dateEn: postDraft.dateEn,
                        authorFa: postDraft.authorFa,
                        authorEn: postDraft.authorEn,
                        titleFa: postDraft.titleFa,
                        titleEn: postDraft.titleEn,
                        excerptFa: postDraft.excerptFa,
                        excerptEn: postDraft.excerptEn,
                        keyEquation: postDraft.keyEquation,
                      }}
                      isBackendLive={isBackendLive}
                      adminToken={adminToken}
                    />
                  </div>
                </div>

                {statusMessage && (
                  <div className={`admin-alert ${statusMessage.type}`} style={{ marginTop: 14 }}>
                    {statusMessage.type === 'success' && <Check size={16} aria-hidden="true" />}
                    <span>{statusMessage.text}</span>
                  </div>
                )}

                <div className="btns" style={{ marginTop: 18 }}>
                  <button type="submit" className="btn" disabled={saving || uploadingPdf}>
                    {saving
                      ? lang === 'fa'
                        ? 'در حال ذخیره...'
                        : 'Saving...'
                      : editingPostId
                        ? lang === 'fa'
                          ? 'به‌روزرسانی مقاله'
                          : 'Update Article'
                        : lang === 'fa'
                          ? 'انتشار مقاله'
                          : 'Publish Article'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'security' && isBackendLive && (
            <form className="card admin-panel-card admin-security-card" onSubmit={handleChangePasswordSubmit}>
              <h3>{lang === 'fa' ? 'تغییر رمز عبور پنل مدیریت' : 'Change Admin Password'}</h3>
              <div className="admin-form-grid">
                <label className="admin-field admin-span-2">
                  <span>{lang === 'fa' ? 'رمز عبور فعلی' : 'Current password'}</span>
                  <input
                    type="password"
                    required
                    value={currentPw}
                    onChange={(e) => setCurrentPw(e.target.value)}
                    autoComplete="current-password"
                  />
                </label>
                <label className="admin-field">
                  <span>{lang === 'fa' ? 'رمز عبور جدید' : 'New password'}</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={nextPw}
                    onChange={(e) => setNextPw(e.target.value)}
                    autoComplete="new-password"
                  />
                </label>
                <label className="admin-field">
                  <span>{lang === 'fa' ? 'تکرار رمز عبور جدید' : 'Confirm new password'}</span>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmNextPw}
                    onChange={(e) => setConfirmNextPw(e.target.value)}
                    autoComplete="new-password"
                  />
                </label>
              </div>
              <div className="btns" style={{ marginTop: 18 }}>
                <button type="submit" className="btn" disabled={saving}>
                  {saving
                    ? lang === 'fa'
                      ? 'در حال ذخیره...'
                      : 'Updating...'
                    : lang === 'fa'
                      ? 'ذخیره رمز عبور جدید'
                      : 'Update Password'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
