import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { HOME_CONTENT } from '../data/siteContent';
import { BilingualText, Lang } from '../types/i18n';
import { setGravityWells } from '../utils/gravityWells';

export type PresetKey = 'figure8' | 'binary' | 'chaos' | 'lagrange';

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  m: number;
  r: number;
  colorKey: 'accent' | 'accent2' | 'ink';
  trail: Array<{ x: number; y: number }>;
}

interface DragState {
  active: boolean;
  startClientX: number;
  startClientY: number;
  curClientX: number;
  curClientY: number;
}

interface Palette {
  ink: string;
  dim: string;
  accent: string;
  accent2: string;
  line: string;
}

const G_CONST = 1.0;
const SOFTENING_SQ = 0.0035;
const WORLD_RADIUS = 1.25;
const MAX_TRAIL = 220;
const MAX_BODIES = 18;

const PRESET_OPTIONS: Array<{
  key: PresetKey;
  label: BilingualText;
}> = [
  {
    key: 'figure8',
    label: { en: 'Figure-8', fa: 'مدار ۸' },
  },
  {
    key: 'binary',
    label: { en: 'Binary Star', fa: 'ستاره‌ی دوتایی' },
  },
  {
    key: 'chaos',
    label: { en: '3-Body Chaos', fa: 'آشوب سه‌جسمی' },
  },
  {
    key: 'lagrange',
    label: { en: 'Lagrange', fa: 'لاگرانژ' },
  },
];

function createPresetBodies(preset: PresetKey): Body[] {
  if (preset === 'figure8') {
    return [
      {
        x: 0.97000436,
        y: -0.24308753,
        vx: 0.466203685,
        vy: 0.43236573,
        m: 1,
        r: 7.5,
        colorKey: 'accent',
        trail: [],
      },
      {
        x: -0.97000436,
        y: 0.24308753,
        vx: 0.466203685,
        vy: 0.43236573,
        m: 1,
        r: 7.5,
        colorKey: 'accent2',
        trail: [],
      },
      {
        x: 0,
        y: 0,
        vx: -0.93240737,
        vy: -0.86473146,
        m: 1,
        r: 7.5,
        colorKey: 'ink',
        trail: [],
      },
    ];
  }

  if (preset === 'binary') {
    const mStar = 1.25;
    const sepHalf = 0.24;
    const vStar = Math.sqrt(mStar / (4 * sepHalf));
    return [
      {
        x: -sepHalf,
        y: 0,
        vx: 0,
        vy: -vStar,
        m: mStar,
        r: 10,
        colorKey: 'accent',
        trail: [],
      },
      {
        x: sepHalf,
        y: 0,
        vx: 0,
        vy: vStar,
        m: mStar,
        r: 10,
        colorKey: 'accent2',
        trail: [],
      },
      {
        x: 0,
        y: 1.28,
        vx: -Math.sqrt((2 * mStar) / 1.28),
        vy: 0,
        m: 0.015,
        r: 5.5,
        colorKey: 'ink',
        trail: [],
      },
    ];
  }

  if (preset === 'chaos') {
    return [
      {
        x: -1.1,
        y: -0.45,
        vx: 0.42,
        vy: 0.54,
        m: 1.0,
        r: 8,
        colorKey: 'accent',
        trail: [],
      },
      {
        x: 1.1,
        y: -0.45,
        vx: 0.24,
        vy: -0.62,
        m: 1.0,
        r: 8,
        colorKey: 'accent2',
        trail: [],
      },
      {
        x: 0,
        y: 0.9,
        vx: -0.66,
        vy: 0.08,
        m: 1.0,
        r: 8,
        colorKey: 'ink',
        trail: [],
      },
    ];
  }

  const vOrb = Math.sqrt(1 / Math.sqrt(3));
  const rL = 0.95;
  const s3 = Math.sqrt(3);
  return [
    {
      x: rL,
      y: 0,
      vx: 0,
      vy: vOrb,
      m: 1.0,
      r: 8,
      colorKey: 'accent',
      trail: [],
    },
    {
      x: -rL * 0.5,
      y: (rL * s3) / 2,
      vx: (-vOrb * s3) / 2,
      vy: -vOrb * 0.5,
      m: 1.0,
      r: 8,
      colorKey: 'accent2',
      trail: [],
    },
    {
      x: -rL * 0.5,
      y: (-rL * s3) / 2,
      vx: (vOrb * s3) / 2,
      vy: -vOrb * 0.5,
      m: 1.0,
      r: 8,
      colorKey: 'ink',
      trail: [],
    },
  ];
}

