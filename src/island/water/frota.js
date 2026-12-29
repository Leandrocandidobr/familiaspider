// More on the water, for whoever comes by: speedboats, jet skis, a banana
// with four aboard, painted sails, a taxi, a great ship full of boxes, a
// white one with a pool and a slide, and pirates. Bows down local +x and
// the waterline at y 0, as the rest of the harbour's (craft.js, boats.js).
// `decks`: what of each can be stood on, [x, top, z, w, d].
import {InstancedMesh,Object3D} from 'three'
import {rng,Batch} from '../../world/batch.js'
import {launch} from '../../world/river/launch.js'
import {leve} from '../../leve.js'

const ink=0x19223b,cream=0xffeaca,white=0xf6f2ea,glass={color:0x2f5f86,kind:'glass'},wood=(c=0x9a6238)=>({color:c,kind:'wood'}),lamp=(color=0xffcc7d,glow=1.5)=>({color,kind:'light',glow})
const PELE=[0xe8b48f,0x8a5636,0xc98a5e,0xf0c6a4],VIDA=[0xff7a1c,0xffd21f,0x2f8fe0,0xe0344a]
// Half-breadths at the sheer, a chine, and a keel; `up` lifts the bow.
function casco(b,lines,sheer,body,boot,deck,up=0,stripe=null){
  const L=lines.at(-1)[0],rise=x=>sheer+up*Math.max(0,x/L)**2
  const top=lines.map(([x,w])=>[[x,rise(x),w],[x,rise(x),-w]]),mid=lines.map(([x,w])=>[[x*.985,rise(x)*.62,w*.96],[x*.985,rise(x)*.62,-w*.96]]),low=lines.map(([x,w])=>[[x*.95,.08,w*.80],[x*.95,.08,-w*.80]]),keel=lines.map(([x])=>[x*.90,-.6,0])
  for(let i=1;i<lines.length;i++){
    for(const s of [0,1]){
      const f=s?(a,c,d,e)=>[e,d,c,a]:(a,c,d,e)=>[a,c,d,e]
      b.quad(...f(mid[i-1][s],mid[i][s],top[i][s],top[i-1][s]),stripe??body);b.quad(...f(low[i-1][s],low[i][s],mid[i][s],mid[i-1][s]),body);b.quad(...f(keel[i-1],keel[i],low[i][s],low[i-1][s]),boot)
    }
    if(deck!=null)b.quad(top[i-1][1],top[i][1],top[i][0],top[i-1][0],deck)
  }
  b.quad(top[0][0],top[0][1],low[0][1],low[0][0],body)
  return rise
}
// Somebody, sat down or standing: legs, a coat, a head and its hair.
function gente(b,x,y,z,i=0,sit=true,arms=0){
  const cor=VIDA[i%4],pele=PELE[(i*3+1)%4],h=sit?.0:.52
  if(!sit)for(const s of [-1,1])b.rod([x,y,z+s*.10],[x,y+.55,z+s*.10],.09,0x27304c,6)
  else for(const s of [-1,1])b.rod([x,y+.08,z+s*.12],[x+.42,y+.08,z+s*.13],.09,0x27304c,6)
  b.rod([x,y+h,z],[x+.03,y+h+.52,z],.19,cor,8,.16);b.sphere(x+.04,y+h+.72,z,.135,.155,.135,pele,9,6);b.sphere(x+.01,y+h+.78,z,.145,.125,.145,[0x2a1a14,0x5b3420,0x17131a,0xc79a4a][i%4],9,5)
  for(const s of [-1,1])b.rod([x+.02,y+h+.46,z+s*.18],arms?[x+.10,y+h+1.05,z+s*.34]:[x+.44,y+h+.26,z+s*.15],.055,pele,6)
}
export function lancha(b){
  const y=casco(b,[[-3.9,1.15],[-2,1.32],[.6,1.30],[2.4,.98],[3.7,.42],[4.4,0]],.85,0xf6f2ea,0x1f3b67,0xd8c4a0,.45,0xe0344a)
  b.box(-1.2,.92,0,3.2,.16,1.9,0xb98a5a);b.quad([.55,.95,.98],[.55,.95,-.98],[.05,1.62,-.84],[.05,1.62,.84],glass);b.beam([.05,1.62,-.88],[.05,1.62,.88],.07,.07,ink)
  b.box(-1.0,1.12,.45,.7,.36,.66,cream);b.box(-1.0,1.12,-.45,.7,.36,.66,cream);b.box(-2.5,1.10,0,.7,.34,1.8,cream);b.box(-2.86,1.4,0,.16,.5,1.8,cream)
  gente(b,-1.0,1.30,.45,0);gente(b,-1.0,1.30,-.45,3,true,1);b.box(-4.1,.95,0,.55,.95,.52,ink);b.box(-4.15,1.48,0,.62,.16,.56,0xe0344a);b.rod([-4.2,.6,0],[-4.2,-.5,0],.09,ink,6)
  for(const s of [-1,1])b.rod([1.0,.98,s*1.12],[3.4,1.36,s*.52],.035,0xd9dde0,5)
}
export const jet=cor=>b=>{
  casco(b,[[-1.35,.42],[-.4,.52],[.5,.46],[1.15,.24],[1.6,0]],.42,cor,ink,cor,.28,white)
  b.box(-.35,.66,0,1.35,.30,.40,ink);b.beam([.35,.55,0],[.72,1.06,0],.34,.24,cor);b.rod([.62,1.10,-.38],[.62,1.10,.38],.04,ink,6);gente(b,-.30,.80,0,cor===0xffd21f?2:1)
}
// A speedboat with the banana behind it, on a line.
export function banana(b){
  lancha(b)
  const B=0xffd21f,x0=-17
  for(const s of [-.62,.62])b.rod([x0-3,.18,s],[x0+3.2,.22,s],.30,0xe8a81c,10,.24)
  const pts=[[-3.6,.95],[-2.4,.55],[-.8,.38],[.8,.38],[2.4,.62],[3.7,1.15]]
  for(let i=1;i<pts.length;i++)b.rod([x0+pts[i-1][0],pts[i-1][1],0],[x0+pts[i][0],pts[i][1],0],.46-.10*Math.abs(i-3),B,12,.46-.10*Math.abs(i-2.4))
  b.sphere(x0-3.7,1.0,0,.17,.17,.17,0x5b3a1c,8,5);b.sphere(x0+3.85,1.22,0,.15,.15,.15,0x5b3a1c,8,5)
  for(let i=0;i<4;i++)gente(b,x0-2+i*1.25,.86,0,i+1,true,i%2)
  b.rod([x0+3.6,.95,0],[-4.3,1.0,0],.035,cream,5)
}
export const vela=(cor,cor2)=>b=>{
  casco(b,[[-5,1.3],[-2.5,1.75],[0,1.8],[2.5,1.4],[4.6,.5],[5.8,0]],1.05,white,cor,0xb88b62,.35)
  b.box(-.9,1.55,0,3.0,.85,2,cream);b.box(-.9,1.62,0,2.2,.36,2.06,glass);b.rod([.6,1.1,0],[.6,14.8,0],.10,ink,6);b.rod([.6,2.6,0],[-4.3,2.6,0],.08,ink,5)
  // The mainsail in bands, a little full.
  const N=6;for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N,X=k=>.5-4.7*(1-k),Y=k=>2.75+11.5*k,F=k=>.8*Math.sin(Math.PI*(.15+.7*k))
    b.quad([.5,Y(a),0],[.5,Y(c),0],[(X(c)+.5)/2,Y(c),F(c)],[(X(a)+.5)/2,Y(a),F(a)],i%2?cor:cor2);b.quad([(X(a)+.5)/2,Y(a),F(a)],[(X(c)+.5)/2,Y(c),F(c)],[X(c),Y(c),0],[X(a),Y(a),0],i%2?cor:cor2)}
  b.tri([.7,13.2,0],[2.7,6,.62],[5.6,1.6,0],cor2);b.tri([.7,13.2,0],[.7,1.9,0],[2.7,6,.62],cor2);gente(b,-3.4,1.2,.5,2);b.box(.6,15,0,.16,.36,.16,lamp(0xfff1d8,1.6))
}
// A hundred and thirty metres of boxes, so many high in each row.
const PILHAS=[4,3,5,4,2,3,2]
export function cargueiro(b){
  const r=rng(51),H=9
  casco(b,[[-64,9.5],[-56,11],[40,11],[52,8.6],[61,3.4],[66,0]],H,0x1f4d7a,0xa8352a,0x6d4a42,3.2,0x2a6296)
  const cores=[0xe0572f,0x2f7fb8,0xf0b52a,0x3f9a5c,0xd9d3c4,0x8a4aa0,0xc23b2e,0x2fa8a0]
  for(let i=0;i<7;i++)for(let k=-3;k<=3;k++){for(let n=0;n<PILHAS[i];n++){const x=-32+i*12.6,y=H+1.35+n*2.62,c=cores[Math.floor(r()*cores.length)];b.box(x,y,k*2.62,12,2.52,2.5,c);for(const e of [-3,0,3])b.box(x+e,y,k*2.62,.12,2.56,2.54,ink)}}
  // The house aft, its bridge wings, and the funnel.
  b.box(-51,H+8,0,9,16,17,white);for(let f=0;f<5;f++)for(const s of [-1,1])b.box(-51,H+2.4+f*3,s*8.52,7.4,1.1,.12,f===2?lamp(0xffd79a,1.1):glass);for(let f=0;f<5;f++)b.box(-46.46,H+2.4+f*3,0,.12,1.1,14,f%2?lamp(0xffd79a,1.1):glass)
  b.box(-50,H+17.4,0,7,2.6,23,white);b.box(-46.4,H+17.7,0,.14,1.3,22,glass);b.box(-50,H+18.9,0,7.6,.4,23.6,0xe0572f);b.box(-58,H+9,0,5,18,8,0xe0572f);b.box(-58,H+16,0,5.1,2.4,8.1,white);b.box(-58,H+18.4,0,5,.8,8,ink)
  b.rod([-50,H+19,0],[-50,H+25,0],.22,white,6);b.box(-50,H+25.2,0,.5,.5,.5,lamp(0xff5a3a,1.8));for(const s of [-1,1])b.box(62,H+3.6,s*1.4,.4,.4,.4,lamp(s>0?0x7dff9a:0xff5a3a,1.6));b.rod([58,H+2.4,0],[58,H+9,0],.2,ink,6)
}
// The white one: decks of lit windows, a pool on the top, and a slide.
export function cruzeiro(b){
  const H=8
  casco(b,[[-58,10],[-50,11.5],[34,11.5],[48,8.4],[57,3.2],[62,0]],H,white,0x1f3b67,0xc9a271,3,0x2a86c8)
  const andar=(y,x0,x1,w)=>{b.box((x0+x1)/2,y+1.35,0,x1-x0,2.7,w*2,white);for(let x=x0+1.6;x<x1-1;x+=2.7)for(const s of [-1,1])b.box(x,y+1.4,s*(w+.02),1.8,1.3,.08,(Math.round(x*7)%5)?lamp(0xffd79a,.95):glass);b.box((x0+x1)/2,y+2.75,0,x1-x0+1.2,.22,w*2+1.2,0xe9e2d4)}
  andar(H,-50,38,10.4);andar(H+2.9,-48,33,10);andar(H+5.8,-46,28,9.6);andar(H+8.7,-44,8,8.8)
  // Bridge.
  b.box(24,H+10,0,8,2.6,21,white);b.box(28.05,H+10.3,0,.12,1.3,20,glass);b.box(24,H+11.5,0,8.6,.3,21.6,0x2a86c8)
  // Pool, loungers and the slide on the after deck.
  b.box(-4,H+11.75,0,18,.3,17,0xc9a271);b.box(-3,H+12.0,0,10,.24,6,{color:0x35c4e8,kind:'glass'});for(const s of [-1,1]){b.box(-3,H+12.02,s*3.2,10.8,.3,.5,white);b.box(-3+s*5.2,H+12.02,0,.5,.3,6.8,white)}
  for(let i=0;i<7;i++)for(const s of [-1,1]){b.box(-9+i*2.1,H+12.05,s*6.2,.7,.22,1.7,[0xff7a1c,0xffd21f,0x2f8fe0][i%3]);if(i%2)gente(b,-9+i*2.1,H+12.15,s*6.2,i)}
  let p=null;for(let i=0;i<=26;i++){const k=i/26,w=k*Math.PI*3.4,q=[-15+3.2*Math.cos(w),H+20.5-8.2*k,3.2*Math.sin(w)];if(p)b.rod(p,q,.62,i%2?0xff7a1c:0xffd21f,8);p=q}b.rod([-15,H+11.6,0],[-15,H+21.5,0],.35,white,8);b.box(-15,H+21.3,0,2.4,.3,2.4,0xe0344a)
  b.rod([-30,H+11.6,0],[-33,H+20,0],3.1,0xe0344a,14,2.5);b.rod([-32.2,H+17.6,0],[-32.7,H+19,0],2.72,white,14,2.62);b.rod([14,H+11.6,0],[14,H+19,0],.2,white,6);b.box(14,H+19.2,0,.5,.5,.5,lamp(0xff5a3a,1.8))
  for(let x=-44;x<30;x+=3)b.box(x,H+14+1.2*Math.cos(x*.42),0,.28,.28,.28,lamp([0xfff0c8,0xffcf6e,0xff8fb0,0x8fe0ff][Math.abs(Math.round(x/3))%4],1.7))
  // Boats of its own along the sides.
  for(let x=-34;x<24;x+=9)for(const s of [-1,1]){b.box(x,H+3.9,s*11.3,5.4,1.5,1.7,0xff7a1c);b.box(x,H+4.8,s*11.3,4.8,.5,1.5,white)}
}
// Pirates. Red and white sails, ten little guns, and a parrot.
export function pirata(b){
  const M=wood(0x7a4526),C=wood(0xa8693a),E=wood(0x4b2a1c),OURO=0xf0b52a
  const y=casco(b,[[-13,3.2],[-10,4.1],[-4,4.5],[4,4.3],[9,3.1],[12.4,1.3],[14.2,0]],3.6,M,E,C,1.8,C)
  for(const s of [-1,1]){for(let i=0;i<5;i++){const x=-8+i*3.6;b.box(x,2.5,s*4.42,1.0,1.0,.3,0xc23b2e);b.box(x,2.5,s*4.5,.74,.74,.3,E);b.rod([x,2.5,s*4.3],[x,2.55,s*5.5],.22,ink,8,.18)}b.beam([-13,3.75,s*3.25],[-4,3.78,s*4.55],.30,.34,OURO);b.beam([-4,3.78,s*4.55],[9,4.55,s*3.12],.30,.34,OURO)}
  // The high stern, with windows lit, and its lantern.
  b.box(-10.6,5.0,0,5.0,2.9,7.0,M);b.box(-10.6,6.6,0,5.6,.34,7.6,OURO);b.box(-13.2,5.1,0,.2,1.5,5.6,E);for(const z of [-1.9,0,1.9])b.box(-13.3,5.1,z,.2,1.1,1.2,lamp(0xffc26a,1.3));for(const s of [-1,1])b.box(-10.6,7.1,s*3.6,5.4,.8,.18,C)
  b.rod([-13.4,6.7,0],[-13.8,7.9,0],.10,E,6);b.sphere(-13.9,8.3,0,.42,.55,.42,lamp(0xffb14a,1.7),8,6)
  b.rod([12.4,5.4,0],[19.4,8.6,0],.30,E,8,.14)
  for(const [x,h] of [[-6.4,17],[.8,20],[7.4,16.5]]){
    b.rod([x,3.4,0],[x,h,0],.36,E,9,.20)
    const pano=(y0,y1,w0,w1)=>{const n=7;b.rod([x+.1,y1,-w1-.4],[x+.1,y1,w1+.4],.16,E,6);for(let i=0;i<n;i++){const a=i/n*2-1,c=(i+1)/n*2-1,cor=i%2?white:0xc23b2e,F=k=>1.5*Math.sqrt(Math.max(0,1-(k*.86)**2)),m=(y0+y1)/2;const lw=(w0+w1)/2
      b.quad([x+.25,y1,a*w1],[x+.25,y1,c*w1],[x+.35+F(c),m,c*lw],[x+.35+F(a),m,a*lw],cor);b.quad([x+.35+F(a),m,a*lw],[x+.35+F(c),m,c*lw],[x+.5,y0,c*w0],[x+.5,y0,a*w0],cor)}}
    pano(6.6,h*.62,4.4,3.8);pano(h*.65,h*.90,3.6,2.7)
  }
  // The black flag, with a grin on it.
  b.rod([.8,20,0],[.8,23,0],.08,E,5);b.quad([.8,22.9,0],[-2.9,22.6,.3],[-2.9,20.7,.3],[.8,20.9,0],0x17131a);b.box(-1.0,22.0,.16,.62,.56,.10,white);b.box(-1.0,21.62,.16,.36,.30,.10,white);for(const s of [-1,1])b.box(-1.0+s*.15,22.02,.22,.15,.17,.06,0x17131a);b.beam([-1.6,21.35,.16],[-.4,21.75,.16],.12,.08,white);b.beam([-1.6,21.75,.16],[-.4,21.35,.16],.12,.08,white)
  b.rod([.8,15.0,0],[.8,16.0,0],.95,C,10,1.15)
  // Whoever sails in her.
  gente(b,-10.4,6.8,-.6,0,false,1);b.box(-10.4,8.28,-.6,.62,.10,.86,0x17131a);b.box(-10.4,8.40,-.6,.34,.20,.62,0x17131a);b.sphere(-10.4,8.02,-.20,.11,.15,.10,0x3fc05a,7,5)
  for(const [x,z,i] of [[-3,1.6,1],[3.4,-1.6,2],[5.2,1.2,3]])gente(b,x,3.7,z,i,false,i%2);b.box(4.6,4.15,-1.6,1.1,.8,.8,C);b.box(4.6,4.6,-1.6,1.2,.16,.9,OURO)
}
export const DECKS={
  lancha:[[-1.2,1.0,0,5,2.2]],banana:[[-1.2,1.0,0,5,2.2]],vela:[[-1.4,1.95,0,5.6,2.4]],
  cargueiro:[[-1,9,0,126,20],...PILHAS.map((n,i)=>[-32+i*12.6,9.1+n*2.62,0,12,18.4]),[-51,26,0,9,17],[-50,28.1,0,7.6,23.6]],
  cruzeiro:[[-6,16.6,0,74,21.2],[-18,19.6,0,53,18.8],[-4,20.0,0,18,17],[24,19.8,0,8.6,21.6]],
  pirata:[[1,3.7,0,20,8],[-10.6,6.78,0,5.6,7.6],[.8,16,0,2.2,2.2]],
  tug:[[-4,3.2,0,17,7],[.4,5.3,0,13,7]],small:[[-4,3.2,0,17,7],[.4,5.3,0,13,7]],barge:[[-2,2.6,0,56,14.6]],party:[[-3,8.1,0,25,7.8]],sloop:[[-1,2.0,0,4,2.1]]
}

