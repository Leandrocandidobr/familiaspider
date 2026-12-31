// The animals of a world, where they are and what they do: they graze in
// herds, wander, run from who comes too near, fly over in flocks, come up out
// of the sea. A herd belongs to its spot, so that it is there again when one
// comes back. None of them can be hurt; they can be made friends with.
import * as T from 'three'
import {bicho} from './bichario.js'
import './bichos-do-mar.js'
import './bichos-do-sertao.js'
import {dado,sorte} from './ruido.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,abs,min,max,hypot,atan2,floor,ceil,exp,PI,random,round}=Math,clamp=(x,a,b)=>max(a,min(b,x)),TAU=PI*2
// jeito: [leg, bob, wing, tail] (tinta.js, BICHO); passo: metres to a beat; anda, corre: metres a second; medo: how near one may come;
// modo: 'terra', 'pula' (goes by leaps), 'ar' (flocks), 'mar' (comes up out of it), 'cardume' (all together, down in the water); n: how many to a herd; k: how large, from and to; cela: one herd to so many metres.
export const ESPECIES={
  capivara:{nome:'Capivaluna',jeito:[.62,.035,0,0],passo:.62,anda:.9,corre:4.5,medo:0,n:[4,6],k:[.9,1.25],filhote:.34,raio:15,larg:.4},
  coelho:{nome:'Coelho da Lua',jeito:[.9,.0,0,0],passo:.5,anda:2.4,corre:7,medo:8,modo:'pula',salto:[1.5,.62],n:[4,6],k:[1.25,1.7],filhote:.25,raio:20},
  tatu:{nome:'Tatu-bolão',jeito:[.8,.03,0,.5],passo:.42,anda:.8,corre:8.5,medo:7.5,bola:'tatuBola',n:[2,4],k:[1.0,1.5],filhote:.25,raio:18},
  corcova:{nome:'Corcovão',jeito:[.42,.05,0,.5],passo:1.5,anda:1.1,corre:7,medo:5,n:[3,5],k:[.85,1.1],filhote:.25,raio:26,larg:1.2},
  calango:{nome:'Calango-chispa',jeito:[.95,.03,0,.5],passo:.30,anda:1.6,corre:12,medo:11,n:[3,5],k:[1,1.6],raio:16,para:.65},
  pinguim:{nome:'Pinguinho',jeito:[.5,.02,.5,0],passo:.34,anda:.7,corre:6,medo:4.5,desliza:true,ginga:.16,n:[7,11],k:[.75,1.1],filhote:.3,raio:13},
  peludo:{nome:'Peludão',jeito:[.38,.05,0,0],passo:1.5,anda:.8,corre:5,medo:0,n:[2,4],k:[.8,1.1],filhote:.35,raio:24,larg:1.7},
  siri:{nome:'Siri-ligeiro',jeito:[.7,.02,0,0],passo:.22,anda:1.1,corre:6,medo:6,lado:true,n:[4,7],k:[.7,1.2],raio:14,praia:true},
  pernalta:{nome:'Pernalta',jeito:[.24,.10,0,.3],passo:4.2,anda:2.6,corre:2.6,medo:-1,n:[1,2],k:[.85,1.15],raio:120,longe:900,cela:900},
  arraia:{nome:'Arraia-do-céu',jeito:[0,0,.42,.4],passo:3,modo:'ar',anda:8,h:[26,52],roda:[46,90],n:[5,8],k:[.7,1.5],longe:520,bate:1.7},
  arara:{nome:'Arara-do-mar',jeito:[0,0,.80,.15],passo:3,modo:'ar',anda:11,h:[9,24],roda:[24,60],n:[6,9],k:[1.5,1.9],longe:330,bate:9,tons:[0xe8403a,0x2f8fe8,0xffc93a,0x35b86a]},
  borboleta:{nome:'Borboletão',jeito:[0,0,.95,0],passo:1,modo:'ar',anda:2.6,h:[1.6,5],roda:[4,12],n:[5,8],k:[1.0,1.8],longe:150,bate:11,tons:[0xff8ad8,0x7de8ff,0xffe066,0xb890ff]},
  baleia:{nome:'Jubartão',jeito:[0,1.0,.3,0],modo:'mar',anda:9,n:[1,1],k:[.8,1.1],longe:900},
  peixinho:{nome:'Peixe-listrado',jeito:[0,0,.6,0],modo:'cardume',anda:2.6,foge:8,h:[1.4,7],roda:[10,26],larg:2.6,n:[11,17],k:[.8,1.5],longe:120,cela:46,bate:11,tons:[0xff8a3a,0xffd23f,0x4fb8ff,0xff6fa8]},
  bandeira:{nome:'Peixe-bandeira',jeito:[0,0,.6,0],modo:'cardume',anda:1.5,foge:6,h:[1,5],roda:[5,14],larg:1.5,n:[2,5],k:[1.1,1.7],longe:110,cela:52,bate:7,tons:[0xffd23f,0xfff0b0]},
  tartaruga:{nome:'Tartaruga-verde',jeito:[0,0,.62,0],modo:'cardume',anda:1.5,foge:2.4,h:[3,11],roda:[22,46],larg:5,n:[1,3],k:[1.1,1.9],longe:150,cela:120,bate:1.7,medo:0,tom:0x86b46a},
  golfinho:{nome:'Golfinho-festeiro',jeito:[0,.26,.25,0],modo:'cardume',anda:7,foge:7,h:[7,20],roda:[34,64],larg:4,n:[3,5],k:[1,1.3],longe:200,cela:240,bate:7,medo:0,tom:0x6f94b8},
  aguaviva:{nome:'Água-viva-lanterna',jeito:[0,0,0,0],modo:'cardume',anda:.35,foge:.5,h:[4,16],roda:[3,9],larg:9,n:[6,11],k:[.8,2.2],longe:140,cela:90,bate:2.1,empina:true,tons:[0x8ad8ff,0xd89aff,0xff9ad0]},
  cavalinho:{nome:'Cavalo-marinho',jeito:[0,0,0,0],modo:'cardume',anda:.5,foge:2.4,h:[.9,2.2],roda:[1.5,4],larg:1.4,n:[2,4],k:[.8,1.3],longe:70,cela:60,bate:3,empina:true,tons:[0xffb03a,0xff7a5a,0xffe066]},
  piranha:{nome:'Piranhão',jeito:[0,0,.6,0],modo:'cardume',anda:4,h:[2,5],roda:[6,12],larg:2,n:[3,5],k:[1,1.2],bate:12,tom:0x8a86a0},
  baiacu:{nome:'Baiacu',jeito:[0,0,.9,0],modo:'cardume',anda:1,h:[2,5],roda:[4,8],larg:2,n:[1,2],k:[1,1.4],bate:8,tom:0xd8a24a},
  tubalata:{nome:'Tuba-Lata',jeito:[0,0,.2,0],modo:'cardume',anda:6,h:[5,9],roda:[30,40],larg:2,n:[1,1],k:[1,1],bate:5},
  polvao:{nome:'Polvão',jeito:[0,0,0,0],modo:'cardume',anda:.2,h:[4,5],roda:[3,4],larg:1,n:[1,1],k:[1,1],bate:2,tom:0xb04a8a},
  jegue:{nome:'Jegue',jeito:[.50,.03,0,.7],passo:.86,anda:.8,corre:6,medo:0,n:[3,4],k:[.95,1.12],filhote:.30,raio:17,larg:.6,tons:[0x9a8a80,0xb89878,0x8a7264]},
  ema:{nome:'Ema',jeito:[.72,.07,.25,0],passo:1.25,anda:1.5,corre:13,medo:13,n:[3,5],k:[.95,1.15],filhote:.40,raio:24,tons:[0xb8a898,0x9a8c80]},
  urubu:{nome:'Urubu-rei',jeito:[0,0,.10,0],passo:3,modo:'ar',anda:8,h:[30,56],roda:[26,44],n:[3,5],k:[1.5,1.9],longe:420,bate:1.1,tons:[0x3a3236,0x4a3f40]},
  guara:{nome:'Guará',jeito:[.62,.02,.12,0],passo:.42,anda:.7,corre:4.6,medo:6,n:[5,9],k:[1.25,1.6],filhote:.2,raio:13,praia:true,longe:200,tons:[0xff4a34,0xff6a4a,0xf23a3a]},
  escorpiao:{nome:'Escorpião',jeito:[.5,.02,0,0],passo:.4,anda:1,corre:4,medo:-1,n:[1,2],k:[1,1.2],tom:0xc8703a},
  besouro:{nome:'Besouro',jeito:[.5,.02,.1,0],passo:.6,anda:1,corre:4,medo:-1,n:[1,2],k:[1,1.2],tom:0x2f8a8a},
  mumia:{nome:'Múmia',jeito:[.5,.02,0,0],passo:.6,anda:1,corre:3,medo:-1,n:[1,2],k:[1,1.2]},
  farao:{nome:'Faraó',jeito:[.5,.02,0,0],passo:.6,anda:1,corre:3,medo:-1,n:[1,1],k:[1,1]},
  rainha:{nome:'Rainha',jeito:[.5,.02,.1,0],passo:.6,anda:1,corre:3,medo:-1,n:[1,1],k:[1,1],tom:0x7a3ac0},
  peixe:{nome:'Peixe-pipoca',jeito:[0,.05,.5,0],modo:'mar',anda:6,n:[5,8],k:[1.2,2.0],longe:200,tons:[0xff8a4a,0x4fd0ff,0xff6fb0]}
}
const NADA=new T.Matrix4().makeScale(0,0,0)

