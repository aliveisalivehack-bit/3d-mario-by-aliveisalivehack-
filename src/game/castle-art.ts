import { fireAt, KEEPER_HEIGHT, LAVA, STUN_TIME } from './fortress'
import { mulberry32, type LevelDef } from './levels'
import type { Frame, Viewport } from './view'
import closedDoor from '../art/gate.webp'
import flame from '../art/fire.webp'
import sconce from '../art/torch.webp'
import warden from '../art/keeper.webp'

const [gate, fire, torch, keeper] = [closedDoor, flame, sconce, warden].map(url => {
  const image = new Image()
  image.src = url
  return image
})

const walls = ['#5c6896', '#54538c', '#65596e', '#966450', '#514487', '#3c6366', '#658bbc', '#573346']
const jewels = ['#2199fe', '#5dfdff', '#ffa81a', '#11debf', '#ed92ff', '#bbff56', '#b6fcff', '#ff4211']
const coats = [[.58, 0, 1], [0, .61, 1], [.97, .42, .03], [.98, .14, .36], [.38, .17, 1], [.06, .8, .43], [.48, .89, 1.21], [1, .12, .045]]
const dyed = new Map<number, HTMLCanvasElement>()
const brickSpan = 8
const tau = Math.PI * 2
type Ctx = CanvasRenderingContext2D

// Recolor only the violet fur, retaining the highlights, eyes and gold trim.
function guardian(world: number) {
  if (world === 1 || !keeper.naturalWidth) return keeper
  const cached = dyed.get(world)
  if (cached) return cached
  const sprite = document.createElement('canvas')
  const w = sprite.width = keeper.naturalWidth
  const h = sprite.height = keeper.naturalHeight
  const c = sprite.getContext('2d')!
  c.drawImage(keeper, 0, 0)
  const pixels = c.getImageData(0, 0, w, h)
  const data = pixels.data
  const tint = coats[world - 1]
  for (let i = 0; i < data.length; i += 4) {
    const green = data[i + 1]
    const saturation = data[i + 2] - green
    if (saturation <= 6 || data[i] < green || data[i] > data[i + 2]) continue
    for (let ch = 0; ch < 3; ch++) data[i + ch] = green + saturation * tint[ch]
  }
  c.putImageData(pixels, 0, 0)
  dyed.set(world, sprite)
  return sprite
}

function gradient(c: Ctx, y: number, h: number, ...bands: string[]) {
  const paint = c.createLinearGradient(0, y, 0, y + h)
  bands.forEach((color, i) => paint.addColorStop(i / (bands.length - 1), color))
  return paint
}

// Bake one repeating section of dressed stone and the enamel-and-brass rail.
// The top ten pixels are the visible upper surface of the landing.
export function masonry(world: number) {
  const strip = document.createElement('canvas')
  strip.width = 1024
  strip.height = 512
  const c = strip.getContext('2d')!
  const random = mulberry32(world * 101)
  const block = (x: number, y: number, w: number, h: number, fill: string | CanvasGradient, radius = 7) => {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, w, h, radius)
    c.fill()
  }
  block(0, 0, 1024, 512, '#181328', 0)
  for (let row = 0; row < 8; row++) {
    const y = row ? 60 + (row - 1) * 72 : 0
    const h = row ? 72 : 42
    for (let i = -1; i < 8; i++) {
      const x = i * 128 + (row % 2) * 64
      block(x + 1, y, 126, h - 3, gradient(c, y, h, '#f3e5d3', '#555471', '#242139'))
      block(x + 4, y + 4, 120, h - 13, walls[world - 1], 5)
      c.globalAlpha = .57 + .35 * random()
      block(x + 4, y + 4, 120, h - 13, gradient(c, y, h, '#e3eaff44', '#14173715', '#1f163e62'), 5)
      if (row > 0) {
        block(x + 5, y + 5, 118, h - 15, random() < .5 ? '#ffbabc0c' : '#0a0e2724', 6)
        for (let mark = 0; mark < 5; ++mark) {
          const dx = x + 9 + random() * 99
          const dy = y + 10 + random() * 43
          block(dx, dy, 2 + random() * 9, 2 + random() * 3, '#14102b40', 2)
        }
      }
      c.globalAlpha = 1
    }
  }
  const brass = ['#fff7c7', '#ffdb70', '#bc6020', '#743200']
  block(0, 38, 1024, 22, '#101432', 0)
  for (const y of [0, 37, 54]) block(0, y, 1024, y ? 7 : 11, gradient(c, y, y ? 7 : 11, ...brass), 0)
  for (let i = 0; i < 8; ++i) {
    c.save()
    c.translate(64 + i * 128, 48)
    c.rotate(Math.PI / 4)
    block(-13, -13, 26, 26, '#452336', 3)
    block(-11, -11, 22, 22, gradient(c, -10, 21, ...brass), 3)
    block(-7, -7, 14, 14, jewels[world - 1], 2)
    block(-5, -5, 7, 4, '#ffffffcf', 2)
    c.restore()
  }
  const pixels = c.getImageData(0, 0, strip.width, strip.height)
  for (let p = 0; p < pixels.data.length; p += 4) {
    const grain = (random() - .5) * 14
    for (let ch = 0; ch < 3; ch++) pixels.data[p + ch] += grain
  }
  c.putImageData(pixels, 0, 0)
  return strip
}