// Lanes in open water, [x, z] in the island's frame: down the East River,
// round Roosevelt Island, up the Hudson near the piers and in mid-stream,
// and round the Battery.
export const ROTAS={
  leste:[[-5249,1420],[-4884,1422],[-4767,1451],[-4659,1506],[-4563,1580],[-4432,1708],[-4352,1799],[-4055,2184],[-3622,2609],[-3480,2723],[-3376,2785],[-3261,2826],[-3142,2848],[-2595,2850],[-2474,2842],[-2359,2803],[-2093,2658],[-1976,2625],[-1065,2620],[-946,2600],[-835,2550],[-736,2480],[-174,1925],[-81,1847],[-30,1815],[82,1766],[141,1754],[566,1749],[626,1742],[742,1704],[849,1648]],
  canal:[[351,1700],[781,1699],[841,1691],[1078,1628],[1252,1569],[1496,1542],[1985,1579],[2167,1606],[2407,1657],[2650,1691],[3260,1748],[3627,1766],[3870,1801],[4110,1852],[4293,1876],[4599,1890]],
  fundos:[[4599,1912],[4494,1975],[4250,2163],[4197,2194],[4020,2248],[3898,2253],[3597,2192],[3474,2176],[1938,2090],[1632,2058],[1208,1985],[716,1966],[656,1953],[543,1904],[441,1835],[351,1751]],
  hudson:[[-4249,-1075],[-4104,-1186],[-4013,-1267],[-3494,-1778],[-3393,-1847],[-3339,-1873],[-3222,-1906],[-2310,-1910],[-1642,-1926],[-1401,-1960],[-1106,-2031],[-933,-2088],[-639,-2164],[-578,-2170],[-457,-2165],[-155,-2133],[-96,-2146],[179,-2276],[298,-2299],[601,-2301],[1026,-2330],[2181,-2330],[2605,-2300],[3456,-2299],[3820,-2272],[4367,-2270],[4549,-2260]],
  meio:[[-5149,-1300],[-4785,-1300],[-4666,-1320],[-4610,-1342],[-4505,-1402],[-4457,-1439],[-4282,-1606],[-4186,-1680],[-4079,-1737],[-4022,-1756],[-3902,-1770],[-3236,-1773],[-2879,-1843],[-2637,-1852],[-2520,-1879],[-2412,-1934],[-2363,-1969],[-2271,-2049],[-2099,-2219],[-2005,-2295],[-1899,-2353],[-1783,-2386],[-269,-2391],[146,-2477],[933,-2490],[993,-2502],[1340,-2609],[1399,-2618],[4549,-2620]],
  baia:[[-6100,849],[-6095,43],[-6060,-75],[-5996,-180],[-5900,-259],[-5613,-373],[-5455,-471],[-5046,-850],[-4946,-923],[-4892,-953],[-4775,-993],[-4651,-1000]]
}

