// Blows, and all else asked of a body from outside: by the fight, by a suit,
// by a chair. Each is a run of recorded poses with its moment of contact, or
// a few drawn ones to be passed through; `u` goes 0 to 1 and lands at .43.
import {ID,N,nova,copia} from './ossos.js'
import {euler,eixo,mul} from './quat.js'
import {desenha} from './pose.js'
import {POSES} from './poses.js'
import {ACIMA} from './anima.js'
import {POSES_DINO} from './poses-esquadrao.js'
const TAU=2*Math.PI,{sin,cos,abs,min,max,PI}=Math
const passo=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const sino=(u,a,b,c)=>u<a||u>c?0:u<b?passo(a,b,u):1-passo(b,c,u)
const base={fl:[0,0,0],fr:[0,0,0]}
const guarda={bl:[[.30,-.62,.62],[-.20,.72,.62]],br:[[.34,-.74,.46],[-.16,.80,.52]],d:'punho'}
const larga={pl:[[.22,-.86,.46],[.06,-.97,-.24]],pr:[[.26,-.90,-.24],[.12,-.90,-.44]],f:[0,0,0]}
const D=Object.fromEntries(Object.entries({
  recolhe:{corpo:[-8,0,0],coluna:[16,0,0],...guarda,pl:[[.20,-.10,1],[.05,-.90,-.50]],pr:[[.18,-.05,1],[.05,-.80,-.62]],f:[20,0,0]},
  voadora:{corpo:[-62,-14,0],coluna:[26,-6,0],cabeca:[34,8,0],pr:[[.02,-1,.10],[.01,-1,.06]],pl:[[.34,-.18,1],[.06,-.90,-.50]],br:[[.55,-.60,-.62],[.35,-.72,-.62]],bl:[[.72,-.10,.60],[.05,.62,.78]],fr:[-14,0,0],fl:[30,0,0],d:'punho'},
  doispes:{corpo:[-82,0,0],coluna:[22,0,0],cabeca:[44,0,0],p:[[.06,-1,.06],[.04,-1,.02]],b:[[.86,-.36,-.30],[.72,-.10,-.62]],f:[-14,0,0],d:'punho'},
  rodada:{corpo:[12,0,16],coluna:[-4,24,-10],cabeca:[0,-30,0],pr:[[1,-.02,.10],[1,.02,.04]],pl:[[.10,-.95,.25],[.05,-.92,-.40]],bl:[[.80,-.10,-.50],[.60,.10,-.70]],br:[[.50,-.55,.60],[-.45,.10,.90]],fr:[22,0,0],fl:[20,0,0],d:'punho'},
  rasteira:{corpo:[26,0,-14],coluna:[18,20,0],cabeca:[-20,-20,0],pr:[[.96,-.28,.20],[1,-.16,.10]],pl:[[.30,-.10,.95],[.05,-.85,-.52]],bl:[[.45,-.85,-.10],[.10,-1,.02]],br:[[.70,-.30,.60],[.30,.40,.85]],f:[10,0,0],dl:'aberta',dr:'punho',quadril:[0,-.52,0]},
  virada:{corpo:[-30,0,0],coluna:[-18,0,0],cabeca:[-10,0,0],pr:[[.05,-.96,.32],[.03,-1,.06]],pl:[[.16,-.40,.92],[.05,-.80,-.62]],b:[[.80,-.10,-.58],[.60,.10,-.80]],f:[40,0,0],d:'aberta'},
  sobe:{corpo:[-10,-26,0],coluna:[-14,-10,0],cabeca:[-16,14,0],bl:[[.14,.96,.22],[-.04,.98,.16]],br:[[.52,-.78,-.16],[-.10,-.10,.98]],pr:[[.08,-1,-.06],[.04,-.95,-.32]],pl:[[.14,-.12,1],[.05,-.92,-.40]],f:[42,0,0],d:'punho'},
  calcanhar:{corpo:[4,0,0],coluna:[24,0,0],cabeca:[6,0,0],pr:[[.05,-.35,.94],[.03,-.42,.90]],pl:[[.12,-.96,-.22],[.05,-.70,-.70]],b:[[.80,-.35,-.30],[.62,.05,-.70]],fr:[-26,0,0],fl:[34,0,0],d:'punho'},
  martelo0:{corpo:[-18,0,0],coluna:[-26,0,0],cabeca:[10,0,0],b:[[.34,.90,-.22],[-.34,.62,-.70]],pl:[[.12,-.92,-.34],[.05,-.52,-.85]],pr:[[.14,-.98,-.12],[.05,-.62,-.78]],f:[38,0,0],d:'punho'},
  martelo1:{corpo:[36,0,0],coluna:[42,0,0],cabeca:[-20,0,0],b:[[.24,-.44,.86],[-.22,-.70,.68]],pl:[[.14,-.62,.78],[.05,-.95,-.28]],pr:[[.14,-.92,-.20],[.05,-.66,-.74]],f:[30,0,0],d:'punho'},
  martelo0c:{...larga,corpo:[-10,0,0],coluna:[-22,0,0],cabeca:[8,0,0],b:[[.34,.92,-.18],[-.36,.66,-.66]],d:'punho',quadril:[0,-.03,0]},
  chao2:{corpo:[46,0,0],coluna:[34,0,0],cabeca:[-30,0,0],b:[[.16,-.90,.42],[-.02,-1,.10]],pl:[[.46,-.20,.86],[.12,-.94,-.30]],pr:[[.46,-.30,.82],[.12,-.90,-.40]],f:[4,14,0],d:'punho',quadril:[0,-.50,-.06]},
  palmas0:{...larga,corpo:[-6,0,0],coluna:[-20,0,0],cabeca:[8,0,0],b:[[.94,.04,-.40],[.92,.20,.06]],d:'aberta',quadril:[0,-.08,0]},
  palmas1:{corpo:[16,0,0],coluna:[14,0,0],cabeca:[-10,0,0],b:[[.36,.02,.94],[-.36,.04,.94]],pl:[[.18,-.55,.84],[.06,-1,-.02]],pr:[[.20,-.90,-.42],[.10,-.80,-.60]],fl:[0,0,0],fr:[24,0,0],d:'espalma',quadril:[0,-.20,.10]},
  laco0:{...larga,corpo:[8,0,0],coluna:[10,0,0],b:[[.24,.08,.97],[-.02,.10,1]],d:'segura',quadril:[0,-.06,.05]},
  laco1:{corpo:[-14,-20,0],coluna:[-4,-40,0],cabeca:[4,46,0],br:[[.62,-.40,-.68],[.05,-.20,.98]],bl:[[-.20,-.42,.88],[-.80,-.20,-.55]],pl:[[.20,-.72,.66],[.10,-1,.06]],pr:[[.30,-.70,.50],[.10,-.82,-.56]],f:[0,0,0],d:'segura',quadril:[0,-.22,-.12]},
  roda:{corpo:[-20,0,0],coluna:[-6,0,0],cabeca:[14,0,0],b:[[.26,.02,.96],[-.06,.04,1]],pl:[[.26,-.80,.52],[.10,-1,.02]],pr:[[.26,-.86,.44],[.10,-.98,-.18]],f:[0,0,0],d:'segura',quadril:[0,-.12,-.14]},
  carrega:{b:[[.46,.86,.14],[.02,1,.04]],d:'espalma',m:[40,0,0],p:[[.20,-.96,.10],[.10,-.99,-.10]]},
  levanta0:{corpo:[42,0,0],coluna:[24,0,0],cabeca:[-30,0,0],b:[[.24,-.74,.62],[.02,-.84,.54]],pl:[[.44,-.34,.84],[.10,-.92,-.38]],pr:[[.44,-.40,.80],[.10,-.90,-.42]],f:[4,10,0],d:'aberta',quadril:[0,-.40,-.08]},
  levanta1:{corpo:[4,0,0],coluna:[-6,0,0],b:[[.52,-.40,.72],[-.08,.86,.46]],pl:[[.34,-.66,.68],[.10,-.95,-.28]],pr:[[.34,-.74,.60],[.10,-.93,-.34]],f:[2,8,0],d:'espalma',m:[40,0,0],quadril:[0,-.22,0]},
  joga0:{corpo:[-10,0,0],coluna:[-22,0,0],cabeca:[10,0,0],b:[[.42,.88,-.22],[-.04,.86,-.50]],pl:[[.18,-.70,.70],[.06,-1,-.08]],pr:[[.24,-.98,-.10],[.10,-.92,-.36]],f:[0,0,0],d:'espalma',quadril:[0,-.06,-.05]},
  joga1:{corpo:[24,0,0],coluna:[26,0,0],cabeca:[-26,0,0],b:[[.30,.10,.95],[-.04,-.16,.98]],pl:[[.18,-.55,.86],[.06,-1,-.04]],pr:[[.20,-.88,-.44],[.10,-.76,-.66]],fl:[0,0,0],fr:[28,0,0],d:'aberta',quadril:[0,-.18,.14]},
  pisa0:{corpo:[-6,0,0],coluna:[-10,0,0],cabeca:[14,0,0],b:[[.90,.20,.10],[.62,.80,.10]],pr:[[.24,.28,.95],[.06,-.96,.16]],pl:[[.12,-1,.04],[.06,-.99,-.10]],f:[4,0,0],d:'punho'},
  pisa1:{corpo:[18,0,0],coluna:[18,0,0],cabeca:[-14,0,0],b:[[.80,-.52,.10],[.60,-.72,.30]],pr:[[.36,-.56,.74],[.10,-1,-.08]],pl:[[.38,-.72,.50],[.14,-.90,-.40]],f:[0,8,0],d:'punho',quadril:[0,-.26,.02]},
  agacha:{corpo:[34,0,0],coluna:[24,0,0],cabeca:[-40,0,0],b:[[.62,-.52,-.58],[.42,-.86,-.28]],pl:[[.44,-.28,.86],[.10,-.90,-.42]],pr:[[.44,-.34,.82],[.10,-.88,-.46]],f:[4,12,0],d:'punho',quadril:[0,-.44,-.06]},
  pula0:{corpo:[8,0,0],coluna:[-18,0,0],cabeca:[-20,0,0],b:[[.44,.82,.30],[.10,.98,.16]],pl:[[.12,-1,-.10],[.05,-.92,-.40]],pr:[[.14,-.70,.70],[.05,-.92,-.40]],f:[40,0,0],d:'punho'},
  pula1:{corpo:[22,0,0],coluna:[6,0,0],cabeca:[-12,0,0],b:[[.88,.28,-.20],[.66,.72,.10]],pl:[[.34,-.42,.86],[.10,-.80,-.62]],pr:[[.34,-.62,.72],[.10,-.76,-.66]],f:[24,0,0],d:'punho'},
  pula2:{corpo:[24,0,0],coluna:[-22,0,0],cabeca:[-6,0,0],b:[[.42,.88,-.10],[-.20,.80,-.50]],pl:[[.36,-.60,.70],[.12,-.90,-.40]],pr:[[.36,-.70,.60],[.12,-.88,-.46]],f:[10,0,0],d:'punho'},
  enrola:{corpo:[26,0,0],coluna:[40,0,0],cabeca:[30,0,0],b:[[.10,-.50,.86],[-.88,-.10,.30]],pl:[[.24,-.42,.88],[.05,-.88,-.46]],pr:[[.24,-.50,.82],[.05,-.86,-.50]],f:[4,0,0],d:'punho',quadril:[0,-.30,0]},
  estoura:{corpo:[-6,0,0],coluna:[-22,0,0],cabeca:[-12,0,0],b:[[.88,.46,-.06],[.80,.60,.0]],p:[[.52,-.85,.05],[.46,-.88,-.06]],f:[8,0,0],d:'garra',quadril:[0,-.12,0]},
  morde0:{...larga,corpo:[-12,0,0],coluna:[-18,0,0],cabeca:[16,0,0],b:[[.82,.40,.10],[.30,.86,.40]],d:'garra',quadril:[0,-.10,-.06]},
  morde1:{corpo:[34,0,0],coluna:[24,0,0],cabeca:[-20,0,0],b:[[.66,.06,.74],[-.40,-.10,.90]],pl:[[.18,-.50,.88],[.06,-1,-.04]],pr:[[.24,-.86,-.46],[.10,-.76,-.66]],fl:[0,0,0],fr:[28,0,0],d:'garra',quadril:[0,-.18,.16]},
  braco:{b:[[.40,-.80,.20],[.20,-.60,.78]],br:[[.20,.02,.98],[.04,.02,1]],dr:'espalma',mr:[46,0,0],coluna:[2,-18,0],cabeca:[0,16,0]},
  puxando:{corpo:[-12,0,0],coluna:[-4,-14,0],cabeca:[6,12,0],br:[[.30,-.10,.95],[-.10,.10,.99]],bl:[[.42,-.50,.72],[-.30,.10,.94]],pl:[[.20,-.72,.66],[.10,-1,-.02]],pr:[[.24,-.86,.30],[.10,-.86,-.50]],f:[0,0,0],d:'segura',quadril:[0,-.14,-.08]},
  celular:{corpo:[-66,0,0],coluna:[24,0,0],cabeca:[30,0,0],bl:[[.36,-.30,.86],[-.30,.80,.52]],br:[[.80,.55,-.20],[-.62,.52,-.58]],pl:[[.14,-.70,.70],[.05,-.86,-.52]],pr:[[-.02,-.62,.80],[.62,-.62,.42]],f:[18,0,0],dl:'segura',dr:'solta'},
  mascara0:{b:[[.62,.62,.42],[-.62,.76,-.10]],cabeca:[16,0,0],coluna:[-4,0,0],d:'garra'},
  mascara1:{b:[[.52,-.30,.70],[-.62,.66,-.05]],cabeca:[4,0,0],coluna:[2,0,0],d:'garra'},
  danado:{corpo:[-14,14,0],coluna:[24,-10,0],cabeca:[-24,0,0],b:[[.86,-.10,.46],[.62,.30,.70]],pl:[[.20,-.76,.62],[.08,-.98,-.18]],pr:[[.26,-.92,-.30],[.12,-.74,-.66]],f:[8,0,0],d:'aberta',quadril:[0,-.10,-.10]},
  amarrado:{corpo:[4,0,0],coluna:[6,0,0],cabeca:[-10,0,0],b:[[.20,-.97,.04],[-.62,-.40,.68]],p:[[.07,-1,.03],[.04,-1,-.05]],f:[2,0,0],d:'punho'},
  // --- What each of the family is known for (game/brawl/estilos.js) ---
  // Hands on the ground, back to them, and the leg comes round like a compass.
  compasso:{corpo:[96,0,0],coluna:[20,0,0],cabeca:[-40,0,0],b:[[.26,.44,.86],[.10,.44,.90]],pr:[[.06,-.98,-.20],[.04,-.98,-.20]],pl:[[.12,.46,.87],[.05,-.14,.99]],fr:[-16,0,0],fl:[6,0,0],d:'espalma',quadril:[0,-.10,0]},
  compasso0:{corpo:[52,0,0],coluna:[34,0,0],cabeca:[-34,0,0],b:[[.34,-.20,.92],[.10,-.30,.95]],pr:[[.16,-.70,.70],[.05,-.96,-.28]],pl:[[.22,-.60,.77],[.06,-.95,-.30]],f:[4,0,0],d:'aberta',quadril:[0,-.20,0]},
  // Upside down on one hand, and a kick from there.
  aubatido:{corpo:[0,0,0],coluna:[-10,-10,0],cabeca:[-26,0,0],bl:[[.14,1,.04],[.05,1,.02]],br:[[.62,-.36,.60],[-.30,.55,.78]],pr:[[.10,-.22,1],[.04,-.20,1]],pl:[[.36,-.62,-.70],[.12,-.40,-.90]],fr:[-10,0,0],fl:[36,0,0],dl:'espalma',dr:'punho'},
  // Round on the hands, legs thrown wide.
  helice:{corpo:[-64,0,0],coluna:[-6,0,0],cabeca:[36,0,0],b:[[.45,-.30,-.84],[.18,-.36,-.92]],p:[[.78,-.42,.46],[.76,-.44,.48]],f:[34,0,0],d:'espalma',quadril:[0,-.44,0]},
  // The whole body behind one fist.
  arma:{corpo:[-8,-34,0],coluna:[-10,-38,0],cabeca:[6,60,0],br:[[.62,-.06,-.78],[.10,.58,.80]],bl:[[.08,.06,1],[-.20,.36,.91]],pl:[[.20,-.62,.76],[.08,-1,-.08]],pr:[[.30,-.86,-.36],[.12,-.72,-.68]],f:[0,0,0],d:'punho',quadril:[0,-.15,-.10]},
  cruzadao:{corpo:[18,38,0],coluna:[16,44,0],cabeca:[-12,-62,0],br:[[.04,.12,1],[-.10,.10,1]],bl:[[.55,-.75,-.30],[0,.2,.98]],pl:[[.22,-.50,.86],[.08,-1,-.10]],pr:[[.20,-.80,-.56],[.06,-.86,-.50]],fl:[0,0,0],fr:[34,0,0],d:'punho',quadril:[0,-.23,.22]},
  passou:{corpo:[28,62,0],coluna:[20,56,0],cabeca:[-16,-60,0],br:[[-.50,-.10,.86],[-.90,.0,.42]],bl:[[.60,-.72,-.34],[.10,-.10,.98]],pl:[[.24,-.52,.84],[.08,-1,-.12]],pr:[[.20,-.86,-.48],[.06,-.82,-.56]],fl:[0,0,0],fr:[36,0,0],d:'punho',quadril:[0,-.22,.24]},
  // Shoulder first.
  ombrada:{corpo:[44,34,0],coluna:[12,22,0],cabeca:[-32,-46,0],br:[[.36,-.30,.88],[-.80,.25,.54]],bl:[[.50,-.72,-.46],[.10,-.20,.97]],pl:[[.14,-.42,.90],[.05,-.86,-.50]],pr:[[.14,-.92,-.36],[.05,-.52,-.85]],fl:[6,0,0],fr:[36,0,0],d:'punho',quadril:[0,-.14,.10]},
  // Taken by the arm, over the back and down.
  carregado:{corpo:[30,0,0],coluna:[22,0,0],cabeca:[-10,0,0],br:[[.22,.62,-.72],[-.10,.92,.30]],bl:[[-.10,.40,.90],[-.55,.70,.35]],p:[[.24,-.56,.79],[.08,-.93,-.36]],f:[2,8,0],d:'segura',quadril:[0,-.18,0]},
  virado:{corpo:[78,0,0],coluna:[34,0,0],cabeca:[-26,0,0],b:[[.16,-.10,.98],[-.12,-.46,.88]],p:[[.20,.24,.94],[.06,-.38,.92]],f:[0,8,0],d:'segura',quadril:[0,-.16,-.04]},
  // Heel over the head, and down like an axe.
  machado0:{corpo:[-14,0,0],coluna:[8,0,0],cabeca:[8,0,0],b:[[.72,-.34,-.40],[.40,.45,.76]],pr:[[.08,.90,.42],[.03,.98,.18]],pl:[[.10,-.96,-.24],[.04,-.98,-.18]],fr:[-6,0,0],fl:[10,0,0],d:'punho'},
  machado1:{corpo:[14,0,0],coluna:[22,0,0],cabeca:[-10,0,0],b:[[.62,-.60,-.50],[.30,.10,.90]],pr:[[.06,-.24,.97],[.03,-.50,.86]],pl:[[.12,-.98,.06],[.04,-.94,-.34]],fr:[-24,0,0],fl:[6,0,0],d:'punho',quadril:[0,-.10,.06]},
  // Elbow first, out of a turn.
  cotovelo:{corpo:[6,58,0],coluna:[4,34,0],cabeca:[0,-76,0],br:[[.98,.10,.10],[-.94,.10,.32]],bl:[[.55,-.60,.58],[-.35,.62,.70]],pl:[[.24,-.66,.71],[.08,-1,-.06]],pr:[[.24,-.86,-.44],[.08,-.86,-.50]],fl:[0,0,0],fr:[26,0,0],d:'punho',quadril:[0,-.14,.10]},
  // Laid out on the air, a leg to each side of them.
  parafuso:{corpo:[-8,0,68],coluna:[-6,22,-14],cabeca:[0,-20,0],pr:[[.52,-.82,.24],[.46,-.88,.10]],pl:[[.12,-.92,.36],[.05,-.92,-.38]],bl:[[.85,.10,-.50],[.70,.30,-.64]],br:[[.70,-.30,.60],[-.30,.30,.90]],fr:[16,0,0],fl:[30,0,0],d:'punho'},
  // Laid along the way they go, one fist out before them; and stood on end, both fists up.
  cometa:{corpo:[74,0,0],coluna:[8,-10,0],cabeca:[-58,0,0],br:[[.06,.99,.10],[.02,1,.04]],bl:[[.42,-.86,-.28],[.20,-.94,-.28]],pr:[[.05,-1,-.06],[.03,-1,-.04]],pl:[[.14,-.72,.68],[.05,-.86,-.50]],f:[42,0,0],d:'punho'},
  foguete:{corpo:[-4,0,0],coluna:[-8,0,0],cabeca:[-22,0,0],b:[[.12,.99,.08],[-.10,.99,.06]],pr:[[.04,-1,-.02],[.03,-1,-.04]],pl:[[.05,-1,.02],[.03,-1,-.06]],f:[46,0,0],d:'punho'},
  estocada:{corpo:[-34,-10,0],coluna:[20,-8,0],cabeca:[14,14,0],pr:[[.04,-.40,.91],[.02,-.40,.91]],pl:[[.10,-.83,-.56],[.05,-.82,-.62]],...guarda,fr:[-12,0,0],fl:[4,0,0]},
  larga_:{...larga,corpo:[2,0,0],coluna:[6,0,0],...guarda,quadril:[0,-.05,0]},
  esquiva:{corpo:[-56,0,0],coluna:[-22,0,0],cabeca:[30,0,0],b:[[.86,-.36,-.40],[.70,-.40,-.60]],p:[[.30,-.36,.88],[.08,-.98,.10]],f:[-2,0,0],d:'aberta',quadril:[0,-.36,-.10]}
}).map(([k,e])=>[k,desenha({...base,...e})]))
export {D as DESENHOS}

