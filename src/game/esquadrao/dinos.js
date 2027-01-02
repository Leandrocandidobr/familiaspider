// The six dino-robots, one for each of the squad, and the great one they make
// together, the Dinotitã. All of them lived in Brazil, and none is anybody
// else's: Oxalaia, Uberabatitã, a horned carnotaur, an ankylosaur, Santanaraptor
// and Tupandactylus, who flies.
//
// Every piece is one mesh with two places: where it goes in the dinosaur and
// where it goes in the giant. So they do not vanish and turn into something
// else: each piece travels from the one to the other before your eyes.
import * as T from 'three'
import {placa,tubo,chifre,bola,recorte,dois,junta,METAL,CHUMBO,ESCURO,OURO,LUZ,BRANCO} from './forma.js'

const {sin,cos,min,max,PI}=Math,Q=PI/2
const VERM=0xf01f2c,VERM2=0xa8101f,AZUL=0x2468e6,AZUL2=0x123a8c,PRETO=0x2b3040,PRETO2=0x6a7390,VERDE=0x17a552,VERDE2=0x0b5f33,ROSA=0xff35c8,ROSA2=0xa8188c,AMAR=0xffc21c,AMAR2=0xc07a08

// The joints of the giant: whose child, and where.
const TITA={quadril:[null,0,14.6,0],tronco:['quadril',0,1.5,0],cabeca:['tronco',0,9.5,.35],bracoE:['tronco',6.9,7.3,0],anteE:['bracoE',.5,-4.9,0],bracoD:['tronco',-6.9,7.3,0],anteD:['bracoD',-.5,-4.9,0],espada:['anteD',0,-5.2,.9],
  pernaE:['quadril',3.1,-1.1,0],canelaE:['pernaE',.35,-5.9,0],pernaD:['quadril',-3.1,-1.1,0],canelaD:['pernaD',-.35,-5.9,0]}
export const ALTO=31

