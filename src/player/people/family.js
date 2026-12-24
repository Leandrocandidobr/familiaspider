// What the family's heads share: the sculpted face, the hairline, curls,
// glasses. Each one's own look is in jose.js, leandro.js and bruna.js.
import {V, PI, TAU, sin, cos, abs, max, min, mix, smooth, rng, COIL, METAL} from '../atelier.js'
import {skull, skinOf} from './scalp.js'

export const deg = PI/180
export const blend = (a, b, t) => [16,8,0].reduce((c,k) => c | Math.round(mix(a>>k&255,b>>k&255,t))<<k, 0)
export const at = (a,e) => V(sin(a)*cos(e),sin(e),cos(a)*cos(e))
export const centre = V(0,1628,6)
export const curve = knots => a => {
  const b = abs(a)
  for (let k = 1; k < knots.length; k++) if (b <= knots[k][0]) {
    const [a0,e0] = knots[k-1], [a1,e1] = knots[k]
    return mix(e0,e1,smooth(a0,a1,b))
  }
  return knots.at(-1)[1]
}

// `jaw` and `brow` widen or narrow the face there; `back` sets the whole
// head back; `big` enlarges the head about its neck, for a child.
export const sculptor = ({jaw = .95, brow = 1.05, back = 0, big = 1, cheek = 0, young = 0} = {}) => (p, n, weights) => {
  p.z -= back*smooth(1455,1495,p.y)
  const {x,y,z} = p
  const lift = smooth(1500,1555,y), reach = 54+1.2*max(0,y-1505)
  p.x = max(-reach,min(reach,x))
  p.x *= mix(jaw,brow,smooth(1512,1605,y))
  p.x += Math.sign(x)*cheek*smooth(1520,1555,y)*smooth(1600,1565,y)*smooth(20,60,abs(x))
  p.y += .06*(y-1512)*lift
  const nape = -44-31*smooth(1510,1635,y)
  p.z = (z < nape ? mix(nape,z,smooth(1545,1600,y)) : z)*(1+.04*lift)
  const ex = abs(x)-29, ey = y-1615
  const eye = smooth(22,10,abs(ey))*smooth(25,15,abs(ex))*smooth(35,58,z)
  p.z = mix(p.z,(104.4-.18*ex-.016*ex*ex-.025*ey*ey)*1.063,eye)
  n.lerp(V(Math.sign(x)*(.18+.032*ex),.043*ey,1).normalize(),eye).normalize()
  if (eye > .3) { weights.length = 0; weights.push('head',1) }
  const throat = smooth(1506,1488,y)
  p.z = mix(p.z,min(p.z,10+.2*(p.z-10)),throat)
  p.x *= 1-.2*throat
  const base = smooth(1492,1465,y)
  p.x *= 1-.12*base
  p.z = mix(p.z,-8+.8*(p.z+8),base)
  if (young) {
    // A child's proportions: a short lower face, a small nose, wide eyes. The
    // drawing is laid on by the point before, so the features follow.
    p.y += young*.2*max(0,1592-y)*smooth(1478,1512,y)
    p.z -= young*7*smooth(17,5,abs(x))*smooth(1560,1574,y)*smooth(1610,1592,y)
    p.x += Math.sign(x)*young*5*smooth(1525,1560,y)*smooth(1605,1575,y)*smooth(25,60,abs(x))
    const dx = abs(x)-30, dy = y-1614, r = Math.hypot(dx,dy*1.2), more = young*.24*smooth(34,19,r)*smooth(40,70,z)
    p.x += Math.sign(x)*dx*more
    p.y += dy*more
  }
  if (big !== 1) {
    const s = mix(1,big,smooth(1488,1530,y))
    p.x *= s; p.y = 1500+(p.y-1500)*s; p.z = (p.z+4)*s-4
  }
}
export function shaped(table, face) {
  const n = V(0,0,1), w = []
  return {...table, vertex: i => { const p = table.vertex(i); face(p,n,w); return p }}
}
export const headOf = (table, face, middle = centre) => {
  const drawn = shaped(table,face)
  return {drawn, head:skull(drawn,middle), skin:skinOf(drawn,middle)}
}
// Degrees a drawn point lies above the hairline.
export const above = (p, hairline, middle = centre) => {
  const a = Math.atan2(p.x,p.z-middle.z), r = Math.hypot(p.x,p.y-middle.y,p.z-middle.z)
  return Math.asin((p.y-middle.y)/r)/deg-hairline(a)
}

