import { useCallback, useEffect, useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { BendingGridCanvas } from './components/BendingGridCanvas';
import { BlogPage } from './components/BlogPage';
import { FacultyPage } from './components/FacultyPage';
import { GameOfLifePage } from './components/GameOfLifePage';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { BLOG_POSTS, BlogPost } from './data/blog';
import { HOME_CONTENT, SITE_META } from './data/siteContent';
import { fetchLiveContent } from './services/contentStore';
import { EventItem, Lang, Page, Theme } from './types/i18n';

function getInitialLang(): Lang {
  try {
    return window.localStorage.getItem('lang') === 'en' ? 'en' : 'fa';
  } catch {
    return 'fa';
  }
}

function getInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'light';
}

function getInitialPage(): Page {
  if (typeof window !== 'undefined') {
    const hash = window.location.hash.toLowerCase();
    if (hash === '#/faculty' || hash === '#faculty') {
      return 'faculty';
    }
    if (hash === '#/blog' || hash === '#blog') {
      return 'blog';
    }
    if (hash === '#/admin' || hash === '#admin') {
      return 'admin';
    }
    if (hash === '#/life' || hash === '#life') {
      return 'life';
    }
  }
  return 'home';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [page, setPage] = useState<Page>(getInitialPage);

  const [events, setEvents] = useState<EventItem[]>(HOME_CONTENT.events.items);
  const [posts, setPosts] = useState<BlogPost[]>(BLOG_POSTS);
  const [backendAvailable, setBackendAvailable] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchLiveContent().then((data) => {
      if (!active) return;
      setEvents(data.events);
      setPosts(data.posts);
      setBackendAvailable(data.backendAvailable);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'fa' ? 'rtl' : 'ltr';
    if (page === 'faculty') {
      document.title =
        lang === 'fa'
          ? 'اعضای هیئت علمی | انجمن فیزیک زروان'
          : 'Faculty | Zarvan Physics Society';
    } else if (page === 'blog') {
      document.title =
        lang === 'fa' ? 'وبلاگ | انجمن فیزیک زروان' : 'Blog | Zarvan Physics Society';
    } else if (page === 'admin') {
      document.title =
        lang === 'fa' ? 'مدیریت | انجمن فیزیک زروان' : 'Admin | Zarvan Physics Society';
    } else if (page === 'life') {
      document.title =
        lang === 'fa'
          ? 'بازی زندگی کانوی | انجمن فیزیک زروان'
          : "Conway's Game of Life | Zarvan Physics Society";
    } else {
      document.title = SITE_META.title[lang];
    }
    try {
      window.localStorage.setItem('lang', lang);
    } catch {
      // ignore storage access issues
    }
  }, [lang, page]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // ignore storage access issues
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#/faculty' || hash === '#faculty') {
        setPage('faculty');
      } else if (hash === '#/blog' || hash === '#blog') {
        setPage('blog');
      } else if (hash === '#/admin' || hash === '#admin') {
        setPage('admin');
      } else if (hash === '#/life' || hash === '#life') {
        setPage('life');
      } else {
        setPage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleNavigateFaculty = useCallback(() => {
    setPage('faculty');
    if (window.location.hash !== '#/faculty') {
      window.history.pushState(null, '', '#/faculty');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateBlog = useCallback(() => {
    setPage('blog');
    if (window.location.hash !== '#/blog') {
      window.history.pushState(null, '', '#/blog');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateAdmin = useCallback(() => {
    setPage('admin');
    if (window.location.hash !== '#/admin') {
      window.history.pushState(null, '', '#/admin');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateLife = useCallback(() => {
    setPage('life');
    if (window.location.hash !== '#/life') {
      window.history.pushState(null, '', '#/life');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHomeSection = useCallback(
    (sectionId?: string) => {
      const wasSubpage = page !== 'home';
      setPage('home');
      const targetHash = sectionId && sectionId !== 'top' ? `#${sectionId}` : '#top';
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }

      const scrollToTarget = () => {
        if (!sectionId || sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      };

      if (wasSubpage) {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(scrollToTarget);
        });
      } else {
        scrollToTarget();
      }
    },
    [page]
  );

  const handleContentChange = useCallback(
    (nextEvents: EventItem[], nextPosts: BlogPost[]) => {
      setEvents(nextEvents);
      setPosts(nextPosts);
    },
    []
  );

  return (
    <>
      <BendingGridCanvas theme={theme} />

      <Header
        lang={lang}
        theme={theme}
        page={page}
        onToggleLang={handleToggleLang}
        onToggleTheme={handleToggleTheme}
        onNavigateHomeSection={handleNavigateHomeSection}
        onNavigateFaculty={handleNavigateFaculty}
        onNavigateBlog={handleNavigateBlog}
      />

      <main id="top" className={page === 'life' ? 'life-main' : undefined}>
        {page === 'faculty' ? (
          <FacultyPage lang={lang} onNavigateHome={handleNavigateHomeSection} />
        ) : page === 'blog' ? (
          <BlogPage
            lang={lang}
            posts={posts}
            onNavigateHome={handleNavigateHomeSection}
          />
        ) : page === 'admin' ? (
          <AdminPage
            lang={lang}
            events={events}
            posts={posts}
            backendAvailable={backendAvailable}
            adminToken={adminToken}
            onTokenChange={setAdminToken}
            onContentChange={handleContentChange}
            onNavigateHome={handleNavigateHomeSection}
          />
        ) : page === 'life' ? (
          <GameOfLifePage
            lang={lang}
            theme={theme}
            onNavigateHome={handleNavigateHomeSection}
          />
        ) : (
          <HomePage
            lang={lang}
            events={events}
            onNavigateFaculty={handleNavigateFaculty}
          />
        )}
      </main>

      {page !== 'life' && (
        <footer className="site-footer">
          <span>{SITE_META.footer[lang]}</span>
          <div className="footer-links">
            {page !== 'home' && (
              <button
                type="button"
                className="faculty-back"
                style={{ marginBottom: 0 }}
                onClick={() => handleNavigateHomeSection('top')}
              >
                {lang === 'fa' ? 'صفحه‌ی اصلی' : 'Home'}
              </button>
            )}
            {page !== 'faculty' && (
              <button
                type="button"
                className="faculty-back"
                style={{ marginBottom: 0 }}
                onClick={handleNavigateFaculty}
              >
                {lang === 'fa' ? 'اعضای هیئت علمی' : 'Faculty Directory'}
              </button>
            )}
            {page !== 'blog' && (
              <button
                type="button"
                className="faculty-back"
                style={{ marginBottom: 0 }}
                onClick={handleNavigateBlog}
              >
                {SITE_META.nav.blog[lang]}
              </button>
            )}
            <button
              type="button"
              className="faculty-back"
              style={{ marginBottom: 0 }}
              onClick={handleNavigateLife}
            >
              {lang === 'fa' ? 'بازی زندگی کانوی' : 'Game of Life'}
            </button>
            {page !== 'admin' && (
              <button
                type="button"
                className="faculty-back"
                style={{ marginBottom: 0 }}
                onClick={handleNavigateAdmin}
              >
                {lang === 'fa' ? 'مدیریت' : 'Admin'}
              </button>
            )}
          </div>
        </footer>
      )}
    </>
  );
}
