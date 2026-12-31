// Those of the desert who do not care for visitors, and how they go about it
// (the rest of them are in bando.js, and it is that which draws them): the
// scorpion, the mummy, the beetle; and the three great ones, Ferrão-Mor, the
// Pharaoh Two-Ply and the Queen of the scarabs.
import * as T from 'three'
import {em,junta,forma,bola,tora} from './feitio.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {n2} from './ruido.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,exp,random,PI,floor,sqrt}=Math,TAU=PI*2,clamp=(x,a,b)=>max(a,min(b,x)),up=V(0,1,0)
// `pe`: it goes on its feet (bichario.js), `passo` metres to a beat.
export const TIPOS_DO_SERTAO={
  escorpiao:{bicho:'escorpiao',pe:1,k:1.05,hp:3.6,size:.85,jeito:[.62,.02,0,0],passo:.55},
  mumia:{bicho:'mumia',pe:1,k:.98,hp:5,size:1.02,jeito:[.52,.035,0,0],passo:.78},
  besourinho:{bicho:'besouro',pe:1,k:.62,hp:3,size:.70,jeito:[.5,.02,.10,0],passo:.5},
  ferrao:{bicho:'escorpiao',pe:1,k:2.8,hp:120,size:2.3,chefe:'Ferrão-Mor',jeito:[.55,.015,0,0],passo:1.5},
  farao:{bicho:'farao',pe:1,k:2.35,hp:165,size:2.5,chefe:'Faraó Folha-Dupla',jeito:[.46,.03,0,0],passo:1.9},
  rainha:{bicho:'rainha',pe:1,k:2.7,hp:142,size:2.6,chefe:'Rainha Escaravelho',jeito:[.42,.02,.10,0],passo:1.7}
}
export const TONS_DO_SERTAO={escorpiao:[0xc8703a,0x8a5a3a,0xb84a34],mumia:[0xf6efe0,0xeee2cc,0xfdf6ee],besourinho:[0x2f8a8a,0x5a4aa0,0x2f7a4a],ferrao:[0x8a3a2a],farao:[0xf8f0dc],rainha:[0x7a3ac0]}

// Rolled along the ground at somebody: a ball of sand with stones in it, or a roll of paper that comes undone.
function areia(){const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=V().fromBufferAttribute(p,i).normalize(),r=1+.10*n2(a.x*3+5,a.y*3+a.z*2.3,5);p.setXYZ(i,a.x*r,a.y*r,a.z*r)}g.computeVertexNormals();const l=[[forma(g,(x,y,z)=>n2(x*4+3,y*4+z*4,9)>.1?0xf0bf74:0xd9a055),em()]];for(let i=0;i<9;i++){const y=1-2*(i+.5)/9,w=i*2.4,r=sqrt(1-y*y);l.push([forma(new T.DodecahedronGeometry(.17,0),i%2?0xb07a4a:0x8a5c3c),em(cos(w)*r*.95,y*.95,sin(w)*r*.95,w)])}return junta(l)}
const rolo=()=>junta([[forma(new T.CylinderGeometry(1,1,1.5,26).rotateZ(PI/2),0xfffdf8),em()],[forma(new T.CylinderGeometry(.34,.34,1.54,14).rotateZ(PI/2),0xb08a5a),em()],[forma(new T.CylinderGeometry(.27,.27,1.57,14).rotateZ(PI/2),0x4a3426),em()],...[.55,.78].flatMap(r=>[-1,1].map(s=>[forma(new T.TorusGeometry(r,.018,4,26).rotateY(PI/2),0xd8cfc0),em(s*.752,0,0)]))])

