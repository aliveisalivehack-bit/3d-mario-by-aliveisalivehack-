import * as T from 'three'
import { mulberry32, type LevelDef } from './levels'
import { flowers as plantTypes, terrainImage } from './images'
import { GATE_TIME } from './fortress'
import { attach, disposeTree, studioLights } from './models/sculpt'
import { makePip } from './models/pip'
import { animateEnemy, makeGloop, makeWisp } from './models/enemies'
import { island, makeFlowers, makeMover } from './models/islands'
import { imageMap, makeBlock, makeCoin, makeFlag, makeSign, makeSpikes, softSpot, spinCoin } from './models/props'
import type { Frame, Painter, Viewport } from './view'

// The camera looks slightly down. Project the different depth layers onto the
// same gameplay plane, so screen-space landings stay true to the physics.
function place(obj: T.Object3D, x: number, y: number, z: number) {
  obj.position.set(x, y + z * .1, z)
}

export class Stage implements Painter {
  private renderer: T.WebGLRenderer
  private scene = new T.Scene()
  private camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60)
  private model = makePip()
  private ground = new T.Group()
  private shadow = softSpot(0x2c1226, .72)
  private level!: LevelDef
  private islands: T.Object3D[] = []
  private foes: T.Group[] = []
  private coins: T.Group[] = []
  private flags: ReturnType<typeof makeFlag>[] = []
  private particles: T.Sprite[] = []
  private mote = softSpot(0xffffff)

  constructor(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
    this.renderer = new T.WebGLRenderer({ canvas, context })
    this.scene.add(this.ground, this.shadow, this.model.root, studioLights())
    this.camera.rotation.x = -Math.atan(.1)
  }

  load(level: LevelDef) {
    this.level = level
    disposeTree(this.ground)
    let surface: T.MeshBasicMaterial | null = null
    const flowers = level.castle ? null : makeFlowers(plantTypes[level.world - 1])
    if (!level.castle) {
      const turf = imageMap(terrainImage(level.world - 1))
      turf.wrapS = T.RepeatWrapping
      turf.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy())
      surface = new T.MeshBasicMaterial({ map: turf, alphaTest: .43, vertexColors: true })
    }
    const random = mulberry32(level.decorSeed)
    const spent = makeBlock('spent')
    const movers = new Map<number, T.Group>()
    this.islands = level.platforms.map(platform => {
      const { x, y, w, block, moveX, moveY } = platform
      const root = attach(this.ground, new T.Group(), x, y, 0)
      if (block) {
        root.add(makeBlock(platform.item!), spent.clone())
      } else if (moveX || moveY) {
        if (!movers.has(w)) movers.set(w, makeMover(w))
        root.add(movers.get(w)!.clone())
      } else if (surface && flowers) {
        root.add(island(platform, surface))
        for (let dx = -w / 2 + .55; dx < w / 2 - .23; dx += 3.6 + random() * 3.6) {
          const bush = attach(root, flowers.clone(), dx, -.025, -.85)
          bush.rotation.y = random() * 1.2 - .6
          bush.scale.setScalar(.62 + random() * .72)
        }
      }
      return root
    })
    attach(this.ground, makeSign(), 1.1, level.spawn.y, -.63)
    if (level.spikes.length) {
      const spikes = makeSpikes()
      for (const s of level.spikes) attach(this.ground, spikes.clone(), s.x, s.y, .16)
    }
    const gloop = makeGloop()
    const wisp = level.enemies.some(e => e.flying) ? makeWisp() : null
    const halo = softSpot(0x69f8ff, .69)
    const contact = softSpot(0x2c1226, .69)
    this.foes = level.enemies.map(e => {
      const root = new T.Group()
      if (e.flying) {
        const glow = halo.clone()
        glow.scale.setScalar(1.38)
        root.add(wisp!.clone())
        attach(root, glow, 0, .3, -.33)
      } else {
        const shade = contact.clone()
        shade.scale.set(.95, .13, 1)
        root.add(gloop.clone())
        attach(root, shade, 0, 0, -.29)
      }
      this.ground.add(root)
      return root
    })
    const coin = makeCoin()
    this.coins = level.coins.map(() => attach(this.ground, coin.clone(), 0, 0, 0))
    const flags = level.castle ? level.checkpoints : [...level.checkpoints, level.goal]
    this.flags = flags.map((at, i) => {
      const flag = makeFlag(i === level.checkpoints.length)
      this.ground.add(flag.root)
      place(flag.root, at.x, at.y, -.32)
      return flag
    })
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height, false)
  }

  draw(f: Frame, view: Viewport, dt: number) {
    const { x, y, width, height } = view
    const { p, clock, state } = f
    const inside = (cx: number) => Math.abs(cx - x) < width * .5 + 1.6
    const cam = this.camera
    cam.left = -width / 2
    cam.right = width / 2
    cam.top = height * .5 / Math.hypot(1, .1)
    cam.bottom = -cam.top
    cam.updateProjectionMatrix()
    cam.position.set(x, y + 2, 20)

    let under = -Infinity
    f.plats.forEach((pl, i) => {
      const obj = this.islands[i]
      if (pl.top < p.y + .08 && Math.abs(pl.x - p.x) <= pl.w / 2 + .05) under = Math.max(under, pl.top)
      obj.visible = Math.abs(pl.x - x) < (width + pl.w) / 2 + 1
      if (!obj.visible) return
      obj.position.x = pl.x
      obj.position.y = pl.top
      if (this.level.platforms[i].block) {
        obj.children[0].visible = !pl.used
        obj.children[1].visible = pl.used
        obj.position.y = pl.top + .16 * Math.sin(Math.PI * pl.bump)
      }
    })
    this.shadow.visible = under > -Infinity && p.y - under < 5
    if (this.shadow.visible) {
      place(this.shadow, p.x, under + .008, .54)
      this.shadow.scale.set(p.big ? 1.32 : .9, p.big ? .21 : .146, 1)
      this.shadow.material.opacity = .67 * Math.max(0, 1 - .21 * (p.y - under))
    }

    f.coins.forEach(({ taken }, i) => {
      const c = this.coins[i]
      const at = this.level.coins[i]
      c.visible = !taken && inside(at.x)
      if (!c.visible) return
      place(c, at.x, at.y + Math.sin(clock * 2.8 + at.x) * .064, .59)
      spinCoin(c, clock + i * .256)
    })
    f.enemies.forEach((e, i) => {
      const root = this.foes[i]
      root.visible = (e.alive || e.deadT > 0) && inside(e.x)
      if (!root.visible) return
      place(root, e.x, e.y, .58)
      const character = root.children[0] as T.Group
      if (e.alive) animateEnemy(character, !!this.level.enemies[i].flying, clock + e.phase, e.dir)
      else character.scale.y = Math.max(.01, .33 * e.deadT * 2)
    })
    const slide = state === 'flagslide' ? 1 - f.stateT / 1.2 : Number(state === 'levelclear' || state === 'won')
    this.flags.forEach((flag, i) => {
      if (inside(flag.root.position.x)) flag.update(clock, i <= f.activeCp, i === this.level.checkpoints.length ? slide : 0)
    })

    const dying = state === 'dying' ? 1 - f.stateT / 1.4 : 0
    place(this.model.root, p.x, p.y + .66 * Math.sin(dying * Math.PI), .9)
    this.model.pose(p, clock, dt, f.stride, dying, state === 'flagslide')
    if (state === 'entering') this.model.root.scale.multiplyScalar(f.stateT / GATE_TIME)
    if (this.level.castle && (state === 'levelclear' || state === 'won')) this.model.root.visible = false
    while (this.particles.length < f.puffs.length) {
      const particle = attach(this.scene, this.mote.clone(), 0, 0, 0)
      particle.material = this.mote.material.clone()
      this.particles.push(particle)
    }
    this.particles.forEach((dot, i) => {
      const puff = f.puffs[i]
      dot.visible = !!puff
      if (!puff) return
      place(dot, puff.x, puff.y, 1.4)
      dot.material.color.setHex(puff.color)
      dot.scale.setScalar(.46 * puff.life)
    })
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    this.model.dispose()
    this.mote.material.map?.dispose()
    this.mote.material.dispose()
    disposeTree(this.scene)
    this.renderer.dispose()
  }
}