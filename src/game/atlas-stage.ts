import frames from '../art/poses.webp'
import { flowers, garden, terrainImage } from './images'
import { GATE_TIME } from './fortress'
import { mulberry32, type LevelDef } from './levels'
import type { Frame, Painter, Viewport } from './view'

// For software-only browsers, these are supersampled renders of the same
// meshes, lights and rig, with the same orthographic camera as the live scene.
const atlas = new Image()
atlas.src = frames
const tile = {
  idle: 0, blink: 8, slide: 9, jump: 10, run: 16, gloop: 32, wisp: 40,
  bonus: 48, grow: 49, spent: 50, spikes: 51, arrow: 52, mover: 53, flowers: 54,
  flag: 59, checkpoint: 60, goal: 61,
}
const cycle = (radians: number, count: number) => Math.round(radians * count / (Math.PI * 2)) % count

export class AtlasStage implements Painter {
  private ctx: CanvasRenderingContext2D
  private level!: LevelDef
  private surface: HTMLImageElement | HTMLCanvasElement = garden
  private plants: { x: number; y: number; size: number }[] = []
  private size = 1

  constructor(canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!
  }

  load(level: LevelDef) {
    this.level = level
    this.surface = level.castle ? garden : terrainImage(level.world - 1)
    const rnd = mulberry32(level.decorSeed)
    this.plants = []
    for (const p of level.platforms) {
      if (level.castle || p.moveX || p.moveY || p.block) continue
      for (let dx = -p.w / 2 + .55; dx < p.w / 2 - .23; dx += 3.6 + rnd() * 3.6) {
        this.plants.push({ x: p.x + dx, y: p.y + .06, size: .65 + rnd() * .64 })
      }
    }
  }

  resize(w: number, h: number) {
    this.ctx.canvas.width = w
    this.ctx.canvas.height = h
    this.ctx.imageSmoothingQuality = 'medium'
  }

  private sprite(index: number, x: number, y: number, w: number, h = w) {
    this.ctx.drawImage(atlas, (index % 8) * 256, Math.floor(index / 8) * 256, 256, 256, x - w / 2, -y - h / 2, w, h)
  }

  private glow(x: number, y: number, w: number, h: number, rgb: string) {
    const c = this.ctx
    c.save()
    c.translate(x, -y)
    c.scale(w, h)
    const gradient = c.createRadialGradient(0, 0, 0, 0, 0, .5)
    gradient.addColorStop(0, rgb)
    gradient.addColorStop(1, rgb.slice(0, 7) + '00')
    c.fillStyle = gradient
    c.fillRect(-.5, -.5, 1, 1)
    c.restore()
  }

  private ground(x: number, y: number, w: number) {
    const c = this.ctx
    const span = y === 1 ? 8.8 : 5.8
    const above = span * .109
    const depth = y === 1 ? 3.45 : .96
    const height = above + depth
    const a = x - w / 2, b = x + w / 2
    const curve = y === 1 ? .78 : .4
    c.save()
    c.translate(0, -y)
    c.beginPath()
    c.moveTo(a, -above)
    c.lineTo(b, -above)
    c.bezierCurveTo(b, depth * .54, b - .06, depth, b - curve, depth)
    for (let q = b - curve; q > a + curve; q -= .085) {
      c.lineTo(q, depth + Math.sin(q * 6) * .043 + Math.sin(q * 11) * .03)
    }
    c.bezierCurveTo(a + .16, depth, a, depth * .46, a, -above)
    c.clip()
    for (let i = Math.floor(a / span); i * span < b; ++i) {
      c.drawImage(this.surface, i * span, -above, span + .004, y === 1 ? height : height / .586)
    }
    const shadow = c.createLinearGradient(0, -.02, 0, depth)
    shadow.addColorStop(0, '#290f2800')
    shadow.addColorStop(.68, '#290f2820')
    shadow.addColorStop(1, '#210f2c77')
    c.fillStyle = shadow
    c.fillRect(a, 0, w, depth + .1)
    const shade = c.createLinearGradient(a, 0, b, 0)
    shade.addColorStop(0, '#230e3580')
    shade.addColorStop(.45 / w, '#230e3500')
    shade.addColorStop(1 - .45 / w, '#230e3500')
    shade.addColorStop(1, '#230e3580')
    c.fillStyle = shade
    c.fillRect(a, 0, w, depth + .1)
    c.restore()
  }

  private finish(f: Frame) {
    const { x, y } = this.level.goal
    const c = this.ctx
    const pole = c.createLinearGradient(x - .08, 0, x + .08, 0)
    pole.addColorStop(0, '#afa6b0')
    pole.addColorStop(.36, '#fff')
    pole.addColorStop(1, '#86a1c2')
    c.fillStyle = pole
    c.fillRect(x - .074, -y - 4.9, .148, 4.9)
    const top = c.createRadialGradient(x - .058, -y - 4.98, 0, x, -y - 4.9, .2)
    top.addColorStop(0, '#fffbc2')
    top.addColorStop(.53, '#ffcd11')
    top.addColorStop(1, '#c66b0d')
    c.fillStyle = top
    c.beginPath()
    c.arc(x, -y - 4.9, .195, 0, 2 * Math.PI)
    c.fill()
    const slide = f.state === 'flagslide' ? 1 - f.stateT / 1.2 : Number(f.state === 'levelclear' || f.state === 'won')
    this.sprite(tile.goal + Math.floor(f.clock * 5) % 3, x + .65, y + 4.314 - slide * 3.42, 1.5)
  }