// `k`: what the others have too (bando.js, regras): {F, luta, motor, chao, som, po, anel, olha, pes, salta, baque, tiro, atacando}.
export function regrasDoSertao(k,{cena=null,tinta=null,leve=false}={}){
  const {F,luta,motor,chao,som,po,anel,olha,pes,salta,baque,tiro,atacando}=k,a=V(),b=V(),d=V(),{sparks}=luta,G=()=>motor.g??23.5
  // --- What rolls ---------------------------------------------------------------------------------
  const soltos=[],MAIS={areia:5,rolo:6};let malhas=null
  const traz=()=>{if(malhas||!cena)return;malhas={};const mat=tinta.comum({nome:'Rolando',lado:T.DoubleSide});for(const [n,g] of [['areia',areia()],['rolo',rolo()],['tira',junta([[forma(new T.PlaneGeometry(1,1).rotateX(-PI/2),0xfffdf8),em()]])]]){const m=malhas[n]=new T.InstancedMesh(g,mat,n==='tira'?48:MAIS[n]);m.count=0;m.visible=false;m.frustumCulled=false;m.name='Sertão • '+n;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.customDepthMaterial=DE_LONGE;if(n!=='tira')marca(m);cena.add(m)}}
  function rola(tipo,p,dir,v,r,dano,dono,T0=3.2){traz();soltos.push({tipo,p:p.clone(),d:dir.clone().setY(0).normalize(),v,r,dano,dono,t:0,T:T0,gira:0,foi:new Set(),tiras:[],y:0});if(soltos.length>8)soltos.shift()}
  function passo(dt){
    for(let i=soltos.length-1;i>=0;i--){
      const o=soltos[i];o.t+=dt;o.v*=o.tipo==='areia'?1-.10*dt:1-.05*dt;const x=o.p.x+o.d.x*o.v*dt,z=o.p.z+o.d.z*o.v*dt,u=chao(x,z);let fim=o.t>o.T||u-o.p.y>1.6
      if(!fim){a.set(o.p.x,o.p.y+o.r,o.p.z);b.set(x+o.d.x*o.r*.6,u+o.r,z+o.d.z*o.r*.6);if(motor.geo.cast(a,b,.3,false)<a.distanceTo(b)-1e-3)fim=true}
      if(!fim){o.y=max(0,o.y+(o.p.y-u)*.6);o.p.set(x,u,z);o.gira+=o.v*dt/o.r;if((o.pp=(o.pp??0)-dt)<=0){o.pp=o.tipo==='rolo'?.09:.11;if(o.tipo==='rolo')o.tiras.push([x-o.d.x*o.r*.4,u+.05,z-o.d.z*o.r*.4]);if(o.tiras.length>14)o.tiras.shift();else;if(!leve||random()<.3)po?.roda(a.set(x,u+.2,z),2,2,.8,.7,o.tipo==='rolo'?0xfff8ec:0xf0c888,.4)}
        for(const h of luta.ganchos.heroes()){if(o.foi.has(h))continue;const p=h.motor.position;if(hypot(p.x-x,p.z-z)<o.r+.55&&p.y<u+o.r*1.75&&p.y>u-2){o.foi.add(h);h.harm(o.dano,o.d.clone());som('tranco');F.pop(a.copy(p).setY(p.y+1.7),o.tipo==='rolo'?'ENROLOU!':'POFT!')}}}
      if(fim){soltos.splice(i,1);po?.roda(a.copy(o.p).setY(o.p.y+o.r*.5),leve?6:16,7,1.5*o.r,1,o.tipo==='rolo'?0xfff8ec:0xf0c888,.9);som(o.tipo==='rolo'?'papel':'tranco')}
    }
    desenha()
  }
  const m4=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),s=V(),X=V(1,0,0)
  function desenha(){
    if(!malhas)return;const n={areia:0,rolo:0,tira:0},poe=(k,p,q,x,y,z)=>{if(n[k]<malhas[k].instanceMatrix.count)malhas[k].setMatrixAt(n[k]++,m4.compose(p,q,s.set(x,y,z)))}
    for(const o of soltos){const w=atan2(o.d.x,o.d.z),c=min(1,o.t*5),r=o.tipo==='rolo'?o.r*(1-.35*o.t/o.T):o.r;q.setFromAxisAngle(up,w).multiply(q2.setFromAxisAngle(X,o.gira));poe(o.tipo,a.set(o.p.x,o.p.y+r*c,o.p.z),q,r*c,r*c,r*c);q.setFromAxisAngle(up,w);for(let i=1;i<o.tiras.length;i++){const A=o.tiras[i-1],B=o.tiras[i],l=hypot(B[0]-A[0],B[2]-A[2]);poe('tira',a.set((A[0]+B[0])/2,(A[1]+B[1])/2+.02*(i%3),(A[2]+B[2])/2),q,o.r*1.3,1,l*1.1)}}
    for(const k in malhas){malhas[k].count=n[k];malhas[k].visible=n[k]>0;if(n[k])malhas[k].instanceMatrix.needsUpdate=true}
  }
  // --- The small ones -------------------------------------------------------------------------------
  const longeDe=(f,q)=>{const x=q.x-f.p.x,z=q.z-f.p.z,l=hypot(x,z)||1;return [x/l,z/l,l]},R={}
  // Round to one side with its tail up; and then the tail.
  R.escorpiao=(f,dt,h,q)=>{
    const [x,z,far]=longeDe(f,q);if(f.mode!=='punch')olha(f,q,dt,9)
    if(f.saltou){f.v.y-=G()*dt;if(F.slide(f,dt).floor){f.saltou=false;f.mode='stand';f.wait=.5+random()*.5;po?.roda(f.p,4,3,.8,.7,0xf0c888,.4)}return}
    if(f.mode==='stand'){f.boca=.06*sin(f.age*7);const v=far>2.9?(far>9?6.2:4.2):far<1.8?-3:0;pes(f,x*v+z*2.0*f.flip,z*v-x*2.0*f.flip,dt);if(random()<dt*.5)f.flip*=-1;f.wait-=dt;if(f.wait<=0&&atacando(3)){if(far<3.4){f.mode='wind';f.age=0;f.bateu=false;f.golpe='rabo'}else if(far<17&&far>6&&sparks.length<9&&random()<.5){f.mode='wind';f.age=0;f.golpe='cospe'}else{f.wait=.4;if(far>5&&far<9)salta(f,q,6)}}}
    else if(f.mode==='wind'){pes(f,-x*.6,-z*.6,dt);f.boca=-.34*min(1,f.age/.3);if(f.age>(f.golpe==='rabo'?.46:.55)){f.mode='punch';f.age=0;som('vupt');if(f.golpe==='cospe')tiro(f,q,13.5,{r:1.3,cor:0xc8f04a,alto:1.5})}}
    else{f.boca=f.age<.14?-.34+f.age/.14*1.45:1.1*exp(-(f.age-.14)*5);pes(f,x*(f.age<.16&&f.golpe==='rabo'?5:0),z*(f.age<.16&&f.golpe==='rabo'?5:0),dt);if(!f.bateu&&f.golpe==='rabo'&&f.age>.08&&far<2.7&&abs(q.y-f.p.y)<2){f.bateu=true;h.struck(f,d.set(x,0,z).clone());som('nhac')}if(f.age>.62){f.mode='stand';f.wait=1.0+1.4*random()}}
  }
  // It is in no hurry. It has been at this for three thousand years.
  R.mumia=(f,dt,h,q)=>{
    const [x,z,far]=longeDe(f,q);olha(f,q,dt,f.mode==='stand'?5:3)
    if(f.mode==='stand'){f.boca=-.05+.06*sin(f.age*4+f.phase*9);const v=far>1.9?(far>14?5.2:3.0):0;pes(f,x*v+z*.5*f.flip,z*v-x*.5*f.flip,dt);f.wait-=dt;if(f.wait<=0&&atacando(3)){if(far<2.6&&abs(q.y-f.p.y)<2.4){f.mode='wind';f.age=0;f.golpe='abraca';f.bateu=false}else if(far>4&&far<18&&sparks.length<9&&!motor.geo.occluded(a.copy(f.p).setY(f.p.y+1.4),b.copy(q).setY(q.y+1))){f.mode='wind';f.age=0;f.golpe='rolo'}else f.wait=.4}}
    else if(f.mode==='wind'){pes(f,0,0,dt);f.boca=min(1,f.age/.4)*(f.golpe==='rolo'?1.35:1.0);if(f.age>.56){f.mode='punch';f.age=0;if(f.golpe==='rolo'){tiro(f,q,14,{r:1.7,cor:0xfffaf0,alto:1.2,erra:.4});som('papel')}else som('vupt')}}
    else{f.boca=max(-.55,1-f.age*9);pes(f,x*(f.golpe==='abraca'&&f.age<.2?4:0),z*(f.golpe==='abraca'&&f.age<.2?4:0),dt);if(f.golpe==='abraca'&&!f.bateu&&f.age>.1&&far<2.3&&abs(q.y-f.p.y)<2.2){f.bateu=true;h.struck(f,d.set(x,0,z).clone());som('papel')}if(f.age>.7){f.mode='stand';f.wait=1.4+1.6*random()}}
  }
  // Head down, and straight on; and now and then it takes to the air.
  R.besourinho=(f,dt,h,q)=>{
    const [x,z,far]=longeDe(f,q);if(f.mode!=='punch')olha(f,q,dt,8)
    if(f.saltou){f.boca=min(1.25,(f.boca??0)+dt*8);f.v.y-=G()*.62*dt;if(F.slide(f,dt).floor){f.saltou=false;f.boca=0;f.mode='stand';f.wait=.8+random();if(far<2.2)h.struck(f,d.set(x,0,z).clone())}return}
    f.boca=max(0,(f.boca??0)-dt*5);if(f.mode==='stand'){const v=far>3?5.4:far<2?-2:0;pes(f,x*v+z*2.6*f.flip,z*v-x*2.6*f.flip,dt);if(random()<dt*.7)f.flip*=-1;f.wait-=dt;if(f.wait<=0&&atacando(3)){if(far>5&&far<13&&random()<.6){salta(f,q,8);som('vupt')}else if(far<9){f.mode='wind';f.age=0;f.bateu=false}else f.wait=.4}}
    else if(f.mode==='wind'){pes(f,-x*1.6,-z*1.6,dt);if(random()<dt*24)po?.solta(a.set(f.p.x-x*.7,f.p.y+.15,f.p.z-z*.7),b.set(-x*3+random()-.5,1+random(),-z*3+random()-.5),.5,.5,0xf0c888);if(f.age>.55){f.mode='punch';f.age=0;f.foi_=V(x,0,z)}}
    else{pes(f,f.foi_.x*11.5,f.foi_.z*11.5,dt);if(!f.bateu&&far<1.6&&abs(q.y-f.p.y)<1.6){f.bateu=true;h.struck(f,f.foi_.clone());som('tranco')}if(f.age>.75){f.mode='stand';f.wait=1.3+1.4*random()}}
  }
  // --- The great ones ---------------------------------------------------------------------------------
  const vida=f=>{const k=f.hp/f.hpMax;F.barra(true,max(0,k),f.nome);return k},ajuda=(f,k,...quando)=>{f.chamou??=0;if(f.chamou<quando.length&&k<quando[f.chamou]){f.chamou++;f.chama?.(f);som('alerta')}}
  const tonto=(f,s)=>{f.mode='punch';f.golpe='tonto';f.age=0;f.dura=s;F.pop(F.middle(f,a),'TÔ TONTO!');som('incha')}
  R.ferrao=(f,dt,h,q)=>{
    const [x,z,far]=longeDe(f,q),k=vida(f),brabo=k<.5;ajuda(f,k,.6,.3);if(f.mode!=='punch')olha(f,q,dt,brabo?6:4.6)
    if(f.saltou){f.v.y-=G()*dt;f.boca=-.3;if(F.slide(f,dt).floor){f.saltou=false;f.mode='stand';f.wait=.8;baque(f,5.6,1.5);f.boca=0}return}
    if(f.mode==='stand'){f.boca=.05*sin(f.age*6);const v=far>5?(brabo?6.4:5):far<3?-2:0;pes(f,x*v+z*2.2*f.flip,z*v-x*2.2*f.flip,dt);if(random()<dt*.4)f.flip*=-1;f.wait-=dt;if(f.wait<=0){f.mode='wind';f.age=0;f.n=0;f.bateu=false;const s=random();if(far<6.4)f.golpe=s<.6?'rabo':'gira';else if(s<.40){salta(f,q,11);f.mode='stand';som('alerta')}else f.golpe='cospe';som(f.golpe==='cospe'?'incha':'bip')}}
    else if(f.mode==='wind'){pes(f,0,0,dt);f.boca=-.42*min(1,f.age/.45);if(f.golpe==='rabo'&&f.n!==1&&f.age>.12){f.n=1;f.alvo_=V(q.x,chao(q.x,q.z)+.1,q.z);anel(f.alvo_.clone(),2.3,.6,[2.4,.9,.3])}if(f.age>(f.golpe==='rabo'?.72:.62)){f.mode='punch';f.age=0;f.n=0;som('vupt')}}
    else if(f.golpe==='rabo'){f.boca=f.age<.12?-.42+f.age/.12*1.6:1.18*exp(-(f.age-.12)*2.6);pes(f,0,0,dt);if(!f.n&&f.age>.10){f.n=1;const p=f.alvo_??q;F.flash(a.copy(p).setY(p.y+.5),1.2);po?.roda(a.copy(p),leve?6:14,6,1.6,.9,0xf0c888,.8);som('tranco');for(const o of luta.ganchos.heroes())if(hypot(o.motor.position.x-p.x,o.motor.position.z-p.z)<2.4&&abs(o.motor.position.y-p.y)<2.6)o.harm(8.5,d.set(x,0,z).clone())}if(f.age>.95){f.mode='stand';f.wait=(brabo?.7:1.2)+random()*.8}}
    else if(f.golpe==='gira'){pes(f,x*3,z*3,dt);f.yaw+=dt*12*max(0,1-f.age/.8);f.boca=.2;if(!f.bateu)for(const o of luta.ganchos.heroes()){const g=o.motor.position.distanceTo(f.p);if(g<5.2&&o.motor.position.y-f.p.y<1.5){f.bateu=true;o.harm(8,d.subVectors(o.motor.position,f.p).setY(0).normalize().clone());som('tranco')}}if(f.age>.9){f.mode='stand';f.wait=1+random()*.8}}
    else{pes(f,0,0,dt);const N=brabo?9:6;while(f.n<N&&f.age>f.n*.09){F.middle(f,a);a.y+=1.6*f.size-1;const w=atan2(x,z)+((f.n%3)-1)*.24;b.set(sin(w),clamp((q.y+.9-a.y)/max(3,far-2),-.9,.4),cos(w)).normalize();sparks.push({p:a.clone().addScaledVector(b,2),v:b.clone().multiplyScalar(14),age:0,r:1.9,cor:0xc8f04a});f.n++;f.boca=.5;som('tinta')}f.boca*=exp(-dt*5);if(f.age>1.2){f.mode='stand';f.wait=(brabo?.6:1.1)+random()}}
  }
  // He throws what he is made of; and has a plunger, for the great days.
  R.farao=(f,dt,h,q)=>{
    const [x,z,far]=longeDe(f,q),k=vida(f),brabo=k<.5;ajuda(f,k,.66,.33);if(f.mode!=='punch')olha(f,q,dt,brabo?5:3.8)
    if(f.saltou){f.boca=1;f.v.y-=G()*dt;if(F.slide(f,dt).floor){f.saltou=false;f.mode='stand';f.wait=1;baque(f,6,1.6);f.boca=-.4}return}
    if(f.mode==='stand'){f.boca=-.05+.07*sin(f.age*3);const v=far>5.5?(brabo?4.8:3.6):far<3?-1.4:0;pes(f,x*v,z*v,dt);f.wait-=dt;if(f.wait<=0){f.mode='wind';f.age=0;f.n=0;f.bateu=false;const s=random();f.golpe=far<5?(s<.55?'desentope':'enrola'):s<.55?'rolos':s<.80?'papel':'pula';if(f.golpe==='pula'){salta(f,q,11);f.mode='stand';som('alerta')}else som(f.golpe==='desentope'?'alerta':'bip')}}
    else if(f.mode==='wind'){pes(f,0,0,dt);f.boca=min(1,f.age/.5)*1.5;if(f.golpe==='desentope'&&f.n!==1&&f.age>.1){f.n=1;anel(a.set(f.p.x+x*2.6,f.p.y+.15,f.p.z+z*2.6).clone(),3.6,.7,[2.2,1.6,.6])}if(f.age>.74){f.mode='punch';f.age=0;f.n=0}}
    else if(f.golpe==='tonto'){f.boca=.1*sin(f.age*20);pes(f,0,0,dt);if(f.age>f.dura){f.mode='stand';f.wait=.6}}
    else if(f.golpe==='rolos'){pes(f,0,0,dt);f.boca=max(-.6,1.5-f.age*8);const N=brabo?3:2;if(f.n<N&&f.age>f.n*.50){const w=atan2(q.x-f.p.x,q.z-f.p.z)+(f.n?(f.n%2?.10:-.10):0);d.set(sin(w),0,cos(w));rola('rolo',a.copy(f.p).addScaledVector(d,2.6),d,13.5+f.n,1.15,8,f);som('papel');f.n++;f.boca=1.4}if(f.age>.5*N+.5){f.mode='stand';f.wait=(brabo?.8:1.4)+random()*.7}}
    else if(f.golpe==='papel'){pes(f,0,0,dt);const N=brabo?13:9;f.boca=1+.4*sin(f.age*30);while(f.n<N&&f.age>f.n*.075){F.middle(f,a);a.y+=.9;const w=atan2(x,z)+(f.n/(N-1)-.5)*1.5*(floor(f.n)%2?1:-1);b.set(sin(w),clamp((q.y+.9-a.y)/max(3,far-1.8),-.9,.4),cos(w)).normalize();sparks.push({p:a.clone().addScaledVector(b,1.8),v:b.clone().multiplyScalar(12.5),age:0,r:1.9,cor:0xfffaf0});f.n++;if(f.n%2)som('papel')}if(f.age>1.3){f.mode='stand';f.wait=(brabo?.7:1.3)+random()*.8}}
    else if(f.golpe==='desentope'){f.boca=max(-.7,1.5-f.age*14);pes(f,0,0,dt);if(!f.n&&f.age>.12){f.n=1;a.set(f.p.x+x*2.6,f.p.y+.3,f.p.z+z*2.6);F.pop(b.copy(a).setY(a.y+2),['PLOFT!','CHUPA!','DESENTUPIU!'][floor(random()*3)]);po?.roda(a,leve?6:16,7,1.8,1,0xf0c888,.8);anel(a.clone(),5.5,.4,[2,1.7,1]);som('pisao');for(const o of luta.ganchos.heroes()){const g=hypot(o.motor.position.x-a.x,o.motor.position.z-a.z);if(g<4&&o.motor.position.y-f.p.y<1.5)o.harm(9,d.set(x,0,z).clone())}}if(f.age>1){f.mode='stand';f.wait=1+random()}}
    else{// Round and round, with all of it flying; and then he does not know where he is.
      f.yaw+=dt*14;f.boca=.1;const v=4.6;pes(f,x*v,z*v,dt);if((f.pp=(f.pp??0)-dt)<=0){f.pp=.12;anel(a.copy(f.p).setY(f.p.y+1.2+sin(f.age*9)).clone(),4,.25,[1.8,1.75,1.6]);if(!leve)po?.roda(f.p,2,5,.9,.6,0xfff8ec,1)}for(const o of luta.ganchos.heroes())if(!f.bateu&&o.motor.position.distanceTo(f.p)<4.1){f.bateu=true;o.harm(8.5,d.subVectors(o.motor.position,f.p).setY(0).normalize().clone());F.pop(a.copy(o.motor.position).setY(o.motor.position.y+1.6),'ENROLOU!');som('papel')}if(f.age>2.3)tonto(f,1.7)}
  }
  // Four things she knows: to roll, to fly, to dig, and to call.
  R.rainha=(f,dt,h,q)=>{
    const [x,z,far]=longeDe(f,q),k=vida(f),brabo=k<.5;ajuda(f,k,.70,.42,.18);const poeira=n=>{if(!leve||random()<.4)po?.roda(a.copy(f.p).setY(f.p.y+.2),n,4,1.15,.65,0xf0c888,.5)}
    f.sumido=false;if(f.mode==='stand'){olha(f,q,dt,brabo?5:3.8);f.boca=max(0,(f.boca??0)-dt*3);const v=far>8?(brabo?5.6:4.2):far<4?-2.4:0;pes(f,x*v+z*1.8*f.flip,z*v-x*1.8*f.flip,dt);if(random()<dt*.4)f.flip*=-1;f.wait-=dt
      if(f.wait<=0){f.vez=(f.vez??floor(random()*3))+1;f.golpe=far<5.4&&random()<.4?'chifre':['bola','voa','cava'][f.vez%3];f.mode='wind';f.age=0;f.n=0;f.bateu=false;som(f.golpe==='cava'?'pisao':'alerta')}}
    else if(f.mode==='wind'){olha(f,q,dt,6);pes(f,0,0,dt)
      if(f.golpe==='bola'){if((f.pp=(f.pp??0)-dt)<=0){f.pp=.08;poeira(2)}if(f.age>.8){f.mode='punch';f.age=0}}
      else if(f.golpe==='voa'){f.boca=min(1.3,f.age*2.6);if(f.age>.55){f.mode='punch';f.age=0;f.v.set(0,0,0);f.air=true;som('torpedo')}}
      else if(f.golpe==='cava'){f.boca=0;if((f.pp=(f.pp??0)-dt)<=0){f.pp=.08;poeira(3)}f.funda=min(1,f.age/.6);if(f.age>.62){f.mode='punch';f.age=0;f.v.set(0,0,0)}}
      else if(f.age>.5){f.mode='punch';f.age=0;f.foi_=V(x,0,z);som('vupt')}}
    else if(f.golpe==='tonto'){// On her back almost: now is the time.
      f.boca=1.1+.1*sin(f.age*22);pes(f,0,0,dt);f.aberta=true;if(f.age>f.dura){f.aberta=false;f.mode='stand';f.wait=.7}}
    else if(f.golpe==='chifre'){pes(f,f.foi_.x*13,f.foi_.z*13,dt);if(random()<dt*30)poeira(2);if(!f.bateu&&far<3.6&&abs(q.y-f.p.y)<2.6){f.bateu=true;h.harm(9,f.foi_.clone());som('tranco')}if(f.age>.8){f.mode='stand';f.wait=.9+random()*.6}}
    else if(f.golpe==='bola'){const N=brabo?3:2;olha(f,q,dt,5);pes(f,0,0,dt);if(f.n<N&&f.age>f.n*.85){d.set(x,0,z);rola('areia',a.copy(f.p).addScaledVector(d,3.6),d,brabo?16:13.5,1.45,9,f,3.4);som('tranco');poeira(8);f.n++}if(f.age>.85*N+.2){f.mode='stand';f.wait=(brabo?.8:1.3)+random()*.7}}
    else if(f.golpe==='voa'){
      // Up over whoever it is for; a ring that says where; and down.
      f.boca=1.15+.18*sin(f.age*60);const alto=9.5;if(f.age<1.55){const X=q.x,Z=q.z,Y=max(chao(X,Z),chao(f.p.x,f.p.z))+alto*min(1,f.age/.7),s=1-exp(-dt*3.4);f.p.x+=(X-f.p.x)*s;f.p.z+=(Z-f.p.z)*s;f.p.y+=(Y-f.p.y)*(1-exp(-dt*5));f.v.set(0,0,0);f.air=true;if((f.pp=(f.pp??0)-dt)<=0){f.pp=.26;anel(a.set(f.p.x,chao(f.p.x,f.p.z)+.15,f.p.z).clone(),4.6-1.9*f.age,.26,[2.4,.8,.4]);som('bip')}}
      else{f.p.y-=26*dt;f.air=true;const y=chao(f.p.x,f.p.z);if(f.p.y<=y){f.p.y=y;f.v.set(0,0,0);f.air=false;baque(f,6.6,1.7);anel(a.copy(f.p).setY(y+.2).clone(),9,.55,[2.2,1.7,.9]);som('pisao');tonto(f,brabo?1.5:2.1)}}}
    else{// A hump that runs along; it stops; and there she is.
      if(f.age<1.9){f.sumido=true;f.fresh=.2;const v=min(9.5,far*4);f.p.x+=x*v*dt;f.p.z+=z*v*dt;f.p.y=chao(f.p.x,f.p.z);f.v.set(0,0,0);if((f.pp=(f.pp??0)-dt)<=0){f.pp=.11;poeira(2);anel(a.copy(f.p).setY(f.p.y+.1).clone(),1.8,.3,[1.5,1.1,.6])}}
      else if(f.age<2.45){f.sumido=true;f.fresh=.2;if(f.n<1){f.n=1;f.som_=0;anel(a.copy(f.p).setY(f.p.y+.15).clone(),4.4,.55,[2.4,.8,.4]);som('alerta')}if(random()<dt*14)poeira(2)}
      else{f.funda=max(0,1-(f.age-2.45)*7);if(f.n<2){f.n=2;poeira(leve?6:18);som('estouro');F.pop(a.copy(f.p).setY(f.p.y+3),'CRAU!');for(const o of luta.ganchos.heroes()){const g=hypot(o.motor.position.x-f.p.x,o.motor.position.z-f.p.z);if(g<4.2&&o.motor.position.y-f.p.y<2.2)o.harm(9.5,d.subVectors(o.motor.position,f.p).setY(.4).normalize().clone())}anel(a.copy(f.p).setY(f.p.y+.2).clone(),7,.45,[2,1.5,.8])}pes(f,0,0,dt);if(f.age>3.3){f.funda=0;f.mode='stand';f.wait=(brabo?.7:1.2)+random()*.6}}}
  }
  return {R,passo,soltos,limpa(){soltos.length=0;desenha()}}
}
void bola;void tora;void TAU;void clamp
