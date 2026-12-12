import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Eraser,
  LocateFixed,
  Move,
  Pause,
  Pencil,
  Play,
  Shuffle,
  SkipForward,
  Stamp,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { Lang, Theme } from '../types/i18n';

interface GameOfLifePageProps {
  lang: Lang;
  theme: Theme;
  onNavigateHome: (sectionId?: string) => void;
}

type PresetKey = 'glider' | 'gosper' | 'pulsar' | 'lwss' | 'rpentomino';
type ToolMode = 'draw' | 'pan' | 'stamp';

interface Palette {
  bg: string;
  accent: string;
  accent2: string;
  ink: string;
  dim: string;
  line: string;
}

const DEFAULT_CELL_SIZE = 26;
const MIN_CELL_SIZE = 3;
const MAX_CELL_SIZE = 64;
const COORD_OFFSET = 0x2000000; // 33,554,432
const COORD_STRIDE = 0x4000000; // 67,108,864

function packCoord(col: number, row: number): number {
  return (col + COORD_OFFSET) * COORD_STRIDE + (row + COORD_OFFSET);
}

function unpackCoord(key: number): [number, number] {
  const row = (key % COORD_STRIDE) - COORD_OFFSET;
  const col = Math.floor(key / COORD_STRIDE) - COORD_OFFSET;
  return [col, row];
}

const PRESET_PATTERNS: Record<
  PresetKey,
  {
    label: { en: string; fa: string };
    cells: Array<[number, number]>;
  }
> = {
  glider: {
    label: { en: 'Glider', fa: 'گلایدر' },
    cells: [
      [1, 0],
      [2, 1],
      [0, 2],
      [1, 2],
      [2, 2],
    ],
  },
  lwss: {
    label: { en: 'Spaceship', fa: 'سفینه' },
    cells: [
      [1, 0],
      [4, 0],
      [0, 1],
      [0, 2],
      [4, 2],
      [0, 3],
      [1, 3],
      [2, 3],
      [3, 3],
    ],
  },
  rpentomino: {
    label: { en: 'R-Pentomino', fa: 'الگوی R' },
    cells: [
      [1, 0],
      [2, 0],
      [0, 1],
      [1, 1],
      [1, 2],
    ],
  },
  pulsar: {
    label: { en: 'Pulsar', fa: 'تپ‌اختر' },
    cells: [
      [2, 0], [3, 0], [4, 0], [8, 0], [9, 0], [10, 0],
      [0, 2], [5, 2], [7, 2], [12, 2],
      [0, 3], [5, 3], [7, 3], [12, 3],
      [0, 4], [5, 4], [7, 4], [12, 4],
      [2, 5], [3, 5], [4, 5], [8, 5], [9, 5], [10, 5],
      [2, 7], [3, 7], [4, 7], [8, 7], [9, 7], [10, 7],
      [0, 8], [5, 8], [7, 8], [12, 8],
      [0, 9], [5, 9], [7, 9], [12, 9],
      [0, 10], [5, 10], [7, 10], [12, 10],
      [2, 12], [3, 12], [4, 12], [8, 12], [9, 12], [10, 12],
    ],
  },
  gosper: {
    label: { en: 'Gosper Gun', fa: 'تفنگ گاسپر' },
    cells: [
      [24, 0],
      [22, 1], [24, 1],
      [12, 2], [13, 2], [20, 2], [21, 2], [34, 2], [35, 2],
      [11, 3], [15, 3], [20, 3], [21, 3], [34, 3], [35, 3],
      [0, 4], [1, 4], [10, 4], [16, 4], [20, 4], [21, 4],
      [0, 5], [1, 5], [10, 5], [14, 5], [16, 5], [17, 5], [22, 5], [24, 5],
      [10, 6], [16, 6], [24, 6],
      [11, 7], [15, 7],
      [12, 8], [13, 8],
    ],
  },
};

const PRESET_ORDER: PresetKey[] = ['gosper', 'pulsar', 'glider', 'lwss', 'rpentomino'];

