// Caio, "Pulso": a teenager who found an energy cube and built his own kit
// round it. Loose curls, a wraparound visor, the cube strapped to his back
// and lines of light down his sleeves and sides. GLOW parts burn brighter the
// faster he goes (layers.js).
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL, METAL, GLOW} from '../atelier.js'
import {skull, skinOf} from './scalp.js'
import {backOf} from './drape.js'
import {cube, piping} from './kit.js'
import {portrait} from './caio-features.js'

const skin = 0xc48654, scalp = 0x4a2c20
const ink = 0x0b0708, root = 0x160d0c, dark = 0x24140f, brown = 0x3a2216, chestnut = 0x56331e, copper = 0x7d4d2a
const glass = 0x101a26, frame = 0x20252e, light = 0x25f0dc, core = 0x9dfff2
const deg = PI/180
const blend = (a, b, t) => [16,8,0].reduce((c,k) => c | Math.round(mix(a>>k&255,b>>k&255,t))<<k, 0)
const at = (a,e) => V(sin(a)*cos(e),sin(e),cos(a)*cos(e))
const centre = V(0,1628,6)

function face(p, n, weights) {
  const {x,y,z} = p
  const lift = smooth(1500,1555,y), reach = 54+1.2*max(0,y-1505)
  p.x = max(-reach,min(reach,x))
  p.x *= mix(.92,1.05,smooth(1512,1605,y))
  p.y += .06*(y-1512)*lift
  const nape = -44-31*smooth(1510,1635,y)
  p.z = (z < nape ? mix(nape,z,smooth(1545,1600,y)) : z)*(1+.04*lift)
  const ex = abs(x)-29, ey = y-1615
  const eye = smooth(22,10,abs(ey))*smooth(25,15,abs(ex))*smooth(74,92,z)
  p.z = mix(p.z,(104.4-.18*ex-.016*ex*ex-.025*ey*ey)*1.063,eye)
  n.lerp(V(Math.sign(x)*(.18+.032*ex),.043*ey,1).normalize(),eye).normalize()
  if (eye > .3) { weights.length = 0; weights.push('head',1) }
  const throat = smooth(1506,1488,y)
  p.z = mix(p.z,min(p.z,10+.2*(p.z-10)),throat)
  p.x *= 1-.2*throat
  const base = smooth(1492,1465,y)
  p.x *= 1-.12*base
  p.z = mix(p.z,-8+.8*(p.z+8),base)
}
function shaped(table) {
  const n = V(0,0,1), w = []
  return {...table, vertex: i => { const p = table.vertex(i); face(p,n,w); return p }}
}

// Piecewise in |azimuth| (radians) -> elevation (degrees).
const curve = knots => a => {
  const b = abs(a)
  for (let k = 1; k < knots.length; k++) if (b <= knots[k][0]) {
    const [a0,e0] = knots[k-1], [a1,e1] = knots[k]
    return mix(e0,e1,smooth(a0,a1,b))
  }
  return knots.at(-1)[1]
}
const hairline = curve([[0,27],[.8,22],[1.1,10],[1.25,-10],[1.4,-4],[1.7,-2],[2.05,-24],[2.5,-40],[PI,-46]])
const shade = p => {
  const a = Math.atan2(p.x,p.z-centre.z), r = Math.hypot(p.x,p.y-centre.y,p.z-centre.z)
  return blend(skin,scalp,smooth(-1,4,Math.asin((p.y-centre.y)/r)/deg-hairline(a)))
}

