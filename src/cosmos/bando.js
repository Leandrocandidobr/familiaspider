// Those who live out there and do not care for visitors, and the robots of
// the bases. They fight by the rules of the city's own fight (game/brawl):
// here is how each is drawn, how each goes about it, and how it ends.
import * as T from 'three'
import {abre,vivo} from './coisas.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {em,junta,forma,tora,argola,rgb} from './feitio.js'
import {bicho} from './bichario.js'
import './bichos-do-mar.js'
import './bichos-do-sertao.js'
import {TIPOS_DO_SERTAO,TONS_DO_SERTAO,regrasDoSertao} from './bando-do-sertao.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,exp,random,PI,floor}=Math,clamp=(x,a,b)=>max(a,min(b,x)),up=V(0,1,0)
// de: which parcel; k: how big it is drawn; hp; size, as the fight counts it
// (1 as tall as a person). `bicho`: drawn as the animals are (bichario.js), about its middle; `jeito`, as there; `bate`, how
// fast it swims with what it has; `lata`: made of plates, and goes to pieces.
export const TIPOS={
  pingo:{de:'bichos',k:.60,hp:2.2,size:.72,voa:1},bicudo:{de:'bichos',k:.66,hp:3.6,size:.95,voa:1},trio:{de:'bichos',k:.74,hp:5.5,size:1.35,voa:1},grandao:{de:'bichos',k:.86,hp:11,size:1.75,big:true},
  lata:{de:'robos',k:1.55,hp:4.5,size:.92},latao:{de:'robos',k:1.6,hp:5,size:1},zangao:{de:'robos',k:1.5,hp:3.8,size:1,voa:1},tonel:{de:'robos',k:2.3,hp:14,size:1.7,big:true},
  torre:{de:'robos',k:2.2,hp:9,size:1.2,parado:true},canhao:{de:'robos',k:2.6,hp:12,size:1.4,parado:true},
  parafuso:{de:'robos',k:.92,hp:70,size:2.6,chefe:'Parafuso'},rebite:{de:'robos',k:1.0,hp:95,size:3,chefe:'Rebite'},
  sucatao:{de:'robos',modelo:'rebite',k:1.5,hp:170,size:4.2,chefe:'Sucatão',tom:[1.25,.82,.40]},
  // The band of the Sucata (viloes.js). `pula`: with no bones to it, it goes in hops.
  roxinho:{de:'viloes',k:1.40,hp:3.8,size:.9,pula:1},zoiao:{de:'viloes',k:2.9,hp:12,size:1.7,big:true,pula:.7},morcego:{de:'viloes',k:1.75,hp:4,size:1,voa:1,pula:.4},
  marretao:{de:'viloes',k:.86,hp:120,size:3,chefe:'Marretão'},brocao:{de:'viloes',k:.98,hp:105,size:2.9,chefe:'Brocão'},
  casulo:{hp:9,size:1.7,parado:true,k:1},
  piranha:{bicho:'piranha',k:1.35,hp:3,size:.85,voa:1,agua:1,jeito:[0,0,.6,0],bate:13},baiacu:{bicho:'baiacu',k:1.7,hp:5.5,size:1.05,voa:1,agua:1,jeito:[0,0,.9,0],bate:8},choque:{bicho:'aguaviva',k:1.9,hp:4.5,size:1.15,voa:1,agua:1,jeito:[0,0,0,0],bate:2.6},
  tubalata:{bicho:'tubalata',k:1.15,hp:150,size:2.4,voa:1,agua:1,lata:true,chefe:'Tuba-Lata',jeito:[0,0,.2,0],bate:6},polvao:{bicho:'polvao',k:1.35,hp:250,size:3.2,voa:1,agua:1,chefe:'Polvão',jeito:[0,0,0,0],bate:2,baixo:.55}
}
Object.assign(TIPOS,TIPOS_DO_SERTAO)
// What colours those of the sea come in, and of the desert.
const TONS={...TONS_DO_SERTAO,piranha:[0x9a90b8,0x7a94b0,0xa88a9a],baiacu:[0xe0a848,0xd0c060,0xe08a5a],choque:[0x8ad8ff,0xffe066,0xff9ad0],polvao:[0xb04a8a]}

// The pod they come out of.
let ovo=null
function casulo(){
  if(ovo)return ovo
  const e=new T.SphereGeometry(1,18,14),p=e.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),r=1-.28*max(0,y);p.setXYZ(i,p.getX(i)*r*1.05,y*1.5+1.35,p.getZ(i)*r*1.05)}e.computeVertexNormals()
  const l=[[forma(e,0xffffff,13),em()]],a=new T.SphereGeometry(1,10,8)
  for(let i=0;i<11;i++){const w=i*2.4,h=.5+(i%5)*.45,r=1.02*(1-.28*max(0,(h-1.35)/1.5))*Math.sqrt(max(.05,1-((h-1.35)/1.5)**2));l.push([forma(a,0xffe9a0,255),em(cos(w)*r,h,sin(w)*r,0,.13+.07*(i%3))])}
  for(let i=0;i<7;i++){const w=i*PI*2/7,c=new T.ConeGeometry(.24,1.5,6);c.translate(0,.4,0);l.push([forma(c,0xd8d8d8,13),em(cos(w)*1.02,.05,sin(w)*1.02,-w,1,0,-1.05)])}
  return ovo=junta(l)
}