// --- The pieces -------------------------------------------------------------------------------
// [joint of the giant, place there, joint of the dinosaur, place there, shape].
// A place: x, y, z, turned by x, y, z, and how big (one number, or three).
const olhos=(x,y,z,cor=LUZ,r=.28)=>dois(s=>bola(r,r*.72,r*1.1,cor,s*x,y,z,{brilho:1.8,n:8}))
const dentes=(x,y,z0,z1,n,pra=-1,r=.13,h=.42)=>dois(s=>Array.from({length:n},(_,i)=>chifre(r,h,BRANCO,s*x*(1-.35*i/n),y,z0+(z1-z0)*i/(n-1||1),{n:4,rx:pra<0?PI:0})))
const pata=(cor,det,h=5,garra=OURO)=>junta([placa(1.5,h*.46,1.9,cor,0,-h*.20,0,{tx:1.15,tz:1.25}),tubo(.62,.62,1.7,CHUMBO,0,-h*.44,0,{rz:Q}),placa(1.05,h*.40,1.25,METAL,0,-h*.66,-.15,{tx:1.1}),placa(1.5,.62,2.5,det,0,-h+.31,.55),...[-.45,0,.45].map(x=>chifre(.22,.95,garra,x,-h+.28,2.05,{rx:Q,n:5}))])
const GENTE={
  // José's: the spinosaur with the great sail. The chest, the waist and, out of its tail, the sword.
  vermelho:{nome:'Oxalaia',corpo:5.6,passo:.9,juntas:{corpo:[null,0,5.6,0],pescoco:['corpo',0,1.2,4.2],cabeca:['pescoco',0,1.5,2.2],boca:['cabeca',0,-.45,-.4],rabo:['corpo',0,.3,-4.2],rabo2:['rabo',0,0,-4.4],pataE:['corpo',2.2,-.2,-1.2],pataD:['corpo',-2.2,-.2,-1.2]},pecas:[
    ['tronco',[0,5.5,0],'corpo',[0,.4,1.6,Q,0,0,.52,.78,.74],()=>junta([
      placa(10.2,6.2,5.6,VERM,0,0,0,{tx:1.1,c:.7}),placa(10.9,1.1,5.9,VERM2,0,2.75,0,{c:.3}),...dois(s=>[placa(3.2,3.1,.9,VERM,s*3.25,.9,2.85,{rx:-.10,c:.35,tx:1.1}),placa(2.3,.34,1.1,OURO,s*3.25,-.95,2.95),placa(.32,2.1,.3,ESCURO,s*1.55,.9,3.06),tubo(.95,.95,.6,CHUMBO,s*5.4,1.6,0,{rz:Q,n:16}),placa(1.2,3.4,.5,VERM2,s*3.4,-.4,-2.95)]),
      placa(3.6,2.2,.8,ESCURO,0,-2.2,2.7),...[-.5,.15,.8].map(y=>placa(2.9,.22,.3,METAL,0,-2.3+y,3.12))])],
    ['tronco',[0,1.0,0],'corpo',[0,.2,-2.2,Q,0,0,.74,.9,.86],()=>junta([placa(5.4,3.4,4.0,CHUMBO,0,0,0,{tx:1.3,c:.5}),...[-1,0,1].map(i=>placa(5.9,.42,4.3,VERM2,0,i*1.02,0,{c:.14})),...dois(s=>tubo(.42,.42,3.2,METAL,s*2.2,0,2.0,{n:10}))])],
    ['quadril',[0,0,0],'corpo',[0,.5,-3.9,Q,0,0,.62,.9,.84],()=>junta([placa(7.4,2.8,4.8,VERM,0,0,0,{c:.5}),placa(2.9,2.2,1.0,OURO,0,.1,2.5,{c:.4}),bola(.72,.72,.42,LUZ,0,.12,3.05,{brilho:1.7}),placa(7.8,.5,5.1,VERM2,0,1.25,0,{c:.15}),...dois(s=>placa(.9,1.5,.4,ESCURO,s*2.5,-.05,2.45))])],
    // The head, which is the face on the giant's chest.
    ['tronco',[0,8.0,4.1,1.30,0,0,.98],'cabeca',[0,0,0],()=>junta([placa(2.7,2.0,3.2,VERM,0,.25,.2,{tx:.72,tz:.8,c:.34}),placa(1.75,1.05,4.9,VERM,0,-.05,3.5,{tx:.7,c:.26}),placa(1.35,.34,1.1,VERM2,0,.55,5.35),recorte([[-1.2,0],[1.4,0],[.9,.95],[-.5,1.15]],.34,OURO,0,1.15,1.0,{ry:-Q}),...dois(s=>[placa(.5,.5,1.8,OURO,s*1.18,.88,1.15,{rx:.16,c:.12}),placa(.2,.42,2.2,ESCURO,s*.86,-.02,3.5)]),...olhos(1.16,.52,1.3),...dentes(.72,-.72,1.6,5.5,6)])],
    ['tronco',[0,8.0,4.1,1.30,0,0,.98],'boca',[0,.45,.4],()=>junta([placa(1.6,.62,5.6,VERM2,0,-1.05,2.6,{tz:.97,c:.2}),placa(1.1,.3,4.2,ESCURO,0,-.74,2.9),...dentes(.62,-.62,2.0,5.2,5,1)])],
    ['tronco',[0,7.2,-3.0,.5,0,0,.72],'pescoco',[0,.2,.4,.7,0,0],()=>junta([placa(2.3,2.3,3.6,VERM,0,0,0,{c:.4}),...[-1,0,1].map(i=>placa(2.6,2.5,.42,CHUMBO,0,0,i*1.05,{c:.18}))])],
    // The sail: a fan of gold blades.
    ['tronco',[0,8.6,-4.3,0,Q,0,.62],'corpo',[0,2.0,-.6,0,-Q,0],()=>junta([...Array.from({length:9},(_,i)=>{const k=(i-4)/4,h=5.6*(1-.62*k*k);return [recorte([[-.42,0],[.42,0],[.26,h],[-.06,h+.5]],.26,i%2?OURO:0xff8a1f,k*4.4,0,0,{rz:-k*.34}),placa(.14,h*.8,.4,VERM2,k*4.4+Math.sin(k*.34)*h*.45,h*.45,0,{rz:-k*.34})]}),placa(9.4,.8,1.0,VERM2,0,0,0)])],
    ['quadril',[0,-2.4,2.3,-.08,0,0],'rabo',[0,0,-2.0,-Q,0,0,1,1.25,1],()=>junta([placa(2.9,3.6,1.5,VERM,0,0,0,{tx:1.25,c:.34}),placa(1.5,2.6,.5,OURO,0,.1,.72,{tx:1.3,c:.16}),placa(.5,1.5,.6,ESCURO,0,.1,.86)])],
    // The sword, in the dinosaur a tail.
    ['espada',[0,0,0],'rabo2',[0,0,1.6,0,PI,0,.9,.9,.62],()=>junta([tubo(.46,.46,3.6,ESCURO,0,0,.2,{rx:Q,n:10}),...[-1,0,1].map(i=>tubo(.56,.56,.3,OURO,0,0,.2+i*1.1,{rx:Q,n:10})),placa(1.3,4.6,1.1,VERM,0,0,2.4,{c:.4}),...dois(s=>placa(.9,1.2,2.0,OURO,0,s*2.3,2.9,{rx:s*.42})),bola(.8,.8,.55,LUZ,0,0,2.5,{brilho:1.7}),recorte([[0,-1.15],[12.6,-.95],[14.9,.9],[12.0,1.05],[0,1.05]],.46,METAL,0,0,3.0,{ry:-Q}),recorte([[0,.55],[11.4,.55],[13.6,.95],[12.0,1.22],[0,1.22]],.60,LUZ,0,.05,3.0,{ry:-Q,brilho:1.35}),...[0,1,2,3].map(i=>placa(.56,.3,1.5,VERM2,0,-.35,4.6+i*2.2,{rx:.5}))])],
    ...[1,-1].map(s=>['quadril',[s*4.35,-1.0,0,0,0,s*.10,.84],s>0?'pataE':'pataD',[0,0,0],()=>pata(VERM,VERM2,5.4)])
  ]},
  // Juan's: the long neck. The left leg.
  azul:{nome:'Uberabatitã',corpo:6.6,passo:.62,quatro:true,juntas:{corpo:[null,0,6.6,0],pescoco:['corpo',0,1.4,3.6],pescoco2:['pescoco',0,3.2,1.2],cabeca:['pescoco2',0,3.4,.6],rabo:['corpo',0,.2,-3.8],rabo2:['rabo',0,0,-3.6],pataE:['corpo',1.9,-1.0,2.3],pataD:['corpo',-1.9,-1.0,2.3],trasE:['corpo',1.9,-1.0,-2.4],trasD:['corpo',-1.9,-1.0,-2.4]},pecas:perna(1,AZUL,AZUL2,LUZ,{
    cabeca:()=>junta([placa(1.9,1.5,2.4,AZUL,0,.2,.2,{tx:.75,c:.34}),placa(1.5,.9,1.9,AZUL2,0,-.1,1.9,{c:.28}),placa(.9,.6,1.3,METAL,0,1.05,.2,{tx:.5,tz:.6}),...olhos(.86,.35,.9),placa(1.3,.16,1.5,ESCURO,0,-.3,2.0)]),
    dorso:()=>junta([placa(3.7,1.0,1.1,AZUL2,0,2.1,0,{c:.24}),placa(3.0,1.0,1.1,METAL,0,.55,.05,{c:.24}),placa(3.7,1.0,1.1,AZUL2,0,-1.0,0,{c:.24}),placa(.5,4.6,1.3,LUZ,0,.4,.16,{brilho:.9,c:.12})]),
    ponta:()=>junta([placa(1.3,3.8,1.1,AZUL,0,0,0,{tx:.5,tz:.5,c:.24}),placa(.5,2.6,1.3,METAL,0,-.3,0,{tx:.5,tz:.5})])
  })},
  // Leandro's: the armoured one. The right leg.
  verde:{nome:'Anquilossauro',corpo:4.1,passo:.75,quatro:true,juntas:{corpo:[null,0,4.1,0],pescoco:['corpo',0,.2,3.6],pescoco2:['pescoco',0,0,.7],cabeca:['pescoco2',0,0,.9],rabo:['corpo',0,0,-3.8],rabo2:['rabo',0,0,-3.3],pataE:['corpo',2.4,-.7,2.1],pataD:['corpo',-2.4,-.7,2.1],trasE:['corpo',2.4,-.7,-2.2],trasD:['corpo',-2.4,-.7,-2.2]},baixo:true,pecas:perna(-1,VERDE,VERDE2,OURO,{
    cabeca:()=>junta([placa(2.5,1.5,2.5,VERDE,0,.1,.3,{tx:.72,c:.36}),placa(1.8,.9,1.2,OURO,0,-.2,1.8,{c:.28}),...dois(s=>[chifre(.34,1.3,OURO,s*1.25,.55,-.5,{rz:-s*1.15,rx:-.3}),placa(.4,.3,1.1,VERDE2,s*.75,.72,.8)]),...olhos(1.0,.3,1.15)]),
    dorso:()=>junta([placa(4.0,5.2,.9,VERDE2,0,.5,0,{c:.36}),...[-1.25,0,1.25].flatMap(x=>[1.9,.5,-.9].map(y=>chifre(.52,1.25,OURO,x,y+(x?0:.35),.95,{rx:Q,n:4}))),...dois(s=>[2.2,.6,-1.0].map(y=>chifre(.36,1.3,METAL,s*2.25,y,.1,{rz:-s*Q,n:4})))]),
    ponta:()=>junta([tubo(.5,.5,2.6,CHUMBO,0,-.7,0,{n:8}),bola(1.45,1.1,1.1,OURO,0,1.2,0,{n:8}),...dois(s=>chifre(.42,1.1,VERDE2,s*1.45,1.2,0,{rz:-s*Q,n:4}))])
  })},
  // Valdeir's: the one with horns. The arm that holds the sword.
  preto:{nome:'Carnotauro',corpo:5.0,passo:1.05,juntas:bipede(5.0,1.5),pecas:braco(-1,PRETO,PRETO2,OURO,{
    cabeca:()=>junta([placa(2.9,2.5,2.9,PRETO,0,.3,.2,{tx:.84,c:.40}),placa(2.1,1.35,2.1,PRETO2,0,.1,2.2,{tx:.8,c:.30}),...dois(s=>[chifre(.50,2.5,OURO,s*1.35,1.95,.5,{rz:-s*.72,rx:.22,n:6}),placa(.7,.42,1.7,OURO,s*.98,1.12,1.25,{rx:.18,c:.14})]),...olhos(1.30,.55,1.4,0xff5a3c),...dentes(.86,-.66,1.7,3.0,3),placa(.5,.28,2.2,OURO,0,1.42,1.5,{rx:.14})]),
    boca:()=>junta([placa(2.0,.66,3.2,PRETO2,0,-1.05,1.5,{c:.22}),...dentes(.78,-.58,1.9,2.9,3,1)]),
    dorso:()=>junta([...[2,1,0,-1,-2].map(i=>chifre(.42,1.1,OURO,0,i*.95,-.2,{rx:-Q,n:4})),placa(1.0,5.2,.6,PRETO2,0,0,.2,{c:.2})])
  })},
  // Kira's: quick, with feathers. The arm whose fist is a mouth that shoots.
  amarelo:{nome:'Santanaraptor',corpo:4.5,passo:1.5,juntas:bipede(4.5,2.1),pecas:braco(1,AMAR,AMAR2,LUZ,{
    cabeca:()=>junta([placa(2.1,1.7,2.3,AMAR,0,.2,.1,{tx:.74,c:.32}),placa(1.35,.95,2.8,AMAR,0,0,2.1,{tx:.72,c:.24}),...[-1,0,1].map(i=>recorte([[0,0],[.5,0],[1.5,1.7],[.9,1.5]],.18,i?METAL:LUZ,i*.55,.85,-.2,{ry:Q,rz:0,brilho:i?0:.8})),...olhos(.92,.42,.9,0x49ffb0),...dentes(.58,-.52,1.2,3.1,4),placa(.3,.2,2.4,AMAR2,0,.62,2.0)]),
    boca:()=>junta([placa(1.25,.5,3.5,AMAR2,0,-.82,1.55,{c:.16}),...dentes(.5,-.46,1.6,2.9,4,1,.1,.32)]),
    dorso:()=>junta([...[2,1,0,-1,-2].map(i=>recorte([[-.3,0],[.3,0],[-.5,1.9]],.18,i%2?METAL:LUZ,0,i*.95,-.1,{ry:Q,rz:0,brilho:i%2?0:.7})),placa(.9,5.0,.5,AMAR2,0,0,.15,{c:.18})])
  })},
  // Bruna's: the one that flies, with the tallest crest of all. The wings, and the giant's helmet.
  rosa:{nome:'Tupandactylus',corpo:0,passo:.8,voa:true,juntas:{corpo:[null,0,0,0],pescoco:['corpo',0,.5,2.6],cabeca:['pescoco',0,1.0,1.9],boca:['cabeca',0,-.3,0],asaE:['corpo',1.5,.6,.8],asaE2:['asaE',6.2,0,0],asaD:['corpo',-1.5,.6,.8],asaD2:['asaD',-6.2,0,0],pataE:['corpo',.9,-.4,-2.4],pataD:['corpo',-.9,-.4,-2.4]},pecas:[
    ['tronco',[0,5.4,-3.9],'corpo',[0,0,0,Q,0,0],()=>junta([placa(4.4,5.4,2.4,ROSA,0,0,0,{c:.5,tx:1.1}),placa(2.0,4.2,.6,ROSA2,0,0,-1.3,{c:.2}),...dois(s=>[tubo(.86,.62,1.4,CHUMBO,s*1.25,-3.0,0,{n:14}),tubo(.60,.60,.3,LUZ,s*1.25,-3.65,0,{n:14,brilho:1.8}),tubo(.9,.9,.34,BRANCO,s*1.25,-2.5,0,{n:14})])])],
    ...[1,-1].flatMap(s=>[
      ['tronco',[s*2.6,7.4,-4.3,0,s*.28,s*.42],s>0?'asaE':'asaD',[0,0,0,-Q,0,0],()=>junta([tubo(.44,.34,6.6,BRANCO,s*3.1,.9,0,{rz:Q,n:8}),recorte([[0,1.0],[6.3,1.2],[6.3,-2.6],[3.4,-3.3],[0,-3.0]].map(([x,y])=>[s*x,y]),.24,ROSA,0,0,0),...[1.6,3.3,5.0].map(x=>placa(.20,3.6,.42,ROSA2,s*x,-1.0,0)),placa(1.2,1.5,1.2,CHUMBO,0,.6,0,{c:.3})])],
      ['tronco',[s*8.1,10.1,-5.6,0,s*.45,s*.74],s>0?'asaE2':'asaD2',[0,0,0,-Q,0,0],()=>junta([tubo(.34,.12,8.2,BRANCO,s*3.9,1.0,0,{rz:-s*Q+.06*s,n:8}),recorte([[0,1.1],[8.1,1.3],[4.4,-1.7],[2.0,-1.9],[0,-2.5]].map(([x,y])=>[s*x,y]),.2,ROSA,0,0,0),recorte([[2.4,.5],[7.0,1.0],[4.2,-1.0],[2.4,-1.3]].map(([x,y])=>[s*x,y]),.3,BRANCO,0,0,0),...[0,1,2].map(i=>chifre(.17,1.0,OURO,s*(.2+i*.4),1.7,.1,{n:4}))])],
      ['tronco',[s*1.3,1.5,-3.6],s>0?'pataE':'pataD',[0,0,0,-Q*.9,0,0],()=>junta([tubo(.3,.22,2.6,METAL,0,-1.2,0,{n:8}),...[-.3,0,.3].map(x=>chifre(.13,.8,OURO,x,-2.7,0,{rx:PI,n:4}))])]
    ]),
    ['tronco',[0,8.6,-3.4,0,0,0,.8],'pescoco',[0,.3,.8,-.5,0,0],()=>junta([placa(1.5,1.5,3.4,ROSA,0,0,0,{c:.3}),...[-.9,.2].map(z=>placa(1.75,1.7,.36,CHUMBO,0,0,z,{c:.14}))])],
    // The crest: on the giant, the plume of its helmet.
    ['cabeca',[0,2.5,-.5,0,0,0,.62],'cabeca',[0,.9,.1],()=>junta([recorte([[2.1,-.5],[1.5,1.6],[-.6,4.9],[-3.3,5.6],[-2.6,2.7],[-3.4,.6],[-1.6,-.3]],.42,0xffd23c,0,0,0,{ry:-Q}),recorte([[1.3,.2],[.9,1.5],[-.6,3.9],[-2.3,4.5],[-1.8,2.3],[-2.2,.9],[-1.0,.3]],.60,0xff5fb0,0,0,0,{ry:-Q}),recorte([[1.6,1.9],[-.2,4.9],[-.5,4.6],[1.2,1.6]],.66,BRANCO,0,0,0,{ry:-Q})])],
    ['cabeca',[0,2.3,.9,-.5,0,0,.4],'cabeca',[0,0,0],()=>junta([placa(1.6,1.5,2.0,ROSA,0,.2,0,{tx:.7,c:.3}),placa(.9,.8,3.9,BRANCO,0,-.02,2.6,{tx:.5,tz:.96,c:.2}),...olhos(.74,.42,.5)])],
    ['tronco',[0,8.9,-3.9,.4,0,0,.5],'boca',[0,0,0],()=>placa(.8,.36,3.9,0xffd9a0,0,-.35,2.4,{c:.12})]
  ]}
}
// A leg of the giant, out of one that goes on four: the calf is its body, the foot its chest, the knee its face.
function perna(s,cor,cor2,luz,{cabeca,dorso,ponta}){
  const P=s>0?'pernaE':'pernaD',C=s>0?'canelaE':'canelaD'
  return [
    [P,[0,-2.7,0],'corpo',[0,.1,-2.4,Q,0,0,1.06,.66,.98],()=>junta([placa(3.7,4.6,4.0,METAL,0,0,0,{tx:1.14,c:.5}),placa(4.1,1.7,4.3,cor,0,1.2,0,{c:.34}),...dois(t=>placa(.3,2.2,2.0,CHUMBO,t*1.86,-.9,0)),tubo(1.15,1.15,4.1,CHUMBO,0,-2.9,0,{rz:Q,n:16}),tubo(.66,.66,4.5,OURO,0,-2.9,0,{rz:Q,n:12})])],
    [C,[0,-2.9,0],'corpo',[0,0,.9,Q,0,0,.92,.86,.82],()=>junta([placa(4.5,5.2,4.9,cor,0,0,0,{tx:.84,tz:.84,c:.6}),placa(4.8,.7,5.2,cor2,0,-2.0,0,{c:.24}),...dois(t=>[placa(.5,2.9,2.4,cor2,t*2.2,.1,-.2,{c:.2}),placa(.56,1.9,.5,luz,t*2.28,.2,-.2,{brilho:1.1,c:.1})]),placa(2.4,3.4,.5,CHUMBO,0,0,-2.4)])],
    [C,[0,-6.3,.9],'corpo',[0,.2,3.2,-.16,0,0,.8,1.25,.34],()=>junta([placa(4.9,1.6,7.4,cor,0,.2,.2,{tx:.84,tz:.80,c:.44}),placa(5.2,.62,7.9,ESCURO,0,-.72,.2,{c:.2}),...[-1.4,0,1.4].map(x=>placa(1.05,1.0,1.9,cor2,x,-.1,3.5,{tz:.7,c:.24})),tubo(1.2,1.2,3.4,CHUMBO,0,1.0,-1.4,{rz:Q,n:14}),placa(2.0,.4,2.2,METAL,0,1.05,1.2,{rx:.22})])],
    [C,[0,.25,2.35,.18,0,0,s>0?.92:.84],'cabeca',[0,0,0],cabeca],
    [C,[0,-2.9,2.35,0,0,0,.84],'corpo',[0,s>0?2.0:1.75,.2,-Q,0,0],dorso],
    ...[['pescoco',-1.9,1.5],['pescoco2',-4.1,1.5]].map(([j,y,h],i)=>[C,[s*2.35,y,-1.1,0,0,0,.62],j,s>0?[0,1.5,.5,.36-.2*i,0,0]:[0,0,.1,Q,0,0,.8,.45,.8],()=>junta([placa(1.9,3.5,2.0,cor,0,0,0,{tx:.86,tz:.86,c:.36}),...[-1,0,1].map(k=>placa(2.1,.4,2.2,CHUMBO,0,k*1.1,0,{c:.14,tx:.96}))])]),
    [C,[0,-1.6,-2.9,.05,0,0,.86],'rabo',[0,0,-1.8,-Q,0,0],()=>junta([placa(1.9,3.9,1.7,cor,0,0,0,{tx:.72,tz:.72,c:.34}),...[-1,0,1].map(k=>placa(2.0-.2*k,.36,1.8-.18*k,cor2,0,k*1.2,0,{c:.1}))])],
    [C,[0,-4.6,-2.9,PI,0,0,.8],'rabo2',[0,0,-1.7,-Q,0,0],ponta],
    ...[['pataE',1,1],['pataD',-1,1],['trasE',1,-1],['trasD',-1,-1]].map(([j,a,b])=>[a*s>0?C:P,a*s>0?[s*2.5,-3.2+b*1.5,1.6,0,0,0,.52]:[a*1.95,-2.2+b*.9,1.4,0,0,0,.5],j,[0,0,0,0,0,0,1,s>0?1.14:.68,1],()=>junta([placa(1.7,2.3,2.0,cor,0,-.9,0,{tx:1.1,c:.36}),tubo(.66,.66,1.8,CHUMBO,0,-2.1,0,{rz:Q}),placa(1.35,2.2,1.5,METAL,0,-3.3,0,{c:.26}),placa(1.8,.7,2.2,cor2,0,-4.65,.15,{c:.2})])])
  ]
}
function bipede(h,pescoco){return {corpo:[null,0,h,0],pescoco:['corpo',0,.6,2.4],cabeca:['pescoco',0,pescoco*.8,pescoco*.62],boca:['cabeca',0,-.3,-.2],rabo:['corpo',0,.3,-2.6],rabo2:['rabo',0,0,-3.3],pataE:['corpo',1.45,0,-.6],pataD:['corpo',-1.45,0,-.6],maoE:['corpo',1.3,-.3,2.2],maoD:['corpo',-1.3,-.3,2.2]}}
// An arm of the giant, out of one that goes on two: the forearm is its body; one wears its face on the shoulder, the other on the fist.
function braco(s,cor,cor2,luz,{cabeca,boca,dorso}){
  const B=s>0?'bracoE':'bracoD',A=s>0?'anteE':'anteD',punho=s>0,h=punho?4.5:5
  return [
    [B,[0,.3,0],'corpo',[0,.2,1.5,Q,0,0,.62,.66,.66],()=>junta([placa(4.5,4.2,4.9,cor,0,0,0,{tx:.9,tz:.88,c:.7}),placa(4.8,.7,5.1,cor2,0,-1.2,0,{c:.24}),...dois(t=>placa(.5,1.6,2.6,luz,t*2.3,.2,0,{brilho:luz===LUZ?1:0,c:.14}))])],
    [B,[.25*s,-3.2,0],'corpo',[0,.2,-.4,Q,0,0,1.0,.8,1.0],()=>junta([tubo(1.25,1.35,3.4,METAL,0,0,0,{n:14}),...[-1,0,1].map(k=>tubo(1.5,1.5,.34,CHUMBO,0,k*.9,0,{n:14})),tubo(.95,.95,3.0,CHUMBO,0,-1.9,0,{rz:Q,n:14})])],
    [A,[0,-2.5,0],'corpo',[0,.1,-1.6,Q,0,0,.72,.72,.74],()=>junta([placa(3.7,4.6,4.0,cor,0,0,0,{tx:.86,tz:.86,c:.56}),placa(4.0,.7,4.3,cor2,0,-1.9,0,{c:.24}),placa(1.9,2.6,.6,METAL,0,.1,1.95,{c:.2}),placa(.5,1.9,.5,luz,0,.1,2.3,{brilho:luz===LUZ?1.2:.2,c:.1})])],
    punho?[A,[0,-5.1,0,Q,0,0,1.18],'cabeca',[0,0,0],cabeca]:[B,[s*.9,2.6,.3,-.30,s*.95,0,1.06],'cabeca',[0,0,0],cabeca],
    punho?[A,[0,-5.1,0,Q,0,0,1.18],'boca',[0,.3,.2],boca]:[B,[s*.9,2.6,.3,-.30,s*.95,0,1.06],'boca',[0,.3,.2],boca],
    // (The hand of the one that holds the sword: put away inside the dinosaur.)
    ...(punho?[]:[[A,[0,-5.3,.2],'corpo',[0,0,0,0,0,0,.2],()=>junta([placa(2.5,1.9,2.7,ESCURO,0,0,0,{c:.44}),...[-.85,-.28,.28,.85].map(x=>placa(.5,1.1,.9,METAL,x,-.35,1.25,{c:.16})),placa(2.0,.5,2.0,OURO,0,.95,0)])]]),
    [B,[s*.6,-2.6,-1.5,.1,0,0,.66],'pescoco',[0,.9,.5,.5,0,0],()=>junta([placa(1.7,2.9,1.8,cor,0,0,0,{c:.34}),...[-.8,.3].map(y=>placa(1.95,.36,2.0,CHUMBO,0,y,0,{c:.14}))])],
    [A,[0,-2.3,-1.9,0,0,0,.8],'corpo',[0,1.35,-.4,Q,0,0,.9],dorso],
    [A,[s*2.0,-1.7,-.3,.06,0,0,.72],'rabo',[0,0,-1.6,-Q,0,0],()=>junta([placa(1.5,3.6,1.5,cor,0,0,0,{tx:.7,tz:.7,c:.3}),...[-.9,.2,1.1].map(y=>placa(1.5-.16*y,.3,1.5-.16*y,cor2,0,y,0,{c:.1}))])],
    [A,[s*2.0,-3.6,-.3,PI,0,0,.72],'rabo2',[0,0,-1.9,-Q,0,0],()=>junta([placa(1.0,4.2,1.0,cor,0,0,0,{tx:.24,tz:.24,c:.2}),placa(.34,2.8,1.2,luz,0,-.4,0,{tx:.3,tz:.3,brilho:luz===LUZ?.8:0})])],
    ...[1,-1].map(t=>[A,[t*1.75,-1.2,.8,-.06,0,0,.56],t>0?'pataE':'pataD',[0,0,0],()=>pata(cor,cor2,h)]),
    ...[1,-1].map(t=>[A,[t*1.5,-4.1,1.3,.3,0,0,.6],t>0?'maoE':'maoD',[0,0,0,-.7,0,0,punho?1:.62],()=>junta([placa(.6,1.7,.7,cor2,0,-.7,0,{c:.16}),placa(.5,1.2,.55,METAL,0,-1.8,.3,{rx:-.6}),...[-.16,.16].map(x=>chifre(.13,.8,OURO,x,-2.4,.7,{rx:PI-.7,n:4}))])])
  ]
}
// What belongs to the giant alone, and comes out at the end: [joint, place, shape].
const SO_DELE=[
  ['cabeca',[0,0,0],()=>junta([placa(3.1,3.2,3.3,METAL,0,1.6,0,{tx:.92,c:.5}),placa(3.6,1.5,3.7,VERM,0,2.7,-.1,{tx:.86,tz:.86,c:.44}),placa(2.7,.95,.5,ESCURO,0,1.9,1.6,{c:.16}),...dois(s=>[placa(1.0,.42,.4,LUZ,s*.66,1.92,1.82,{brilho:2,rz:s*.2,c:.1}),placa(.6,2.3,2.2,VERM2,s*1.8,1.5,-.1,{c:.22}),tubo(.5,.5,.5,OURO,s*2.05,1.7,.1,{rz:Q,n:12}),recorte([[0,0],[.7,0],[2.5,2.9],[2.0,3.0]].map(([x,y])=>[s*x,y]),.34,OURO,s*.28,2.75,1.72)]),placa(1.5,1.2,.7,METAL,0,.75,1.6,{tx:1.1,c:.24}),placa(1.0,.14,.2,ESCURO,0,.85,1.98),placa(1.0,.14,.2,ESCURO,0,.5,1.96),placa(.8,1.1,.7,OURO,0,3.05,1.75,{c:.22}),bola(.3,.3,.2,0xff4a5a,0,3.05,2.14,{brilho:1.6,n:8}),tubo(1.0,1.2,1.4,CHUMBO,0,-.3,0,{n:12})])],
  ['tronco',[0,8.9,0],()=>junta([placa(5.0,1.0,3.6,OURO,0,0,.4,{tx:.8,c:.3}),...dois(s=>placa(3.4,1.0,2.6,VERM2,s*3.6,-.1,0,{rz:-s*.18,c:.3}))])]
]

