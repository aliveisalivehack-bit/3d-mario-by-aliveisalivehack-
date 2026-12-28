import * as T from 'three'
import { attach, disposeTree, Sculpt, type XYZ } from './sculpt'
import { faceTexture, lensTexture } from './face'

const leather = 0x743419
const hide = 0x45202a
const teal = 0x00a6af
const gold = 0xffb536
const shirt = 0xff7511
const scarf = 0xee1329
const boot = 0x9e4418
const sole = 0xffdea6
const skin = 0xffae70
const navy = 0x212655

function hat(head: T.Group) {
  const cap = new Sculpt()
  cap.turn(teal, [0, 0, -.022], [
    [0, .085], [.24, .087], [.297, .103], [.306, .13], [.293, .191], [.25, .26], [.168, .316], [.085, .34], [0, .347],
  ], .96, 72)
  cap.oval(0x075672, [0, .129, .208], [.264, .026, .158], [-.13, 0, 0], 48)
  cap.oval(teal, [0, .141, .207], [.27, .026, .158], [-.13, 0, 0], 48)
  cap.oval(0xff9b20, [0, .346, -.022], [.039, .019, .039])
  for (const s of [-1, 1]) {
    cap.stroke(0x037883, [[0, .346, -.026], [s * .085, .331, .074], [s * .177, .253, .155], [s * .18, .158, .22]], .004)
    cap.oval(gold, [s * .293, .174, .08], [.018, .023, .018])
  }
  cap.turn(hide, [0, .181, -.022], [[.29, -.027], [.312, -.026], [.315, -.017], [.303, .014], [.293, .028], [.269, .03]], .96, 72)
  head.add(cap.mesh())

  const lenses = new T.MeshStandardMaterial({ map: lensTexture(), roughness: .19 })
  const rim = new Sculpt()
    .oval(hide, [0, 0, -.021], [.118, .116, .053])
    .ring(leather, [0, 0, .001], .103, .016)
    .ring(gold, [0, 0, .026], .091, .015)
    .ring(0xffea8e, [0, 0, .037], .088, .005)
    .mesh({ metalness: .23, roughness: .34 })
  const glass = new T.SphereGeometry(1, 48, 32, -Math.PI / 2).scale(.085, .085, .034)
  for (const s of [-1, 1]) {
    const goggle = attach(head, new T.Group(), s * .118, .234, .194)
    goggle.rotation.set(-.57, s * .46, 0, 'YXZ')
    goggle.add(rim.clone())
    attach(goggle, new T.Mesh(glass, lenses), 0, 0, .021)
  }
}

function hairAndEars(head: T.Group) {
  const hair = new Sculpt().oval(0x562313, [0, .01, -.081], [.292, .266, .223], [0, 0, 0], 56)
  const lock = (color: number, size: number, ...knots: XYZ[]) => {
    hair.stroke(color, knots, t => size * Math.pow(1 - t, .65) * (1 + .52 * Math.sin(t * Math.PI)), 26, 22)
  }
  for (const s of [-1, 1]) {
    hair.oval(skin, [s * .272, -.06, .005], [.056, .074, .053], [0, 0, s * -.25])
    hair.oval(0xec7845, [s * .297, -.061, .035], [.028, .047, .02], [0, s * .2, 0])
    lock(0x793115, .054, [s * .19, .105, .122], [s * .239, .048, .113], [s * .256, -.084, .087])
    lock(0x9b491e, .051, [s * .184, .135, .159], [s * .271, .058, .093], [s * .338, .045, .035])
    lock(0x75341a, .046, [s * .218, .095, .111], [s * .275, .035, .024], [s * .326, .009, -.078])
    lock(0x683019, .054, [s * .213, .02, -.1], [s * .219, -.092, -.147], [s * .29, -.144, -.159])
  }
  lock(0x8d3818, .053, [.05, .145, .197], [-.083, .119, .213], [-.227, .105, .139])
  lock(0xbc561f, .035, [-.021, .151, .205], [-.116, .124, .224], [-.222, .091, .184])
  lock(0x833318, .046, [.094, .152, .196], [.051, .113, .245], [-.044, .048, .268])
  lock(0x9b441b, .034, [.135, .124, .201], [.133, .115, .23], [.077, .083, .249])
  head.add(hair.mesh())
}

