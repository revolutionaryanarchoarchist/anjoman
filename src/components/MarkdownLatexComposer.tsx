import { ClipboardEvent, DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  FileCode2,
  Film,
  Sparkles,
} from 'lucide-react';
import {
  UploadProgress,
  uploadMediaFile,
} from '../services/contentStore';
import { Lang } from '../types/i18n';
import {
  MediaPreviewMap,
  compileLatexMarkdown,
} from '../utils/latexMarkdown';
import { MathContent } from './MathContent';
import { LatexFormula, RichMathText } from './MathText';

interface MarkdownLatexComposerProps {
  uiLang: Lang;
  valueFa: string;
  valueEn: string;
  onChangeFa: (val: string) => void;
  onChangeEn: (val: string) => void;
  previewMeta: {
    categoryLabelFa: string;
    categoryLabelEn: string;
    dateFa: string;
    dateEn: string;
    authorFa: string;
    authorEn: string;
    titleFa: string;
    titleEn: string;
    excerptFa: string;
    excerptEn: string;
    keyEquation: string;
  };
  isBackendLive: boolean;
  adminToken: string | null;
}

interface AttachedPreviewMedia {
  key: string;
  url: string;
  mimeType: string;
  filename: string;
}

const STARTER_TEMPLATE_FA = `## ۱. بیان مسئله و فرم انتگرالی

برای هر عدد صحیح مثبت $n \\ge 1$، تابع گاما به صورت زیر تعریف می‌شود:

\\begin{equation}
n! = \\Gamma(n+1) = \\int_0^\\infty t^n e^{-t}\\dd{t}.
\\label{eq:gamma-fa}
\\end{equation}

با تغییر متغیر $t = nu$ قله‌ی انتگرال‌ده در $u = 1$ متمرکز می‌شود:

\\begin{align}
n! &= n^{n+1} \\int_0^\\infty e^{n(\\log u - u)}\\dd{u} \\nonumber \\\\
&= n^{n+1} e^{-n} \\int_{-1}^\\infty \\exp\\!\\Bigl(n\\bigl[\\log(1+s) - s\\bigr]\\Bigr)\\dd{s}.
\\label{eq:shifted-fa}
\\end{align}

## ۲. تقریب درجه‌دوم و نتیجه

:::theorem فرمول استرلینگ
برای مقادیر بزرگ $n \\to \\infty$ داریم:
$$n! \\sim \\sqrt{2\\pi n}\\left(\\frac{n}{e}\\right)^n.$$
:::

:::proof
با بسط تیلور $\\log(1+s) - s = -\\frac{s^2}{2} + \\O(s^3)$ و تغییر مقیاس $s = v/\\sqrt{n}$ در \\eqref{eq:shifted-fa} انتگرال به انتگرال گوسی کاهش می‌یابد.[^1]
:::

[^1]: برای استدلال دقیق‌تر می‌توان از قضیه‌ی همگرایی مغلوب لبگ استفاده کرد.
`;

const STARTER_TEMPLATE_EN = `## 1. Integral Formulation

For every positive integer $n \\ge 1$, Euler's Gamma integral gives

\\begin{equation}
n! = \\Gamma(n+1) = \\int_0^\\infty t^n e^{-t}\\dd{t}.
\\label{eq:gamma}
\\end{equation}

Substituting $t = n u$ centers the peak of the integrand at $u = 1$:

\\begin{align}
n! &= n^{n+1} \\int_0^\\infty e^{n(\\log u - u)}\\dd{u} \\nonumber \\\\
&= n^{n+1} e^{-n} \\int_{-1}^\\infty \\exp\\!\\Bigl(n\\bigl[\\log(1+s) - s\\bigr]\\Bigr)\\dd{s}.
\\label{eq:shifted}
\\end{align}

## 2. Quadratic Expansion

:::theorem Stirling's Formula
As $n \\to \\infty$, the factorial satisfies
$$n! \\sim \\sqrt{2\\pi n}\\left(\\frac{n}{e}\\right)^n.$$
:::

:::proof
Near $s = 0$, Taylor's theorem yields $\\log(1 + s) - s = -\\frac{s^2}{2} + \\O(s^3)$. Rescaling $s = v / \\sqrt{n}$ in \\eqref{eq:shifted} reduces the integral to a Gaussian limit.[^1]
:::

[^1]: Dominated convergence justifies exchanging the limit $n \\to \\infty$ with the integral on $[-1, \\infty)$.
`;

