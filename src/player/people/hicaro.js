// Hicaro: tall and lean, brown skin, short black hair with a smooth fringe
// swept to one side, the sides cropped close, a stud in each ear and a big
// smile. White tee, wide jeans, silver chain.
import {V, PI, sin, cos, abs, mix, smooth, METAL} from '../atelier.js'
import {portrait as drawn} from './kai-features.js'
import {at, deg, sculptor, headOf, above, crop, curve, blend, repaint, grin} from './family.js'

const skin = 0xc08a5e, scalp = 0x241812, light = 0x7fc6e8
const face = sculptor({jaw:.93, brow:1.02, cheek:1, young:.25})
const hairline = curve([[0,30],[.35,31],[.6,33],[.85,28],[1.02,14],[1.16,2],[1.3,-7],[1.44,-2],[1.7,0],[2.05,-14],[2.5,-26],[PI,-30]])
const shade = p => blend(skin,scalp,.9*smooth(-2,3.5,above(p,hairline)))

const portrait = grin(repaint(drawn,[
  ['float smile=recognition.y*(s<0.?1.:.49);','float smile=1.+.4*recognition.y;'],
  ['float weight=(3.9-1.1*q)','float weight=(3.2-1.2*q)*(.6+.4*ss(.0,.25,q))'],
  ['c=mix(c,ink,.51*lineAA(x-ridge','c=mix(c,ink,.3*lineAA(x-ridge'],
]),{wide:25, open:10.5, upper:[.40,.17,.14], lower:[.52,.25,.21], lip:3.1, drop:4})

function hair(table) {
  const {head, skin:skinAt} = headOf(table,face)
  // Close at the sides, straight and glossy on top, combed forward and over.
  crop(table,head,{hairline, seed:61511, count:1500, body:.72,
    close:d => mix(.28,1,smooth(.3,.62,d.y)),
    loft:d => .5+11*smooth(.34,.72,d.y)+4*smooth(.2,.8,d.z)*smooth(.3,.55,d.y),
    tones:[0x0b0908,0x100d0c,0x151110], tips:[0x1c1716,0x241d1b,0x171312],
    swirl:[.04,.16], radius:[.3,1.1], long:[30,52], thick:[1.6,3],
    comb:(d,random) => V(-.75+.25*(random()-.5),-.12-.3*smooth(.2,.8,d.z),.8*smooth(-.4,.5,d.z)-.1)})
  // The fringe, over the brow from the parting.
  const {cord, ellipsoid} = table
  for (let k = 0; k < 90; k++) {
    const t = k/89, a = mix(.62,-.72,t), jag = sin(k*2.4)*.5+sin(k*5.1)*.5, points = []
    for (let j = 0; j <= 9; j++) {
      const v = j/9, d = at(a-.30*v,mix(48,24.5+3*abs(t-.5)+2.2*jag,v)*deg)
      points.push(head.clear(head.surface(d,3+9*sin(PI*.8*(1-v))+2*(1-v)),2.2))
    }
    cord(points,points.map((_,j) => 3.1*(1-.72*(j/9)**2)),'head',(p,v) => blend(0x0d0a09,0x241d1b,smooth(.3,1,v)),4,{n:4,flat:.55,extra:(p,v) => [.5*v*v,.2+.4*sin(PI*v)]})
  }
  for (const s of [-1,1]) ellipsoid(skinAt(at(s*1.42,-11.5*deg),9.5),V(3.1,3.1,3.1),'head',0xe6e9ee,METAL,{n:8,m:6})
}

export const look = {traje:'hicaro', casual:true, legs:true, face, hair, skin, shade, portrait, height:1.0, accent:light, warm:true, energy:[.55,.85,1]}
