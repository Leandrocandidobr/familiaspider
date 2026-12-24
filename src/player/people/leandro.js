// Leandro: short dark hair, close at the sides, heavy brows and a full black
// beard. Black jacket, red energy.
import {V, PI, sin, abs, max, min, mix, smooth, rng, COIL, CLOTH} from '../atelier.js'
import {portrait as drawn} from './kai-features.js'
import {at, deg, sculptor, headOf, above, crop, curve, blend, repaint, grin, glasses} from './family.js'

const skin = 0xd6a27a, scalp = 0x1c1310, dark = 0x130d0c, light = 0x9c4a4c
const face = sculptor({jaw:.98, brow:1.05})
const hairline = curve([[0,36],[.3,37],[.55,40],[.8,33],[1,17],[1.14,4],[1.27,-6],[1.42,0],[1.7,1],[2.05,-14],[2.5,-25],[PI,-29]])

// Where the beard grows on the drawn face, 0..1: full along the jaw and chin,
// up into the sideburns, a moustache, the mouth and lip left clear.
function beard({x,y,z}) {
  const ax = abs(x)
  // Trimmed close. The cheek line runs low, from the corner of the mouth to
  // a narrow sideburn, and the neck line follows the jaw.
  const top = ax < 25 ? 1565 : mix(1546,1562,smooth(25,58,ax))+34*smooth(63,71,ax)
  let m = smooth(top+4.5,top-4.5,y)*smooth(1494,1506,y)*smooth(4,17,z)
  // The lips are left clear.
  m *= 1-smooth(29,25.5,ax)*smooth(1525,1530,y)*smooth(1557,1553.5,y)
  // The sideburn fades out as it climbs to the hair.
  m *= 1-.75*smooth(1562,1592,y)
  m *= 1-smooth(3,1.5,ax)*smooth(1557,1561,y)
  return max(0,min(1,m))
}
const shade = p => blend(blend(skin,0x1c1411,(.70+.14*smooth(1540,1518,p.y))*smooth(.05,.85,beard(p))),scalp,smooth(-2,3,above(p,hairline)))

const portrait = grin(repaint(drawn,[
  ['float smile=recognition.y*(s<0.?1.:.49);','float smile=.85+.4*recognition.y;'],
  ['float weight=(3.9-1.1*q)','float weight=(3.7-1.5*q)*(.6+.4*ss(.0,.25,q))'],
]),{wide:23.5, open:8, upper:[.44,.2,.18], lower:[.56,.29,.26], lip:2.2, drop:6.5})

function hair(table) {
  const cut = table.cut(), {head, skin:skinAt} = headOf(table,face)
  // Clipped close, a little longer and faintly wavy on top.
  crop(table,head,{hairline, seed:41207, count:2400,
    close:d => mix(.35,1,smooth(.4,.8,d.y)),
    loft:d => .3+5.5*smooth(.45,.9,d.y)+1.5*smooth(.3,.9,d.z)*smooth(.35,.7,d.y),
    tones:[0x0a0706,0x120d0b,0x17110e], tips:[0x1f1613,0x281d18,0x1a1311],
    swirl:[.3,.8], radius:[.4,1.1], long:[6,12], thick:[.8,1.4],
    comb:(d,random) => V(.35*Math.sign(d.x)+.5*(random()-.5),-.3,.35)})

  // The beard, hair by hair: short on the cheek, long and full at the chin.
  const {cord} = table, random = rng(77031)
  for (let k = 0; k < 15000; k++) {
    // Evenly over the lower face, denser where the beard is full.
    const n = at((random()-.5)*3.1,-mix(3,68,random())*deg), root = skinAt(n,1.1), m = beard(root)
    if (m < .22 || random() > m) continue
    const p = root, w = 'head'
    // Combed down and in, close on the cheeks and fuller under the chin.
    const chin = smooth(1540,1508,p.y)*smooth(62,34,abs(p.x)), lip = p.y > 1551 && abs(p.x) < 30 ? 1 : 0
    const long = lip ? 1.3+.7*random() : 1.0+.7*random()+1.5*chin*random()
    const fall = V(lip ? .9*Math.sign(p.x)*smooth(3,18,abs(p.x)) : -.18*Math.sign(p.x)*chin+.25*(random()-.5),-1,.12)
    fall.addScaledVector(n,-min(0,fall.dot(n))).normalize()
    const curl = .08+.12*random(), phase = random()*6.28, points = []
    for (let j = 0; j <= 4; j++) {
      const t = j/4
      points.push(root.clone().addScaledVector(n,.05+(lip ? .25 : .2+.4*chin)*sin(PI*.6*t))
        .addScaledVector(fall,long*t).add(V(sin(phase+5*t),0,sin(phase+1.6+5*t)).multiplyScalar(curl*t)))
    }
    const wide = .2+.14*random()
    cord(points,points.map((_,j) => wide*(1-.85*(j/4)**2)),w,[0x140e0c,0x1d1512,0x281d18][Math.floor(random()*3)],COIL,
      {n:3,flat:.6,extra:(q,v) => [.1*v*v*chin,.12+.25*v]})
  }
  glasses(table,skinAt,{kind:CLOTH, rim:0x15151a, arm:0x15151a, thick:1.7, square:.46, half:25, up:15.5, down:18.5, brow:.35})
}

export const look = {traje:'leandro', legs:true, face, hair, skin, shade, portrait, height:1.03, accent:light, warm:true, energy:[.9,.5,.5]}
