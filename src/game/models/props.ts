import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { token } from '../images'
import { attach, paint, Sculpt } from './sculpt'

export function imageMap(image: HTMLImageElement | HTMLCanvasElement) {
  const map = new T.Texture(image)
  map.colorSpace = T.SRGBColorSpace
  if (image instanceof HTMLImageElement && !image.complete) {
    image.addEventListener('load', () => { map.needsUpdate = true }, { once: true })
  } else map.needsUpdate = true
  return map
}

export function softSpot(color: number, opacity = 1) {
  const map = paint(96, 96, c => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48)
    g.addColorStop(0, '#fff')
    g.addColorStop(.44, '#ffffff94')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 96, 96)
  })
  return new T.Sprite(new T.SpriteMaterial({ map, color, opacity, depthWrite: false }))
}

export function sparkle() {
  const map = paint(96, 96, c => {
    c.fillStyle = 'white'
    c.shadowColor = '#fff598'
    c.shadowBlur = 7
    c.fill(new Path2D('M48 0 Q52 45 92 48 Q52 51 48 96 Q44 51 4 48 Q44 45 48 0Z'))
  })
  return new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }))
}

export function makeCoin() {
  const coin = new T.Group()
  const face = new T.MeshBasicMaterial({ map: imageMap(token), alphaTest: .4 })
  const edge = new T.MeshStandardMaterial({
    map: paint(768, 96, c => {
      const band = c.createLinearGradient(0, 0, 0, 96)
      band.addColorStop(0, '#ff9e10')
      band.addColorStop(.14, '#ffec69')
      band.addColorStop(.25, '#ff9c00')
      band.addColorStop(.78, '#ffcf04')
      band.addColorStop(.86, '#fff478')
      band.addColorStop(1, '#ff9116')
      c.fillStyle = band
      c.fillRect(0, 0, 768, 96)
      c.fillStyle = '#96430066'
      for (let x = 0; x < 768; x += 24) c.fillRect(x, 18, 4, 58)
    }),
    emissive: 0xb34200, roughness: .33, metalness: .19,
  })
  const disc = new T.Mesh(new T.CylinderGeometry(.272, .272, .112, 80), [edge, face, face])
  disc.rotation.x = Math.PI / 2
  coin.add(disc, sparkle())
  return coin
}

export function spinCoin(group: T.Group, phase: number) {
  const [disc, light] = group.children
  const angle = phase * 1.82
  disc.rotation.y = angle
  disc.rotation.order = 'YXZ'
  const shine = Math.pow(Math.abs(Math.cos(angle)), 13)
  light.visible = shine > .04
  light.scale.setScalar(.27 * shine)
  light.position.set(-.18 + Math.sin(angle * 2) * .06, .164, .29)
}

export type BlockKind = 'coin' | 'grow' | 'spent'

export function blockFace(kind: BlockKind) {
  return paint(256, 256, c => {
    const [bright, dark, rim] = {
      coin: ['#fff957', '#ff9200', '#b84b04'],
      grow: ['#b3ff55', '#02bf62', '#007058'],
      spent: ['#c99c77', '#936348', '#5e3b37'],
    }[kind]
    const face = c.createLinearGradient(0, 0, 0, 241)
    face.addColorStop(0, bright)
    face.addColorStop(1, dark)
    c.fillStyle = rim
    c.fillRect(0, 0, 256, 256)
    c.fillStyle = face
    c.beginPath()
    c.roundRect(9, 6, 238, 236, 24)
    c.fill()
    c.strokeStyle = '#ffffff78'
    c.lineWidth = 5
    c.stroke()
    c.fillStyle = rim
    for (const x of [33, 223]) for (const y of [33, 220]) {
      c.beginPath()
      c.arc(x, y, 8, 0, Math.PI * 2)
      c.fill()
    }
    if (kind === 'spent') return
    const glyph = new Path2D(kind === 'coin'
      ? 'M83 88 C83 21 216 37 173 105 C165 116 131 120 131 143 M131 188 v2'
      : 'M128 61 V185 M66 123 H190')
    c.lineCap = c.lineJoin = 'round'
    c.lineWidth = 48
    c.strokeStyle = rim
    c.translate(0, 7)
    c.stroke(glyph)
    c.translate(0, -7)
    c.lineWidth = 36
    c.strokeStyle = '#fffdf1'
    c.stroke(glyph)
  })
}

export function makeBlock(kind: BlockKind) {
  const box = new RoundedBoxGeometry(.99, .99, .91, 8, .132)
  box.translate(0, -.49, 0)
  return new T.Mesh(box, new T.MeshStandardMaterial({ map: blockFace(kind), roughness: .44 }))
}

