export interface GravityWell {
  x: number;
  y: number;
  m: number;
}

type Listener = () => void;

let currentWells: GravityWell[] = [];
let simActive = false;
const listeners = new Set<Listener>();

function wellsEqual(a: GravityWell[], b: GravityWell[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (
      Math.abs(a[i].x - b[i].x) > 0.25 ||
      Math.abs(a[i].y - b[i].y) > 0.25 ||
      Math.abs(a[i].m - b[i].m) > 0.001
    ) {
      return false;
    }
  }
  return true;
}

export function setGravityWells(wells: GravityWell[], active: boolean) {
  const changed = active || active !== simActive || !wellsEqual(currentWells, wells);
  currentWells = wells;
  simActive = active;
  if (!changed) return;
  for (const listener of listeners) {
    listener();
  }
}

export function getGravityWells(): GravityWell[] {
  return currentWells;
}

export function isGravitySimActive(): boolean {
  return simActive;
}

export function subscribeGravityWells(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
