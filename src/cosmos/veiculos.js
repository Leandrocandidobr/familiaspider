// What there is to drive out there: the two that get up as robots, one for sand, and a boat.
// They stand about where people live, or come down out of the sky when they
// are called. Whoever drives sits in it; the steps of the game do not move
// them meanwhile (sessao.js, casa.step), and the view is from behind (filma).
//
// A car goes by its four corners on the ground; it slides on what is
// slippery, flies off the top of a hill, and swims. A robot walks, jumps and
// strikes, and whoever is struck by one knows it.
import * as T from 'three'
import {maquina} from './maquinas.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,abs,min,max,hypot,atan2,exp,PI,random,floor}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo_=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},Y=V(0,1,0)
export const VEICULOS={
  brasa:{nome:'Brasa',frase:'Jipe de resgate que vira robô bombeiro',icone:'carro',top:27,turbo:43,pega:15,robo:true,fechado:true},
  canarinho:{nome:'Canarinho',frase:'Bugue ligeiro que vira robô passarinho',icone:'carro',top:31,turbo:50,pega:19,robo:true},
  // (`sobe`: how much a hill holds it back.)
  calango:{nome:'Calango',frase:'Bugue de duna, com rabo e prancha',icone:'carro',top:34,turbo:54,pega:21,sobe:.35},
  lambari:{nome:'Lambari',frase:'Lancha pra voar por cima da onda',icone:'mergulho',top:30,turbo:48,pega:15,mar:true},
  // Under water: it goes any way its driver looks.
  boto:{nome:'Boto',frase:'Submarino cor-de-rosa que solta torpedo',icone:'mergulho',top:14,turbo:27,pega:9,sub:true},
  // The one for the water that gets up: on its feet it goes over the floor of the sea, and out of it.
  pirarucu:{nome:'Pirarucu',frase:'Submarino que vira robô mergulhador',icone:'robo',top:15,turbo:30,pega:9,sub:true,robo:true,fechado:true}
}