// The crew of one kind, as the fight asks for it: begin, set, end.
export function bando(ctx,tinta,tipo,{most=10,tom=()=>[1,1,1],po=null}={}){
  const D=TIPOS[tipo],grupo=new T.Group(),livres=[],usados=new Map(),vivos=new Set(),mortos=[],olho=V(),pt=V(),q=new T.Quaternion();grupo.name='Bando • '+tipo;ctx.scene.add(grupo)
  let M=null,dt=1/60,feitos=0;if(D.bicho)M={geo:bicho(D.bicho).geo};else if(D.de)abre(D.de).then(m=>{M=m[D.modelo??tipo]}).catch(e=>console.warn('Bando',e));else M={geo:casulo()}
  const matiz=()=>{const l=TONS[tipo];return D.tom?D.tom:l?rgb(l[floor(random()*l.length)]):tom()}
  function novo(){
    feitos++;const m=tinta.comum({nome:tipo,foto:M.foto??null,lado:T.DoubleSide,def:M.foto?{LISA:1}:D.bicho?{BICHO:1,SOLO:1}:{},extra:D.bicho?{jeito:{value:new T.Vector4(...D.jeito)},passada:{value:new T.Vector4(0,.5,0,random())}}:{}}),g=new T.Group();m.uniforms.tom.value.set(...matiz());let v=null,malha
    if(M.ossos){v=vivo(M,m);malha=v.malha;v.raiz.scale.setScalar(D.k);g.add(v.raiz)}else{malha=new T.Mesh(M.geo,m);malha.frustumCulled=false;malha.scale.setScalar(D.k);if(D.bicho&&!D.pe){malha.position.y=(D.baixo??.95)*D.size;malha.rotation.order='YXZ'}g.add(malha)}
    malha.customDepthMaterial=DE_LONGE;marca(malha);malha.userData.dynamic=true;grupo.add(g);return {g,v,m,malha,t:random()*5,chave:'',hp:0,claro:0,n:0}
  }
  function pega(f){
    let o=usados.get(f);if(o)return o;if(!livres.length&&feitos>=most)return null
    o=livres.pop()??novo();o.chave='';o.hp=f.hp;o.claro=0;o.f=f;usados.set(f,o);o.g.visible=true;if(f.tom)o.m.uniforms.tom.value.set(...f.tom);else o.m.uniforms.tom.value.set(...matiz());return o
  }
  function pose(o,f){
    const v=o.v;if(!v)return;const m=f.mode,p=hypot(f.v.x,f.v.z),faz=(n,x)=>v.faz(v.atos[n]?n:n==='arma'||n==='chuta'?'bate':n==='leva'?'parado':'parado',x)
    if(m==='wind'){if(o.chave!=='bate'){o.chave='bate';faz(f.ataque??'bate',{uma:!/atira/.test(f.ataque??''),passa:.1,deNovo:true,ritmo:f.ritmoAtaque??1})}}
    else if(m==='punch'){if(o.chave!=='bate'&&o.chave!=='soco'){o.chave='soco';faz(f.ataque??'bate',{uma:true,passa:.06,deNovo:true})}}
    else if(m==='reel'){if(o.golpe!==f.golpeN){o.golpe=f.golpeN;o.chave='';}if(o.chave!=='leva'){o.chave='leva';faz('leva',{uma:true,passa:.05,deNovo:true,ritmo:.9})}}
    else if(m==='held'||m==='bound'||m==='tied'||m==='thrown'){o.chave='preso';faz('parado',{ritmo:f.gelado?0:m==='tied'?.2:3,passa:.1})}
    else if(f.air&&!D.voa&&v.atos.pula){o.chave='ar';faz('pula',{passa:.1})}
    else{const n=p>3.1?'corre':p>.35?'anda':f.danca&&v.atos.danca?'danca':'parado';o.chave=n;faz(n,{passa:.18,ritmo:n==='parado'?1:clamp(p/(n==='corre'?(D.big||D.chefe?4.6:4.2):(D.big||D.chefe?2.2:1.5)),.6,2)})}
  }
  function malha_(o,f,v){const r=o.malha.rotation,h=hypot(f.v.x,f.v.z),q=f.mode==='reel'||f.mode==='thrown'?0:-atan2(f.v.y,max(h,2.5))*.8;r.x+=(q-r.x)*min(1,dt*6);r.y=f.giro??0;r.z+=(clamp((f.yaw-(o.yaw??f.yaw))/max(dt,.001)*-.12,-.6,.6)-r.z)*min(1,dt*5);o.yaw=f.yaw;void v}
  return {D,tipo,
    begin(d,camera){dt=d;olho.copy(camera.position);vivos.clear();ctx.ultimaCamera=camera},
    set({f,size}){
      if(!M)return;const o=pega(f);if(!o)return;vivos.add(f);o.t+=dt;o.n++
      if(f.hp<o.hp-.01){o.claro=1;f.golpeN=(f.golpeN??0)+1}o.hp=f.hp;o.claro=max(0,o.claro-dt*9);const gelo=f.gelado&&f.mode==='bound';if(!gelo)f.gelado=false;o.m.uniforms.toque.value.set(...gelo?[.62,.88,1.05]:[1,1,1]);o.m.uniforms.claro.value=max(o.claro*.72,gelo?.62:0)
      const k=size/D.size,h=.95*f.size,longe=olho.distanceToSquared(f.p)
      // Turned about its middle; and it breathes, floats or trembles.
      const vivoQ=f.mode!=='tied'&&f.mode!=='bound';o.g.quaternion.copy(f.turn);pt.set(0,-h,0).applyQuaternion(f.turn);o.g.position.copy(f.p).add(pt);o.g.position.y+=h+(D.voa&&vivoQ&&f.mode!=='reel'?.10*sin(o.t*3.1+f.phase*9):0)
      const s=D.parado&&!D.de?1+.03*sin(o.t*2.6)+(f.pulsa??0)*.12*abs(sin(o.t*14)):1;o.g.scale.set(k*(2-s),k*s,k*(2-s))
      if(D.pe){
        // On its feet: the beat of them by how far it goes; and it may be down in the ground, all of it or half.
        const p=o.m.uniforms.passada.value,v=hypot(f.v.x,f.v.z),solto=f.mode==='tied'||f.mode==='bound'||f.mode==='held';p.x+=dt*(solto?(f.gelado?0:9):v/D.passo*2.2);p.y+=((solto?.8:min(1,v/2.4))-p.y)*min(1,dt*9);p.z+=((solto?.3*sin(o.t*17):f.boca??0)-p.z)*min(1,dt*24);o.g.visible=!f.sumido;if(f.funda)o.g.position.y-=f.funda*1.9*f.size*(D.k/2.7+.1);return
      }
      if(D.bicho){
        // By its fins: quicker the faster it goes; its mouth, or all of it, as the rules say (f.boca); its nose along the way.
        const p=o.m.uniforms.passada.value,v=f.v.length(),solto=f.mode==='tied'||f.mode==='bound';p.x+=dt*D.bate*(solto?.1:.45+min(1.6,v*.14));p.y+=((solto?.15:min(1,.45+v*.09))-p.y)*min(1,dt*6);p.z+=((f.boca??0)-p.z)*min(1,dt*(f.boca>p.z?12:7));if(D.bicho!=='aguaviva'&&D.bicho!=='polvao')malha_(o,f,v)
        else o.malha.rotation.z=clamp(-(f.v.x*cos(f.yaw)-f.v.z*sin(f.yaw))*.06,-.5,.5);return
      }
      if(D.pula){
        const v=hypot(f.v.x,f.v.z),solto=f.mode==='tied'||f.mode==='bound',b=f.mode==='wind'?min(1,f.age*2.4):0,s_=f.mode==='punch'?1:0;o.anda=(o.anda??0)+dt*(solto?0:D.voa?9:min(1,v/1.2)*(6+v*.9));const h=D.voa?0:abs(sin(o.anda))*min(1,v/1.4)*.34*f.size*D.pula,q=1+.10*sin(o.t*5+f.phase*6)*D.pula+(.16*cos(o.anda*2)*min(1,v/1.4))*D.pula-b*.22+s_*.18
        o.malha.position.y=h;o.malha.scale.set(D.k*(1.5-.5*q),D.k*q,D.k*(1.5-.5*q));o.malha.rotation.x+=((s_?.55:b*-.35)-o.malha.rotation.x)*min(1,dt*14);o.malha.rotation.z=(D.voa?.22:.14)*sin(o.anda)*min(1,v/1.4+(D.voa?.6:0));return
      }
      if(longe>70*70&&o.n%3)return;pose(o,f);o.v?.passo(longe>70*70?dt*3:dt)
    },
    end(){
      for(const [f,o] of usados)if(!vivos.has(f)){usados.delete(f)
        // Beaten: it falls where it is, and goes up in a puff.
        if(f.hp<=0&&o.v?.atos.cai&&!f.some){o.v.faz('cai',{uma:true,passa:.06,deNovo:true});o.morre=o.v.atos.cai.getClip().duration+.25;mortos.push(o)}else{o.g.visible=false;livres.push(o)}}
      for(let i=mortos.length-1;i>=0;i--){const o=mortos[i];o.morre-=dt;o.v.passo(dt);o.m.uniforms.claro.value=max(0,o.m.uniforms.claro.value-dt*3);if(o.morre<=0){po?.(o.g.position,D);o.g.visible=false;mortos.splice(i,1);livres.push(o)}}
    },
    get pronto(){return !!M}}
}

