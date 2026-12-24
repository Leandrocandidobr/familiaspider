// J. Miguel: a boy up to his uncle's shoulder. Fair skin, short dark hair, a
// cap worn back to front, and clogs.
import {V, PI, TAU, sin, cos, abs, mix, smooth, CLOTH} from '../atelier.js'
import {portrait as drawn} from './kai-features.js'
import {at, deg, sculptor, headOf, above, crop, curve, blend, repaint, grin} from './family.js'

const skin = 0xf3cdb0, scalp = 0x3a2a20, light = 0xa9d85a
const big = 1.2, middle = V(0,1654,9)
const face = sculptor({jaw:.98, brow:1.04, cheek:3, big, young:.6})
const hairline = curve([[0,31],[.5,30],[.8,24],[1.02,11],[1.2,-3],[1.36,-3],[1.7,0],[2.05,-18],[2.5,-31],[PI,-35]])
const shade = p => blend(skin,scalp,.85*smooth(-2,4,above(p,hairline,middle)))

const portrait = grin(repaint(drawn,[
  ['float smile=recognition.y*(s<0.?1.:.49);','float smile=.8+.4*recognition.y;'],
  ['float weight=(3.9-1.1*q)','float weight=(3.6-1.3*q)*(.65+.35*ss(.0,.25,q))'],
  ['arch*(7.6+.68*q','arch*(8.6+.5*q'],
  ['ss(9.78+aa,9.78-aa,dist)','ss(10.4+aa,10.4-aa,dist)'],
  ['lineAA(dist-9.05,1.06,aa)','lineAA(dist-9.7,1.08,aa)'],
  ['c=mix(c,ink,.51*lineAA(x-ridge','c=mix(c,ink,.22*lineAA(x-ridge'],
  ['c+=.45*blush','c+=.9*blush'],
]),{wide:21.5, open:8.5, upper:[.62,.24,.22], lower:[.74,.34,.31], lip:2.6, drop:4, crease:.3})

const RED = 0xc4262b, DARK = 0x8e1a20, WHITE = 0xf4f0e6

function hair(table) {
  const {head} = headOf(table,face,middle), {panel, put, cord, ellipsoid} = table
  // Cropped, just what shows under a cap, and a short fringe out of its gap.
  crop(table,head,{hairline, seed:33071, count:900, body:.5,
    close:d => .55+.3*smooth(0,.5,d.y),
    loft:d => 1+2.5*smooth(.1,.6,d.y),
    tones:[0x1c1411,0x241a15,0x2b1f19], tips:[0x3a2b22,0x45342a,0x2f231c],
    swirl:[.1,.4], radius:[.4,1.4], long:[12,22], thick:[1.6,2.8],
    comb:(d,random) => V(.5*(random()-.5)-.25,-.5,.5*smooth(-.2,.4,d.z)-.2)})
  // The cap, back to front: six panels, the strap's gap over the brow, the
  // peak down the neck.
  const rim = a => mix(33,9,smooth(.5,1.9,abs(a)))*deg-mix(0,15,smooth(1.9,2.9,abs(a)))*deg
  const gap = a => smooth(.40,.30,abs(a))
  const shell = (a,v,lift) => {
    const low = rim(a)+gap(a)*17*deg*smooth(.55,0,abs(a)/.40)**.5
    const d = at(a,mix(low,89.5*deg,v))
    return [head.surface(d,lift+9.5+4.5*sin(PI*.5*Math.min(1,v*1.7))+1.2*abs(cos(3*a))*smooth(0,.3,v)),d]
  }
  panel(72,22,(u,v) => {
    const a = (u-.5)*TAU, [p,d] = shell(a,v,0), seam = abs(((a/TAU*6)%1+1.5)%1-.5)
    return put(p,'head',seam < .035 ? DARK : RED,CLOTH,[u,v],[0,0],d)
  },{closed:true})
  // Its hem, and the button on top.
  const hem = Array.from({length:73},(_,i) => shell((i/72-.5)*TAU,0,.6)[0])
  cord(hem,3.2,'head',DARK,CLOTH,{n:6})
  ellipsoid(head.surface(V(0,1,0),16),V(6,4,6),'head',DARK,CLOTH,{n:10,m:6})
  // The strap across the brow.
  const strap = Array.from({length:13},(_,i) => { const a = mix(-.42,.42,i/12); return head.surface(at(a,31.5*deg),11.5) })
  cord(strap,4.6,'head',DARK,CLOTH,{n:6,flat:.35,axis:V(0,1,0)})
  for (const a of [-.16,0,.16]) ellipsoid(head.surface(at(a,31.5*deg),14),V(1.7,1.7,1.2),'head',WHITE,CLOTH,{n:8,m:5})
  // The peak, out behind and curved down at its sides.
  for (const under of [0,1]) panel(18,8,(u,v) => {
    const s = (u-.5)*2, a = PI+s*.86, root = shell(a > PI ? a-TAU : a,0,.4)[0]
    const out = V(sin(a),0,cos(a)), long = 66*Math.sqrt(Math.max(0,1-.72*s*s))
    const p = root.clone().addScaledVector(V(out.x*.35,0,out.z),long*v).add(V(0,-.20*long*v-9*s*s*v-(under ? 3.2 : 0),0))
    return put(p,'head',under ? DARK : RED,CLOTH,[u,v],[0,0],V(0,under ? -1 : 1,-.2))
  },{reverse:!under})
}

export const look = {traje:'miguel', casual:true, legs:true, face, hair, skin, shade, portrait, height:.85, accent:light, warm:true, energy:[.7,1,.35]}
