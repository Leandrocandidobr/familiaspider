// Cars that get up. Each is some thirty pieces, and every piece knows two
// places: one on the car, one on the robot. Between the two it flies its own
// way, in its own time. One skin holds them all, a bone to a piece.
//
// The two of the family: Brasa, the red and blue rescue jeep, that is a great
// fireman when it stands; and Canarinho, the yellow and green buggy, that is a
// bird. Both were drawn for this game.
import * as T from 'three'
import {forma} from './feitio.js'
import {obra,solta} from './bichario.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {leve} from '../leve.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,abs,min,max,PI,round}=Math,clamp=(x,a,b)=>max(a,min(b,x)),suave=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
// A box with its edges cut.
export function bisel(w,h,d,c=.06){
  c=min(c,w*.49,h*.49,d*.49);const X=w/2,Y=h/2,Z=d/2,P=[],N=[],a=V(),b=V(),n=V(),m=V()
  const face=(...q)=>{a.subVectors(q[1],q[0]);b.subVectors(q[2],q[0]);n.crossVectors(a,b).normalize();m.set(0,0,0);for(const p of q)m.add(p);if(n.dot(m)<0){q.reverse();n.negate()}for(const i of q.length===4?[0,1,2,0,2,3]:[0,1,2]){P.push(q[i].x,q[i].y,q[i].z);N.push(n.x,n.y,n.z)}}
  const p=(x,y,z,k)=>V(x*(X-(k===0?0:c)),y*(Y-(k===1?0:c)),z*(Z-(k===2?0:c))),S=[-1,1]
  for(const s of S){face(p(s,-1,-1,0),p(s,1,-1,0),p(s,1,1,0),p(s,-1,1,0));face(p(-1,s,-1,1),p(1,s,-1,1),p(1,s,1,1),p(-1,s,1,1));face(p(-1,-1,s,2),p(1,-1,s,2),p(1,1,s,2),p(-1,1,s,2))}
  for(const s of S)for(const t of S){face(p(s,t,-1,0),p(s,t,1,0),p(s,t,1,1),p(s,t,-1,1));face(p(s,-1,t,0),p(s,1,t,0),p(s,1,t,2),p(s,-1,t,2));face(p(-1,s,t,1),p(1,s,t,1),p(1,s,t,2),p(-1,s,t,2));for(const r of S)face(p(s,t,r,0),p(s,t,r,1),p(s,t,r,2))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g
}
// (With fewer sides on a weak phone.)
const q_=l=>leve?max(6,round(l*.6)):l,cil=(r0,r1,h,l=16)=>new T.CylinderGeometry(r1,r0,h,q_(l),1),bola=(r,l=14)=>new T.SphereGeometry(r,q_(l),round(q_(l)*.7)),aro=(r,f,l=22)=>new T.TorusGeometry(r,f,leve?5:8,q_(l)),bloco=(w,h,d,c)=>leve?new T.BoxGeometry(w,h,d):bisel(w,h,d,c)
const G=PI/180
// `[shape, colour, shine, x, y, z, turns in degrees (x, y, z), size]`.
function junta(lista){
  let nv=0;const L=lista.map(([g,cor,b=0,x=0,y=0,z=0,rx=0,ry=0,rz=0,k=1])=>{g=g.index?g.toNonIndexed():g;const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx*G,ry*G,rz*G,'YXZ')),typeof k==='number'?V(k,k,k):V(...k)),f=g.attributes.cor?g:forma(g,cor,b);nv+=f.attributes.position.count;return [f,m]})
  const P=new Float32Array(3*nv),N=new Int8Array(4*nv),C=new Uint8Array(4*nv),p=V(),n3=new T.Matrix3();let o=0
  for(const [g,m] of L){n3.getNormalMatrix(m);const a=g.attributes.position,q=g.attributes.normal,c=g.attributes.cor.array;for(let i=0;i<a.count;i++,o++){p.fromBufferAttribute(a,i).applyMatrix4(m).toArray(P,3*o);p.fromBufferAttribute(q,i).applyMatrix3(n3).normalize();N[4*o]=round(127*p.x);N[4*o+1]=round(127*p.y);N[4*o+2]=round(127*p.z);C.set(c.subarray(4*i,4*i+4),4*o)}}
  return {P,N,C,n:nv}
}
const lug=(x=0,y=0,z=0,rx=0,ry=0,rz=0,k=1)=>({p:V(x,y,z),q:new T.Quaternion().setFromEuler(new T.Euler(rx*G,ry*G,rz*G,'YXZ')),k})

// --- What they are made of ----------------------------------------------------------------------
const ESCURO=0x20243a,ACO=0x8b93a8,VIDRO=0x9fe0ff,BORRACHA=0x23212c,LUZ=0xffe9a0
function roda(R,W,cor,aro_){
  const l=[[cil(R,R,W,20),BORRACHA,0,0,0,0,0,0,90],[cil(R*.62,R*.62,W*1.04,16),cor,34,0,0,0,0,0,90],[cil(R*.24,R*.20,W*1.22,10),aro_,85,0,0,0,0,0,90]];const n=11;for(let i=0;i<n;i++){const a=i/n*PI*2;l.push([bloco(W*1.08,R*.20,R*.24,.02),0x2f2d3a,0,0,cos(a)*R*.97,sin(a)*R*.97,a/G,0,0])}for(let i=0;i<5;i++){const a=i/5*PI*2;l.push([bloco(W*1.10,R*.46,R*.13,.02),ESCURO,20,0,cos(a)*R*.34,sin(a)*R*.34,a/G,0,0])}return l
}
const pelosDois=f=>[-1,1].flatMap(f)