function coat(body: T.Group) {
  const top = new Sculpt()
  top.oval(leather, [0, .142, -.122], [.15, .146, .084])
  top.turn(shirt, [0, 0, 0], [
    [0, -.02], [.135, -.004], [.154, .012], [.15, .049], [.159, .126], [.14, .209], [.084, .249], [0, .25],
  ], .87)
  top.turn(0xd64a00, [0, 0, 0], [[.147, 0], [.157, .011], [.157, .026], [.151, .03]], .88)
  for (const s of [-1, 1]) {
    top.stroke(leather, [[s * .099, .192, -.108], [s * .101, .231, .003], [s * .11, .179, .087], [s * .114, .105, .084]], .018)
    top.oval(gold, [s * .114, .129, .099], [.013, .014, .009])
    top.stroke(0xc44204, [[s * .047, .11, .134], [s * .081, .081, .119], [s * .114, .058, .091]], .005)
  }
  top.stroke(leather, [[0, -.004, .122], [0, .131, .136], [0, .235, .079]], .011)
  top.stroke(gold, [[0, .012, .134], [0, .127, .146], [0, .215, .111]], .006)
  top.oval(gold, [0, .151, .135], [.015, .026, .013])
  top.oval(0xff861a, [0, .213, -.071], [.196, .083, .18])
  top.oval(0xb20a21, [0, .249, .015], [.176, .054, .15], [0, 0, -.16])
  top.oval(scarf, [0, .267, .023], [.186, .06, .168], [.15, 0, .23])
  top.oval(scarf, [-.06, .256, -.156], [.075, .046, .075])
  body.add(top.mesh())
}

function makeLeg() {
  const thigh = new T.Group()
  thigh.add(new Sculpt()
    .oval(skin, [0, -.082, 0], [.057, .078, .057])
    .oval(navy, [0, -.016, 0], [.083, .089, .084])
    .turn(0x343967, [0, -.058, 0], [[.06, -.018], [.079, -.014], [.08, .009], [.071, .015]], 1.02, 32)
    .mesh())
  const shin = attach(thigh, new T.Group(), 0, -.108, 0)
  const foot = new Sculpt()
  foot.oval(skin, [0, -.029, 0], [.052, .073, .053])
  foot.turn(0xfff8e5, [0, -.064, 0], [[0, -.045], [.054, -.043], [.054, .006], [.061, .018], [.057, .034], [0, .032]], 1, 32)
  foot.oval(boot, [0, -.102, -.001], [.078, .067, .087])
  foot.turn(leather, [0, -.076, -.004], [[.067, -.024], [.079, -.019], [.078, .003], [.065, .008]], 1.07, 32)
  foot.oval(boot, [0, -.128, .039], [.081, .047, .121])
  foot.turn(sole, [0, -.164, .039], [[0, -.016], [.074, -.014], [.084, -.005], [.083, .008], [.07, .015], [0, .015]], 1.52, 36)
  for (let i = 0; i < 2; ++i) {
    foot.stroke(0xffc766, [[-.048, -.086 - i * .015, .064 + i * .025], [0, -.076 - i * .012, .08 + i * .022], [.048, -.086 - i * .015, .064 + i * .025]], .007, 12)
  }
  shin.add(foot.mesh())
  return { thigh, shin }
}

function makeArm() {
  const shoulder = new T.Group()
  shoulder.add(new Sculpt().oval(shirt, [0, -.045, 0], [.061, .102, .067]).mesh())
  const elbow = attach(shoulder, new T.Group(), 0, -.105, .002)
  elbow.add(new Sculpt()
    .oval(shirt, [0, -.023, 0], [.062, .07, .065])
    .oval(0xff911b, [0, -.056, 0], [.065, .034, .065])
    .oval(skin, [0, -.083, 0], [.043, .061, .045])
    .oval(0x502018, [0, -.139, 0], [.056, .062, .06])
    .oval(leather, [0, -.131, .042], [.027, .03, .031])
    .oval(skin, [0, -.178, .021], [.047, .026, .04])
    .mesh())
  return { shoulder, elbow }
}

