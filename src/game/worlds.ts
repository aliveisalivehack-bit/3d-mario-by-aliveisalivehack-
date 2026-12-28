import { openings, type Course } from './openings'

// Each tuple is a gap followed by a landing: [gap, width, elevation, ...features].
// Fire and wisps occupy the approach; the other features sit on the landing.
type Feature = 'gloop' | 'wisp' | 'flame' | 'spikes' | 'coin' | 'grow' | 'flag' | 'balcony' | 'ferry' | 'lift'
type Landing = [number, number, number, ...Feature[]]
type World = { name: string; courses: [Course, Course, Course, Course] }

function route(name: string, timeLimit: number, path: Landing[], castle = false): Course {
  const vents: number[] = []
  const arcs: [number, number][] = []
  const course: Course = {
    name, timeLimit, spawn: 2, goal: 0, width: 0, solids: [], movers: [],
    blocks: [], walkers: [], flyers: [], spikes: [], checkpoints: [], vents, arcs,
  }
  let edge = 0
  let lastRow = 0
  for (const [gap, width, row, ...traits] of path) {
    const start = edge + gap
    const center = start + Math.floor(width / 2)
    const has = (f: Feature) => traits.includes(f)
    if (has('flame')) vents.push(edge + gap / 2)
    else if (has('wisp')) {
      course.flyers.push({ x: edge + gap / 2, y: Math.max(lastRow, row) + 3.9, amp: .64, speed: 1.55 })
    } else if (gap >= 3 && (has('lift') || has('ferry') || has('flag'))) {
      arcs.push([edge + gap / 2, Math.max(lastRow, row) + 3.75])
    }
    edge = start + width
    lastRow = row
    if (has('ferry')) course.movers.push([start, edge, row, 1.35, 1.37])
    else if (has('lift')) course.movers.push([start, edge, row, 1.05, 1.59, 'vertical'])
    else course.solids.push([start, edge, row])
    if (has('balcony')) course.solids.push([center - 2, center + 2, row + 3])
    if (has('gloop')) course.walkers.push(center)
    if (has('spikes')) course.spikes.push(center)
    if (has('flag')) course.checkpoints.push(start + 1)
    // Place rewards beside high paths so they're visible from the lower route.
    const blockX = has('balcony') ? center + 4 : center
    if (has('grow')) course.blocks.push([blockX, row + 3, 'grow'])
    if (has('coin')) course.blocks.push([blockX + (has('grow') ? 3 : 0), row + 3, 'coin'])
  }
  // Leave a safe checkpoint and a power-up just before the arena. The last
  // thirteen tiles are reserved for the keeper and the door, never other traps.
  const finish = edge + 3
  course.width = finish + (castle ? 19 : 11)
  course.goal = course.width - 4
  course.solids.push([finish, course.width, 0])
  if (castle) {
    course.checkpoints.push(finish + 1)
    course.blocks.push([finish + 3, 3, 'grow'])
  }
  return course
}

const keep = (name: string, time: number, path: Landing[]) => route(name, time, [[0, 10, 0, 'grow'], ...path], true)

