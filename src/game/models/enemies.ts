import * as T from 'three'
import { attach, Sculpt } from './sculpt'

function eyes(form: Sculpt, z: number, block: number) {
  for (const side of [-1, 1]) {
    const x = side * .125
    form.oval(0xfff7ec, [x, .019, z], [.112, .139, .056], [0, .4 * side, .15 * side])
    form.oval(0x1c1033, [x * .84, .021, z + .044], [.056, .092, .026], [0, .3 * side, 0])
    form.oval(0xffffff, [x * .84 - .012, .059, z + .065], [.021, .025, .011], [0, 0, 0], 20)
    form.oval(0xff6fa6, [side * .2, -.085, z - .027], [.049, .02, .026], [0, side * .54, 0], 24)
    form.oval(block, [x * .97, .134, z + .039], [.118, .033, .033], [0, side * .31, side * .34])
  }
}

export function makeGloop() {
  const monster = new T.Group()
  const jelly = new Sculpt()
  jelly.turn(0x942ce6, [0, 0, 0], [
    [0, -.306], [.27, -.294], [.366, -.239], [.401, -.146], [.364, .024], [.297, .18], [.164, .281], [.072, .305], [0, .308],
  ], .88, 64)
  jelly.stroke(0xb139ed, [[0, .209, .02], [0, .29, .034], [-.066, .36, .027], [-.15, .359, 0]], t => .095 * (1 - t ** 2), 30, 24)
  jelly.oval(0xef9bff, [.128, .229, .118], [.065, .027, .038], [0, -.28, -.41])
  jelly.oval(0xffc2f9, [.209, .199, .104], [.024, .016, .021])
  eyes(jelly, .288, 0x311052)
  jelly.oval(0x480f4a, [0, -.127, .347], [.072, .048, .02])
  jelly.oval(0xf84581, [0, -.147, .362], [.04, .018, .009])
  const foot = new Sculpt().oval(0x4d147e, [0, 0, 0], [.148, .081, .193]).mesh({ roughness: .43 })
  attach(monster, jelly.mesh({ roughness: .31 }), 0, .376, 0)
  for (const side of [-1, 1]) attach(monster, foot.clone(), side * .183, .074, .015)
  return monster
}

export function makeWisp() {
  const wisp = new T.Group()
  const core = new Sculpt()
  core.turn(0x00cfe9, [0, 0, 0], [
    [0, -.31], [.162, -.279], [.292, -.162], [.32, -.023], [.285, .117], [.175, .23], [.082, .268], [0, .278],
  ], .97, 60)
  core.stroke(0x07ebfc, [[.01, .19, 0], [-.02, .31, 0], [.012, .397, 0], [.072, .439, 0]], t => .1 * (1 - t * t), 24, 20)
  core.oval(0x87fbfe, [0, -.171, .145], [.193, .121, .102], [.46, 0, 0])
  eyes(core, .242, 0x0f3565)
  core.oval(0x19538d, [0, -.11, .303], [.04, .043, .01])
  attach(wisp, core.mesh({ roughness: .31, emissive: 0x002432 }), 0, .327, 0)
  for (const side of [-1, 1]) {
    const wing = new Sculpt()
    for (let feather = 0; feather < 3; ++feather) {
      const y = .285 - .127 * feather
      wing.stroke(feather === 0 ? 0xffffff : 0xc7f5ff, [[0, 0, 0], [side * .11, y * .37, 0],
        [side * (.282 - feather * .048), y, -.081]], t => .09 * (1 - t ** 2), 20, 16)
    }
    attach(wisp, wing.mesh({ emissive: 0x408c94 }), side * .251, .349, .001)
  }
  return wisp
}

export function animateEnemy(root: T.Group, flying: boolean, phase: number, direction: number) {
  const [body, left, right] = root.children
  root.rotation.y = direction * .4
  if (flying) {
    left.rotation.z = Math.sin(phase * 13) * .76
    right.rotation.z = -left.rotation.z
    body.rotation.z = Math.sin(phase * 4) * .07
  } else {
    const stride = Math.sin(phase * 8)
    const step = Math.abs(stride)
    left.position.y = .074 + Math.max(0, stride * .069)
    right.position.y = .074 + Math.max(0, -stride * .069)
    left.position.z = .016 + .13 * Math.cos(phase * 8)
    right.position.z = .016 - .13 * Math.cos(phase * 8)
    body.rotation.z = stride * .11
    body.scale.set(1.05 - .06 * step, .96 + .09 * step, 1)
    body.position.y = .359 + step * .04
  }
}