import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type XYZ = [number, number, number]
const origin: XYZ = [0, 0, 0]

export function attach<TObject extends T.Object3D>(parent: T.Object3D, object: TObject, ...at: XYZ) {
  object.position.set(...at)
  parent.add(object)
  return object
}

export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

// Bake the local transforms and dye into vertices. A whole rigid part of the
// skeleton (including its stitching, buckles, etc.) then costs one draw call.
export class Sculpt {
  private parts: T.BufferGeometry[] = []

  private add(hex: number, geo: T.BufferGeometry, at: XYZ, angles: XYZ) {
    const color = new T.Color(hex)
    const rgb = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb, i)
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
    geo.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...angles)))
    geo.translate(...at)
    this.parts.push(geo)
    return this
  }

  oval(color: number, at: XYZ, radius: XYZ, angles: XYZ = origin, rings = 32) {
    const geo = new T.SphereGeometry(1, rings, Math.ceil(.66 * rings)).scale(...radius)
    return this.add(color, geo, at, angles)
  }

  ring(color: number, at: XYZ, radius: number, tube: number, angles: XYZ = origin) {
    return this.add(color, new T.TorusGeometry(radius, tube, 16, 48), at, angles)
  }

  // Revolve a spline instead of connecting a few straight sections. The profile
  // runs from bottom to top; each sample is [radius, height].
  turn(color: number, at: XYZ, profile: [number, number][], depth = 1, rings = 48) {
    const spline = new T.SplineCurve(profile.map(pair => new T.Vector2(...pair)))
    const curve = spline.getPoints((profile.length - 1) * 3)
    for (const point of curve) point.x = Math.max(0, point.x)
    return this.add(color, new T.LatheGeometry(curve, rings).scale(1, 1, depth), at, origin)
  }

  stroke(color: number, knots: XYZ[], radius: number | ((t: number) => number), steps = 18, sides = 14) {
    const path = new T.CatmullRomCurve3(knots.map(p => new T.Vector3(...p)))
    const tube = new T.TubeGeometry(path, steps, typeof radius === 'number' ? radius : 1, sides, false)
    if (typeof radius === 'function') {
      const p = tube.attributes.position
      for (let i = 0; i <= steps; ++i) {
        const center = path.getPointAt(i / steps)
        const r = radius(i / steps)
        for (let j = 0; j <= sides; ++j) {
          const idx = i * (sides + 1) + j
          p.setXYZ(idx, center.x + (p.getX(idx) - center.x) * r,
            center.y + (p.getY(idx) - center.y) * r, center.z + (p.getZ(idx) - center.z) * r)
        }
      }
      tube.computeVertexNormals()
    }
    return this.add(color, tube, origin, origin)
  }

  mesh(finish: T.MeshStandardMaterialParameters = {}) {
    const geometry = this.parts.length === 1 ? this.parts[0] : mergeGeometries(this.parts)!
    this.parts.length = 0
    return new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: .69, ...finish }))
  }
}

export function studioLights() {
  const rig = new T.Group()
  rig.add(new T.HemisphereLight(0xfffcff, 0xffd3cb, 1.44))
  attach(rig, new T.DirectionalLight(0xfff1da, 2.05), -4, 7, 5)
  attach(rig, new T.DirectionalLight(0xd4eaff, .88), 4, 2, 4)
  attach(rig, new T.DirectionalLight(0xfff3b5, 3.6), 2, 4, -5)
  return rig
}

export function disposeTree(root: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>()
  const materials = new Set<T.Material>()
  root.traverse(o => {
    if (o instanceof T.Mesh || o instanceof T.Sprite) {
      if (o instanceof T.Mesh) geometries.add(o.geometry)
      if (Array.isArray(o.material)) o.material.forEach(m => materials.add(m))
      else materials.add(o.material)
    }
  })
  geometries.forEach(geo => geo.dispose())
  materials.forEach(material => {
    if ('map' in material && material.map instanceof T.Texture) material.map.dispose()
    material.dispose()
  })
  root.clear()
}