function brasa(){
  const VM=0xe2362f,VE=0xb3231f,AZ=0x2a5bd0,AE=0x1f3f97,BR=0xfff6e6,AM=0xffc22e
  const partes=[],poe=(id,l,carro,osso,robo,t=[0,1],o={})=>partes.push({id,...junta(l),carro,osso,robo,t,...o})
  // The nose of it: two round lamps and a grille; standing, that is its chest.
  poe('frente',[[bisel(1.94,.98,1.16,.12),VM,34],[bisel(1.70,.14,1.20,.05),VE,34,0,.50,0],[bisel(.34,.10,1.22,.03),BR,20,0,.555,0],[bisel(1.02,.52,.16,.05),ESCURO,40,0,-.02,.56],...[-.33,-.11,.11,.33].map(x=>[bisel(.09,.44,.10,.02),ACO,85,x,-.02,.62]),...pelosDois(s=>[[cil(.27,.27,.16,18),ESCURO,40,s*.70,.10,.57,90],[cil(.225,.20,.18,18),LUZ,255,s*.70,.10,.60,90],[bisel(.40,.12,.14,.03),AM,255,s*.70,-.30,.57]]),[bisel(2.04,.26,.26,.07),AZ,34,0,-.46,.55],...pelosDois(s=>[[bisel(.18,.34,.34,.05),AE,34,s*.62,-.46,.62]])],lug(0,1.22,2.02),'tronco',lug(0,.92,.36),[.20,.70])
  // The cab, that goes to its back; its lamps never stop.
  poe('cabine',[[bisel(1.78,.92,1.34,.16),VM,34,0,0,0],[bisel(1.50,.52,.10,.05),VIDRO,170,0,.08,.66,-14],[bisel(1.50,.44,.10,.05),VIDRO,170,0,.08,-.64,8],...pelosDois(s=>[[bisel(.10,.46,.96,.04),VIDRO,170,s*.87,.08,0],[bisel(.12,.30,.60,.03),AM,20,s*.875,-.30,.05]]),[bisel(1.62,.14,1.20,.05),BR,20,0,.50,0],[bisel(1.36,.10,.34,.04),ESCURO,30,0,.60,.10],...pelosDois(s=>[[bisel(.50,.20,.28,.06),s>0?0xff4a3a:0x4a8bff,255,s*.40,.70,.10]])],lug(0,2.02,.72),'tronco',lug(0,.86,-.66,0,0,0,.92),[.26,.80],{arco:.5})
  // What is seen of its face: a fireman's hat, two round eyes, and a chin.
  poe('cabeca',[[bisel(.72,.62,.66,.14),ACO,60],[bisel(.60,.40,.12,.05),ESCURO,40,0,.02,.33],...pelosDois(s=>[[cil(.115,.115,.10,16),0x8ff4ff,255,s*.155,.06,.385,90],[bisel(.10,.30,.22,.04),AZ,34,s*.40,-.02,.02]]),[bisel(.40,.17,.16,.05),BR,20,0,-.24,.32],[new T.SphereGeometry(.50,18,8,0,PI*2,0,PI*.5),VM,34,0,.20,-.02,0,0,0,[1,.92,1.06]],[cil(.66,.60,.09,22),VM,34,0,.21,-.04,0,0,0,[.94,1,1.12]],[bisel(.10,.18,.98,.04),AM,60,0,.62,-.02],[bisel(.34,.38,.08,.05),AM,60,0,.42,.50,-22]],lug(0,1.60,1.30,0,0,0,.42),'cabeca',lug(0,.34,.02),[.55,.95])
  poe('quadril',[[bisel(1.24,.50,.92,.09),AZ,34],[bisel(.50,.40,.98,.06),AM,40,0,-.02,0],[bisel(1.54,.22,.44,.05),ESCURO,40,0,-.16,0]],lug(0,.78,.10),'quadril',lug(0,0,0),[.10,.55])
  poe('barriga',[[bisel(1.02,.56,.70,.08),ESCURO,40],...[-.14,.04,.22].map(y=>[bisel(1.08,.10,.76,.03),ACO,85,0,y,0])],lug(0,1.10,.55),'tronco',lug(0,.22,.02),[.15,.60])
  for(const s of [-1,1]){
    const e=s<0?'E':'D'
    // The back of it opens in two: its shins.
    poe('canela'+e,[[bisel(.92,1.86,.84,.10),VM,34],[bisel(.94,.20,.88,.04),BR,20,0,.36,0],[bisel(.10,1.30,.60,.03),VE,34,s*.46,-.14,0],[bisel(.60,.86,.12,.04),AZ,34,0,.10,.40],[bisel(.40,.40,.14,.04),AM,40,0,-.52,.41],[bisel(.24,.16,.10,.03),0xff4a3a,255,s*.24,-.93,-.05,90]],lug(s*.49,1.30,-1.62,90,0,0),'joelho'+e,lug(0,-.40,-.02,0,0,0,.86),[.10,.66],{arco:.9})
    poe('pe'+e,[[bisel(.86,.36,1.16,.09),AZ,34,0,0,.12],[bisel(.80,.22,.42,.06),ESCURO,40,0,.06,.60],[bisel(.90,.12,1.10,.03),ACO,85,0,-.16,.12]],lug(s*.49,.86,-2.50,0,0,0,.72),'pe'+e,lug(0,-.12,.10),[.30,.80])
    poe('coxa'+e,[[bisel(.56,1.04,.60,.08),ACO,60],[bisel(.62,.50,.66,.06),AZ,34,0,.12,0],[cil(.30,.30,.72,14),ESCURO,40,0,-.50,0,0,0,90]],lug(s*.38,.98,-.62,90,0,0,.78),'coxa'+e,lug(0,-.46,0),[.05,.55])
    // The mudguards are its fists' own armour.
    poe('ante'+e,[[bisel(.78,1.30,.86,.13),VM,34],[bisel(.82,.20,.90,.04),BR,20,0,.24,0],[bisel(.12,.80,.56,.03),AZ,34,s*.38,-.06,0],[bisel(.50,.30,.12,.04),AM,40,0,-.36,.42],[cil(.24,.24,.30,14),ESCURO,40,0,.66,0]],lug(s*1.02,1.28,1.66,90,0,0,.80),'cotovelo'+e,lug(0,-.56,0),[.18,.74],{arco:1.1})
    poe('punho'+e,[[bisel(.60,.46,.62,.10),ESCURO,40],...[-.21,-.07,.07,.21].map(x=>[bisel(.13,.30,.50,.04),ACO,85,x,-.20,.10]),[bisel(.18,.34,.26,.05),ACO,85,-s*.33,-.02,.16]],lug(s*1.02,1.30,1.60,90,0,0,.45),'cotovelo'+e,lug(0,-1.36,0),[.55,.92])
    poe('braco'+e,[[bisel(.50,.92,.54,.07),ACO,60],[bisel(.86,.52,.90,.12),VM,34,s*.08,.44,0],[bisel(.60,.12,.94,.03),BR,20,s*.08,.62,0],[bisel(.30,.16,.30,.05),0xff9a2e,255,s*.10,.76,0]],lug(s*.72,1.28,.60,90,0,0,.72),'ombro'+e,lug(s*.10,-.40,0),[.12,.62],{arco:.6})
    poe('saia'+e,[[bisel(.56,.66,.86,.08),VM,34],[bisel(.60,.18,.70,.04),AZ,34,s*.02,-.20,0],[bisel(.10,.14,.40,.03),AM,40,s*.29,.12,0]],lug(s*.68,1.30,-.32),'quadril',lug(s*.64,.04,-.02,0,0,s*8,.66),[.14,.58])
    for(const [i,z,osso,r,t] of [[0,1.86,'ombro',lug(s*.66,.02,-.02,0,0,0,.74),[.30,.82]],[1,-.62,'coxa',lug(s*.46,-.06,-.04,0,0,0,.62),[.22,.74]],[2,-1.90,'joelho',lug(s*.02,-.62,-.62,0,90,0,.70),[.26,.86]]])poe('roda'+i+e,roda(.58,.44,i===1?BR:AM,ACO),lug(s*1.10,.58,z),osso+e,r,t,{roda:1,frente:i===0,arco:.5})
  }
  // A ladder on the roof, that it has on its back; and what throws water.
  poe('escada',[...pelosDois(s=>[[bisel(.10,.12,2.7,.03),ACO,85,s*.26,0,0]]),...Array.from({length:8},(_,i)=>[bisel(.50,.08,.08,.02),0xd8dee8,85,0,0,-1.18+i*.337]),...pelosDois(s=>[[bisel(.16,.18,.14,.04),VM,34,s*.26,0,1.34]])],lug(-.46,2.02,-1.40),'tronco',lug(.10,1.02,-1.24,-90,0,28,.92),[.34,.90],{arco:1.3})
  poe('canhao',[[cil(.24,.20,.22,14),ESCURO,40,0,-.18,0],[bisel(.40,.36,.62,.07),AZ,34,0,.06,-.10],[cil(.13,.10,1.05,12),ACO,85,0,.10,.62,90],[cil(.17,.17,.16,12),AM,60,0,.10,1.12,90]],lug(.46,2.12,-1.10),'tronco',lug(.92,1.62,-.10,0,0,0,.88),[.40,.92],{canhao:1,arco:1})
  poe('caixa',[[bisel(1.96,.34,2.30,.07),VE,34],[bisel(1.70,.12,2.10,.03),ESCURO,30,0,.18,0]],lug(0,1.0,-1.55),'tronco',lug(0,.86,-.36,90,0,0,.55),[.10,.55])
  return {id:'brasa',nome:'Brasa',alt:6,partes,ossos:{quadril:[null,0,2.62,0],tronco:['quadril',0,.30,0],cabeca:['tronco',0,1.62,.06],...lados(s=>({['ombro'+(s<0?'E':'D')]:['tronco',s*1.32,1.18,0],['cotovelo'+(s<0?'E':'D')]:['ombro'+(s<0?'E':'D'),s*.10,-.92,0],['coxa'+(s<0?'E':'D')]:['quadril',s*.52,-.10,0],['joelho'+(s<0?'E':'D')]:['coxa'+(s<0?'E':'D'),0,-1.0,0],['pe'+(s<0?'E':'D')]:['joelho'+(s<0?'E':'D'),0,-1.22,0]}))},
    boca:{carro:V(.46,2.22,.12),osso:'tronco',robo:V(.92,1.72,1.02)},passada:3.4,largo:1.7,longo:2.9,eixo:[1.86,-1.90],vao:.58,assento:V(-.42,1.16,.62),buzina:'fonfon',cor:0x9fe8ff}
}
const lados=f=>({...f(-1),...f(1)})

