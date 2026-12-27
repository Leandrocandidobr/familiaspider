// Christmas at the arena: Santas caught by the virus, black in the face and
// all teeth, five waves of them; then the great one, who comes up through
// the floor from the belly up, claps his open hands down on whoever is under
// them, and is left dizzy by blows on the hand. Beaten, he is cured, and
// says thank you.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {borda} from './mira.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const tint=(g,hex,glow=0)=>{
  g=g.index?g.toNonIndexed():g
  const c=new T.Color(hex),n=g.attributes.position.count,color=new Float32Array(n*3),surface=new Float32Array(n*3)
  for(let i=0;i<n;i++){color.set([c.r,c.g,c.b],3*i);surface.set([0,glow,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('surface',new T.BufferAttribute(surface,3));return g
}
const all=list=>mergeGeometries(list)
const ball=(rx,ry,rz,x=0,y=0,z=0,n=14)=>new T.SphereGeometry(1,n,Math.round(n*.7)).scale(rx,ry,rz).translate(x,y,z)
const block=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
const limb=(r0,r1,l,n=10)=>mergeGeometries([new T.CylinderGeometry(r0,r1,l,n,1,true).translate(0,-l/2,0).toNonIndexed(),ball(r0,r0*.9,r0,0,0,0,n).toNonIndexed(),ball(r1,r1*.9,r1,0,-l,0,n).toNonIndexed()])
const spike=(r,l,x,y,z,dx,dy,dz)=>new T.ConeGeometry(r,l,6).translate(0,l/2,0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(dx,dy,dz).normalize())).translate(x,y,z)
const RED=0xa3141b,FUR=0xf1ece0,BLACK=0x141018,BELT=0x1c181f,GOLD=0xe0a92e,SICK=0xb8ff3c,BEARD=0xcfcbc4,SKIN=0xf0b48e
// Sculpted by scripts/people/noel.py, and read before the arena opens
// (places/bistro.js). A name with _ after it is the light one, for a crowd.
let G=null
export async function esculturas(){
  if(G)return
  const r=await fetch(new URL('../../../art/people/noel.bin',import.meta.url));if(!r.ok)throw Error('Noel '+r.status)
  const file=await r.arrayBuffer(),size=new DataView(file).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))),lin=Float32Array.from({length:256},(_,i)=>(i/255)**2.2)
  let at=4+size;const out={}
  for(const h of head){
    const v=new Int16Array(file,at,h.n*4);at+=h.n*8;const n=new Int8Array(file,at,h.n*4);at+=h.n*4;const c=new Uint8Array(file,at,h.n*4);at+=h.n*4;const t=new Uint16Array(file,at,h.m);at+=Math.ceil(h.m/2)*4
    const P=new Float32Array(3*h.n),N=new Float32Array(3*h.n),C=new Float32Array(3*h.n),S=new Float32Array(3*h.n),k=h.s/32767
    for(let i=0;i<h.n;i++){for(let j=0;j<3;j++){P[3*i+j]=v[4*i+j]*k;N[3*i+j]=n[4*i+j]/127;C[3*i+j]=lin[c[4*i+j]]}S[3*i+1]=c[4*i+3]/255;S[3*i+2]=1}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*h.n),2));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('surface',new T.BufferAttribute(S,3));g.setIndex(new T.BufferAttribute(t,1));out[h.name]=g
  }
  G=out
}
const peca=(name,k=1,x=0,y=0,z=0)=>G[name].clone().scale(k,k,k).translate(x,y,z).toNonIndexed()
// A knob of the virus, standing at a point and pointing away.
const botao=(name,k,x,y,z,dx,dy,dz)=>G[name].clone().scale(k,k,k).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),V(dx,dy,dz).normalize())).translate(x,y,z).toNonIndexed()
const M=1/9.4
export const noel=()=>({
  head:all([peca('ill_',1,0,.045,0),peca('olhoill_',1,0,.045,0),...[[-.10,.18,-.03,-1,.3,-.3],[.10,.17,-.04,1,.25,-.3],[0,.14,-.10,0,.1,-1]].map(a=>botao('knob_',.085,...a))]),
  hair:peca('hat_',1,0,.045,0),
  torso:all([peca('body_',M,0,.045,0),...[[-.17,.44,-.07,-1,.8,-.5],[.17,.44,-.07,1,.8,-.5],[-.1,.32,-.17,-.4,.3,-1],[.1,.22,-.2,.4,.2,-1],[.02,.43,-.14,.1,.7,-1]].map(a=>botao('knob_',.13,...a))]),
  hips:tint(ball(.19,.13,.165,0,0,.01,14),RED),
  upper:tint(limb(.070,.060,.27),RED),fore:tint(limb(.060,.054,.25),RED),
  hand:G.handill_.clone().scale(.062,.062,.062).translate(0,0,.01).rotateX(Math.PI/2).toNonIndexed(),
  thigh:tint(limb(.092,.074,.43),RED),shin:all([tint(limb(.074,.066,.42),BELT),tint(new T.TorusGeometry(.078,.026,8,16).rotateX(Math.PI/2).translate(0,-.10,0),FUR)]),
  shoe:all([tint(ball(.064,.056,.12,0,.0,.045),BELT),tint(block(.12,.022,.22,0,-.045,.045),0x0e0c10)])
})

