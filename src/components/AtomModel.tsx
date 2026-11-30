import { useCallback, useEffect, useRef, useState } from 'react';
import { HOME_CONTENT } from '../data/siteContent';
import { BilingualText, Lang } from '../types/i18n';

type ParticleKey = 'e1' | 'e2' | 'e3' | 'n';

interface ParticleRow {
  label: BilingualText;
  value: BilingualText;
}

interface ParticleInfo {
  title: BilingualText;
  rows: ParticleRow[];
  note: BilingualText;
}

const CH: BilingualText = {
  en: '−1.602×10⁻¹⁹ C',
  fa: '−۱٫۶۰۲×۱۰⁻¹⁹ C',
};
const MS: BilingualText = {
  en: '9.109×10⁻³¹ kg',
  fa: '۹٫۱۰۹×۱۰⁻³¹ kg',
};
const SZ: BilingualText = {
  en: '√3/2 ħ ≈ 0.866 ħ',
  fa: '√۳/۲ ħ ≈ ۰٫۸۶۶ ħ',
};
const UP: BilingualText = {
  en: '+½ (spin up ↑)',
  fa: '+۱/۲ (اسپین بالا ↑)',
};
const FINE: BilingualText = {
  en: 'Illustration only: real electrons are clouds of probability, not dots on rings.',
  fa: 'تصویر آموزشی: الکترون‌های واقعی ابرهای احتمال هستند، نه نقطه‌هایی روی مدار.',
};

const L = {
  orb: { en: 'Orbital', fa: 'اوربیتال' },
  spin: { en: 'Spin mₛ', fa: 'اسپین mₛ' },
  size: { en: 'Spin magnitude', fa: 'اندازه‌ی اسپین' },
  en: { en: 'Energy', fa: 'انرژی' },
  q: { en: 'Charge', fa: 'بار' },
  m: { en: 'Mass', fa: 'جرم' },
  comp: { en: 'Made of', fa: 'ساختار' },
  ns: { en: 'Nuclear spin', fa: 'اسپین هسته' },
  be: { en: 'Binding energy', fa: 'انرژی بستگی' },
  r: { en: 'Radius', fa: 'شعاع' },
};

function makeElectron(
  title: BilingualText,
  orb: BilingualText,
  spin: BilingualText,
  energy: BilingualText,
  note: BilingualText
): ParticleInfo {
  return {
    title,
    note,
    rows: [
      { label: L.orb, value: orb },
      { label: L.spin, value: spin },
      { label: L.size, value: SZ },
      { label: L.en, value: energy },
      { label: L.q, value: CH },
      { label: L.m, value: MS },
    ],
  };
}

const PARTICLE_DATA: Record<ParticleKey, ParticleInfo> = {
  e1: makeElectron(
    { en: 'Electron 1: valence electron', fa: 'الکترون ۱: الکترون ظرفیت' },
    { en: '2s (n = 2, l = 0)', fa: '2s (n = ۲، l = ۰)' },
    UP,
    {
      en: '≈ −5.39 eV (lithium’s first ionization energy)',
      fa: '≈ −۵٫۳۹ eV (اولین انرژی یونش لیتیم)',
    },
    {
      en: 'The outermost electron. It takes part in chemistry and is the easiest one to remove.',
      fa: 'بیرونی‌ترین الکترون. همین الکترون در واکنش‌های شیمیایی شرکت می‌کند و جدا کردنش از همه آسان‌تر است.',
    }
  ),
  e2: makeElectron(
    { en: 'Electron 2: inner electron', fa: 'الکترون ۲: الکترون درونی' },
    { en: '1s (n = 1, l = 0)', fa: '1s (n = ۱، l = ۰)' },
    UP,
    {
      en: '≈ −67 eV (Hartree–Fock orbital energy)',
      fa: '≈ −۶۷ eV (انرژی اوربیتال هارتری–فاک)',
    },
    {
      en: 'Pauli exclusion principle: two electrons in the same orbital must have opposite spins, so this one points up and its partner points down.',
      fa: 'اصل طرد پاولی: دو الکترون در یک اوربیتال باید اسپین مخالف داشته باشند؛ پس این الکترون اسپین بالا و شریکش اسپین پایین دارد.',
    }
  ),
  e3: makeElectron(
    { en: 'Electron 3: inner electron', fa: 'الکترون ۳: الکترون درونی' },
    { en: '1s (n = 1, l = 0)', fa: '1s (n = ۱، l = ۰)' },
    { en: '−½ (spin down ↓)', fa: '−۱/۲ (اسپین پایین ↓)' },
    {
      en: '≈ −67 eV (Hartree–Fock orbital energy)',
      fa: '≈ −۶۷ eV (انرژی اوربیتال هارتری–فاک)',
    },
    {
      en: 'The partner of electron 2. The Pauli exclusion principle forces the two 1s electrons to have opposite spins.',
      fa: 'شریک الکترون ۲. اصل طرد پاولی دو الکترون 1s را مجبور می‌کند اسپین مخالف داشته باشند.',
    }
  ),
  n: {
    title: { en: 'Nucleus: lithium-7', fa: 'هسته: لیتیم-۷' },
    rows: [
      { label: L.comp, value: { en: '3 protons + 4 neutrons', fa: '۳ پروتون + ۴ نوترون' } },
      { label: L.q, value: { en: '+3e ≈ +4.81×10⁻¹⁹ C', fa: '+۳e ≈ +۴٫۸۱×۱۰⁻¹⁹ C' } },
      { label: L.ns, value: { en: 'I = 3/2', fa: 'I = ۳/۲' } },
      {
        label: L.be,
        value: {
          en: '≈ 39.2 MeV (≈ 5.6 MeV per nucleon)',
          fa: '≈ ۳۹٫۲ MeV (≈ ۵٫۶ MeV به‌ازای هر نوکلئون)',
        },
      },
      { label: L.r, value: { en: '≈ 2.4 fm', fa: '≈ ۲٫۴ fm' } },
    ],
    note: {
      en: 'Over 99.9% of the atom’s mass sits in a nucleus tens of thousands of times smaller than the atom itself.',
      fa: 'بیش از ۹۹٫۹٪ جرم اتم در هسته‌ای است که ده‌ها هزار برابر کوچک‌تر از خود اتم است.',
    },
  },
};

