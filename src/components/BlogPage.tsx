import { useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  FileText,
  Search,
} from 'lucide-react';
import {
  BLOG_FILTERS,
  BLOG_PAGE_COPY,
  BlogCategoryKey,
  BlogPost,
} from '../data/blog';
import { sanitizeSafeUrl } from '../services/contentStore';
import { Lang } from '../types/i18n';
import { compileLatexMarkdown } from '../utils/latexMarkdown';
import { MathContent } from './MathContent';
import { LatexFormula, RichMathText } from './MathText';

interface BlogPageProps {
  lang: Lang;
  posts: BlogPost[];
  onNavigateHome: (sectionId?: string) => void;
}

function formatNumber(n: number, lang: Lang): string {
  return lang === 'fa' ? n.toLocaleString('fa-IR') : String(n);
}

export function BlogPage({ lang, posts, onNavigateHome }: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategoryKey>('all');
  const [query, setQuery] = useState('');
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [showPdfPreview, setShowPdfPreview] = useState(false);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== 'all' && post.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        post.title.en,
        post.title.fa,
        post.excerpt.en,
        post.excerpt.fa,
        post.categoryLabel.en,
        post.categoryLabel.fa,
        post.author.en,
        post.author.fa,
        post.markdown?.en ?? '',
        post.markdown?.fa ?? '',
        ...(post.body.en ?? []),
        ...(post.body.fa ?? []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [posts, selectedCategory, query]);

  const activePost: BlogPost | null = useMemo(
    () => posts.find((p) => p.id === activePostId) ?? null,
    [posts, activePostId]
  );

  const activePdfUrl = sanitizeSafeUrl(activePost?.pdfUrl);

  const compiledActiveMarkdown = useMemo(() => {
    if (!activePost?.markdown) return null;
    const raw =
      activePost.markdown[lang]?.trim() ||
      activePost.markdown[lang === 'fa' ? 'en' : 'fa']?.trim() ||
      '';
    if (!raw) return null;
    const usedLang: Lang = activePost.markdown[lang]?.trim()
      ? lang
      : lang === 'fa'
        ? 'en'
        : 'fa';
    return compileLatexMarkdown(raw, {
      fallbackSlug: activePost.id,
      defaultDir: usedLang === 'fa' ? 'rtl' : 'ltr',
      defaultLang: usedLang,
    });
  }, [activePost, lang]);

  const activeIndex = activePost
    ? posts.findIndex((p) => p.id === activePost.id)
    : -1;
  const prevPost = activeIndex > 0 ? posts[activeIndex - 1] : null;
  const nextPost =
    activeIndex >= 0 && activeIndex < posts.length - 1
      ? posts[activeIndex + 1]
      : null;

  const openPost = (id: string) => {
    setActivePostId(id);
    setShowPdfPreview(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {activePost ? (
          <motion.div
            key={activePost.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <section className="page-section blog-article-wrap">
              <button
                type="button"
                className="faculty-back"
                onClick={() => {
                  setActivePostId(null);
                  setShowPdfPreview(false);
                }}
              >
                {lang === 'fa' ? (
                  <ArrowRight size={16} aria-hidden="true" />
                ) : (
                  <ArrowLeft size={16} aria-hidden="true" />
                )}
                <span>{BLOG_PAGE_COPY.backToPosts[lang]}</span>
              </button>

              <article className="blog-article">
                <div className="blog-meta">
                  <span>{activePost.categoryLabel[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.date[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.readTime[lang]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activePost.author[lang]}</span>
                </div>

                <h1 className="blog-article-title">{activePost.title[lang]}</h1>
                <p className="lead blog-article-excerpt">
                  <RichMathText text={activePost.excerpt[lang]} />
                </p>

                {activePost.keyEquation && (
                  <div className="blog-equation-box">
                    <span className="blog-equation-label">
                      {BLOG_PAGE_COPY.equationLabel[lang]}
                    </span>
                    <div className="blog-equation-code" dir="ltr">
                      <LatexFormula math={activePost.keyEquation} displayMode />
                    </div>
                  </div>
                )}

                <div className="blog-article-body">
                  {compiledActiveMarkdown ? (
                    <>
                      <MathContent
                        html={compiledActiveMarkdown.html}
                        dir={compiledActiveMarkdown.meta.dir}
                        lang={compiledActiveMarkdown.meta.lang}
                      />
                      {activePost.table && (
                        <div className="blog-table-wrap">
                          <table className="blog-table">
                            <thead>
                              <tr>
                                {activePost.table.headers[lang].map((head, hIdx) => (
                                  <th key={hIdx} scope="col">
                                    {head}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {activePost.table.rows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                  {row[lang].map((cell, cIdx) => (
                                    <td key={cIdx} className="tabular-nums">
                                      {cell}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </>
                  ) : (
                    activePost.body[lang].map((paragraph, idx) => (
                      <div key={idx} className="blog-article-chunk">
                        <p>
                          <RichMathText text={paragraph} />
                        </p>
                        {idx === 1 && activePost.table && (
                          <div className="blog-table-wrap">
                            <table className="blog-table">
                              <thead>
                                <tr>
                                  {activePost.table.headers[lang].map((head, hIdx) => (
                                    <th key={hIdx} scope="col">
                                      {head}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {activePost.table.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row[lang].map((cell, cIdx) => (
                                      <td key={cIdx} className="tabular-nums">
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {activePdfUrl && (
                  <div className="blog-pdf-section">
                    <div className="blog-pdf-actions">
                      <a
                        className="btn alt"
                        href={activePdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <FileText size={16} aria-hidden="true" />
                        <span>{BLOG_PAGE_COPY.viewPdf[lang]}</span>
                        <ExternalLink size={14} aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        className="faculty-filter-btn blog-pdf-toggle"
                        aria-expanded={showPdfPreview}
                        onClick={() => setShowPdfPreview((prev) => !prev)}
                      >
                        {showPdfPreview
                          ? BLOG_PAGE_COPY.hidePdfPreview[lang]
                          : BLOG_PAGE_COPY.togglePdfPreview[lang]}
                      </button>
                    </div>
                    {showPdfPreview && (
                      <div className="blog-pdf-frame-wrap">
                        <iframe
                          className="blog-pdf-frame"
                          src={activePdfUrl}
                          title={activePost.title[lang]}
                        />
                      </div>
                    )}
                  </div>
                )}

                {(prevPost || nextPost) && (
                  <div className="blog-article-nav">
                    {prevPost ? (
                      <button
                        type="button"
                        className="blog-nav-link"
                        onClick={() => openPost(prevPost.id)}
                      >
                        {lang === 'fa' ? (
                          <ArrowRight size={15} aria-hidden="true" />
                        ) : (
                          <ArrowLeft size={15} aria-hidden="true" />
                        )}
                        <span>{prevPost.title[lang]}</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    {nextPost && (
                      <button
                        type="button"
                        className="blog-nav-link blog-nav-next"
                        onClick={() => openPost(nextPost.id)}
                      >
                        <span>{nextPost.title[lang]}</span>
                        {lang === 'fa' ? (
                          <ArrowLeft size={15} aria-hidden="true" />
                        ) : (
                          <ArrowRight size={15} aria-hidden="true" />
                        )}
                      </button>
                    )}
                  </div>
                )}
              </article>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="blog-index"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <section className="page-section faculty-hero">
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
                <span>{BLOG_PAGE_COPY.backHome[lang]}</span>
              </button>

              <h1>{BLOG_PAGE_COPY.title[lang]}</h1>
              <p className="lead">{BLOG_PAGE_COPY.lead[lang]}</p>
            </section>

            <section className="page-section" style={{ paddingTop: 0 }}>
              {posts.length > 1 && (
                <>
                  <div className="faculty-controls">
                    <div className="faculty-filters" role="group" aria-label="Blog category filter">
                      {BLOG_FILTERS.map((filter) => (
                        <button
                          key={filter.key}
                          type="button"
                          className="faculty-filter-btn"
                          aria-pressed={selectedCategory === filter.key}
                          onClick={() => setSelectedCategory(filter.key)}
                        >
                          {filter.label[lang]}
                        </button>
                      ))}
                    </div>

                    <div className="faculty-search-wrap">
                      <Search size={16} className="faculty-search-icon" aria-hidden="true" />
                      <input
                        type="search"
                        className="faculty-search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={BLOG_PAGE_COPY.searchPlaceholder[lang]}
                        aria-label={BLOG_PAGE_COPY.searchPlaceholder[lang]}
                      />
                    </div>
                  </div>

                  <p className="faculty-count">
                    <span className="tabular-nums">{formatNumber(filteredPosts.length, lang)}</span>{' '}
                    {BLOG_PAGE_COPY.countLabel[lang]}
                  </p>
                </>
              )}

              {filteredPosts.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
                  <p style={{ margin: '0 auto 18px' }}>{BLOG_PAGE_COPY.emptyState[lang]}</p>
                  <button
                    type="button"
                    className="btn alt"
                    onClick={() => {
                      setSelectedCategory('all');
                      setQuery('');
                    }}
                  >
                    {BLOG_PAGE_COPY.resetFilter[lang]}
                  </button>
                </div>
              ) : (
                <div className="blog-grid">
                  {filteredPosts.map((post) => (
                    <article className="blog-card" key={post.id}>
                      <div className="blog-meta">
                        <span>{post.categoryLabel[lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.date[lang]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime[lang]}</span>
                        {sanitizeSafeUrl(post.pdfUrl) && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>PDF</span>
                          </>
                        )}
                      </div>

                      <h2 className="blog-card-title">{post.title[lang]}</h2>
                      <p className="blog-card-excerpt">
                        <RichMathText text={post.excerpt[lang]} />
                      </p>

                      {post.keyEquation && (
                        <div className="blog-card-equation" dir="ltr">
                          <LatexFormula math={post.keyEquation} />
                        </div>
                      )}

                      <div className="blog-card-footer">
                        <span className="blog-card-author">{post.author[lang]}</span>
                        <button
                          type="button"
                          className="blog-read-btn"
                          onClick={() => openPost(post.id)}
                        >
                          <span>{BLOG_PAGE_COPY.readMore[lang]}</span>
                          {lang === 'fa' ? (
                            <ArrowLeft size={15} aria-hidden="true" />
                          ) : (
                            <ArrowRight size={15} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
