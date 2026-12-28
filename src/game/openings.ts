// Hand-authored Skyhop worlds. Each world is described with tile coordinates
// (1 tile = 1 unit) and expanded into the platform/enemy/coin data the engine uses.
//
// Conventions:
//  - solids:  [x0, x1, row]  a solid run covering tiles x0..x1-1, whose top surface is at row+1
//  - movers:  [x0, x1, row, swayAmplitude, speed] a horizontally swaying platform
//  - blocks:  [x, row, item] a bonus block occupying tile (x, row)
//  - walkers / spikes / checkpoints: tile x positions, placed on the highest solid under them
//  - flyers:  { x, y, amp, speed } hovering enemies

type Run = [number, number, number];
type Mover = [number, number, number, number, number, 'vertical'?];
type BlockDef = [number, number, 'coin' | 'grow'];

interface Flyer {
  x: number;
  y: number;
  amp: number;
  speed: number;
}

export interface Course {
  name: string;
  vents?: number[];
  arcs?: [number, number][];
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

export const openings: Course[] = [
  // 1. Cloud Steps: gentle sky islands, learn the jump
  {
    name: 'Windmill Hill',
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
    name: 'Blue Hollow',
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
    name: 'Gear Garden',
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
    name: 'Sunken Steps',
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
  // 5. Starfall Summit: the first climb under the stars
  {
    name: 'Aurora Rise',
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