// --- Put together ------------------------------------------------------------------------------
const LUGAR=([x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx],out=new T.Matrix4())=>out.compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz))
function esqueleto(def){
  const raiz=new T.Object3D(),j={};for(const [id,[pai,x,y,z]] of Object.entries(def)){const o=new T.Object3D();o.position.set(x,y,z);(pai?j[pai]:raiz).add(o);j[id]=o}
  return {raiz,j}
}
const suave=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
export const DINOS=Object.fromEntries(Object.entries(GENTE).map(([cor,g])=>[cor,{nome:g.nome,voa:!!g.voa}]))

export function dinotita(material,{sombra=true}={}){
  const grupo=new T.Group();grupo.name='Dinotitã'
  const malha=g=>{const m=new T.Mesh(g,material);m.castShadow=sombra;m.receiveShadow=true;m.frustumCulled=false;m.userData.dynamic=true;m.matrixAutoUpdate=false;m.visible=false;grupo.add(m);return m}
  const tita=esqueleto(TITA),a=new T.Vector3(),b=new T.Vector3(),qa=new T.Quaternion(),qb=new T.Quaternion(),sa=new T.Vector3(),sb=new T.Vector3(),m1=new T.Matrix4(),m2=new T.Matrix4()
  const pecas=[],dinos={}
  let vez=0
  for(const [cor,g] of Object.entries(GENTE)){
    const e=esqueleto(g.juntas);dinos[cor]={cor,nome:g.nome,g,...e,t:vez*.37,anda:0,boca:0,asa:1,visivel:false,peca:[]};vez++
    for(const [pivo,la,junta_,aqui,faz] of g.pecas){const p={cor,pivo,R:LUGAR(la),junta:junta_,D:LUGAR(aqui),geo:faz(),m:null,atraso:pecas.length%7*.05};p.m=malha(p.geo);pecas.push(p);dinos[cor].peca.push(p)}
  }
  const extras=SO_DELE.map(([pivo,la,faz])=>({pivo,R:LUGAR(la),geo:faz()}))
  // The giant, for the fight: one mesh to each joint.
  const inteiro={}
  function solda(){
    for(const pivo of Object.keys(TITA)){const l=[];for(const p of [...pecas,...extras])if(p.pivo===pivo)l.push(p.geo.clone().applyMatrix4(p.R));if(l.length)inteiro[pivo]=malha(junta(l))}
    // (A piece turned inside out by no scale: none is mirrored.)
  }
  // `modo`: 'nada', 'dinos' (each on its own), 'une' (k, 0 to 1) or 'tita'.
  let modo='nada',k=0
  const anima=(d,dt)=>{
    d.t+=dt*(d.anda?d.g.passo*6.2*d.anda:1.1);const j=d.j,f=d.t,an=d.anda,s=sin(f),c=cos(f)
    if(d.g.voa){const bate=sin(f*1.0)*.5*d.asa;j.asaE.rotation.z=bate;j.asaD.rotation.z=-bate;j.asaE2.rotation.z=bate*.8-.1;j.asaD2.rotation.z=-bate*.8+.1;j.corpo.position.y=-bate*.9;j.corpo.rotation.x=.05;j.cabeca.rotation.x=.1+.06*sin(f*.5)}
    else{
      const A=.62*an;j.pataE.rotation.x=s*A;j.pataD.rotation.x=-s*A;if(j.trasE){j.trasE.rotation.x=-s*A;j.trasD.rotation.x=s*A}
      j.corpo.position.y=d.g.corpo+(an?Math.abs(c)*.28*an:.07*sin(f));j.corpo.rotation.z=s*.035*an
      j.rabo.rotation.y=sin(f*.5)*(.16+.1*an);j.rabo2.rotation.y=sin(f*.5-.8)*(.24+.1*an);j.pescoco.rotation.y=sin(f*.33)*.12*(1-an);j.cabeca.rotation.y=sin(f*.33+.5)*.2*(1-an);j.cabeca.rotation.x=d.boca*-.34
    }
    if(j.boca)j.boca.rotation.x=.06+d.boca*.62
  }
  const api={grupo,tita,dinos,pecas,inteiro,ALTO,
    get modo(){return modo},
    poe(m){
      modo=m;if(m==='tita'&&!Object.keys(inteiro).length)solda()
      for(const p of pecas)p.m.visible=m==='une';for(const o of Object.values(inteiro))o.visible=m==='tita';if(m!=='tita'&&!api.ex){api.ex=extras.map(x=>({...x,m:malha(x.geo)}))}for(const x of api.ex??[])x.m.visible=m==='une'
    },
    // How far along the union is.
    une(x){k=x},
    passo(dt){
      if(modo==='nada')return
      tita.raiz.updateMatrixWorld(true)
      if(modo==='tita'){for(const [pivo,m] of Object.entries(inteiro)){m.matrix.copy(tita.j[pivo].matrixWorld);m.matrixWorldNeedsUpdate=true}return}
      for(const d of Object.values(dinos)){
        const ve=d.visivel||modo==='une';if(!ve){for(const p of d.peca)p.m.visible=false;continue}
        anima(d,dt);d.raiz.updateMatrixWorld(true)
        for(const p of d.peca){
          p.m.visible=true;m1.multiplyMatrices(d.j[p.junta].matrixWorld,p.D)
          const u=modo==='une'?suave((k*1.45-p.atraso)/1.0):0
          if(u>0){m2.multiplyMatrices(tita.j[p.pivo].matrixWorld,p.R);m1.decompose(a,qa,sa);m2.decompose(b,qb,sb);a.lerp(b,u);a.y+=sin(u*PI)*3;qa.slerp(qb,u);sa.lerp(sb,u);m1.compose(a,qa,sa)}
          p.m.matrix.copy(m1);p.m.matrixWorldNeedsUpdate=true
        }
      }
      for(const x of api.ex??[]){const u=max(.001,suave((k-.72)/.28));m2.multiplyMatrices(tita.j[x.pivo].matrixWorld,x.R);m2.decompose(b,qb,sb);b.y-=(1-u)*2;x.m.matrix.compose(b,qb,sb.multiplyScalar(u));x.m.matrixWorldNeedsUpdate=true}
    },
    some(){api.poe('nada');for(const p of pecas)p.m.visible=false}
  }
  void min;return api
}
