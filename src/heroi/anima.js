// How a hero moves. Every tick the state of the body in the city (motor.js)
// picks a movement: a run of recorded poses, or some drawn by hand; from one
// to the next the body never jumps: what is left over of the last one fades
// out. Then hands go to the rope and the wall, feet to the ground, eyes to
// whatever there is to look at.
import {ID,N,nova,copia,volta,alcanca,firma} from './ossos.js'
import {mul,des,gira,eixo,leva,euler} from './quat.js'
import {amostra} from './clipes.js'
import {POSES,CORDA} from './poses.js'
import {golpe} from './golpes.js'

const {PI,sin,cos,abs,min,max,hypot,atan2,exp,sign}=Math,TAU=2*PI,RAD=PI/180
const clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},volta1=a=>atan2(sin(a),cos(a))
const PAR=[];for(const n in ID){const s=n.slice(-2);PAR[ID[n]]=ID[s==='_l'?n.slice(0,-2)+'_r':s==='_r'?n.slice(0,-2)+'_l':n]}
// Two poses mixed, or added a part at a time.
export function mescla(o,a,b,w,so=null){
  const A=a.q,B=b.q,O=o.q
  for(let i=0;i<N;i++){
    const k=4*i,t=so?w*so[i]:w;if(t<=0){if(o!==a){O[k]=A[k];O[k+1]=A[k+1];O[k+2]=A[k+2];O[k+3]=A[k+3]}continue}
    const d=A[k]*B[k]+A[k+1]*B[k+1]+A[k+2]*B[k+2]+A[k+3]*B[k+3],u=d<0?-t:t,s=1-t,x=A[k]*s+B[k]*u,y=A[k+1]*s+B[k+1]*u,z=A[k+2]*s+B[k+2]*u,q=A[k+3]*s+B[k+3]*u,l=1/(Math.sqrt(x*x+y*y+z*z+q*q)||1)
    O[k]=x*l;O[k+1]=y*l;O[k+2]=z*l;O[k+3]=q*l
  }
  const t=so?w*so[0]:w;for(let k=0;k<3;k++)o.p[k]=a.p[k]*(1-t)+b.p[k]*t;return o
}
const E0=nova()
// The same pose seen in a mirror.
export function espelha(o,a){
  if(o===a)a=copia(E0,a);for(let i=0;i<N;i++){const k=4*i,j=4*PAR[i];o.q[k]=a.q[j];o.q[k+1]=-a.q[j+1];o.q[k+2]=-a.q[j+2];o.q[k+3]=a.q[j+3]}
  o.p[0]=-a.p[0];o.p[1]=a.p[1];o.p[2]=a.p[2];return o
}
// The turn that stands the body along `u`, its chest as near `f` as can be.
export function apruma(o,ux,uy,uz,fx,fy,fz){
  let l=hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;let k=ux*fx+uy*fy+uz*fz;fx-=k*ux;fy-=k*uy;fz-=k*uz;l=hypot(fx,fy,fz)
  if(l<1e-3){fx=0;fy=-uz;fz=uy;l=hypot(fx,fy,fz);if(l<1e-3){fy=0;fz=1;l=1}}fx/=l;fy/=l;fz/=l
  const xx=uy*fz-uz*fy,xy=uz*fx-ux*fz,xz=ux*fy-uy*fx,t=xx+uy+fz;let s
  if(t>0){s=.5/Math.sqrt(t+1);o[3]=.25/s;o[0]=(uz-fy)*s;o[1]=(fx-xz)*s;o[2]=(xy-ux)*s}
  else if(xx>uy&&xx>fz){s=2*Math.sqrt(1+xx-uy-fz);o[3]=(uz-fy)/s;o[0]=.25*s;o[1]=(ux+xy)/s;o[2]=(fx+xz)/s}
  else if(uy>fz){s=2*Math.sqrt(1+uy-xx-fz);o[3]=(fx-xz)/s;o[0]=(ux+xy)/s;o[1]=.25*s;o[2]=(fy+uz)/s}
  else{s=2*Math.sqrt(1+fz-xx-uy);o[3]=(xy-ux)/s;o[0]=(fx+xz)/s;o[1]=(fy+uz)/s;o[2]=.25*s}
  return o
}
// Masks: how much each bone follows what is laid over the body.
const parte=f=>Float32Array.from({length:N},(_,i)=>f(Object.keys(ID)[i]))
const PERNA=/thigh|calf|foot|ball/,TRONCO=/spine_0[23]|clavicle|arm|hand|index|middle|ring|pinky|thumb|neck|Head/
export const ACIMA=parte(n=>PERNA.test(n)||n==='pelvis'?0:n==='spine_01'?.4:TRONCO.test(n)?1:1)
const EMBAIXO=parte(n=>PERNA.test(n)||n==='pelvis'?1:n==='spine_01'?.5:0),LADO=s=>parte(n=>n.endsWith(s)&&!PERNA.test(n)?1:0),BRACOS=parte(n=>/arm|hand|index|middle|ring|pinky|thumb|clavicle/.test(n)?1:0)