export const worlds: World[] = [
  {
    name: 'Cloud Steps',
    courses: [
      openings[0],
      route('Breezy Bridges', 190, [
        [0, 12, 0, 'grow'],
        [2, 8, 1, 'coin'], [2, 5, 2], [3, 10, 0, 'gloop'], [2, 8, 0, 'flag', 'balcony'],
        [3, 5, 1, 'ferry'], [3, 6, 1], [3, 9, 0, 'grow', 'flag'], [2, 4, 1],
        [3, 5, 2, 'ferry'], [3, 8, 0, 'gloop'],
      ]),
      route('Gusty Heights', 185, [
        [0, 14, 0, 'balcony', 'coin'],
        [3, 8, 0, 'spikes'], [2, 5, 1], [2, 5, 2, 'lift'], [3, 8, 3, 'flag', 'coin'],
        [3, 6, 1, 'gloop'], [3, 4, 0], [2, 5, 1, 'lift'], [2, 9, 1, 'flag', 'grow'],
        [3, 6, 1, 'wisp'], [3, 5, 2], [2, 7, 0, 'spikes'],
      ]),
      keep('Sky Castle', 180, [
        [3, 8, 0, 'flame'], [2, 6, 1, 'gloop'], [3, 5, 1], [3, 8, 0, 'flag', 'coin'],
        [3, 5, 0, 'flame'], [2, 6, 1], [2, 7, 0, 'spikes'], [3, 5, 1, 'flame'],
      ]),
    ],
  },
  {
    name: 'Crystal Caves',
    courses: [
      openings[1],
      route('Prism Pools', 180, [
        [0, 12, 0, 'grow', 'coin'],
        [3, 6, 1], [3, 5, 1, 'wisp'], [3, 8, 0, 'spikes'], [3, 4, 2, 'lift'],
        [3, 9, 2, 'flag', 'coin'], [4, 5, 0, 'gloop'], [2, 4, 1], [2, 4, 2],
        [3, 6, 3, 'wisp'], [3, 9, 1, 'flag', 'grow'], [4, 6, 0, 'gloop'], [2, 6, 0, 'spikes'],
      ]),
      route('Echo Lifts', 175, [
        [0, 8, 0, 'coin'],
        [3, 5, 1, 'lift'], [3, 4, 3], [3, 5, 2, 'lift'], [3, 9, 1, 'flag', 'grow'],
        [3, 8, 0, 'balcony'], [4, 6, 1, 'wisp'], [3, 7, 0, 'spikes'], [4, 6, 0, 'flag'],
        [2, 4, 1, 'lift'], [3, 4, 2, 'lift'], [2, 4, 3], [3, 7, 1, 'gloop'],
      ]),
      keep('Crystal Castle', 175, [
        [3, 6, 0, 'flame'], [3, 4, 1, 'lift'], [3, 8, 2, 'gloop'], [4, 6, 0, 'flag'],
        [3, 4, 0, 'flame'], [3, 4, 1, 'lift'], [3, 9, 1, 'wisp', 'coin'], [3, 8, 0, 'spikes'],
        [3, 6, 1, 'flame'],
      ]),
    ],
  },
  {
    name: 'Clockwork Tower',
    courses: [
      openings[2],
      route('Pendulum Run', 170, [
        [0, 9, 0, 'grow'],
        [4, 4, 0, 'ferry'], [3, 4, 1, 'lift'], [4, 5, 2, 'gloop'], [3, 8, 1, 'coin', 'flag'],
        [3, 4, 1, 'ferry'], [4, 4, 1, 'ferry'], [4, 8, 0, 'spikes'], [3, 5, 1, 'wisp'],
        [4, 6, 1, 'grow', 'flag'], [3, 4, 2, 'lift'], [4, 4, 2, 'ferry'], [3, 6, 0, 'gloop'],
      ]),
      route('Chime Climb', 165, [
        [0, 14, 0, 'spikes'],
        [2, 5, 1, 'lift'], [3, 4, 3], [3, 4, 4, 'ferry'], [3, 8, 4, 'flag', 'coin'],
        [4, 6, 2, 'spikes'], [3, 6, 0, 'spikes'], [4, 4, 1, 'lift'], [3, 7, 2, 'flag', 'grow'],
        [4, 4, 3, 'ferry'], [3, 4, 4, 'lift'], [4, 5, 4, 'wisp'], [4, 8, 1, 'balcony'],
      ]),
      keep('Clockwork Castle', 165, [
        [4, 7, 0, 'flame'], [3, 4, 1, 'ferry'], [3, 4, 1, 'lift'], [3, 8, 2, 'flag', 'grow'],
        [3, 4, 1, 'wisp'], [4, 4, 0, 'flame'], [4, 6, 1, 'flame'], [3, 8, 0, 'flag'],
        [4, 4, 1, 'ferry'], [4, 4, 1, 'ferry'], [4, 7, 0, 'spikes'],
      ]),
    ],
  },
  {
    name: 'Dune Ruins',
    courses: [
      openings[3],
      route('Oasis Crossing', 160, [
        [0, 12, 0, 'balcony', 'grow'],
        [4, 7, 0, 'spikes'], [4, 5, 1, 'gloop'], [4, 4, 1, 'ferry'], [3, 9, 0, 'balcony', 'flag'],
        [3, 4, 2, 'lift'], [3, 6, 2, 'wisp'], [5, 8, 0, 'grow', 'flag'], [3, 6, 0, 'gloop'],
        [5, 6, 1, 'spikes'], [3, 4, 2, 'ferry'], [4, 5, 1, 'wisp'], [4, 9, 0, 'spikes'],
      ]),
      route('Pyramid Pass', 155, [
        [0, 11, 0, 'grow', 'coin'],
        [3, 5, 1], [3, 4, 2], [3, 4, 3, 'gloop'], [3, 8, 4, 'flag', 'grow'],
        [4, 4, 3, 'lift'], [3, 4, 2, 'lift'], [4, 6, 1, 'wisp'], [3, 8, 0, 'spikes'],
        [4, 8, 0, 'flag', 'balcony'], [3, 5, 2], [4, 7, 3, 'spikes'], [3, 4, 2, 'ferry'], [3, 5, 1, 'gloop'],
      ]),
      keep('Sun Castle', 155, [
        [3, 6, 1, 'flame'], [4, 7, 0, 'spikes'], [4, 4, 1, 'flame'], [3, 8, 2, 'flag', 'coin'],
        [3, 6, 3, 'gloop'], [4, 4, 2, 'ferry'], [4, 7, 0, 'wisp'], [3, 7, 0, 'flag', 'grow'],
        [4, 5, 1, 'flame'], [4, 5, 1, 'flame'], [3, 4, 2, 'lift'], [4, 8, 0, 'spikes'],
      ]),
    ],
  },
  {
    name: 'Starfall Summit',
    courses: [
      openings[4],
      route('Moonlit March', 150, [
        [0, 11, 0, 'grow'],
        [4, 4, 1, 'wisp'], [3, 5, 2, 'lift'], [4, 6, 3, 'gloop'], [4, 8, 3, 'flag', 'grow'],
        [4, 4, 4, 'ferry'], [4, 5, 5, 'wisp'], [4, 5, 4, 'gloop'], [3, 7, 2, 'spikes'],
        [4, 8, 2, 'flag', 'grow'], [3, 5, 1, 'ferry'], [4, 4, 0, 'ferry'], [4, 5, 1, 'wisp'], [3, 9, 0, 'balcony'],
      ]),
      route('Meteor Trail', 145, [
        [0, 12, 0, 'spikes'],
        [3, 6, 0, 'gloop'], [3, 7, 0, 'spikes'], [5, 5, 1, 'wisp'], [4, 6, 2, 'flag'],
        [4, 4, 2, 'lift'], [4, 4, 3, 'lift'], [3, 7, 4, 'spikes'], [4, 6, 3, 'gloop'],
        [4, 9, 2, 'flag', 'grow'], [4, 4, 2, 'ferry'], [5, 4, 2], [4, 6, 0, 'wisp'], [5, 6, 0, 'gloop'],
      ]),
      keep('Starlight Castle', 145, [
        [4, 5, 0, 'flame'], [3, 4, 1, 'flame'], [4, 6, 0, 'gloop'], [4, 7, 0, 'grow', 'flag'],
        [4, 4, 1, 'lift'], [3, 4, 2, 'ferry'], [4, 6, 3, 'spikes'], [4, 7, 2, 'wisp', 'flag'],
        [4, 4, 1, 'ferry'], [3, 5, 0, 'flame'], [3, 8, 0, 'flame', 'coin'], [4, 5, 1, 'gloop'],
      ]),
    ],
  },
  {
    name: 'Bloomwood',
    courses: [
      route('Treetop Trail', 145, [
        [0, 13, 0, 'balcony', 'grow'],
        [3, 8, 0, 'balcony'], [3, 6, 2, 'gloop'], [4, 5, 3, 'ferry'], [4, 9, 1, 'flag', 'balcony'],
        [3, 4, 2, 'wisp'], [4, 7, 0, 'spikes'], [3, 6, 1, 'grow'], [3, 5, 2, 'lift'],
        [4, 8, 3, 'flag', 'coin'], [4, 6, 3, 'gloop'], [4, 4, 2, 'ferry'], [4, 6, 1, 'spikes'], [4, 5, 0, 'wisp'],
      ]),
      route('Ivy Crossing', 140, [
        [0, 13, 0, 'grow', 'coin'],
        [4, 5, 0, 'wisp'], [3, 4, 1, 'lift'], [4, 6, 1, 'spikes'], [4, 7, 0, 'flag', 'grow'],
        [4, 4, 2], [4, 5, 3, 'gloop'], [3, 4, 3, 'ferry'], [4, 5, 2, 'wisp'],
        [4, 8, 0, 'flag', 'balcony'], [4, 6, 1, 'gloop'], [3, 4, 2, 'lift'], [4, 4, 2, 'ferry'], [4, 8, 0, 'spikes'],
      ]),
      route('Canopy Climb', 140, [
        [0, 9, 0, 'grow'],
        [3, 5, 1, 'lift'], [3, 5, 2], [4, 5, 3, 'lift'], [4, 7, 4, 'flag', 'grow'],
        [4, 5, 5, 'gloop'], [4, 4, 5, 'wisp'], [4, 5, 4, 'spikes'], [4, 4, 3, 'ferry'],
        [4, 7, 2, 'flag', 'grow'], [3, 4, 3, 'lift'], [4, 4, 4], [4, 4, 4, 'ferry'], [4, 6, 2, 'wisp'], [4, 6, 0, 'gloop'],
      ]),
      keep('Thorn Castle', 140, [
        [4, 5, 0, 'flame'], [4, 6, 1, 'gloop'], [3, 4, 1, 'lift'], [3, 8, 2, 'flag', 'coin'],
        [4, 5, 1, 'wisp'], [3, 4, 0, 'flame'], [4, 4, 1, 'flame'], [4, 6, 0, 'spikes'],
        [4, 7, 0, 'flag', 'grow'], [4, 4, 1, 'ferry'], [4, 5, 2, 'gloop'], [4, 5, 1, 'flame'], [4, 5, 0, 'flame'],
      ]),
    ],
  },
  {
    name: 'Frostpeak Pass',
    courses: [
      route('Snowcap Ridge', 135, [
        [0, 12, 0, 'grow', 'coin'],
        [4, 8, 1, 'spikes'], [4, 4, 2, 'ferry'], [3, 6, 2, 'gloop'], [4, 8, 1, 'flag', 'coin'],
        [4, 5, 1, 'wisp'], [4, 4, 2, 'lift'], [3, 4, 3, 'ferry'], [4, 6, 3, 'gloop'],
        [4, 7, 2, 'flag', 'grow'], [3, 5, 1, 'spikes'], [4, 5, 2, 'wisp'], [5, 5, 2], [4, 6, 0, 'gloop'],
      ]),
      route('Ice Floes', 135, [
        [0, 9, 0, 'coin'],
        [4, 4, 0, 'ferry'], [3, 4, 1, 'lift'], [3, 4, 1, 'lift'], [4, 7, 0, 'flag', 'grow'],
        [4, 5, 1, 'wisp'], [4, 4, 0, 'ferry'], [4, 4, 0, 'ferry'], [3, 6, 1, 'gloop'],
        [3, 7, 1, 'flag', 'grow'], [4, 4, 2, 'lift'], [3, 4, 2, 'lift'], [4, 6, 1, 'spikes'], [5, 5, 0, 'wisp'], [4, 6, 0, 'gloop'],
      ]),
      route('Glacier Drop', 130, [
        [0, 12, 0, 'balcony', 'grow'],
        [3, 4, 2], [4, 5, 3, 'gloop'], [3, 4, 4, 'lift'], [4, 8, 5, 'flag', 'coin'],
        [5, 4, 4, 'wisp'], [4, 4, 3, 'ferry'], [5, 6, 1, 'spikes'], [4, 6, 0, 'wisp'],
        [4, 8, 1, 'flag', 'grow'], [4, 4, 2, 'lift'], [4, 4, 3, 'lift'], [4, 6, 4, 'spikes'], [5, 5, 2, 'gloop'], [4, 6, 0, 'wisp'],
      ]),
      keep('Frost Castle', 130, [
        [4, 5, 1, 'flame'], [4, 4, 0, 'flame'], [4, 4, 1, 'ferry'], [3, 8, 2, 'flag', 'grow'],
        [4, 4, 2, 'lift'], [4, 6, 3, 'spikes'], [4, 5, 1, 'wisp'], [4, 5, 0, 'flame'],
        [4, 7, 1, 'flag', 'coin'], [4, 4, 1, 'ferry'], [4, 6, 0, 'flame'], [4, 5, 1, 'wisp'], [4, 6, 0, 'flame', 'gloop'],
      ]),
    ],
  },
  {
    name: 'Emberfall',
    courses: [
      route('Magma Valley', 130, [
        [0, 9, 0, 'grow'],
        [4, 5, 0, 'flame'], [4, 4, 1, 'lift'], [4, 7, 1, 'spikes'], [4, 7, 0, 'flag', 'grow'],
        [4, 4, 1, 'flame'], [4, 5, 2, 'wisp'], [5, 5, 1, 'flame'], [3, 6, 1, 'gloop'],
        [4, 8, 0, 'flag', 'coin'], [4, 4, 1, 'ferry'], [4, 5, 1, 'flame'], [4, 6, 2, 'spikes'], [5, 6, 0, 'flame'],
      ]),
      route('Ashen Arches', 125, [
        [0, 13, 0, 'spikes'],
        [4, 8, 0, 'balcony'], [4, 4, 1, 'flame'], [3, 5, 2, 'gloop'], [4, 7, 1, 'flag', 'coin'],
        [4, 4, 2, 'lift'], [4, 4, 2, 'ferry'], [4, 5, 1, 'wisp'], [5, 6, 0, 'flame'],
        [4, 7, 0, 'flag', 'grow'], [4, 6, 1, 'spikes'], [3, 4, 2, 'ferry'], [4, 4, 1, 'flame'], [4, 6, 1, 'wisp'], [4, 5, 0, 'gloop'],
      ]),
      route('Cinder Climb', 120, [
        [0, 11, 0, 'grow', 'coin'],
        [3, 5, 1, 'flame'], [4, 4, 2, 'lift'], [4, 5, 3, 'wisp'], [4, 7, 3, 'flag', 'grow'],
        [4, 4, 4, 'ferry'], [4, 5, 5, 'gloop'], [5, 5, 3, 'wisp'], [4, 5, 1, 'flame'],
        [4, 7, 0, 'flag', 'coin'], [4, 4, 1, 'flame'], [4, 4, 1, 'flame'], [4, 5, 2, 'lift'], [4, 5, 3, 'spikes'], [4, 5, 2, 'wisp'], [5, 6, 0, 'gloop'],
      ]),
      keep('Ember Castle', 120, [
        [4, 5, 0, 'flame'], [4, 4, 1, 'flame'], [4, 4, 1, 'ferry'], [3, 7, 2, 'flag', 'grow'],
        [4, 5, 1, 'wisp'], [4, 5, 0, 'flame', 'gloop'], [4, 4, 1, 'lift'], [4, 5, 2, 'spikes'],
        [4, 7, 1, 'flag', 'grow'], [4, 4, 1, 'flame'], [4, 4, 1, 'flame'], [4, 4, 2, 'ferry'],
        [4, 5, 1, 'wisp'], [4, 5, 0, 'gloop'], [5, 6, 1, 'flame'],
      ]),
    ],
  },
]

export interface StageInfo {
  index: number
  world: number
  stage: number
  id: string
  name: string
  worldName: string
  castle: boolean
}

export const stages = worlds.flatMap(({ name, courses }, w) => courses.map((course, s) => ({
  course, index: w * courses.length + s, world: w + 1, stage: s + 1, id: `${w + 1}-${s + 1}`,
  name: course.name, worldName: name, castle: s === courses.length - 1,
})))