const X=nova(),Y=nova(),q=new Float32Array(4),r=new Float32Array(4)
// Through drawn poses one after another: [u, pose, how it gets there].
function quadros(o,u,L,k){
  let i=0;while(i<L.length-2&&u>L[i+1][0])i++
  const [a,p]=L[i],[b,s,jeito]=L[i+1];let f=max(0,min(1,(u-a)/(b-a||1)));f=jeito==='ja'?1-(1-f)**3:jeito==='junta'?f*f:f*f*(3-2*f)
  k.poe(X,p);k.poe(Y,s);return k.mescla(o,X,Y,f)
}
// The time in a recording for each moment of the blow.
const marca=(u,L)=>{let i=0;while(i<L.length-2&&u>L[i+1][0])i++;const [a,x]=L[i],[b,y]=L[i+1];return x+(y-x)*max(0,min(1,(u-a)/(b-a||1)))}
const gira=(o,x,y,z,a)=>{eixo(q,0,x,y,z,a);mul(o.q,0,q,0,o.q,0)}
const L=0,R_=1
// The fist or the foot that lands, brought to where the other one is.
const bate=(b,lado,pe,forca=1,quando=.43)=>b.mira?[{k:lado,pe,dir:b.mira,r:pe?.985:.97,w:forca*sino(b.u,quando-.20,quando,quando+.30)}]:null
const gravado=(nome,L,lado,pe,mais={})=>(o,b,k)=>{k.clipe(nome,marca(b.u,L),o,false);return {T:.075,alvos:bate(b,lado,pe,mais.forca??.85),...mais}}
// Over whatever the body is doing: the arms alone.
function porCima(o,b,k,p,w,so=ACIMA){k.base(o);k.poe(X,p);k.mescla(o,o,X,w,so);return {chave:false,livre:false}}
const JAB=gravado('Punch_Jab',[[0,.06],[.43,.20],[.62,.27],[1,.56]],L,false),CRUZADO=gravado('Punch_Cross',[[0,.08],[.43,.29],[.62,.40],[1,.70]],R_,false)

