// Bruna: a mane of long dark curls from a middle parting, light framed
// glasses with gold arms, strong brows and a bright smile. White jacket with
// a pink hood, pink energy.
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL} from '../atelier.js'
import {portrait as drawn} from './nia-features.js'
import {sculptor, headOf, above, curve, blend, at, deg, centre, repaint, grin, glasses} from './family.js'

const skin = 0xffd6bb, scalp = 0x2e1c18, light = 0xc98fa0
const face = sculptor({jaw:.93, brow:1.04, back:7})
const hairline = curve([[0,33],[.5,29],[.85,20],[1.1,10],[1.3,2],[1.7,2],[2.05,-20],[2.5,-38],[PI,-44]])
const shade = p => blend(skin,scalp,smooth(-1,3,above(p,hairline)))

const portrait = grin(repaint(drawn,[
  ['float smile=recognition.y*(s<0.?1.:.49);','float smile=.95+.4*recognition.y;'],
  ['float eyebrow=2.3-.6*q+2.4*arch','float eyebrow=1.6-.2*q+2.9*arch'],
  ['float weight=(2.35-1.45*q)','float weight=(2.9-1.5*q)*(.55+.45*ss(.0,.3,q))'],
]),{wide:25, open:8.5, upper:[.72,.1,.27], lower:[.86,.2,.4], lip:3.4, drop:2})

// The jacket and hood as cut, seen from the spine: how far out they reach at
// each height and bearing, so the hair falls over them.
function mantle(cut) {
  const cols = 60, rows = 40, low = 1200, step = 9, far = new Float32Array(cols*rows)
  const axis = -10, col = a => ((Math.floor((a/TAU+.5)*cols)%cols)+cols)%cols
  for (const p of cut) {
    const r = Math.hypot(p.x,p.z-axis), j = Math.floor((p.y-low)/step)
    if (j < 0 || j >= rows || abs(p.x) > 175) continue
    const k = j*cols+col(Math.atan2(p.x,p.z-axis))
    far[k] = max(far[k],r)
  }
  const wide = far.map((_,k) => {
    const j = Math.floor(k/cols), i = k%cols
    let m = 0
    for (let dj = -2; dj <= 2; dj++) for (let di = -1; di <= 1; di++) if (j+dj >= 0 && j+dj < rows) m = max(m,far[(j+dj)*cols+(i+di+cols)%cols])
    return m
  })
  return (p, gap) => {
    const x = p.x, z = p.z-axis, r = Math.hypot(x,z), j = Math.floor((p.y-low)/step)
    if (j < 0 || j >= rows) return p
    const f = (Math.atan2(x,z)/TAU+.5)*cols-.5, i = Math.floor(f), t = f-i
    const need = wide[j*cols+(i+cols)%cols]*(1-t)+wide[j*cols+(i+1+cols)%cols]*t+gap
    return r < need ? V(x*need/r,p.y,axis+z*need/r) : p
  }
}
const carried = p => {
  const y = p.y
  if (y > 1540) return 'head'
  if (y > 1470) { const t = smooth(1540,1470,y); return ['head',1-t,'neck',t] }
  const t = smooth(1470,1390,y)
  return ['neck',1-t,'spine_03',t]
}

