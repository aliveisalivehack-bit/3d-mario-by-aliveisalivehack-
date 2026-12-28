import type { GameState } from './engine'
import type { LevelDef, Point } from './levels'
import type { Motion } from './models/pip'
import { Stage } from './stage'
import { AtlasStage } from './atlas-stage'

export interface Puff extends Point {
  vx: number
  vy: number
  life: number
  color: number
}

export interface Frame {
  p: Point & Motion
  plats: { x: number; top: number; w: number; used: boolean; bump: number }[]
  enemies: (Point & { alive: boolean; dir: number; deadT: number; phase: number })[]
  coins: { taken: boolean }[]
  puffs: Puff[]
  activeCp: number
  state: GameState
  stateT: number
  clock: number
  stride: number
  shake: number
}

export interface Viewport {
  x: number
  y: number
  width: number
  height: number
  sky: { left: number; bottom: number; width: number; height: number }
}

export interface Painter {
  load(level: LevelDef): void
  resize(w: number, h: number): void
  draw(frame: Frame, camera: Viewport, dt: number): void
  dispose(): void
}

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))

export class GameView {
  private surface = document.createElement('canvas')
  private scene: Painter
  private observer: ResizeObserver
  private level!: LevelDef
  private snap = true
  private cx = 0
  private cy = 0
  private lastFloor = 1
  private reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  private view: Viewport = { x: 0, y: 0, width: 1, height: 1, sky: { left: 0, bottom: 0, width: 1, height: .928 } }

  constructor(container: HTMLElement) {
    // Let the browser tell us if rendering the full meshes would run on the CPU.
    const gl = this.surface.getContext('webgl2', {
      antialias: true, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true,
    })
    this.scene = gl ? new Stage(this.surface, gl) : new AtlasStage(this.surface)
    container.append(this.surface)
    const resize = () => {
      const w = container.clientWidth || innerWidth
      const h = container.clientHeight || innerHeight
      const aspect = w / h
      const view = this.view
      // Keep enough of the approaching platform visible, even in portrait.
      view.height = Math.max(8.5, Math.min(18.4, 8.4 / aspect))
      view.width = view.height * aspect
      view.sky.width = Math.min(.9, aspect * .52)
      const density = Math.min(2.5, devicePixelRatio, Math.sqrt(2_600_000 / (w * h)))
      this.scene.resize(Math.round(w * density), Math.round(h * density))
      this.snap = true
    }
    this.observer = new ResizeObserver(resize)
    this.observer.observe(container)
    resize()
  }

  load(level: LevelDef) {
    this.level = level
    this.lastFloor = level.spawn.y
    this.snap = true
    this.scene.load(level)
  }

  draw(f: Frame, dt: number) {
    if (!this.snap && !dt) return
    const { p } = f
    const { width, height, sky } = this.view
    const start = Math.max(width / 2 - 1.04, this.level.spawn.x + width * .18)
    const tx = clamp(p.x + width * .14 + p.vx * .132, start, this.level.goal.x - width * .21)
    // Follow the terrain, not every small movement of a jump. Only tall hops
    // push the upper edge of the dead zone. A respawn cuts back to the checkpoint.
    if (p.grounded || this.snap) this.lastFloor = p.y
    const center = this.level.spawn.y + Math.min(height * .218, 2.38)
    const ty = center + Math.max(0, Math.min(this.lastFloor, p.y) - 1, p.y - 2.58)
    const cut = this.snap || Math.abs(p.x - this.cx) > width * .54
    this.cx += (tx - this.cx) * (cut ? 1 : 1 - Math.exp(-dt * 10))
    this.cy += (ty - this.cy) * (cut ? 1 : 1 - Math.exp(-dt * 5.2))
    const shake = this.reduced ? 0 : f.shake * .175
    this.view.x = this.cx + Math.sin(137 * f.clock) * shake
    this.view.y = this.cy + Math.cos(87 * f.clock) * shake
    sky.left = clamp((this.cx - start) / (this.level.goal.x - start)) * (1 - sky.width)
    sky.bottom = .008 + .062 * clamp((this.cy - center) / 6)
    this.scene.draw(f, this.view, this.snap ? 1 : dt)
    this.snap = false
  }

  dispose() {
    this.observer.disconnect()
    this.scene.dispose()
    this.surface.remove()
  }
}