function computeAccelerations(bodies: Array<Pick<Body, 'x' | 'y' | 'm'>>) {
  const acc = bodies.map(() => ({ ax: 0, ay: 0 }));
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const dx = bodies[j].x - bodies[i].x;
      const dy = bodies[j].y - bodies[i].y;
      const r2 = dx * dx + dy * dy + SOFTENING_SQ;
      const invDist3 = G_CONST / (r2 * Math.sqrt(r2));
      const fx = dx * invDist3;
      const fy = dy * invDist3;
      acc[i].ax += fx * bodies[j].m;
      acc[i].ay += fy * bodies[j].m;
      acc[j].ax -= fx * bodies[i].m;
      acc[j].ay -= fy * bodies[i].m;
    }
  }
  return acc;
}

function stepVerlet(bodies: Body[], dt: number) {
  const a0 = computeAccelerations(bodies);
  for (let i = 0; i < bodies.length; i++) {
    bodies[i].x += bodies[i].vx * dt + 0.5 * a0[i].ax * dt * dt;
    bodies[i].y += bodies[i].vy * dt + 0.5 * a0[i].ay * dt * dt;
  }
  const a1 = computeAccelerations(bodies);
  for (let i = 0; i < bodies.length; i++) {
    bodies[i].vx += 0.5 * (a0[i].ax + a1[i].ax) * dt;
    bodies[i].vy += 0.5 * (a0[i].ay + a1[i].ay) * dt;
  }
}

function computeTotalEnergy(bodies: Body[]): number {
  let kinetic = 0;
  let potential = 0;
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    kinetic += 0.5 * b.m * (b.vx * b.vx + b.vy * b.vy);
    for (let j = i + 1; j < bodies.length; j++) {
      const dx = bodies[j].x - b.x;
      const dy = bodies[j].y - b.y;
      const r = Math.sqrt(dx * dx + dy * dy + SOFTENING_SQ);
      potential -= (G_CONST * b.m * bodies[j].m) / r;
    }
  }
  return kinetic + potential;
}

function formatNum(value: string, lang: Lang): string {
  if (lang !== 'fa') return value;
  const map: Record<string, string> = {
    '0': '۰',
    '1': '۱',
    '2': '۲',
    '3': '۳',
    '4': '۴',
    '5': '۵',
    '6': '۶',
    '7': '۷',
    '8': '۸',
    '9': '۹',
    '.': '٫',
    '-': '−',
  };
  return value.replace(/[0-9.\-]/g, (ch) => map[ch] ?? ch);
}

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  return {
    ink: cs.getPropertyValue('--ink').trim() || '#15203b',
    dim: cs.getPropertyValue('--dim').trim() || '#55617f',
    accent: cs.getPropertyValue('--accent').trim() || '#2f5bea',
    accent2: cs.getPropertyValue('--accent2').trim() || '#0e9aa7',
    line: cs.getPropertyValue('--line').trim() || '#dde3f0',
  };
}

function hexToRgb(color: string): string {
  const c = color.trim();
  if (c.startsWith('#')) {
    const hex =
      c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return `${r},${g},${b}`;
    }
  }
  return '47,91,234';
}

interface GravitySandboxProps {
  lang: Lang;
}

