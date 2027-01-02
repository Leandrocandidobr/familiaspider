// Lorde Escória: what a furnace leaves behind, come to life. Crusts of slag
// over something that still glows, a fire door for a belly, a crown of cooled
// drips, and a great iron cleaver. Three metres and a half; thirty-four later.
import * as T from 'three'
import {placa,tubo,chifre,bola,recorte,dois,junta,pinta} from './forma.js'

const Q=Math.PI/2,CROSTA=0x54426e,CROSTA2=0x372b4c,CROSTA3=0x7d66a6,BRASA=0xff7a1f,BRASA2=0xffc542,FERRO=0x8a93a8,FERRO2=0x4b5268
// A lump of slag: many-sided, and never the same twice.
let semente=7
const acaso=()=>(semente=semente*16807%2147483647)/2147483647
const pedra=(rx,ry,rz,cor,x,y,z,o={})=>{
  const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,sabe=new Map()
  for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!sabe.has(c))sabe.set(c,.86+.26*acaso());const k=sabe.get(c);p.setXYZ(i,p.getX(i)*k*rx,p.getY(i)*k*ry,p.getZ(i)*k*rz)}
  g.deleteAttribute('uv');if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);g.translate(x,y,z);g.computeVertexNormals();return pinta(g,cor,o.brilho)
}
// A crack with the fire showing in it.
const racha=(pts,x,y,z,o={})=>pts.slice(1).map((b,i)=>{const a=pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return placa(.055*(1.6-i/pts.length),l+.03,.05,i%2?BRASA:BRASA2,x+(a[0]+b[0])/2,y+(a[1]+b[1])/2,z,{rz:-Math.atan2(dx,dy),brilho:1.7,c:.01,...o})})
const JUNTAS={quadril:[null,0,1.42,0],tronco:['quadril',0,.18,0],cabeca:['tronco',0,1.26,.22],boca:['cabeca',0,.06,.10],bracoE:['tronco',.80,.98,0],anteE:['bracoE',.06,-.62,0],bracoD:['tronco',-.80,.98,0],anteD:['bracoD',-.06,-.62,0],arma:['anteD',0,-.66,.10],pernaE:['quadril',.34,-.10,0],canelaE:['pernaE',.02,-.62,0],pernaD:['quadril',-.34,-.10,0],canelaD:['pernaD',-.02,-.62,0]}
const braco=s=>junta([pedra(.44,.38,.42,CROSTA3,s*.10,.06,0),pedra(.30,.24,.34,CROSTA,s*.22,.26,-.04),chifre(.12,.62,CROSTA2,s*.34,.50,-.05,{rz:-s*.55,n:5}),chifre(.09,.42,CROSTA3,s*.10,.52,-.16,{rz:-s*.15,rx:-.3,n:5}),tubo(.15,.19,.50,BRASA,0,-.34,0,{n:9,brilho:1.2}),pedra(.21,.20,.21,CROSTA2,0,-.30,.02),bola(.16,.16,.16,BRASA2,0,-.60,0,{brilho:1.5,n:9})])
const ante=(s,maca)=>junta([pedra(.29,.38,.30,CROSTA,0,-.26,0),pedra(.20,.22,.20,CROSTA3,s*.10,-.18,.08),tubo(.30,.27,.13,FERRO,0,-.46,0,{n:8}),...racha([[-.06,.16],[.02,.03],[-.05,-.10]],0,-.20,.29),...[0,1,2,3].map(i=>pedra(.10,.15,.12,CROSTA2,(i-1.5)*.13,-.80,.12)),pedra(.24,.18,.22,CROSTA2,0,-.66,0),...(maca?[chifre(.10,.34,FERRO,s*.30,-.30,0,{rz:-s*Q,n:5}),chifre(.08,.28,FERRO,s*.28,-.10,0,{rz:-s*1.3,n:5})]:[])])
const perna=s=>junta([pedra(.27,.40,.29,CROSTA,0,-.28,0),pedra(.18,.24,.16,CROSTA3,s*.08,-.20,.16),bola(.17,.17,.17,BRASA2,0,-.61,0,{brilho:1.4,n:9})])
const canela=s=>junta([pedra(.27,.38,.29,CROSTA2,0,-.30,0),placa(.34,.44,.16,FERRO2,0,-.16,.23,{tx:.8,c:.05}),chifre(.10,.30,FERRO,0,.02,.32,{rx:.9,n:5}),pedra(.33,.20,.46,CROSTA,0,-.58,.12),...[-1,0,1].map(i=>chifre(.08,.24,CROSTA3,i*.15,-.62,.56,{rx:Q,n:5})),...racha([[.02,.10],[-.07,-.04],[.02,-.16]],s*.12,-.34,.28)])
const FORMAS={
  quadril:()=>junta([pedra(.60,.28,.44,CROSTA2,0,0,0),placa(1.02,.20,.74,FERRO,0,.12,0,{c:.06}),bola(.15,.15,.08,BRASA2,0,.12,.39,{brilho:1.5,n:9}),...[-2,-1,0,1,2].map(i=>placa(.17,.60-.05*Math.abs(i),.07,i%2?CROSTA3:CROSTA,i*.19,-.26,.36-.03*Math.abs(i),{tx:1.1,c:.03,rx:-.06})),...dois(s=>pedra(.24,.34,.34,CROSTA,s*.52,-.14,0))]),
  tronco:()=>junta([pedra(.74,.52,.54,CROSTA,0,.74,0),pedra(.58,.42,.44,CROSTA2,0,.28,0),...dois(s=>[pedra(.38,.30,.24,CROSTA3,s*.36,.86,.34),pedra(.20,.34,.24,CROSTA2,s*.52,.40,.10)]),
    // The furnace, with its door.
    tubo(.37,.37,.16,FERRO2,0,.34,.42,{rx:Q,n:10}),tubo(.30,.30,.19,BRASA,0,.34,.43,{rx:Q,n:10,brilho:1.9}),tubo(.15,.15,.21,BRASA2,0,.31,.44,{rx:Q,n:8,brilho:2.2}),...[-2,-1,0,1,2].map(i=>placa(.05,.60-.07*Math.abs(i),.06,FERRO,i*.115,.34,.56,{c:.012})),
    ...racha([[0,0],[.10,.14],[.05,.26],[.16,.40]],.10,.74,.53,{rx:-.15}),...racha([[0,0],[-.12,.12],[-.08,.25]],-.16,.72,.54),
    ...[0,1,2,3].map(i=>chifre(.15-.02*i,.56-.07*i,i%2?CROSTA3:BRASA,0,1.12-i*.30,-.50+.02*i,{rx:-1.0,n:5,brilho:i%2?0:.9})),...dois(s=>[tubo(.12,.10,.70,FERRO2,s*.30,1.10,-.46,{rx:-.35,n:8}),tubo(.13,.13,.09,BRASA,s*.30,1.43,-.58,{rx:-.35,n:8,brilho:1.9})])]),
  cabeca:()=>junta([pedra(.34,.32,.34,CROSTA,0,.26,0),placa(.62,.15,.24,CROSTA2,0,.38,.24,{rx:.18,c:.05}),...dois(s=>[placa(.20,.075,.08,BRASA2,s*.145,.285,.335,{rz:s*.34,brilho:2.2,c:.02}),pedra(.13,.15,.12,CROSTA3,s*.22,.13,.20),
      // The crown: drips gone hard.
      recorte([[-.07,0],[.07,0],[.20,.36],[.10,.78],[.05,.42]].map(([x,y])=>[s*x,y]),.10,CROSTA3,s*.24,.44,.02,{rz:-s*.42}),recorte([[-.06,0],[.06,0],[.10,.28],[.02,.52]].map(([x,y])=>[s*x,y]),.09,FERRO,s*.12,.50,.10,{rz:-s*.16})]),chifre(.09,.62,BRASA,0,.72,.06,{rx:-.12,n:5,brilho:1.1}),placa(.34,.07,.10,BRASA,0,.135,.27,{brilho:1.8,c:.02}),...[-1.5,-.5,.5,1.5].map(i=>chifre(.035,.10,0xe9dfd0,i*.08,.12,.31,{rx:Math.PI,n:4}))]),
  boca:()=>junta([pedra(.25,.13,.23,CROSTA2,0,-.02,.12),...[-1,0,1].map(i=>chifre(.035,.11,0xe9dfd0,i*.10,.08,.27,{n:4})),chifre(.07,.30,CROSTA3,0,-.20,.22,{rx:Math.PI-.3,n:5})]),
  bracoE:()=>braco(1),bracoD:()=>braco(-1),anteE:()=>ante(1,true),anteD:()=>ante(-1,false),
  // An iron cleaver, still hot along the edge.
  arma:()=>junta([tubo(.065,.065,1.15,FERRO2,0,0,.18,{rx:Q,n:8}),bola(.11,.11,.11,BRASA,0,0,-.44,{brilho:1.2,n:8}),placa(.13,.44,.13,FERRO,0,.05,.80,{c:.03}),recorte([[0,-.20],[1.45,-.34],[1.78,-.10],[1.62,.10],[1.30,.16],[1.20,.44],[1.0,.18],[0,.20]],.07,FERRO,0,.04,.86,{ry:-Q}),recorte([[.05,-.30],[1.45,-.43],[1.84,-.14],[1.72,-.06],[1.44,-.30],[.05,-.19]],.085,BRASA,0,.04,.86,{ry:-Q,brilho:1.7}),...[.25,.62,.98].map(x=>tubo(.055,.055,.12,CROSTA2,0,.07,.86+x,{rz:Q,n:7}))]),
  pernaE:()=>perna(1),pernaD:()=>perna(-1),canelaE:()=>canela(1),canelaD:()=>canela(-1)
}
export const ALTURA=3.4
export function escoria(material){
  const root=new T.Group();root.name='Lorde Escória';root.visible=false;const j={}
  for(const [id,[pai,x,y,z]] of Object.entries(JUNTAS)){
    const g=new T.Group();g.position.set(x,y,z);(pai?j[pai]:root).add(g);j[id]=g
    const m=new T.Mesh(FORMAS[id](),material);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.userData.dynamic=true;g.add(m)
  }
  return {root,j,quadrilY:JUNTAS.quadril[2]}
}