// A soft body of hair with waves or curls over it. `loft(d)` is how far it
// stands off the head; `swirl` how tight each curl winds; `comb(d)` which way
// the locks lie.
export function crop(table, head, {hairline, loft, seed, count = 500, tones, tips, swirl = [1.2,2.2], radius = [3,6], long = [14,28], thick = [1.8,3.2], comb, body = .5, close = () => 1}) {
  const {panel, put, cord} = table, random = rng(seed)
  const pick = list => list[Math.floor(random()*list.length)], within = ([a,b]) => mix(a,b,random())
  const lumps = d => sin(7*d.x+3*d.z)*cos(8*d.y-2*d.x)+.6*sin(13*d.z+9*d.y)
  panel(56,22,(u,v) => {
    const a = (u-.5)*TAU, d = at(a,mix(hairline(a)*deg,89.5*deg,v)), full = loft(d)
    return put(head.surface(d,1.5+(body*full+min(2,.12*full)*lumps(d))*smooth(0,.16,v)),'head',tones[0],COIL,[6*u,v],[.1*v,.14+.14*v],d)
  },{closed:true})
  for (let k = 0; k < count; k++) {
    const a = (random()-.5)*TAU, floor = hairline(a)*deg
    const d = at(a,Math.asin(mix(sin(floor+.03),1,random()**.85))), stand = loft(d)
    const start = head.surface(d,.45*stand)
    const lie = comb ? comb(d,random) : V(0,-1,0)
    lie.addScaledVector(d,-lie.dot(d))
    if (lie.lengthSq() < .01) lie.set(cos(a),0,-sin(a))
    lie.normalize()
    const across = lie.clone().cross(d).normalize()
    const drift = (random()-.5)*1.1, turns = within(swirl), r = within(radius), length = within(long)*close(d)
    const phase = random()*TAU, points = [], n = 12
    for (let j = 0; j <= n; j++) {
      const t = j/n, w = phase+turns*TAU*t, grow = smooth(0,.3,t)
      points.push(head.clear(start.clone().addScaledVector(d,(.62*stand+2)*sin(PI*.72*t)+r*grow*cos(w)*.7)
        .addScaledVector(lie,length*t).addScaledVector(across,drift*length*t*t+r*grow*sin(w)),1.2))
    }
    const wide = within(thick), tone = pick(tones), tip = pick(tips)
    cord(points,points.map((_,j) => wide*(1-.75*(j/n)**2)),'head',(p,v) => blend(tone,tip,smooth(.2,1,v)),COIL,
      {n:4,flat:.7,extra:(p,v) => [.6*v*v,.24+.45*sin(PI*v)]})
  }
}

// Swap parts of a painted face. Every part must be there.
export const repaint = (glsl, swaps) => swaps.reduce((s,[a,b]) => {
  if (!s.includes(a)) throw Error('Not in this face: '+a)
  return s.replace(a,()=>b)
}, glsl)

