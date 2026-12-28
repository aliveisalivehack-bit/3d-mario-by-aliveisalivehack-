import sky from '../art/cloud-steps.webp'
import cavern from '../art/crystal-caves.webp'
import tower from '../art/clockwork-tower.webp'
import desert from '../art/dune-ruins.webp'
import summit from '../art/starfall-summit.webp'
import woods from '../art/bloomwood.webp'
import snow from '../art/frostpeak.webp'
import magma from '../art/emberfall.webp'
import grass from '../art/garden.webp'
import coin from '../art/star.webp'

function preload(url: string) {
  const img = new Image()
  img.decoding = 'async'
  img.src = url
  return img
}

export const garden = preload(grass)
export const token = preload(coin)
const worldArt = import.meta.glob<string>('../art/isle-*.webp', { eager: true, import: 'default' })
const castleArt = import.meta.glob<string>('../art/castle-*.webp', { eager: true, import: 'default' })
export const islands = Object.keys(worldArt).sort().map(key => worldArt[key])
const castles = Object.keys(castleArt).sort().map(key => castleArt[key])
export const vistas = [sky, cavern, tower, desert, summit, woods, snow, magma]
export const skies = vistas.map(preload)
export const halls = castles.map(preload)
export const flowers = [0, 1, 2, 3, 4, 0, 4, 2]

// Preserve the baked lighting in the stone, grass and flowers as each world
// changes color. The original texture supplies the transparent foliage fringe.
export function terrainImage(world: number) {
  if (!world || !garden.naturalWidth) return garden
  const canvas = document.createElement('canvas')
  const w = canvas.width = garden.naturalWidth
  const h = canvas.height = garden.naturalHeight
  const c = canvas.getContext('2d')!
  const [tufts, soil, light] = [
    [], ['#36cacf', '#434796', '#2285ffc0'], ['#e1a330', '#be6b30', '#ffdc9c30'],
    ['#d5ae4f', '#db9552', '#ffcd8f70'], ['#a7d5ff', '#624699', '#9766ffaf'],
    ['#73de33', '#824123', '#f2bf634f'], ['#ddfaff', '#698fbd', '#aacafec7'],
    ['#fd692f', '#441e32', '#ef553f94'],
  ][world]
  const hue = c.createLinearGradient(0, 0, 0, h)
  hue.addColorStop(.255, tufts)
  hue.addColorStop(.365, soil)
  c.drawImage(garden, 0, 0)
  c.globalCompositeOperation = 'color'
  c.fillStyle = hue
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'overlay'
  c.fillStyle = light
  c.fillRect(0, 0, w, h)
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(garden, 0, 0)
  return canvas
}