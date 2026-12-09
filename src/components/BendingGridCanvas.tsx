import { useEffect, useRef } from 'react';
import { Theme } from '../types/i18n';
import { getGravityWells, subscribeGravityWells } from '../utils/gravityWells';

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

    const S = 26;
    const STEP = 5;
    const R_MAX = 200;
    const R2_MAX = R_MAX * R_MAX;
    const PULL_K = 0.34;
    const MAX_SHIFT = 44;

    let w = 0;
    let h = 0;
    let dpr = 1;

    function pt(x: number, y: number): [number, number] {
      if (reduce.matches) return [x, y];

      const wells = getGravityWells();
      if (wells.length === 0) return [x, y];

      let sx = 0;
      let sy = 0;

      for (let k = 0; k < wells.length; k++) {
        const well = wells[k];
        const wx = well.x - x;
        const wy = well.y - y;
        const d2 = wx * wx + wy * wy;
        if (d2 < R2_MAX) {
          const t = 1 - d2 / R2_MAX;
          const smooth = t * t * t;
          const massFactor = Math.min(1.15, Math.pow(Math.max(well.m, 0.02), 0.35));
          const strength = PULL_K * massFactor * smooth;
          sx += wx * strength;
          sy += wy * strength;
        }
      }

      // Softly bound combined displacement so closely passing masses never invert or kink grid lines
      const mag = Math.hypot(sx, sy);
      if (mag > 0.001) {
        const dampedMag = (MAX_SHIFT * mag) / (MAX_SHIFT + mag);
        const ratio = dampedMag / mag;
        return [x + sx * ratio, y + sy * ratio];
      }

      return [x, y];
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

    const unsubWells = subscribeGravityWells(draw);

    window.addEventListener('resize', size);
    darkMedia.addEventListener('change', draw);

    size();

    return () => {
      unsubWells();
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