export function anima({corpo:c,clipes,quem=''}){
  const H=c.quadril,esc=H/.9167,Z0=c.J[2],BRACO=c.braco+c.antebraco,PERNAS=c.coxa+c.canela
  const P=nova(),A=nova(),B=nova(),C=nova(),fora=nova(),sai=nova(),OF=new Float32Array(4*N),op=new Float32Array(3)
  const Q=new Float32Array(4),R=new Float32Array(4),S=new Float32Array(4),v3=new Float32Array(3),w3=new Float32Array(3)
  for(let i=0;i<N;i++)OF[4*i+3]=1
  let chave='',idadeOf=9,durOf=.2,novo=true,yaw=0,t=0
  // Walking and running: where in the step, and how hard they go.
  let fase=0,anda=0,tomba=0,freia=0,ruma=0,vz0=0,mola=0,molaV=0,parado=0,ocio=0,variante=0
  // In the air.
  let arco=2,qualCorda=0,ultima=null,giro=null,noAr=0,queda=0,semChao=0,saida=0,vira=0,punho=0,embalo=0,turbo=0,paira=0,brecou=0
  // On the wall: where each hand and foot holds.
  const pega=[0,1,2,3].map(()=>({p:new Float32Array(3),de:new Float32Array(3),para:new Float32Array(3),k:1,ok:false}))
  let naParede=false,ladoP=0,modoAntes='',golpeAntes='',golpeId=0,uAntes=0
  const rel=new Float32Array(3)
  const clipe=(n,s,o,laco=true)=>{const k=clipes.get(n);if(!k)throw Error('sem clipe '+n);return amostra(k,s,o,H,laco)}
  const dura=n=>clipes.get(n).dura
  // A drawn pose over `o`, its hips' own shift measured for this body.
  const poe=(o,p)=>{o.q.set(p.q);const k=H/.95;o.p[0]=p.p[0]*k;o.p[1]=p.p[1]*k;o.p[2]=p.p[2]*k;return o}
  // The whole body turned about its feet; or about the hips alone.
  const tombaPe=(o,q)=>{gira(v3,0,q,0,o.p[0],H+o.p[1],Z0+o.p[2]);o.p[0]=v3[0];o.p[1]=v3[1]-H;o.p[2]=v3[2]-Z0;mul(o.q,0,q,0,o.q,0)}
  const viraQ=(o,q)=>mul(o.q,0,q,0,o.q,0)
  const local=(o,x,z,y=0)=>{const k=cos(yaw),s=sin(yaw);o[0]=x*k-z*s;o[1]=y;o[2]=x*s+z*k;return o}

  // --- On the ground -------------------------------------------------------
  // Metres in one round of the feet at each pace, and when the left lands.
  const PASSO={anda:[1.31*esc,1.333],trota:[5.5*esc,.9333],corre:[5.2*esc,.6667]}
  function chao(e,dt,o){
    const v=e.rapido,a=passo(.10,1.0,v),j=passo(2.4*max(.7,esc),4.6*max(.75,esc),v),k=passo(9.5,14.5,v)
    // A child's legs go round quicker, but nobody's become a blur: past that
    // each stride only grows longer.
    const L=PASSO.anda[0]*(1-j)+j*(PASSO.trota[0]*(1-k)+PASSO.corre[0]*k),teto=(1.55+.15/esc)*(1-j)+j*(2.35+.32/esc)+(e.foguete?1.2:0)
    const volta=min(teto,v/L);fase=(fase+volta*dt)%1
    anda+=(a-anda)*(1-exp(-dt*14))
    // Standing: breathing, and now and then a look around.
    parado=v<.15?parado+dt:0
    if(e.guarda&&v<4){guarda(o,e)}
    else if(parado>7&&!e.guarda){
      const T=dura('Idle_LookAround_Loop'),q=(parado-7)%(T+6);clipe('Idle_Loop',t,o);if(q<T){clipe('Idle_LookAround_Loop',q,B);mescla(o,o,B,passo(0,.6,q)*passo(0,.6,T-q))}
    }else clipe('Idle_Loop',t,o)
    if(anda>.002){
      if(j<1)clipe('Walk_Loop',fase*PASSO.anda[1]+.03,A);if(j>0){clipe('Jog_Fwd_Loop',fase*PASSO.trota[1]+.03,B);if(k>0){clipe('Sprint_Loop',fase*PASSO.corre[1]+.02,C);mescla(B,B,C,k)}}
      if(j<=0)copia(B,A);else if(j<1)mescla(B,A,B,j)
      // Longer strides than recorded, for a hero in a hurry.
      const alem=v/(teto*L);if(alem>1){const g=min(.30,(alem-1)*.22);for(const n of ['thigh_l','thigh_r','upperarm_l','upperarm_r'])estica(B,ID[n],1+g)}
      if(e.foguete)foguete(B,passo(18,30,v))
      mescla(o,o,B,anda)
    }
    // Into the turn, and against the start and the stop.
    const alvoT=clamp(-e.vira*v*.030,-.42,.42)*passo(2,6,v);tomba+=(alvoT-tomba)*(1-exp(-dt*7))
    const ac=clamp((v-vz0)/max(dt,1e-3),-60,60);vz0=v;freia+=(clamp(ac*.010,-.30,.20)-freia)*(1-exp(-dt*6))
    const pra=freia+.10*k+.06*passo(14,18,v)+(e.foguete?.16*passo(18,30,v):0)
    euler(Q,0,pra,0,tomba);tombaPe(o,Q)
    // The head stays level through it.
    const h=ID.neck_01;euler(Q,0,-pra*.7,0,-tomba*.6);mul(o.q,4*h,Q,0,o.q,4*h)
    return o
  }
  const estica=(o,i,g)=>{const q=o.q,k=4*i,w=clamp(q[k+3],-1,1),a=2*Math.acos(abs(w));if(a<1e-3)return;const s=sin(a/2),b=a*g/2,f=sin(b)/s*sign(w||1);q[k]*=f;q[k+1]*=f;q[k+2]*=f;q[k+3]=cos(b)}
  // The runner's arms, left behind.
  function foguete(o,w){if(w<=0)return;poe(C,POSES.arranca);mescla(o,o,C,w,BRACOS)}
  // On guard: the first of a punch, bouncing on the toes.
  function guarda(o,e){
    clipe('Punch_Jab',0,o,false);const b=sin(t*7.2),r=sin(t*2.3);o.p[1]+=(-.022+.014*b)*esc;o.p[0]+=.012*r*esc
    euler(Q,0,.04+.015*b,.05*r,0);const s=ID.spine_02;mul(o.q,4*s,Q,0,o.q,4*s)
  }

  // --- In the air ----------------------------------------------------------
  // Turns and somersaults: what each is, how long, and round what.
  const ACROBACIAS={
    frente:{T:.62,eixo:[1,0,0],n:1,p:'encolhe'},tras:{T:.70,eixo:[-1,0,0],n:1,p:'encolhe'},esticado:{T:.82,eixo:[-1,0,0],n:1,p:'estica',reto:true},
    parafuso:{T:.66,eixo:[0,1,0],n:1,p:'mergulho2',reto:true,deita:true},estrela:{T:.72,eixo:[0,0,1],n:1,p:'estrela',reto:true},duplo:{T:.95,eixo:[1,0,0],n:2,p:'encolhe'},
    abre:{T:.80,eixo:[-1,0,0],n:1,p:'abre',reto:true}
  }
  const LISTA=['frente','parafuso','esticado','abre','tras','estrela','duplo']
  function comeca(nome){giro={...ACROBACIAS[nome],nome,t:0,lado:(vira&1)?1:-1};vira++}
  function acrobacia(o,dt,e){
    const g=giro;g.t+=dt;const u=g.t/g.T;if(u>=1){giro=null;return false}
    // In quickly, round, and open out of it before the end.
    const entra=passo(0,.22,u),abre_=passo(1,.70,u);poe(B,POSES[g.p]);if(g.reto){B.q[0]=B.q[1]=B.q[2]=0;B.q[3]=1}
    mescla(o,o,B,entra*abre_)
    const k=u*u*(3-2*u)*.55+u*.45;eixo(Q,0,g.eixo[0],g.eixo[1]*g.lado,g.eixo[2]*g.lado,TAU*g.n*k)
    if(g.deita){euler(R,0,1.25*entra*abre_,0,0);mul(Q,0,R,0,Q,0)}
    viraQ(o,Q);return true
  }
  function ar(e,dt,o){
    const vy=e.v[1],ha=hypot(e.v[0],e.v[2]);noAr+=dt
    if(e.mergulha)return mergulha(e,dt,o)
    // Up: reaching; over the top: gathered; down: open to the air, and then
    // the feet for the ground.
    const sobe=passo(1,12,vy),cai=passo(-7,-16,vy),pousa=e.toca<.62?passo(.62,.30,e.toca):0
    poe(o,POSES.solto)
    poe(A,POSES.sobe);mescla(o,o,A,sobe)
    if(cai>0){poe(A,POSES[(variante&1)?'queda2':'queda']);const w=sin(t*9);euler(Q,0,.03*w,0,.04*sin(t*6.3));mul(A.q,4*ID.upperarm_l,Q,0,A.q,4*ID.upperarm_l);euler(Q,0,-.03*w,0,-.04*sin(t*5.7));mul(A.q,4*ID.upperarm_r,Q,0,A.q,4*ID.upperarm_r);mescla(o,o,A,cai)}
    if(pousa>0){poe(A,POSES.desce);mescla(o,o,A,pousa)}
    // Tipped the way it goes.
    const lx=clamp(e.v[0]*.012,-.3,.3),lz=clamp(e.v[2]*.010,-.25,.30)*(1-pousa);euler(Q,0,lz,0,-lx);viraQ(o,Q)
    if(giro)acrobacia(o,dt,e)
    return o
  }
  function mergulha(e,dt,o){
    const l=hypot(...e.v)||1;poe(o,POSES[(variante%3)===2?'mergulho2':'mergulho'])
    // Head first along the way they fall.
    const x=e.v[0]/l,y=min(-.25,e.v[1]/l),z=e.v[2]/l;apruma(Q,x,y,z+.12,0,-.35,1);o.q.set(Q,0)
    ruma+=dt;euler(R,0,0,.25*sin(ruma*2.1),0);mul(o.q,0,o.q,0,R,0)
    return o
  }
  // On the rope. `arco`: how far through the swing, 0 to 4.
  function balanca(e,dt,o){
    const a=e.corda,m=e.mao<0;rel[0]=a[0];rel[1]=a[1]-1.35*esc;rel[2]=a[2];const l=hypot(...rel)||1;let rx=rel[0]/l,ry=rel[1]/l,rz=rel[2]/l
    const th=atan2(-rz,max(.05,ry)),alvo=clamp((th/(52*RAD)+1)*2,0,4);arco+=(alvo-arco)*(1-exp(-dt*(e.idade<.12?40:11)))
    const i=min(3,Math.floor(arco)),f=arco-i,K=CORDA[qualCorda];poe(o,K[i]);poe(A,K[i+1]);mescla(o,o,A,f*f*(3-2*f))
    if(!m)espelha(o,o)
    // The body hangs along the line, and lags a little behind it; along a flat
    // one it still hangs.
    const de=hypot(rx,rz),cai=.80;if(de>cai){const k=cai/de;rx*=k;rz*=k;ry=.60}
    const w=.86*passo(-.02,.22,e.idade),lx=clamp(e.vira*.10,-.35,.35);apruma(Q,rx*w-lx*.4,ry*w+(1-w),rz*w,0,0,1)
    viraQ(o,Q)
    const b=sin(t*3.1)*.05;euler(Q,0,0,b+lx*.5,0);mul(o.q,0,o.q,0,Q,0)
    return o
  }
  // Pulled straight along it.
  function puxado(e,dt,o){
    const l=hypot(...e.v)||1,m=e.mao<0;poe(o,POSES[(qualCorda&1)?'puxa2':'puxa']);if(!m)espelha(o,o)
    let x=e.v[0]/l,y=e.v[1]/l,z=e.v[2]/l;if(l<4){x=0;y=.5;z=1}
    apruma(Q,x,y+.10,z,0,-1,.35);o.q.set(Q,0);euler(R,0,-.12,0,sin(t*2.7)*.12);mul(o.q,0,o.q,0,R,0);return o
  }
  // --- Flying ---------------------------------------------------------------
  // Upright or flat out: one or the other. Slow, they glide standing on the
  // air, tipped the way they go; fast, they lie on it behind a fist.
  const RAPIDAS=['voaPunho','voaDois','voaPunho2','voaFlecha']
  let flecha=false,cruza=false,tx=0,tz=0,noVoo=0,tomou=0
  function voa(e,dt,o){
    const v=hypot(...e.v),l=v||1,x=e.v[0]/l,y=e.v[1]/l,z=e.v[2]/l,ha=hypot(e.v[0],e.v[2]),vy=e.v[1],antes=flecha
    if(!noVoo){tomou=modoAntes==='ground'||modoAntes==='land'||modoAntes==='swim'?1:0;paira=0;cruza=flecha=false;tx=tz=0}
    noVoo+=dt;flecha=v>(antes?25:33);if(flecha&&!antes){punho=(punho+1)%RAPIDAS.length;embalo=0}
    embalo+=dt;paira=v<3?paira+dt:0
    brecou+=((v<27&&v>3&&(e.vAntes-v)/max(dt,1e-3)>13?1:0)-brecou)*(1-exp(-dt*9))
    if(flecha){
      cruza=false;tx=tz=0
      // Head first where they go, the chest a little up from it, so that the
      // cape and the back show from behind; banked into the turn.
      const nome=RAPIDAS[punho];chaveia('voo!',.30);poe(o,POSES[nome]);if(punho&1&&nome!=='voaDois')espelha(o,o)
      apruma(Q,x,y+.36*(1-abs(y)),z,0,-1,.30-.9*max(0,-y)+.9*max(0,y));o.q.set(Q,0)
      eixo(R,0,0,1,0,-e.banca*.95+(nome==='voaDois'||nome==='voaFlecha'?TAU*passo(0,.62,embalo)*(punho>1?-1:1):0));mul(o.q,0,o.q,0,R,0)
      const w=sin(t*13)*.010*passo(30,60,v);euler(R,0,w,w*.7,0);mul(o.q,0,o.q,0,R,0);return o
    }
    // Hanging there: fists by the sides, then arms crossed, then on the hips.
    // Arms once crossed stay so for as long as they only drift.
    const q=paira%19;if(v<3)cruza=q>2.6&&q<11;else if(v>12.5||abs(vy)>9)cruza=false
    const nome=v<3&&q>=12?'voaCintura':cruza?'voaBracos':e.alto&&v<3?'voaAbre':'voaIdle';chaveia('voo'+nome,antes?.40:.46);poe(o,POSES[nome])
    const g=passo(2.5,11,ha);if(g>0){poe(A,POSES.plana);mescla(o,o,A,g,cruza?EMBAIXO:null)}
    const up=max(passo(8,15,vy)*passo(.55,.85,y),tomou*passo(.75,.40,noVoo)*passo(2,7,vy)),de=passo(-3,-8,vy)*passo(.55,.85,-y)
    if(up>0){poe(A,POSES.voaSobe);if(punho&1)espelha(A,A);mescla(o,o,A,up)}
    if(de>0){poe(A,POSES.voaDesce);mescla(o,o,A,de)}
    if(brecou>.02){poe(A,POSES.voaFreia);mescla(o,o,A,brecou)}
    // Tipped the way they go, more the faster; the eyes stay on the way.
    const k=.050/(1+.06*abs(vy))*(1-brecou);tx+=(e.v[0]*k-tx)*(1-exp(-dt*5));tz+=(e.v[2]*k-tz)*(1-exp(-dt*5))
    apruma(Q,tx,1,tz,0,0,1);viraQ(o,Q);eixo(R,0,0,0,1,-e.banca*.34);viraQ(o,R)
    const h=ID.neck_01;euler(Q,0,-Math.atan(tz)*.62,0,0);mul(o.q,4*h,Q,0,o.q,4*h)
    o.p[1]+=.05*esc*sin(t*1.9)*(1-g*.6);euler(Q,0,.03*sin(t*1.3),0,.02*sin(t*1.7));viraQ(o,Q)
    return o
  }
  // --- Walls ------------------------------------------------------------------
  // Up it on the feet, straight out from it. `n`: the wall's way out.
  function correParede(e,dt,o,n,dist,cima){
    const v=hypot(...e.v),L=PASSO.corre[0];fase=(fase+min(3.1+.2/esc,max(.9,v/L))*dt)%1;clipe('Sprint_Loop',fase*PASSO.corre[1],o)
    const vx=e.v[0]/(v||1),vy=e.v[1]/(v||1),vz=e.v[2]/(v||1);
    if(cima){apruma(Q,n[0]*.94,.26,n[2]*.94,vx*.35,1,vz*.35)}
    else apruma(Q,n[0]*.82,.58,n[2]*.82,vx,vy*.7,vz)
    const alto=H+o.p[1];viraQ(o,Q)
    // The hips as high off the wall as they were off the floor.
    const u=cima?[n[0]*.94,.26,n[2]*.94]:[n[0]*.82,.58,n[2]*.82],d=alto*.94-dist
    o.p[0]=n[0]*d;o.p[2]=n[2]*d-Z0;o.p[1]=(cima?.42*esc:.62*esc)-H;return o
  }
  // Up it on hands and feet, each in its own time.
  function escala(e,dt,o,n,dist){
    const v=hypot(...e.v),gx=n[2],gz=-n[0]
    poe(o,POSES[e.rastro?'gruda2':'gruda']);const perto=.30*esc;o.p[2]+=(dist-perto)*-n[2]-Z0;o.p[0]+=(dist-perto)*-n[0];o.p[1]+=.02*esc*sin(t*2)
    const lado=clamp((e.v[0]*gx+e.v[2]*gz)*.12,-.35,.35);eixo(Q,0,n[0],0,n[2],lado);viraQ(o,Q)
    const novoP=!naParede;naParede=true
    const casa=[[.36,1.36],[-.36,1.18],[.33,.22],[-.33,.42]],T=clamp(.20-.012*v,.09,.2),lim=(.24+.03*min(6,v))*esc
    for(let k=0;k<4;k++){
      const g=pega[k];const adi=k<2?.10:.06
      // Where it wants to be, in the world, a little ahead of the way.
      const hx=casa[k][0]*esc,hy=casa[k][1]*esc
      rel[0]=-n[0]*dist+gx*hx;rel[1]=hy;rel[2]=-n[2]*dist+gz*hx
      for(let q=0;q<3;q++)rel[q]+=e.v[q]*adi
      paraMundo(w3,rel,e)
      if(novoP||hypot(g.p[0]-w3[0],g.p[1]-w3[1],g.p[2]-w3[2])>1.6*esc){g.p.set(w3);g.k=1;g.para.set(w3)}
      const longe=hypot(g.para[0]-w3[0],g.para[1]-w3[1],g.para[2]-w3[2])
      const outro=pega[k^1],diag=pega[3-k]
      if(g.k>=1&&longe>lim*(diag.k<1?.55:1)&&outro.k>=.72){g.de.set(g.p);g.para.set(w3);g.k=0}
      if(g.k<1){g.k=min(1,g.k+dt/T);const u=g.k*g.k*(3-2*g.k);for(let q=0;q<3;q++)g.p[q]=g.de[q]+(g.para[q]-g.de[q])*u;const up=sin(PI*g.k)*.13*esc;local(v3,0,0);const c1=cos(yaw),s1=sin(yaw);g.p[0]+=(n[0]*c1+n[2]*s1)*up;g.p[2]+=(-n[0]*s1+n[2]*c1)*up}
    }
    return o
  }
  const paraMundo=(o,r,e)=>{const k=cos(yaw),s=sin(yaw);o[0]=e.p[0]+r[0]*k+r[2]*s;o[1]=e.p[1]+r[1];o[2]=e.p[2]-r[0]*s+r[2]*k;return o}
  const doMundo=(o,w,e)=>{const x=w[0]-e.p[0],z=w[2]-e.p[2];local(o,x,z,w[1]-e.p[1]);return o}

  // --- Which movement -------------------------------------------------------
  function escolhe(e,dt,o){
    const m=e.modo,ac=e.ac
    if(m!=='wall')naParede=false
    if(e.voando)return voa(e,dt,o);noVoo=0;flecha=false
    if(m==='ground'||m==='land'){
      noAr=0;giro=null
      if(ac.move==='estilingue'&&ac.sling){
        // Down and back against the two lines, trembling once they are full.
        const k=ac.sling.k;chaveia('estilingue',.13);poe(o,POSES.estilingue);poe(A,POSES.estilingue2);mescla(o,o,A,k*k*(3-2*k));if(k>.85){o.p[0]+=.008*esc*sin(t*83);o.p[2]+=.008*esc*cos(t*71)}return o
      }
      if(ac.move==='roll'){chaveia('rola',.10);const u=clamp(e.idadeMove/.66,0,1.2);clipe('Roll',.30+u*.86,o,false);return o}
      if(ac.move==='skid'){chaveia('derrapa',.14);poe(o,POSES.derrapa);if(ladoP)espelha(o,o);euler(Q,0,-.10,0,0);tombaPe(o,Q);return o}
      if(m==='land'&&e.impacto>=9&&e.rapido<7){
        const duro=e.impacto>=(e.sol?12:27);if(duro){chaveia('tres',.07);poe(o,POSES.tres);return o}
        chaveia('cai',.08);clipe('NinjaJump_Land',.10+e.idade*1.15,o,false);return o
      }
      if(chave==='tres'&&semChao<.55&&e.rapido<1){semChao+=dt;poe(o,POSES.tres);return o}
      semChao=0
      if(e.poleiro&&e.rapido<.4){chaveia('poleiro',.24);poe(o,POSES[(variante&1)?'poleiro2':'poleiro']);o.p[1]+=.008*sin(t*2);return o}
      chaveia(chave==='tres'?'chao2':'chao',chave==='tres'?.34:chave==='golpe'?.20:.22);if(chave==='chao2')chave='chao'
      return chao(e,dt,o)
    }
    if(m==='swing'&&ac.hoist!=null&&e.parede){chaveia('sobe',.18);return correParede(e,dt,o,e.parede,clamp(ac.holdDist||.35,.2,1.6),true)}
    if(ac.barra&&e.barra){
      noAr=0;giro=null;const b=ac.barra
      if(b.ponta){chaveia('ponta',.55);poe(o,POSES.ponta);o.p[1]+=.10*esc*sin(t*1.3);euler(Q,0,.05*sin(t*1.1),.5*sin(t*.45),.06*sin(t*.9));viraQ(o,Q);return o}
      // Under the bar: straight, arched coming down, piked going up.
      chaveia('barra',.11);poe(o,POSES.pendura);const s=clamp(b.w/5.5,-1,1),a=sin(b.ang),tr=max(0,-a*sign(s))*abs(s),fr=max(0,a*sign(s))*abs(s)
      if(tr>0){poe(A,POSES[s>0?'barraTras':'barraFrente']);mescla(o,o,A,min(1,tr*1.5))}if(fr>0){poe(A,POSES[s>0?'barraFrente':'barraTras']);mescla(o,o,A,min(1,fr*1.4))}
      const B=e.barra,l=hypot(...B)||1,ux=B[0]/l,uy=B[1]/l,uz=B[2]/l;apruma(Q,ux,uy,uz,0,-uz,max(.02,abs(uy))*(uy<0?-1:1));tombaPe(o,Q);saida=1;return o
    }
    if(ac.move==='estilingada'&&e.idadeMove<.42&&(m==='jump'||m==='air')){
      // Let go: fists to the hips, chest first after the line of the throw.
      chaveia('arranca',.07);giro=null;const l=hypot(...e.v)||1;poe(o,POSES.arranca);apruma(Q,e.v[0]/l,e.v[1]/l+.25,e.v[2]/l,0,-1,.6);o.q.set(Q,0);return o
    }
    if(chave==='arranca'&&!giro&&e.toca>.7)comeca(vira&1?'parafuso':'frente')
    if(ac.move==='barrada'&&e.idadeMove<.05)saida=1
    if((ac.move==='zip'||ac.move==='point')&&e.corda){chaveia('puxa',.13);return puxado(e,dt,o)}
    if(m==='swing'&&e.corda){if(ultima!==ac.anchor){ultima=ac.anchor;qualCorda=(qualCorda+1+(vira&1))%CORDA.length;arco=0;chave='nova'}chaveia('corda',.17);noAr=0;giro=null;saida=1;return balanca(e,dt,o)}
    if(m==='wall'&&e.parede){
      noAr=0;giro=null;const vy=e.v[1],v=hypot(...e.v)
      if(vy>5.2||chave==='corre+'&&vy>3.8){chaveia('corre+',.16);naParede=false;return correParede(e,dt,o,e.parede,.35,true)}
      chaveia('gruda',.16);return escala(e,dt,o,e.parede,.35)
    }
    if(m==='vault'){chaveia('pula',.09);const u=clamp(e.idade/.38,0,1);if(modoAntes==='wall')clipe('ClimbLedge',u*.6,o,false);else clipe('SafetyVault',.10+u*.55,o,false);o.p[1]*=.35;o.p[2]=0;return o}
    if(m==='swim')return nada(e,dt,o)
    if(ac.runWall||ac.move==='wallrun'&&e.parede){chaveia('corre-',.15);return correParede(e,dt,o,e.parede,.36,false)}
    // Up a front on the speed they brought to it.
    if(m==='air'&&ac.ascent&&e.parede&&e.v[1]>2.5&&!ac.barra){noAr=0;giro=null;saida=1;chaveia('corre+',.13);return correParede(e,dt,o,e.parede,clamp(ac.holdDist||.36,.2,1.6),true)}
    // Let go of the rope going up, or off a wall: something to show for it.
    if(m==='air'&&saida){saida=0;variante++;if(e.v[1]>3.5&&e.toca>.8&&!e.batendo)comeca(LISTA[(vira*3+Math.floor(t*7))%LISTA.length])}
    if(m==='jump'&&chave!=='ar'){variante++;pulos++;if(e.v[1]>19&&pulos%2===0||modoAntes==='wall')atraso=.16;else atraso=0}
    if(atraso>0&&(atraso-=dt)<=0&&e.toca>.6&&!e.batendo)comeca(modoAntes2==='wall'?(vira&1?'tras':'esticado'):e.rapido>8?'frente':vira&1?'estrela':'tras')
    if(giro&&(e.toca<.30||e.mergulha))giro=null
    chaveia(e.mergulha?'mergulho':'ar',e.mergulha?.28:.16);return ar(e,dt,o)
  }
  let pulos=0,atraso=0,modoAntes2=''
  function nada(e,dt,o){
    chaveia('nada',.3);const v=e.rapido,a=passo(.4,2,v);fase=(fase+dt*(.5+min(1.1,v*.18)))%1;clipe('Swim_Idle_Loop',t,o);if(a>0){clipe('Swim_Fwd_Loop',fase*dura('Swim_Fwd_Loop'),A);mescla(o,o,A,a)}
    const w=e.agua??0;o.p[1]=w-H+(a*-.02-(1-a)*.30)*esc;return o
  }
  function chaveia(k,T){if(k===chave)return;chave=k;durOf=T;trocou=true}
  let trocou=false

  // What is left of the last movement, over the new one.
  function guardaResto(){
    for(let i=0;i<N;i++){const k=4*i,a=sai.q,b=P.q;
      const x=-b[k],y=-b[k+1],z=-b[k+2],w=b[k+3],A0=a[k],A1=a[k+1],A2=a[k+2],A3=a[k+3];
      let X=A3*x+A0*w+A1*z-A2*y,Y=A3*y-A0*z+A1*w+A2*x,Z=A3*z+A0*y-A1*x+A2*w,W=A3*w-A0*x-A1*y-A2*z;if(W<0){X=-X;Y=-Y;Z=-Z;W=-W}
      OF[k]=X;OF[k+1]=Y;OF[k+2]=Z;OF[k+3]=W}
    for(let k=0;k<3;k++)op[k]=sai.p[k]-P.p[k];idadeOf=0
  }
  function passaResto(dt){
    idadeOf+=dt;const u=idadeOf/durOf;if(u>=1)return;const s=1-u,g=s*s*s*(s*(6*s-15)+10)
    for(let i=0;i<N;i++){const k=4*i,x=OF[k]*g,y=OF[k+1]*g,z=OF[k+2]*g,w=1+(OF[k+3]-1)*g,l=1/Math.sqrt(x*x+y*y+z*z+w*w);S[0]=x*l;S[1]=y*l;S[2]=z*l;S[3]=w*l;mul(P.q,k,S,0,P.q,k)}
    for(let k=0;k<3;k++)P.p[k]+=op[k]*g
  }

  // One tick. `e`: what the motor and the fight say (index.js). Returns the
  // pose, its joints worked out.
  function anda1(e,dt,zera=false){
    t+=dt;const y0=yaw;yaw=e.yaw
    if(zera){novo=true;giro=null;chave='';mola=molaV=0;anda=0;naParede=false}
    if(e.modo!==modoAntes&&!novo){modoAntes2=modoAntes;if(e.modo==='land'||e.modo==='ground'&&modoAntes==='air'){molaV-=min(7,e.impacto*.24+.8);ladoP^=1}}
    trocou=false;let G=null
    if(e.golpe){
      // A blow has the whole body.
      const id=e.golpe.id??e.golpe.kind+e.golpe.side;if(id!==golpeAntes||e.golpe.u<uAntes-.2){golpeAntes=id;golpeId++}
      uAntes=e.golpe.u;G=golpe(P,e.golpe,{clipe,poe,mescla,espelha,apruma,base:(o)=>escolhe(e,dt,o),dura,H,esc,t,e,dt,A,B,C})
      if(G){if(G.chave!==false){chaveia('golpe'+golpeId,G.T??.09)}}else{golpeAntes='';escolhe(e,dt,P)}
    }else{if(golpeAntes){golpeAntes='';if(chave.startsWith('golpe'))chave='golpe'}escolhe(e,dt,P)}
    // Turned right round in one tick: the body comes round after it.
    const dy=volta1(yaw-y0);
    if(!novo&&abs(dy)>.5&&!trocou){trocou=true;durOf=.16}
    if(!novo&&trocou){if(abs(dy)>.02){eixo(Q,0,0,1,0,-dy);mul(sai.q,0,Q,0,sai.q,0);gira(v3,0,Q,0,sai.p[0],0,Z0+sai.p[2]);sai.p[0]=v3[0];sai.p[2]=v3[2]-Z0}guardaResto()}
    if(novo){idadeOf=9;novo=false}
    passaResto(dt)
    // Down on the knees as they land, and up again.
    molaV+=(-mola*210-molaV*21)*dt;mola+=molaV*dt;mola=clamp(mola,-.34,.10)
    const pisa=(e.modo==='ground'||e.modo==='land')&&!e.voando
    if(pisa&&abs(mola)>.002)P.p[1]+=mola*esc
    c.monta(P)
    pes(e,pisa,G)
    maos(e,dt,G)
    olha(e,dt,G)
    copia(sai,P)
    modoAntes=e.modo
    return P
  }
  // Feet kept on whatever is under them, and never under it.
  const alvo=new Float32Array(3),polo=new Float32Array(3),pe=['l','r'].map(s=>[ID['thigh_'+s],ID['calf_'+s],ID['foot_'+s],ID['ball_'+s]]),ALTO=c.J[3*ID.foot_l+1],ALTOB=c.J[3*ID.ball_l+1]
  function pes(e,pisa,G){
    if(naParede&&chave==='gruda'){
      for(let k=0;k<2;k++){const [a,b,f]=pe[k],g=pega[2+k];doMundo(alvo,g.p,e);const n=e.parede,s=k?-1:1;alvo[0]+=n[0]*.10*esc;alvo[2]+=n[2]*.10*esc;polo[0]=n[2]*s*1.1+n[0]*.5;polo[1]=.35;polo[2]=-n[0]*s*1.1+n[2]*.5;alcanca(P,c,a,b,f,alvo,polo,1);
        // The sole flat to the wall, toes up and out.
        apruma(Q,n[0],.0,n[2],n[2]*s*.45,1,-n[0]*s*.45);firma(P,c,f,Q,.9)}
      return
    }
    if(!pisa||G?.livre)return
    const X=c.X;let cai=0;const h=[0,0]
    for(let k=0;k<2;k++){const f=pe[k][2];const g=e.piso?e.piso(X[3*f],X[3*f+2]):0;h[k]=g??0;cai=min(cai,h[k])}
    if(cai<-.02){for(let i=0;i<N;i++)X[3*i+1]+=cai;P.p[1]+=cai}
    for(let k=0;k<2;k++){
      const [a,b,f,z]=pe[k],y=X[3*f+1]-h[k],yb=X[3*z+1]-h[k],falta=max(ALTO*.92-y,ALTOB*.6-yb);
      if(h[k]-cai<=.012&&falta<=.004)continue
      alvo[0]=X[3*f];alvo[1]=X[3*f+1]+max(falta,min(h[k]-cai,.5)*passo(.35*esc,.1*esc,X[3*f+1]-ALTO));alvo[2]=X[3*f+2];gira(polo,0,c.R,4*b,0,0,1);alcanca(P,c,a,b,f,alvo,polo,1);firma(P,c,f)
    }
  }
  // Hands: the rope, the wall, whatever a blow reaches for.
  const mb=['l','r'].map(s=>[ID['upperarm_'+s],ID['lowerarm_'+s],ID['hand_'+s]])
  function maos(e,dt,G){
    const X=c.X
    if(naParede&&chave==='gruda')for(let k=0;k<2;k++){
      const [a,b,h]=mb[k],g=pega[k];doMundo(alvo,g.p,e);const n=e.parede,s=k?-1:1;alvo[0]+=n[0]*.045*esc;alvo[2]+=n[2]*.045*esc;alvo[1]-=.10*esc;polo[0]=n[2]*s+n[0]*.6;polo[1]=-.55;polo[2]=-n[0]*s+n[2]*.6;alcanca(P,c,a,b,h,alvo,polo,1)
      // The palm to the wall, fingers up: in the pose the arms are built in a
      // left palm looks down and its fingers point left.
      apruma(R,n[0],0,n[2],-1*s*0+n[2]*s*0,0,0);palma(Q,s,n[0],0,n[2],n[2]*s*.35,1,-n[0]*s*.35);firma(P,c,h,Q,.95)
    }
    if(e.corda&&!G?.maos&&(chave==='corda'||chave==='puxa'||chave==='sobe')){
      const k=e.mao<0?1:0,[a,b,h]=mb[k],w=passo(0,.10,e.idadeCorda);const x=e.corda[0]-X[3*a],y=e.corda[1]-X[3*a+1],z=e.corda[2]-X[3*a+2],l=hypot(x,y,z)||1,f=BRACO*(chave==='sobe'?.80:.975)
      alvo[0]=X[3*a]+x/l*f;alvo[1]=X[3*a+1]+y/l*f;alvo[2]=X[3*a+2]+z/l*f;const s=k?-1:1;polo[0]=s*.8;polo[1]=-.5;polo[2]=-.4;alcanca(P,c,a,b,h,alvo,polo,w)
    }
    if(e.linhas&&!G)for(let k=0;k<2;k++){
      const L=e.linhas[k];if(!L)continue;const [a,b,h]=mb[k],x=L[0]-X[3*a],y=L[1]-X[3*a+1],z=L[2]-X[3*a+2],l=hypot(x,y,z)||1,f=BRACO*.965,s=k?-1:1
      alvo[0]=X[3*a]+x/l*f;alvo[1]=X[3*a+1]+y/l*f;alvo[2]=X[3*a+2]+z/l*f;polo[0]=s*.8;polo[1]=-.5;polo[2]=-.3;alcanca(P,c,a,b,h,alvo,polo,1)
    }
    if(chave==='barra'&&e.barra)for(let k=0;k<2;k++){
      // One hand to each side of where the body hangs from.
      const [a,b,h]=mb[k],s=k?-1:1,x=e.barra[0]+e.eixo[0]*s*.17*esc-X[3*a],y=e.barra[1]-.03*esc-X[3*a+1],z=e.barra[2]+e.eixo[2]*s*.17*esc-X[3*a+2],l=hypot(x,y,z)||1,f=min(l,BRACO*.995)
      alvo[0]=X[3*a]+x/l*f;alvo[1]=X[3*a+1]+y/l*f;alvo[2]=X[3*a+2]+z/l*f;polo[0]=s*.9;polo[1]=-.2;polo[2]=-.5;alcanca(P,c,a,b,h,alvo,polo,1)
    }
    if(G?.alvos)for(const g of G.alvos){
      if(g.w<=.001)continue;if(g.dir){const a=(g.pe?pe:mb)[g.k][0],L=(g.pe?PERNAS:BRACO)*g.r;for(let q=0;q<3;q++)alvo[q]=c.X[3*a+q]+g.dir[q]*L;g.p=alvo}
      if(g.pe){const [a,b,f]=pe[g.k];alcanca(P,c,a,b,f,g.p,g.polo??POLOJ,g.w)}
      else{const [a,b,h]=mb[g.k];alcanca(P,c,a,b,h,g.p,g.polo??(g.k?POLOR:POLOL),g.w)}
    }
  }
  const POLOJ=[0,.2,1],POLOL=[.8,-.6,-.2],POLOR=[-.8,-.6,-.2]
  // A hand turned so that its palm faces against `n` and its fingers go `f`.
  function palma(o,s,nx,ny,nz,fx,fy,fz){
    // At rest: fingers (s,0,0), back of the hand (0,1,0).
    let l=hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;const k=fx*nx+fy*ny+fz*nz;fx-=k*nx;fy-=k*ny;fz-=k*nz;l=hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l
    // forward = left-hand rule kept: z = x × y
    const x=[fx*s,fy*s,fz*s];apruma(o,nx,ny,nz,x[1]*nz-x[2]*ny,x[2]*nx-x[0]*nz,x[0]*ny-x[1]*nx)
  }
  // Eyes on something: the one they fight, or the way ahead.
  let ox=0,oy=0
  function olha(e,dt,G){
    let ax=0,ay=0
    if(e.olhar&&!G?.cabeca){const h=ID.Head,x=e.olhar[0]-c.X[3*h],y=e.olhar[1]-c.X[3*h+1],z=e.olhar[2]-c.X[3*h+2];ax=clamp(atan2(x,z),-1.2,1.2);ay=clamp(atan2(y,hypot(x,z)),-.6,.6);if(z<0&&abs(ax)>1.19)ax=ay=0}
    ox+=(ax-ox)*(1-exp(-dt*7));oy+=(ay-oy)*(1-exp(-dt*7))
    if(abs(ox)+abs(oy)<.01||chave==='mergulho'||chave.startsWith('corre'))return
    for(const [n,w] of [['neck_01',.35],['Head',.50]]){const i=ID[n];euler(Q,0,-oy*w,ox*w,0);volta(P,c,i,Q);if(n==='neck_01'){const h=ID.Head;mul(c.R,4*h,c.R,4*i,P.q,4*h);gira(v3,0,c.R,4*i,c.off[3*h],c.off[3*h+1],c.off[3*h+2]);for(let q=0;q<3;q++)c.X[3*h+q]=c.X[3*i+q]+v3[q]}}
  }
  return {passo:anda1,comeca,get chave(){return chave},get fase(){return fase},get pega(){return pega},esc,H,pose:P,get giro(){return giro?.nome}}
}