export function veiculos({cena,tinta,terra,S,po,som=()=>{},sente=()=>{},leve=false,jogo,luta,fere,dispara,aspecto=()=>1,secos=()=>[],topo=()=>false,tomba=()=>{}}){
  const E1=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion(),a=V(),b=V(),n=V(),quieto={x:0,y:0,quiet:true},pose={kind:'cadeira',u:.5,side:1,aim:V(),w:1,t:0}
  const todos=new Map();let mundo=null,atual=null,t=0,cam={yaw:0,pitch:.2,solto:0,p:V(),fov:0,d:9,novo:true},antesFov=0,jumpAntes=false,hitAntes=false
  const novo=id=>{const M=maquina(id,tinta);cena.add(M.raiz);const o={id,D:VEICULOS[id],M,p:V(),yaw:0,pitch:0,roll:0,vel:V(),vy:0,noChao:true,base:0,robo:false,muda:0,estado:'parado',tt:0,ritmo:0,vira:0,fase:0,soco:0,bateu:false,cala:0,hop:0,passoF:0};todos.set(id,o);return o}
  const g=()=>9.8*(mundo?.g??1)

  // --- What it stands on, and what it runs into -----------------------------------------------------
  const local=(s,x,z)=>{const dx=x-s.x,dz=z-s.z;return [dx*s.cos-dz*s.sin,dx*s.sin+dz*s.cos]}
  function piso(x,z,y,sobe=.75,fundo=false){
    let h=terra.chao(x,z);if(mundo?.mar&&!fundo)h=max(h,-.62);S.query(x,z,x,z,c=>{for(const s of c){if(s.maxY>y+sobe||s.maxY<=h||x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ)continue;if(s.r?hypot(x-s.x,z-s.z)<s.r:(()=>{const [u,v]=local(s,x,z);return abs(u)<s.w/2&&abs(v)<s.d/2})())h=s.maxY}});return h
  }
  // Out of the walls, a round body of radius r; tells how hard it met them.
  // (A tree, when it goes at any speed, is what gives way.)
  const tombam=[]
  function encosta(o,r,alt,sobe){
    let bate=0;tombam.length=0;S.query(o.p.x-r,o.p.z-r,o.p.x+r,o.p.z+r,c=>{for(const s of c){
      if(s.maxY<o.p.y+sobe||s.minY>o.p.y+alt||s===o.solido||s.tag==='hero')continue;let nx,nz,d
      if(s.r){const dx=o.p.x-s.x,dz=o.p.z-s.z,l=hypot(dx,dz)||1e-4;d=s.r+r-l;nx=dx/l;nz=dz/l}else{const [u,v]=local(s,o.p.x,o.p.z),cu=clamp(u,-s.w/2,s.w/2),cv=clamp(v,-s.d/2,s.d/2);let du=u-cu,dv=v-cv,l=hypot(du,dv);if(l<1e-4){const pu=s.w/2-abs(u),pv=s.d/2-abs(v);if(pu<pv){du=Math.sign(u)||1;dv=0;d=pu+r}else{du=0;dv=Math.sign(v)||1;d=pv+r}l=1}else d=r-l;du/=l;dv/=l;nx=du*s.cos+dv*s.sin;nz=-du*s.sin+dv*s.cos}
      if(d<=0)continue;if(s.arvore&&hypot(o.vel.x,o.vel.z)>5.5){tombam.push(s.arvore);continue}o.p.x+=nx*d;o.p.z+=nz*d;const k=o.vel.x*nx+o.vel.z*nz;if(k<0){bate=max(bate,-k);o.vel.x-=nx*k*1.35;o.vel.z-=nz*k*1.35}
    }});for(const q of tombam){tomba(q,o.vel.x,o.vel.z);const k=o.robo?.96:.88;o.vel.x*=k;o.vel.z*=k;o.treme=max(o.treme??0,.35);sente(false)}return bate
  }
  const pancada=(o,k)=>{if(k<5)return;som('tranco');sente(k>14);po.roda(a.copy(o.p).setY(o.p.y+.8),leve?3:7,5,1.1,.5,0xe8e2d8,.8);o.treme=max(o.treme??0,min(1,k/18))}

  // --- By the wheel -------------------------------------------------------------------------------------
  function roda(o,dt,i){
    const D=o.D,M=o.M,E=M.E,F=sin(o.yaw),C=cos(o.yaw);let fr=o.vel.x*F+o.vel.z*C,la=o.vel.x*C-o.vel.z*F
    const x=clamp(i?.x||0,-1,1),y=clamp(i?.y||0,-1,1),turbo=!!i?.grip,gas=i?(y<-.45?y:clamp(hypot(x,y)*(y>-.2?1:.4),0,1)):0
    const mar=!!mundo.mar,chao=terra.chao(o.p.x,o.p.z),nada=mar&&chao<-.5&&o.p.y<.4,liso=mundo.id==='picole'||mundo.cara==='gelo'?1.7:nada&&!D.mar?1.6:D.mar?2.1:turbo?3.4:5.2
    const top=(turbo?D.turbo:D.top)*(nada&&!D.mar?.42:1);if(o.noChao){
      const quer=gas*top*(gas<0?.36:1),k=gas===0?6:(gas>0)===(fr>=-.5)?D.pega*(turbo?1.55:1):30;fr+=clamp(quer-fr,-k*dt*(abs(quer)<abs(fr)?1.1:1),k*dt);la*=exp(-dt*liso);fr-=g()*.55*(D.sobe??1)*sin(o.pitch)*dt*(abs(fr)<.6&&!gas?0:1)
    }
    o.vira+=(x-o.vira)*(1-exp(-dt*7));const w=-o.vira*2.05*clamp(abs(fr)/8,0,1)*(1-.50*clamp(abs(fr)/D.turbo,0,1))*(fr<-.5?-1:1)*(o.noChao?1:.35);o.yaw+=w*dt
    // It goes the way it went, and is brought round to where it looks.
    const F2=sin(o.yaw),C2=cos(o.yaw);if(o.noChao){o.vel.x=F*fr+C*la;o.vel.z=C*fr-F*la}
    if(i?.jump&&!jumpAntes&&o.noChao&&o.hop<=0){o.vy=6.2+.10*abs(fr);o.noChao=false;o.hop=.5;som('pulo');for(let k=0;k<(leve?2:6);k++)po.solta(a.set(o.p.x+(random()-.5)*2,o.p.y+.2,o.p.z+(random()-.5)*3),b.set((random()-.5)*4,-2,(random()-.5)*4),1.1,.45,0x9fe8ff,{brasa:true})}o.hop-=dt
    // A cliff is a cliff: it takes what one came with, and then gives one back.
    let ing=0;if(mundo.paredao&&o.noChao){terra.chao(o.p.x+o.vel.x*.06,o.p.z+o.vel.z*.06);const {x:gx,z:gz}=terra.g,m=hypot(gx,gz),k=ing=clamp((m-1.05)/.9,0,1);if(k>0){const u=(o.vel.x*gx+o.vel.z*gz)/m,s=(u>0?u*(1-exp(-dt*10*k)):0)+26*k*dt;o.vel.x-=gx/m*s;o.vel.z-=gz/m*s}}
    o.p.x+=o.vel.x*dt;o.p.z+=o.vel.z*dt
    if(D.mar&&terra.chao(o.p.x+F2*2.4*Math.sign(fr||1),o.p.z+C2*2.4*Math.sign(fr||1))>-.35){o.p.x-=o.vel.x*dt;o.p.z-=o.vel.z*dt;if(hypot(o.vel.x,o.vel.z)>6)pancada(o,9);o.vel.multiplyScalar(-.25)}
    const bate=encosta(o,D.fechado?1.55:1.35,2.1,.75);if(bate)pancada(o,bate)
    // The four corners of it.
    const L=M.D.eixo[0]*.95,W=M.D.vao+.45,cx=F2,cz=C2,rx=C2,rz=-F2,onda=D.mar||nada?(X,Z)=>.10*sin(t*1.5+X*.21)+.08*sin(t*1.1+Z*.27):null,H=(f,s)=>{const X=o.p.x+cx*f+rx*s,Z=o.p.z+cz*f+rz*s;return D.mar?onda(X,Z)-.05:piso(X,Z,o.p.y)+(onda&&terra.chao(X,Z)<-.4?onda(X,Z):0)},fe=H(L,-W),fd=H(L,W),te=H(-L,-W),td=H(-L,W),hf=(fe+fd)/2,ht=(te+td)/2,h=max((hf+ht)/2,H(0,0)-.12)
    const sobeV=clamp((h-o.base)/dt,-22,22-19*ing);o.base=h
    if(o.noChao&&o.p.y-h<.55&&o.vy-sobeV<4.2){o.vy=sobeV;o.p.y=h}else{
      o.vy-=g()*(1+.35*clamp(mundo.g??1,.3,1))*dt;o.p.y+=o.vy*dt;if(o.p.y<=h){const k=sobeV-o.vy;o.p.y=h;if(k>6.5){pancada(o,k*.9);if(!mar)po.roda(a.copy(o.p),leve?4:9,6,1.6,.8,mundo.poCor??0xd8d0c4,.5)}o.vy=max(0,sobeV);o.noChao=true}else o.noChao=false
    }
    const pq=o.noChao?atan2(ht-hf,2*L):clamp(-o.vy*.02,-.3,.35),rq=o.noChao?atan2((fd+td)-(fe+te),4*W):o.roll*exp(-dt*.6),k=1-exp(-dt*(o.noChao?12:1.8));o.pitch+=(clamp(pq,-.95,.95)-clamp(gas-fr/top,-1,1)*.045-o.pitch)*k;o.roll+=(clamp(rq,-.8,.8)-o.vira*clamp(abs(fr)/20,0,1)*(D.mar?-.24:.05)-o.roll)*k
    const v=hypot(o.vel.x,o.vel.z);o.rapido=v;E.gira+=fr*dt/M.D.vao;E.vira=o.vira;E.susp.forEach((s,k)=>{E.susp[k]=s+((o.noChao?.05*sin(t*(9+k)+k*2)*clamp(v/12,0,1):-.10)-s)*min(1,dt*14)})
    // Dust, or water, off the wheels.
    if(o.noChao&&v>4&&random()<dt*(leve?7:26)*clamp(v/20,.2,1.6)){const s=random()<.5?-1:1,agua=nada||D.mar;po.solta(a.set(o.p.x-cx*L*1.1+rx*s*.9,o.p.y+.25,o.p.z-cz*L*1.1+rz*s*.9),b.set(-o.vel.x*.12+rx*s*(agua?4:1),agua?3.4:1.6+random(),-o.vel.z*.12+rz*s*(agua?4:1)),(agua?.9:1.05)*(.7+.5*random())*(1+abs(la)*.06),agua?.5:.75,agua?0xf2fbff:mundo.poCor??0xd8d0c4,{peso:agua?9:0})}
    if(turbo&&gas>0&&random()<dt*(leve?10:40))for(const s of [-1,1])po.solta(a.set(o.p.x-cx*(L+.9)+rx*s*.42,o.p.y+.85,o.p.z-cz*(L+.9)+rz*s*.42),b.set(-cx*9,.4,-cz*9),.62,.24,s>0?0xffb04a:0xffe08a,{brasa:true})
    return {fr,la,gas,turbo,v}
  }

  // --- Down in the water ------------------------------------------------------------------------------------
  // As somebody swims (nado.js): on the way they look, but heavier.
  function navega(o,dt,i){
    const D=o.D,x=clamp(i?.x||0,-1,1),y=clamp(i?.y||0,-1,1),turbo=!!i?.grip,p=o.p,v=o.vel,pit=cam.pitch-.20,sy=sin(cam.yaw),cy=cos(cam.yaw),cp=cos(pit);b.set(-sy*cp*y+cy*x,-sin(pit)*y+(i?.jump?1:0)-(i?.dive?1:0),-cy*cp*y-sy*x);const l=min(1,b.length());if(l>.05)b.normalize()
    b.multiplyScalar(l*(turbo?D.turbo:D.top));v.lerp(b,1-exp(-dt*(l>.05?1.9:1.1)));if(l<.05)v.y+=.18*sin(t*1.2)*dt;p.addScaledVector(v,dt)
    // Off the ground, the walls, the domes; and no higher than the top of the water.
    let bate=0;const R=1.35,fora=(nx,ny,nz,d)=>{p.x+=nx*d;p.y+=ny*d;p.z+=nz*d;const k=v.x*nx+v.y*ny+v.z*nz;if(k<0){bate=max(bate,-k);v.x-=nx*k*1.3;v.y-=ny*k*1.3;v.z-=nz*k*1.3}},F=sin(o.yaw),C=cos(o.yaw)
    for(const s of [2.0,0,-2.0]){const h=terra.chao(p.x+F*s*cos(o.pitch),p.z+C*s*cos(o.pitch))+1.05-(p.y-sin(o.pitch)*s);if(h>0){const gx=terra.g.x,gz=terra.g.z,q=hypot(gx,1,gz);fora(-gx/q,1/q,-gz/q,h/q)}}
    S.query(p.x-R,p.z-R,p.x+R,p.z+R,c=>{for(const s of c){if(s===o.solido||s.tag==='hero'||p.y-R>s.maxY||p.y+R<s.minY)continue;const cyy=clamp(p.y,s.minY,s.maxY);let nx,ny=p.y-cyy,nz;if(s.r){const dx=p.x-s.x,dz=p.z-s.z,q=hypot(dx,dz)||1e-4,k=min(q,s.r);nx=dx-dx/q*k;nz=dz-dz/q*k}else{const [u,w]=local(s,p.x,p.z),du=u-clamp(u,-s.w/2,s.w/2),dw=w-clamp(w,-s.d/2,s.d/2);nx=du*s.cos+dw*s.sin;nz=-du*s.sin+dw*s.cos}const d=hypot(nx,ny,nz);if(d>=R)continue;if(d<1e-3)fora(0,1,0,s.maxY-p.y+R);else fora(nx/d,ny/d,nz/d,R-d)}})
    for(const s of secos()){n.set(p.x-s.x,p.y-s.y,p.z-s.z);const d=n.length(),r=s.r+2.1;if(d<r&&d>.01)fora(n.x/d,n.y/d,n.z/d,r-d)}
    if(p.y>-1.5&&v.y>.2&&topo())p.y=min(p.y,-1.8);if(p.y>-.72){p.y=-.72;if(v.y>0)v.y=0}
    if(bate>4)pancada(o,min(16,bate))
    const h=hypot(v.x,v.z),s=v.length();if(h>.7){const d=atan2(sin(atan2(v.x,v.z)-o.yaw),cos(atan2(v.x,v.z)-o.yaw)),g=clamp(d,-dt*2.9,dt*2.9);o.yaw+=g;o.vira+=(clamp(-d*1.6,-1,1)-o.vira)*(1-exp(-dt*5))}else o.vira*=exp(-dt*3)
    o.pitch+=((s>.8?-clamp(atan2(v.y,max(h,1.4)),-1.05,1.05):0)-o.pitch)*(1-exp(-dt*3.6));o.roll+=(o.vira*.42*clamp(s/10,0,1)+.03*sin(t*1.1)-o.roll)*(1-exp(-dt*3.5));o.rapido=s;o.M.E.gira+=(2+s*2.2)*dt;o.vy=v.y;o.noChao=false
    if(random()<dt*(leve?8:26)*clamp(.15+s/16,0,1.6)){a.set((random()-.5)*.7,.12+(random()-.5)*.7,-3.1).applyMatrix4(o.M.raiz.matrixWorld);po.solta(a,b.copy(v).multiplyScalar(-.12).setY(.7+random()),.07+.20*random()**2,1.1+random(),0xe8fcff,{bolha:true,peso:-2.4,segura:1.7,de:.6})}
    return {fr:s,la:0,gas:l,turbo:turbo&&l>.2,v:s}
  }

  // --- On two legs ------------------------------------------------------------------------------------------
  function anda(o,dt,i,yaw){
    const E=o.M.E,x=clamp(i?.x||0,-1,1),y=clamp(i?.y||0,-1,1),l=min(1,hypot(x,y)),corre=!!i?.grip,ave=o.M.D.ave,quer=l*(corre?(ave?21:18):(ave?11:9.5)),fx=-sin(yaw),fz=-cos(yaw);let dx=0,dz=0;if(l>.08){dx=(fx*y-fz*x)/l;dz=(fz*y+fx*x)/l}
    const k=1-exp(-dt*(o.noChao?7:1.6));if(o.muda<=0){o.vel.x+=(dx*quer-o.vel.x)*k;o.vel.z+=(dz*quer-o.vel.z)*k}else{o.vel.x*=exp(-dt*3);o.vel.z*=exp(-dt*3)}
    const v=hypot(o.vel.x,o.vel.z);if(l>.08&&o.muda<=0){const d=atan2(sin(atan2(dx,dz)-o.yaw),cos(atan2(dx,dz)-o.yaw));o.yaw+=clamp(d,-dt*6.5,dt*6.5)}
    if(i?.jump&&!jumpAntes&&o.noChao&&o.muda<=0){o.vy=Math.sqrt(2*g()*1.35*(ave?8.5:6.2));o.noChao=false;E.agacha=0;som('pulo');sente(false);po.roda(a.copy(o.p),leve?4:8,5,1.5,.7,mundo.poCor??0xd8d0c4,.5)}
    // A bird's wings hold it, for as long as one asks.
    const plana=ave&&i?.jump&&!o.noChao&&o.vy<0,funda=!!o.D.sub,agua=funda&&mundo.mar&&o.p.y<-1.6
    // Down there it is held up by the water, and by its own screws while one asks for it.
    if(agua&&o.muda<=0){o.vy+=(i?.jump?15:0)*dt-(i?.dive?16:0)*dt;o.vy*=exp(-dt*1.4);if(i?.jump&&o.vy>.5)o.noChao=false;o.M.E.gira+=(i?.jump?26:6)*dt;if(random()<dt*(leve?6:i?.jump?26:7)){a.set((random()-.5)*1.4,3.6+random(),-1.3).applyMatrix4(o.M.raiz.matrixWorld);po.solta(a,b.set(0,1.2+random(),0),.08+.18*random()**2,1.2+random(),0xe8fcff,{bolha:true,peso:-2.4,segura:1.7,de:.6})}}
    o.p.x+=o.vel.x*dt;o.p.z+=o.vel.z*dt;encosta(o,1.25,4.6,1.0);for(const s of funda?secos():[]){n.set(o.p.x-s.x,o.p.y+2.4-s.y,o.p.z-s.z);const d=n.length(),r=s.r+3;if(d<r&&d>.01){o.p.x+=n.x/d*(r-d);o.p.z+=n.z/d*(r-d);if(n.y>s.r*.6)o.p.y+=n.y/d*(r-d)}}
    const h=funda?piso(o.p.x,o.p.z,o.p.y,1.05,true):mundo.mar?max(piso(o.p.x,o.p.z,o.p.y,1.05),-1.7):piso(o.p.x,o.p.z,o.p.y,1.05)
    if(o.noChao&&o.p.y-h<.8&&o.vy<=.1){o.p.y+=(h-o.p.y)*(1-exp(-dt*16));o.vy=0;o.ar=0}
    else{o.vy-=g()*1.35*dt*(plana?.16:agua?.34:1);if(plana)o.vy=max(o.vy,-3.2);o.p.y+=o.vy*dt;o.noChao=false;if(o.p.y<=h){const k=-o.vy;o.p.y=h;o.vy=0;o.noChao=true;E.cai=min(1,k/16);som('pisao');sente(k>10);o.treme=min(1,k/18);if(!agua)po.roda(a.copy(o.p),leve?5:14,8,2.2,.9,mundo.poCor??0xd8d0c4,.7);if(k>8)onda(o,5.6,3)}}
    E.ar+=((o.noChao?0:1)-E.ar)*(1-exp(-dt*8));E.cai*=exp(-dt*5);E.anda+=((o.noChao?min(1,v/11):0)-E.anda)*(1-exp(-dt*9));const antes=floor(E.fase/PI);E.fase+=v*dt/o.M.D.passada*PI*(v>12?.80:1);if(o.noChao&&v>2&&floor(E.fase/PI)!==antes){som('pisada');o.treme=max(o.treme??0,.16);if(!leve)po.roda(a.copy(o.p),4,3,1,.6,mundo.poCor??0xd8d0c4,.35)}
    // Its fists.
    if(o.soco>0){o.soco-=dt/.46;const p=1-o.soco;if(p>.34&&!o.bateu){o.bateu=true;const P=o.M.punho(V());a.set(sin(o.yaw),0,cos(o.yaw));P.addScaledVector(a,.6);jogo.suit.ring(P.clone(),2.6,.28,[2,1.6,.7],false,a.clone());let foi=0;for(const f of [...luta.foes]){if(!luta.alive(f))continue;b.copy(f.p).sub(o.p);const d=hypot(b.x,b.z);if(d<4.6+.5*f.size&&(b.x*a.x+b.z*a.z)/(d||1)>.25&&abs(b.y)<5.5){fere(f,{dano:f.boss?4:8,de:{}},b.clone().setY(0).normalize());f.v&&!f.boss&&(f.v.y=6);foi++;luta.mundo.pop(V(f.p.x,f.p.y+1.6*f.size,f.p.z),['POW!','TUM!','CATAPLOFT!','PLAU!'][floor(random()*4)])}}som(foi?'pancadao':'vupt');if(foi)sente(true)}}
    else if(i?.hit&&!hitAntes&&o.muda<=0){o.soco=1;o.bateu=false;E.lado*=-1}
    E.soco=max(0,o.soco);o.pitch+=(0-o.pitch)*min(1,dt*6);o.roll+=(0-o.roll)*min(1,dt*6);o.rapido=v;return {v,gas:l,turbo:corre}
  }
  // The ground jumps under whoever is near.
  function onda(o,R,dano){jogo.suit.ring(V(o.p.x,o.p.y+.3,o.p.z),R*.8,.45,[1.8,1.5,1],false,V(0,1,0));for(const f of [...luta.foes]){if(!luta.alive(f))continue;const d=hypot(f.p.x-o.p.x,f.p.z-o.p.z);if(d<R+.4*f.size&&abs(f.p.y-o.p.y)<4)fere(f,{dano:dano*(1-.4*d/R),de:{}},a.set(f.p.x-o.p.x,0,f.p.z-o.p.z).normalize().clone())}}
  // (One for the water has to have water about it to go down again.)
  const cabeSub=o=>!o.D.sub||!!mundo.mar&&terra.chao(o.p.x,o.p.z)<-3.4
  function transforma(o){
    if(!o.D.robo||o.muda>0||o.robo&&!cabeSub(o))return;if(o.D.sub){o.p.y=o.robo?min(-.9,max(o.p.y+2.4,terra.chao(o.p.x,o.p.z)+1.4)):max(terra.chao(o.p.x,o.p.z)+.05,o.p.y-2);o.pitch=o.roll=0}
    o.robo=!o.robo;o.muda=1.35;som('transforma');sente(true);if(o.robo){o.vy=o.D.sub?1:max(o.vy,4.5*Math.sqrt(mundo.g??1)+1);o.noChao=false}for(let k=0;k<(leve?5:18);k++){const w=random()*6.28;po.solta(a.set(o.p.x+cos(w)*1.4,o.p.y+1+random()*2,o.p.z+sin(w)*1.4),b.set(cos(w)*7,3+random()*4,sin(w)*7),.5,.5,k%2?0xffe08a:0x9fe8ff,{brasa:true,peso:9})}cam.solto=0
    return o.robo
  }

  // --- In and out, and out of the sky ----------------------------------------------------------------------------
  function firma(o){o.solido?.away?.();o.solido=null;if(o===atual||o.estado!=='parado')return;const D=o.M.D,r=o.robo;o.solido=S.add({x:o.p.x,z:o.p.z,y:o.p.y-(o.D.sub?.8:0),w:r?2.6:D.largo*2-1,d:r?1.8:D.longo*2-.6,h:r?D.alt*.8:o.D.mar?.95:o.D.sub?1.6:1.9,yaw:o.yaw,tag:'building',grip:true})}
  function entra(o){
    if(atual||!o)return;atual=o;o.solido?.away?.();o.solido=null;o.estado='uso';o.base=o.p.y;o.vy=0;o.noChao=true;cam.yaw=o.robo?jogo.lens.yaw:o.yaw+PI;cam.pitch=.22;cam.novo=true;cam.solto=0;if(o.D.sub)cam.pitch=.26;antesFov=jogo.camera?.fov??0;som('entra');const m=jogo.motor;m.velocity.set(0,0,0);m.action.mode='ground';hitAntes=jumpAntes=true;return o
  }
  function sai(){
    const o=atual;if(!o)return;const r=o.robo?2.6:o.M.D.largo+.5,alt=o.p.y+1.6;let onde=o.D.mar?[o.p.x,o.p.y+1.05,o.p.z]:o.D.sub?[o.p.x+cos(o.yaw)*2.1,max(o.p.y-.4,terra.chao(o.p.x+cos(o.yaw)*2.1,o.p.z-sin(o.yaw)*2.1)+.1),o.p.z-sin(o.yaw)*2.1]:null;if(!onde)for(const w of [PI/2,-PI/2,PI,0]){const x=o.p.x+sin(o.yaw+w)*r*(abs(w)===PI/2?1:1.7),z=o.p.z+cos(o.yaw+w)*r*(abs(w)===PI/2?1:1.7),y=piso(x,z,o.p.y,2.2);let livre=true;S.query(x-.4,z-.4,x+.4,z+.4,c=>{for(const s of c)if(s!==o.solido&&s.maxX>x-.4&&s.minX<x+.4&&s.maxZ>z-.4&&s.minZ<z+.4&&s.maxY>y+.6&&s.minY<y+1.6)livre=false});if(livre&&(!mundo.mar||terra.chao(x,z)>-.6||w===0)){onde=[x,max(y,o.p.y-1)+.1,z];break}}
    atual=null;o.estado='parado';o.vel.set(0,0,0);onde??=[o.p.x,alt+(o.robo?5:1.4),o.p.z];const R=jogo.actor.root;R.rotation.set(0,o.yaw,0);R.visible=true;jogo.leva({position:onde,heading:o.yaw,view:{yaw:cam.yaw,pitch:.14,zoom:6}});firma(o);som('sai');return o
  }
  // `onde`: {x,z}: it falls from up there, and is caught by its own jets.
  function chama(id,onde,yaw=0){let o=todos.get(id);if(o===atual&&o)return o;o??=novo(id);o.solido?.away?.();o.solido=null;o.robo=false;o.M.E.t=0;o.estado='vem';o.tt=0;o.p.set(onde.x,0,onde.z);o.yaw=yaw;o.pitch=o.roll=0;o.vel.set(0,0,0);o.vy=0;o.base=VEICULOS[id].sub?onde.y:VEICULOS[id].mar?0:piso(onde.x,onde.z,1e5);o.p.y=o.base;som('carga');return o}
  function deixa(id,x,z,yaw,y=null){const o=todos.get(id)??novo(id);o.estado='parado';o.robo=false;o.M.E.t=0;o.p.set(x,y??(VEICULOS[id].mar?0:piso(x,z,1e5)),z);o.yaw=yaw;o.pitch=o.roll=0;o.vel.set(0,0,0);o.vy=0;assenta(o);firma(o);return o}
  // Level with the ground it stands on.
  function assenta(o){if(o.D.mar||o.D.sub)return;const L=o.M.D.eixo[0]*.95,W=o.M.D.vao+.45,F=sin(o.yaw),C=cos(o.yaw),H=(f,s)=>piso(o.p.x+F*f+C*s,o.p.z+C*f-F*s,o.p.y+1.2),fe=H(L,-W),fd=H(L,W),te=H(-L,-W),td=H(-L,W);o.pitch=atan2((te+td-fe-fd)/2,2*L);o.roll=atan2((fd+td)-(fe+te),4*W);o.p.y=(fe+fd+te+td)/4}

  function desenha(o){
    const M=o.M,E=M.E;E.tempo=t;const quer=o.robo?1:0;E.t+=clamp(quer-E.t,-1,1)?0:0;M.raiz.position.copy(o.p);M.raiz.quaternion.setFromEuler(E1.set(o.pitch,o.yaw,o.roll))
    // (That one comes along out of the blue.)
    if(o.estado==='vem'&&o.D.sub){const k=min(1,o.tt/1.5),h=(1-k)**2*70;M.raiz.position.x-=sin(o.yaw)*h;M.raiz.position.z-=cos(o.yaw)*h;E.gira=o.tt*30}
    else if(o.estado==='vem'){const k=min(1,o.tt/1.5),h=(1-k)**2*90+.5*sin(k*PI)*(k>.7?1:0);M.raiz.position.y+=h}
    if(o.treme>0){M.raiz.position.y+=sin(t*70)*.05*o.treme}M.raiz.updateMatrixWorld(true);M.veste()
  }
  // Each step of the game. True: whoever plays is in one of these, and it has moved them.
  function passo(dt,i,yaw){
    t+=dt
    for(const o of todos.values()){
      o.treme=max(0,(o.treme??0)-dt*3);const E=o.M.E;if(o.muda>0){o.muda-=dt}
      if(o.estado==='vem'){o.tt+=dt;if(!o.D.sub&&random()<dt*(leve?10:40)&&o.tt<1.5)po.solta(a.set(o.p.x+(random()-.5)*2,o.p.y+(1-o.tt/1.5)**2*90,o.p.z+(random()-.5)*2),b.set(0,-8,0),1.4,.5,0xffc86a,{brasa:true});if(o.tt>=1.5){o.estado='parado';assenta(o);firma(o);som(o.D.sub?'golfinho':'pousou');sente(!o.D.sub);if(!o.D.sub)po.roda(o.p,leve?6:18,11,2.6,1.2,mundo.poCor??0xd8d0c4,.7)}}
    }
    const o=atual;if(!o){for(const o of todos.values()){o.M.E.t=o.robo?1:0;if(o.p.distanceToSquared(jogo.motor.position)<90000)desenha(o),o.M.raiz.visible=true;else o.M.raiz.visible=false}return false}
    i??={x:0,y:0};const E=o.M.E;let r
    // From the one shape to the other, while it goes on.
    if(o.muda>0){const k=1-clamp(o.muda/1.35,0,1);E.t=o.robo?k:1-k}else E.t=o.robo?1:0
    r=o.D.sub&&!o.robo?navega(o,dt,o.muda>0?null:i):o.robo||o.muda>.5&&!o.robo?anda(o,dt,o.muda>0?null:i,cam.yaw):roda(o,dt,o.muda>0?null:i)
    // Whom it meets on the way.
    if(!o.robo&&r.v>8)for(const f of [...luta.foes]){if(!luta.alive(f)||(f.pisado??-9)>t-.9)continue;b.copy(f.p).sub(o.p);if(hypot(b.x,b.z)<2.3+.4*f.size&&abs(b.y)<2.6){f.pisado=t;fere(f,{dano:3+r.v*.16,de:{}},b.setY(0).normalize().clone());if(!f.boss&&f.v){f.v.x+=o.vel.x*.7;f.v.z+=o.vel.z*.7;f.v.y=7}else o.vel.multiplyScalar(-.3);luta.mundo.pop(V(f.p.x,f.p.y+1.7,f.p.z),['BONK!','STRIKE!','OPA!'][floor(random()*3)]);som('pancadao');sente(true);o.treme=.5}}
    o.cala-=dt;if((o.robo?i.laser:i.hit||i.laser)&&o.cala<=0&&o.muda<=0){o.cala=o.D.sub?.42:o.id==='brasa'?.24:.16;const P=o.M.boca(V());dispara(P,o)}
    // Whoever sits in it goes where it goes.
    const m=jogo.motor,D=o.M.D;m.velocity.copy(o.vel).setY(o.vy);m.runSpeed=0;m.yaw=o.yaw;desenha(o);if(!o.robo&&D.assento&&!o.D.fechado){a.copy(D.assento).applyMatrix4(o.M.raiz.matrixWorld);const tall=jogo.actor.tall??1;m.position.set(a.x,a.y-.46*tall,a.z)}else m.position.set(o.p.x,o.p.y+(o.robo?2.2:.6),o.p.z)
    for(const k of todos.values())if(k!==o)desenha(k);jumpAntes=!!i.jump;hitAntes=!!i.hit;o.leitura=r;return true
  }

  // --- The view ------------------------------------------------------------------------------------------------------
  function olha(l){if(l?.dx||l?.dy){cam.solto=1.6;cam.yaw+=l.dx||0;cam.pitch=clamp(cam.pitch+(l.dy||0),atual?.D.sub?-1.05:-.25,1.1)}}
  function filma(c,dt){
    const o=atual;if(!o)return;const rob=o.M.E.t,W=aspecto()<1,v=o.rapido??0;cam.solto-=dt;const atras=o.yaw+PI
    if(cam.solto<=0&&!o.robo&&!o.D.sub){const re=o.leitura?.fr<-2,quer=re?o.yaw+PI:atras,d=atan2(sin(quer-cam.yaw),cos(quer-cam.yaw));cam.yaw+=d*(1-exp(-dt*(1.1+min(3.2,v*.16))));cam.pitch+=(.20-cam.pitch)*(1-exp(-dt*1.6))}
    const D=((o.D.sub?9.6:o.D.fechado?8.6:7.6)*(W?o.D.sub?1.6:1.95:1)*(1-rob)+13.2*(W?1.42:1)*rob)*(1+.10*clamp(v/40,0,1)),alvoY=((o.D.sub?.9:1.5)*(1-rob)+(o.M.D.alt*.66)*rob);cam.d+=(D-cam.d)*(cam.novo?1:1-exp(-dt*4))
    n.set(o.p.x,o.p.y+alvoY,o.p.z);if(cam.novo)cam.p.copy(n);cam.p.x=n.x;cam.p.z=n.z;cam.p.y+=(n.y-cam.p.y)*(1-exp(-dt*11));cam.novo=false
    a.set(sin(cam.yaw)*cos(cam.pitch),sin(cam.pitch),cos(cam.yaw)*cos(cam.pitch));const K=terra.raio(cam.p,b.copy(cam.p).addScaledVector(a,cam.d),.4),dist=max(2.6,cam.d*K);c.position.copy(cam.p).addScaledVector(a,dist);c.position.y=max(c.position.y,terra.chao(c.position.x,c.position.z)+.7,mundo.mar&&!o.D.sub?.8:-1e9);if(o.D.sub&&o.p.y<-1.4&&c.position.y>-.3)c.position.y=-.3
    if(o.treme>0){c.position.x+=sin(t*51)*.10*o.treme;c.position.y+=sin(t*63)*.10*o.treme}c.lookAt(cam.p.x-a.x*3,cam.p.y+.35-a.y*1,cam.p.z-a.z*3)
    const fov=(W?64:50)+12*clamp((v-14)/34,0,1)*(1-rob);cam.fov+=((fov)-(cam.fov||fov))*(1-exp(-dt*5));if(!cam.fov)cam.fov=fov;if(abs(c.fov-cam.fov)>.02){c.fov=cam.fov;c.updateProjectionMatrix()}c.updateMatrixWorld(true)
    // Them, as the machine leans; unseen where it is shut.
    const R=jogo.actor.root;R.visible=!o.robo&&o.muda<=0&&!o.D.fechado;if(R.visible){const k=jogo.actor.rig?.find(b=>b.name==='hip');void k;R.position.copy(jogo.motor.position);R.rotation.order='YXZ';R.rotation.set(o.pitch,o.yaw,o.roll);R.updateMatrixWorld(true)}
  }
  return {passo,filma,olha,entra,sai,chama,deixa,transforma,cabeSub,todos,quieto,pose,novo,cam,get atual(){return atual},get dentro(){return !!atual},get trocando(){return atual?.muda>0},
    poe(m){for(const o of todos.values()){o.solido?.away?.();o.M.solta()}todos.clear();atual=null;mundo=m},
    limpa(){for(const o of todos.values()){o.solido?.away?.();o.M.solta()}todos.clear();atual=null},
    perto(p,r=3.4){let k=null,l=1e9;for(const o of todos.values()){if(o.estado!=='parado')continue;const d=hypot(o.p.x-p.x,o.p.z-p.z)-(o.robo?1.2:1.3);if(d<r&&abs(p.y-o.p.y)<4&&d<l){l=d;k=o}}return k},
    // And in the water: beside them, and as deep.
    vagaNoMar(p,yaw=0){for(let r=6;r<=26;r+=2.5)for(let i=0;i<12;i++){const w=yaw+((i+1)>>1)*(i&1?1:-1)*PI/6,x=p.x+sin(w)*r,z=p.z+cos(w)*r,h=terra.chao(x,z);if(h>-3.6)continue;const y=min(-1.7,max(p.y+.6,h+1.7));let livre=!secos().some(s=>hypot(x-s.x,y-s.y,z-s.z)<s.r+4);if(livre)S.query(x-3.4,z-3.4,x+3.4,z+3.4,c=>{for(const s of c)if(s.maxX>x-3.4&&s.minX<x+3.4&&s.maxZ>z-3.4&&s.minZ<z+3.4&&s.maxY>y-1.5&&s.minY<y+1.8)livre=false});if(livre)return {x,y,z}}return null},
    // Somewhere about here with room for one, and nothing over it.
    vaga(x0,z0,{de=7,ate=30,mar=false,folga=3.2,yaw=0}={}){for(let r=de;r<=ate;r+=2.4)for(let i=0;i<14;i++){const w=yaw+((i+1)>>1)*(i&1?1:-1)*PI/7,x=x0+sin(w)*r,z=z0+cos(w)*r,h=terra.chao(x,z);if(mar?h>-1.2:mundo.mar&&h<.6)continue;if(!mar&&max(abs(terra.chao(x+2,z)-h),abs(terra.chao(x,z+2)-h),abs(terra.chao(x-2,z)-h),abs(terra.chao(x,z-2)-h))>1.1)continue;let livre=true;S.query(x-folga,z-folga,x+folga,z+folga,c=>{for(const s of c)if(s.maxX>x-folga&&s.minX<x+folga&&s.maxZ>z-folga&&s.minZ<z+folga&&s.maxY>h+.5)livre=false});if(livre)return {x,z}}return null}
  }
}
