import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, Send } from 'lucide-react';
import { HOME_CONTENT } from '../data/siteContent';
import { EventItem, Lang } from '../types/i18n';
import { GravitySandbox } from './GravitySandbox';

interface HomePageProps {
  lang: Lang;
  events: EventItem[];
  onNavigateFaculty: () => void;
}

export function HomePage({ lang, events, onNavigateFaculty }: HomePageProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API may be unavailable; direct links remain active
    }
  };

  return (
    <>
      <section className="page-section hero">
        <div>
          <h1>{HOME_CONTENT.hero.title[lang]}</h1>
          <p className="lead">{HOME_CONTENT.hero.lead[lang]}</p>
          <div className="btns">
            <a className="btn" href="#contact">
              {HOME_CONTENT.hero.primaryCta[lang]}
            </a>
            <a className="btn alt" href="#events">
              {HOME_CONTENT.hero.secondaryCta[lang]}
            </a>
            <button
              type="button"
              className="btn alt"
              onClick={onNavigateFaculty}
            >
              {lang === 'fa' ? 'آشنایی با هیئت علمی' : 'Meet the faculty'}
            </button>
          </div>
        </div>
        <GravitySandbox lang={lang} />
      </section>

      <section className="page-section" id="about">
        <h2>{HOME_CONTENT.about.title[lang]}</h2>
        {HOME_CONTENT.about.paragraphs.map((p, idx) => (
          <p key={idx}>{p[lang]}</p>
        ))}
      </section>

      <section className="page-section" id="do">
        <h2>{HOME_CONTENT.activities.title[lang]}</h2>
        <div className="grid">
          {HOME_CONTENT.activities.cards.map((card, idx) => (
            <div className="card" key={idx}>
              <h3>{card.title[lang]}</h3>
              <p>{card.body[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-section" id="events">
        <h2>{HOME_CONTENT.events.title[lang]}</h2>
        {events.length === 0 ? (
          <p className="lead" style={{ marginBottom: 0 }}>
            {HOME_CONTENT.events.empty[lang]}
          </p>
        ) : (
          events.map((ev) => (
            <div className="event" key={ev.id}>
              <time>{ev.date[lang]}</time>
              <div>
                <h3>{ev.title[lang]}</h3>
                <p>{ev.body[lang]}</p>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="page-section" id="telegram">
        <div className="join telegram-banner">
          <div className="telegram-banner-head">
            <div className="telegram-icon-box" aria-hidden="true">
              <Send size={22} />
            </div>
            <div>
              <h2 style={{ marginBottom: 8 }}>{HOME_CONTENT.telegramChannel.title[lang]}</h2>
              <p style={{ marginBottom: 0, color: 'var(--dim)' }}>
                {HOME_CONTENT.telegramChannel.subtitle[lang]}
              </p>
            </div>
          </div>

          <div className="telegram-highlights">
            {HOME_CONTENT.telegramChannel.highlights.map((item, idx) => (
              <span key={idx}>
                {idx > 0 && (
                  <span aria-hidden="true" className="telegram-sep">
                    ·
                  </span>
                )}
                <span>{item[lang]}</span>
              </span>
            ))}
          </div>

          <div className="telegram-actions">
            <div className="channel-handle-box">
              <a
                href={HOME_CONTENT.telegramChannel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="channel-handle-link"
                dir="ltr"
              >
                {HOME_CONTENT.telegramChannel.handle}
              </a>
              <button
                type="button"
                className="faculty-copy-btn"
                onClick={() =>
                  handleCopy('channel', HOME_CONTENT.telegramChannel.handle)
                }
                aria-label={`Copy ${HOME_CONTENT.telegramChannel.handle}`}
              >
                {copiedKey === 'channel' ? (
                  <>
                    <Check size={13} aria-hidden="true" />
                    <span>{HOME_CONTENT.contact.copied[lang]}</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} aria-hidden="true" />
                    <span>{HOME_CONTENT.contact.copy[lang]}</span>
                  </>
                )}
              </button>
            </div>

            <a
              className="btn"
              href={HOME_CONTENT.telegramChannel.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Send size={16} aria-hidden="true" />
              <span>{HOME_CONTENT.telegramChannel.openCta[lang]}</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section className="page-section" id="contact">
        <h2>{HOME_CONTENT.contact.title[lang]}</h2>
        <p className="contact-intro">{HOME_CONTENT.contact.subtitle[lang]}</p>

        <div className="contact-grid">
          <div className="card contact-card">
            <div className="contact-card-head">
              <div className="contact-icon-box" aria-hidden="true">
                <Send size={18} />
              </div>
              <h3 style={{ margin: 0 }}>{HOME_CONTENT.contact.telegram.label[lang]}</h3>
            </div>
            <p>{HOME_CONTENT.contact.telegram.description[lang]}</p>

            <div className="contact-card-meta">
              <div className="faculty-contact-row">
                <a
                  href={HOME_CONTENT.contact.telegram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="faculty-contact-link"
                  dir="ltr"
                >
                  {HOME_CONTENT.contact.telegram.handle}
                </a>
                <button
                  type="button"
                  className="faculty-copy-btn"
                  onClick={() =>
                    handleCopy('tg-contact', HOME_CONTENT.contact.telegram.handle)
                  }
                  aria-label={`Copy ${HOME_CONTENT.contact.telegram.handle}`}
                >
                  {copiedKey === 'tg-contact' ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>{HOME_CONTENT.contact.copied[lang]}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>{HOME_CONTENT.contact.copy[lang]}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="btns" style={{ marginTop: 14 }}>
                <a
                  className="btn"
                  href={HOME_CONTENT.contact.telegram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Send size={15} aria-hidden="true" />
                  <span>{HOME_CONTENT.contact.telegram.cta[lang]}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="card contact-card">
            <div className="contact-card-head">
              <div className="contact-icon-box" aria-hidden="true">
                <Mail size={18} />
              </div>
              <h3 style={{ margin: 0 }}>{HOME_CONTENT.contact.emailCard.label[lang]}</h3>
            </div>
            <p>{HOME_CONTENT.contact.emailCard.description[lang]}</p>

            <div className="contact-card-meta">
              <div className="faculty-contact-row">
                <a
                  href={`mailto:${HOME_CONTENT.contact.email}`}
                  className="faculty-contact-link"
                  dir="ltr"
                >
                  {HOME_CONTENT.contact.email}
                </a>
                <button
                  type="button"
                  className="faculty-copy-btn"
                  onClick={() => handleCopy('email', HOME_CONTENT.contact.email)}
                  aria-label={`Copy ${HOME_CONTENT.contact.email}`}
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>{HOME_CONTENT.contact.copied[lang]}</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>{HOME_CONTENT.contact.copy[lang]}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="btns" style={{ marginTop: 14 }}>
                <a className="btn alt" href={`mailto:${HOME_CONTENT.contact.email}`}>
                  <Mail size={15} aria-hidden="true" />
                  <span>{HOME_CONTENT.contact.emailCard.cta[lang]}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
