import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_META } from '../data/siteContent';
import { Lang, Page } from '../types/i18n';

interface HeaderProps {
  lang: Lang;
  page: Page;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onNavigateHomeSection: (sectionId?: string) => void;
  onNavigateFaculty: () => void;
  onNavigateBlog: () => void;
}

export function Header({
  lang,
  page,
  onToggleLang,
  onToggleTheme,
  onNavigateHomeSection,
  onNavigateFaculty,
  onNavigateBlog,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleHomeNav = (sectionId: string) => {
    setMenuOpen(false);
    onNavigateHomeSection(sectionId);
  };

  const handleFacultyNav = () => {
    setMenuOpen(false);
    onNavigateFaculty();
  };

  const handleBlogNav = () => {
    setMenuOpen(false);
    onNavigateBlog();
  };

  return (
    <header className="site-header">
      <div className="bar">
        <a
          className="logo"
          href="#top"
          aria-label={SITE_META.title[lang]}
          onClick={(e) => {
            e.preventDefault();
            handleHomeNav('top');
          }}
        >
          <svg className="mark" viewBox="0 0 48 48" aria-hidden="true">
            <g className="o">
              <ellipse cx="24" cy="24" rx="21" ry="8" />
              <ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(60 24 24)" />
              <ellipse cx="24" cy="24" rx="21" ry="8" transform="rotate(120 24 24)" />
            </g>
            <circle className="nu" cx="24" cy="24" r="5.5" />
            <circle className="el" cx="45" cy="24" r="2.8" />
            <circle className="el b" cx="13.5" cy="5.8" r="2.8" />
            <circle className="el" cx="13.5" cy="42.2" r="2.8" />
          </svg>
          <span className="wmbox">
            <span className="wm en">
              PHYS<i>//</i>SOC
            </span>
            <span className="wm fa" lang="fa">
              انجمن<i>//</i>فیزیک
            </span>
            <span className="sub en">{SITE_META.branch.en}</span>
            <span className="sub fa" lang="fa">
              {SITE_META.branch.fa}
            </span>
          </span>
        </a>

        <nav
          id="primary-navigation"
          className={`site-nav${menuOpen ? ' open' : ''}`}
          aria-label="Primary"
        >
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('about');
            }}
          >
            {SITE_META.nav.about[lang]}
          </a>
          <a
            href="#do"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('do');
            }}
          >
            {SITE_META.nav.activities[lang]}
          </a>
          <a
            href="#events"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('events');
            }}
          >
            {SITE_META.nav.events[lang]}
          </a>
          <button
            type="button"
            aria-current={page === 'faculty' ? 'page' : undefined}
            onClick={handleFacultyNav}
          >
            {SITE_META.nav.faculty[lang]}
          </button>
          <button
            type="button"
            aria-current={page === 'blog' ? 'page' : undefined}
            onClick={handleBlogNav}
          >
            {SITE_META.nav.blog[lang]}
          </button>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleHomeNav('contact');
            }}
          >
            {SITE_META.nav.contact[lang]}
          </a>
        </nav>

        <button
          className="chip icon"
          id="theme"
          type="button"
          aria-label="Toggle light and dark mode"
          onClick={onToggleTheme}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
          </svg>
        </button>

        <button
          className="chip"
          id="lang"
          type="button"
          aria-label="Switch language / تغییر زبان"
          onClick={onToggleLang}
        >
          {lang === 'fa' ? 'English' : 'فارسی'}
        </button>

        <button
          className="chip icon menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={
            menuOpen
              ? lang === 'fa'
                ? 'بستن منو'
                : 'Close navigation menu'
              : lang === 'fa'
                ? 'باز کردن منو'
                : 'Open navigation menu'
          }
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
