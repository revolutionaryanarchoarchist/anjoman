import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Mail,
  Search,
} from 'lucide-react';
import {
  FACULTY_FILTERS,
  FACULTY_MEMBERS,
  FACULTY_PAGE_COPY,
  FacultyMember,
  ResearchAreaKey,
} from '../data/faculty';
import { HOME_CONTENT } from '../data/siteContent';
import { Lang } from '../types/i18n';

interface FacultyPageProps {
  lang: Lang;
  onNavigateHome: (sectionId?: string) => void;
}

function formatNumber(n: number, lang: Lang): string {
  return lang === 'fa' ? n.toLocaleString('fa-IR') : String(n);
}

export function FacultyPage({ lang, onNavigateHome }: FacultyPageProps) {
  const [selectedArea, setSelectedArea] = useState<ResearchAreaKey>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedPapers, setExpandedPapers] = useState<Record<string, boolean>>({});
  const [isSingleCol, setIsSingleCol] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 860px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const onChange = () => setIsSingleCol(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const filteredMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FACULTY_MEMBERS.filter((member) => {
      if (selectedArea !== 'all' && member.area !== selectedArea) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        member.name.en,
        member.name.fa,
        member.nameNote?.en ?? '',
        member.nameNote?.fa ?? '',
        member.rank.en,
        member.rank.fa,
        member.specialtyGroup.en,
        member.specialtyGroup.fa,
        member.affiliation.en,
        member.affiliation.fa,
        member.education?.en ?? '',
        member.education?.fa ?? '',
        member.summary?.en ?? '',
        member.summary?.fa ?? '',
        member.metrics?.en ?? '',
        member.metrics?.fa ?? '',
        member.collaborators ?? '',
        ...(member.contact.emails ?? []),
        ...(member.researchInterests?.en ?? []),
        ...(member.researchInterests?.fa ?? []),
        ...(member.keyPapers ?? []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [selectedArea, query]);

  const handleCopyEmail = async (id: string, email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API may be blocked in restricted contexts; mailto link remains available
    }
  };

  const togglePapers = (id: string) => {
    setExpandedPapers((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <MotionConfig reducedMotion="user">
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
          <span>{FACULTY_PAGE_COPY.backHome[lang]}</span>
        </button>

        <h1>{FACULTY_PAGE_COPY.title[lang]}</h1>
        <p className="lead">{FACULTY_PAGE_COPY.lead[lang]}</p>
      </section>

      <section className="page-section" style={{ paddingTop: 0 }}>
        <div className="faculty-controls">
          <div className="faculty-filters" role="group" aria-label="Research area filter">
            {FACULTY_FILTERS.map((filter) => (
              <button
                key={filter.key}
                type="button"
                className="faculty-filter-btn"
                aria-pressed={selectedArea === filter.key}
                onClick={() => setSelectedArea(filter.key)}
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
              placeholder={FACULTY_PAGE_COPY.searchPlaceholder[lang]}
              aria-label={FACULTY_PAGE_COPY.searchPlaceholder[lang]}
            />
          </div>
        </div>

        <p className="faculty-count">
          <span className="tabular-nums">{formatNumber(filteredMembers.length, lang)}</span>{' '}
          {FACULTY_PAGE_COPY.countLabel[lang]}
        </p>

        {filteredMembers.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 24px' }}>
            <p style={{ margin: '0 auto 18px' }}>{FACULTY_PAGE_COPY.emptyState[lang]}</p>
            <button
              type="button"
              className="btn alt"
              onClick={() => {
                setSelectedArea('all');
                setQuery('');
              }}
            >
              {FACULTY_PAGE_COPY.resetFilter[lang]}
            </button>
          </div>
        ) : (
          <div className="faculty-grid">
            {(isSingleCol
              ? [filteredMembers]
              : [
                  filteredMembers.filter((_, idx) => idx % 2 === 0),
                  filteredMembers.filter((_, idx) => idx % 2 === 1),
                ]
            ).map((columnMembers, colIdx) => (
              <div className="faculty-col" key={colIdx}>
                {columnMembers.map((member: FacultyMember) => {
                  const hasExpandable = Boolean(
                    (member.keyPapers && member.keyPapers.length > 0) || member.collaborators
                  );
                  const isExpanded = Boolean(expandedPapers[member.id]);

                  return (
                    <article className="faculty-card" key={member.id}>
                  <div className="faculty-card-top">
                    <div className="faculty-monogram" aria-hidden="true">
                      {member.initials[lang]}
                    </div>
                    <div className="faculty-title-group">
                      <div className="faculty-kicker">
                        {member.rank[lang]} · {member.specialtyGroup[lang]}
                      </div>
                      <h2 className="faculty-name">{member.name[lang]}</h2>
                      {member.nameNote && (
                        <div className="faculty-name-note">{member.nameNote[lang]}</div>
                      )}
                    </div>
                    {member.hIndex && (
                      <div className="faculty-hindex">
                        <span className="faculty-hindex-label">
                          {FACULTY_PAGE_COPY.hIndexLabel[lang]}
                        </span>
                        <span className="faculty-hindex-value tabular-nums">
                          {formatNumber(member.hIndex.value, lang)}
                        </span>
                        {member.hIndex.source && (
                          <span className="faculty-hindex-source">
                            {member.hIndex.source[lang]}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {member.researchInterests ? (
                    <div>
                      <h3 className="faculty-section-label">
                        {FACULTY_PAGE_COPY.researchHeading[lang]}
                      </h3>
                      <p className="faculty-interests-line">
                        {member.researchInterests[lang].join(' · ')}
                      </p>
                      {member.summary && (
                        <p className="faculty-bio">{member.summary[lang]}</p>
                      )}
                    </div>
                  ) : (
                    <div>
                      <h3 className="faculty-section-label">
                        {FACULTY_PAGE_COPY.specialtyFallbackHeading[lang]}
                      </h3>
                      <p className="faculty-interests-line">{member.specialtyGroup[lang]}</p>
                    </div>
                  )}

                  {(member.education || member.metrics) && (
                    <div className="faculty-meta-block">
                      {member.education && (
                        <p className="faculty-meta-row">
                          <strong>{FACULTY_PAGE_COPY.educationLabel[lang]}:</strong>{' '}
                          {member.education[lang]}
                        </p>
                      )}
                      {member.metrics && (
                        <p className="faculty-meta-row">
                          <strong>{FACULTY_PAGE_COPY.metricsLabel[lang]}:</strong>{' '}
                          {member.metrics[lang]}
                        </p>
                      )}
                    </div>
                  )}

                  {hasExpandable && (
                    <div>
                      <button
                        type="button"
                        className="faculty-papers-toggle"
                        aria-expanded={isExpanded}
                        onClick={() => togglePapers(member.id)}
                      >
                        <span>
                          {isExpanded
                            ? FACULTY_PAGE_COPY.hidePapers[lang]
                            : FACULTY_PAGE_COPY.showPapers[lang]}
                        </span>
                        <ChevronDown
                          size={15}
                          aria-hidden="true"
                          className="faculty-papers-chevron"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            className="faculty-papers-motion"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <div className="faculty-papers-panel">
                              {member.keyPapers && member.keyPapers.length > 0 && (
                                <ul className="faculty-papers-list" dir="ltr">
                                  {member.keyPapers.map((paper, idx) => (
                                    <li key={idx}>{paper}</li>
                                  ))}
                                </ul>
                              )}
                              {member.collaborators && (
                                <p className="faculty-meta-row" style={{ marginTop: 8 }}>
                                  <strong>{FACULTY_PAGE_COPY.collaboratorsLabel[lang]}:</strong>{' '}
                                  <span dir="ltr">{member.collaborators}</span>
                                </p>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {((member.contact.emails && member.contact.emails.length > 0) ||
                    (member.contact.profileLinks && member.contact.profileLinks.length > 0)) && (
                    <div className="faculty-contact">
                      <h3 className="faculty-section-label" style={{ marginBottom: 2 }}>
                        {FACULTY_PAGE_COPY.contactHeading[lang]}
                      </h3>

                      {member.contact.emails?.map((email) => {
                        const copyKey = `${member.id}:${email}`;
                        return (
                          <div className="faculty-contact-row" key={email}>
                            <div className="faculty-contact-item">
                              <Mail size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                              <a
                                href={`mailto:${email}`}
                                className="faculty-contact-link"
                                dir="ltr"
                              >
                                {email}
                              </a>
                            </div>
                            <button
                              type="button"
                              className="faculty-copy-btn"
                              onClick={() => handleCopyEmail(copyKey, email)}
                              aria-label={`Copy email ${email}`}
                            >
                              {copiedId === copyKey ? (
                                <>
                                  <Check size={13} aria-hidden="true" />
                                  <span>{FACULTY_PAGE_COPY.copiedEmail[lang]}</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} aria-hidden="true" />
                                  <span>{FACULTY_PAGE_COPY.copyEmail[lang]}</span>
                                </>
                              )}
                            </button>
                          </div>
                        );
                      })}

                      {member.contact.profileLinks && member.contact.profileLinks.length > 0 && (
                        <div className="faculty-profile-links">
                          {member.contact.profileLinks.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="faculty-profile-link"
                            >
                              <span>{link.label[lang]}</span>
                              <ExternalLink size={12} aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="page-section" style={{ paddingTop: 16 }}>
        <div className="join">
          <h2>{FACULTY_PAGE_COPY.collabBox.title[lang]}</h2>
          <p>{FACULTY_PAGE_COPY.collabBox.body[lang]}</p>
          <div className="btns">
            <a className="btn" href={`mailto:${HOME_CONTENT.contact.email}`}>
              {FACULTY_PAGE_COPY.collabBox.cta[lang]}
            </a>
            <button
              type="button"
              className="btn alt"
              onClick={() => onNavigateHome('events')}
            >
              {HOME_CONTENT.hero.secondaryCta[lang]}
            </button>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
