import { stages, type StageInfo } from './worlds';
import type { Course } from './openings';

export interface PlatformDef {
  x: number; // centre x
  y: number; // top surface height
  w: number; // width
  h: number; // thickness
  moveX?: number; // horizontal sway amplitude (moving platform)
  moveY?: number; // vertical lift amplitude
  speed?: number;
  phase?: number;
  block?: boolean; // bonus block that can be hit from below
  item?: 'coin' | 'grow';
}

export interface EnemyDef {
  x: number;
  y: number; // feet height (flying: base height)
  left: number;
  right: number;
  speed: number;
  flying?: boolean;
  amp?: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface LevelDef extends StageInfo {
  vents: number[];
  length: number;
  timeLimit: number;
  platforms: PlatformDef[];
  enemies: EnemyDef[];
  spikes: Point[];
  coins: Point[];
  checkpoints: Point[];
  goal: Point;
  spawn: Point;
  decorSeed: number;
}

export const LEVEL_COUNT = stages.length;

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Highest solid run that covers tile t: [x0, x1, top]
function runAt(spec: Course, t: number): [number, number, number] {
  let best: [number, number, number] = [t, t + 1, 0];
  for (const [x0, x1, row] of spec.solids) {
    if (t >= x0 && t < x1 && row + 1 >= best[2]) best = [x0, x1, row + 1];
  }
  return best;
}

export function buildLevel(index: number): LevelDef {
  const { course: spec, ...info } = stages[index];
  const speedBoost = (info.world - 1) * .2 + (info.stage - 1) * .08;

  const platforms: PlatformDef[] = [];
  const enemies: EnemyDef[] = [];
  const spikes: Point[] = [];
  const coins: Point[] = [];
  const checkpoints: Point[] = [];

  // Solid ground and ledges
  for (const [x0, x1, row] of spec.solids) {
    const top = row + 1;
    platforms.push({ x: (x0 + x1) / 2, y: top, w: x1 - x0, h: 1 });
    // Coins on ledges, and sparser ones on the ground
    if (x0 === 0 && index === 0) {
      for (const x of [4.6, 6.05, 7.5, 12, 13.45, 14.9]) coins.push({x, y: top + .9});
    } else if (top > 1 && x1 - x0 >= 3) {
      for (let t = x0 + 1; t < x1 - 1; t += 2) coins.push({ x: t + 0.5, y: top + 0.9 });
    } else if (top === 1 && x1 - x0 >= 6) {
      // Keep coins clear of Pip, the flagpoles and the bases of upper ledges.
      for (let t = x0 + 2; t < x1 - 1; t += 4) {
        const tile = t === spec.spawn ? t + 2 : t;
        if (spec.checkpoints.includes(tile) || tile === spec.goal || runAt(spec, tile)[2] !== top) continue;
        coins.push({ x: tile + 0.5, y: top + 0.9 });
      }
    }
  }

  // Moving platforms
  spec.movers.forEach(([x0, x1, row, amp, speed, axis], i) => {
    platforms.push({
      x: (x0 + x1) / 2,
      y: row + 1,
      w: x1 - x0,
      h: 1,
      ...(axis === 'vertical' ? { moveY: amp } : { moveX: amp }),
      speed,
      phase: i * 1.3,
    });
  });

  // Bonus blocks
  for (const [x, row, item] of spec.blocks) {
    platforms.push({ x: x + 0.5, y: row + 1, w: 1, h: 1, block: true, item });
  }

  // Walking enemies patrol the whole run they start on
  for (const t of spec.walkers) {
    const [x0, x1, top] = runAt(spec, t);
    enemies.push({
      x: t + 0.5,
      y: top,
      left: x0 === 0 ? spec.spawn + 2 : x0 + .5,
      right: x1 === spec.width ? spec.goal - 1 : x1 - .5,
      speed: 1.0 + speedBoost,
    });
  }

  // Flyers
  for (const f of spec.flyers) {
    enemies.push({
      x: f.x,
      y: f.y,
      left: f.x - 2,
      right: f.x + 2,
      speed: f.speed + speedBoost * 0.5,
      flying: true,
      amp: f.amp,
    });
  }

  for (const t of spec.spikes) {
    spikes.push({ x: t + 0.5, y: runAt(spec, t)[2] });
  }
  for (const t of spec.checkpoints) {
    checkpoints.push({ x: t + 0.5, y: runAt(spec, t)[2] });
  }

  for (const [x, y] of spec.arcs ?? []) {
    coins.push({ x: x - 1, y: y - .53 }, { x, y }, { x: x + 1, y: y - .53 });
  }

  // The locked gate and the far side of the finish flag cannot hold coins.
  const accessible = coins.filter(c => c.x < spec.goal - (info.castle ? 9 : 0)
    && !checkpoints.some(cp => cp.x === c.x && cp.y + .9 === c.y));

  return {
    ...info,
    vents: spec.vents ?? [],
    length: spec.width,
    timeLimit: spec.timeLimit,
    platforms,
    enemies,
    spikes,
    coins: accessible,
    checkpoints,
    goal: { x: spec.goal + 0.5, y: runAt(spec, spec.goal)[2] },
    spawn: { x: spec.spawn + 0.5, y: runAt(spec, spec.spawn)[2] },
    decorSeed: 4242 + index * 97,
  };
}