// A pair of flexible cloth strips. Deform the same position buffers in place,
// pinned to the knot, with a traveling wave that lengthens when running.
function ribbon(parent: T.Group, side: number) {
  const geo = new T.PlaneGeometry(1, 1, 32, 6)
  const pos = geo.attributes.position as T.BufferAttribute
  pos.setUsage(T.DynamicDrawUsage)
  const cloth = attach(parent, new T.Mesh(geo, new T.MeshStandardMaterial({
    side: T.DoubleSide, color: side > 0 ? 0xff192c : 0xcf0521, roughness: .8,
  })), -.01, .263, -.136)
  cloth.frustumCulled = false
  return (time: number, run: number) => {
    for (let i = 0; i <= 32; i++) {
      const u = i / 32
      const wave = Math.sin(u * 7 - time * 7 + side * .4)
      for (let j = 0; j <= 6; j++) {
        const v = j / 6 - .5
        pos.setXYZ(j * 33 + i,
          side * u * .066 + Math.cos(u * 4 + time * 5) * .019 * u + v * .022,
          (run * .224 - .114 + side * .066) * u + wave * .047 * u + v * (.05 + u * .039),
          -u * (.312 + run * .183 + side * .027) + .04 * v * v)
      }
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
}

export interface Motion {
  vx: number
  vy: number
  big: boolean
  grounded: boolean
  facing: number
  invuln: number
}

export function makePip() {
  const root = new T.Group()
  const rig = attach(root, new T.Group(), 0, 0, 0)
  const hips = attach(rig, new T.Group(), 0, .288, 0)
  const body = attach(hips, new T.Group(), 0, 0, 0)
  const head = attach(body, new T.Group(), 0, .506, .008)
  const ribbons = [ribbon(body, -1), ribbon(body, 1)]
  const eyes = [faceTexture(false), faceTexture(true)]
  const face = new T.MeshStandardMaterial({ map: eyes[0], roughness: .87 })
  const shape = new T.SphereGeometry(1, 96, 64, -Math.PI / 2)
  const p = shape.attributes.position
  for (let i = 0; i < p.count; ++i) {
    const y = p.getY(i)
    const cheek = Math.exp(-((y + .43) ** 2) * 15)
    p.setXYZ(i, p.getX(i) * (.279 + .016 * cheek), .265 * y, p.getZ(i) * (.258 + .01 * cheek))
  }
  shape.computeVertexNormals()
  head.add(new T.Mesh(shape, face))
  head.add(new Sculpt().oval(0xff9961, [0, -.044, .252], [.035, .024, .027]).mesh())
  hairAndEars(head)
  hat(head)
  coat(body)
  const limbs = [-1, 1].map(side => {
    const leg = makeLeg()
    const arm = makeArm()
    attach(hips, leg.thigh, side * .072, 0, 0)
    attach(body, arm.shoulder, side * .138, .198, 0)
    return { ...leg, ...arm, side }
  })
  let yaw = .5
  let scale = 1

  function pose(motion: Motion, time: number, dt: number, stride: number, dying: number, sliding: boolean) {
    const speed = Math.min(1, Math.abs(motion.vx) / 9)
    const jumping = !motion.grounded && !sliding
    const run = jumping ? 0 : speed
    const swing = Math.sin(stride) * run
    const bob = Math.cos(time * 3.8)
    const smooth = 1 - Math.exp(-dt * 20)
    const size = motion.big ? 1.54 : 1
    scale += (size - scale) * smooth
    yaw += (motion.facing * (.53 + speed * .59) - yaw) * smooth
    root.scale.setScalar(scale)
    root.visible = motion.invuln <= 0 || Math.floor(time * 13) % 3 !== 0
    rig.rotation.y = yaw
    rig.rotation.z = dying * Math.PI * 2
    hips.position.y = .288 + Math.abs(swing) * .034
    body.rotation.x = run * .21 + (jumping ? .045 : .017 * bob)
    body.scale.y = 1 + bob * .019 * (1 - run)
    head.rotation.set(-.09 - .095 * run + .045 * Math.abs(swing), -.14 * yaw, .035 * bob)
    head.position.y = .506 + .007 * bob
    face.map = eyes[(time + 1) % 3.75 < .105 || dying > 0 ? 1 : 0]
    for (const { thigh, shin, shoulder, elbow, side } of limbs) {
      const gait = side * swing
      const lead = side === motion.facing
      thigh.rotation.x = jumping ? (lead ? .58 : -1.34) : gait * .86 - .17 * run
      shin.rotation.x = jumping ? (lead ? .84 : .62) : Math.max(0, gait) * .81
      shoulder.rotation.z = side * (jumping ? .62 : .26 + .05 * bob)
      shoulder.rotation.x = sliding ? -1.52 : jumping ? (lead ? -1.88 : 1.54) : -.99 * gait + .07
      elbow.rotation.x = jumping ? -.36 : -(.28 + speed * .48)
    }
    for (const wave of ribbons) wave(time, speed)
  }

  return { root, pose, dispose() { disposeTree(root); eyes.forEach(tex => tex.dispose()) } }
}