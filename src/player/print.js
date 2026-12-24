import { CanvasTexture } from 'three'
import { rng } from './atelier.js'

// The family's mark: a star painted fast, with a bolt through it.
export function print() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const g = canvas.getContext('2d',{willReadFrequently:true})
  g.scale(1.024,1.024)
  g.translate(58,77)
  g.scale(.885,.935)
  // A little sideways wander in the marker. Anchor the corners, let the
  // curves keep the pressure trace of a real hand at full texture size.
  const shake = rng(453)
  function nib(path) {
    const line = new Path2D()
    let x, y, start
    for (const op of path.match(/[MLQCZ][^MLQCZ]*/g)) {
      const p = op.slice(1).trim().split(/\s+/).map(Number)
      if (op[0]==='M') {
        start = p
        x = p[0]
        y = p[1]
        line.moveTo(x,y)
        continue
      }
      const pts = op[0]==='Z' ? start : p
      const a=pts.at(-2), b=pts.at(-1)
      let length = Math.hypot(pts[0]-x,pts[1]-y)
      for(let j=2;j<pts.length;j+=2) length+=Math.hypot(pts[j]-pts[j-2],pts[j+1]-pts[j-1])
      const n=Math.ceil(length/2.6)
      let drift=0
      for(let j=1; j<=n; j++) {
        const t=j/n, q=1-t
        drift=.94*drift + (shake()-.5)*.95
        const d=(drift+(shake()-.5)*1.65)*Math.min(1,length*.009,t*17,q*12)/length
        const at = (v,w,i) =>
          pts.length===2 ? v*q + w*t :
          pts.length===4 ? q*q*v + 2*t*q*pts[i] + t*t*w :
          q*q*q*v + 3*t*q*q*pts[i] + 3*t*t*q*pts[i+2] + t*t*t*w
        line.lineTo(at(x,a,0)+(y-b)*d,at(y,b,1)+(a-x)*d)
      }
      x=a
      y=b
      if(op[0]==='Z') line.closePath()
    }
    return line
  }
  function paint(ink,path,alpha=1) {
    g.globalAlpha = alpha
    g.fillStyle = ink
    g.fill(nib(path))
  }
  const milk = '#ffefd1', blue = '#2fd5c5', shade = '#167c9c', key = '#161532'
  const ice = '#92f5dd'

  const rand = rng(64413)
  function flick(ink,width,x,y,h,k,u,v) {
    const size = Math.hypot(u-x,v-y)
    const nx = (y-v)/size, ny = (u-x)/size
    g.strokeStyle = ink
    for (let i=0;i<width*2;i++) {
      const r = (rand()-.5)*width
      const a = rand()*.12, b = .56+rand()*.47
      const bent = r*(.3+rand()) + (rand()-.5)*7
      g.globalAlpha = .14+.81*rand()
      g.lineWidth = .65 + rand()**3*2.8
      g.beginPath()
      for(let j=0;j<=18;j++) {
        const t = a+(b-a)*j/18, q = 1-t
        const d = q*r + 2*q*t*bent + rand()
        g.lineTo(q*q*x + 2*t*q*h + t*t*u + nx*d, q*q*y + 2*t*q*k + t*t*v + ny*d)
      }
      g.stroke()
    }
  }
  function spray(ink,x,y,n,spread) {
    g.fillStyle = ink
    for(let i=0;i<n;i++){
      const a=rand()*6.28, r=spread*rand()**1.35
      g.globalAlpha=.25+.75*rand()
      g.beginPath()
      g.ellipse(x+r*Math.cos(a),y+r*Math.sin(a),.44+rand()**3*2, .6+rand()**4*3.4,-.6,0,6.3)
      g.fill()
    }
  }

  // Five loose points, the paint run past its line; the bolt cuts it in two.
  const point=(r,k,cx=500,cy=512,turn=0)=>{const a=-Math.PI/2+k*Math.PI/5+turn;return [cx+r*Math.cos(a),cy+r*Math.sin(a)].map(v=>v.toFixed(0)).join(' ')}
  const star=(out,into,cx,cy,turn)=>'M'+point(out,0,cx,cy,turn)+Array.from({length:9},(_,k)=>' L'+point(k%2?out:into,k+1,cx,cy,turn)).join('')+'Z'
  const gold='#ffce3d',amber='#e8862a'
  paint(key,star(470,214,506,522,.02))
  paint(amber,star(428,190,508,520,.01))
  paint(gold,star(420,182,494,506,-.01))
  // Light on the upper edges, a slower load of paint on the lower.
  paint(milk,`M494 104 L584 338 L560 344 L488 160Z M104 392 L352 366 L374 344 L330 356Z M604 366 L872 380 L640 384Z`,.85)
  paint(amber,`M742 834 L520 690 L500 700 L640 782Z M262 830 L372 590 L386 600 L300 800Z`,.6)
  flick(amber,26,640,420,730,470,600,640)
  flick(milk,18,470,240,430,350,392,420)
  // The bolt.
  paint(milk,`M588 214 L356 556 L486 556 L414 858 L668 478 L532 478 L640 214Z`)
  paint(key,`M580 236 L378 544 L502 544 L444 796 L646 490 L516 490 L622 236Z`)
  paint(blue,`M580 236 L392 522 L410 522 L598 250Z M502 544 L462 716 L480 690 L516 548Z`,.9)
  flick(blue,14,560,300,500,400,450,500)
  spray(gold,150,250,46,70);spray(gold,850,700,38,64);spray(milk,840,250,22,48);spray(key,180,760,26,54)
  const tex = new CanvasTexture(canvas)
  tex.flipY = false
  return tex
}
