import { paint } from './sculpt'

// Equirectangular albedo. Coordinates below are angles on the face from the
// center of Pip's head; painting onto the UVs keeps the features flush in profile.
export function faceTexture(blink: boolean) {
  return paint(1536, 768, c => {
    c.translate(768, 384)
    c.scale(768 / Math.PI, 768 / Math.PI)
    const oval = (color: string | CanvasGradient, x: number, y: number, w: number, h = w) => {
      c.beginPath()
      c.ellipse(x, y, w, h, 0, 0, Math.PI * 2)
      c.fillStyle = color
      c.fill()
    }
    const wash = (x: number, y: number, radius: number, rgb: string) => {
      const gradient = c.createRadialGradient(x, y, 0, x, y, radius)
      gradient.addColorStop(0, rgb + 'ae')
      gradient.addColorStop(1, rgb + '00')
      oval(gradient, x, y, radius)
    }
    const skin = c.createLinearGradient(0, -.8, 0, 1.25)
    skin.addColorStop(0, '#a04018')
    skin.addColorStop(.14, '#e88645')
    skin.addColorStop(.41, '#ffbf84')
    skin.addColorStop(.77, '#ffb278')
    skin.addColorStop(1, '#d77440')
    c.fillStyle = skin
    c.fillRect(-4, -2, 8, 4)
    wash(0, .22, .18, '#ea6a34')
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      wash(.64, .27, .42, '#fd6047')
      for (const [x, y] of [[.57, .31], [.49, .33], [.66, .29], [.73, .36], [.61, .4]]) {
        oval('#b7452a91', x, y, .015)
      }
      c.fillStyle = '#4e1c0a'
      c.fill(new Path2D('M.188 -.324 Q.403 -.57 .651 -.353 Q.431 -.449 .188 -.299Z'))
      c.translate(.427, -.028)
      c.rotate(.05)
      if (blink) {
        c.fillStyle = '#42180d'
        c.fill(new Path2D('M-.192 0 Q0 .13 .222 -.025 Q0 .224 -.192 0Z'))
        c.restore()
        continue
      }
      oval('#46160e', 0, -.006, .251, .279)
      oval('#fff7e6', 0, .02, .24, .265)
      c.translate(-side * .018, .029)
      const iris = c.createLinearGradient(0, -.155, 0, .215)
      iris.addColorStop(0, '#210e17')
      iris.addColorStop(.5, '#502211')
      iris.addColorStop(1, '#eb8c24')
      oval('#34100b', 0, 0, .181, .232)
      oval(iris, 0, .003, .171, .22)
      oval('#170f1b', 0, -.029, .132, .169)
      oval('#fff', -.07 * side, -.137, .055)
      oval('#fff4e7', .081 * side, .069, .025)
      c.restore()
    }
    c.fillStyle = '#6e1e10'
    c.fill(new Path2D('M-.284 .356 Q0 .428 .284 .356 C.261 .798 -.235 .808 -.284 .356Z'))
    c.fillStyle = '#3b100f'
    c.fill(new Path2D('M-.256 .385 Q0 .471 .256 .385 C.198 .738 -.19 .748 -.256 .385Z'))
    c.fillStyle = '#ff6c61'
    c.fill(new Path2D('M-.172 .574 Q-.015 .489 .171 .577 Q0 .765 -.172 .574Z'))
    c.fillStyle = '#fff9e8'
    c.fill(new Path2D('M-.222 .387 Q0 .428 .222 .387 Q.219 .46 .186 .463 Q0 .494 -.186 .463 Q-.219 .455 -.222 .387Z'))
  })
}

export function lensTexture() {
  return paint(256, 256, c => {
    const sky = c.createLinearGradient(0, 48, 0, 200)
    sky.addColorStop(0, '#0c2354')
    sky.addColorStop(.28, '#1654ab')
    sky.addColorStop(.62, '#37c1ff')
    sky.addColorStop(.73, '#d8fbff')
    sky.addColorStop(.84, '#2695d9')
    sky.addColorStop(1, '#13598a')
    c.fillStyle = sky
    c.fillRect(0, 0, 256, 256)
    c.fillStyle = '#ffffffd9'
    c.beginPath()
    c.ellipse(103, 95, 16, 8, -.72, 0, 2 * Math.PI)
    c.fill()
  })
}