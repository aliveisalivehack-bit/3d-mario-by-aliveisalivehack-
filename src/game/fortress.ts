import type { LevelDef, Point } from './levels'

export const LAVA = -.35
export const KEEPER_HEIGHT = 1.62
export const STUN_TIME = .44
export const GATE_TIME = 1.15

export interface Keeper extends Point {
  hp: number
  maxHp: number
  age: number
  stunned: number
  falling: number
  facing: number
}

export function newKeeper(level: LevelDef): Keeper | null {
  if (!level.castle) return null
  const hp = level.world === 8 ? 4 : 1 + Math.floor(level.world / 3)
  return { hp, maxHp: hp, x: level.goal.x - 5, y: level.goal.y, age: 0, stunned: 0, falling: 0, facing: -1 }
}

// A pause between patrols makes the crown a predictable landing target.
export function patrol(k: Keeper, level: LevelDef, dt: number) {
  if (k.hp <= 0) {
    k.falling = Math.max(0, k.falling - dt)
    return
  }
  k.stunned = Math.max(0, k.stunned - dt)
  if (k.stunned > 0) return
  k.age += dt
  const phase = k.age * (.89 + level.world * .09)
  k.facing = Math.cos(phase) > 0 ? -1 : 1
  k.x = level.goal.x - 5 - Math.sin(phase) * (1.42 + level.world * .096)
  const leap = level.world < 4 ? 0 : Math.max(0, Math.sin(phase * 1.85 - 1.2)) ** 6
  k.y = level.goal.y + leap * (.24 + level.world * .09)
}

// Every vent has a warning interval, followed by one parabolic burst.
export function fireAt(x: number, time: number, world: number) {
  const period = 3.15 - .108 * world
  const phase = (time + x * .53) % period
  const t = phase / 1.39
  const y = LAVA - .41 + (2.84 + .14 * world) * (1 - (t * 2 - 1) ** 2)
  const warning = Math.max(0, 1 - (period - phase) / .55)
  return { x, y, warning }
}