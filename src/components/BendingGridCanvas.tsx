import { useEffect, useRef } from 'react';
import { Theme } from '../types/i18n';

interface BendingGridCanvasProps {
  theme: Theme;
}

export function BendingGridCanvas({ theme }: BendingGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;

    const root = document.documentElement;
    root.classList.add('fx');

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

    const S = 56;
    const STEP = 14;
    const SIG = 190;
    const K = 0.16;

    let w = 0;
    let h = 0;
    let dpr = 1;
    const cur = { x: -999, y: -999 };
    const tgt = { x: -999, y: -999 };
    let amt = 0;
    let on = false;
    let raf = 0;

    function parseRgb(c: string): string {
      const trimmed = c.trim();
      if (trimmed[0] === '#') {
        const hex =
          trimmed.length === 4
            ? `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`
            : trimmed;
        return `${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)}`;
      }
      return '47,91,234';
    }

    function pt(x: number, y: number): [number, number] {
      const dx = cur.x - x;
      const dy = cur.y - y;
      const s = Math.exp(-(dx * dx + dy * dy) / (2 * SIG * SIG)) * amt * K;
      return [x + dx * s, y + dy * s];
    }

    function drawLines() {
      ctx!.beginPath();
      for (let i = 0; i <= w + S; i += S) {
        for (let j = -STEP; j <= h + STEP; j += STEP) {
          const p = pt(i, j);
          if (j === -STEP) ctx!.moveTo(p[0], p[1]);
          else ctx!.lineTo(p[0], p[1]);
        }
      }
      for (let j = 0; j <= h + S; j += S) {
        for (let i = -STEP; i <= w + STEP; i += STEP) {
          const p = pt(i, j);
          if (i === -STEP) ctx!.moveTo(p[0], p[1]);
          else ctx!.lineTo(p[0], p[1]);
        }
      }
      ctx!.stroke();
    }

    function draw() {
      const cs = getComputedStyle(root);
      ctx!.clearRect(0, 0, w, h);
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = cs.getPropertyValue('--line').trim();
      drawLines();
      if (amt > 0.01) {
        const rgb = parseRgb(cs.getPropertyValue('--accent'));
        const g = ctx!.createRadialGradient(cur.x, cur.y, 0, cur.x, cur.y, SIG * 1.6);
        g.addColorStop(0, `rgba(${rgb},${0.45 * amt})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx!.strokeStyle = g;
        drawLines();
      }
    }

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv!.width = w * dpr;
      cv!.height = h * dpr;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function tick() {
      cur.x += (tgt.x - cur.x) * 0.2;
      cur.y += (tgt.y - cur.y) * 0.2;
      amt += ((on ? 1 : 0) - amt) * 0.1;
      draw();
      const moving =
        Math.abs(tgt.x - cur.x) > 0.3 ||
        Math.abs(tgt.y - cur.y) > 0.3 ||
        Math.abs((on ? 1 : 0) - amt) > 0.005;
      raf = moving ? window.requestAnimationFrame(tick) : 0;
    }

    function kick() {
      if (!raf) raf = window.requestAnimationFrame(tick);
    }

    function move(e: PointerEvent) {
      if (reduce.matches) return;
      if (!on && amt < 0.01) {
        cur.x = e.clientX;
        cur.y = e.clientY;
      }
      on = true;
      tgt.x = e.clientX;
      tgt.y = e.clientY;
      kick();
    }

    function off() {
      on = false;
      kick();
    }

    function onPointerUp(e: PointerEvent) {
      if (e.pointerType !== 'mouse') off();
    }

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', off);
    window.addEventListener('blur', off);
    root.addEventListener('pointerleave', off);
    window.addEventListener('resize', size);
    darkMedia.addEventListener('change', draw);

    size();

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', move);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', off);
      window.removeEventListener('blur', off);
      root.removeEventListener('pointerleave', off);
      window.removeEventListener('resize', size);
      darkMedia.removeEventListener('change', draw);
    };
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const frame = window.requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => window.cancelAnimationFrame(frame);
  }, [theme]);

  return <canvas id="bg" ref={canvasRef} aria-hidden="true" />;
}