// An open smile in place of the drawn mouth: a row of teeth between two lips,
// lifted at the corners, with a crease beside each. `wide` and `open` are its
// half width and height in millimetres; the lips are linear colours.
export const grin = (glsl, {wide = 25, open = 9, upper, lower, lip = 3.4, drop = 0, crease = 1}) => {
  const from = glsl.search(/  \/\/ (A bow, two|Full lips)/), to = glsl.lastIndexOf('  return c;')
  if (from < 0 || to < from) throw Error('No mouth to redraw')
  const f = v => Number(v).toFixed(3), col = c => 'vec3('+c.map(f).join(',')+')'
  return glsl.slice(0,from)+`
  float gw=${f(wide)}+.8*smile, g=x/gw, bowl=max(0.,1.-g*g);
  float upperEdge=${f(1552.4-drop)}+4.6*g*g+.35*s*g, lowerEdge=upperEdge-(${f(open)}+1.1*recognition.y)*pow(bowl,.62);
  float inside=ss(upperEdge+aa,upperEdge-aa,y)*ss(lowerEdge-aa,lowerEdge+aa,y)*ss(1.+.4*aa/gw,1.-.4*aa/gw,g);
  float cupid=1.-.3*ss(.2,.0,g)+.12*ss(.05,.2,g)*ss(.45,.25,g);
  float topLip=upperEdge+${f(lip)}*cupid*pow(bowl,.5)+.5, bottomLip=lowerEdge-${f(lip*1.35)}*pow(bowl,.55)-.4;
  vec3 lipShade=mix(vec3(1.),vec3(.66,.68,1.),night)*(.62+.5*light);
  float band=ss(1.05,.98,g);
  c=mix(c,${col(upper)}*lipShade,.85*band*ss(topLip+aa+.4,topLip-aa-.4,y)*ss(upperEdge-aa,upperEdge+aa,y));
  c=mix(c,${col(lower)}*lipShade,.85*band*ss(bottomLip-aa-.4,bottomLip+aa+.4,y)*ss(lowerEdge+aa,lowerEdge-aa,y));
  c+=sunFleck*.2*spot(p,vec2(3.,lowerEdge-${f(lip*.7)}),vec2(8.,1.5));
  float biteEdge=lowerEdge+${f(open*.2)}*pow(bowl,.5);
  vec3 teeth=mix(vec3(.62,.57,.60),vec3(.95,.90,.86),light)*(1.-.45*ss(.45,1.,g))*mix(1.,.7,night);
  teeth*=1.-.22*ss(upperEdge-2.6,upperEdge,y);
  float gap=abs(fract(x/5.4)-.5)*5.4;
  teeth*=1.-.13*ss(.5+aa,0.,abs(gap-2.7))*ss(.8,.3,g);
  vec3 mouthIn=mix(vec3(.20,.045,.06),teeth,ss(biteEdge-aa,biteEdge+aa,y));
  c=mix(c,mouthIn,inside);
  c=mix(c,ink,.8*lineAA(y-upperEdge,.42,aa)*band);
  c=mix(c,ink,.55*lineAA(y-lowerEdge,.36,aa)*band);
  // The corners tuck in, and the cheeks fold round them.
  c=mix(c,ink,.6*flick(a,vec2(gw-1.4,${f(1556.4-drop)}),vec2(gw+2.4,${f(1559-drop)}),.95,aa));
  float foldX=a.x-(gw+5.5-.0125*sq(y-1562.));
  c=mix(c,c*.62,${f(.55*crease)}*lineAA(foldX,.8,aa+.5)*ss(1548.,1556.,y)*ss(1577.,1566.,y));
  c+=.4*blush*spot(a,vec2(41.,1583.),vec2(17.,11.));
`+glsl.slice(to)
}

// Glasses: two lenses' rims, a bridge, and arms back to the ears. `square`
// goes from soft (.72) to boxy (.4); sizes in millimetres.
export function glasses(table, skinAt, {rim, arm, thick = 1.2, kind = METAL, square = .72, half = 24.5, up = 17.5, down = 21, brow = 0}) {
  const {cord} = table, front = x => 121-.0052*x*x
  for (const s of [-1,1]) {
    const loop = Array.from({length:41},(_,i) => {
      const a = i/40*TAU, c = cos(a), q = sin(a)
      const x = Math.sign(c)*abs(c)**square*half+(q > 0 ? 1.6 : -1.2)*c, y = Math.sign(q)*abs(q)**square*(q > 0 ? up : down)
      const X = 32.5+x
      return V(s*X,1613+y,front(X))
    })
    cord(loop,loop.map(p => thick*(1+brow*smooth(1618,1628,p.y))),'head',rim,kind,{n:6,axis:V(0,0,1)})
    const X = 33+half
    cord([V(s*X,1622,front(X)),V(s*(X+8.5),1623,front(X)-10),skinAt(at(s*1.05,-1*deg),6),skinAt(at(s*1.28,0),5),skinAt(at(s*1.5,deg),4)],
      thick*1.1,'head',arm,kind,{n:6})
  }
  const g = 32.5-half
  cord([V(-g-.4,1618,120.5),V(-g/2,1621,123),V(g/2,1621,123),V(g+.4,1618,120.5)],thick,'head',arm,kind,{n:6})
}