const MAX_MEDIA_BYTES = 15 * 1024 * 1024;
const ALLOWED_MEDIA_EXTS = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'mp4', 'webm']);

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function MarkdownLatexComposer({
  uiLang,
  valueFa,
  valueEn,
  onChangeFa,
  onChangeEn,
  previewMeta,
  isBackendLive,
  adminToken,
}: MarkdownLatexComposerProps) {
  const [editorLang, setEditorLang] = useState<Lang>(uiLang);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [copiedSource, setCopiedSource] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [mediaUploadState, setMediaUploadState] = useState<{
    active: boolean;
    filename: string;
    progress: UploadProgress;
    error: string | null;
    notice: string | null;
  }>({
    active: false,
    filename: '',
    progress: { percent: 0, loaded: 0, total: 0, phase: 'uploading' },
    error: null,
    notice: null,
  });

  const [localMediaPreviews, setLocalMediaPreviews] = useState<AttachedPreviewMedia[]>([]);
  const localMediaRef = useRef<AttachedPreviewMedia[]>(localMediaPreviews);
  localMediaRef.current = localMediaPreviews;

  useEffect(() => {
    return () => {
      for (const item of localMediaRef.current) {
        URL.revokeObjectURL(item.url);
      }
    };
  }, []);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditorRtl = editorLang === 'fa';
  const activeSource = isEditorRtl ? valueFa : valueEn;
  const setActiveSource = isEditorRtl ? onChangeFa : onChangeEn;

  const mediaPreviewMap = useMemo<MediaPreviewMap>(() => {
    const map: MediaPreviewMap = {};
    for (const item of localMediaPreviews) {
      map[item.key] = { url: item.url, mimeType: item.mimeType };
    }
    return map;
  }, [localMediaPreviews]);

  const compiled = useMemo(
    () =>
      compileLatexMarkdown(activeSource, {
        fallbackSlug: 'draft',
        defaultDir: isEditorRtl ? 'rtl' : 'ltr',
        defaultLang: editorLang,
        mediaPreviews: mediaPreviewMap,
      }),
    [activeSource, isEditorRtl, editorLang, mediaPreviewMap]
  );

  const insertSnippet = (snippet: string) => {
    const textarea = textareaRef.current;
    if (!textarea) {
      setActiveSource(`${activeSource}${activeSource ? '\n' : ''}${snippet}`);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const next = `${activeSource.slice(0, start)}${snippet}${activeSource.slice(end)}`;
    setActiveSource(next);
    window.requestAnimationFrame(() => {
      textarea.focus();
      const cursor = start + snippet.length;
      textarea.setSelectionRange(cursor, cursor);
    });
  };

  const snippets = useMemo(
    () => [
      {
        label: uiLang === 'fa' ? 'معادله' : 'Equation',
        text: `\n\\begin{equation}\n\\int_{-\\infty}^\\infty e^{-x^2}\\dd{x} = \\sqrt{\\pi}\n\\label{eq:gaussian-${editorLang}}\n\\end{equation}\n`,
      },
      {
        label: 'Align',
        text: '\n\\begin{align*}\nf(x) &= \\sum_{n=0}^\\infty a_n x^n \\\\\n&= a_0 + a_1 x + \\O(x^2)\n\\end{align*}\n',
      },
      {
        label: uiLang === 'fa' ? 'ماتریس' : 'Matrix',
        text: '\n$$\nA = \\begin{bmatrix}\n\\lambda_1 & 0 \\\\\n0 & \\lambda_2\n\\end{bmatrix}\n$$\n',
      },
      {
        label: uiLang === 'fa' ? 'قضیه' : 'Theorem',
        text: isEditorRtl
          ? '\n:::theorem عنوان قضیه\nفرض کنید $X$ یک فضای باناخ باشد. آنگاه...\n:::\n'
          : '\n:::theorem Name of Result\nLet $X$ be a Banach space. Then...\n:::\n',
      },
      {
        label: uiLang === 'fa' ? 'اثبات' : 'Proof',
        text: isEditorRtl
          ? '\n:::proof\nابتدا مشاهده می‌کنیم که...\n:::\n'
          : '\n:::proof\nObserve first that...\n:::\n',
      },
      {
        label: uiLang === 'fa' ? 'پاورقی' : 'Footnote',
        text: isEditorRtl
          ? '[^1]\n\n[^1]: توضیح یا منبع در پاورقی.'
          : '[^1]\n\n[^1]: Note or citation text here.',
      },
      {
        label: uiLang === 'fa' ? 'جدول' : 'Table',
        text: isEditorRtl
          ? '\n| کمیت | مقدار |\n| --- | --- |\n| انرژی یونش | $5.39\\,\\mathrm{eV}$ |\n'
          : '\n| Quantity | Value |\n| --- | --- |\n| Ionization energy | $5.39\\,\\mathrm{eV}$ |\n',
      },
    ],
    [uiLang, editorLang, isEditorRtl]
  );

  const processMediaFiles = async (files: File[]) => {
    for (const file of files) {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      if (!ALLOWED_MEDIA_EXTS.has(ext) && !file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        setMediaUploadState({
          active: false,
          filename: file.name,
          progress: { percent: 0, loaded: 0, total: 0, phase: 'error' },
          error:
            uiLang === 'fa'
              ? `فرمت «${file.name}» مجاز نیست. از PNG، JPG، WebP، GIF، MP4 یا WebM استفاده کنید.`
              : `Unsupported file "${file.name}". Use PNG, JPG, WebP, GIF, MP4, or WebM.`,
          notice: null,
        });
        continue;
      }
      if (file.size <= 0 || file.size > MAX_MEDIA_BYTES) {
        setMediaUploadState({
          active: false,
          filename: file.name,
          progress: { percent: 0, loaded: 0, total: 0, phase: 'error' },
          error:
            uiLang === 'fa'
              ? `حجم «${file.name}» از سقف ۱۵ مگابایت بیشتر است.`
              : `"${file.name}" exceeds the 15 MB upload limit.`,
          notice: null,
        });
        continue;
      }

      if (isBackendLive && adminToken) {
        setMediaUploadState({
          active: true,
          filename: file.name,
          progress: { percent: 0, loaded: 0, total: file.size, phase: 'uploading' },
          error: null,
          notice: null,
        });

        const res = await uploadMediaFile(adminToken, file, (progress) => {
          setMediaUploadState((prev) => ({
            ...prev,
            progress,
          }));
        });

        if (res.ok) {
          const isVideo = res.kind === 'video';
          const caption = isVideo
            ? isEditorRtl
              ? 'ویدیو'
              : 'Video'
            : isEditorRtl
              ? 'شکل'
              : 'Figure';
          insertSnippet(`\n![${caption}](${res.url})\n`);
          setMediaUploadState({
            active: false,
            filename: res.filename,
            progress: { percent: 100, loaded: file.size, total: file.size, phase: 'done' },
            error: null,
            notice:
              uiLang === 'fa'
                ? `فایل ${res.filename} آپلود و به متن اضافه شد.`
                : `Uploaded ${res.filename} and inserted into the draft.`,
          });
        } else {
          setMediaUploadState({
            active: false,
            filename: file.name,
            progress: { percent: 0, loaded: 0, total: 0, phase: 'error' },
            error: res.error,
            notice: null,
          });
        }
      } else {
        // Local Preview Mode: show immediate blob preview and brief 0 -> 100% progress bar
        const blobUrl = URL.createObjectURL(file);
        const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]+/g, '-');
        const previewKey = `uploads/preview-${Date.now().toString(36)}-${safeName}`;
        setLocalMediaPreviews((prev) => [
          ...prev,
          {
            key: previewKey,
            url: blobUrl,
            mimeType: file.type || 'image/png',
            filename: file.name,
          },
        ]);
        const isVideo = file.type.startsWith('video/');
        const caption = isVideo
          ? isEditorRtl
            ? 'ویدیو'
            : 'Video'
          : isEditorRtl
            ? 'شکل'
            : 'Figure';
        insertSnippet(`\n![${caption}](./${previewKey})\n`);
        setMediaUploadState({
          active: false,
          filename: file.name,
          progress: { percent: 100, loaded: file.size, total: file.size, phase: 'done' },
          error: null,
          notice:
            uiLang === 'fa'
              ? `پیش‌نمایش محلی «${file.name}» درج شد (آپلود دائمی روی هاست cPanel فعال می‌شود).`
              : `Inserted local preview for "${file.name}" (permanent server upload activates on cPanel).`,
        });
      }
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const clipboardFiles: File[] = [];
    if (e.clipboardData.files && e.clipboardData.files.length > 0) {
      clipboardFiles.push(...Array.from(e.clipboardData.files));
    } else if (e.clipboardData.items) {
      for (const item of Array.from(e.clipboardData.items)) {
        if (item.kind === 'file') {
          const f = item.getAsFile();
          if (f) clipboardFiles.push(f);
        }
      }
    }
    if (clipboardFiles.length > 0) {
      e.preventDefault();
      void processMediaFiles(clipboardFiles);
      return;
    }

    const pastedText = e.clipboardData.getData('text/plain').trim();
    if (/^https?:\/\/\S+\.(gif|mp4|webm|png|jpe?g|webp)(\?\S*)?$/i.test(pastedText)) {
      const textarea = textareaRef.current;
      const before = textarea
        ? activeSource.slice(Math.max(0, textarea.selectionStart - 2), textarea.selectionStart)
        : '';
      if (!before.endsWith('](') && !before.endsWith('src="')) {
        e.preventDefault();
        const isVid = /\.(mp4|webm)(\?\S*)?$/i.test(pastedText);
        insertSnippet(`![${isVid ? 'Video' : 'Figure'}](${pastedText})`);
      }
    }
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processMediaFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleCopySource = () => {
    navigator.clipboard?.writeText(activeSource).then(() => {
      setCopiedSource(true);
      window.setTimeout(() => setCopiedSource(false), 1500);
    });
  };

  const handleDownloadMd = () => {
    const blob = new Blob([activeSource], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `article-${editorLang}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleInsertTemplate = () => {
    const template = isEditorRtl ? STARTER_TEMPLATE_FA : STARTER_TEMPLATE_EN;
    if (!activeSource.trim()) {
      setActiveSource(template);
    } else {
      insertSnippet(`\n\n${template}`);
    }
  };

  const displayTitle = isEditorRtl
    ? previewMeta.titleFa.trim() || previewMeta.titleEn.trim() || 'عنوان مقاله'
    : previewMeta.titleEn.trim() || previewMeta.titleFa.trim() || 'Article Title';

  const displayCategory = isEditorRtl
    ? previewMeta.categoryLabelFa
    : previewMeta.categoryLabelEn;

  const displayDate = isEditorRtl
    ? previewMeta.dateFa.trim() || previewMeta.dateEn.trim()
    : previewMeta.dateEn.trim() || previewMeta.dateFa.trim();

  const displayAuthor = isEditorRtl
    ? previewMeta.authorFa.trim() || previewMeta.authorEn.trim() || 'انجمن فیزیک زروان'
    : previewMeta.authorEn.trim() || previewMeta.authorFa.trim() || 'Zarvan Physics Society';

  const displayExcerpt = isEditorRtl
    ? previewMeta.excerptFa.trim() || previewMeta.excerptEn.trim()
    : previewMeta.excerptEn.trim() || previewMeta.excerptFa.trim();

  return (
    <div className="composer-shell">
      <div className="composer-topbar">
        <div className="composer-topbar-left">
          <div className="composer-lang-switch" role="group" aria-label="Editor language">
            <button
              type="button"
              className={`composer-lang-btn${editorLang === 'fa' ? ' active' : ''}`}
              onClick={() => setEditorLang('fa')}
            >
              فارسی · RTL
            </button>
            <button
              type="button"
              className={`composer-lang-btn${editorLang === 'en' ? ' active' : ''}`}
              onClick={() => setEditorLang('en')}
            >
              EN · LTR
            </button>
          </div>

          <span className="composer-telemetry tabular-nums">
            {uiLang === 'fa'
              ? `${compiled.readingMinutes.toLocaleString('fa-IR')} دقیقه مطالعه · ${compiled.equationCount.toLocaleString('fa-IR')} معادله`
              : `${compiled.readingMinutes} min read · ${compiled.equationCount} display eqs`}
          </span>
        </div>

        <div className="composer-topbar-actions">
          <button
            type="button"
            className="faculty-copy-btn"
            onClick={handleInsertTemplate}
            title={uiLang === 'fa' ? 'درج الگوی آماده LaTeX' : 'Insert LaTeX starter template'}
          >
            <Sparkles size={13} aria-hidden="true" />
            <span>{uiLang === 'fa' ? 'الگوی آماده' : 'Starter Template'}</span>
          </button>
          <button
            type="button"
            className="faculty-copy-btn"
            onClick={handleCopySource}
          >
            {copiedSource ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
            <span>
              {copiedSource
                ? uiLang === 'fa'
                  ? 'کپی شد'
                  : 'Copied'
                : uiLang === 'fa'
                  ? 'کپی متن'
                  : 'Copy'}
            </span>
          </button>
          <button
            type="button"
            className="faculty-copy-btn"
            onClick={handleDownloadMd}
          >
            <Download size={13} aria-hidden="true" />
            <span>.md</span>
          </button>
        </div>
      </div>

      {/* Mobile Edit / Live Preview Switch */}
      <div className="composer-mobile-tabs" role="tablist" aria-label="Editor view">
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'edit'}
          className={`composer-mobile-tab${mobileTab === 'edit' ? ' active' : ''}`}
          onClick={() => setMobileTab('edit')}
        >
          <FileCode2 size={14} aria-hidden="true" />
          <span>{uiLang === 'fa' ? 'ویرایشگر کد' : 'Source Editor'}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          className={`composer-mobile-tab${mobileTab === 'preview' ? ' active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          <Eye size={14} aria-hidden="true" />
          <span>{uiLang === 'fa' ? 'پیش‌نمایش زنده' : 'Live Preview'}</span>
        </button>
      </div>

      <div className="composer-split-grid">
        {/* Left: Markdown + LaTeX Interactive Source Editor */}
        <div
          className={`composer-pane composer-editor-pane${
            mobileTab === 'preview' ? ' composer-hidden-mobile' : ''
          }${isDragging ? ' dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <div className="composer-snippet-bar">
            {snippets.map((item) => (
              <button
                key={item.label}
                type="button"
                className="composer-snippet-btn"
                onClick={() => insertSnippet(item.text)}
              >
                + {item.label}
              </button>
            ))}

            <button
              type="button"
              className="composer-snippet-btn composer-media-btn"
              disabled={mediaUploadState.active}
              onClick={() => fileInputRef.current?.click()}
            >
              <Film size={13} aria-hidden="true" />
              <span>{uiLang === 'fa' ? '+ تصویر / ویدیو' : '+ Image / GIF / Video'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  void processMediaFiles(Array.from(e.target.files));
                  e.target.value = '';
                }
              }}
            />
          </div>

          <textarea
            ref={textareaRef}
            dir={isEditorRtl ? 'rtl' : 'ltr'}
            lang={editorLang}
            style={{ unicodeBidi: 'plaintext' }}
            value={activeSource}
            onChange={(e) => setActiveSource(e.target.value)}
            onPaste={handlePaste}
            spellCheck={false}
            placeholder={
              isEditorRtl
                ? 'متن مقاله را با Markdown و فرمول‌های LaTeX بنویسید... ($E=mc^2$، \\begin{equation}...\\end{equation}، :::theorem ... :::)'
                : 'Write your article using Markdown and LaTeX... ($E=mc^2$, \\begin{equation}...\\end{equation}, :::theorem ... :::)'
            }
            aria-label={
              isEditorRtl
                ? 'ویرایشگر Markdown و LaTeX فارسی'
                : 'English Markdown and LaTeX source editor'
            }
            className={`composer-textarea${isEditorRtl ? ' rtl-editor' : ''}`}
          />

          {(mediaUploadState.active || mediaUploadState.error || mediaUploadState.notice) && (
            <div className="composer-upload-status">
              {mediaUploadState.active && (
                <div className="admin-upload-progress">
                  <div className="admin-upload-progress-meta">
                    <span className="admin-upload-filename">{mediaUploadState.filename}</span>
                    <span className="tabular-nums">
                      {mediaUploadState.progress.phase === 'processing'
                        ? uiLang === 'fa'
                          ? 'در حال بررسی و ذخیره روی سرور...'
                          : 'Verifying & saving on server...'
                        : `${mediaUploadState.progress.percent}% · ${formatBytes(mediaUploadState.progress.loaded)} / ${formatBytes(mediaUploadState.progress.total)}`}
                    </span>
                  </div>
                  <div
                    className="admin-progress-track"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={mediaUploadState.progress.percent}
                  >
                    <div
                      className="admin-progress-fill"
                      style={{ width: `${mediaUploadState.progress.percent}%` }}
                    />
                  </div>
                </div>
              )}
              {mediaUploadState.error && (
                <p className="admin-alert error" style={{ padding: '8px 12px', fontSize: 13 }}>
                  {mediaUploadState.error}
                </p>
              )}
              {mediaUploadState.notice && !mediaUploadState.active && (
                <p className="admin-alert success" style={{ padding: '8px 12px', fontSize: 13 }}>
                  {mediaUploadState.notice}
                </p>
              )}
            </div>
          )}

          <div className="composer-footer-hint">
            {uiLang === 'fa'
              ? 'پشتیبانی از $...$، \\begin{equation}، \\label / \\eqref، :::theorem / :::proof، جدول، پاورقی [^1] و کشیدن و رها کردن تصویر/ویدیو.'
              : 'Supports $...$, \\begin{equation}, \\label/\\eqref, :::theorem/:::proof, tables, footnotes [^1], and drag-drop/paste images or videos.'}
          </div>
        </div>

        {/* Right: Live Typeset Preview */}
        <div
          className={`composer-pane composer-preview-pane${
            mobileTab === 'edit' ? ' composer-hidden-mobile' : ''
          }`}
          dir={compiled.meta.dir}
          lang={compiled.meta.lang}
          aria-label={uiLang === 'fa' ? 'پیش‌نمایش زنده‌ی مقاله' : 'Live article preview'}
        >
          <div className="composer-preview-head">
            <div className="blog-meta">
              <span>{displayCategory}</span>
              {displayDate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{displayDate}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{displayAuthor}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isEditorRtl
                  ? `${compiled.equationCount.toLocaleString('fa-IR')} معادله`
                  : `${compiled.equationCount} eqs`}
              </span>
            </div>

            <h4 className="composer-preview-title">{displayTitle}</h4>

            {displayExcerpt && (
              <p className="composer-preview-excerpt">
                <RichMathText text={displayExcerpt} />
              </p>
            )}

            {previewMeta.keyEquation.trim() && (
              <div className="blog-equation-box" style={{ marginTop: 12 }}>
                <div className="blog-equation-code" dir="ltr">
                  <LatexFormula math={previewMeta.keyEquation.trim()} displayMode />
                </div>
              </div>
            )}
          </div>

          <div className="composer-preview-body">
            {activeSource.trim() ? (
              <MathContent
                html={compiled.html}
                dir={compiled.meta.dir}
                lang={compiled.meta.lang}
              />
            ) : (
              <p className="admin-empty" style={{ textAlign: 'center', padding: '28px 12px' }}>
                {isEditorRtl
                  ? 'برای دیدن پیش‌نمایش زنده، متن مقاله را در ویرایشگر بنویسید یا روی «الگوی آماده» بزنید.'
                  : 'Start typing in the editor or click “Starter Template” to see the live typeset preview.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
