// The streets past the near tiles. A tile brings its roadway with it, and
// until it came the ground between the far blocks was bare: the streets were
// drawn in front of the player as they flew, a tile at a time. Here all of
// the plan's streets lie on the ground from the start, as plain asphalt with
// the pale bars of their crossings; each goes under the near tile that
// brings its own in full, as the far blocks do, so what a tile adds is seen
// growing out of what was there.
import {BufferAttribute,BufferGeometry,FrontSide} from 'three'
import {surfaceOffset} from '../../render/offset.js'
import {sides,middle} from '../road/page.js'

// The near sheet's asphalt (world/street/paving.js) as it reads from half a
// kilometre: its patches, gutters and lines run together into one colour.
const COLOUR = 'vec3(.262,.262,.292)', KIND = 12
// How far above the ground it lies, in metres, beside its lift in depth.
export const LIFT = .06

// Every street of the plan as a strip on the ground, `y` metres high. cellOf(x,z): the tile
// a place is in, as the mask of the near tiles counts them.
export function strips(streets,y,cellOf) {
  let points = 0, quads = 0
  for (const s of streets) { points += s.points.length/2; quads += s.points.length/2-1 }
  const position = new Float32Array(6*points), cell = new Float32Array(2*points), uv = new Float32Array(4*points)
  const index = new (2*points > 65535 ? Uint32Array : Uint16Array)(6*quads)
  let v = 0, at = 0
  for (const s of streets) {
    const p = s.points, n = p.length/2, [right,left] = sides(s), home = cellOf(...middle(p))
    let long = 0
    for (let k = 1; k < n; k++) long += Math.hypot(p[2*k]-p[2*k-2],p[2*k+1]-p[2*k-1])
    let walked = 0
    for (let k = 0; k < n; k++) {
      const a = Math.max(0,k-1), b = Math.min(n-1,k+1)
      let dx = p[2*b]-p[2*a], dz = p[2*b+1]-p[2*a+1]
      const l = Math.hypot(dx,dz) || 1
      dx /= l; dz /= l
      if (k) walked += Math.hypot(p[2*k]-p[2*k-2],p[2*k+1]-p[2*k-1])
      // The right of a->b, seen from above.
      position.set([p[2*k]-dz*right,y,p[2*k+1]+dx*right,p[2*k]+dz*left,y,p[2*k+1]-dx*left],3*v)
      cell[v] = cell[v+1] = home
      uv.set([walked,long-walked,walked,long-walked],2*v)
      if (k) { index.set([v-2,v,v-1,v-1,v,v+1],at); at += 6 }
      v += 2
    }
  }
  return {position,cell,uv,index}
}

// The geometry and the material. hide: how the far tier leaves out what a
// near tile covers (island/index.js), with cellDecl its declarations; shade:
// how much of the sun a roadway gives up, as the near one does.
export function ruasDeLonge(ctx,{streets,y,cellOf,aerial,cellDecl,hide,mask,shade}) {
  const {position,cell,uv,index} = strips(streets,y+LIFT,cellOf)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(position,3))
  geometry.setAttribute('cell',new BufferAttribute(cell,1))
  geometry.setAttribute('uv',new BufferAttribute(uv,2))
  geometry.setIndex(new BufferAttribute(index,1))
  const material = ctx.material({name:'Ruas de longe',side:FrontSide,aerial,
    bendDecl:cellDecl,bend:hide+`norm=vec3(0.,1.,0.);pigment=${COLOUR};`,uniforms:{nearMask:{value:mask}},
    finish:`lit-=${shade.toFixed(3)}*(direct+glints)*grip*paint;`})
  // All of it one kind of surface: no field says so at every corner.
  const field = 'attribute vec3 surface;'
  if (!material.vertexShader.includes(field)) return null
  material.vertexShader = material.vertexShader.replace(field,`const vec3 surface=vec3(${KIND}.,0.,1.);`)
  ctx.inteira?.(material,true)
  return {geometry,material:Object.assign(material,surfaceOffset(ctx))}
}
