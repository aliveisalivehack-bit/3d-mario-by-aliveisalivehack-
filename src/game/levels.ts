// Hand-authored Skyhop worlds. Each world is described with tile coordinates
// (1 tile = 1 unit) and expanded into the platform/enemy/coin data the engine uses.
//
// Conventions:
//  - solids:  [x0, x1, row]  a solid run covering tiles x0..x1-1, whose top surface is at row+1
//  - movers:  [x0, x1, row, swayAmplitude, speed] a horizontally swaying platform
//  - blocks:  [x, row, item] a bonus block occupying tile (x, row)
//  - walkers / spikes / checkpoints: tile x positions, placed on the highest solid under them
//  - flyers:  { x, y, amp, speed } hovering enemies

export interface PlatformDef {
  x: number; // centre x
  y: number; // top surface height
  w: number; // width
  h: number; // thickness
  moveX?: number; // horizontal sway amplitude (moving platform)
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

export interface Theme {
  name: string;
  subtitle: string;
  sky: number;
  grass: number;
  dirt: number;
  accent: number;
  night?: boolean;
}

export interface LevelDef extends Theme {
  index: number;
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

type Run = [number, number, number];
type Mover = [number, number, number, number, number];
type BlockDef = [number, number, 'coin' | 'grow'];

interface Flyer {
  x: number;
  y: number;
  amp: number;
  speed: number;
}

interface WorldSpec extends Theme {
  width: number;
  timeLimit: number;
  solids: Run[];
  movers: Mover[];
  blocks: BlockDef[];
  walkers: number[];
  flyers: Flyer[];
  spikes: number[];
  checkpoints: number[];
  spawn: number;
  goal: number;
}

const WORLDS: WorldSpec[] = [
  // 1. Cloud Steps: gentle sky islands, learn the jump
  {
    name: 'Cloud Steps',
    subtitle: 'Little islands in the sky',
    sky: 0x8fd3ff,
    grass: 0x7ed957,
    dirt: 0xb9864f,
    accent: 0xffd23f,
    width: 100,
    timeLimit: 200,
    solids: [
      [0, 16, 0],
      [20, 34, 0],
      [38, 50, 0],
      [54, 70, 0],
      [74, 100, 0],
      [24, 28, 2],
      [31, 34, 4],
      [41, 44, 2],
      [47, 50, 4],
      [56, 59, 2],
      [62, 66, 4],
      [71, 73, 2],
    ],
    movers: [],
    blocks: [
      [9, 3, 'coin'],
      [26, 5, 'coin'],
      [42, 5, 'grow'],
      [58, 5, 'coin'],
      [63, 7, 'coin'],
    ],
    walkers: [30, 45, 60, 84],
    flyers: [],
    spikes: [],
    checkpoints: [40, 64, 88],
    spawn: 2,
    goal: 95,
  },
  // 2. Crystal Caves: darker, tighter jumps and a few hovering wisps
  {
    name: 'Crystal Caves',
    subtitle: 'Glowing gaps and narrow ledges',
    sky: 0x2b3a5c,
    grass: 0x4aa3a8,
    dirt: 0x3d3a57,
    accent: 0x7be3ff,
    width: 110,
    timeLimit: 180,
    solids: [
      [0, 12, 0],
      [16, 28, 0],
      [32, 36, 0],
      [40, 56, 0],
      [60, 74, 0],
      [78, 92, 0],
      [95, 110, 0],
      [13, 16, 2],
      [24, 27, 2],
      [28, 31, 4],
      [42, 46, 2],
      [48, 51, 4],
      [53, 56, 2],
      [64, 67, 2],
      [69, 72, 4],
      [75, 78, 2],
    ],
    movers: [
      [56, 60, 1, 1.2, 1.2],
      [92, 95, 1, 1.5, 1.3],
    ],
    blocks: [
      [5, 3, 'coin'],
      [26, 5, 'coin'],
      [44, 5, 'grow'],
      [66, 5, 'coin'],
      [76, 5, 'coin'],
    ],
    walkers: [20, 50, 66, 83, 100],
    flyers: [
      { x: 30, y: 5, amp: 0.5, speed: 1.6 },
      { x: 58, y: 5, amp: 0.5, speed: 1.8 },
      { x: 93, y: 6, amp: 0.4, speed: 1.9 },
    ],
    spikes: [9, 34, 62, 88],
    checkpoints: [33, 42, 66, 98],
    spawn: 2,
    goal: 106,
  },
  // 3. Clockwork Tower: a field of moving platforms over the gears
  {
    name: 'Clockwork Tower',
    subtitle: 'Ride the swaying gears',
    sky: 0xc9b59a,
    grass: 0x8c9a5b,
    dirt: 0x6b5a48,
    accent: 0xd4a017,
    width: 110,
    timeLimit: 170,
    solids: [
      [0, 12, 0],
      [28, 36, 0],
      [40, 46, 0],
      [52, 58, 0],
      [66, 74, 0],
      [82, 90, 0],
      [96, 110, 0],
    ],
    movers: [
      [13, 16, 0, 2.0, 1.0],
      [18, 21, 1, 1.6, 1.2],
      [23, 26, 1, 1.6, 1.3],
      [37, 40, 0, 1.5, 1.1],
      [47, 50, 1, 2.0, 1.4],
      [59, 62, 1, 2.0, 1.1],
      [63, 66, 2, 1.5, 1.3],
      [75, 78, 1, 2.0, 1.2],
      [79, 82, 2, 1.5, 1.4],
      [91, 94, 1, 2.0, 1.3],
    ],
    blocks: [
      [6, 3, 'coin'],
      [31, 3, 'grow'],
      [84, 3, 'coin'],
      [98, 3, 'grow'],
    ],
    walkers: [4, 30, 54, 86, 104],
    flyers: [
      { x: 20, y: 5, amp: 0.5, speed: 1.6 },
      { x: 61, y: 5, amp: 0.5, speed: 1.8 },
      { x: 77, y: 4.5, amp: 0.4, speed: 1.9 },
      { x: 94, y: 5, amp: 0.5, speed: 2.0 },
    ],
    spikes: [7, 43, 56, 70, 100, 106],
    checkpoints: [10, 32, 44, 68, 98],
    spawn: 2,
    goal: 107,
  },
  // 4. Dune Ruins: wide gaps, spikes on the sand, and lots of wisps
  {
    name: 'Dune Ruins',
    subtitle: 'Sun-bleached stones and sharp sand',
    sky: 0xffd39a,
    grass: 0xe2b35c,
    dirt: 0xb07a3c,
    accent: 0x2ec4b6,
    width: 120,
    timeLimit: 160,
    solids: [
      [0, 14, 0],
      [18, 24, 0],
      [28, 32, 0],
      [36, 42, 0],
      [46, 56, 0],
      [60, 64, 0],
      [68, 76, 0],
      [80, 86, 0],
      [90, 110, 0],
      [114, 120, 0],
      [20, 23, 2],
      [33, 36, 2],
      [57, 60, 2],
      [65, 68, 2],
      [70, 73, 2],
      [77, 80, 2],
      [87, 90, 2],
    ],
    movers: [
      [15, 17, 0, 1.5, 1.2],
      [43, 45, 1, 1.5, 1.2],
      [111, 113, 1, 1.5, 1.2],
    ],
    blocks: [
      [10, 3, 'coin'],
      [21, 5, 'grow'],
      [50, 3, 'coin'],
      [74, 3, 'coin'],
      [96, 3, 'grow'],
    ],
    walkers: [6, 22, 48, 62, 92, 104],
    flyers: [
      { x: 16, y: 5, amp: 0.5, speed: 1.7 },
      { x: 38, y: 4.5, amp: 0.4, speed: 1.8 },
      { x: 54, y: 5.5, amp: 0.5, speed: 1.9 },
      { x: 72, y: 5, amp: 0.5, speed: 2.0 },
      { x: 100, y: 4.5, amp: 0.4, speed: 2.0 },
      { x: 112, y: 5, amp: 0.5, speed: 2.1 },
    ],
    spikes: [9, 29, 39, 48, 70, 82, 100, 115],
    checkpoints: [12, 53, 84, 104],
    spawn: 2,
    goal: 117,
  },
  // 5. Starfall Summit: the final climb under the stars
  {
    name: 'Starfall Summit',
    subtitle: 'The last climb under the stars',
    sky: 0x1b1d46,
    grass: 0x6a5fc2,
    dirt: 0x2f2a63,
    accent: 0xffe066,
    night: true,
    width: 130,
    timeLimit: 150,
    solids: [
      [0, 14, 0],
      [18, 30, 0],
      [34, 42, 0],
      [46, 60, 0],
      [64, 72, 0],
      [76, 84, 0],
      [88, 100, 0],
      [104, 118, 0],
      [122, 130, 0],
      [20, 23, 2],
      [31, 34, 2],
      [36, 39, 4],
      [41, 44, 4],
      [48, 51, 4],
      [53, 56, 6],
      [66, 69, 2],
      [78, 81, 2],
      [83, 86, 4],
      [90, 93, 2],
      [106, 109, 2],
      [124, 127, 2],
    ],
    movers: [
      [15, 17, 0, 1.5, 1.3],
      [43, 45, 1, 1.2, 1.1],
      [61, 63, 1, 1.5, 1.2],
      [73, 75, 1, 1.4, 1.3],
      [85, 87, 1, 1.4, 1.4],
      [100, 103, 1, 1.4, 1.4],
      [118, 121, 1, 1.5, 1.2],
    ],
    blocks: [
      [6, 3, 'coin'],
      [21, 5, 'grow'],
      [32, 5, 'coin'],
      [37, 7, 'grow'],
      [54, 9, 'coin'],
      [70, 3, 'grow'],
      [96, 3, 'coin'],
      [110, 3, 'grow'],
      [125, 5, 'coin'],
    ],
    walkers: [5, 22, 37, 50, 66, 78, 94, 108, 124],
    flyers: [
      { x: 16, y: 4.5, amp: 0.5, speed: 1.8 },
      { x: 31, y: 5.5, amp: 0.4, speed: 1.9 },
      { x: 50, y: 6, amp: 0.5, speed: 2.0 },
      { x: 62, y: 5, amp: 0.5, speed: 2.0 },
      { x: 81, y: 5.5, amp: 0.4, speed: 2.1 },
      { x: 100, y: 4.5, amp: 0.5, speed: 2.1 },
      { x: 114, y: 5, amp: 0.5, speed: 2.2 },
    ],
    spikes: [9, 26, 40, 56, 68, 80, 92, 110],
    checkpoints: [24, 47, 77, 106],
    spawn: 2,
    goal: 128,
  },
];

export const LEVEL_COUNT = WORLDS.length;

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
function runAt(spec: WorldSpec, t: number): [number, number, number] {
  let best: [number, number, number] = [t, t + 1, 0];
  for (const [x0, x1, row] of spec.solids) {
    if (t >= x0 && t < x1 && row + 1 >= best[2]) best = [x0, x1, row + 1];
  }
  return best;
}

export function buildLevel(index: number): LevelDef {
  const spec = WORLDS[index];
  const speedBoost = index * 0.25;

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
  spec.movers.forEach(([x0, x1, row, amp, speed], i) => {
    platforms.push({
      x: (x0 + x1) / 2,
      y: row + 1,
      w: x1 - x0,
      h: 1,
      moveX: amp,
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
      left: x0 + 0.5,
      right: x1 - 0.5,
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

  return {
    name: spec.name,
    subtitle: spec.subtitle,
    sky: spec.sky,
    grass: spec.grass,
    dirt: spec.dirt,
    accent: spec.accent,
    night: spec.night,
    index,
    length: spec.width,
    timeLimit: spec.timeLimit,
    platforms,
    enemies,
    spikes,
    coins,
    checkpoints,
    goal: { x: spec.goal + 0.5, y: runAt(spec, spec.goal)[2] },
    spawn: { x: spec.spawn + 0.5, y: runAt(spec, spec.spawn)[2] },
    decorSeed: 4242 + index * 97,
  };
}