  draw(f: Frame, view: Viewport, dt: number) {
    const { width, height, x, y } = view
    const { p, clock, state } = f
    const c = this.ctx
    if (!atlas.complete || !garden.complete) return
    const sx = c.canvas.width / width, sy = c.canvas.height / height
    const visible = (cx: number, w = 1.6) => Math.abs(cx - x) < width * .5 + w
    c.resetTransform()
    c.clearRect(0, 0, c.canvas.width, c.canvas.height)
    c.setTransform(sx, 0, 0, sy, (width / 2 - x) * sx, (height / 2 + y) * sy)
    this.plants.forEach(plant => {
      if (visible(plant.x)) this.sprite(tile.flowers + flowers[this.level.world - 1], plant.x, plant.y + .32 * plant.size, 1.16 * plant.size)
    })
    let ground = -Infinity
    f.plats.forEach((pl, i) => {
      const { x, top, w } = pl
      if (!visible(x, w * .5)) return
      if (top <= p.y + .08 && Math.abs(p.x - x) <= w / 2 + .05) ground = Math.max(ground, top)
      const data = this.level.platforms[i]
      if (data.block) {
        const face = pl.used ? tile.spent : data.item === 'grow' ? tile.grow : tile.bonus
        this.sprite(face, x, top - .49 + .16 * Math.sin(Math.PI * pl.bump), 1.16)
      } else if (data.moveX || data.moveY) this.sprite(tile.mover, x, top - .5, w * 1.04, 3.12)
      else if (!this.level.castle) this.ground(x, top, w)
    })
    this.sprite(tile.arrow, 1.1, 1.55, 1.25)
    this.level.checkpoints.forEach((pt, i) => {
      if (visible(pt.x)) this.sprite(i <= f.activeCp ? tile.checkpoint : tile.flag, pt.x, pt.y + .93, 2.1)
    })
    if (!this.level.castle && visible(this.level.goal.x)) this.finish(f)
    this.level.spikes.forEach(pt => { if (visible(pt.x)) this.sprite(tile.spikes, pt.x, pt.y + .35, 1.15) })
    f.coins.forEach((coin, i) => {
      const pt = this.level.coins[i]
      if (coin.taken || !visible(pt.x)) return
      // The four smaller rows below the cast are the full 32-frame coin turn.
      const angle = cycle((clock + i * .256) * 3.64, 32)
      c.drawImage(atlas, angle % 8 * 160, 2048 + Math.floor(angle / 8) * 160, 160, 160,
        pt.x - .37, -pt.y - Math.sin(clock * 2.8 + pt.x) * .064 - .37, .74, .74)
    })
    f.enemies.forEach((e, i) => {
      if (!visible(e.x) || (!e.alive && e.deadT <= 0)) return
      const air = this.level.enemies[i].flying
      const index = (air ? tile.wisp : tile.gloop) + cycle((clock + e.phase) * (air ? 13 : 8), 8)
      if (air) this.glow(e.x, e.y + .35, 1.3, 1.3, '#73faffcc')
      else this.glow(e.x, e.y, 1, .123, '#2e0a17bb')
      c.save()
      c.translate(e.x, -e.y)
      c.scale(e.dir, e.alive ? 1 : e.deadT * .66)
      this.sprite(index, 0, .41, air ? 1.25 : 1.1)
      c.restore()
    })
    this.size += ((p.big ? 1.54 : 1) - this.size) * (1 - Math.exp(-dt * 20))
    if (p.y - ground < 5) this.glow(p.x, ground, .96 * this.size, .15, '#291029a8')
    const entered = this.level.castle && (state === 'levelclear' || state === 'won')
    if (!entered && (p.invuln <= 0 || Math.floor(clock * 13) % 3 !== 0)) {
      const dying = state === 'dying' ? 1 - f.stateT / 1.4 : 0
      let index = tile.idle + cycle(clock * 3.8, 8)
      if (dying || (clock + 1) % 3.75 < .105) index = tile.blink
      if (state === 'flagslide') index = tile.slide
      else if (!p.grounded && !dying) index = tile.jump + cycle(clock * 7, 6)
      else if (Math.abs(p.vx) > .3 && !dying) index = tile.run + cycle(f.stride, 16)
      c.save()
      c.translate(p.x, -p.y - .66 * Math.sin(dying * Math.PI))
      c.rotate(-dying * Math.PI * 2)
      c.scale(this.size * p.facing, this.size)
      if (state === 'entering') c.scale(f.stateT / GATE_TIME, f.stateT / GATE_TIME)
      this.sprite(index, 0, .57, 1.5)
      c.restore()
    }
    for (const q of f.puffs) this.glow(q.x, q.y, q.life * .46, q.life * .46, '#' + q.color.toString(16).padStart(6, '0'))
  }

  dispose() {
    this.ctx.canvas.width = this.ctx.canvas.height = 0
  }
}