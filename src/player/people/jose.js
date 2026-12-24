// José: the hero. Seven heads less than tall: a child, with a big head of soft
// dark brown waves, large dark eyes and a grin. Red jacket, blue energy.
import {V, sin, cos, abs, smooth} from '../atelier.js'
import {portrait as drawn} from './kai-features.js'
import {sculptor, headOf, above, crop, curve, blend, deg, repaint, grin} from './family.js'

const skin = 0xffdcc2, scalp = 0x7a5238, light = 0x7f9cc4
const big = 1.5, middle = V(0,1694,11)
const face = sculptor({jaw:1.05, brow:1.08, cheek:6, big, young:1})
const hairline = curve([[0,28],[.55,26],[.85,21],[1.1,8],[1.25,-6],[1.4,-2],[1.7,0],[2.05,-22],[2.5,-38],[Math.PI,-42]])
const shade = p => blend(skin,scalp,.8*smooth(-1,4,above(p,hairline,middle)))

const portrait = grin(repaint(drawn,[
  ['float smile=recognition.y*(s<0.?1.:.49);','float smile=.95+.4*recognition.y;'],
  // Softer, thinner brows, a little higher.
  ['float by=y-1633.3-','float by=y-1636.-'],
  ['max(brow*(1.-split),loose)','brow'],
  ['c=mix(c,ink,.62*lineAA(wing-6.3','c=mix(c,ink,.25*lineAA(wing-6.3'],
  ['float eyebrow=1.2-1.6*q+1.4*arch','float eyebrow=-2.6+1.8*q+2.6*arch'],
  ['float weight=(3.9-1.1*q)','float weight=(2.5-.9*q)'],
  // Rounder, wider eyes, a larger dark iris.
  ['arch*(7.6+.68*q','arch*(9.6+.4*q'],
  ['arch*(4.4+3.05*q','arch*(6.2+1.6*q'],
  ['ss(9.78+aa,9.78-aa,dist)','ss(11.+aa,11.-aa,dist)'],
  ['lineAA(dist-9.05,1.06,aa)','lineAA(dist-10.3,1.1,aa)'],
  ['float pupil=5.87+1.2*night;','float pupil=6.6+1.2*night;'],
  // A small nose and a warm mouth.
  ['c=mix(c,ink,.51*lineAA(x-ridge','c=mix(c,ink,.16*lineAA(x-ridge'],
  ['c+=.45*blush','c+=1.1*blush'],
]),{wide:22, open:9.5, upper:[.62,.27,.24], lower:[.74,.36,.32], lip:2.4, drop:3, crease:.12})

function hair(table) {
  const cut = table.cut(), {head} = headOf(table,face,middle)
  // Soft and mostly straight, with a wave that turns up at the ends: a side
  // parting, a loose fringe over the brow, close round the ears.
  crop(table,head,{hairline, seed:20817, count:900, body:.62,
    close:d => .5+.5*smooth(-.2,.5,d.y),
    loft:d => 4+19*smooth(-.1,.75,d.y)+7*smooth(.3,.9,d.z)*smooth(.2,.6,d.y),
    tones:[0x3a2417,0x4a2f1e,0x553723,0x432a1b], tips:[0x6b4830,0x7a5539,0x5e3f2a],
    swirl:[.25,.7], radius:[2,6.5], long:[30,60], thick:[2.6,4.8],
    comb:(d,random) => {
      const part = d.x+.28
      return V((part > 0 ? 1 : -1)*(.35+.5*smooth(0,.5,d.y))+.35*(random()-.5),-.45,.8*smooth(-.25,.4,d.z)-.3)
    }})
}

export const look = {traje:'jose', face, hair, skin, shade, portrait, height:.62, accent:light, warm:true, energy:[.5,.66,.95]}