// Off the ground for it, and back down.
const salta=(o,b,k,h=.34)=>{if(!b.ar)o.p[1]+=h*(.45+.55*k.esc)*sin(PI*min(1,b.u/.9))**.8}

// Round on the hands so many times.
const roda=n=>(o,b,k)=>{const u=b.u;quadros(o,u,[[0,D.enrola],[.14,D.helice,'junta'],[.86,D.helice],[1,D.enrola]],k);gira(o,0,1,0,TAU*n*passo(.04,1.02,u));return {T:.10,livre:true}}
export const GOLPES={
  jab:(o,b,k)=>b.side>0?JAB(o,b,k):CRUZADO(o,b,k),
  direto:CRUZADO,
  gancho:gravado('Melee_Hook',[[0,.09],[.43,.25],[.70,.33],[1,.46]],R_,false,{forca:.5}),
  joelho:gravado('Melee_Knee',[[0,.10],[.43,.31],[.66,.50],[1,.80]],R_,true,{forca:0}),
  chute:gravado('Kick',[[0,.10],[.43,.36],[.66,.55],[1,.86]],R_,true,{forca:.8}),
  corta:gravado('Sword_Regular_A',[[0,.04],[.43,.21],[.70,.32],[1,.42]],R_,false,{forca:.4}),
  arranha:gravado('Zombie_Scratch',[[0,.34],[.43,.57],[.66,.72],[1,1.1]],R_,false,{forca:.6}),
  gancho2:(o,b,k)=>{const g=GOLPES.gancho(o,b,k);if(b.side>0){k.espelha(o,o);g.alvos=null}return g},
  // Off both feet and right round, heel first.
  giratoria(o,b,k){const u=b.u;quadros(o,u,[[0,D.recolhe],[.30,D.rodada,'junta'],[.72,D.rodada],[1,D.recolhe]],k);o.p[1]+=.20*k.esc*sin(PI*min(1,u*1.05));gira(o,0,1,0,TAU*(.62*passo(.10,.52,u)+.38*passo(.40,1,u))-.12*TAU*(1-passo(0,.2,u)));return {T:.07,livre:u>.12&&u<.86}},
  rasteira(o,b,k){const u=b.u;quadros(o,u,[[0,D.enrola],[.26,D.rasteira,'junta'],[.80,D.rasteira],[1,D.enrola]],k);gira(o,0,1,0,TAU*passo(.12,.92,u));return {T:.08}},
  // Feet over the head, and a chin on the way.
  mortal(o,b,k){const u=b.u;quadros(o,u,[[0,D.agacha],[.22,D.agacha],[.44,D.virada,'junta'],[.66,D.virada],[1,POSES.solto]],k);gira(o,1,0,0,-TAU*passo(.20,.98,u)*(u<.99?1:0));return {T:.08,livre:u>.18}},
  voadora(o,b,k){const u=b.u;quadros(o,u,[[0,D.recolhe],[.18,D.recolhe],[.40,D.voadora,'ja'],[.70,D.voadora],[1,POSES.solto]],k);salta(o,b,k);return {T:.10,livre:true,alvos:bate(b,R_,true,.75)}},
  doispes(o,b,k){const u=b.u;quadros(o,u,[[0,D.recolhe],[.20,D.recolhe],[.42,D.doispes,'ja'],[.66,D.doispes],[1,POSES.solto]],k);salta(o,b,k,.58);return {T:.10,livre:true}},
  calcanhar(o,b,k){const u=b.u;quadros(o,u,[[0,POSES.encolhe],[.26,POSES.encolhe],[.43,D.calcanhar,'ja'],[.74,D.calcanhar],[1,POSES.solto]],k);gira(o,1,0,0,TAU*passo(0,.42,u)*(u<.42?1:0));return {T:.07,livre:true}},
  // --- What each is known for (game/brawl/estilos.js) --------------------
  compasso(o,b,k){const u=b.u;quadros(o,u,[[0,D.compasso0],[.20,D.compasso0],[.34,D.compasso,'junta'],[.72,D.compasso],[1,D.compasso0]],k);gira(o,0,1,0,TAU*passo(.06,.84,u));return {T:.09,livre:u>.2&&u<.9}},
  aubatido(o,b,k){const u=b.u,s=b.side>0?1:-1;quadros(o,u,[[0,D.recolhe],[.26,D.aubatido,'junta'],[.66,D.aubatido],[1,D.recolhe]],k);if(s<0)k.espelha(o,o);gira(o,0,0,1,-s*(PI*passo(.02,.36,u)+PI*passo(.60,.98,u)));o.p[1]+=.16*k.esc*sino(u,.05,.43,.95);return {T:.09,livre:true}},
  helice:roda(2),helicona:roda(3),
  cruzadao(o,b,k){const u=b.u;quadros(o,u,[[0,D.arma],[.32,D.arma],[.44,D.cruzadao,'ja'],[.62,D.passou],[1,D.passou]],k);return {T:.11,alvos:bate(b,R_,false,.7,.44)}},
  ombrada(o,b,k){const u=b.u;quadros(o,u,[[0,D.agacha],[.18,D.ombrada,'ja'],[.80,D.ombrada],[1,D.agacha]],k);return {T:.08,livre:u>.1&&u<.9}},
  ippon(o,b,k){const u=b.u;quadros(o,u,[[0,D.laco0],[.16,D.laco0],[.34,D.carregado,'junta'],[.44,D.carregado],[.62,D.virado,'ja'],[.84,D.virado],[1,D.levanta1]],k);gira(o,0,1,0,PI*passo(.12,.34,u));return {T:.09}},
  furacao(o,b,k){const u=b.u;quadros(o,u,[[0,D.agacha],[.14,D.recolhe],[.24,D.rodada,'ja'],[.84,D.rodada],[1,D.recolhe]],k);o.p[1]+=.72*k.esc*sin(PI*min(1,u*1.02));gira(o,0,1,0,TAU*3*passo(.08,.98,u));return {T:.09,livre:u>.10}},
  machado(o,b,k){const u=b.u;quadros(o,u,[[0,D.recolhe],[.24,D.machado0,'ja'],[.33,D.machado0],[.44,D.machado1,'junta'],[.78,D.machado1],[1,D.larga_]],k);return {T:.08}},
  cotovelo(o,b,k){const u=b.u;quadros(o,u,[[0,D.arma],[.20,D.recolhe],[.43,D.cotovelo,'junta'],[.76,D.cotovelo],[1,D.cotovelo]],k);gira(o,0,1,0,TAU*passo(.02,.43,u));return {T:.07}},
  sacarolha(o,b,k){const u=b.u;quadros(o,u,[[0,D.agacha],[.16,D.recolhe],[.34,D.parafuso,'junta'],[.72,D.parafuso],[1,POSES.solto]],k);o.p[1]+=.66*k.esc*sin(PI*min(1,u*1.05));gira(o,0,1,0,TAU*1.5*passo(.08,.86,u)-PI*.5*(1-passo(0,.1,u)));return {T:.09,livre:true}},
  // Off the ground like something shot, right fist first, once round on the way.
  cometa(o,b,k){const u=b.u,w=passo(.20,.37,u)*(1-passo(.62,.84,u));quadros(o,u,[[0,D.arma],[.20,D.agacha],[.36,D.cometa,'ja'],[.62,D.cometa],[.84,D.chao2],[1,D.levanta1]],k);gira(o,0,0,1,-TAU*passo(.22,.60,u));o.p[1]+=(.62*w+.10)*k.esc*sin(PI*min(1,u*1.12));return {T:.08,livre:u>.18&&u<.80}},
  // Down, a shake, and up like a rocket, turning.
  foguete(o,b,k){const u=b.u,s=passo(.24,.56,u)*(1-passo(.70,.97,u));quadros(o,u,[[0,D.agacha],[.24,D.agacha],[.40,D.foguete,'ja'],[.72,D.foguete],[.90,POSES.encolhe],[1,D.agacha]],k);if(u<.24)o.p[0]+=.02*k.esc*sin(k.t*70);o.p[1]+=1.55*k.esc*s;gira(o,0,1,0,TAU*2.5*passo(.24,.86,u));return {T:.08,livre:u>.26&&u<.94}},
  rajada(o,b,k){const u=b.u,n=5,c=max(0,min(.999,(u-.10)/.80))*n,f=c%1;k.poe(X,D.recolhe);k.poe(Y,D.estocada);k.mescla(o,X,Y,passo(0,.42,f)*(1-passo(.56,1,f)));return {T:.07,alvos:b.mira?[{k:R_,pe:true,dir:b.mira,r:.98,w:.5*sino(f,.2,.45,.8)}]:null}},
  martelo(o,b,k){const u=b.u,c=!b.ar;quadros(o,u,[[0,c?D.martelo0c:D.martelo0],[.28,c?D.martelo0c:D.martelo0],[.43,c?D.chao2:D.martelo1,'ja'],[.80,c?D.chao2:D.martelo1],[1,c?D.levanta1:POSES.solto]],k);if(c&&u<.46)o.p[1]+=.75*k.esc*sin(PI*min(1,u/.43));return {T:.08,livre:!c||u<.40}},
  upper(o,b,k){const u=b.u;if(u<.46){k.clipe('Melee_Uppercut',marca(u,[[0,.12],[.43,.28],[.46,.30]]),o,false);return {T:.07,alvos:bate(b,L,false,.5)}}k.poe(o,D.sobe);return {T:.10,livre:true,chaveB:1}},
  palmas(o,b,k){quadros(o,b.u,[[0,D.palmas0],[.28,D.palmas0],[.43,D.palmas1,'ja'],[.80,D.palmas1],[1,D.palmas1]],k);return {T:.10}},
  puxa(o,b,k){const u=b.u;if(b.ar){quadros(o,u,[[0,D.laco0],[.30,D.laco0],[.50,D.laco1,'ja'],[1,D.laco1]],k);return {T:.08,livre:true,alvos:b.mira?[{k:L,dir:b.mira,r:.96,w:1-passo(.30,.38,u)},{k:R_,dir:b.mira,r:.90,w:1-passo(.30,.38,u)}]:null}}quadros(o,u,[[0,D.laco0],[.30,D.laco0],[.50,D.laco1,'ja'],[1,D.laco1]],k);return {T:.08,alvos:b.mira?[{k:L,dir:b.mira,r:.96,w:1-passo(.30,.38,u)},{k:R_,dir:b.mira,r:.90,w:1-passo(.30,.38,u)}]:null}},
  chicote(o,b,k){const u=b.u;quadros(o,u,[[0,D.laco1],[.20,D.laco0],[.80,D.roda],[1,D.roda]],k);gira(o,0,1,0,TAU*passo(.08,.92,u));return {T:.09}},
  estouro(o,b,k){quadros(o,b.u,[[0,D.enrola],[.32,D.enrola],[.43,D.estoura,'ja'],[.80,D.estoura],[1,D.estoura]],k);return {T:.12}},
  morde(o,b,k){quadros(o,b.u,[[0,D.morde0],[.26,D.morde0],[.43,D.morde1,'ja'],[.80,D.morde1],[1,D.morde1]],k);return {T:.09}},
  murro(o,b,k){if(b.ar){k.poe(o,D.recolhe);const w=passo(.0,.36,b.u);k.poe(X,POSES.voaPunho);k.mescla(o,o,X,w);if(b.mira){k.apruma(q,b.mira[0],b.mira[1]+.1,b.mira[2],0,-1,.3);const z=nova();z.q.set(o.q);X.q.set(o.q);X.q.set(q,0);k.mescla(o,o,X,w*.95)}return {T:.10,livre:true,alvos:bate(b,R_,false,1)}}return CRUZADO(o,b,k)},
  // --- The great one's --------------------------------------------------
  pisa(o,b,k){const u=b.u;quadros(o,u,[[0,D.pisa0],[.42,D.pisa0],[.60,D.pisa1,'junta'],[1,D.pisa1]],k);return {T:.12,livre:u<.5}},
  ergue(o,b,k){quadros(o,b.u,[[0,D.levanta0],[.34,D.levanta0],[.66,D.levanta1],[1,D.carrega]],k);return {T:.12}},
  carrega(o,b,k){return porCima(o,b,k,D.carrega,1)},
  atira(o,b,k){quadros(o,b.u,[[0,D.joga0],[.22,D.joga0],[.44,D.joga1,'ja'],[1,D.joga1]],k);return {T:.07}},
  agacha(o,b,k){k.base(o);k.poe(X,D.agacha);const w=min(1,b.w??1)*(.75+.25*(b.u??0));k.mescla(o,o,X,w);const j=(b.u??0)*.012;o.p[0]+=j*sin(k.t*61)*k.esc;o.p[2]+=j*cos(k.t*53)*k.esc;return {T:.10}},
  saltao(o,b,k){quadros(o,b.u,[[0,D.pula0],[.24,D.pula0],[.46,D.pula1],[.66,D.pula2],[1,D.pula2]],k);return {T:.14,livre:true}},
  baque(o,b,k){quadros(o,b.u,[[0,D.chao2],[.42,D.chao2],[1,D.levanta1]],k);return {T:.05}},
  // --- With the rope ----------------------------------------------------
  tiro(o,b,k){k.base(o);const s=b.side>0?L:R_;copia(X,k.poe(X,D.braco));if(s===L)k.espelha(X,X);k.mescla(o,o,X,.9*(b.w??1),MEIO[s]);return {chave:false,alvos:b.mira?[{k:s,dir:b.mira,r:.97,w:b.w??1}]:null}},
  segura(o,b,k){if(k.e.modo!=='ground'&&k.e.modo!=='land'){porCima(o,b,k,D.puxando,.9);return {chave:false,alvos:b.mira?[{k:R_,dir:b.mira,r:.92,w:1}]:null}}k.poe(o,D.puxando);return {T:.12,alvos:b.mira?[{k:R_,dir:b.mira,r:.92,w:1},{k:L,dir:b.mira,r:.70,w:.8}]:null}},
  gira(o,b,k){k.poe(o,D.roda);const w=b.w??1,a=(b.phase??0)*TAU;gira(o,1,0,0,-.10-.16*w);o.p[1]+=.02*k.esc*sin(a*2);const p=[[ID.thigh_l,a],[ID.thigh_r,a+PI]];for(const [i,f] of p){euler(q,0,-.34*sin(f),0,0);mul(o.q,4*i,q,0,o.q,4*i);euler(q,0,.34*max(0,sin(f)),0,0);mul(o.q,4*(i+1),o.q,4*(i+1),q,0)}return {T:.12,alvos:b.mira?[{k:L,dir:b.mira,r:.95,w:1},{k:R_,dir:b.mira,r:.93,w:1}]:null}},
  larga(o,b,k){quadros(o,b.u,[[0,D.laco1],[.36,D.joga1,'ja'],[1,D.joga1]],k);return {T:.06,livre:k.e.modo!=='ground'}},
  // Pulled along the line, on the way to someone.
  vaiteia(o,b,k){k.poe(o,POSES.puxa2);const m=b.mira??[0,0,1];k.apruma(q,m[0],m[1]+.12,m[2],0,-1,.3);o.q.set(q,0);gira(o,0,1,0,.0);return {T:.09,livre:true,alvos:b.mira?[{k:L,dir:b.mira,r:.97,w:1},{k:R_,dir:b.mira,r:.92,w:1}]:null}},
  pisada(o,b,k){const u=b.u;quadros(o,u,[[0,D.pisa0],[.26,D.pisa0],[.43,D.pisa1,'junta'],[1,D.pisa1]],k);return {T:.08,livre:u<.4,alvos:null}},
  // --- Taken ------------------------------------------------------------
  doeu(o,b,k){if(k.e.modo!=='ground'&&k.e.modo!=='land'){k.poe(o,D.danado);gira(o,1,0,0,-.5);return {T:.07,livre:true}}const n=['Hit_Stomach','Hit_Chest','Hit_Head'][(b.n??0)%3];k.clipe(n,b.u*k.dura(n)*.9,o,false);k.poe(X,D.danado);k.mescla(o,o,X,.55*(1-passo(.3,1,b.u)));return {T:.06}},
  esquiva(o,b,k){const u=b.u;if(b.tipo==='tras'){quadros(o,u,[[0,D.agacha],[.2,POSES.encolhe],[.8,POSES.encolhe],[1,D.agacha]],k);gira(o,1,0,0,-TAU*passo(.10,.92,u));o.p[1]+=.5*k.esc*sin(PI*u);return {T:.07,livre:true}}if(b.tipo==='lado'){const s=b.side>0?1:-1;quadros(o,u,[[0,D.recolhe],[.2,POSES.estrela],[.8,POSES.estrela],[1,D.recolhe]],k);gira(o,0,0,1,-s*TAU*passo(.06,.94,u));o.p[1]+=.30*k.esc*sin(PI*u);return {T:.07,livre:true}}quadros(o,u,[[0,D.esquiva],[.3,D.esquiva],[.6,D.esquiva],[1,D.palmas0]],k);return {T:.07}},
  // --- At home ----------------------------------------------------------
  cadeira(o,b,k){k.clipe('Sitting_Idle_Loop',k.t,o);return {T:.30,livre:true}},
  deitado(o,b,k){k.clipe('LayToIdle',0,o,false);return {T:.45,livre:true}},
  danca(o,b,k){k.clipe('Dance_Loop',k.t,o);return {T:.28,cabeca:true}},
  // --- Those who lead: arms folded, or talking with their hands; a yes, a
  // cheer; and one knee on the ground, to plant something.
  lider(o,b,k){k.clipe('Idle_FoldArms_Loop',k.t+(b.phase??0),o);return {T:.45}},
  conversa(o,b,k){k.clipe('Idle_Talking_Loop',k.t+(b.phase??0),o);return {T:.40}},
  sim(o,b,k){k.clipe('Yes',b.u*k.dura('Yes'),o,false);return {T:.25}},
  viva(o,b,k){k.clipe('Celebration',(b.phase??0)+k.t,o);return {T:.25}},
  planta(o,b,k){k.clipe('Farm_PlantSeed',b.u*k.dura('Farm_PlantSeed'),o,false);return {T:.22,cabeca:true}},
  // --- On the way -------------------------------------------------------
  celular(o,b,k){k.base(o);k.poe(X,D.celular);gira(X,1,0,0,.05*sin(k.t*1.7));k.mescla(o,o,X,b.w??1);return {chave:false,livre:true,cabeca:true}},
  // Fists on the hips, for a picture.
  retrato(o,b,k){k.clipe('Idle_Loop',.4,o);k.poe(X,POSES.voaCintura);k.mescla(o,o,X,b.w??1,ACIMA);return {T:.2}},
  mascara(o,b,k){k.base(o);k.poe(X,D.mascara0);k.poe(Y,D.mascara1);k.mescla(X,X,Y,b.u);k.mescla(o,o,X,min(1,b.w??1),ACIMA);return {chave:false,cabeca:true}},
  raio(o,b,k){k.base(o);k.poe(X,POSES.olhos);k.mescla(o,o,X,.8*(b.w??1),ACIMA);return {chave:false}}
}
const MEIO=[-1,1].map(s=>Float32Array.from({length:N},(_,i)=>{const n=Object.keys(ID)[i];return n.endsWith(s<0?'_l':'_r')&&/arm|hand|index|middle|ring|pinky|thumb|clav/.test(n)?1:/spine|neck/.test(n)?.45:0}))
// The names the fight has used all along.
Object.assign(GOLPES,{kick:(o,b,k)=>b.ar?GOLPES.voadora(o,b,k):GOLPES.chute(o,b,k),spin:GOLPES.giratoria,slam:(o,b,k)=>b.side>0?GOLPES.calcanhar(o,b,k):GOLPES.martelo(o,b,k),dive:GOLPES.voadora,swat:GOLPES.gancho2,clap:GOLPES.palmas,quake:GOLPES.martelo,
  bite:GOLPES.morde,burst:GOLPES.estouro,yank:GOLPES.puxa,icar:GOLPES.puxa,whip:GOLPES.chicote,hurl:GOLPES.atira,carry:GOLPES.carrega,cast:GOLPES.tiro,hold:GOLPES.segura,hurt:GOLPES.doeu})
Object.assign(GOLPES,POSES_DINO)
// `voo`, `dash` and `escala` only tell the body how it goes: nothing to draw.
export function golpe(o,b,k){const f=GOLPES[b.kind];return f?f(o,b,k):null}