function canarinho(){
  const AM=0xffcf24,AE=0xe8a412,VD=0x1f9a4c,VE=0x14703a,AZ=0x2f6fe0,BR=0xfffaf0
  const partes=[],poe=(id,l,carro,osso,robo,t=[0,1],o={})=>partes.push({id,...junta(l),carro,osso,robo,t,...o})
  const cunha=(w,h,d,k=.35)=>{const g=bisel(w,h,d,.08),p=g.attributes.position;for(let i=0;i<p.count;i++){const z=(p.getZ(i)/d+.5);p.setY(i,p.getY(i)*(1-k*z)-h*.5*k*z*.9)}const q=g.clone();q.deleteAttribute('normal');q.computeVertexNormals();return q}
  poe('peito',[[cunha(1.44,.72,1.70,.42),AM,34],[bisel(.40,.10,1.30,.03),VD,34,0,.24,-.22,14],[bisel(.13,.11,1.32,.03),AZ,34,0,.25,-.22,14],[bisel(1.20,.16,.20,.05),ESCURO,40,0,-.34,.82],[bisel(.66,.08,.66,.03),VD,34,0,-.365,.10,0,45,0,[1.18,1,1]],[cil(.20,.20,.10,18),AZ,40,0,-.385,.10],[bisel(.40,.11,.05,.02),BR,40,0,-.385,.12,0,-12],...pelosDois(s=>[[bisel(.10,.08,1.30,.03),AE,34,s*.62,-.36,-.05],[cil(.17,.17,.12,14),BR,255,s*.48,-.10,.84,90],[bisel(.30,.09,.10,.02),VD,40,s*.48,.10,.72]])],lug(0,.92,1.16),'tronco',lug(0,.60,.36,-52,0,0,.96),[.18,.68],{arco:.5})
  poe('gaiola',[...pelosDois(s=>[[cil(.055,.055,1.30,8),VD,60,s*.66,.40,.44,-34],[cil(.055,.055,1.20,8),VD,60,s*.66,.46,-.62,30],[cil(.055,.055,.98,8),VD,60,s*.66,.93,-.08,90]]),[cil(.055,.055,1.36,8),VD,60,0,.93,.40,0,0,90],[cil(.055,.055,1.36,8),VD,60,0,.93,-.56,0,0,90],[bisel(1.30,.08,.80,.03),AM,34,0,1.0,-.08],[bisel(1.0,.10,.12,.03),0xffffff,255,0,1.02,.40]],lug(0,1.10,-.20),'tronco',lug(0,.30,-.42,-12,0,0,.74),[.26,.78],{arco:.8})
  poe('bancos',[[bisel(1.30,.30,1.16,.07),ESCURO,20,0,-.10,0],...pelosDois(s=>[[bisel(.50,.62,.16,.06),VE,0,s*.33,.34,-.44,-14],[bisel(.50,.14,.50,.05),VE,0,s*.33,.08,-.10]])],lug(0,.86,-.20),'tronco',lug(0,.26,-.30,0,0,0,.72),[.12,.60])
  poe('cabeca',[[bola(.44,18),AM,34,0,0,0,0,0,0,[1,.94,1.02]],[new T.ConeGeometry(.24,.62,12),0xff8a1e,34,0,-.08,.58,90,0,0,[1.1,1,.72]],[new T.ConeGeometry(.17,.36,12),0xe8701a,34,0,-.20,.46,90,0,0,[1,1,.5]],...pelosDois(s=>[[bola(.125,12),0x17131f,60,s*.235,.10,.34],[bola(.045,8),0xffffff,255,s*.265,.155,.435],[bisel(.10,.24,.30,.04),VD,40,s*.42,.02,-.02]]),...[-1,0,1].map(i=>[new T.ConeGeometry(.10,.52-.10*abs(i),7),i?AE:VD,34,i*.13,.52-.05*abs(i),-.10,-24,0,-i*20])],lug(0,.98,.86,0,0,0,.45),'cabeca',lug(0,.26,.06),[.52,.92])
  poe('motor',[[bisel(1.10,.56,.92,.08),ESCURO,40],...pelosDois(s=>[[cil(.13,.13,.80,12),ACO,85,s*.34,.36,-.10,78],[cil(.10,.13,.10,12),0xff8a3a,255,s*.34,.27,-.52,78]]),[bisel(.80,.16,.60,.05),AZ,34,0,.36,.12]],lug(0,.92,-1.30),'quadril',lug(0,.02,-.06,0,0,0,.80),[.10,.55])
  poe('barriga',[[bisel(.66,.70,.56,.10),ACO,85],[bisel(.72,.16,.62,.04),AZ,34,0,.10,0]],lug(0,.74,.10),'tronco',lug(0,.10,-.02),[.12,.56])
  poe('aerofolio',[[bisel(1.76,.08,.46,.03),VD,34],...pelosDois(s=>[[bisel(.08,.34,.54,.03),AM,34,s*.88,.06,0],[bisel(.08,.44,.12,.02),ESCURO,40,s*.50,-.24,0]])],lug(0,1.66,-1.72),'quadril',lug(0,.18,-.86,34,0,0,.80),[.34,.88],{arco:.7,rabo:1})
  for(const s of [-1,1]){
    const e=s<0?'E':'D'
    // Its sides are wings; a wheel is at each shoulder.
    poe('ante'+e,[[bisel(.16,.52,1.60,.06),AM,34],[bisel(.18,.16,1.50,.04),VD,34,0,.06,0],...[-.52,-.10,.32].map((z,i)=>[bisel(.12,.34,.40,.04),i%2?AE:VD,34,s*.03,-.32,z])],lug(s*.90,.80,-.10,0,0,0,.94),'cotovelo'+e,lug(s*.02,-.62,-.06,96,0,0,.96),[.16,.70],{arco:.9})
    for(let i=0;i<3;i++)poe('pena'+i+e,[[bisel(.07,1.15-.16*i,.34,.03),i===1?VD:i?AZ:AM,34,0,-.50,0]],lug(s*.88,1.02,.30-.34*i,90,0,0,.55),'cotovelo'+e,lug(s*.05,-.30-.42*i,-.34,42-9*i,0,0,.95),[.44+.05*i,.88+.04*i],{pena:i})
    poe('punho'+e,[[bisel(.30,.30,.36,.07),ESCURO,40],...[-.09,.02,.13].map(z=>[bisel(.10,.26,.09,.03),ACO,85,0,-.22,z])],lug(s*.60,.86,.60,90,0,0,.45),'cotovelo'+e,lug(0,-1.36,.06),[.56,.92])
    poe('braco'+e,[[bisel(.30,.78,.34,.06),ACO,60],[bisel(.46,.34,.52,.08),AM,34,s*.03,.34,0]],lug(s*.56,.90,.40,90,0,0,.70),'ombro'+e,lug(s*.04,-.36,0),[.12,.60],{arco:.4})
    // Legs that bend the way a bird's do.
    poe('coxa'+e,[[bisel(.44,1.02,.54,.09),AM,34],[bisel(.48,.24,.58,.04),VD,34,0,.18,0],[cil(.20,.20,.50,12),ESCURO,40,0,-.52,0,0,0,90]],lug(s*.44,.92,-.72,90,0,0,.80),'coxa'+e,lug(0,-.48,0),[.08,.60])
    poe('canela'+e,[[bisel(.30,1.16,.32,.06),ACO,85],[bisel(.38,.60,.40,.06),AM,34,0,.14,0],[cil(.17,.17,.42,12),ESCURO,40,0,-.60,0,0,0,90]],lug(s*.52,.72,-.60,90,0,0,.76),'joelho'+e,lug(0,-.58,0),[.10,.64])
    poe('tarso'+e,[[bisel(.24,.98,.26,.05),0xff8a1e,34],[bisel(.28,.20,.30,.04),AZ,34,0,.20,0]],lug(s*.34,.68,.30,90,0,0,.76),'tarso'+e,lug(0,-.46,0),[.14,.68])
    poe('pe'+e,[[bisel(.34,.18,.42,.05),0xff8a1e,34],...[-26,0,26].map(a=>[bisel(.15,.14,.66,.04),0xff8a1e,34,sin(a*G)*.36,-.02,.16+cos(a*G)*.34,0,a]),[bisel(.14,.13,.36,.04),0xe8701a,34,0,-.02,-.32]],lug(s*.40,.66,1.50,0,0,0,.60),'pe'+e,lug(0,0,.04),[.30,.82])
    for(const [i,z,osso,r,t] of [[0,1.26,'ombro',lug(s*.36,.06,0,0,0,0,.66),[.28,.80]],[1,-1.24,'coxa',lug(s*.36,.02,0,0,0,0,.68),[.22,.76]]])poe('roda'+i+e,roda(.52,.40,i?VD:AZ,BR),lug(s*.98,.52,z),osso+e,r,t,{roda:1,frente:i===0,arco:.45})
  }
  const q=s=>s<0?'E':'D'
  return {id:'canarinho',nome:'Canarinho',alt:5,partes,ave:true,ossos:{quadril:[null,0,2.46,0],tronco:['quadril',0,.42,.06],cabeca:['tronco',0,1.40,.20],...lados(s=>({['ombro'+q(s)]:['tronco',s*.84,.86,0],['cotovelo'+q(s)]:['ombro'+q(s),s*.04,-.74,0],['coxa'+q(s)]:['quadril',s*.46,-.04,0],['joelho'+q(s)]:['coxa'+q(s),0,-1.0,0],['tarso'+q(s)]:['joelho'+q(s),0,-1.16,0],['pe'+q(s)]:['tarso'+q(s),0,-.92,0]}))},
    boca:{carro:V(0,1.24,1.9),osso:'tronco',robo:V(0,.62,1.0)},passada:3.0,largo:1.5,longo:2.1,eixo:[1.26,-1.24],vao:.52,assento:V(-.33,.98,-.30),buzina:'bemtevi',cor:0xffe25a}
}
// A launch that is a fish: it has a tail to steer by, and it smiles.
function lambari(){
  const LA=0xff8a2e,BR=0xfff8ea,AZ=0x2f8fe0,AE=0x1f5fb0,partes=[],poe=(id,l,carro,o={})=>partes.push({id,...junta(l),carro,osso:null,robo:null,t:[0,1],...o})
  const casco=obra().pele([[-2.35,.46,.20,.16],[-2.25,.44,.92,.40],[-1.1,.42,1.12,.48],[.4,.46,1.05,.48],[1.5,.58,.74,.42],[2.35,.76,.30,.26],[2.72,.86,.03,.04]],{nu:18,nv:22,p:.8,cor:(u,v)=>{const b=abs(u-.5);return b<.17?[AZ,34]:b<.23?[BR,34]:[LA,34]}}).pronta()
  poe('casco',[[solta(casco),0],[bisel(1.42,.16,2.30,.07),ESCURO,20,0,.86,-.62],...pelosDois(s=>[[cil(.16,.16,.08,16),BR,255,s*.58,.74,1.62,0,s*62,90],[cil(.09,.09,.10,14),0x17131f,60,s*.62,.76,1.66,0,s*62,90],[bisel(.10,.12,2.7,.03),BR,34,s*1.02,.84,-.40]]),[aro(.40,.045,20),0x17131f,20,0,.44,2.18,-62,0,0,[1,.42,1]]],lug(0,0,0))
  poe('banco',[...pelosDois(s=>[[bisel(.56,.56,.18,.07),AZ,0,s*.36,.40,-.55,-12],[bisel(.56,.16,.56,.06),AZ,0,s*.36,.14,-.22]]),[bisel(1.30,.52,.08,.04),VIDRO,170,0,.34,.66,-28],[bisel(1.36,.10,.12,.03),BR,34,0,.10,.74],[aro(.16,.03,16),0x17131f,20,-.36,.42,.36,-58],[bisel(1.30,.30,.34,.06),AE,34,0,.10,.48]],lug(0,.92,-.30))
  poe('motor',[...pelosDois(s=>[[cil(.27,.24,.72,14),AE,34,s*.52,0,0,90],[aro(.25,.05,18),BR,60,s*.52,0,-.36],[cil(.19,.19,.06,14),0x9ff0ff,255,s*.52,0,-.36,90]])],lug(0,.58,-2.36))
  const rabo=obra().folha((u,v)=>[0,(v-.5)*(.34+1.05*u),-.05-.62*u+.30*abs(v-.5)*u],{nu:6,nv:6,cor:(u,v)=>(v*7|0)%2?[LA,34]:[AZ,34]}).pronta();poe('rabo',[[solta(rabo),0]],lug(0,1.02,-2.24),{leme:1})
  return {id:'lambari',nome:'Lambari',alt:2,partes,ossos:{},boca:{carro:V(0,1.05,2.3)},passada:1,largo:1.35,longo:2.5,eixo:[1.6,-1.6],vao:.62,assento:V(-.36,1.02,-.44),buzina:'apito',cor:0x7ff0ff}
}
// A submarine that is a dolphin of the rivers of the north, and as pink as one;
// whoever drives it sits under a bubble of glass on its back.
function boto(){
  const RO=0xff86b4,RC=0xffdbe8,RE=0xd9568a,BR=0xfff8ea,LU=0xfff0a8,partes=[],poe=(id,l,carro,o={})=>partes.push({id,...junta(l),carro,osso:null,robo:null,t:[0,1],...o})
  const casco=obra().pele([[-2.80,.12,.08,.09],[-2.55,.12,.24,.26],[-1.60,.04,.62,.62],[-.40,-.02,.86,.80],[.70,-.02,.82,.76],[1.45,.04,.62,.58],[1.92,.02,.37,.33],[2.25,-.10,.19,.16],[2.85,-.17,.135,.105],[3.10,-.18,.04,.04]],{nu:24,nv:38,p:.95,cor:(u,v)=>{const b=abs(u-.5);return b<.150?[RC,34]:b<.172?[RE,34]:[RO,34]}}).pronta()
  poe('casco',[[solta(casco),0],[aro(.70,.085,30),BR,60,0,.66,.28,-90,0,0,[1,1.18,1]],[aro(.70,.03,30),LU,255,0,.75,.28,-90,0,0,[.93,1.10,1]],[bisel(.62,.66,.16,.06),0x3a2a44,0,0,.42,-.28,-14],[bisel(.56,.12,.50,.05),0x3a2a44,0,0,.14,.02],[bisel(.86,.16,.22,.05),0x3a2a44,20,0,.62,.92],
    ...pelosDois(s=>[[cil(.20,.20,.06,18),0xffffff,40,s*.545,.16,1.52,0,s*66,90],[cil(.115,.115,.08,16),0x17131f,60,s*.565,.17,1.555,0,s*66,90],[cil(.035,.035,.09,8),0xffffff,255,s*.590,.215,1.60,0,s*66,90],[cil(.19,.15,.26,16),BR,60,s*.60,-.34,1.22,90],[cil(.15,.15,.05,16),LU,255,s*.60,-.34,1.36,90],[bisel(.10,.10,1.5,.04),BR,34,s*.83,.12,-.35],[cil(.20,.20,1.15,14),RE,34,s*.70,-.50,-.62,90],[cil(.13,.20,.22,14),0x3a2a44,60,s*.70,-.50,-1.28,90],[cil(.15,.15,.04,14),0x8ff4ff,255,s*.70,-.50,-1.38,90]]),
    [aro(.20,.028,22),0x7a2a4c,20,0,-.13,2.42,-78,0,0,[1,1.6,1]]],lug(0,0,0))
  const dorso=obra().folha((u,v)=>[0,.66+.62*u,-.62-1.05*v*(1-u*.62)-.60*u],{nu:7,nv:6,cor:u=>u>.84?[RE,34]:[RO,34],meio:[-1,0]}).pronta(),lado_=obra();for(const s of [-1,1]){lado_.folha((u,v)=>[s*(.72+1.05*u),-.22-.42*u,.92-.62*u*u+(v-.5)*.74*(1-.62*u)],{nu:8,nv:5,cor:u=>u>.84?[RE,34]:[RO,34]});lado_.folha((u,v)=>[s*(.10+1.02*u),.12+.06*u,-2.30-.42*u**1.3+(v-.5)*.62*(1-.75*u)],{nu:7,nv:5,cor:u=>u>.84?[RE,34]:[RO,34]})}
  poe('dorso',[[solta(dorso),0]],lug(0,0,0));poe('asas',[[solta(lado_.pronta()),0]],lug(0,0,0))
  poe('aro',[[aro(.52,.065,28),BR,60,0,0,0],...[0,90,180,270].map(a=>[bisel(.06,.42,.10,.02),BR,34,sin((a+45)*G)*.32,cos((a+45)*G)*.32,.02,0,0,-(a+45)])],lug(0,.12,-2.98))
  poe('helice',[[cil(.11,.07,.26,14),0xffd23f,60,0,0,0,90],...[0,120,240].map(a=>[bisel(.17,.40,.045,.02),0xffd23f,60,sin(a*G)*.25,cos(a*G)*.25,0,0,28,-a])],lug(0,.12,-3.0),{helice:1})
  return {id:'boto',nome:'Boto',alt:2,partes,ossos:{},boca:{carro:V(0,-.30,2.9)},passada:1,largo:1.2,longo:2.9,eixo:[1.6,-1.6],vao:.62,assento:V(0,.56,-.02),buzina:'golfinho',cor:0xff9ac8,domo:[0,.66,.28,.70,1.02,.84]}
}
// And for sand there is a buggy that is a lizard: big soft tyres, a tail to steer by, and a board on the roof to come
// down the dunes on. The mayor of the village says that it was named after him.
function calango(){
  const VD=0x4fc24a,VE=0x2c8a3c,VM=0x1f6a34,AM=0xffd23f,CR=0xfff0cc,LA=0xff7a2e,BR=0xfff8ea,partes=[],poe=(id,l,carro,o={})=>partes.push({id,...junta(l),carro,osso:null,robo:null,t:[0,1],...o})
  const casco=obra().pele([[-1.98,.90,.30,.24],[-1.70,.88,.66,.38],[-.80,.84,.90,.44],[.45,.86,.90,.46],[1.15,.96,.86,.46],[1.70,1.02,.78,.43],[2.15,1.00,.64,.36],[2.50,.95,.43,.25],[2.68,.93,.20,.12],[2.73,.93,.03,.03]],{nu:18,nv:30,p:.86,cor:(u,v)=>{const b=abs(u-.5);return b<.155?[CR,20]:b<.195?[AM,34]:b>.33&&(v*17|0)%3===0&&v<.74?[VM,34]:b>.27&&b<.31?[VE,34]:[VD,34]}}).pronta()
  poe('casco',[[solta(casco),0],[bisel(1.32,.20,1.72,.08),ESCURO,20,0,1.20,-.34],
    // Its face: eyes on top of its head, that see where one is going, and a very long smile.
    ...pelosDois(s=>[[bola(.29,12),VD,34,s*.47,1.40,1.56,0,0,0,[1,1.05,1.05]],[bola(.225,12),BR,60,s*.50,1.44,1.70],[bola(.125,12),0x17131f,60,s*.515,1.455,1.855,0,0,0,[.8,1.15,.8]],[bola(.045,8),0xffffff,255,s*.545,1.52,1.94],[cil(.035,.035,.05,8),0x1a3a20,0,s*.13,1.13,2.62,60],[cil(.19,.19,.14,18),ESCURO,40,s*.66,.80,2.10,90],[cil(.155,.14,.16,18),LUZ,255,s*.66,.80,2.13,90]]),
    [aro(.50,.035,20),VM,20,0,.93,2.26,-84,0,0,[1.06,.92,1]],[bisel(1.46,.16,.24,.05),ACO,85,0,.60,2.04],...[-2,-1,0,1,2].map(i=>[new T.ConeGeometry(.11,.36-.04*abs(i),5),i%2?AM:LA,34,0,1.50-.03*i*i,1.02-.30*i,-16])],lug(0,0,0))
  poe('gaiola',[...pelosDois(s=>[[cil(.055,.055,1.22,8),LA,60,s*.70,.44,.56,-30],[cil(.055,.055,1.16,8),LA,60,s*.70,.46,-.66,26],[cil(.055,.055,.92,8),LA,60,s*.70,.98,-.08,90],[cil(.045,.045,1.05,8),LA,60,s*.70,.02,.02,90]]),[cil(.055,.055,1.42,8),LA,60,0,.98,.36,0,0,90],[cil(.055,.055,1.42,8),LA,60,0,.98,-.52,0,0,90],...[-.48,-.16,.16,.48].map(x=>[cil(.115,.10,.12,10),BR,60,x,1.10,.42,90]),...[-.48,-.16,.16,.48].map(x=>[cil(.095,.095,.13,10),LUZ,255,x,1.10,.43,90])],lug(0,1.16,-.22))
  poe('bancos',[...pelosDois(s=>[[bisel(.54,.68,.18,.07),AM,0,s*.35,.36,-.62,-12],[bisel(.54,.16,.56,.06),AM,0,s*.35,.08,-.28]]),[aro(.17,.03,16),0x17131f,20,-.35,.40,.30,-58],[bisel(1.30,.28,.30,.06),VE,34,0,.14,.48]],lug(0,1.12,-.20))
  // On its roof, the board; behind, all that one could be glad of out there.
  poe('prancha',[[new T.SphereGeometry(1,18,10).scale(.27,.035,1.12),0xff5a9a,34],[bisel(.05,.075,2.0,.02),BR,34],[bisel(.40,.08,.16,.03),AM,34,0,0,.52],[bisel(.40,.08,.16,.03),AM,34,0,0,-.52]],lug(.34,2.23,-.12,0,4,0))
  poe('tralha',[[bisel(1.36,.10,.70,.04),ACO,85,0,0,0],[cil(.17,.17,1.10,14),0x3f8af0,0,0,.24,-.16,0,0,90],...[-.40,.40].map(x=>[aro(.175,.025,14),BR,20,x,.24,-.16,0,90]),[bisel(.36,.46,.24,.05),0xe0453a,34,-.44,.28,.18],[bisel(.14,.10,.14,.03),ESCURO,20,-.44,.54,.18],[bisel(.50,.34,.34,.05),0xc89a62,0,.32,.22,.18],[bisel(.52,.06,.36,.02),0x8a5c3c,0,.32,.24,.18]],lug(0,1.28,-1.42))
  poe('motor',[[bisel(.96,.46,.66,.08),ESCURO,40],...pelosDois(s=>[[cil(.10,.10,.74,12),ACO,85,s*.36,.26,-.22,64],[cil(.075,.10,.10,12),0xff8a3a,255,s*.36,.42,-.56,64]]),...[-.3,0,.3].map(x=>[bisel(.10,.12,.60,.03),ACO,85,x,.26,0])],lug(0,.74,-1.86))
  const R=[];for(let i=0,y=0,z=0,w=-.10;i<13;i++){const r=.29-.0195*i;R.push([bola(r,9),i%3===2?AM:i%3?VE:VD,34,0,y,z,-w/G,0,0,[1,1,1.18]]);w+=.19;const l=r*.98;y+=sin(w)*l;z-=cos(w)*l}poe('rabo',R,lug(0,1.02,-1.96),{leme:1})
  for(const s of [-1,1]){const e=s<0?'E':'D'
    for(const [i,z] of [[0,1.30],[1,-1.28]]){poe('roda'+i+e,roda(.64,.54,i?AM:LA,BR),lug(s*1.12,.64,z),{roda:1,frente:i===0});poe('guarda'+i+e,[[bisel(.62,.12,1.12,.05),VE,34,0,.18,0],[bisel(.60,.12,.42,.05),VE,34,0,.08,.66,34],[bisel(.60,.12,.42,.05),VE,34,0,.08,-.66,-34],[cil(.05,.05,.80,8),ACO,85,-s*.36,-.42,.10,0,0,90],[cil(.05,.05,.80,8),ACO,85,-s*.36,-.30,-.14,0,0,90]],lug(s*1.10,1.22,z))}
  }
  return {id:'calango',nome:'Calango',alt:2.4,partes,ossos:{},boca:{carro:V(0,1.0,2.8)},passada:1,largo:1.6,longo:2.3,eixo:[1.32,-1.30],vao:.64,assento:V(-.35,1.12,-.42),buzina:'buzinha',cor:0xc8ff7a}
}
// The third of those that get up, for the water: a small submarine in the armour of the great red-tailed fish of the
// Amazon, and when it stands, a diver of the old kind, six metres tall, with a helmet of glass and a trident.
function pirarucu(){
  const TE=0x12716b,TC=0x1fa594,TV=0x0b4a4c,CO=0xe5472f,CE=0xa82a24,OU=0xffc23a,BR=0xfff4e0,LU=0x8ff8e6
  const partes=[],poe=(id,l,carro,osso,robo,t=[0,1],o={})=>partes.push({id,...junta(l),carro,osso,robo,t,...o})
  // Scales, row upon row, on a plate.
  const escamas=(w,h,z,n=3,m=4)=>Array.from({length:n*m},(_,i)=>{const a=i%n,b=(i/n)|0;return [cil(.5*w/n,.5*w/n,.05,10),(a+b)%2?CO:CE,34,(a-(n-1)/2)*w/n+(b%2?.04:-.04),(b-(m-1)/2)*h/m,z,90,0,0,[1.05,1,1.15]]})
  // The head of the fish: wide jaw, gold lamps; standing, that is its chest.
  poe('frente',[[bisel(1.50,.92,1.10,.20),TE,34],[bisel(1.30,.60,.60,.16),TC,34,0,-.06,.72],[bisel(1.02,.34,.40,.10),TC,34,0,-.12,1.12],[bisel(1.36,.10,1.20,.04),BR,20,0,-.34,.42],[bisel(.96,.08,.30,.03),TV,20,0,-.22,1.24],...pelosDois(s=>[[cil(.21,.21,.12,18),TV,40,s*.60,.16,.74,90,s*30,0],[cil(.165,.15,.15,18),LUZ,255,s*.62,.16,.77,90,s*30,0],[bisel(.12,.50,.80,.05),OU,60,s*.76,.02,-.10],[bisel(.30,.10,.50,.04),OU,60,s*.40,.48,.10]]),[cil(.26,.26,.10,20),OU,60,0,.10,.60,62],[cil(.19,.19,.12,20),LU,255,0,.11,.62,62]],lug(0,0,1.78),'tronco',lug(0,.98,.34,-8,0,0,.98),[.20,.70])
  poe('dorso',[[bisel(1.34,.86,1.50,.20),TE,34],[bisel(1.02,.12,1.30,.05),TC,34,0,.44,0],...pelosDois(s=>[[bisel(.10,.42,1.10,.04),TV,34,s*.68,.04,0],...[-.36,0,.36].map(z=>[cil(.12,.12,.08,14),LU,255,s*.725,.10,z,0,0,90])]),[bisel(.70,.30,.10,.04),OU,60,0,.06,-.76]],lug(0,.06,.36),'tronco',lug(0,.86,-.62,0,0,0,.88),[.26,.80],{arco:.5})
  // The helmet: a round one of brass, three panes of glass, and in it a light.
  poe('cabeca',[[bola(.50,20),OU,60],[bola(.41,16),LU,170,0,.02,.16],[aro(.34,.07,22),0xc98a1e,70,0,.03,.42],[aro(.52,.07,24),0xc98a1e,70,0,-.30,0,90],...pelosDois(s=>[[aro(.17,.05,16),0xc98a1e,70,s*.45,.04,.06,0,90],[cil(.14,.14,.05,14),LU,255,s*.47,.04,.06,0,0,90],[cil(.07,.07,.09,10),0x0d2b2c,60,s*.13,.05,.545,90]]),[bisel(.10,.30,.60,.04),CO,34,0,.50,-.05],[cil(.05,.05,.28,8),CO,34,0,-.17,.52,0,0,90]],lug(0,.46,.72,0,0,0,.72),'cabeca',lug(0,.36,.04,0,0,0,1.12),[.52,.94])
  poe('quadril',[[bisel(1.16,.50,.90,.10),TV,40],[bisel(.46,.42,.96,.06),OU,60,0,-.02,0],[bisel(1.24,.16,.94,.04),TC,34,0,.18,0]],lug(0,-.24,-.10),'quadril',lug(0,0,0),[.10,.55])
  poe('barriga',[[bisel(.96,.60,.68,.10),TV,40],...[-.16,.04,.24].map(y=>[bisel(1.02,.10,.74,.03),OU,60,0,y,0])],lug(0,-.10,.20),'tronco',lug(0,.22,.02),[.15,.60])
  poe('nadadeira',[[bisel(.10,.72,1.10,.04),CO,34,0,.10,0,-16],[bisel(.11,.40,.70,.04),CE,34,0,.46,-.30,-30],...[-.3,0,.3].map(z=>[bisel(.13,.50,.05,.02),OU,60,0,.12,z,-16])],lug(0,.78,-.62),'tronco',lug(0,1.30,-1.06,10,0,0,1.0),[.30,.86],{arco:.9,leme:0})
  poe('leme',[[bisel(.10,1.30,.60,.04),CO,34,0,.08,-.16,18],[bisel(.10,1.10,.50,.04),CE,34,0,-.16,-.12,-22],[bisel(.13,.90,.08,.03),OU,60,0,0,.12]],lug(0,.02,-2.92),'tronco',lug(0,.34,-1.10,70,0,0,.70),[.34,.90],{arco:1})
  for(const s of [-1,1]){
    const e=s<0?'E':'D'
    // The long tail of it, all red scales, comes apart in two: its shins.
    poe('canela'+e,[[bisel(.62,1.84,.80,.14),TE,34],...escamas(.52,1.5,.40),[bisel(.10,1.60,.56,.03),TV,34,s*.31,0,0],[bisel(.66,.16,.84,.04),OU,60,0,.78,0]],lug(s*.33,.02,-1.52,90,0,0,.94),'joelho'+e,lug(0,-.42,-.02,0,0,0,1.02),[.10,.66],{arco:.9})
    // And its flukes are the flippers it stands on.
    poe('pe'+e,[[bisel(.62,.22,.72,.07),TV,40,0,.04,-.10],[bisel(.80,.12,.90,.05),CO,34,0,-.04,.52],[bisel(1.02,.09,.46,.04),CE,34,0,-.06,1.02],...[-.26,0,.26].map(x=>[bisel(.07,.14,1.0,.02),OU,60,x,0,.62])],lug(s*.62,.0,-2.50,0,180-s*28,0,.74),'pe'+e,lug(0,-.12,.10),[.30,.82])
    poe('coxa'+e,[[bisel(.52,1.02,.58,.09),TV,40],[bisel(.60,.52,.66,.08),TE,34,0,.14,0],[bisel(.40,.30,.10,.03),CO,34,0,.14,.33],[cil(.28,.28,.66,14),OU,60,0,-.50,0,0,0,90]],lug(s*.30,-.16,-.70,90,0,0,.76),'coxa'+e,lug(0,-.46,0),[.05,.55])
    // Its tanks are its forearms.
    poe('ante'+e,[[cil(.40,.36,1.30,18),TC,34],[cil(.42,.42,.14,18),OU,60,0,.42,0],[cil(.40,.40,.12,18),OU,60,0,-.44,0],[bola(.36,16),TE,34,0,-.62,0,0,0,0,[1,.6,1]],[bisel(.16,.80,.20,.04),CO,34,s*.36,0,0]],lug(s*.92,-.18,.72,90,0,0,.84),'cotovelo'+e,lug(0,-.58,0),[.18,.74],{arco:1.1})
    poe('punho'+e,[[bisel(.52,.44,.56,.12),TV,40],...[-.18,-.06,.06,.18].map(x=>[bisel(.11,.28,.44,.04),OU,60,x,-.20,.10]),[bisel(.16,.32,.24,.05),OU,60,-s*.30,-.02,.16]],lug(s*.92,-.18,.80,90,0,0,.42),'cotovelo'+e,lug(0,-1.38,0),[.55,.92])
    poe('braco'+e,[[bisel(.46,.92,.50,.09),TV,40],[bola(.52,18),TE,34,s*.08,.44,0,0,0,0,[1,.86,1]],[aro(.46,.07,20),OU,60,s*.08,.34,0,90]],lug(s*.72,.02,-.30,90,0,0,.66),'ombro'+e,lug(s*.12,-.40,0),[.12,.62],{arco:.6})
    // Fins at its sides, that the diver has at his elbows.
    poe('aba'+e,[[bisel(.09,.90,.62,.03),CO,34,0,-.30,0,0,0,s*14],[bisel(.08,.50,.44,.03),CE,34,s*.10,-.72,-.12,0,0,s*20],...[-.16,.08].map(z=>[bisel(.12,.74,.05,.02),OU,60,0,-.30,z,0,0,s*14])],lug(s*1.10,-.12,.20,0,0,s*68),'cotovelo'+e,lug(s*.36,-.30,-.26,0,s*-90,s*30,.86),[.24,.80],{arco:.8})
    // What drives it: a screw in a ring on each side; then, on its back.
    poe('aro'+e,[[aro(.36,.07,22),OU,60],[bisel(.07,.70,.12,.02),TV,40],[cil(.09,.09,.44,12),TV,40,0,0,0,90]],lug(s*.92,-.10,-1.02),'tronco',lug(s*.52,1.28,-1.16,0,0,0,1.05),[.28,.82],{arco:1})
    poe('helice'+e,[[cil(.10,.06,.20,12),OU,60,0,0,0,90],...[0,120,240].map(a=>[bisel(.15,.30,.045,.02),BR,60,sin(a*G)*.17,cos(a*G)*.17,0,0,28,-a])],lug(s*.92,-.10,-1.06),'tronco',lug(s*.52,1.28,-1.20,0,0,0,1.05),[.28,.82],{helice:1,arco:1})
  }
  // The keel of it is a trident.
  poe('tridente',[[cil(.065,.065,4.2,10),0xc98a1e,70,0,0,0],[bisel(.74,.10,.12,.03),OU,60,0,2.06,0],...[-.32,0,.32].map(x=>[new T.ConeGeometry(.08,x?.62:.86,8),LU,255,x,2.40+(x?0:.12),0]),[bola(.12,10),CO,60,0,-2.12,0],...[-.5,-.3].map(y=>[cil(.085,.085,.10,10),CO,34,0,y,0])],lug(0,-.66,.10,90,0,0,.86),'cotoveloD',lug(-.02,-1.46,.30,78,0,0,1.0),[.46,.96],{arco:1.6})
  return {id:'pirarucu',nome:'Pirarucu',alt:6,partes,ossos:{quadril:[null,0,2.66,0],tronco:['quadril',0,.30,0],cabeca:['tronco',0,1.62,.06],...lados(s=>({['ombro'+(s<0?'E':'D')]:['tronco',s*1.16,1.20,0],['cotovelo'+(s<0?'E':'D')]:['ombro'+(s<0?'E':'D'),s*.12,-.92,0],['coxa'+(s<0?'E':'D')]:['quadril',s*.46,-.10,0],['joelho'+(s<0?'E':'D')]:['coxa'+(s<0?'E':'D'),0,-1.0,0],['pe'+(s<0?'E':'D')]:['joelho'+(s<0?'E':'D'),0,-1.24,0]}))},
    boca:{carro:V(0,-.30,2.9),osso:'tronco',robo:V(.70,1.10,1.10)},passada:3.2,largo:1.3,longo:3.0,eixo:[1.6,-1.6],vao:.62,assento:V(0,.5,.6),buzina:'golfinho',cor:0x7ff8e0}
}
const FAZ={brasa,canarinho,calango,lambari,boto,pirarucu},feitas=new Map()
export const MAQUINAS=Object.keys(FAZ),planta=id=>{let p=feitas.get(id);if(!p)feitas.set(id,p=FAZ[id]());return p}

