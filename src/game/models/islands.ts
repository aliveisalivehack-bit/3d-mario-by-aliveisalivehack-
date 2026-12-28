import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { PlatformDef } from '../levels'
import { attach, paint, Sculpt } from './sculpt'
import { softSpot } from './props'

// Wrap a continuous, highly subdivided surface over the turf and down the rock
// face. The top is level at z=0; only the hanging underside gets distorted.
export function island(platform: PlatformDef, material: T.MeshBasicMaterial) {
  const { x, y, w } = platform
  const base = y === 1
  const span = base ? 8.8 : 5.8
  const above = span * .109
  const below = base ? 3.45 : .96
  const geo = new T.PlaneGeometry(w, 1, Math.ceil(w * 15), base ? 66 : 34)
  const { position: p, uv } = geo.attributes
  const colors = []
  for (let i = 0; i < p.count; ++i) {
    const a = uv.getX(i)
    const b = 1 - uv.getY(i)
    const x0 = w * (a - .5)
    const down = b * (above + below) - above
    const t = Math.max(0, down / below)
    const lip = Math.abs(2 * a - 1)
    const edge = lip ** Math.max(5, w * 2.8)
    const erosion = Math.sin((x0 + x) * 6) * .043 + Math.sin((x0 - x) * 11) * .03
    const shrink = (.19 * t + (base ? .57 : .27) * t ** 4) * Math.sign(x0) * edge
    const ripple = Math.sin(13 * x0 + x) * Math.sin(down * 20) * .021
    const z = .4 - T.MathUtils.smoothstep(-down, -.16, .045) * 1.14 + ripple - edge * .11
    const bottom = (erosion + edge * (base ? .62 : .21)) * t ** 5
    p.setXYZ(i, x0 - shrink + edge * ripple, -down + bottom + z * .1, z)
    uv.setXY(i, (x + x0) / span, 1 - b * (base ? 1 : .586))
    const light = (1 - edge * .52) * (1 - t * .16 - .63 * t ** 4)
    colors.push(light, light, light + t * .026)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  return new T.Mesh(geo, material)
}

export function makeFlowers(index: number) {
  const colors = [0x96df0d, 0x25dbcd, 0xebb739, 0xd9c648, 0xc6cdff]
  const darks = [0x319f15, 0x247894, 0xb25616, 0x657323, 0x745ac5]
  const bud = new Sculpt()
  for (let i = 0; i < 6; i++) {
    const s = i % 2 === 0 ? 1 : -1
    const reach = .22 + i * .065
    const rise = .33 - i * .041
    const z = (i - 3) * .061
    bud.stroke(i % 3 ? darks[index] : colors[index], [[0, -.073, 0], [s * reach * .38, rise, z * .7], [s * reach, rise + .042, z]],
      t => Math.sin(Math.PI * t) * .079, 14, 12)
  }
  for (const s of [-1, 1]) {
    const x = s * .18
    const h = .428 + s * .147
    bud.stroke(darks[index], [[0, .066, 0], [x * .85, h * .71, -.011], [x, h, .022]], .017)
    for (let i = 0; i < 6; i++) {
      const a = 1.0472 * i + .62
      bud.oval(s > 0 ? 0xfff7de : 0xff4e68, [x - Math.sin(a) * .066, h + Math.cos(a) * .066, .039],
        [.039, .063, .029], [0, 0, a], 20)
    }
    bud.oval(0xffac08, [x, h, .076], [.056, .055, .045], [0, 0, 0], 24)
  }
  return bud.mesh()
}

export function makeMover(width: number) {
  const root = new T.Group()
  const deck = new RoundedBoxGeometry(width, .47, 1.34, 9, .116)
  const enamel = paint(768, 128, c => {
    c.fillStyle = '#ffb127'
    c.fillRect(0, 0, 768, 128)
    c.fillStyle = '#ffe88b'
    c.fillRect(0, 9, 768, 12)
    c.fillStyle = '#9e4600'
    c.fillRect(0, 96, 768, 32)
    c.fillStyle = '#116588'
    c.fillRect(0, 39, 768, 57)
    c.fillStyle = '#74fcff'
    c.fillRect(0, 57, 768, 7)
  })
  attach(root, new T.Mesh(deck, new T.MeshStandardMaterial({ map: enamel, roughness: .41 })), 0, -.226, 0)
  const housing = new T.Mesh(new RoundedBoxGeometry(width - .41, .49, .93, 9, .176),
    new T.MeshStandardMaterial({ color: 0x214270, metalness: .18 }))
  attach(root, housing, 0, -.507, 0)
  const jets = new Sculpt()
  for (const side of [-1, 1]) {
    const x = width * .255 * side
    jets.turn(0xe79412, [x, -.646, 0], [[.187, -.22], [.223, -.196], [.177, -.069], [.191, .011]], 1, 40)
    jets.oval(0x67ffff, [x, -.873, 0], [.174, .072, .17])
    jets.oval(0xffde3d, [width * .415 * side, -.224, .653], [.108, .095, .058])
    const glow = attach(root, softSpot(0x49feff, .79), x, -.94, .3)
    glow.scale.set(.716, .40, 1)
  }
  root.add(jets.mesh({ roughness: .43, metalness: .17 }))
  return root
}