const WATER=-22.2,PASSO=12
// There and back, each way kept to the right of the lane by `off`, or a lane
// that closes on itself; as a table of places a dozen metres apart.
export function circuito(pts,off=0,fechado=false){
  const lado=l=>l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]-(b[1]-a[1])/n*off,p[1]+(b[0]-a[0])/n*off]})
  let l=fechado?[...lado(pts)]:[...lado(pts),...lado([...pts].reverse())];l.push(l[0])
  const s=[0];for(let i=1;i<l.length;i++)s.push(s[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]))
  const total=s.at(-1),n=Math.max(8,Math.round(total/PASSO));let q=[],k=1
  for(let i=0;i<n;i++){const d=total*i/n;while(s[k]<d)k++;const u=(d-s[k-1])/(s[k]-s[k-1]||1);q.push([l[k-1][0]+(l[k][0]-l[k-1][0])*u,l[k-1][1]+(l[k][1]-l[k-1][1])*u])}
  // The corners taken wide.
  for(let v=0;v<5;v++)q=q.map((p,i)=>{const a=q[(i+n-1)%n],b=q[(i+1)%n];return [(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]})
  return {q,n,total}
}
export function onde(c,d,out={}){
  const f=((d/c.total*c.n)%c.n+c.n)%c.n,i=Math.floor(f),u=f-i,at=k=>c.q[(i+k+c.n)%c.n],a=at(0),b=at(1),e=at(-1),g=at(2)
  out.x=a[0]+(b[0]-a[0])*u;out.z=a[1]+(b[1]-a[1])*u
  const hx=(b[0]-e[0])*(1-u)+(g[0]-a[0])*u,hz=(b[1]-e[1])*(1-u)+(g[1]-a[1])*u;out.yaw=Math.atan2(-hz,hx);return out
}
const taxi=b=>{launch(b,true)}
// How each is drawn; how far off it is still seen; how it rides the water.
const TIPOS={
  lancha:{faz:lancha,longe:1300,plana:.07,onda:6},banana:{faz:banana,longe:1200,plana:.05,onda:5},
  jetA:{faz:jet(0xe0344a),longe:800,plana:.10,onda:4},jetB:{faz:jet(0xffd21f),longe:800,plana:.10,onda:4},jetC:{faz:jet(0x2fb8a0),longe:800,plana:.10,onda:4},
  velaA:{faz:vela(0xe0572f,0xfff3dc),longe:1700,onda:1.5},velaB:{faz:vela(0x2f7fb8,0xffd86a),longe:1700,onda:1.5},velaC:{faz:vela(0x3f9a5c,0xf6f2ea),longe:1700,onda:1.5},
  taxi:{faz:taxi,longe:1500,onda:6,y:.0},pirata:{faz:pirata,longe:2400,onda:3,luz:1},cargueiro:{faz:cargueiro,longe:3000,onda:5,luz:1},cruzeiro:{faz:cruzeiro,longe:3000,onda:5,luz:1}
}
const LINHAS={volta:c=>circuito([...ROTAS.canal,...ROTAS.fundos.slice(1,-1)],c,true),leste:c=>circuito(ROTAS.leste,c),hudson:c=>circuito(ROTAS.hudson,c),meio:c=>circuito(ROTAS.meio,c),baia:c=>circuito(ROTAS.baia,c)}
// What goes round each lane, `cada` metres from the next of its sort, so
// that wherever one comes to the water there is something on it:
// [lane, kinds in turn, to the right of the lane, metres a second, cada,
// how many side by side, set off by]
export const CORTEJO=[
  ['volta',['pirata'],0,4.2,3600,1,700],['hudson',['pirata'],52,4,4600,1,900],['leste',['pirata'],30,4,5200,1,0],
  ['volta',['lancha'],24,15,560,1,0],['hudson',['lancha'],30,16,520,1,60],['leste',['lancha'],30,16,640,1,0],['baia',['lancha'],30,14,700,1,0],
  ['volta',['jetA','jetB','jetC'],-20,17,430,3,200],['hudson',['jetB','jetC','jetA'],64,18,480,3,260],['leste',['jetC','jetA','jetB'],46,18,620,3,100],
  ['volta',['banana'],10,10,1500,1,350],['hudson',['banana'],14,10,1300,1,420],['leste',['banana'],14,10,1700,1,500],
  ['volta',['velaA','velaB','velaC'],36,3.2,470,1,120],['hudson',['velaB','velaC','velaA'],92,3.4,400,1,0],['leste',['velaC','velaA','velaB'],58,3,560,1,200],['baia',['velaA','velaC'],54,3,500,1,0],
  ['volta',['taxi'],0,8,1700,1,1200],['hudson',['taxi'],0,9,1500,1,0],['leste',['taxi'],0,9,1900,1,300],
  ['meio',['cargueiro','cruzeiro'],46,5,2600,1,500]
]
// `wake(x,z,yaw,much,far2)`: what the water is told of each.
export function frota(ctx,material){
  const linhas={},malhas={},barcos=[]
  for(const [rota,kinds,off,v,cada,lado,de] of CORTEJO){
    const c=linhas[rota+off]??=LINHAS[rota](off),n=Math.max(1,Math.round(c.total/(cada*(ctx.low?1.5:1))))
    for(let k=0;k<n;k++)for(let g=0;g<lado;g++){
      const r=Math.abs(Math.sin((barcos.length+3)*12.9898)*43758.5453)%1,kind=kinds[(k+g)%kinds.length]
      barcos.push({kind,c,v,p:de+(k+.35*(r-.5))*c.total/n+g*(13+6*r),i:barcos.length,at:{x:0,z:0,yaw:0},de:(g-(lado-1)/2)*7,t:TIPOS[kind]})
    }
  }
  // Which squares of the map have any of it near.
  const Q=200,agua=new Set()
  for(const c of Object.values(linhas))for(let i=0;i<c.n;i+=8)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)agua.add(Math.floor(c.q[i][0]/Q)+a+','+(Math.floor(c.q[i][1]/Q)+b))
  for(const kind in TIPOS){
    const n=barcos.filter(b=>b.kind===kind).length;if(!n)continue
    const b=new Batch();TIPOS[kind].faz(b)
    const m=malhas[kind]=new InstancedMesh(b.geometry(),material,n);m.name='Barcos · '+kind;m.userData.dynamic=true;m.frustumCulled=false;m.count=0;ctx.scene.add(m)
  }
  const o=new Object3D(),prev={}
  function onde_(b,t){onde(b.c,b.p+b.v*t,b.at);if(b.de){b.at.x+=Math.sin(b.at.yaw)*b.de;b.at.z+=Math.cos(b.at.yaw)*b.de}}
  function sail(t,camera,wake){
    for(const k in malhas)malhas[k].count=0
    if(camera&&!agua.has(Math.floor(camera.position.x/Q)+','+Math.floor(camera.position.z/Q))&&camera.position.y<20){for(const k in malhas)malhas[k].visible=false;return}
    for(const b of barcos){
      onde_(b,t);const {x,z,yaw}=b.at,d=camera?(camera.position.x-x)**2+(camera.position.z-z)**2:0
      if(d>(leve?Math.min(620,b.t.longe):b.t.longe)**2)continue
      wake(x,z,yaw,(b.t.onda??3)+(b.t.luz?100:0),d)
      const w=t+b.i*1.7;onde(b.c,b.p+b.v*t+9,prev);let turn=prev.yaw-yaw;turn=Math.atan2(Math.sin(turn),Math.cos(turn))
      const fast=b.t.plana??0
      o.position.set(x,WATER+(fast?.10+.13*Math.abs(Math.sin(w*3.1))*fast*8:.07*Math.sin(1.3*w)),z)
      o.rotation.set((fast?-turn*2.2:0)+(fast?.03:.022)*Math.sin(w*.9),yaw,fast+(fast?.035*Math.sin(w*3.1+.8):.008*Math.sin(w*1.1)),'YXZ');o.updateMatrix()
      const m=malhas[b.kind];m.setMatrixAt(m.count++,o.matrix)
    }
    for(const k in malhas){const m=malhas[k];m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}
  }
  // The decks underfoot, of those near `p`.
  const pisos=barcos.map(b=>(DECKS[b.kind]??[]).map(([x,y,z,w,d],i)=>({id:760000+b.i*16+i,tag:'vessel',vx:0,vz:0,roof:true,grip:true,player:true,camera:false,u:x,v:z,x:0,y:WATER+y/2-.6,z:0,w,h:y+1.2,d,yaw:0,r:0,slope:0})))
  const seg={},comPiso=barcos.filter(b=>pisos[b.i].length)
  ctx.barcos=(t,p)=>{
    const out=[];if(p&&(p.y>70||!agua.has(Math.floor(p.x/Q)+','+Math.floor(p.z/Q))))return out
    for(const b of comPiso){
      const l=pisos[b.i]
      onde_(b,t);if(p&&(Math.abs(b.at.x-p.x)>110||Math.abs(b.at.z-p.z)>110))continue
      const c=Math.cos(b.at.yaw),n=Math.sin(b.at.yaw);const vx=c*b.v,vz=-n*b.v
      for(const s of l){s.x=b.at.x+c*s.u+n*s.v;s.z=b.at.z-n*s.u+c*s.v;s.yaw=b.at.yaw;s.vx=vx;s.vz=vz;out.push(s)}
    }
    return out
  }
  return {sail,barcos,malhas}
}