// --- How each goes about it ------------------------------------------------------------
// `F`: the fight's own ways (brawl, mundo); `chao(x,z)`: the ground.
// `topo()`: how high those of the sea may come, `secos()`: the domes they are kept out of.
export function regras({F,luta,motor,chao,som=()=>{},po=null,anel=()=>{},topo=()=>1e9,secos=()=>[],cena=null,tinta=null,leve=false}){
  const a=V(),b=V(),d=V(),{sparks,foes}=luta
  const olha=(f,q,dt,k=8)=>{const w=atan2(q.x-f.p.x,q.z-f.p.z);f.yaw+=atan2(sin(w-f.yaw),cos(w-f.yaw))*min(1,k*dt)}
  // Through the air towards a spot, round what is in the way.
  function vai(f,x,y,z,v,dt,vira=3.2){
    d.set(x-f.p.x,y-f.p.y,z-f.p.z);const l=d.length();d.multiplyScalar(min(v,l*2.4)/(l||1));f.v.lerp(d,1-exp(-vira*dt))
    for(const o of foes)if(o!==f&&luta.alive(o)&&!o.boss){a.subVectors(f.p,o.p);const g=a.length(),r=.7*(f.size+o.size);if(g<r&&g>.01)f.v.addScaledVector(a,(r-g)*7*dt/g)}
    anda(f,dt)
  }
  function anda(f,dt){a.copy(f.p);a.y+=.6*f.size;b.copy(a).addScaledVector(f.v,dt);const l=a.distanceTo(b);if(l>1e-5&&motor.geo.cast(a,b,.4,false)<l-1e-4){f.v.multiplyScalar(-.3);f.v.y+=2.5;f.flip*=-1}else f.p.addScaledVector(f.v,dt);const y=chao(f.p.x,f.p.z)+.25;if(f.p.y<y){f.p.y=y;f.v.y=max(1,f.v.y)}if(TIPOS[f.kind]?.agua){const t=topo()-1.4*f.size;if(f.p.y>t){f.p.y=t;f.v.y=min(0,f.v.y)}for(const s of secos()){a.set(f.p.x-s.x,f.p.y+.9*f.size-s.y,f.p.z-s.z);const l=a.length(),r=s.r+.9*f.size+.4;if(l<r&&l>.01){a.multiplyScalar((r-l)/l);f.p.add(a);f.flip*=-1}}}f.air=true}
  const atacando=n=>foes.filter(f=>(f.mode==='wind'||f.mode==='punch')&&!f.boss).length<n
  function tiro(f,q,v=13,{erra=.6,r=1.5,cor=true,alto=.6}={}){F.middle(f,a);a.y+=alto*f.size-.4;b.copy(q);b.y+=.9;b.x+=(random()-.5)*erra*2;b.y+=(random()-.5)*erra;b.z+=(random()-.5)*erra*2;b.sub(a).normalize();a.addScaledVector(b,.7*f.size);sparks.push({p:a.clone(),v:b.clone().multiplyScalar(v),age:0,r,cor});som('laserMau')}
  // On its feet, towards or away from somebody, minding edges and each other.
  function pes(f,x,z,dt){f.v.x=x;f.v.z=z;for(const o of foes)if(o!==f&&luta.alive(o)&&!o.wall){a.subVectors(f.p,o.p).setY(0);const g=a.length(),r=.8*(f.size+o.size);if(g<r&&g>.01)f.v.addScaledVector(a,(r-g)*2.2/g)}if(f.air)f.v.y-=(motor.g??23.5)*dt;return F.slide(f,dt)}
  function salta(f,q,alto=7){const g=motor.g??23.5,x=q.x-f.p.x,z=q.z-f.p.z,l=hypot(x,z),vy=max(alto*Math.sqrt(g/23.5),3),T1=2*vy/g,k=min(l,18)/(l||1)/T1;f.v.set(x*k,vy,z*k);f.air=true;f.saltou=true}
  function baque(f,r,força=1){F.flash(b.copy(f.p).setY(f.p.y+.2),1);po?.roda(f.p,14,5+3*força,1.3*força,1.1,f.poCor??0xcfcfe0);som('tranco');for(const h of luta.ganchos.heroes()){const g=h.motor.position.distanceTo(f.p);if(g<r&&h.motor.position.y-f.p.y<1.6)h.harm(7*força,d.subVectors(h.motor.position,f.p).setY(0).normalize().clone())}}
  const R={
    pingo(f,dt,h,q){
      f.orbit+=dt*1.1*f.flip;const far=f.p.distanceTo(q);olha(f,q,dt)
      if(f.mode==='stand'){const r=3.6+1.4*sin(f.orbit*.7+f.phase*9);vai(f,q.x+cos(f.orbit)*r,q.y+1.2+.5*sin(f.orbit*2.3),q.z+sin(f.orbit)*r,far>12?10:6.5,dt);f.wait-=dt;if(f.wait<=0&&far<8&&atacando(3)){f.mode='wind';f.age=0;f.bateu=false;som('bip')}}
      else if(f.mode==='wind'){d.subVectors(f.p,q).normalize();vai(f,f.p.x+d.x,f.p.y+.5,f.p.z+d.z,2.4,dt);if(f.age>.42){f.mode='punch';f.age=0;f.foi_=d.subVectors(b.copy(q).setY(q.y+.7),f.p).normalize().multiplyScalar(14).clone()}}
      else{f.v.copy(f.foi_);anda(f,dt);if(!f.bateu&&f.p.distanceTo(q)<1.25){f.bateu=true;h.struck(f,d.copy(f.foi_).setY(0).normalize().clone())}if(f.age>.5){f.mode='stand';f.wait=1.4+2*random()}}
    },
    bicudo(f,dt,h,q){
      f.orbit+=dt*.5*f.flip;const far=f.p.distanceTo(q);olha(f,q,dt,10)
      if(f.mode==='stand'){const w=atan2(f.p.x-q.x,f.p.z-q.z)+.5*f.flip,r=10;vai(f,q.x+sin(w)*r,q.y+2.2+.6*sin(f.orbit*3),q.z+cos(w)*r,6,dt);f.wait-=dt;if(f.wait<=0&&far<24&&sparks.length<9&&!motor.geo.occluded(a.copy(f.p).setY(f.p.y+1),b.copy(q).setY(q.y+1))){f.mode='wind';f.age=0;f.ataque='bate'}}
      else if(f.mode==='wind'){f.v.multiplyScalar(exp(-4*dt));anda(f,dt);if(f.age>.55){f.mode='punch';f.age=0;tiro(f,q,12)}}
      else{f.v.multiplyScalar(exp(-4*dt));anda(f,dt);if(f.age>.4){f.mode='stand';f.wait=2+2*random()}}
    },
    // Three on each other's heads: down they come from above; beaten, there are three.
    trio(f,dt,h,q){
      f.orbit+=dt*.8*f.flip;olha(f,q,dt)
      if(f.mode==='stand'){vai(f,q.x+cos(f.orbit)*3,q.y+5.2,q.z+sin(f.orbit)*3,7.5,dt);f.wait-=dt;if(f.wait<=0&&hypot(f.p.x-q.x,f.p.z-q.z)<4&&atacando(2)){f.mode='wind';f.age=0;f.ataque='soco'}}
      else if(f.mode==='wind'){vai(f,q.x,q.y+6,q.z,5,dt,5);if(f.age>.6){f.mode='punch';f.age=0;f.v.set(0,-19,0);f.desceu=false}}
      else{if(!f.desceu){f.v.set(0,-19,0);f.p.y-=19*dt;const y=motor.below(f.p.x,f.p.y+1.5,f.p.z,3)?.y??chao(f.p.x,f.p.z);if(f.p.y<=y+.05){f.p.y=y;f.v.set(0,0,0);f.desceu=true;f.age=0;baque(f,2.6,.8)}else f.age=0}else if(f.age>.9){f.mode='stand';f.wait=2.4+1.6*random()}}
    },
    grandao(f,dt,h,q){
      const x=q.x-f.p.x,z=q.z-f.p.z,far=hypot(x,z)||1;olha(f,q,dt,f.air?2:7)
      if(f.saltou){f.v.y-=(motor.g??23.5)*dt;const m=F.slide(f,dt);if(m.floor){f.saltou=false;f.mode='stand';f.wait=1.2+random();baque(f,3.2,1.1)}return}
      if(f.mode==='stand'){const v=far>2.7?(far>9?5:3.2):far<1.7?-1.5:0;pes(f,x/far*v+(v?0:z/far*.6*f.flip),z/far*v,dt);f.wait-=dt;if(f.wait<=0){if(far<3.4&&abs(q.y-f.p.y)<3){f.mode='wind';f.age=0;f.ataque=random()<.5?'arma':'bate'}else if(far>5&&far<20&&atacando(2)){salta(f,q,8.5);som('bip')}else f.wait=.3}}
      else if(f.mode==='wind'){pes(f,0,0,dt);if(f.age>.46){f.mode='punch';f.age=0;if(far<3.7)h.struck(f,d.set(x/far,0,z/far).clone())}}
      else{pes(f,0,0,dt);if(f.age>.5){f.mode='stand';f.wait=1.1+1.2*random()}}
    },
    casulo(f,dt,h,q){
      f.v.set(0,0,0);f.air=false;f.wait-=dt;f.pulsa=max(0,(f.pulsa??0)-dt*1.2);const far=f.p.distanceTo(q)
      if(f.wait<=0){f.wait=4.6+2*random();if(far<42&&foes.filter(o=>luta.alive(o)&&!o.boss).length<(f.ninhada??6)){f.pulsa=1;f.solta?.(f)}}
      if(f.mode!=='stand'){f.mode='stand';f.age=0}
    },
    latao(f,dt,h,q){
      const x=q.x-f.p.x,z=q.z-f.p.z,far=hypot(x,z)||1;olha(f,q,dt,9)
      if(f.mode==='stand'){const v=far>14?4:far<7?-3:0;pes(f,x/far*v+z/far*1.6*f.flip,z/far*v-x/far*1.6*f.flip,dt);if(random()<dt*.3)f.flip*=-1;f.wait-=dt;if(f.wait<=0&&far<26&&sparks.length<9&&!motor.geo.occluded(a.copy(f.p).setY(f.p.y+1.2),b.copy(q).setY(q.y+1))){f.mode='wind';f.age=0;f.ataque='atira';f.n=0}}
      else if(f.mode==='wind'){pes(f,0,0,dt);if(f.age>.45){f.mode='punch';f.age=0}}
      else{pes(f,0,0,dt);if(f.n<3&&f.age>f.n*.17){f.n++;tiro(f,q,16,{r:1.1,alto:.9})}if(f.age>.8){f.mode='stand';f.wait=1.7+1.6*random()}}
    },
    zangao(f,dt,h,q){
      f.orbit+=dt*.7*f.flip;const far=f.p.distanceTo(q);olha(f,q,dt,9)
      if(f.mode==='stand'){vai(f,q.x+cos(f.orbit)*8,q.y+3.4+.8*sin(f.orbit*2),q.z+sin(f.orbit)*8,9,dt);f.wait-=dt;if(f.wait<=0&&far<22&&sparks.length<9){f.mode='wind';f.age=0;f.ataque='atira';f.n=0}}
      else if(f.mode==='wind'){f.v.multiplyScalar(exp(-3*dt));anda(f,dt);if(f.age>.35){f.mode='punch';f.age=0}}
      else{anda(f,dt);if(f.n<2&&f.age>f.n*.2){f.n++;tiro(f,q,15,{r:1.1})}if(f.age>.7){f.mode='stand';f.wait=1.8+1.8*random()}}
    },
    tonel(f,dt,h,q){
      const x=q.x-f.p.x,z=q.z-f.p.z,far=hypot(x,z)||1;olha(f,q,dt,4)
      if(f.mode==='stand'){const v=far>9?2.6:far<3?-1:0;pes(f,x/far*v,z/far*v,dt);f.wait-=dt;if(f.wait<=0){f.mode='wind';f.age=0;f.perto=far<4;f.ataque=f.perto?'bate':'atira';f.n=0}}
      else if(f.mode==='wind'){pes(f,0,0,dt);if(f.age>.7){f.mode='punch';f.age=0;if(f.perto)baque(f,4.2,1.2)}}
      else{pes(f,0,0,dt);if(!f.perto&&f.n<2&&f.age>f.n*.3){f.n++;tiro(f,q,12,{r:2.6,erra:1})}if(f.age>.9){f.mode='stand';f.wait=1.6+random()}}
    },
    torre(f,dt,h,q){
      const far=f.p.distanceTo(q);f.v.set(0,0,0);olha(f,q,dt,2.6)
      if(f.mode==='stand'){f.wait-=dt;if(f.wait<=0&&far<34&&!motor.geo.occluded(a.copy(f.p).setY(f.p.y+1.3),b.copy(q).setY(q.y+1))){f.mode='wind';f.age=0;f.n=0;som('bip')}}
      else if(f.mode==='wind'){if(f.age>.5){f.mode='punch';f.age=0}}
      else{if(f.n<4&&f.age>f.n*.14){f.n++;tiro(f,q,18,{r:1.2,erra:1.1,alto:.7})}if(f.age>1){f.mode='stand';f.wait=1.8+random()}}
    },
    // The great ones: they walk up and strike, leap, and fire all round.
    chefe(f,dt,h,q){
      const x=q.x-f.p.x,z=q.z-f.p.z,far=hypot(x,z)||1,brabo=f.hp<f.hpMax*.5;F.barra(true,max(0,f.hp/f.hpMax),f.nome);olha(f,q,dt,f.air?1.5:brabo?6:4.4)
      if(f.saltou){f.v.y-=(motor.g??23.5)*dt;const m=F.slide(f,dt);if(m.floor){f.saltou=false;f.mode='stand';f.wait=.9;baque(f,5.4,1.5)}return}
      if(f.mode==='stand'){const v=far>4.2?(brabo?5.4:3.8):far<2.4?-1.4:0;pes(f,x/far*v,z/far*v,dt);f.wait-=dt
        if(f.wait<=0){const s=random();if(far<5){f.mode='wind';f.age=0;f.ataque=s<.5?'bate':'chuta';f.golpe='perto'}else if(s<.42){salta(f,q,10);som('alerta')}else{f.mode='wind';f.age=0;f.ataque='atira';f.golpe='tiros';f.n=0;som('alerta')}}
        if(brabo&&!f.chamou){f.chamou=true;f.chama?.(f);som('alerta')}}
      else if(f.mode==='wind'){pes(f,0,0,dt);if(f.age>(f.golpe==='perto'?.40:.6)){f.mode='punch';f.age=0;if(f.golpe==='perto'&&far<5.6)h.harm(8,d.set(x/far,0,z/far).clone())}}
      else{pes(f,0,0,dt);if(f.golpe==='tiros'){const N=brabo?14:9;while(f.n<N&&f.age>f.n*.07){const w=atan2(x,z)+(f.n/(N-1)-.5)*1.5;F.middle(f,a);b.set(sin(w),-.02,cos(w));sparks.push({p:a.clone().addScaledVector(b,1.6),v:b.clone().multiplyScalar(12),age:0,r:1.8,cor:true});f.n++;if(f.n%3===1)som('laserMau')}}if(f.age>1){f.mode='stand';f.wait=(brabo?.6:1.1)+random()}}
    }
  }
  // --- Under water ----------------------------------------------------------------------------------
  const bolhas=(p,n,k=1)=>{for(let i=0;i<n;i++)po?.solta(b.set(p.x+(random()-.5)*k,p.y+random()*k,p.z+(random()-.5)*k),d.set((random()-.5)*2,1.5+random(),(random()-.5)*2),.08+.16*random(),1.2+random(),0xd8f8ff,{bolha:true,peso:-2.4,segura:1.7,de:.6})}
  // Round them, all teeth, and then straight through.
  R.piranha=(f,dt,h,q)=>{
    f.orbit+=dt*1.35*f.flip;const far=f.p.distanceTo(q);if(f.mode!=='punch')olha(f,q,dt,9)
    if(f.mode==='stand'){const r=5.2+1.6*sin(f.orbit*.7+f.phase*9);f.boca=.15+.15*sin(f.orbit*9);vai(f,q.x+cos(f.orbit)*r,q.y+.3+1.3*sin(f.orbit*1.7+f.phase*5),q.z+sin(f.orbit)*r,far>13?13:8,dt,3.4);f.wait-=dt;if(f.wait<=0&&far<11&&atacando(3)){f.mode='wind';f.age=0;f.bateu=false;som('bip')}}
    else if(f.mode==='wind'){f.boca=1;d.subVectors(f.p,q).normalize();vai(f,f.p.x+d.x*2,f.p.y,f.p.z+d.z*2,2.6,dt);if(f.age>.42){f.mode='punch';f.age=0;f.foi_=d.subVectors(b.copy(q).setY(q.y+.5),f.p).normalize().multiplyScalar(16.5).clone();som('nhac')}}
    else{f.boca=f.age<.34?1:0;f.v.copy(f.foi_);anda(f,dt);f.yaw=atan2(f.foi_.x,f.foi_.z);if(!f.bateu&&f.p.distanceTo(q)<1.35){f.bateu=true;h.struck(f,d.copy(f.foi_).setY(0).normalize().clone());bolhas(f.p,5)}if(f.age>.58){f.mode='stand';f.wait=1.5+2*random()}}
  }
  // It comes near, is frightened by its own courage, blows itself up, and lets fly with all its spines.
  R.baiacu=(f,dt,h,q)=>{
    f.orbit+=dt*.5*f.flip;const far=f.p.distanceTo(q);if(!f.solto)olha(f,q,dt,6);else f.giro=(f.giro??0)+dt*17
    if(f.mode==='stand'){f.boca=0;f.giro=0;f.solto=false;const w=atan2(f.p.x-q.x,f.p.z-q.z)+.4*f.flip,r=6.4;vai(f,q.x+sin(w)*r,q.y+.8+.8*sin(f.orbit*3),q.z+cos(w)*r,far>16?7:4.2,dt);f.wait-=dt;if(f.wait<=0&&far<13&&atacando(3)){f.mode='wind';f.age=0;som('incha')}}
    else if(f.mode==='wind'){f.boca=min(1,f.age/.55);f.v.multiplyScalar(exp(-4*dt));anda(f,dt);if(f.age>.85){f.mode='punch';f.age=0;f.n=0}}
    else{if(!f.n){f.n=1;F.middle(f,a);const N=11;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,w=i*2.39996,r=Math.sqrt(1-y*y);b.set(cos(w)*r,y*.55,sin(w)*r);if(i<3){b.copy(q).setY(q.y+.8).sub(a).normalize();b.x+=(i-1)*.16;b.normalize()}sparks.push({p:a.clone().addScaledVector(b,.8*f.size),v:b.clone().multiplyScalar(11),age:0,r:1.15,cor:true})}som('estouro')}
      // And then it goes round the place like a balloon let go of.
      if(f.age>.25){if(!f.solto){f.solto=true;f.foi_=d.set(random()-.5,.2+random()*.5,random()-.5).normalize().multiplyScalar(13).clone();som('peido')}f.boca=max(0,1-(f.age-.25)/.8);f.v.copy(f.foi_).multiplyScalar(f.boca);f.foi_.applyAxisAngle(up,dt*5*f.flip);anda(f,dt);if(random()<dt*30)bolhas(f.p,1,.3)}if(f.age>1.15){f.mode='stand';f.wait=2.2+2*random()}}
  }
  // It drifts up to them, and whoever is near when it lights up, knows it.
  R.choque=(f,dt,h,q)=>{
    f.orbit+=dt;const far=f.p.distanceTo(q);f.yaw+=dt*.3*f.flip
    if(f.mode==='stand'){f.boca=0;vai(f,q.x,q.y+1.1+.8*sin(f.orbit*1.3+f.phase*8),q.z,far>12?5:2.6,dt,1.6);f.wait-=dt;if(f.wait<=0&&far<4.4){f.mode='wind';f.age=0;som('bip')}}
    else if(f.mode==='wind'){f.v.multiplyScalar(exp(-5*dt));anda(f,dt);if((f.piscou??0)<floor(f.age*9)){f.piscou=floor(f.age*9);F.middle(f,a);F.flash(a,.5)}if(f.age>.72){f.mode='punch';f.age=0;f.piscou=0;F.middle(f,a);F.flash(a,1.3);anel(a.clone(),5.2,.34,[1.3,2.2,2.8]);som('choque');for(const o of luta.ganchos.heroes()){const g=o.motor.position.distanceTo(f.p);if(g<4.9)o.harm(6.5,d.subVectors(o.motor.position,f.p).normalize().clone())}}}
    else{f.v.multiplyScalar(exp(-3*dt));anda(f,dt);if(f.age>.9){f.mode='stand';f.wait=2+1.6*random()}}
  }
  // Five metres of tin: it goes round, comes through, and after so many goes has to get its breath, which it has not got.
  R.tubalata=(f,dt,h,q)=>{
    const far=f.p.distanceTo(q),brabo=f.hp<f.hpMax*.5;F.barra(true,max(0,f.hp/f.hpMax),f.nome);f.orbit+=dt*(brabo?.95:.72)*f.flip
    if(f.mode==='stand'){const r=12.5;f.boca=.1;vai(f,q.x+cos(f.orbit)*r,q.y+1.2+1.8*sin(f.orbit*1.3),q.z+sin(f.orbit)*r,brabo?14:11,dt,2.6);b.copy(f.p).add(f.v);if(f.cansa>0){f.cansa-=dt;olha(f,q,dt,2);f.boca=.5+.5*sin(f.age*9);if(random()<dt*8)bolhas(f.p,2,1.5)}else olha(f,b,dt,5);f.wait-=dt;if(f.wait<=0&&!(f.cansa>0)&&far<26){f.mode='wind';f.age=0;f.bateu=false;som('alerta')}
      if(brabo&&!f.chamou){f.chamou=true;f.chama?.(f)}}
    else if(f.mode==='wind'){f.boca=1;olha(f,q,dt,8);f.v.multiplyScalar(exp(-4*dt));f.v.y+=(q.y+.2-f.p.y)*dt*4;anda(f,dt);if(f.age>(brabo?.5:.72)){f.mode='punch';f.age=0;f.foi_=d.subVectors(b.copy(q).setY(q.y-.4),f.p).normalize().multiplyScalar(brabo?25:21).clone();som('nhac');som('torpedo')}}
    else{f.boca=f.age<.8?1:.2;f.v.copy(f.foi_).multiplyScalar(f.age<.9?1:exp(-(f.age-.9)*4));f.yaw=atan2(f.foi_.x,f.foi_.z);anda(f,dt);if(random()<dt*30)bolhas(f.p,1,1.2);if(!f.bateu&&f.p.distanceTo(q)<2.9){f.bateu=true;h.harm(9,d.copy(f.foi_).setY(0).normalize().clone());bolhas(q,10);som('tranco')}if(f.age>1.25){f.mode='stand';f.vezes=(f.vezes??0)+1;f.wait=(brabo?.7:1.2)+random()*.8;if(f.vezes%(brabo?4:3)===0){f.cansa=2.4;f.wait=2.6}}}
  }
  // Eight arms: ink all round, a turn that throws whoever is near, and company when it is losing.
  R.polvao=(f,dt,h,q)=>{
    const far=f.p.distanceTo(q),k=f.hp/f.hpMax,brabo=k<.5;F.barra(true,max(0,k),f.nome);f.orbit+=dt*.45*f.flip;if(!f.roda)olha(f,q,dt,3.2)
    if(f.mode==='stand'){const r=far>16?7:9;f.boca=.18+.14*sin(f.orbit*5);f.giro_=0;vai(f,q.x+cos(f.orbit)*r,q.y+.4+1.1*sin(f.orbit*2.1),q.z+sin(f.orbit)*r,brabo?6.4:4.6,dt,1.7);f.wait-=dt
      if(!f.uma&&k<.66||!f.duas&&k<.33){if(f.uma)f.duas=true;f.uma=true;f.chama?.(f);som('alerta')}
      if(f.wait<=0){f.mode='wind';f.age=0;f.n=0;f.golpe=far<7.5&&random()<.72?'giro':random()<.55?'tinta':'giro';som(f.golpe==='giro'?'alerta':'bip')}}
    else if(f.mode==='wind'){f.boca=min(1,f.age/.5);if(f.golpe==='giro')vai(f,q.x,q.y+.2,q.z,brabo?8:6.2,dt,2.4);else{f.v.multiplyScalar(exp(-3*dt));anda(f,dt)}if(f.age>(f.golpe==='giro'?.95:.6)){f.mode='punch';f.age=0;f.bateu=false}}
    else if(f.golpe==='giro'){
      f.roda=true;f.yaw+=dt*13*(1-f.age/1.15);f.boca=.35;vai(f,q.x,q.y+.2,q.z,3.4,dt,2);if(f.n<3&&f.age>f.n*.3){f.n++;F.middle(f,a);a.y-=1.2;anel(a.clone(),7.4,.34,[2.2,.9,2.2]);som('vupt');bolhas(f.p,8,4)}for(const o of luta.ganchos.heroes()){const g=o.motor.position.distanceTo(f.p);if(!f.bateu&&g<6.3){f.bateu=true;o.harm(9.5,d.subVectors(o.motor.position,f.p).setY(0).normalize().clone());som('tranco')}}if(f.age>1.15){f.roda=false;f.mode='stand';f.wait=(brabo?1:1.7)+random()}
    }else{const N=brabo?15:10;while(f.n<N&&f.age>f.n*.055){F.middle(f,a);a.y-=.6;const w=atan2(q.x-f.p.x,q.z-f.p.z)+(f.n/(N-1)-.5)*1.7,s=(q.y+.8-a.y)/max(4,far);b.set(sin(w),clamp(s,-.8,.8)+(f.n%3-1)*.10,cos(w)).normalize();sparks.push({p:a.clone().addScaledVector(b,2),v:b.clone().multiplyScalar(10.5),age:0,r:1.8,cor:true});f.n++;if(f.n%3===1)som('tinta')}f.v.multiplyScalar(exp(-2*dt));anda(f,dt);if(f.age>1.1){f.mode='stand';f.wait=(brabo?.7:1.3)+random()}}
  }
  R.zoiao=R.grandao;R.morcego=R.bicudo;R.canhao=R.torre;R.parafuso=R.rebite=R.sucatao=R.marretao=R.brocao=R.chefe
  const sertao=regrasDoSertao({F,luta,motor,chao,som,po,anel,olha,pes,salta,baque,tiro,atacando},{cena,tinta,leve});Object.assign(R,sertao.R);Object.defineProperty(R,'sertao',{value:sertao,enumerable:false})
  return R
}