function curls(table, head) {
  const {panel, put, cord} = table, random = rng(51907)
  const pick = list => list[Math.floor(random()*list.length)]
  // How far the mass stands off the head: full on top, close at the nape.
  const loft = d => 9+27*smooth(-.35,.75,d.y)+7*smooth(.2,.9,d.z)*smooth(.25,.6,d.y)
  const lumps = d => sin(7*d.x+3*d.z)*cos(8*d.y-2*d.x)+.6*sin(13*d.z+9*d.y)
  // A dark body under the curls, so no scalp shows between them.
  panel(56,22,(u,v) => {
    const a = (u-.5)*TAU, e = mix(hairline(a)*deg,89.5*deg,v)
    const d = at(a,e)
    return put(head.surface(d,3+(.46*loft(d)+2*lumps(d))*smooth(0,.16,v)),'head',v < .1 ? root : dark,COIL,[6*u,v],[.15*v,.14+.12*v],d)
  },{closed:true})
  // Corkscrews: each a short spring that leaves the head, turns over and falls.
  for (let k = 0; k < 620; k++) {
    const a = (random()-.5)*TAU, floor = hairline(a)*deg
    const e = Math.asin(mix(sin(floor+.03),1,random()**.85))
    const d = at(a,e), stand = loft(d)
    const start = head.surface(d,.45*stand)
    const across = V(cos(a),0,-sin(a)), down = V(0,-1,0).addScaledVector(d,d.y)
    if (down.lengthSq() < .02) down.copy(across)
    down.normalize()
    const drift = (random()-.5)*1.2, turns = 1.3+1.2*random(), r = 3.6+3.6*random(), long = 15+17*random()
    const phase = random()*TAU, points = [], n = 13
    for (let j = 0; j <= n; j++) {
      const t = j/n, w = phase+turns*TAU*t, grow = smooth(0,.3,t)
      const p = start.clone().addScaledVector(d,(.62*stand+3)*sin(PI*.72*t)+r*grow*cos(w)*.75)
        .addScaledVector(down,long*t*t).addScaledVector(across,drift*long*t+r*grow*sin(w))
      points.push(head.clear(p,2))
    }
    const thick = 1.9+1.5*random(), tone = pick([dark,brown,brown,chestnut]), tip = pick([brown,chestnut,chestnut,copper])
    cord(points,points.map((_,j) => thick*(1-.72*(j/n)**2)),'head',(p,v) => blend(tone,tip,smooth(.2,1,v)),COIL,
      {n:4,flat:.75,extra:(p,v) => [.75*v*v,.24+.5*sin(PI*v)]})
  }
}

// One piece of dark glass from temple to temple, rimmed with light.
function visor(table, head) {
  const {panel, put, cord} = table
  const wide = 1.42, top = a => (3.5-3*smooth(.7,1.4,abs(a)))*deg+4*deg, low = a => (-17+8*smooth(.35,1.35,abs(a)))*deg
  const shell = (a,e,gap = 0) => {
    const d = at(a,e), p = head.surface(d,0)
    // A true bow: it does not follow the nose or the sockets.
    const bow = V(94*sin(a),1628+112*sin(e),6+116*Math.pow(max(0,cos(a)),.8))
    return p.lerp(bow,smooth(1.5,1.05,abs(a))).addScaledVector(d,4+gap)
  }
  const cols = 44, rows = 8
  panel(cols,rows,(u,v) => {
    const a = mix(-wide,wide,u), e = mix(low(a),top(a),v)
    return put(shell(a,e),'head',blend(glass,0x1f4a5c,.75*smooth(.35,1,v)),METAL,[u,v],[0,0])
  })
  const rim = (edge, gap) => Array.from({length:41},(_,i) => { const a = mix(-wide,wide,i/40); return shell(a,edge(a),gap) })
  cord(rim(top,.5),2.3,'head',frame,METAL,{n:6})
  cord(rim(low,.5),1.5,'head',light,GLOW,{n:6})
  // A slanted pulse across the glass: one beat of a heart trace.
  const beat = [[-.62,0],[-.24,0],[-.14,.28],[-.03,-.34],[.09,.4],[.19,0],[.62,0]]
  cord(beat.map(([a,h]) => shell(a,mix(low(a),top(a),.5+h),1)),.95,'head',light,GLOW,{n:5})
  for (const s of [-1,1]) {
    const hinge = shell(s*wide,mix(low(s*wide),top(s*wide),.5),1)
    table.ellipsoid(hinge,V(5,11,13),'head',frame,METAL,{n:12,m:8})
    table.ellipsoid(hinge.clone().add(V(s*4,0,0)),V(2.2,5,5),'head',light,GLOW,{n:12,m:6})
  }
}

function hair(table) {
  const drawn = shaped(table), head = skull(drawn,centre), cut = table.cut()
  curls(table,head)
  visor(table,skullLess(drawn))
  cube(table,backOf(table,{low:1100,high:1480,wide:220}),light,core)
  piping(table,cut,light)
}
// The face itself, for the visor's arms: the finely read skin.
function skullLess(drawn) {
  const on = skinOf(drawn,centre)
  return {surface:(d,lift) => on(d,lift)}
}

export const look = {face, hair, skin, shade, portrait, height:.95, energy:[.14,1.3,1.18]}