function mane(table, head, cut) {
  const {panel, put, cord} = table, random = rng(90233), over = mantle(cut)
  const pick = list => list[Math.floor(random()*list.length)]
  const tones = [0x120b0a,0x0d0807,0x20140f,0x170e0c], tips = [0x2e1c13,0x3a2519,0x24160f,0x442c1c]
  // Smooth over the scalp, drawn from the parting to each side.
  const loft = d => 4+7*smooth(.1,.8,d.y)*smooth(0,.35,abs(d.x))+8*smooth(.35,-.6,d.z)+5*smooth(.4,.9,abs(d.x))
  panel(60,20,(u,v) => {
    const a = (u-.5)*TAU, d = at(a,mix(hairline(a)*deg,89.5*deg,v))
    return put(head.surface(d,1.5+.75*loft(d)*smooth(0,.14,v)),'head',tones[1],COIL,[6*u,v],[0,.16+.12*v],d)
  },{closed:true})
  for (let k = 0; k < 460; k++) {
    const side = k%2 ? 1 : -1, layer = random()
    // Rooted anywhere from the parting to the hairline; the front sweeps back
    // past the temple before it falls.
    const a0 = PI*random()**.85, bear = side*(a0 < 1.2 ? mix(1.2,2.1,random()) : min(PI,a0+.25*(random()-.5)))
    const from = at(side*a0,mix(hairline(a0)+1,86,random())*deg)
    const to = at(bear,-6*deg), points = []
    const steps = 10
    for (let j = 0; j <= steps; j++) {
      const d = from.clone().lerp(to,j/steps).normalize()
      points.push(head.surface(d,loft(d)*smooth(-.05,.3,j/steps+.12)+2+6*layer))
    }
    // Then down: long at the back and in front of the shoulders, shorter over them.
    const over0 = smooth(.55,.15,abs(abs(bear)-1.75))
    const end = mix(mix(1275,1360,random()),1395+30*random(),over0)
    let p = points.at(-1).clone()
    const out = V(sin(bear),0,cos(bear))
    const n = Math.ceil((p.y-end)/8)
    for (let j = 1; j <= n; j++) {
      const flare = (j < n*.45 ? 2.7 : .6)*(.7+.6*layer)
      p = over(p.clone().add(V(0,-8,0)).addScaledVector(out,flare),5+12*layer)
      if (p.z > 0) p.x = side*max(abs(p.x),66-10*smooth(1480,1380,p.y))
      points.push(p.clone())
    }
    // Each lock winds as it falls: smooth at the root, tight at the end.
    const count = points.length, turns = (count-6)/(4.8+1.6*random()), phase = random()*TAU, r = 5.5+4.5*random()
    const wound = points.map((q,j) => {
      const t = j/(count-1), w = phase+turns*TAU*t, grow = r*smooth(.12,.42,t)
      return q.clone().addScaledVector(V(cos(bear),0,-sin(bear)),grow*sin(w)).addScaledVector(out,grow*.8*(1+cos(w)))
    })
    const thick = 3.6+2.8*random(), tone = pick(tones), tip = pick(tips)
    cord(wound,wound.map((_,j) => thick*(.55+.45*smooth(0,.3,j/(count-1)))*(1-.8*smooth(.7,1,j/(count-1)))),carried,
      (q,v) => blend(tone,tip,.75*smooth(.35,1,v)*(.6+.4*sin(9*v+phase))),COIL,
      {n:4,flat:.6,extra:(q,v) => [.55*v*v,.2+.4*v]})
  }
  // Fine loose curls at the hairline and the crown.
  for (let k = 0; k < 90; k++) {
    const a = (random()-.5)*2.6, d = at(a,(hairline(a)+2+40*random()**2)*deg), w0 = random()*TAU, pts = []
    const start = head.surface(d,loft(d)*.8), s = Math.sign(a) || 1
    for (let j = 0; j <= 8; j++) { const t = j/8
      pts.push(start.clone().addScaledVector(d,5*sin(PI*t)+3*t).add(V(s*18*t+2.5*sin(w0+9*t),4*sin(PI*t)-9*t+2*cos(w0+9*t),0))) }
    cord(pts,pts.map((_,j) => .9*(1-.8*j/8)),'head',pick(tips),COIL,{n:3,extra:(q,v) => [.6*v,.5]})
  }
}

function hair(table) {
  const cut = table.cut(), {head, skin:skinAt} = headOf(table,face)
  mane(table,head,cut)
  glasses(table,skinAt,{rim:0x8f7f8c, arm:0xe0a848, thick:1.15})
}

export const look = {traje:'bruna', face, hair, skin, shade, portrait, height:.98, accent:light, warm:true, energy:[.95,.62,.74]}