export function makeSpikes() {
  const root = new T.Group()
  const base = new T.Mesh(new RoundedBoxGeometry(.99, .124, .626, 6, .054), new T.MeshStandardMaterial({ color: 0xe8322a }))
  attach(root, base, 0, .061, 0)
  const metal = new Sculpt()
  for (const x of [-.315, 0, .315]) {
    metal.turn(0x352455, [x, 0, 0], [[0, .06], [.153, .111], [.152, .149], [.104, .154], [0, .144]], 1, 40)
    metal.turn(0xd9e7ff, [x, 0, 0], [[.139, .136], [.135, .179], [.088, .348], [.016, .551], [0, .558]])
    metal.oval(0xffca3e, [x, .062, .316], [.031, .031, .016], [0, 0, 0], 20)
  }
  root.add(metal.mesh({ roughness: .26, metalness: .25 }))
  return root
}

export function makeFlag(goal: boolean) {
  const root = new T.Group()
  const height = goal ? 4.9 : 1.8
  const size = goal ? 1.2 : .74
  const r = goal ? .075 : .045
  const pole = new Sculpt()
    .turn(0xe3ecfb, [0, 0, 0], [[r, 0], [r, height]])
    .turn(0xd28014, [0, 0, 0], [[0, 0], [.2, .02], [.19, .11], [.108, .159], [.097, .239], [0, .239]])
    .oval(0xffc321, [0, height, 0], [r * 2.45, r * 2.45, r * 2.45])
    .mesh({ roughness: .35, metalness: .19 })
  root.add(pole)
  const pattern = paint(384, 224, c => {
    c.fillStyle = goal ? '#f8b300' : '#fff'
    c.fillRect(0, 0, 384, 224)
    if (goal) {
      for (let i = 0; i < 7; ++i) for (let j = 0; j < 4; ++j) {
        c.fillStyle = (i + j) % 2 ? '#102063' : '#fff6d9'
        c.fillRect(10 + i * 52, 8 + j * 52, 52, 52)
      }
    } else {
      c.strokeStyle = '#474567'
      c.lineWidth = 10
      c.strokeRect(8, 8, 367, 207)
      c.translate(181, 110)
      c.fillStyle = '#343974'
      c.fill(new Path2D('M0 -83 L26 -29 L85 -23 L40 19 L53 77 L0 51 L-53 77 L-40 19 L-85 -23 L-26 -29Z'))
    }
  })
  const geo = new T.PlaneGeometry(1, 1, 36, 16)
  const material = new T.MeshStandardMaterial({ map: pattern, side: T.DoubleSide })
  const cloth = attach(root, new T.Mesh(geo, material), r * .55, height - r * 3.4, 0)
  return {
    root,
    update(time: number, active: boolean, drop: number) {
      if (!goal) material.color.setHex(active ? 0x44ff7a : 0xff6b62)
      cloth.position.y = height - r * 3.4 - drop * (height - 1.48)
      const { position, uv } = geo.attributes
      for (let i = 0; i < position.count; ++i) {
        const u = uv.getX(i), v = uv.getY(i)
        const wave = u * 6.9 + v * .35 - time * 4
        position.setXYZ(i, size * u, size * ((v - 1) * .58 + (.03 + .045 * Math.sin(wave)) * u), u * .18 * Math.cos(wave))
      }
      position.needsUpdate = true
      geo.computeVertexNormals()
    },
  }
}

export function makeSign() {
  const root = new T.Group()
  const wood = new T.MeshStandardMaterial({ color: 0x733415, roughness: .8 })
  attach(root, new T.Mesh(new RoundedBoxGeometry(.157, .84, .147, 7, .034), wood), 0, .35, 0)
  const front = paint(512, 288, c => {
    const shade = c.createLinearGradient(0, 0, 0, 288)
    shade.addColorStop(0, '#ffb348')
    shade.addColorStop(.4, '#d8802a')
    shade.addColorStop(1, '#8b4113')
    c.fillStyle = shade
    c.fillRect(0, 0, 512, 288)
    c.strokeStyle = '#78330758'
    c.lineWidth = 7
    for (let i = 0; i < 12; i++) {
      c.beginPath()
      c.moveTo(0, i * 24)
      c.bezierCurveTo(215, i * 28, 302, i * 18, 522, i * 25)
      c.stroke()
    }
    c.fillStyle = '#fff8d9'
    c.shadowBlur = 8
    c.shadowOffsetY = 10
    c.shadowColor = '#91412a'
    c.fill(new Path2D('M95 114 H291 L248 42 H282 L415 136 L282 238 H246 L290 162 H95Z'))
  })
  const plank = new T.Mesh(new RoundedBoxGeometry(.93, .514, .129, 8, .054), new T.MeshStandardMaterial({ map: front }))
  attach(root, plank, 0, .75, 0)
  plank.rotation.z = .084
  return root
}