// The great one. Everything is in metres round his middle, at the floor.
const HP=95,ARM=[2.9,2.8]
export function noelzao(ctx,{motor,suit,play,tell,flash,pop,feel,heroes,call,won,rede=null,seen=()=>{}}){
  const material=ctx.material({side:T.DoubleSide,dynamic:true,name:'Papai Noel gigante'}),group=new T.Group();group.name='Papai Noel gigante';group.visible=false;ctx.scene.add(group)
  const linha=borda(),mesh=(geo,parent=group)=>{const m=linha.de(new T.Mesh(geo,material));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m}
  const body=new T.Group(),head=new T.Group();group.add(body);body.add(head);head.position.set(0,4.85,.35)
  const K=9.4
  // Lighter than the paint: he stands with his back to the sun.
  const claro=g=>{const c=g.attributes.color.array,s=g.attributes.surface.array;for(let i=0;i<c.length;i++)c[i]=Math.min(1,c[i]*1.45+.006);for(let i=1;i<s.length;i+=3)s[i]=Math.max(s[i],.07);return g}
  const geo=(name,k=1)=>claro(G[name].clone().scale(k,k,k))
  mesh(geo('body'),body)
  const sickBody=mesh(all([[-1.75,4.35,-.45,-1,1,-.4,1.5],[1.75,4.35,-.45,1,1,-.4,1.5],[-2.2,3.6,-.4,-1,.25,-.3,1.2],[2.2,3.6,-.4,1,.25,-.3,1.2],[-1,3.4,-1.35,-.5,.5,-1,1.5],[1,3.1,-1.4,.5,.4,-1,1.6],[0,4.3,-1.0,0,.9,-1,1.5],[-2.35,1.9,-.6,-1,.2,-.4,1.6],[2.35,1.9,-.6,1,.2,-.4,1.6],[-1.55,2.6,1.55,-.7,.3,.8,1.0],[1.7,2.1,1.65,.7,.2,.8,1.1]].map(a=>botao('knob',a[6],a[0],a[1],a[2],a[3],a[4],a[5]))),body)
  const sickHead=mesh(all([geo('ill',K).toNonIndexed(),geo('olhoill',K).toNonIndexed(),...[[-.098,.165,-.02,-1,.35,-.2],[.098,.155,-.03,1,.3,-.2],[-.10,.10,-.045,-1,-.1,-.4],[.10,.09,-.05,1,0,-.4]].map(a=>botao('knob',.95,a[0]*K,a[1]*K,a[2]*K,a[3],a[4],a[5]))]),head)
  const wellHead=mesh(all([geo('well',K).toNonIndexed(),geo('olhowell',K).toNonIndexed()]),head)
  mesh(geo('hat',K),head)
  wellHead.visible=false
  // The arms reach from the shoulders to the wrists. Each hand is the left
  // one, and the other its mirror; it lies along `F` (see below).
  const arms=[1,-1].map(s=>{
    const upper=mesh(geo('upper')),fore=mesh(geo('fore')),elbow=mesh(tint(ball(.70,.70,.70,0,0,0,18),RED))
    const hand=new T.Group();group.add(hand);const sick=mesh(geo('handill'),hand),well=mesh(geo('handwell'),hand);well.visible=false
    return {s,upper,fore,elbow,hand,sick,well,at:V(s*3,1.4,2.2),to:V(s*3,1.4,2.2),tilt:0,roll:0}
  })
  // What is left of the floor about him.
  const slabs=[];let r=7
  const rnd=()=>(r=(r*16807)%2147483647)/2147483647
  for(let i=0;i<20;i++){const a=i/20*6.283+.2*rnd(),q=2.7+.9*rnd();const g=tint(block(.9+.8*rnd(),.22+.2*rnd(),.7+.7*rnd()),[0x8d8378,0x7a7168,0x9c9184][i%3]);g.rotateX((rnd()-.5)*.7-.35);g.rotateY(a);g.translate(Math.sin(a)*q,.16+.25*rnd(),Math.cos(a)*q);slabs.push(g)}
  const hole=linha.sem(mesh(all([...slabs,tint(new T.CylinderGeometry(2.9,2.9,.06,30).translate(0,.05,0),0x120d14)])))
  // Where the hand will fall: a ring that closes as it comes.
  const mark=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Alvo',transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float k;void main(){float r=length(q);if(r>1.)discard;float edge=smoothstep(.86,.90,r)*(1.-smoothstep(.97,1.,r)),c=1.05-.95*k,ring=smoothstep(c-.10,c-.04,r)*(1.-smoothstep(c,c+.03,r));gl_FragColor=vec4(mix(vec3(1.,.25,.12),vec3(1.,.85,.3),ring),.16+.75*max(edge,ring)+.22*k);}'}))
  mark.visible=false;mark.renderOrder=2;ctx.scene.add(mark)
  const stars=Array.from({length:6},()=>mesh(tint((()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?.16:.36;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}return new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false})})(),0xffd23a,1)))
  for(const s of stars)s.visible=false

  let on=false,mode='',age=0,t=0,hp=HP,daze=0,turn=0,busy=null,calls=0,base=V(),yaw=0,rise=0,cured=false,ground=0,dizzy=0
  const a=V(),b=V(),c=V(),pose=new T.Matrix4(),up=V(0,1,0)
  // The parts a hero can strike, as foes of the fight's own.
  const part=(kind,size)=>({giant:kind,boss:true,kind:'noel',p:V(0,-90,0),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size,big:true,mode:'gone',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,colours:null})
  const mao=part('mao',1.5),cabeca=part('cabeca',2.2)
  // Kept on another phone, he does here what is said of him (take).
  let segue=false,ganhou=false
  function start(x,y,z){
    ganhou=false
    on=true;base.set(x,y,z);ground=y;group.position.copy(base);group.visible=true;mode='rise';age=0;rise=0;hp=HP;daze=0;turn=0;calls=0;cured=false;dizzy=0;busy=null
    for(const m of [sickHead,sickBody])m.visible=true;wellHead.visible=false;for(const k of arms){k.sick.visible=true;k.well.visible=false;k.at.set(k.s*2.4,-3,1.6);k.to.copy(k.at)}
    play('quake');play('boom',.8);feel(true);tell('O chão está quebrando!',2.4)
    suit.ring(V(x,y+.1,z),9,.9,[2.4,1.3,.4]);suit.shatter(V(x,y,z),22,11,y)
  }
  const local=(p,out)=>out.copy(p).sub(base).applyAxisAngle(up,-yaw),world=(p,out)=>out.copy(p).applyAxisAngle(up,yaw).add(base)
  const nearest=()=>heroes().reduce((m,h)=>{const d=h.motor.position.distanceTo(base);return !m||d<m.d?{h,d}:m},null)?.h
  function slam(k){
    world(k.at,a);a.y=ground
    suit.ring(a.clone().setY(ground+.12),5.4,.5,[2.4,1.2,.4]);suit.ring(a.clone().setY(ground+.2),3.2,.35,[2.4,2,1]);suit.shatter(a.clone(),14,8,ground);play('quake',1.2);play('heavy');feel(true)
    for(const h of heroes()){const p=h.motor.position;b.subVectors(p,a);const far=Math.hypot(b.x,b.z);if(far<3.1&&p.y<ground+1.7)h.harm(9,b.setY(0).normalize().clone())}
  }
  const nota=(f,heavy)=>{a.copy(f.p).y+=1;flash(a,heavy?1.1:.7);pop(a,['POW!','TUM!','AI!','BLAM!','HO!'][Math.floor(Math.random()*5)]);play(heavy?'heavy':'hit',1);feel(heavy)}
  function toque(f,hurt,heavy){if(!on||cured||mode==='rise')return;nota(f,heavy);rede?.gigante?.(f.giant,hurt,heavy)}
  // Struck on the hand or the head. `hurt`: how hard.
  function struck(f,hurt,heavy,fora=false){
    if(!on||cured||mode==='rise')return
    const head_=f.giant==='cabeca',d=hurt*(head_?1.7:1);hp-=d;a.copy(f.p).y+=1;if(!fora)nota(f,heavy)
    if(!head_){daze+=hurt;if(daze>8.5){daze=0;mode='dizzy';age=0;dizzy=5.4;busy=null;mark.visible=false;pop(a,'TONTO!');tell('Ele ficou tonto! Bate na cabeça!',2.4);play('scrap');play('tonto')}}
    if(hp<=0)return beaten()
    if(calls<(hp<HP*.34?2:hp<HP*.67?1:0)){calls++;tell('Ho ho ho! Venham, ajudantes!',2);play('hohoho');call(calls===1?3:4)}
  }
  function beaten(){
    mode='burst';age=0;hp=0;mark.visible=false;mao.mode=cabeca.mode='gone';play('grito');tell('O vírus está saindo!',2.6)
  }
  function cure(){cured=true;sickHead.visible=sickBody.visible=false;wellHead.visible=true;for(const k of arms){k.sick.visible=false;k.well.visible=true}
    world(V(0,5.5,.5),a);for(let i=0;i<4;i++)suit.ring(a.clone().setY(a.y-1+i),6+2*i,.8+.1*i,[1.2,1.5,2.2],i>1);play('sinos')}
  let blast=0
  function step(dt){
    if(!on)return
    t+=dt;age+=dt
    const h=nearest(),p=h?.motor.position??motor.position
    b.subVectors(p,base);const facing=Math.atan2(b.x,b.z),e=Math.atan2(Math.sin(facing-yaw),Math.cos(facing-yaw))
    if(mode!=='slap'&&mode!=='hold'&&mode!=='dizzy')yaw+=e*Math.min(1,1.5*dt)
    group.rotation.y=yaw;linha.poe(mode==='thanks'||mode==='rise'||mode==='burst'||cured?0:mode==='dizzy'?2:1)
    const [L,R]=arms;mao.mode=cabeca.mode='gone'
    let lean=0,nod=0,wob=0
    if(mode==='rise'){
      rise=Math.min(1,age/2.6)
      for(const k of arms)k.to.set(k.s*(3.2+.5*Math.sin(age*3)),age<1.3?.5:5.4+.5*Math.sin(age*9+k.s),1.4)
      if(Math.floor(age*4)!==Math.floor((age-dt)*4)&&age<2.6){suit.shatter(base.clone(),7,8,ground);play('quake',.5);feel(false)}
      if(age>2.7&&age-dt<=2.7){play('hohoho');pop(world(V(0,7.6,1),a).clone(),'HO HO HO!');tell('PAPAI NOEL COVID! Desvie das mãos e bata nelas!',4)}
      if(!segue&&age>4.4){mode='idle';age=0}
    }else if(mode==='idle'){
      for(const k of arms)k.to.set(k.s*3.3,2.6+.35*Math.sin(t*1.7+k.s),2.5)
      if(!segue&&age>1.1+.5*Math.sin(turn*2.1)){mode='raise';age=0;turn++;const l=local(p,c);busy=turn%4===0?'both':l.x>0?L:R;play('hohoho');pop(world(V(0,7.4,1.4),a).clone(),'HO HO HO!')}
    }else if(mode==='raise'){
      // The hands follow whoever is hunted, and stop a moment before they fall.
      const l=local(p,c),reach=Math.hypot(l.x,l.z),far=Math.min(7.6,Math.max(3.7,reach));l.multiplyScalar(far/(reach||1))
      if(!segue&&age<.95){step.at=(step.at??V()).copy(l);if(busy==='both')step.at.set(0,0,Math.max(4.2,Math.min(6.8,l.z)))}
      const at=step.at??=V(0,0,4);for(const k of arms)if(busy===k||busy==='both')k.to.set(at.x+(busy==='both'?k.s*1.7:0),6.4,at.z-.5);else k.to.set(k.s*3.3,2.8,2.3)
      mark.visible=true;world(at,a);mark.position.set(a.x,ground+.09,a.z);mark.scale.setScalar(busy==='both'?4.3:3.1);mark.material.uniforms.k.value=Math.min(1,age/1.3);lean=-.16
      if(!segue&&age>1.3){mode='slap';age=0;mark.visible=false;play('swish',.5)}
    }else if(mode==='slap'){
      for(const k of arms)if(busy===k||busy==='both')k.to.set(step.at.x+(busy==='both'?k.s*1.7:0),.02,step.at.z);lean=.22
      if(age>.17&&!step.hit){step.hit=true;for(const k of arms)if(busy===k||busy==='both'){k.at.copy(k.to);slam(k)}}
      if(!segue&&age>.2){mode='hold';age=0;step.hit=false}
    }else if(mode==='hold'){
      // The hand rests where it fell: now is the time.
      const k=busy==='both'?(local(p,c).x>0?L:R):busy;lean=.18
      world(k.at,a);mao.p.set(a.x,ground,a.z);mao.mode='stand'
      if(!segue&&age>2.7){mode='idle';age=0;busy=null}
    }else if(mode==='dizzy'){
      dizzy-=dt;wob=Math.sin(t*3)*.12;lean=.62;nod=.35
      for(const k of arms)k.to.set(k.s*3.0,.1,3.4)
      if(age>.5){world(V(0,.1,5.0),a);cabeca.p.set(a.x,ground+.2,a.z);cabeca.mode='stand'}
      if(!segue&&dizzy<=0){mode='idle';age=0;daze=0;tell('Ele acordou!',1.4)}
    }else if(mode==='burst'){
      wob=Math.sin(age*31)*.05*Math.max(0,1-age/3.6);lean=-.1;for(const k of arms)k.to.set(k.s*3.4,5.6+.4*Math.sin(age*17+k.s),1.2)
      if((blast-=dt)<=0&&age<3.3){blast=.22;world(V((Math.random()-.5)*5,1+5.5*Math.random(),1.5+Math.random()),a);flash(a,1.6);suit.ring(a,3.4,.4,[2.6,1.3,.4],false,V(0,0,1));suit.shatter(a.clone(),6,8,ground);play('boom',.7);feel(true)}
      if(age>3.4&&!cured)cure()
      if(age>4.6){mode='thanks';age=0;if(!ganhou){ganhou=true;won()}}
    }else if(mode==='thanks'){
      nod=.10*Math.sin(t*2);L.to.set(2.6,1.9,2.9);R.to.set(-3.0,5.6+.3*Math.sin(t*2),1.9);R.tilt=-1.45;R.roll=.42*Math.sin(t*6);L.tilt=-.25
    }
    if(mode!=='thanks'&&mode!=='rise'&&mode!=='burst')for(const k of arms)k.tilt+=((busy===k||busy==='both')&&mode==='raise'?-.75-k.tilt:(mode==='slap'||mode==='hold'?0:mode==='dizzy'?.02:-.30)-k.tilt)*Math.min(1,9*dt)
    const s=1-(1-rise)**2;body.position.set(0,-6.8*(1-s),0)
    body.rotation.x+=(lean-body.rotation.x)*Math.min(1,(mode==='slap'?16:4)*dt);body.rotation.z=wob+.03*Math.sin(t*1.3);head.rotation.x+=(nod-head.rotation.x)*Math.min(1,5*dt);head.rotation.z=.05*Math.sin(t*1.9)+wob*1.6
    body.updateMatrixWorld(true)
    for(const k of arms){
      k.at.lerp(k.to,Math.min(1,(mode==='slap'?24:mode==='raise'?7:4.5)*dt))
      // The way the fingers lie, and the back of the hand; the palm's middle
      // is where the hand is said to be, and the wrist a palm behind it.
      const h=V(k.at.x-k.s*.9,0,k.at.z+.8).normalize(),e=-k.tilt,F=h.clone().multiplyScalar(Math.cos(e)).addScaledVector(up,Math.sin(e)),Y=up.clone().multiplyScalar(Math.cos(e)).addScaledVector(h,-Math.sin(e))
      if(k.roll)F.applyAxisAngle(Y,k.roll)
      const X=V().crossVectors(Y,F);k.hand.quaternion.setFromRotationMatrix(pose.makeBasis(X,Y,F));k.hand.scale.set(k.s,1,1)
      k.hand.position.copy(k.at).addScaledVector(F,-1.05);k.hand.position.y+=.40*Math.max(0,Math.cos(e))
      const from=a.set(k.s*1.75,3.80,.1).applyEuler(body.rotation).add(body.position),to=b.copy(k.hand.position).addScaledVector(F,-.12)
      // Two bones of a set length: the elbow goes out to the side.
      const l=Math.min(from.distanceTo(to),ARM[0]+ARM[1]-.02),x=(ARM[0]**2-ARM[1]**2+l*l)/(2*l),y=Math.sqrt(Math.max(0,ARM[0]**2-x*x)),dir=to.clone().sub(from).normalize(),out=V(k.s,.35,-.25);out.addScaledVector(dir,-out.dot(dir)).normalize()
      const mid=from.clone().addScaledVector(dir,x).addScaledVector(out,y)
      for(const [m,p0,p1] of [[k.upper,from,mid],[k.fore,mid,to]]){m.position.copy(p0);c.subVectors(p1,p0);const n=c.length();m.quaternion.setFromUnitVectors(up,c.divideScalar(n||1));m.scale.set(1,n,1)}
      k.elbow.position.copy(mid)
    }
    const spin=mode==='dizzy';stars.forEach((m,i)=>{m.visible=spin;if(spin){head.getWorldPosition(a);group.worldToLocal(a);const w=t*3+i*1.047;m.position.set(a.x+1.7*Math.cos(w),a.y+3.0+.2*Math.sin(w*2),a.z+1.7*Math.sin(w));m.rotation.y=w*2}})
    seen(Math.max(0,hp/HP))
  }
  function off(){on=false;group.visible=false;mark.visible=false;for(const s of stars)s.visible=false;mao.mode=cabeca.mode='gone'}
  // For the line between phones (junto/luta.js).
  const pack=()=>on?[base.toArray().map(v=>+v.toFixed(2)),mode,+age.toFixed(2),+yaw.toFixed(2),+hp.toFixed(1),turn,busy==='both'?2:busy===L_()?1:busy?-1:0,(step.at??V()).toArray().map(v=>+v.toFixed(2)),+dizzy.toFixed(2)]:0
  const L_=()=>arms[0]
  function take(m){
    if(!m){if(on)off();return}
    if(!on)start(...m[0])
    if(ganhou||mode==='thanks')return
    const was=mode;mode=m[1];if(was!==mode||Math.abs(age-m[2])>.5)age=m[2]
    step.at=(step.at??V()).fromArray(m[7]);busy=m[6]===2?'both':m[6]?arms[m[6]>0?0:1]:null
    if(was!==mode){
      mark.visible=false
      if(mode==='raise'){play('hohoho');pop(world(V(0,7.4,1.4),a).clone(),'HO HO HO!')}
      if(mode==='slap')play('swish',.5)
      // The clap itself may have come and gone between two sayings.
      if(mode==='hold'&&!step.hit)for(const k of arms)if(busy===k||busy==='both'){k.at.set(step.at.x+(busy==='both'?k.s*1.7:0),.02,step.at.z);slam(k)}
      if(mode==='dizzy'){play('scrap');play('tonto');tell('Ele ficou tonto! Bate na cabeça!',2.4)}
      if(mode==='burst'){play('grito');tell('O vírus está saindo!',2.6)}
      if(mode!=='slap')step.hit=false
    }
    yaw+=Math.atan2(Math.sin(m[3]-yaw),Math.cos(m[3]-yaw))*.4;hp=m[4];turn=m[5];dizzy=m[8]
    if((mode==='burst'&&age>3.4||mode==='thanks')&&!cured)cure()
    if(mode==='thanks'){ganhou=true;won()}
  }
  return {start,step,struck,toque,off,pack,take,set segue(x){segue=x;for(const f of [mao,cabeca])f.remote=x||null},get segue(){return segue},foes:[mao,cabeca],get on(){return on},get mode(){return mode},get hp(){return hp},hurt(n){hp=Math.max(1,hp-n)},get base(){return base}}
}
