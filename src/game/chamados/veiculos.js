// What the calls on wheels bring: a small car, a city bus, a delivery bike
// with a flat tyre, pizzas, bags of money, a bank's front, and the line of web
// that stops what has no brakes. Noses to +z; made the first time each is
// asked for, and kept.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
const tinta=(color,glow=0)=>({color,kind:'paint',glow}),ferro=(color,glow=0)=>({color,kind:'iron',glow}),pano=(color,glow=.08)=>({color,kind:'cloth',glow}),luz=color=>({color,kind:'light',glow:1}),vidro={color:0x2b3f4c,kind:'glass',glow:.05}
const PNEU={color:0x17171a,kind:'cloth'}
export function veiculos({malha,texto}){
  const feitas=new Map(),pronta=(k,faz)=>{if(!feitas.has(k))feitas.set(k,faz());const o=feitas.get(k).clone(true);o.userData={...feitas.get(k).userData,dynamic:true};return o}
  // Letters on a board: as wide as `w`, in the game's own light.
  const letra=(t,w,h,cor='#fff',fundo=null)=>{const px=Math.round(512*h/w*.82),m=new T.Mesh(new T.PlaneGeometry(w,h),texto([t],w,h,{cor,fundo,fonte:`italic 900 ${px}px "Barlow Condensed",system-ui,sans-serif`}));m.userData.dynamic=true;m.name='Letreiro do chamado';return m}
  const roda=(b,x,y,z,r,l=.22)=>{const s=Math.sign(x)||1;b.rod([x-s*l/2,y,z],[x+s*l/2,y,z],r,PNEU,18).rod([x+s*l/2,y,z],[x+s*(l/2+.03),y,z],r*.56,ferro(0xb9bec4),12)}

  // A hatchback with its roof open. `userData`: where whoever drives stands, how high the hooks are.
  const carro=()=>pronta('carro',()=>{
    const b=new Batch(),C=tinta(0xf2b51c),E=tinta(0xd99a10),P=ferro(0x1b1c20),W=.86
    b.box(0,.60,0,2*W,.50,3.92,C).box(0,.36,0,2*W-.10,.16,3.7,P).box(0,.88,1.28,2*W-.10,.10,1.30,E).box(0,.88,-1.62,2*W-.08,.10,.66,E)
    b.quad([-.78,.92,.78],[.78,.92,.78],[.64,1.42,.14],[-.64,1.42,.14],vidro).quad([.78,.92,-1.72],[-.78,.92,-1.72],[-.64,1.42,-1.30],[.64,1.42,-1.30],vidro)
    for(const s of [-1,1]){const q=(z0,z1,y0,y1,m)=>b.quad([s*.80,y0,s>0?z0:z1],[s*.80,y0,s>0?z1:z0],[s*.66,y1,s>0?z1-.0:z0],[s*.66,y1,s>0?z0:z1],m);q(.66,-.42,.92,1.40,vidro);q(-.50,-1.56,.92,1.40,vidro);b.beam([s*.79,.90,-.46],[s*.65,1.42,-.46],.07,.05,C).beam([s*.79,.90,.76],[s*.65,1.42,.16],.06,.05,C).beam([s*.79,.90,-1.68],[s*.65,1.42,-1.28],.08,.05,C)
      b.box(s*.93,1.00,.62,.16,.12,.08,E).box(s*(W+.01),.74,-.12,.02,.04,.18,P).box(s*.62,.66,1.98,.34,.18,.06,luz(0xfff1c8)).box(s*.68,.70,-1.98,.26,.20,.06,luz(0xff3020));for(const z of [1.18,-1.22])roda(b,s*(W-.06),.32,z,.32)}
    // The roof, but for the hole in its middle.
    b.box(0,1.45,.03,1.34,.05,.26,C).box(0,1.45,-1.12,1.34,.05,.40,C);for(const s of [-1,1])b.box(s*.56,1.45,-.40,.22,.05,1.10,C).box(s*.44,1.49,-.40,.03,.04,1.10,P)
    b.box(0,.50,1.99,1.5,.18,.08,P).box(0,.50,-1.99,1.5,.18,.08,P).box(0,.54,2.03,.44,.12,.02,tinta(0xf4f4f4)).box(0,.58,-2.03,.44,.12,.02,tinta(0xf4f4f4))
    const o=new T.Group();o.name='Carro sem freio';o.add(malha(b,'Carro sem freio'));const t=letra('FREIO: EM BREVE',1.1,.16,'#ffffff','#c9241c');t.position.set(0,.80,-1.985);t.rotation.y=Math.PI;o.add(t);o.userData={dono:[0,.42,-.42],gancho:[.6,.72,-1.98],L:3.9,H:1.5,W:1.75};return o
  })
  const onibus=()=>pronta('onibus',()=>{
    const b=new Batch(),C=tinta(0x2f8f55),B=tinta(0xf4f1e8),A=tinta(0xf2c21f),P=ferro(0x1b1c20),W=1.24,L=10.2,z1=L/2,z0=-L/2
    b.box(0,.92,0,2*W,.86,L,C).box(0,1.44,0,2*W+.02,.18,L+.01,A).box(0,2.62,0,2*W,.44,L,B).box(0,2.90,0,2*W-.20,.14,L-.5,B).box(0,.50,0,2*W-.16,.20,L-.3,P)
    for(const s of [-1,1]){b.quad(s>0?[s*W,1.53,z1-.1]:[s*W,1.53,z0+.1],s>0?[s*W,1.53,z0+.1]:[s*W,1.53,z1-.1],s>0?[s*(W-.03),2.42,z0+.1]:[s*(W-.03),2.42,z1-.1],s>0?[s*(W-.03),2.42,z1-.1]:[s*(W-.03),2.42,z0+.1],vidro);for(let z=z0+.08;z<=z1;z+=1.43)b.box(s*(W-.01),1.98,Math.min(z,z1-.06),.05,.92,.12,B)
      for(const z of [z1-2.2,z0+2.6])roda(b,s*(W-.10),.48,z,.48,.28);b.box(s*.84,.84,z1+.02,.36,.24,.06,luz(0xfff1c8)).box(s*.98,1.02,z0-.02,.26,.44,.06,luz(0xff3020)).box(s*(W+.18),2.10,z1-.12,.10,.46,.20,P)}
    b.quad([-W+.06,1.40,z1+.01],[W-.06,1.40,z1+.01],[W-.10,2.42,z1-.05],[-W+.10,2.42,z1-.05],vidro).quad([W-.20,1.56,z0-.01],[-W+.20,1.56,z0-.01],[-W+.24,2.36,z0+.02],[W-.24,2.36,z0+.02],vidro)
    for(const z of [z1-.95,.2])b.box(-W-.012,1.42,z,.03,1.90,1.04,ferro(0x2b2d33)).box(-W-.03,1.42,z,.02,1.84,.05,B)
    b.box(0,.56,z1+.03,2*W-.1,.26,.10,P).box(0,.56,z0-.03,2*W-.1,.26,.10,P).box(0,2.985,-1.2,.95,.03,.95,P)
    const o=new T.Group();o.name='Ônibus sem freio';o.add(malha(b,'Ônibus sem freio'));const t=letra('SEM FREIO',2.0,.32,'#ffb52c','#14181a');t.position.set(0,2.64,z1+.012);o.add(t);const u=letra('COMO ESTOU DIRIGINDO? NEM ME FALE',2.1,.20,'#1d1d20','#f2c21f');u.position.set(0,1.30,z0-.012);u.rotation.y=Math.PI;o.add(u);o.userData={dono:[0,1.98,-1.2],gancho:[.9,.92,z0],L,H:3,W:2.5};return o
  })
  // The bike of whoever brings the pizzas, down on its stand; one tyre is flat.
  const moto=()=>pronta('moto',()=>{
    const b=new Batch(),R=tinta(0xd8322a),P=ferro(0x1b1c20),C=ferro(0xb9bec4)
    for(const [z,y,r] of [[.66,.30,.30],[-.60,.25,.27]]){b.rod([-.055,y,z],[.055,y,z],r,PNEU,18).rod([-.065,y,z],[.065,y,z],r*.55,C,12)}
    b.beam([0,.34,.66],[0,.96,.42],.09,.08,P).rod([-.32,1.02,.40],[.32,1.02,.40],.022,P,8);for(const s of [-1,1])b.rod([s*.24,1.02,.40],[s*.36,1.02,.38],.034,PNEU,8).rod([s*.22,1.02,.42],[s*.30,1.22,.44],.010,C,5).box(s*.31,1.26,.44,.11,.08,.02,P)
    b.box(0,.86,.50,.26,.24,.16,R).box(0,.86,.60,.15,.15,.05,luz(0xfff1c8)).box(0,.52,.12,.22,.20,.60,R).box(0,.60,-.38,.26,.30,.62,R).box(0,.79,-.24,.27,.09,.66,P).box(0,.34,.02,.26,.22,.36,P).rod([.15,.24,-.05],[.17,.27,-.86],.045,C,8).box(0,.60,-.72,.20,.09,.05,luz(0xff3020))
    // The box: red, a white lid.
    b.box(0,1.12,-.52,.54,.50,.50,R).box(0,1.39,-.52,.57,.06,.53,tinta(0xf4f1e8)).box(0,.86,-.52,.40,.04,.40,P);b.rod([-.06,.20,.05],[-.24,.0,.10],.018,C,6)
    const o=new T.Group();o.name='Moto da pizza';o.add(malha(b,'Moto da pizza'));for(const s of [-1,1]){const t=letra('PIZZA',.46,.24,'#ffffff');t.position.set(s*.275,1.13,-.52);t.rotation.y=s*Math.PI/2;o.add(t)}return o
  })
  // Three boxes, one on another: `userData.caixas`, to be given out one by one.
  const pizzas=()=>{
    const uma=()=>pronta('pizza',()=>{const b=new Batch(),B={color:0xf4ecd8,kind:'paper',glow:.10},R={color:0xd8322a,kind:'paper',glow:.10};b.box(0,.030,0,.52,.060,.52,B);for(const s of [-1,1])b.box(0,.030,s*.262,.42,.032,.004,R).box(s*.262,.030,0,.004,.032,.42,R);const o=new T.Group();o.name='Pizza';o.add(malha(b,'Pizza'));const t=letra('PIZZA',.38,.17,'#d8322a');t.position.set(0,.062,0);t.rotation.x=-Math.PI/2;o.add(t);return o})
    const o=new T.Group();o.name='Pizzas';o.userData={dynamic:true,mao:-.16,caixas:[0,1,2].map(i=>{const c=uma();c.position.y=.068*i;c.rotation.y=.10*(i-1);o.add(c);return c})};return o
  }
  const saco=()=>pronta('saco',()=>{
    const b=new Batch(),c=pano(0xd9c08a,.10),d=pano(0x8a6a34);b.sphere(0,.24,0,.25,.25,.22,c,16,12).rod([0,.44,0],[0,.56,0],.085,c,10,.13).rod([0,.445,0],[0,.475,0],.098,d,10);const o=new T.Group();o.name='Saco de dinheiro';o.add(malha(b,'Saco de dinheiro'));for(const s of [0,Math.PI]){const t=letra('$',.26,.28,'#2f6b34');t.position.set(.225*Math.sin(s),.25,.225*Math.cos(s));t.rotation.y=s;o.add(t)}o.userData={mao:-.5};return o
  })
  // A bank: a small front of its own, columns and all, its back to a wall and
  // whatever shop there is behind it. Floor at 0, the wall at z = 0.
  const fachada=()=>pronta('fachada',()=>{
    const b=new Batch(),P={color:0xe9e0cc,kind:'stone',glow:.06},Q={color:0xd6cbb2,kind:'stone',glow:.06},A=tinta(0x1f4f9a),O=tinta(0xe0b23c,.15),I=ferro(0x2b2d33),D=2.12
    b.box(0,2.0,.86,6.2,4.0,1.72,P).box(0,.09,1.72,6.5,.18,.86,Q).box(0,.27,1.62,6.3,.18,.62,Q).box(0,3.72,D/2,6.5,.52,D,A).box(0,3.44,D/2+.02,6.6,.09,D+.06,O).box(0,4.01,D/2+.02,6.6,.09,D+.06,O)
    for(const x of [-2.86,-1.32,1.32,2.86])b.rod([x,.36,1.86],[x,3.28,1.86],.19,P,14,.16).box(x,.42,1.86,.50,.14,.46,Q).box(x,3.33,1.86,.48,.14,.46,Q)
    // The gable, and the roof behind it.
    const y0=4.05,y1=5.15;b.quad([-3.26,y0,D],[3.26,y0,D],[.01,y1,D],[-.01,y1,D],P);for(const s of [-1,1]){b.beam([s*3.30,y0+.03,D+.02],[0,y1+.05,D+.02],.12,.14,Q);b.quad(s>0?[0,y1,D]:[-3.3,y0,D],s>0?[3.3,y0,D]:[0,y1,D],s>0?[3.3,y0,0]:[0,y1,0],s>0?[0,y1,0]:[-3.3,y0,0],A)}
    b.rod([0,4.50,D],[0,4.50,D+.08],.36,O,22)
    // The door they left open, and two windows with their bars.
    b.box(0,1.60,1.73,1.86,2.50,.06,O).box(0,1.56,1.76,1.62,2.36,.05,ferro(0x101216)).box(-1.12,1.55,2.06,.07,2.34,.66,vidro);for(const x of [-2.08,2.08]){b.box(x,1.92,1.73,1.02,1.50,.06,O).box(x,1.92,1.76,.88,1.36,.04,vidro);for(let k=-1;k<=1;k++)b.box(x+.24*k,1.92,1.80,.04,1.36,.03,I)}
    const o=new T.Group();o.name='Banco';o.add(malha(b,'Banco'));const t=letra('BANCO',3.4,.46,'#ffffff');t.position.set(0,3.72,D+.012);o.add(t);const c=letra('$',.46,.52,'#1f4f9a');c.position.set(0,4.50,D+.09);o.add(c);return o
  })
  const alarme=()=>pronta('alarme',()=>{const b=new Batch();b.rod([0,0,0],[0,.10,0],.14,ferro(0x2b2d33),12).sphere(0,.17,0,.13,.15,.13,luz(0xff2a1c),12,8);const o=new T.Group();o.name='Alarme';o.add(malha(b,'Alarme',false));return o})
  // A line of web between two points.
  const cima=new T.Vector3(0,1,0),d=new T.Vector3()
  const teia=()=>{const m=pronta('teia',()=>{const b=new Batch();b.rod([0,0,0],[0,1,0],.030,pano(0xf4f6fa,.35),6);return malha(b,'Teia do freio',false)});m.frustumCulled=false;return m}
  const estica=(m,a,b)=>{d.copy(b).sub(a);const l=d.length();m.position.copy(a);m.scale.set(1,Math.max(.01,l),1);if(l>1e-3)m.quaternion.setFromUnitVectors(cima,d.divideScalar(l))}
  return {carro,onibus,moto,pizzas,saco,fachada,alarme,teia,estica}
}