function glow(c: Ctx, x: number, y: number, size: number, color: string) {
  const halo = c.createRadialGradient(x, y, 0, x, y, size)
  halo.addColorStop(0, color)
  halo.addColorStop(1, `${color.slice(0, 7)}00`)
  c.fillStyle = halo
  c.fillRect(x - size, y - size, 2 * size, 2 * size)
}

function lava(c: Ctx, t: number, left: number, right: number) {
  c.save()
  c.translate(0, -LAVA)
  c.fillStyle = gradient(c, -.95, 1.04, '#ff501000', '#ff45002a', '#fe57159f')
  c.fillRect(left, -.95, right - left, 1)
  const colors = ['#fffda4', '#ffcf09', '#ff7e00', '#fc3302', '#bc0c16', '#610e23', '#2c1020']
  colors.forEach((color, layer) => {
    const down = layer * layer * .045
    c.beginPath()
    c.moveTo(left, down + 1)
    for (let x = left; x <= right + .081; x += .08) {
      const wave = Math.sin(6 * x + layer + t * 2) + .6 * Math.sin(x * 9 - t * 4 + layer)
      c.lineTo(x, down + wave * (.03 + layer * .015))
    }
    c.lineTo(right + .1, down + 1)
    c.fillStyle = gradient(c, down - .09, .55, color, colors[layer + 1] ?? '#23111f')
    c.fill()
  })
  c.fillStyle = '#23111f'
  c.fillRect(left, 2.34, right - left, 11)
  for (let i = Math.floor(left * 5); i < right * 5; i++) {
    const f = (t * .85 + i * .713) % 1
    c.fillStyle = `rgba(255,221,74,${1 - f})`
    c.beginPath()
    c.arc(i / 5 + .12 * Math.sin(i + t * 4), .17 - f * (.8 + .68 * Math.cos(i)), .014 + .018 * (1 - f), 0, tau)
    c.fill()
  }
  c.restore()
}

function stone(c: Ctx, strip: HTMLCanvasElement, x: number, top: number, w: number, time: number) {
  const base = top === 1
  const h = base ? 3.9 : 1.08
  c.save()
  c.translate(x - w / 2, -top - .075)
  c.beginPath()
  c.roundRect(0, 0, w, h, .08)
  c.clip()
  for (let dx = 0; dx < w; dx += brickSpan) c.drawImage(strip, dx, 0, brickSpan + .004, 4)
  const edge = c.createLinearGradient(0, 0, w, 0)
  edge.addColorStop(0, '#0a082060')
  edge.addColorStop(.24 / w, '#11051800')
  edge.addColorStop(1 - .28 / w, '#11051800')
  edge.addColorStop(1, '#0a08208f')
  c.fillStyle = edge
  c.fillRect(0, 0, w, h)
  c.fillStyle = gradient(c, .36, h - .36, '#12081700', '#08091981', '#0b0a1ad0')
  c.fillRect(0, .36, w, h - .36)
  if (base) {
    c.fillStyle = gradient(c, .65, 2.65, '#ff370000', '#ff44003d', '#e02a081c')
    c.fillRect(0, .65, w, 2.65)
    for (let dx = 1.3; dx < w - .5; dx += 4) {
      const pulse = Math.sin(time * 9 + dx) * .038 + Math.sin(time * 15) * .023
      glow(c, dx, .81, .79 + pulse, '#ff8e119e')
      c.drawImage(torch, dx - .158, .57 + pulse, .47, .99 - pulse)
    }
  }
  c.restore()
}

