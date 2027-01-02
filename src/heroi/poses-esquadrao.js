// How each of the Esquadrão Dino stands when it says its name: each has a
// little of its own dinosaur. And how the suit is called for.
// `fora`, `cima`, `frente`, as everywhere else (pose.js).
import {desenha} from './pose.js'
import {nova} from './ossos.js'
const base={fl:[0,0,0],fr:[0,0,0],d:'punho'},PI=Math.PI
const P=Object.fromEntries(Object.entries({
  junta:{corpo:[16,0,0],coluna:[22,0,0],cabeca:[-20,0,0],b:[[.34,-.40,.84],[-.72,.30,.62]],pl:[[.34,-.60,.72],[.12,-.96,-.24]],pr:[[.34,-.70,.62],[.12,-.94,-.32]],f:[4,10,0],quadril:[0,-.22,0]},
  // The watch on the left wrist, up before the face, and a finger on it.
  relogio:{corpo:[2,-10,0],coluna:[4,-6,0],cabeca:[14,-14,0],bl:[[.42,-.28,.86],[-.93,.34,.14]],br:[[.52,-.62,.58],[-.62,.66,.42]],pl:[[.26,-.95,.16],[.16,-.98,-.06]],pr:[[.24,-.96,.02],[.16,-.96,-.20]],fl:[0,14,0],fr:[0,14,0],quadril:[0,-.03,0],dl:'punho',dr:'solta'},
  estende:{corpo:[0,-16,0],coluna:[-4,-10,0],cabeca:[0,18,0],bl:[[.20,.18,.96],[-.16,.34,.92]],br:[[.70,-.40,-.56],[.30,-.20,.92]],pl:[[.42,-.84,.34],[.18,-.98,-.06]],pr:[[.40,-.86,-.24],[.30,-.90,-.30]],fl:[0,16,0],fr:[0,34,0],quadril:[0,-.08,0]},
  // The leader: sword high, the sail of the Oxalaia.
  vermelho:{corpo:[-2,-26,0],coluna:[-8,-10,0],cabeca:[-4,34,0],br:[[.34,.90,-.26],[.06,.98,.16]],bl:[[.74,-.30,.60],[.55,-.10,.82]],pl:[[.58,-.62,.52],[.16,-.98,-.06]],pr:[[.62,-.76,-.20],[.52,-.82,-.24]],fl:[0,24,0],fr:[6,46,0],quadril:[0,-.17,0],dl:'espalma'},
  // A long neck, straight up, and a head bent at the end of it.
  azul:{corpo:[0,16,0],coluna:[-4,8,0],cabeca:[-10,-18,0],bl:[[.10,.99,.06],[.04,.99,.16]],br:[[.66,-.62,.42],[-.30,-.10,.95]],pl:[[.20,-.96,.18],[.14,-.98,-.06]],pr:[[.48,-.86,.10],[.38,-.90,-.16]],fl:[0,10,0],fr:[0,34,0],quadril:[0,-.07,0],dl:'espalma',ml:[-70,0,0]},
  // Two horns beside the head, and the ground scraped before the charge.
  preto:{corpo:[20,0,0],coluna:[14,0,0],cabeca:[-26,0,0],b:[[.94,.14,.30],[-.10,.96,.26]],pl:[[.56,-.44,.70],[.22,-.97,-.10]],pr:[[.60,-.62,.36],[.30,-.88,-.36]],fl:[0,26,0],fr:[2,40,0],quadril:[0,-.26,0]},
  // On one knee behind the armour, the axe to the ground.
  verde:{corpo:[6,20,0],coluna:[10,8,0],cabeca:[-10,-28,0],bl:[[.50,.10,.86],[-.84,.36,.40]],br:[[.78,-.50,.34],[.40,-.78,.48]],pl:[[.30,-.10,.95],[.06,-.99,.04]],pr:[[.22,-.94,.06],[.06,-.14,-.98]],fl:[0,10,0],fr:[48,0,0],quadril:[0,-.42,0]},
  // On one leg, the wings open.
  rosa:{corpo:[6,-8,0],coluna:[-12,0,0],cabeca:[-6,6,0],b:[[.86,.48,-.12],[.80,.58,-.10]],pl:[[.05,-.99,.04],[.03,-.99,-.10]],pr:[[.30,-.34,.90],[.08,-.96,-.24]],fl:[2,0,0],fr:[34,0,0],quadril:[0,-.01,0],d:'punho'},
  // Low and sideways, both claws out, about to spring.
  amarelo:{corpo:[24,38,0],coluna:[16,14,0],cabeca:[-22,-46,0],br:[[.42,.24,.88],[-.06,.34,.94]],bl:[[.50,-.10,.86],[.0,.60,.80]],pl:[[.52,-.40,.76],[.18,-.97,-.16]],pr:[[.56,-.66,-.10],[.34,-.80,-.50]],fl:[4,22,0],fr:[20,30,0],quadril:[0,-.28,0],d:'garra'}
}).map(([k,e])=>[k,desenha({...base,...e})]))
const X=nova(),Y=nova()
// Gathered, then thrown open, and held: `u` goes to 1 and stays.
const pose=nome=>(o,b,k)=>{
  const u=b.u;k.base(o)
  if(u<.34){const f=Math.min(1,u/.20);k.poe(X,P.junta);k.mescla(o,o,X,f*f*(3-2*f));return {T:.08}}
  const f=Math.min(1,(u-.34)/.16),g=1-(1-f)**3;k.poe(X,P.junta);k.poe(Y,P[nome]);k.mescla(o,X,Y,g)
  o.p[1]+=.16*k.esc*Math.sin(PI*Math.min(1,f))+.004*Math.sin(k.t*2.4)*k.esc;return {T:.05}
}
// The suit called for: the watch up, a tap on it, the arm thrown out with it, and into the pose. The tap is at .30, the light at VIRA.
export const VIRA=.46
const vira=nome=>(o,b,k)=>{
  const u=b.u,s=x=>x<=0?0:x>=1?1:x*x*(3-2*x);k.base(o)
  if(u<.36){k.poe(X,P.relogio);k.mescla(o,o,X,s(u/.12));if(u>.26){const t=Math.sin(Math.min(1,(u-.26)/.08)*PI);o.p[1]-=.012*t*k.esc}return {T:.07,cabeca:false}}
  if(u<.50){k.poe(X,P.relogio);k.poe(Y,P.estende);k.mescla(o,X,Y,s((u-.36)/.07));return {T:.05}}
  if(u<.62){k.poe(X,P.estende);k.poe(Y,P.junta);k.mescla(o,X,Y,s((u-.50)/.10));return {T:.05}}
  const g=1-(1-Math.min(1,(u-.62)/.09))**3;k.poe(X,P.junta);k.poe(Y,P[nome]);k.mescla(o,X,Y,g);o.p[1]+=.16*k.esc*Math.sin(PI*Math.min(1,(u-.62)/.12));return {T:.05}
}
const CORES=['vermelho','azul','preto','verde','rosa','amarelo']
export const POSES_DINO=Object.fromEntries(CORES.flatMap(n=>[['vira_'+n,vira(n)],['pose_'+n,pose(n)]]))