// `lista` of a world (conteudo.js, fauna): {b: which, tom, perto: [x, z] of the herd there always is, chance, nome, areia}.
export function fauna({cena,tinta,u,terra,low,leve,po,som=()=>{}}){
  const grupo=new T.Group();grupo.name='Fauna';cena.add(grupo)
  let mundo=null,especies=[],pula=()=>false,secos=()=>[],t=0
  const m4=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),p=V(),s=V(),a=V(),b=V(),nn=V(),cor=new T.Color(),Y=V(0,1,0)
  const agua=()=>mundo.mar&&!mundo.fundo?.6:-1e9
  function malha(n,E,quantos,longe=leve){
    const B=bicho(n,longe),g=new T.BufferGeometry();for(const k in B.geo.attributes)g.setAttribute(k,B.geo.attributes[k]);g.setIndex(B.geo.index);g.boundingBox=B.geo.boundingBox;g.boundingSphere=B.geo.boundingSphere;const P=new T.InstancedBufferAttribute(new Float32Array(4*quantos),4);P.setUsage(T.DynamicDrawUsage);g.setAttribute('passada',P)
    const mat=tinta.comum({nome:'Bicho '+n,lado:T.DoubleSide,def:{BICHO:1},extra:{jeito:{value:new T.Vector4(...E.jeito)}}}),o=new T.InstancedMesh(g,mat,quantos);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*quantos).fill(1),3);o.instanceColor.setUsage(T.DynamicDrawUsage);o.count=0;o.frustumCulled=false;o.name=n;o.customDepthMaterial=DE_LONGE;if(!longe&&E.modo!=='mar')marca(o);grupo.add(o);return {o,P,tam:B.tam}
  }
  function limpa(){for(const x of especies)for(const m of x.malhas)if(m){m.o.removeFromParent();m.o.material.dispose();m.o.geometry.dispose();m.o.dispose()}especies=[];mundo=null}
  function poe(m,lista,{fora=()=>false,ar=()=>[]}={}){
    limpa();mundo=m;pula=fora;secos=ar;if(!lista?.length)return
    especies=lista.map((l,i)=>{const E={...ESPECIES[l.b],...l},longe=(E.longe??240)*(leve?.6:1),cela=E.cela??(E.modo==='ar'||E.modo==='cardume'?300:E.modo==='mar'?420:210),quantos=ceil((E.n[1]+1)*(leve?4:7));return {i,l,E,longe,cela,bandos:new Map(),ci:NaN,cj:NaN,malhas:[malha(l.b,E,quantos),...(E.bola?[malha(E.bola,E,quantos)]:[null]),...(leve?[]:[malha(l.b,E,quantos,true)])],tons:(E.tons??[E.tom??0xffffff]).map(h=>new T.Color().setHex(h,T.LinearSRGBColorSpace))}})
  }
  // Whether one of them can stand there.
  const firme=(E,x,z)=>{const y=terra.altura(x,z);if(E.praia?y<.5||y>7:y<agua()+.6)return false;return hypot(terra.altura(x+2,z)-y,terra.altura(x,z+2)-y)<1.5}
  function nasce(sp,i,j,certo){
    const {E}=sp,r=dado((sorte(i,j,(mundo.sem??1)*17+sp.i*101+(certo?7:0))*4294967296)>>>0);if(!certo&&r()>(E.chance??.55))return null
    let x=certo?certo[0]:(i+.15+.7*r())*sp.cela,z=certo?certo[1]:(j+.15+.7*r())*sp.cela
    const y=terra.altura(x,z);if(E.modo==='mar'){if(!E.areia&&(!mundo.mar||y>-(E.b==='peixe'?1.5:9)))return null}
    // Where there is water enough over them.
    else if(E.modo==='cardume'){if(!mundo.mar||y>-4.4)return null}
    else if(E.modo!=='ar'){let ok=firme(E,x,z)&&(certo||!pula(x,z));for(let k=0;k<10&&!ok;k++){const w=r()*TAU,d=12+r()*70;x+=cos(w)*d;z+=sin(w)*d;ok=firme(E,x,z)&&!pula(x,z)}if(!ok)return null}
    const n=max(1,round((E.n[0]+r()*(E.n[1]-E.n[0]))*(leve?.6:1))),B={x,z,manso:0,l:[],E,quieto:0}
    for(let k=0;k<n;k++){
      const w=r()*TAU,d=E.modo==='ar'?0:(E.raio??12)*(.25+.55*r()),nenem=k>0&&r()<(E.filhote??0),tam=(E.k[0]+(E.k[1]-E.k[0])*r())*(nenem?.5:1),tom=sp.tons[floor(r()*sp.tons.length)],c=E.tons?tom.clone():tom.clone().multiplyScalar(.90+.18*r());let bx=x+cos(w)*d,bz=z+sin(w)*d;if(!E.modo&&!firme(E,bx,bz)){bx=x;bz=z}
      B.l.push({x:bx,z:bz,y:terra.altura(bx,bz),yaw:r()*TAU,k:tam,c,nenem,f:r()*9,alea:r(),v:0,quer:0,ato:'pasta',tt:r()*6,ax:bx,az:bz,nod:0,sobe:0,vy:0,bola:0,gx:0,gz:0,deita:0,w:r()*TAU,h:(E.h?.[0]??0)+r()*((E.h?.[1]??0)-(E.h?.[0]??0)),roda:(E.roda?.[0]??0)+r()*((E.roda?.[1]??0)-(E.roda?.[0]??0)),mao:r()<.5?-1:1,feliz:0,visto:0,o1:(r()*2-1),o2:(r()*2-1),o3:(r()*2-1),px:0,py:0,pz:0})
    }
    if(E.modo==='cardume'){const o=B.l[0];B.g={w:o.w,R:o.roda,h:o.h,mao:o.mao,s:o.alea*9,x,z,y:y+o.h,yaw:0,foge:0,novo:true}}
    return B
  }
  // --- What one of them does -----------------------------------------------------------------------
  const vira=(o,quer,k)=>{const d=atan2(sin(quer-o.yaw),cos(quer-o.yaw));o.yaw+=clamp(d,-k,k);return d}
  function terraFirme(o,B,E,dt,eu,perto){
    const medo=B.manso>0||o.feliz>0?0:E.medo,dx=eu?o.x-eu.x:1e6,dz=eu?o.z-eu.z:1e6,d=hypot(dx,dz);o.tt-=dt
    if(medo>0&&d<medo*(o.ato==='foge'?1.9:1)){if(o.ato!=='foge'){o.ato='foge';o.tt=1.6+1.4*random();if(d<medo)som('guincho')}const w=atan2(dx,dz)+(o.alea-.5)*1.1;o.ax=o.x+sin(w)*24;o.az=o.z+cos(w)*24;o.tt=max(o.tt,.9)}
    // Friends come to be with them; one that is stroked stands still.
    else if(B.manso>0&&eu&&d<34&&d>1.9+o.k*.7+o.alea*2.4+(E.larg??0)){o.ato='perto';o.tt=.6;const l=1.2+o.k*.5+o.alea*2+(E.larg??0);o.ax=eu.x+dx/d*l;o.az=eu.z+dz/d*l}
    else if(o.tt<=0){
      if(o.ato==='pasta'||o.ato==='foge'){o.ato='anda';o.tt=5+6*random();for(let k=0;k<5;k++){const w=random()*TAU,r=(E.raio??12)*(.2+.8*random());o.ax=B.x+cos(w)*r;o.az=B.z+sin(w)*r;if(firme(E,o.ax,o.az)&&!pula(o.ax,o.az))break}}
      else{o.ato='pasta';o.tt=(2.5+7*random())*(E.para??1)}
    }
    if(o.feliz>0)o.feliz-=dt
    const tx=o.ax-o.x,tz=o.az-o.z,l=hypot(tx,tz);let quer=0;if(o.ato!=='pasta'&&o.feliz<=0){if(l<1.1)o.tt=min(o.tt,0);else quer=o.ato==='foge'?E.corre:o.ato==='perto'?min(E.corre*.7,E.anda*2.2+max(0,l-3)*.5):E.anda}
    // An open way ahead: neither into the water nor up a wall.
    const rumo=atan2(tx,tz);if(quer){vira(o,rumo+(E.lado?PI/2:0),dt*(o.ato==='foge'?7:2.4))}else if(eu&&d<9&&medo<=0&&!o.nenem)vira(o,atan2(-dx,-dz),dt*1.4)
    o.v+=(quer-o.v)*(1-exp(-dt*(quer>o.v?4:6)));const f=E.lado?o.yaw-PI/2:o.yaw,nx=o.x+sin(f)*o.v*dt,nz=o.z+cos(f)*o.v*dt
    if(o.v>.05){const y=terra.altura(nx+sin(f)*1.2,nz+cos(f)*1.2);if(E.praia?y<-.4:y<agua()+.35){o.tt=0;if(o.ato==='foge'){o.yaw+=dt*5}else o.ato='pasta'}else{o.x=nx;o.z=nz}}
    if(E.modo==='pula'){
      // By leaps: it gathers itself, and is off; there is not much to pull it down again.
      if(o.sobe<=0&&o.v>.6&&(o.espera=(o.espera??0)-dt)<=0){o.vy=E.salto[0]*(o.ato==='foge'?2.2:1.35)*(1.5+.7*random());o.sobe=.001;o.espera=.10+.3*random()*(o.ato==='foge'?.2:1)}
      if(o.sobe>0){o.vy-=9.8*E.salto[1]*dt;o.sobe+=o.vy*dt;if(o.sobe<=0){o.sobe=0;o.vy=0;if(perto<900&&!leve)po?.solta(a.set(o.x,o.y+.05,o.z),b.set(0,.5,0),.5*o.k,.5,mundo.poCor??0xd8d8e0)}}else o.v*=exp(-dt*6)
      o.f=o.sobe>0?clamp(o.vy*.45,-1.2,1.2):0;o.anda=o.sobe>0?1:0
    }else{o.f+=o.v*dt/(E.passo*o.k)*PI;o.anda=min(1,.35+.65*o.v/E.corre)*min(1,o.v*3)}
    if(E.bola){const quer=o.ato==='foge'?1:0;if(quer!==o.bola){o.bola=quer;if(perto<900)po?.roda(a.set(o.x,o.y+.1,o.z),4,2,.8,.5,mundo.poCor??0xd8c0a0)}if(o.bola){o.gira=(o.gira??0)+o.v*dt/(.40*o.k);if(!leve&&random()<dt*7&&perto<1600)po?.solta(a.set(o.x,o.y+.1,o.z),b.set(0,.6,0),.7,.5,mundo.poCor??0xd8c0a0)}}
    if(E.desliza)o.deita+=((o.ato==='foge'?1:0)-o.deita)*(1-exp(-dt*7))
    o.nod+=((o.ato==='pasta'&&o.feliz<=0&&(o.tt*.31+o.alea*7)%1>.28?1:0)-o.nod)*(1-exp(-dt*2.4))
    o.y=terra.altura(o.x,o.z);if(perto<6400){const h=.8*o.k;o.gx+=((terra.altura(o.x+h,o.z)-o.y)/h-o.gx)*min(1,dt*9);o.gz+=((terra.altura(o.x,o.z+h)-o.y)/h-o.gz)*min(1,dt*9)}
  }
  function noAr(o,B,E,dt){
    // Round and round, each a little its own way; the wings beat, and then rest.
    const v=E.anda*(.85+.3*o.alea),R=o.roda;o.w+=o.mao*v/R*dt;const x=B.x+cos(o.w)*R+sin(t*.23+o.alea*9)*R*.3,z=B.z+sin(o.w)*R*.8+cos(t*.19+o.alea*7)*R*.3,dx=x-o.x,dz=z-o.z,l=hypot(dx,dz);if(l>1e-4&&l<60){const d=vira(o,atan2(dx,dz),dt*4);o.rola=(o.rola??0)+(clamp(-d*3,-.7,.7)-(o.rola??0))*(1-exp(-dt*3))}
    o.x=x;o.z=z;const chao=max(terra.altura(x,z),mundo.mar&&!mundo.fundo?0:-1e9),y=(mundo.fundo?v=>min(v,-2.6):v=>v)(chao+o.h*(1+.15*sin(t*.4+o.alea*20)))+(E.b==='borboleta'?.5*sin(t*2.6+o.alea*30):0);o.y=o.yy===undefined?y:o.y+(y-o.y)*(1-exp(-dt*1.6));o.yy=1;const bate=E.bate??4,plana=E.b==='borboleta'?1:clamp(.5+1.3*sin(t*.5+o.alea*40),.12,1);o.anda=(o.anda??1)+(plana-(o.anda??1))*(1-exp(-dt*3));o.f+=bate*dt*(.8+.4*o.alea)
  }
  // Down in the water they go all together, after one that is not seen: round
  // its spot, or round whoever fed them; and scatter from who comes among them.
  function guia(B,E,dt,eu){
    const g=B.g,seguem=B.manso>0&&eu;g.foge=max(0,g.foge-dt);const v=g.foge>0?E.foge??E.anda:E.anda;let x,y,z
    if(seguem){g.w+=dt*.85*g.mao;x=eu.x+cos(g.w)*3.4;z=eu.z+sin(g.w)*3.4;y=eu.y+1+.9*sin(t*.9+g.s)}
    else{g.w+=g.mao*v/g.R*dt;x=B.x+cos(g.w)*g.R*(1+.28*sin(t*.13+g.s));z=B.z+sin(g.w)*g.R*(1+.20*cos(t*.11+g.s*2));y=terra.altura(x,z)+g.h*(1+.22*sin(t*.31+g.s))}
    for(const s of secos()){const dx=x-s.x,dz=z-s.z,dy=y-s.y,d=hypot(dx,dy,dz),r=s.r+2+(E.larg??1);if(d<r){const k=r/(d||1);x=s.x+dx*k;z=s.z+dz*k;y=s.y+dy*k}}
    if(g.novo){g.novo=false;g.x=x;g.y=y;g.z=z}const q=seguem?min(1,dt*1.7):min(1,dt*2.6),ax=(x-g.x)*q,ay=(y-g.y)*q*.7,az=(z-g.z)*q;g.x+=ax;g.y+=ay;g.z+=az;const l=hypot(ax,az);g.v=l/max(dt,1e-4);if(l>1e-4){const w=atan2(ax,az);g.yaw+=atan2(sin(w-g.yaw),cos(w-g.yaw))*min(1,dt*3)}g.sobe=clamp(ay/max(l,.004),-.8,.8)
  }
  function noCardume(o,B,E,dt,eu){
    const g=B.g,L=E.larg??2,k=B.l.length>1?1:0,s=sin(g.yaw),c=cos(g.yaw),la=o.o1*L*k+.25*sin(t*.9+o.alea*20),at=o.o3*L*1.5*k+.3*sin(t*.6+o.alea*30),al=o.o2*L*.62*k+.18*sin(t*1.2+o.alea*17);let x=g.x+la*c+at*s+o.px,z=g.z-la*s+at*c+o.pz,y=g.y+al+o.py
    if(eu){const dx=x-eu.x,dy=y-eu.y-1,dz=z-eu.z,d=hypot(dx,dy,dz),r=E.medo===0||B.manso>0?1.1:2.9;if(d<r&&d>.01){const f=(r-d)*(B.manso>0?3:9)*dt/d;o.px+=dx*f;o.py+=dy*f*.6;o.pz+=dz*f;if(!(B.manso>0)&&E.medo!==0)g.foge=1.6}}
    const q=exp(-dt*.8);o.px*=q;o.py*=q;o.pz*=q;const piso=terra.altura(x,z)+.35*o.k;y=min(max(y,piso),-1.3-.4*o.k)
    if(o.nasceu){const ax=x-o.x,ay=y-o.y,az=z-o.z,l=hypot(ax,az)/max(dt,1e-4);if(!E.empina){if(l>.12){const w=atan2(ax,az),d=atan2(sin(w-o.yaw),cos(w-o.yaw));o.yaw+=d*min(1,dt*5);o.rola=(o.rola??0)+(clamp(-d*1.6,-.6,.6)-(o.rola??0))*min(1,dt*4)}o.pitch=(o.pitch??0)+(-atan2(ay/max(dt,1e-4),max(l,1.2))-(o.pitch??0))*min(1,dt*3)}else{o.yaw+=dt*.25*o.mao;o.pitch=.12*sin(t*.7+o.alea*9);o.rola=.10*sin(t*.5+o.alea*7)}o.v=l}else{o.nasceu=true;o.yaw=g.yaw}
    o.x=x;o.y=y;o.z=z;if(o.feliz>0){o.feliz-=dt;o.rola=(1-o.feliz/1.6)*TAU}o.anda=E.empina?1:min(1,.45+(o.v??0)/(E.anda*2.4));o.f+=(E.bate??8)*dt*(.7+.5*o.alea)*(E.empina?1:.55+.5*min(2,(o.v??0)/E.anda))
  }
  // It goes along below, comes up through it all at once, turns over in the air and is gone.
  function noMar(o,B,E,dt,olho){
    const grande=E.b==='baleia';o.tt-=dt;const nivel=E.areia?null:0
    if(o.ato!=='salta'){
      o.sobe=-99;if(o.tt<=0){
        // In front of whoever looks, more often than not.
        const w=random()*TAU,r=grande?70+90*random():6+22*random(),cx=grande?olho.x+cos(w)*r:B.x+cos(w)*r,cz=grande?olho.z+sin(w)*r:B.z+sin(w)*r,h=terra.altura(cx,cz);if(E.areia?h<-1e8||pula(cx,cz):h>(grande?-7:-1)){o.tt=.4;return}
        o.ato='salta';o.x=cx;o.z=cz;o.yaw=random()*TAU;o.nivel=E.areia?h:0;o.vy=grande?13.5+3*random():3.8+2.2*random();o.g=grande?9.2:9.8;o.v=grande?9:3+2*random();o.sobe=grande?-7:-.4;o.fora=false;o.rola=grande?(random()<.5?-1:1):0
      }return
    }
    const antes=o.sobe;o.vy-=o.g*dt;o.sobe+=o.vy*dt;o.x+=sin(o.yaw)*o.v*dt;o.z+=cos(o.yaw)*o.v*dt;o.y=o.nivel+o.sobe;o.pitch=-atan2(o.vy,o.v*1.25);o.f+=dt*(grande?3:14);o.anda=1;o.vira=o.rola*clamp((14-o.vy)/26,0,1)*1.9
    const boca=grande?6*o.k:.2,topo=o.sobe+sin(-o.pitch)*boca;if(!o.fora&&topo>0){o.fora=true;respinga(o,grande,E.areia)}if(o.fora&&antes>0&&o.sobe<=0&&o.vy<0){respinga(o,grande,E.areia);if(grande)som('mergulho')}
    if(o.sobe<(grande?-14*o.k:-1)&&o.vy<0){o.ato='some';o.tt=grande?6+10*random():.4+2.2*random()}
  }
  function respinga(o,grande,areia){const n=grande?(leve?8:22):3,c=areia?mundo.poCor??0xe8b070:0xf2fbff;po?.roda(a.set(o.x+sin(o.yaw)*(grande?4:0),o.nivel+.2,o.z+cos(o.yaw)*(grande?4:0)),n,grande?11:1.6,grande?5.5:.55,grande?1.5:.5,c,grande?2.6:1.1);if(!grande)som('pingo')}

  // --- All of them --------------------------------------------------------------------------------------
  function passo(dt,olho,alt,eu){
    if(!especies.length)return;t+=dt
    for(const sp of especies){
      const {E,cela,longe}=sp,vivo=alt<longe*1.4;for(const m of sp.malhas)if(m)m.o.visible=vivo;if(!vivo){if(sp.bandos.size){sp.bandos.clear();sp.ci=NaN}continue}
      const ci=floor(olho.x/cela),cj=floor(olho.z/cela);if(ci!==sp.ci||cj!==sp.cj){
        sp.ci=ci;sp.cj=cj;const n=ceil(longe/cela),quer=new Set();if(sp.l.perto)quer.add('casa');for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++)if(hypot(i,j)<=n+.3)quer.add((ci+i)+','+(cj+j))
        for(const [k,B] of sp.bandos)if(!quer.has(k)&&!(B?.l.some(o=>hypot(o.x-olho.x,o.z-olho.z)<longe)))sp.bandos.delete(k);for(const k of quer)if(!sp.bandos.has(k)){const [i,j]=k==='casa'?[0,0]:k.split(',').map(Number);sp.bandos.set(k,nasce(sp,i,j,k==='casa'?sp.l.perto:null))}
      }
      const M=sp.malhas.filter(Boolean),perto2=(E.b==='pernalta'||E.b==='baleia'?200:E.modo==='cardume'&&E.k[1]<1.8&&E.b!=='golfinho'?26:58)**2;for(const m of M)m.o.count=0
      for(const B of sp.bandos.values())if(B){
        if(B.manso>0)B.manso-=dt
        if(E.modo==='cardume'){const g=B.g;if((g.x-olho.x)**2+(g.z-olho.z)**2>longe*longe*1.7){g.w+=g.mao*E.anda/g.R*dt;continue}guia(B,E,dt,eu)}
        for(const o of B.l){
          const d2=(o.x-olho.x)**2+(o.z-olho.z)**2;if(E.modo!=='mar'&&d2>longe*longe*1.2)continue
          if(E.modo==='cardume')noCardume(o,B,E,dt,eu);else if(E.modo==='ar')noAr(o,B,E,dt);else if(E.modo==='mar')noMar(o,B,E,dt,olho);else terraFirme(o,B,E,dt,eu,d2);if(E.modo==='mar'&&o.ato!=='salta')continue
          const qual=o.bola&&sp.malhas[1]?1:0,m=qual?sp.malhas[1]:d2>perto2&&sp.malhas[2]||sp.malhas[0],i=m.o.count;if(i>=m.o.instanceMatrix.count)continue
          // Out of the haze a little at a time.
          const k=o.k*clamp((longe*1.05-Math.sqrt(d2))/(longe*.12),0,1),alegre=o.feliz>0&&E.modo!=='cardume'?abs(sin(o.feliz*9))*.35*min(1,o.feliz):0
          if(E.modo==='cardume')q.setFromEuler(e.set(o.pitch??0,o.yaw,o.rola??0));else if(E.modo==='ar')q.setFromEuler(e.set(E.b==='borboleta'?-.25:0,o.yaw,o.rola??0));else if(E.modo==='mar')q.setFromEuler(e.set(o.pitch,o.yaw,o.vira??0))
          else{q.setFromEuler(e.set(qual?o.gira:E.modo==='pula'?clamp(-o.vy*.09,-.5,.4)*min(1,o.sobe*3):o.deita*1.35,o.yaw,E.ginga?sin(o.f)*E.ginga*(o.anda??0)*(1-o.deita):0));if(!o.sobe){nn.set(-o.gx,1,-o.gz).normalize();q.premultiply(q2.setFromUnitVectors(Y,nn))}}
          p.set(o.x,o.y+(E.modo==='pula'?o.sobe:0)+alegre+(E.desliza?o.deita*.22*o.k:0),o.z);if(qual){p.y+=.40*o.k;a.set(0,-.40*k,0).applyQuaternion(q);p.add(a)}
          m4.compose(p,q,s.setScalar(k));m.o.setMatrixAt(i,m4);m.o.setColorAt(i,o.c);m.P.setXYZW(i,o.f,o.deita>.5?0:o.anda??0,E.modo==='ar'?.10:E.modo==='cardume'?0:o.feliz>0?-.35:o.nod,o.alea);m.o.count=i+1
        }
      }
      for(const m of M)if(m.o.count){m.o.instanceMatrix.needsUpdate=true;m.o.instanceColor.needsUpdate=true;m.P.needsUpdate=true}else m.o.visible=false
    }
  }
  // The nearest of them, for what can be done with it: {E, o, B, d}.
  function perto(p,ate=30,quer=()=>true){let r=null,l=ate;for(const sp of especies)for(const B of sp.bandos.values())if(B)for(const o of B.l){if(!quer(sp.E,o,B))continue;const d=hypot(o.x-p.x,o.z-p.z,(o.y-p.y)*.6)-o.k*.5;if(d<l){l=d;r={E:sp.E,o,B,d}}}return r}
  return {grupo,poe,limpa,passo,perto,get especies(){return especies},
    amansa(B,s=90){B.manso=max(B.manso,s)},alegra(o){o.feliz=1.6;o.ato='pasta';o.tt=2.5},get agora(){return t}}
}