function drawGate(c: Ctx, frame: Frame, level: LevelDef) {
  const { goal } = level
  const t = frame.clock
  c.save()
  c.translate(goal.x, -goal.y)
  c.drawImage(gate, -1.71, -3.06, 3.42, 3.13)
  if (frame.keeper?.hp === 0) {
    // Light spills past the original arch while the lock disappears.
    glow(c, 0, -1.28, 2.8 + .15 * Math.cos(t * 4), '#fff69fbd')
    c.beginPath()
    c.moveTo(-.772, .035)
    c.lineTo(-.772, -1.69)
    c.arc(0, -1.69, .772, Math.PI, tau)
    c.lineTo(.772, .035)
    c.clip()
    c.fillStyle = gradient(c, -2.5, 2.5, '#29befc', '#98fffb', '#fffeee', '#ffe377')
    c.fillRect(-1, -2.5, 2, 2.58)
    for (let i = 0; i < 21; i++) {
      const x = .69 * Math.sin(i * 17)
      const y = -((.57 * t + i * .91) % 2.5)
      c.fillStyle = '#fff'
      c.fillRect(x - .04, y, .08, .024)
      c.fillRect(x - .012, y - .05, .024, .12)
    }
  }
  c.restore()
}

function drawKeeper(c: Ctx, frame: Frame, world: number) {
  const k = frame.keeper!
  if (!k.hp && !k.falling) return
  const pulse = Math.sin(k.age * 8)
  const stun = Math.sin(Math.PI * k.stunned / STUN_TIME)
  const size = k.hp ? 1 : k.falling / .6
  c.save()
  c.translate(k.x, -k.y)
  c.scale(size, size)
  c.save()
  c.scale(1, .2)
  glow(c, 0, 0, .86, '#1d082fb8')
  c.restore()
  c.save()
  if (!k.hp) c.rotate((1 - size) * tau)
  c.scale(k.facing, 1)
  c.rotate(.044 * pulse)
  const height = (KEEPER_HEIGHT + .065) * (1 + .035 * pulse - .45 * stun)
  if (k.stunned) glow(c, 0, -.8, 1.52, '#ffbd2780')
  c.drawImage(guardian(world), -.727, -height, 1.454, height + .024)
  c.restore()
  for (let i = 0; i < k.maxHp && k.hp; i++) {
    c.save()
    c.translate((i - (k.maxHp - 1) * .5) * .37, -KEEPER_HEIGHT - .44)
    c.beginPath()
    c.moveTo(0, .158)
    c.bezierCurveTo(-.33, -.044, -.097, -.24, 0, -.084)
    c.bezierCurveTo(.097, -.24, .33, -.044, 0, .158)
    c.lineWidth = .044
    c.strokeStyle = '#230c42'
    c.stroke()
    c.fillStyle = i < k.hp ? gradient(c, -.15, .28, '#ff92a6', '#ff2446', '#c10d2b') : '#514469'
    c.fill()
    c.restore()
  }
  c.restore()
}

export function paintFortress(c: Ctx, frame: Frame, level: LevelDef, view: Viewport, strip: HTMLCanvasElement | null) {
  const left = view.x - view.width * .5 - 1
  const right = left + view.width + 2
  const t = frame.platTime
  lava(c, t, left, right)
  if (strip) {
    for (const p of level.platforms) {
      if (p.block || p.moveY || p.moveX || p.x + p.w / 2 < left || p.x - p.w / 2 > right) continue
      stone(c, strip, p.x, p.y, p.w, t)
    }
    if (level.goal.x < right + 1) drawGate(c, frame, level)
    if (frame.keeper && frame.keeper.x < right) drawKeeper(c, frame, level.world)
  }
  for (const x of level.vents) {
    if (x < left || x > right) continue
    const { y, warning } = fireAt(x, t, level.world)
    if (warning) {
      glow(c, x, -LAVA, .16 + .55 * warning, '#fffebe')
      c.fillStyle = '#fff8ad'
      for (const s of [-1, 0, 1]) {
        c.beginPath()
        c.arc(x + .2 * s, -LAVA - (.44 - Math.abs(s) * .16) * warning, .055, 0, tau)
        c.fill()
      }
    }
    if (y <= LAVA - .16) continue
    glow(c, x, -y, .8, '#ff9800ea')
    c.drawImage(fire, x - .32, -y - .68, .64, 1)
  }
}