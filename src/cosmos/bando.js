// Those who live out there and do not care for visitors, and the robots of
// the bases. They fight by the rules of the city's own fight (game/brawl):
// here is how each is drawn, how each goes about it, and how it ends.
import * as T from 'three'
import {abre,vivo} from './coisas.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {em,junta,forma,tora,argola,rgb} from './feitio.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,exp,random,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x)),up=V(0,1,0)
// de: which parcel; k: how big it is drawn; hp; size, as the fight counts it
// (1 as tall as a person); meio, the height of its middle.
export const TIPOS={
  pingo:{de:'bichos',k:.60,hp:2.2,size:.72,voa:1},bicudo:{de:'bichos',k:.66,hp:3.6,size:.95,voa:1},trio:{de:'bichos',k:.74,hp:5.5,size:1.35,voa:1},grandao:{de:'bichos',k:.86,hp:11,size:1.75,big:true},
  lata:{de:'robos',k:1.55,hp:4.5,size:.92},latao:{de:'robos',k:1.6,hp:5,size:1},zangao:{de:'robos',k:1.5,hp:3.8,size:1,voa:1},tonel:{de:'robos',k:2.3,hp:14,size:1.7,big:true},
  torre:{de:'robos',k:2.2,hp:9,size:1.2,parado:true},canhao:{de:'robos',k:2.6,hp:12,size:1.4,parado:true},
  parafuso:{de:'robos',k:.92,hp:70,size:2.6,chefe:'Parafuso'},rebite:{de:'robos',k:1.0,hp:95,size:3,chefe:'Rebite'},
  casulo:{hp:9,size:1.7,parado:true,k:1}
}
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
  let M=null,dt=1/60,feitos=0;if(D.de)abre(D.de).then(m=>{M=m[tipo]}).catch(e=>console.warn('Bando',e));else M={geo:casulo()}
  function novo(){
    feitos++;const m=tinta.comum({nome:tipo,foto:M.foto??null,lado:T.DoubleSide,def:M.foto?{LISA:1}:{}}),g=new T.Group();m.uniforms.tom.value.set(...tom());let v=null,malha
    if(M.ossos){v=vivo(M,m);malha=v.malha;v.raiz.scale.setScalar(D.k);g.add(v.raiz)}else{malha=new T.Mesh(M.geo,m);malha.frustumCulled=false;malha.scale.setScalar(D.k);g.add(malha)}
    malha.customDepthMaterial=DE_LONGE;marca(malha);malha.userData.dynamic=true;grupo.add(g);return {g,v,m,malha,t:random()*5,chave:'',hp:0,claro:0,n:0}
  }
  function pega(f){
    let o=usados.get(f);if(o)return o;if(!livres.length&&feitos>=most)return null
    o=livres.pop()??novo();o.chave='';o.hp=f.hp;o.claro=0;o.f=f;usados.set(f,o);o.g.visible=true;if(f.tom)o.m.uniforms.tom.value.set(...f.tom);else o.m.uniforms.tom.value.set(...tom());return o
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
  return {D,tipo,
    begin(d,camera){dt=d;olho.copy(camera.position);vivos.clear();ctx.ultimaCamera=camera},
    set({f,size}){
      if(!M)return;const o=pega(f);if(!o)return;vivos.add(f);o.t+=dt;o.n++
      if(f.hp<o.hp-.01){o.claro=1;f.golpeN=(f.golpeN??0)+1}o.hp=f.hp;o.claro=max(0,o.claro-dt*9);const gelo=f.gelado&&f.mode==='bound';if(!gelo)f.gelado=false;o.m.uniforms.toque.value.set(...gelo?[.62,.88,1.05]:[1,1,1]);o.m.uniforms.claro.value=max(o.claro*.72,gelo?.62:0)
      const k=size/D.size,h=.95*f.size,longe=olho.distanceToSquared(f.p)
      // Turned about its middle; and it breathes, floats or trembles.
      const vivoQ=f.mode!=='tied'&&f.mode!=='bound';o.g.quaternion.copy(f.turn);pt.set(0,-h,0).applyQuaternion(f.turn);o.g.position.copy(f.p).add(pt);o.g.position.y+=h+(D.voa&&vivoQ&&f.mode!=='reel'?.10*sin(o.t*3.1+f.phase*9):0)
      const s=D.parado&&!D.de?1+.03*sin(o.t*2.6)+(f.pulsa??0)*.12*abs(sin(o.t*14)):1;o.g.scale.set(k*(2-s),k*s,k*(2-s))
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
export function regras({F,luta,motor,chao,som=()=>{},po=null}){
  const a=V(),b=V(),d=V(),{sparks,foes}=luta
  const olha=(f,q,dt,k=8)=>{const w=atan2(q.x-f.p.x,q.z-f.p.z);f.yaw+=atan2(sin(w-f.yaw),cos(w-f.yaw))*min(1,k*dt)}
  // Through the air towards a spot, round what is in the way.
  function vai(f,x,y,z,v,dt,vira=3.2){
    d.set(x-f.p.x,y-f.p.y,z-f.p.z);const l=d.length();d.multiplyScalar(min(v,l*2.4)/(l||1));f.v.lerp(d,1-exp(-vira*dt))
    for(const o of foes)if(o!==f&&luta.alive(o)&&!o.boss){a.subVectors(f.p,o.p);const g=a.length(),r=.7*(f.size+o.size);if(g<r&&g>.01)f.v.addScaledVector(a,(r-g)*7*dt/g)}
    anda(f,dt)
  }
  function anda(f,dt){a.copy(f.p);a.y+=.6*f.size;b.copy(a).addScaledVector(f.v,dt);const l=a.distanceTo(b);if(l>1e-5&&motor.geo.cast(a,b,.4,false)<l-1e-4){f.v.multiplyScalar(-.3);f.v.y+=2.5;f.flip*=-1}else f.p.addScaledVector(f.v,dt);const y=chao(f.p.x,f.p.z)+.25;if(f.p.y<y){f.p.y=y;f.v.y=max(1,f.v.y)}f.air=true}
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
  R.canhao=R.torre;R.parafuso=R.rebite=R.chefe
  return R
}
