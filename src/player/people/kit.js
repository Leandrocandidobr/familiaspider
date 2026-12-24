// The family's gear: the energy cube in its cradle and the lines of light down
// the sleeves, in each one's own colour (`light`, and `core` for the cube).
import {Quaternion} from 'three'
import {V, PI, max, abs, mix, smooth, METAL, CLOTH, GLOW} from '../atelier.js'

const frame = 0x20252e, steel = 0x3a424f

const roll = a => new Quaternion().setFromAxisAngle(V(0,0,1),a)

// A box with softened corners, turned by `q`, each face its own colour.
function box(table, middle, half, q, weights, colour, group, round = .22) {
  for (const [ax,s] of [[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]) {
    const n = V(0,0,0).setComponent(ax,s), b = (ax+1)%3, c = (ax+2)%3
    const turned = n.clone().applyQuaternion(q)
    table.panel(6,6,(u,v) => {
      const p = V(0,0,0).setComponent(ax,s).setComponent(b,2*u-1).setComponent(c,2*v-1)
      const flat = p.clone(), ball = p.clone().normalize().multiplyScalar(1.45)
      flat.lerp(ball,round*smooth(1.1,1.75,p.length())).multiply(half)
      return table.put(flat.applyQuaternion(q).add(middle),weights,colour,group,[u,v],[0,0],turned)
    },{reverse:s < 0})
  }
}

// The cube, held in a cradle between the shoulder blades.
export function cube(table, back, light, core) {
  const {cord} = table, w = 'spine_03'
  const y = 1292, half = 47, z = back.at(0,y)
  const middle = V(0,y,z-half-13), turn = roll(PI/4)
  const edge = (x,yy,zz) => V(x*half,yy*half,zz*half).applyQuaternion(turn).add(middle)
  box(table,middle,V(half*.86,half*.86,half*.86),turn,w,core,GLOW)
  // Twelve struts, dark metal, each with a corner block.
  for (const a of [-1,1]) for (const b of [-1,1]) {
    for (const [p,r] of [[edge(-1,a,b),edge(1,a,b)],[edge(a,-1,b),edge(a,1,b)],[edge(a,b,-1),edge(a,b,1)]])
      cord([p,p.clone().lerp(r,.5),r],7.5,w,steel,METAL,{n:6})
    for (const c of [-1,1]) table.ellipsoid(edge(a,b,c),V(11,11,11),w,frame,METAL,{n:8,m:6})
  }
  // The plate it sits on, and straps over the jacket to each side.
  box(table,V(0,y,z-6),V(56,60,7),roll(0),w,frame,METAL)
  for (const s of [-1,1]) for (const [y0,y1] of [[1326,1338],[1258,1205]]) {
    const pts = Array.from({length:9},(_,i) => {
      const t = i/8, x = s*mix(44,150,t), yy = mix(y0,y1,t)
      return back.clear(V(x,yy,1e3),5)
    })
    cord(pts,10,w,frame,CLOTH,{n:6,flat:.3,axis:V(0,1,0)})
    cord(pts.map(p => p.clone().add(V(0,0,-4))),2,w,light,GLOW,{n:5})
  }
}

// Light run down the outside of each sleeve, laid over the cloth as cut.
export function piping(table, cut, light) {
  const {cord, joint} = table
  for (const s of [1,-1]) {
    const S = s > 0 ? '_l' : '_r'
    const shoulder = joint('upperarm'+S), elbow = joint('lowerarm'+S), wrist = joint('hand'+S)
    const runs = [[shoulder,elbow,.18,.98,'upperarm'+S],[elbow,wrist,.04,.8,'lowerarm'+S]]
    const points = [], skins = []
    for (const [a,b,from,to,bone] of runs) {
      const axis = b.clone().sub(a), long = axis.length()
      axis.normalize()
      const out = V(s,.75,0).addScaledVector(axis,-V(s,.75,0).dot(axis)).normalize(), side = axis.clone().cross(out)
      for (let i = 0; i <= 9; i++) {
        const along = mix(from,to,i/9)*long
        let r = 0
        for (const p of cut) {
          if (p.x*s < 0) continue
          const d = p.clone().sub(a), h = d.dot(axis)
          if (abs(h-along) > 9) continue
          const o = d.dot(out)
          if (o > r && o < 110 && abs(d.dot(side)) < 9) r = o
        }
        points.push([a.clone().addScaledVector(axis,along),out,r])
        const near = smooth(.8,1,mix(from,to,i/9))
        skins.push(bone.startsWith('upper') ? [bone,1-.5*near,'lowerarm'+S,.5*near] :
          ['lowerarm'+S,.5+.5*smooth(0,.2,mix(from,to,i/9)),'upperarm'+S,.5-.5*smooth(0,.2,mix(from,to,i/9))])
      }
    }
    // Even out the radii, so the line neither dives into a fold nor spikes.
    const radius = points.map(([,,r],i) => max(r,.5*((points[i-1] ?? points[i])[2]+(points[i+1] ?? points[i])[2])))
    const path = points.map(([p,out],i) => p.clone().addScaledVector(out,radius[i]+1.5))
    for (const [from,to] of [[0,9],[10,19]])
      cord(path.slice(from,to+1),3.6,(p,v,j) => skins[from+j],light,GLOW,{n:6})
  }
}