export function GravitySandbox({ lang }: GravitySandboxProps) {
  const [preset, setPreset] = useState<PresetKey>('figure8');
  const [running, setRunning] = useState(() => {
    if (typeof window === 'undefined') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [speed, setSpeed] = useState(1.0);
  const [stats, setStats] = useState({ count: 3, energy: -1.29 });

  const fullscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bodiesRef = useRef<Body[]>(createPresetBodies('figure8'));
  const runningRef = useRef(running);
  const speedRef = useRef(speed);
  const dragRef = useRef<DragState>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    curClientX: 0,
    curClientY: 0,
  });
  const frameTickRef = useRef(0);

  useEffect(() => {
    runningRef.current = running;
  }, [running]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const getCoordinateTransform = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) {
      return {
        originX: window.innerWidth * 0.5,
        originY: window.innerHeight * 0.4,
        scale: 130,
      };
    }
    const rect = stage.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) / (2 * WORLD_RADIUS);
    return {
      originX: rect.left + rect.width / 2,
      originY: rect.top + rect.height / 2,
      scale: Math.max(85, scale),
    };
  }, []);

  const loadPreset = useCallback((nextPreset: PresetKey) => {
    setPreset(nextPreset);
    const fresh = createPresetBodies(nextPreset);
    bodiesRef.current = fresh;
    setStats({
      count: fresh.length,
      energy: computeTotalEnergy(fresh),
    });
  }, []);

  const handleReset = useCallback(() => {
    const fresh = createPresetBodies(preset);
    bodiesRef.current = fresh;
    setStats({
      count: fresh.length,
      energy: computeTotalEnergy(fresh),
    });
  }, [preset]);

  useEffect(() => {
    const canvas = fullscreenCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let vw = 0;
    let vh = 0;
    let dpr = 1;
    let rafId = 0;
    let palette = readPalette();

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      palette = readPalette();
    };

    const colorForKey = (key: Body['colorKey']) => {
      if (key === 'accent') return palette.accent;
      if (key === 'accent2') return palette.accent2;
      return palette.ink;
    };

    const drawScene = () => {
      ctx.clearRect(0, 0, vw, vh);
      const { originX, originY, scale } = getCoordinateTransform();

      const toScreen = (wx: number, wy: number) => ({
        sx: originX + wx * scale,
        sy: originY - wy * scale,
      });

      const toWorld = (sx: number, sy: number) => ({
        wx: (sx - originX) / scale,
        wy: (originY - sy) / scale,
      });

      // Faint orbital origin anchor crosshair aligned with the hero stage
      ctx.save();
      ctx.strokeStyle = palette.line;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.arc(originX, originY, 1.1 * scale, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(originX - 9, originY);
      ctx.lineTo(originX + 9, originY);
      ctx.moveTo(originX, originY - 9);
      ctx.lineTo(originX, originY + 9);
      ctx.stroke();
      ctx.restore();

      const bodies = bodiesRef.current;

      // Update shared gravity wells so orbital bodies bend the background grid across the whole page
      const wells = [];
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        const pos = toScreen(b.x, b.y);
        wells.push({ x: pos.sx, y: pos.sy, m: b.m });
      }
      setGravityWells(wells, runningRef.current);

      // Luminous trails anywhere across the screen
      for (const b of bodies) {
        if (b.trail.length < 2) continue;
        const rgb = hexToRgb(colorForKey(b.colorKey));
        for (let i = 1; i < b.trail.length; i++) {
          const t = i / b.trail.length;
          const p0 = toScreen(b.trail[i - 1].x, b.trail[i - 1].y);
          const p1 = toScreen(b.trail[i].x, b.trail[i].y);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.strokeStyle = `rgba(${rgb},${(t * 0.72).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.1, b.r * 0.42 * t);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // Gravity halos & solid body cores
      for (const b of bodies) {
        const { sx, sy } = toScreen(b.x, b.y);
        const col = colorForKey(b.colorKey);
        const rgb = hexToRgb(col);

        const halo = ctx.createRadialGradient(sx, sy, b.r * 0.4, sx, sy, b.r * 3.2);
        halo.addColorStop(0, `rgba(${rgb},0.3)`);
        halo.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, b.r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx, sy, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Live drag-to-launch aiming vector + trajectory forecast across the entire page
      const drag = dragRef.current;
      if (drag.active) {
        const spawn = toWorld(drag.startClientX, drag.startClientY);
        const dxScreen = drag.curClientX - drag.startClientX;
        const dyScreen = drag.curClientY - drag.startClientY;
        const dist = Math.hypot(dxScreen, dyScreen);

        let vx = 0;
        let vy = 0;
        if (dist < 6) {
          const r = Math.hypot(spawn.wx, spawn.wy);
          const totalM = bodies.reduce((s, item) => s + item.m, 0);
          const vMag = r > 0.15 ? Math.sqrt((G_CONST * totalM * 0.55) / r) : 0.8;
          if (r > 0.05) {
            vx = (-spawn.wy / r) * vMag;
            vy = (spawn.wx / r) * vMag;
          } else {
            vx = 0.7;
            vy = 0;
          }
        } else {
          const velScale = 0.015;
          vx = dxScreen * velScale;
          vy = -dyScreen * velScale;
        }

        const simClone: Body[] = [
          ...bodies.map((b) => ({ ...b, trail: [] })),
          {
            x: spawn.wx,
            y: spawn.wy,
            vx,
            vy,
            m: 0.03,
            r: 4.5,
            colorKey: 'accent2',
            trail: [],
          },
        ];

        ctx.save();
        ctx.beginPath();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = palette.accent2;
        ctx.lineWidth = 1.7;
        ctx.moveTo(drag.startClientX, drag.startClientY);
        for (let step = 0; step < 110; step++) {
          stepVerlet(simClone, 0.014);
          const testBody = simClone[simClone.length - 1];
          const p = toScreen(testBody.x, testBody.y);
          ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
        ctx.restore();

        const arrowEnd = toScreen(spawn.wx + vx * 0.5, spawn.wy + vy * 0.5);
        ctx.save();
        ctx.strokeStyle = palette.accent;
        ctx.fillStyle = palette.accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(drag.startClientX, drag.startClientY);
        ctx.lineTo(arrowEnd.sx, arrowEnd.sy);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(drag.startClientX, drag.startClientY, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const tick = () => {
      if (runningRef.current) {
        const bodies = bodiesRef.current;
        const subSteps = 5;
        const dt = (0.016 * speedRef.current) / subSteps;

        for (let s = 0; s < subSteps; s++) {
          stepVerlet(bodies, dt);
        }

        for (let i = 0; i < bodies.length; i++) {
          const b = bodies[i];
          const last = b.trail[b.trail.length - 1];
          if (!last || Math.hypot(b.x - last.x, b.y - last.y) > 0.014) {
            b.trail.push({ x: b.x, y: b.y });
            if (b.trail.length > MAX_TRAIL) {
              b.trail.shift();
            }
          }
        }

        // Allow bodies to travel widely across the whole screen and return on huge ellipses;
        // prune only user-launched particles escaping far beyond viewport scale.
        if (bodies.length > 3) {
          for (let i = bodies.length - 1; i >= 3; i--) {
            const b = bodies[i];
            const dist = Math.hypot(b.x, b.y);
            const radialOut = b.x * b.vx + b.y * b.vy > 0;
            if (dist > 14 && radialOut) {
              bodies.splice(i, 1);
            }
          }
        }

        frameTickRef.current += 1;
        if (frameTickRef.current % 15 === 0) {
          setStats({
            count: bodies.length,
            energy: computeTotalEnergy(bodies),
          });
        }
      }

      drawScene();
      rafId = window.requestAnimationFrame(tick);
    };

    // Also allow starting a drag-launch from open background clicks anywhere on the page
    const handleGlobalPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest(
          'button, a, input, select, textarea, label, header, .card, .join, .event, .sim-bar'
        )
      ) {
        return;
      }
      // If user clicked directly inside .sim-stage or open background grid outside text paragraphs
      const isStage = Boolean(target.closest('.sim-stage'));
      if (!isStage && e.pointerType === 'touch') return;
      const isInteractiveText = Boolean(
        target.closest('h1, h2, h3, p, span, strong, time')
      );
      if (!isStage && isInteractiveText) return;

      dragRef.current = {
        active: true,
        startClientX: e.clientX,
        startClientY: e.clientY,
        curClientX: e.clientX,
        curClientY: e.clientY,
      };
    };

    const handleGlobalPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      dragRef.current.curClientX = e.clientX;
      dragRef.current.curClientY = e.clientY;
    };

    const handleGlobalPointerUp = () => {
      const drag = dragRef.current;
      if (!drag.active) return;
      dragRef.current.active = false;

      const { originX, originY, scale } = getCoordinateTransform();
      const wx = (drag.startClientX - originX) / scale;
      const wy = (originY - drag.startClientY) / scale;

      const dxScreen = drag.curClientX - drag.startClientX;
      const dyScreen = drag.curClientY - drag.startClientY;
      const dist = Math.hypot(dxScreen, dyScreen);

      const bodies = bodiesRef.current;
      let vx = 0;
      let vy = 0;
      if (dist < 6) {
        const r = Math.hypot(wx, wy);
        const totalM = bodies.reduce((s, item) => s + item.m, 0);
        const vMag = r > 0.15 ? Math.sqrt((G_CONST * totalM * 0.55) / r) : 0.8;
        if (r > 0.05) {
          vx = (-wy / r) * vMag;
          vy = (wx / r) * vMag;
        } else {
          vx = 0.7;
          vy = 0;
        }
      } else {
        const velScale = 0.015;
        vx = dxScreen * velScale;
        vy = -dyScreen * velScale;
      }

      const paletteCycle: Body['colorKey'][] = ['accent2', 'accent', 'ink'];
      const colorKey = paletteCycle[bodies.length % paletteCycle.length];

      if (bodies.length >= MAX_BODIES) {
        bodies.splice(3, 1);
      }

      bodies.push({
        x: wx,
        y: wy,
        vx,
        vy,
        m: 0.03,
        r: 4.5,
        colorKey,
        trail: [],
      });

      setRunning((prev) => prev || true);
      setStats({
        count: bodies.length,
        energy: computeTotalEnergy(bodies),
      });
    };

    const handleGlobalPointerCancel = () => {
      dragRef.current.active = false;
    };

    const observer = new MutationObserver(() => {
      palette = readPalette();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handleGlobalPointerDown);
    window.addEventListener('pointermove', handleGlobalPointerMove);
    window.addEventListener('pointerup', handleGlobalPointerUp);
    window.addEventListener('pointercancel', handleGlobalPointerCancel);

    resize();
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      setGravityWells([], false);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handleGlobalPointerDown);
      window.removeEventListener('pointermove', handleGlobalPointerMove);
      window.removeEventListener('pointerup', handleGlobalPointerUp);
      window.removeEventListener('pointercancel', handleGlobalPointerCancel);
    };
  }, [getCoordinateTransform]);

  return (
    <>
      {typeof document !== 'undefined' &&
        createPortal(
          <canvas
            ref={fullscreenCanvasRef}
            className="sim-fullscreen-canvas"
            aria-hidden="true"
          />,
          document.body
        )}

      <div className="sim-wrap">
        <div
          ref={stageRef}
          className="sim-stage"
          role="region"
          aria-label={
            lang === 'fa'
              ? 'ناحیه‌ی پرتاب شبیه‌ساز گرانش'
              : 'Gravity simulation launch area'
          }
        />

        <div className="sim-bar">
          <div
            className="sim-presets"
            role="group"
            aria-label={lang === 'fa' ? 'الگوهای مداری' : 'Orbital presets'}
          >
            {PRESET_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                className="sim-preset-btn"
                aria-pressed={preset === opt.key}
                onClick={() => loadPreset(opt.key)}
              >
                {opt.label[lang]}
              </button>
            ))}
          </div>

          <div className="sim-controls">
            <div className="sim-actions">
              <button
                type="button"
                className="sim-icon-btn"
                onClick={() => setRunning((prev) => !prev)}
                aria-label={
                  running
                    ? lang === 'fa'
                      ? 'توقف شبیه‌سازی'
                      : 'Pause simulation'
                    : lang === 'fa'
                      ? 'ادامه شبیه‌سازی'
                      : 'Play simulation'
                }
              >
                {running ? (
                  <>
                    <Pause size={14} aria-hidden="true" />
                    <span>{lang === 'fa' ? 'توقف' : 'Pause'}</span>
                  </>
                ) : (
                  <>
                    <Play size={14} aria-hidden="true" />
                    <span>{lang === 'fa' ? 'پخش' : 'Play'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                className="sim-icon-btn"
                onClick={handleReset}
                aria-label={lang === 'fa' ? 'بازنشانی شبیه‌سازی' : 'Reset simulation'}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>{lang === 'fa' ? 'بازنشانی' : 'Reset'}</span>
              </button>
            </div>

            <label className="sim-speed">
              <span className="sim-speed-label">
                {lang === 'fa' ? 'سرعت:' : 'Speed:'}{' '}
                <strong className="tabular-nums">{formatNum(speed.toFixed(1), lang)}×</strong>
              </span>
              <input
                type="range"
                min="0.4"
                max="2.0"
                step="0.2"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
              />
            </label>
          </div>

          <div className="sim-telemetry">
            <span className="tabular-nums">
              {formatNum(String(stats.count), lang)}{' '}
              {lang === 'fa' ? 'جرم فعال' : stats.count === 1 ? 'body' : 'bodies'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums" dir="ltr">
              E = {formatNum(stats.energy.toFixed(2), lang)}
            </span>
          </div>
        </div>

        <p className="hint sim-hint">{HOME_CONTENT.hero.atomHint[lang]}</p>
      </div>
    </>
  );
}