// One of them, to be drawn: `poe(...)` says how it stands.
export function maquina(id,tinta){
  const D=planta(id),n=D.partes.reduce((a,p)=>a+p.n,0),P=new Float32Array(3*n),N=new Int8Array(4*n),C=new Uint8Array(4*n),SI=new Uint8Array(4*n),SW=new Uint8Array(4*n);let o=0
  D.partes.forEach((p,k)=>{P.set(p.P,3*o);N.set(p.N,4*o);C.set(p.C,4*o);for(let i=0;i<p.n;i++){SI[4*(o+i)]=k;SW[4*(o+i)]=255}o+=p.n})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,4,true));g.setAttribute('cor',new T.BufferAttribute(C,4,true));g.setAttribute('skinIndex',new T.BufferAttribute(SI,4));g.setAttribute('skinWeight',new T.BufferAttribute(SW,4,true))
  const raiz=new T.Group(),bones=D.partes.map(p=>{const b=new T.Bone();b.name=p.id;b.matrixAutoUpdate=false;raiz.add(b);return b}),mat=tinta.comum({nome:'Maquina '+D.nome,lado:T.DoubleSide}),malha=new T.SkinnedMesh(g,mat);malha.frustumCulled=false;malha.customDepthMaterial=DE_LONGE;raiz.add(malha);malha.bind(new T.Skeleton(bones,D.partes.map(()=>new T.Matrix4())),new T.Matrix4());marca(malha);raiz.name=D.nome
  // The skeleton it stands on, apart from the picture.
  const nos={},tronco=new T.Object3D();for(const [k,[pai,x,y,z]] of Object.entries(D.ossos)){const q=new T.Object3D();q.position.set(x,y,z);q.rotation.order='YXZ';q.userData.p=q.position.clone();nos[k]=q;(pai?nos[pai]:tronco).add(q)}
  const p=V(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),s=V(),pr=V(),qr=new T.Quaternion(),sr=V(),m=new T.Matrix4(),um=V(1,1,1),bocaP=V()
  const E={t:0,gira:0,vira:0,fase:0,anda:0,ar:0,vy:0,soco:0,lado:1,mira:0,miraX:0,tempo:0,susp:[0,0,0,0,0,0],agacha:0,cai:0}
  const X=(n,x=0,y=0,z=0)=>{const o=nos[n];if(o)o.rotation.set(x,y,z)}
  // How it stands and goes, as a robot.
  function gesto(){
    const f=E.fase,a=E.anda,b=1-a,r=sin(E.tempo*1.7)*.02,ar=E.ar,ave=D.ave;for(const k in nos)nos[k].position.copy(nos[k].userData.p)
    const soco=E.soco>0?sin(clamp(1-E.soco,0,1)*PI):0,vai=E.soco>0?suave(min(1,(1-E.soco)*2.6))*(1-suave(((1-E.soco)-.55)/.45)):0,corre=a*(1-ar),bob=abs(cos(f))*.16*corre-(E.agacha*.5+E.cai*.55)
    nos.quadril.position.y+=bob+r-(ave?.10:0);X('quadril',.10*corre+.06*ar,sin(f)*.12*corre,sin(f)*.03*corre);X('tronco',.08*corre-.10*ar+E.miraX*.3+.20*E.cai,-sin(f)*.20*corre+E.lado*vai*.75+E.mira*.5,0);X('cabeca',-.12*corre+E.miraX*.5,E.mira*.5-E.lado*vai*.5+sin(E.tempo*.6)*.12*b,0)
    for(const [e,s] of [['E',-1],['D',1]]){
      const k=f+(s>0?0:PI),sw=sin(k),bate=vai*(s===E.lado?1:0),cv=corre
      const cx=-(ave?.62:.12)-sw*.72*cv+(E.cai+E.agacha)*-.75+ar*(s>0?-.7:.15),jo=(ave?1.30:.22)+max(0,cos(k))*1.05*cv+(E.cai+E.agacha)*1.45+ar*(s>0?1.2:.7)
      X('coxa'+e,cx,0,s*.05);X('joelho'+e,jo);if(ave){const ta=-1.02-.25*max(0,cos(k))*cv-(E.cai+E.agacha)*.6-ar*.5;X('tarso'+e,ta);X('pe'+e,-(cx+jo+ta)*(1-ar*.6)-.1*cv)}else X('pe'+e,-(cx+jo)*(1-ar*.55)-.08*cv)
      // The arms swing, or strike; in the air a bird's are open.
      X('ombro'+e,sw*.62*cv-bate*1.62-ar*(ave?.2:.35)+E.miraX*0,-bate*s*.35,s*((ave?.26:.16)+r*2+ar*(ave?1.15+.35*sin(E.tempo*16):.55)+.10*cv-bate*.12));X('cotovelo'+e,-.32-.55*cv+bate*.30-ar*.25-(ave?.1:0),0,ave?s*-ar*.35:0)
    }
    tronco.updateMatrixWorld(true)
  }
  const alto=D.partes.map(p=>p.carro.p.clone().sub(V(0,1.2,0)).normalize())
  function veste(){
    const t=clamp(E.t,0,1);if(t>0)gesto()
    D.partes.forEach((k,i)=>{
      const c=k.carro,b=bones[i],u=suave((t-k.t[0])/(k.t[1]-k.t[0]));let px=c.p.x,py=c.p.y,pz=c.p.z;p.set(px,py,pz);q.copy(c.q);let esc=c.k
      if(k.roda){const w=(k.id.charCodeAt(4)-48)*2+(k.id.endsWith('D')?1:0);p.y+=(E.susp[w]??0)*(1-u);if(k.frente)q.multiply(q2.setFromEuler(e.set(0,-E.vira*.5*(1-u),0)));q.multiply(q2.setFromEuler(e.set(E.gira*(1-u)+u*0,0,0)))}
      if(k.leme)q.multiply(q2.setFromEuler(e.set(0,E.vira*.7+sin(E.tempo*7)*.12,0)))
      if(k.helice)q.multiply(q2.setFromEuler(e.set(0,0,E.gira)))
      if(k.canhao&&u<1)q.multiply(q2.setFromEuler(e.set(E.miraX*(1-u),E.mira*(1-u),0)))
      if(u>0){
        const R=k.robo;m.compose(R.p,R.q,um).premultiply(nos[k.osso].matrixWorld);m.decompose(pr,qr,sr);p.lerp(pr,u);q.slerp(qr,u);esc+=(R.k-esc)*u
        // Each its own way round: out from the middle, and with a turn.
        if(u<1){const h=sin(u*PI),A=(k.arco??.35);p.addScaledVector(alto[i],h*A*.9);p.y+=h*A*.5;if(k.arco)q.multiply(q2.setFromEuler(e.set(sin(u*PI*2)*.5,h*1.1*(alto[i].x>0?1:-1),0)))}
      }
      b.matrix.compose(p,q,s.setScalar(esc));b.matrixWorldNeedsUpdate=true
    })
  }
  // The bubble over the seat: hardly there but for its edge, and the light in it.
  let vidro=null;if(D.domo){const [x,y,z,a,b,c]=D.domo;vidro=new T.Mesh(new T.SphereGeometry(1,28,14,0,PI*2,0,PI/2).scale(a,b,c),new T.ShaderMaterial({name:'Cabine de vidro',transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 P,N;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 P,N;void main(){vec3 V=normalize(cameraPosition-P),n=normalize(N);float f=pow(1.-max(0.,dot(n,V)),2.6),s=smoothstep(.93,.97,dot(n,normalize(V+vec3(.3,.9,.2))));gl_FragColor=vec4(vec3(.55,.85,1.)*(.05+f*.75)+s*.55,1.);}'}));vidro.position.set(x,y,z);vidro.renderOrder=22;vidro.frustumCulled=false;raiz.add(vidro)}
  return {D,raiz,malha,mat,E,veste,
    // Where it shoots from, in the world.
    boca(out=bocaP){const t=E.t;if(t<.5)return out.copy(D.boca.carro).applyMatrix4(raiz.matrixWorld);return out.copy(D.boca.robo).applyMatrix4(nos[D.boca.osso].matrixWorld).applyMatrix4(raiz.matrixWorld)},
    punho(out=bocaP){const b=bones[D.partes.findIndex(k=>k.id==='punho'+(E.lado>0?'D':'E'))];return out.setFromMatrixPosition(b.matrix).applyMatrix4(raiz.matrixWorld)},
    solta(){raiz.removeFromParent();vidro?.geometry.dispose();vidro?.material.dispose();g.dispose();mat.dispose();malha.skeleton.dispose()}}
}