interface AtomModelProps {
  lang: Lang;
}

export function AtomModel({ lang }: AtomModelProps) {
  const [selected, setSelected] = useState<ParticleKey | null>(null);
  const popRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Record<ParticleKey, HTMLButtonElement | null>>({
    e1: null,
    e2: null,
    e3: null,
    n: null,
  });
  const aboveRef = useRef(false);

  const close = useCallback((returnFocus = false) => {
    setSelected((prev) => {
      if (returnFocus && prev) {
        window.requestAnimationFrame(() => buttonRefs.current[prev]?.focus());
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!selected) return;

    let rafId = 0;

    const place = () => {
      const target = buttonRefs.current[selected];
      const pop = popRef.current;
      if (!target || !pop) return;
      const b = target.getBoundingClientRect();
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const vw = document.documentElement.clientWidth;
      const x = Math.max(8, Math.min(vw - w - 8, cx - w / 2));
      const y = Math.max(8, aboveRef.current ? cy - h - 18 : cy + 18);
      pop.style.transform = `translate(${x}px, ${y}px)`;
    };

    const loop = () => {
      place();
      rafId = window.requestAnimationFrame(loop);
    };

    place();
    rafId = window.requestAnimationFrame(loop);

    const onDocClick = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        close(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close(true);
      }
    };

    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, close, lang]);

  const toggleParticle = (key: ParticleKey, e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (selected === key) {
      close(false);
      return;
    }
    const b = e.currentTarget.getBoundingClientRect();
    aboveRef.current = b.top + b.height / 2 > window.innerHeight * 0.55;
    setSelected(key);
  };

  const activeInfo = selected ? PARTICLE_DATA[selected] : null;

  return (
    <div className="atomwrap">
      <div className="atom" role="group" aria-label="Lithium atom model">
        <div className="ring" />
        <div className="ring r2" />
        <div className="ring r3" />

        <div className="path p1">
          <div className="pin">
            <button
              ref={(el) => {
                buttonRefs.current.e1 = el;
              }}
              type="button"
              className={`e${selected === 'e1' ? ' sel' : ''}`}
              aria-label="Electron 1"
              aria-expanded={selected === 'e1'}
              onClick={(e) => toggleParticle('e1', e)}
            />
          </div>
        </div>

        <div className="path p2">
          <div className="pin">
            <button
              ref={(el) => {
                buttonRefs.current.e2 = el;
              }}
              type="button"
              className={`e alt${selected === 'e2' ? ' sel' : ''}`}
              aria-label="Electron 2"
              aria-expanded={selected === 'e2'}
              onClick={(e) => toggleParticle('e2', e)}
            />
          </div>
        </div>

        <div className="path p3">
          <div className="pin">
            <button
              ref={(el) => {
                buttonRefs.current.e3 = el;
              }}
              type="button"
              className={`e${selected === 'e3' ? ' sel' : ''}`}
              aria-label="Electron 3"
              aria-expanded={selected === 'e3'}
              onClick={(e) => toggleParticle('e3', e)}
            />
          </div>
        </div>

        <button
          ref={(el) => {
            buttonRefs.current.n = el;
          }}
          type="button"
          className={`nucleus${selected === 'n' ? ' sel' : ''}`}
          aria-label="Nucleus"
          aria-expanded={selected === 'n'}
          onClick={(e) => toggleParticle('n', e)}
        />
      </div>

      <p className="hint">{HOME_CONTENT.hero.atomHint[lang]}</p>

      {activeInfo && (
        <div
          ref={popRef}
          className="pop"
          role="dialog"
          aria-labelledby="pop-t"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="x"
            type="button"
            aria-label="Close"
            onClick={() => close(true)}
          >
            ×
          </button>
          <div className="pt" id="pop-t">
            {activeInfo.title[lang]}
          </div>
          <div>
            {activeInfo.rows.map((row, idx) => (
              <p className="row" key={idx}>
                <b>{row.label[lang]}</b> <bdi>{row.value[lang]}</bdi>
              </p>
            ))}
            <p className="note">{activeInfo.note[lang]}</p>
            <p className="fine">{FINE[lang]}</p>
          </div>
        </div>
      )}
    </div>
  );
}
