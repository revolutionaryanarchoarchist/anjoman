import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_META } from '../data/siteContent';
import { Lang, Page, Theme } from '../types/i18n';

interface HeaderProps {
  lang: Lang;
  theme: Theme;
  page: Page;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onNavigateHomeSection: (sectionId?: string) => void;
  onNavigateFaculty: () => void;
  onNavigateBlog: () => void;
}

const BRAND_LOGOS: Record<Lang, Record<Theme, string>> = {
  en: {
    light: './assets/aistudio/english_light_324da8b8.png',
    dark: './assets/aistudio/english_dark_9da5815e.png',
  },
  fa: {
    light: './assets/aistudio/persian_light_2bed475b.png',
    dark: './assets/aistudio/persian_dark_7e1f3844.png',
  },
};

export function Header({
  lang,
  theme,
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
          <img
            className={`brand-logo-img ${lang === 'fa' ? 'is-fa' : 'is-en'}`}
            src={BRAND_LOGOS[lang][theme]}
            alt={SITE_META.title[lang]}
            decoding="async"
          />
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
