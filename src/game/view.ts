import type { GameState } from './engine'
import type { LevelDef, Point } from './levels'
import type { Motion } from './models/pip'
import type { Keeper } from './fortress'
import { Stage } from './stage'
import { AtlasStage } from './atlas-stage'
import { halls, skies } from './images'
import { masonry, paintFortress } from './castle-art'
import castle from '../art/sky-castle.webp'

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
  keeper: Keeper | null
  platTime: number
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
  private backdrop = document.createElement('canvas').getContext('2d', { alpha: false })!
  private building = new Image()
  private stone: HTMLCanvasElement | null = null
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
    let scene: Painter | null = null
    try {
      const gl = this.surface.getContext('webgl2', {
        antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true,
      })
      if (gl) scene = new Stage(this.surface, gl)
    } catch {
      scene = null
    }
    this.scene = scene ?? new AtlasStage(this.surface)
    this.building.src = castle
    this.surface.style.position = 'absolute'
    this.surface.style.inset = '0'
    container.append(this.backdrop.canvas, this.surface)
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
      this.backdrop.canvas.width = Math.round(w * density)
      this.backdrop.canvas.height = Math.round(h * density)
      this.snap = true
    }
    this.observer = new ResizeObserver(resize)
    this.observer.observe(container)
    resize()
  }

  load(level: LevelDef) {
    this.level = level
    this.stone = level.castle ? masonry(level.world) : null
    this.lastFloor = level.spawn.y
    this.snap = true
    this.scene.load(level)
  }

  // The painted backdrop and castle hazards use a common camera and clock
  // beneath both the live 3D and pre-rendered characters.
  private scenery(f: Frame) {
    const c = this.backdrop
    const { canvas } = c
    const { x, y, width, height, sky } = this.view
    const { world, stage, castle, vents, goal } = this.level
    const image = (castle ? halls : skies)[world - 1]
    if (!image.naturalWidth) return
    c.resetTransform()
    if (stage === 2) {
      c.translate(canvas.width, 0)
      c.scale(-1, 1)
    }
    c.drawImage(image, sky.left * image.width, (1 - sky.bottom - sky.height) * image.height,
      sky.width * image.width, sky.height * image.height, 0, 0, canvas.width, canvas.height)
    if (stage !== 1) {
      const light = c.createLinearGradient(0, 0, 0, canvas.height)
      light.addColorStop(0, castle ? '#120d4466' : stage === 2 ? '#0062ce17' : '#35228d5c')
      light.addColorStop(.65, castle ? '#140d3647' : stage === 2 ? '#ffc46724' : '#ffa74c23')
      light.addColorStop(1, castle ? '#1e0a30cf' : '#3d126944')
      c.fillStyle = light
      c.fillRect(0, 0, canvas.width, canvas.height)
    }
    const sx = canvas.width / width, sy = canvas.height / height
    c.setTransform(sx, 0, 0, sy, (width * .5 - x) * sx, (height * .5 + y) * sy)
    if (stage === 3 && this.building.naturalWidth) {
      const distance = goal.x - x
      const castleWidth = Math.min(width * .2, 3.1)
      c.globalAlpha = .77
      c.drawImage(this.building, x + width * .36 + distance * .49 - castleWidth, -5.4 + Math.sin(f.clock) * .08, castleWidth, castleWidth * 1.13)
      c.globalAlpha = 1
    }
    if (!castle && !this.reduced && world >= 6) {
      // Pollen, snow, and embers drift more slowly than the playable layer.
      const t = f.platTime
      const speed = world === 7 ? .9 : -.53
      c.fillStyle = ['#ffe679cc', '#ffffffdb', '#ffbf41da'][world - 6]
      for (let i = 0; i < width * 5; ++i) {
        const u = ((i * 3.17 - x * .22 + Math.cos(i + t) * .36) % width + width) % width
        const v = ((i * 5.7 + t * speed + y * .25) % height + height) % height
        c.globalAlpha = .58 + .36 * Math.sin(t * 2 + i)
        c.beginPath()
        c.arc(x + u - width * .5, v - y - height * .5, .012 + .008 * (i % 3), 0, Math.PI * 2)
        c.fill()
      }
      c.globalAlpha = 1
    }
    if (castle || vents.length) paintFortress(c, f, this.level, this.view, this.stone)
  }

  draw(f: Frame, dt: number) {
    if (!this.snap && !dt) return
    const { p } = f
    const { width, height, sky } = this.view
    const start = Math.max(width / 2 - 1.04, this.level.spawn.x + width * .18)
    // On narrow screens keep the keeper in view even at the locked door.
    const endPadding = f.keeper?.hp ? clamp(8 - width * .5, width * .21, width * .42) : width * .21
    const tx = clamp(p.x + width * .14 + p.vx * .132, start, this.level.goal.x - endPadding)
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
    if (this.level.stage === 2) sky.left = 1 - sky.width - sky.left
    sky.bottom = .008 + .062 * clamp((this.cy - center) / 6)
    this.scenery(f)
    this.scene.draw(f, this.view, this.snap ? 1 : dt)
    this.snap = false
  }

  dispose() {
    this.observer.disconnect()
    this.scene.dispose()
    this.surface.remove()
    this.backdrop.canvas.remove()
  }
}