function readPalette(): Palette {
  const cs = getComputedStyle(document.documentElement);
  return {
    bg: cs.getPropertyValue('--bg').trim() || '#f6f8fc',
    accent: cs.getPropertyValue('--accent').trim() || '#2f5bea',
    accent2: cs.getPropertyValue('--accent2').trim() || '#0e9aa7',
    ink: cs.getPropertyValue('--ink').trim() || '#15203b',
    dim: cs.getPropertyValue('--dim').trim() || '#55617f',
    line: cs.getPropertyValue('--line').trim() || '#dde3f0',
  };
}

function parseRgbTuple(color: string): [number, number, number] {
  const c = color.trim();
  if (c.startsWith('#')) {
    const hex =
      c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [47, 91, 234];
}

function getPatternBounds(cells: Array<[number, number]>): { width: number; height: number } {
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of cells) {
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { width: maxX + 1, height: maxY + 1 };
}

function formatNum(value: number, lang: Lang): string {
  const raw = String(value);
  if (lang !== 'fa') return raw;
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
    '-': '−',
  };
  return raw.replace(/[0-9\-]/g, (ch) => map[ch] ?? ch);
}

export function GameOfLifePage({ lang, theme, onNavigateHome }: GameOfLifePageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [running, setRunning] = useState(() => {
    if (typeof window !== 'undefined') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return true;
  });
  const [speed, setSpeed] = useState(12);
  const [cellSizeState, setCellSizeState] = useState(DEFAULT_CELL_SIZE);
  const [toolMode, setToolMode] = useState<ToolMode>('draw');
  const [activePreset, setActivePreset] = useState<PresetKey>('gosper');
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [isPanningVisual, setIsPanningVisual] = useState(false);
  const [spacePanningVisual, setSpacePanningVisual] = useState(false);
  const [stats, setStats] = useState({ generation: 0, alive: 0, centerCol: 0, centerRow: 0 });

  const runningRef = useRef(running);
  const speedRef = useRef(speed);
  const toolModeRef = useRef(toolMode);
  const activePresetRef = useRef(activePreset);

  runningRef.current = running;
  speedRef.current = speed;
  toolModeRef.current = toolMode;
  activePresetRef.current = activePreset;

  const simRef = useRef<{
    viewW: number;
    viewH: number;
    cellSize: number;
    cameraX: number;
    cameraY: number;
    cells: Map<number, number>;
    generation: number;
    hoverCell: [number, number] | null;
    dragMode: 'none' | 'paint' | 'pan';
    paintValue: number;
    lastPaintedKey: number | null;
    panLastX: number;
    panLastY: number;
    spaceDown: boolean;
    spaceUsedForPan: boolean;
    activeTouches: Map<number, { x: number; y: number }>;
    lastPinch: { cx: number; cy: number; dist: number } | null;
    palette: Palette;
    draw: () => void;
    stepOnce: () => void;
    clear: () => void;
    randomizeInView: () => void;
    centerCameraOnOrigin: () => void;
    setZoomAt: (nextCellSize: number, anchorX?: number, anchorY?: number) => void;
    stampPattern: (preset: PresetKey, originCol: number, originRow: number, replaceAll: boolean) => void;
  }>({
    viewW: 0,
    viewH: 0,
    cellSize: DEFAULT_CELL_SIZE,
    cameraX: 0,
    cameraY: 0,
    cells: new Map(),
    generation: 0,
    hoverCell: null,
    dragMode: 'none',
    paintValue: 1,
    lastPaintedKey: null,
    panLastX: 0,
    panLastY: 0,
    spaceDown: false,
    spaceUsedForPan: false,
    activeTouches: new Map(),
    lastPinch: null,
    palette: readPalette(),
    draw: () => {},
    stepOnce: () => {},
    clear: () => {},
    randomizeInView: () => {},
    centerCameraOnOrigin: () => {},
    setZoomAt: () => {},
    stampPattern: () => {},
  });

  const syncStats = useCallback(() => {
    const s = simRef.current;
    const cs = s.cellSize;
    const centerCol = Math.floor((s.cameraX + s.viewW / 2) / cs);
    const centerRow = Math.floor((s.cameraY + s.viewH / 2) / cs);
    setStats({
      generation: s.generation,
      alive: s.cells.size,
      centerCol,
      centerRow,
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let dpr = 1;
    const sim = simRef.current;
    sim.palette = readPalette();

    const getPlayfieldOffset = () => (sim.viewW >= 760 ? 132 : 0);

    const centerCameraOnOrigin = () => {
      const cs = sim.cellSize;
      const offsetX = getPlayfieldOffset();
      const targetCenterX = (sim.viewW + offsetX) / 2;
      const targetCenterY = sim.viewH / 2;
      sim.cameraX = -Math.round(targetCenterX / cs) * cs;
      sim.cameraY = -Math.round(targetCenterY / cs) * cs;
      syncStats();
      sim.draw();
    };

    const setZoomAt = (nextSizeRaw: number, anchorX?: number, anchorY?: number) => {
      const nextSize = Math.max(MIN_CELL_SIZE, Math.min(MAX_CELL_SIZE, nextSizeRaw));
      const oldSize = sim.cellSize;
      if (Math.abs(nextSize - oldSize) < 0.01) return;

      const ax = anchorX ?? (sim.viewW + getPlayfieldOffset()) / 2;
      const ay = anchorY ?? sim.viewH / 2;

      const worldCol = (ax + sim.cameraX) / oldSize;
      const worldRow = (ay + sim.cameraY) / oldSize;

      sim.cellSize = nextSize;
      sim.cameraX = worldCol * nextSize - ax;
      sim.cameraY = worldRow * nextSize - ay;

      setCellSizeState(Math.round(nextSize * 10) / 10);
      syncStats();
      sim.draw();
    };

    const stampPatternAt = (
      presetKey: PresetKey,
      originCol: number,
      originRow: number,
      replaceAll: boolean
    ) => {
      if (replaceAll) {
        sim.cells.clear();
        sim.generation = 0;
      }
      const patternCells = PRESET_PATTERNS[presetKey].cells;
      for (const [dx, dy] of patternCells) {
        sim.cells.set(packCoord(originCol + dx, originRow + dy), 1);
      }
      syncStats();
      sim.draw();
    };

    const loadDefaultPattern = () => {
      const defaultKey: PresetKey =
        sim.viewW >= 960 && sim.viewH >= 520 ? 'gosper' : 'rpentomino';
      const pattern = PRESET_PATTERNS[defaultKey].cells;
      const bounds = getPatternBounds(pattern);
      centerCameraOnOrigin();
      const startCol = -Math.floor(bounds.width / 2);
      const startRow = -Math.floor(bounds.height / 2);
      setActivePreset(defaultKey);
      stampPatternAt(defaultKey, startCol, startRow, true);
    };

    const draw = () => {
      const { viewW, viewH, cellSize, cameraX, cameraY, cells, hoverCell, palette } = sim;
      if (viewW === 0 || viewH === 0) return;

      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, viewW, viewH);

      const startCol = Math.floor(cameraX / cellSize);
      const endCol = Math.ceil((cameraX + viewW) / cellSize);
      const startRow = Math.floor(cameraY / cellSize);
      const endRow = Math.ceil((cameraY + viewH) / cellSize);

      const lineRgb = parseRgbTuple(palette.line);

      // Keep continuous 1x1 grid lines at all zoom levels (fade opacity smoothly when small)
      const lineAlpha = cellSize >= 12 ? 1 : Math.max(0.22, (cellSize - 2) / 10);
      ctx.strokeStyle = `rgba(${lineRgb[0]}, ${lineRgb[1]}, ${lineRgb[2]}, ${lineAlpha.toFixed(3)})`;
      ctx.lineWidth = cellSize < 6 ? 0.75 : 1;
      ctx.beginPath();
      for (let c = startCol; c <= endCol; c++) {
        const x = Math.round(c * cellSize - cameraX) + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, viewH);
      }
      for (let r = startRow; r <= endRow; r++) {
        const y = Math.round(r * cellSize - cameraY) + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(viewW, y);
      }
      ctx.stroke();

      const accentRgb = parseRgbTuple(palette.accent);
      const accent2Rgb = parseRgbTuple(palette.accent2);

      const pad = cellSize >= 14 ? 2 : cellSize >= 7 ? 1 : 0.5;
      const radius = cellSize >= 14 ? 4 : cellSize >= 8 ? 2 : 0;

      for (const [key, age] of cells) {
        const [col, row] = unpackCoord(key);
        if (col < startCol - 1 || col > endCol + 1 || row < startRow - 1 || row > endRow + 1) {
          continue;
        }
        const sx = col * cellSize - cameraX + pad;
        const sy = row * cellSize - cameraY + pad;
        const size = Math.max(1.5, cellSize - pad * 2);

        const t = Math.min(1, (age - 1) / 7);
        const red = Math.round(accentRgb[0] + (accent2Rgb[0] - accentRgb[0]) * t);
        const green = Math.round(accentRgb[1] + (accent2Rgb[1] - accentRgb[1]) * t);
        const blue = Math.round(accentRgb[2] + (accent2Rgb[2] - accentRgb[2]) * t);
        const alpha = age === 1 ? 0.94 : 0.85;

        ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
        if (radius > 0) {
          ctx.beginPath();
          ctx.roundRect(sx, sy, size, size, radius);
          ctx.fill();
        } else {
          ctx.fillRect(sx, sy, size, size);
        }
      }

      if (hoverCell && !sim.spaceDown && toolModeRef.current !== 'pan') {
        const [hc, hr] = hoverCell;
        if (toolModeRef.current === 'stamp') {
          const patternCells = PRESET_PATTERNS[activePresetRef.current].cells;
          ctx.fillStyle = `rgba(${accentRgb[0]}, ${accentRgb[1]}, ${accentRgb[2]}, 0.34)`;
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = Math.max(1, Math.min(1.5, cellSize / 14));
          for (const [dx, dy] of patternCells) {
            const sx = (hc + dx) * cellSize - cameraX + pad;
            const sy = (hr + dy) * cellSize - cameraY + pad;
            const size = Math.max(2, cellSize - pad * 2);
            if (radius > 0) {
              ctx.beginPath();
              ctx.roundRect(sx, sy, size, size, radius);
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.fillRect(sx, sy, size, size);
            }
          }
        } else {
          const sx = hc * cellSize - cameraX + pad;
          const sy = hr * cellSize - cameraY + pad;
          const size = Math.max(2, cellSize - pad * 2);
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = Math.max(1, Math.min(1.5, cellSize / 14));
          if (radius > 0) {
            ctx.beginPath();
            ctx.roundRect(sx, sy, size, size, radius);
            ctx.stroke();
          } else {
            ctx.strokeRect(sx, sy, size, size);
          }
        }
      }
    };

    const stepOnce = () => {
      const prevCells = sim.cells;
      if (prevCells.size === 0) {
        sim.generation += 1;
        syncStats();
        return;
      }

      const neighborCounts = new Map<number, number>();
      for (const key of prevCells.keys()) {
        const [col, row] = unpackCoord(key);
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nKey = packCoord(col + dx, row + dy);
            neighborCounts.set(nKey, (neighborCounts.get(nKey) ?? 0) + 1);
          }
        }
      }

      const nextCells = new Map<number, number>();
      for (const [key, count] of neighborCounts) {
        const prevAge = prevCells.get(key);
        if (count === 3 || (prevAge !== undefined && count === 2)) {
          nextCells.set(key, prevAge !== undefined ? Math.min(65530, prevAge + 1) : 1);
        }
      }

      sim.cells = nextCells;
      sim.generation += 1;
      syncStats();
      draw();
    };

    const clear = () => {
      sim.cells.clear();
      sim.generation = 0;
      setRunning(false);
      syncStats();
      draw();
    };

    const randomizeInView = () => {
      const cs = sim.cellSize;
      const startCol = Math.floor(sim.cameraX / cs);
      const endCol = Math.ceil((sim.cameraX + sim.viewW) / cs);
      const startRow = Math.floor(sim.cameraY / cs);
      const endRow = Math.ceil((sim.cameraY + sim.viewH) / cs);

      // Cap density region when very deeply zoomed out so browser stays snappy
      const spanCols = endCol - startCol;
      const spanRows = endRow - startRow;
      const maxSpan = 160;
      const colLo = spanCols > maxSpan ? Math.floor((startCol + endCol - maxSpan) / 2) : startCol;
      const colHi = spanCols > maxSpan ? colLo + maxSpan : endCol;
      const rowLo = spanRows > maxSpan ? Math.floor((startRow + endRow - maxSpan) / 2) : startRow;
      const rowHi = spanRows > maxSpan ? rowLo + maxSpan : endRow;

      sim.cells.clear();
      for (let r = rowLo; r <= rowHi; r++) {
        for (let c = colLo; c <= colHi; c++) {
          if (Math.random() < 0.22) {
            sim.cells.set(packCoord(c, r), 1);
          }
        }
      }
      sim.generation = 0;
      syncStats();
      draw();
    };

    sim.draw = draw;
    sim.stepOnce = stepOnce;
    sim.clear = clear;
    sim.randomizeInView = randomizeInView;
    sim.centerCameraOnOrigin = centerCameraOnOrigin;
    sim.setZoomAt = setZoomAt;
    sim.stampPattern = stampPatternAt;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const prevW = sim.viewW;
      const prevH = sim.viewH;
      const newW = window.innerWidth;
      const newH = window.innerHeight;

      sim.viewW = newW;
      sim.viewH = newH;
      canvas.width = Math.floor(newW * dpr);
      canvas.height = Math.floor(newH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (prevW === 0 && prevH === 0) {
        loadDefaultPattern();
        return;
      }

      sim.cameraX -= (newW - prevW) / 2;
      sim.cameraY -= (newH - prevH) / 2;
      syncStats();
      draw();
    };

    const cellFromClient = (clientX: number, clientY: number): [number, number] => {
      const col = Math.floor((clientX + sim.cameraX) / sim.cellSize);
      const row = Math.floor((clientY + sim.cameraY) / sim.cellSize);
      return [col, row];
    };

    const paintCell = (col: number, row: number, value: number) => {
      const key = packCoord(col, row);
      if (key === sim.lastPaintedKey) return;
      sim.lastPaintedKey = key;
      if (value === 1) {
        if (sim.cells.has(key)) return;
        sim.cells.set(key, 1);
      } else {
        if (!sim.cells.has(key)) return;
        sim.cells.delete(key);
      }
      syncStats();
      draw();
    };

    const panBy = (dxScreen: number, dyScreen: number) => {
      sim.cameraX -= dxScreen;
      sim.cameraY -= dyScreen;
      syncStats();
      draw();
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      let dx = e.deltaX;
      let dy = e.deltaY;
      if (e.deltaMode === 1) {
        dx *= 24;
        dy *= 24;
      } else if (e.deltaMode === 2) {
        dx *= sim.viewW;
        dy *= sim.viewH;
      }

      // Ctrl/Meta/Alt + Wheel OR trackpad pinch -> smooth cursor-anchored zoom
      if (e.ctrlKey || e.metaKey || e.altKey) {
        const factor = Math.exp(-dy * 0.0025);
        setZoomAt(sim.cellSize * factor, e.clientX, e.clientY);
        return;
      }

      if (e.shiftKey && dx === 0) {
        dx = dy;
        dy = 0;
      }
      sim.cameraX += dx;
      sim.cameraY += dy;
      syncStats();
      draw();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        sim.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (sim.activeTouches.size >= 2) {
          sim.dragMode = 'pan';
          setIsPanningVisual(true);
          const pts = Array.from(sim.activeTouches.values());
          sim.lastPinch = {
            cx: (pts[0].x + pts[1].x) / 2,
            cy: (pts[0].y + pts[1].y) / 2,
            dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y),
          };
          return;
        }
      }

      const wantsPan =
        e.button === 1 ||
        e.button === 2 ||
        sim.spaceDown ||
        toolModeRef.current === 'pan';

      if (wantsPan) {
        if (sim.spaceDown) sim.spaceUsedForPan = true;
        canvas.setPointerCapture(e.pointerId);
        sim.dragMode = 'pan';
        sim.panLastX = e.clientX;
        sim.panLastY = e.clientY;
        setIsPanningVisual(true);
        return;
      }

      if (e.button !== 0) return;

      canvas.setPointerCapture(e.pointerId);
      const cell = cellFromClient(e.clientX, e.clientY);
      sim.hoverCell = cell;

      if (toolModeRef.current === 'stamp') {
        stampPatternAt(activePresetRef.current, cell[0], cell[1], false);
        return;
      }

      const key = packCoord(cell[0], cell[1]);
      const nextVal = sim.cells.has(key) ? 0 : 1;
      sim.dragMode = 'paint';
      sim.paintValue = nextVal;
      sim.lastPaintedKey = null;
      paintCell(cell[0], cell[1], nextVal);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && sim.activeTouches.has(e.pointerId)) {
        sim.activeTouches.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (sim.activeTouches.size >= 2 && sim.lastPinch) {
          const pts = Array.from(sim.activeTouches.values());
          const cx = (pts[0].x + pts[1].x) / 2;
          const cy = (pts[0].y + pts[1].y) / 2;
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);

          sim.cameraX -= cx - sim.lastPinch.cx;
          sim.cameraY -= cy - sim.lastPinch.cy;

          if (sim.lastPinch.dist > 10 && dist > 10) {
            const ratio = dist / sim.lastPinch.dist;
            setZoomAt(sim.cellSize * ratio, cx, cy);
          } else {
            syncStats();
            draw();
          }

          sim.lastPinch = { cx, cy, dist };
          return;
        }
      }

      if (sim.dragMode === 'pan') {
        const dx = e.clientX - sim.panLastX;
        const dy = e.clientY - sim.panLastY;
        sim.panLastX = e.clientX;
        sim.panLastY = e.clientY;
        panBy(dx, dy);
        return;
      }

      const cell = cellFromClient(e.clientX, e.clientY);
      sim.hoverCell = cell;
      if (sim.dragMode === 'paint' && toolModeRef.current === 'draw') {
        paintCell(cell[0], cell[1], sim.paintValue);
      } else {
        draw();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        sim.activeTouches.delete(e.pointerId);
        if (sim.activeTouches.size < 2) {
          sim.lastPinch = null;
        }
      }
      sim.dragMode = 'none';
      sim.lastPaintedKey = null;
      setIsPanningVisual(false);
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    const onPointerLeave = () => {
      sim.hoverCell = null;
      if (sim.dragMode === 'none') {
        draw();
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space' && !target?.closest('button, a')) {
        e.preventDefault();
        if (!sim.spaceDown) {
          sim.spaceDown = true;
          sim.spaceUsedForPan = false;
          setSpacePanningVisual(true);
          draw();
        }
      } else if (e.key === 'n' || e.key === 'N') {
        if (!runningRef.current) {
          stepOnce();
        }
      } else if (e.key === 'r' || e.key === 'R') {
        randomizeInView();
      } else if (e.key === 'c' || e.key === 'C') {
        clear();
      } else if (e.key === '-' || e.key === '_') {
        setZoomAt(sim.cellSize / 1.25);
      } else if (e.key === '=' || e.key === '+') {
        setZoomAt(sim.cellSize * 1.25);
      } else if (e.key === '0') {
        setZoomAt(DEFAULT_CELL_SIZE);
      } else if (e.key === 'ArrowLeft') {
        panBy(sim.cellSize * 3, 0);
      } else if (e.key === 'ArrowRight') {
        panBy(-sim.cellSize * 3, 0);
      } else if (e.key === 'ArrowUp') {
        panBy(0, sim.cellSize * 3);
      } else if (e.key === 'ArrowDown') {
        panBy(0, -sim.cellSize * 3);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && sim.spaceDown) {
        const wasUsedForPan = sim.spaceUsedForPan;
        sim.spaceDown = false;
        sim.spaceUsedForPan = false;
        setSpacePanningVisual(false);
        draw();
        if (!wasUsedForPan) {
          setRunning((prev) => !prev);
        }
      }
    };

    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;

    const loop = (now: number) => {
      const dt = Math.min(100, now - lastTime);
      lastTime = now;

      if (runningRef.current) {
        const interval = 1000 / Math.max(1, speedRef.current);
        accumulator += dt;
        if (accumulator >= interval) {
          accumulator %= interval;
          stepOnce();
        }
      } else {
        accumulator = 0;
      }
      rafId = window.requestAnimationFrame(loop);
    };

    const observer = new MutationObserver(() => {
      sim.palette = readPalette();
      draw();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('contextmenu', onContextMenu);

    resize();
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }, [syncStats]);

  useEffect(() => {
    simRef.current.palette = readPalette();
    simRef.current.draw();
  }, [theme]);

  const handlePresetClick = (key: PresetKey) => {
    setActivePreset(key);
    if (toolMode === 'stamp') {
      return;
    }
    const bounds = getPatternBounds(PRESET_PATTERNS[key].cells);
    simRef.current.centerCameraOnOrigin();
    simRef.current.stampPattern(
      key,
      -Math.floor(bounds.width / 2),
      -Math.floor(bounds.height / 2),
      true
    );
  };

  const zoomPercent = Math.round((cellSizeState / DEFAULT_CELL_SIZE) * 100);

  const cursorClass = isPanningVisual
    ? ' is-grabbing'
    : toolMode === 'pan' || spacePanningVisual
      ? ' is-grab'
      : '';

  return (
    <>
      {typeof document !== 'undefined' &&
        createPortal(
          <canvas
            ref={canvasRef}
            className={`life-grid-canvas${cursorClass}`}
            aria-label={
              lang === 'fa'
                ? 'صفحه‌ی بی‌نهایت بازی زندگی کانوی با قابلیت زوم'
                : "Infinite scrollable and zoomable Conway's Game of Life grid"
            }
          />,
          document.body
        )}

      <aside className="life-sidebar-wrap" aria-label={lang === 'fa' ? 'کنترل‌های بازی زندگی' : 'Game of Life controls'}>
        <div className={`life-hud${hudCollapsed ? ' collapsed' : ''}`}>
          <div className="life-hud-head">
            <div className="life-hud-titlegroup">
              <button
                type="button"
                className="life-back-link"
                onClick={() => onNavigateHome('top')}
              >
                {lang === 'fa' ? (
                  <ArrowRight size={15} aria-hidden="true" />
                ) : (
                  <ArrowLeft size={15} aria-hidden="true" />
                )}
                <span>{lang === 'fa' ? 'صفحه‌ی اصلی' : 'Home'}</span>
              </button>
              <h1 className="life-title">
                {lang === 'fa' ? 'بازی زندگی کانوی' : "Conway's Game of Life"}
              </h1>
              <div className="life-metrics tabular-nums">
                <span>
                  {lang === 'fa' ? 'نسل' : 'Gen'} {formatNum(stats.generation, lang)}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {formatNum(stats.alive, lang)} {lang === 'fa' ? 'زنده' : 'alive'}
                </span>
                <span aria-hidden="true">·</span>
                <span dir="ltr">
                  ({formatNum(stats.centerCol, lang)}, {formatNum(stats.centerRow, lang)})
                </span>
              </div>
            </div>

            <button
              type="button"
              className="life-collapse-btn"
              onClick={() => setHudCollapsed((prev) => !prev)}
              aria-expanded={!hudCollapsed}
              aria-label={
                hudCollapsed
                  ? lang === 'fa'
                    ? 'نمایش کنترل‌ها'
                    : 'Expand controls'
                  : lang === 'fa'
                    ? 'جمع کردن کنترل‌ها'
                    : 'Collapse controls'
              }
            >
              {hudCollapsed ? <ChevronDown size={17} aria-hidden="true" /> : <ChevronUp size={17} aria-hidden="true" />}
            </button>
          </div>

          {!hudCollapsed && (
            <div className="life-hud-body">
              <div className="life-controls-row">
                <button
                  type="button"
                  className="life-btn primary"
                  onClick={() => setRunning((prev) => !prev)}
                >
                  {running ? (
                    <>
                      <Pause size={14} aria-hidden="true" />
                      <span>{lang === 'fa' ? 'توقف' : 'Pause'}</span>
                    </>
                  ) : (
                    <>
                      <Play size={14} aria-hidden="true" />
                      <span>{lang === 'fa' ? 'شروع' : 'Play'}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="life-btn"
                  onClick={() => {
                    setRunning(false);
                    simRef.current.stepOnce();
                  }}
                >
                  <SkipForward size={14} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'یک گام' : 'Step'}</span>
                </button>

                <button
                  type="button"
                  className="life-btn"
                  onClick={() => simRef.current.randomizeInView()}
                >
                  <Shuffle size={14} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'تصادفی' : 'Random'}</span>
                </button>

                <button
                  type="button"
                  className="life-btn"
                  onClick={() => simRef.current.clear()}
                >
                  <Eraser size={14} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'پاک کردن' : 'Clear'}</span>
                </button>
              </div>

              <div className="life-zoom-block">
                <div className="life-zoom-top">
                  <span className="life-param-label">
                    {lang === 'fa' ? 'بزرگ‌نمایی:' : 'Zoom:'}{' '}
                    <strong className="tabular-nums" dir="ltr">
                      {formatNum(zoomPercent, lang)}%
                    </strong>
                  </span>
                  <div className="life-zoom-btns">
                    <button
                      type="button"
                      className="life-mini-btn"
                      onClick={() => simRef.current.setZoomAt(simRef.current.cellSize / 1.3)}
                      aria-label={lang === 'fa' ? 'کوچک‌نمایی' : 'Zoom out'}
                    >
                      <ZoomOut size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="life-mini-btn text"
                      onClick={() => simRef.current.setZoomAt(DEFAULT_CELL_SIZE)}
                      aria-label={lang === 'fa' ? 'اندازه‌ی پیش‌فرض' : 'Reset zoom to 100%'}
                    >
                      {formatNum(100, lang)}%
                    </button>
                    <button
                      type="button"
                      className="life-mini-btn"
                      onClick={() => simRef.current.setZoomAt(simRef.current.cellSize * 1.3)}
                      aria-label={lang === 'fa' ? 'بزرگ‌نمایی' : 'Zoom in'}
                    >
                      <ZoomIn size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={MIN_CELL_SIZE}
                  max={MAX_CELL_SIZE}
                  step="0.5"
                  value={cellSizeState}
                  onChange={(e) => simRef.current.setZoomAt(Number(e.target.value))}
                  aria-label={lang === 'fa' ? 'نوار بزرگ‌نمایی' : 'Zoom level'}
                />
              </div>

              <label className="life-speed">
                <span>
                  {lang === 'fa' ? 'سرعت:' : 'Speed:'}{' '}
                  <strong className="tabular-nums">
                    {formatNum(speed, lang)} {lang === 'fa' ? 'نسل/ثانیه' : 'gen/s'}
                  </strong>
                </span>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                />
              </label>

              <div className="life-mode-seg life-mode-3" role="group" aria-label={lang === 'fa' ? 'حالت تعامل' : 'Pointer mode'}>
                <button
                  type="button"
                  className={`life-seg-btn${toolMode === 'draw' ? ' active' : ''}`}
                  onClick={() => setToolMode('draw')}
                >
                  <Pencil size={13} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'طراحی' : 'Draw'}</span>
                </button>
                <button
                  type="button"
                  className={`life-seg-btn${toolMode === 'pan' ? ' active' : ''}`}
                  onClick={() => setToolMode('pan')}
                >
                  <Move size={13} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'جابه‌جایی' : 'Pan'}</span>
                </button>
                <button
                  type="button"
                  className={`life-seg-btn${toolMode === 'stamp' ? ' active' : ''}`}
                  onClick={() => setToolMode('stamp')}
                >
                  <Stamp size={13} aria-hidden="true" />
                  <span>{lang === 'fa' ? 'الگو' : 'Stamp'}</span>
                </button>
              </div>

              <div className="life-presets" role="group" aria-label={lang === 'fa' ? 'الگوهای آماده' : 'Pattern presets'}>
                {PRESET_ORDER.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={`life-preset-btn${activePreset === key ? ' active' : ''}`}
                    onClick={() => handlePresetClick(key)}
                  >
                    {PRESET_PATTERNS[key].label[lang]}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="life-toggle-btn"
                onClick={() => simRef.current.centerCameraOnOrigin()}
              >
                <LocateFixed size={14} aria-hidden="true" />
                <span>{lang === 'fa' ? 'بازگشت به مبدا (۰٬۰)' : 'Center on Origin (0,0)'}</span>
              </button>

              <p className="life-hint">
                {lang === 'fa'
                  ? 'اسکرول برای جابه‌جایی · Ctrl+اسکرول یا نیشگون دو انگشتی برای زوم · کلید فاصله+کشش برای حرکت.'
                  : 'Scroll to pan · Ctrl+scroll or pinch to zoom · Hold Space + drag to pan anytime.'}
              </p>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
