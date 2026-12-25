// Christmas at the arena: Santas caught by the virus, black in the face and
// all teeth, five waves of them; then the great one, who comes up through
// the floor from the belly up, claps his open hands down on whoever is under
// them, and is left dizzy by blows on the hand. Beaten, he is cured, and
// says thank you.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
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
const RED=0xa8161c,FUR=0xf1ece0,BLACK=0x141018,BELT=0x1c181f,GOLD=0xe0a92e,SICK=0xb8ff3c,BEARD=0xcfcbc4,SKIN=0xf0b48e
// The hat: a band of fur, the cone bent over, the pompom.
const hat=(k,y,z)=>[tint(new T.TorusGeometry(.112*k,.032*k,8,20).rotateX(Math.PI/2).translate(0,y,z),FUR),
  tint(new T.CylinderGeometry(.07*k,.112*k,.13*k,14).translate(0,y+.07*k,z),RED),tint(new T.CylinderGeometry(.034*k,.072*k,.12*k,12).rotateZ(-.7).translate(.045*k,y+.17*k,z-.01*k),RED),
  tint(ball(.040*k,.040*k,.040*k,.105*k,y+.19*k,z-.02*k),FUR)]
const beard=(k,y,z,hex)=>[tint(ball(.098*k,.12*k,.062*k,0,y,z),hex),tint(ball(.066*k,.09*k,.05*k,0,y-.075*k,z-.005*k),hex),
  ...[-1,1].map(s=>tint(ball(.05*k,.024*k,.03*k,s*.036*k,y+.085*k,z+.045*k),hex))]
const angry=(k,y,z,glow)=>[-1,1].flatMap(s=>[tint(new T.SphereGeometry(1,12,8).scale(.036*k,.026*k,.014*k).rotateZ(s*.35).translate(s*.043*k,y,z),SICK,glow),tint(ball(.009*k,.015*k,.006*k,s*.038*k,y-.001*k,z+.012*k),0x101408)])
const teeth=(k,y,z)=>[tint(ball(.056*k,.026*k,.02*k,0,y,z),0x3a0610),...[-3,-2,-1,0,1,2,3].flatMap(i=>[tint(new T.ConeGeometry(.0085*k,.028*k,5).rotateX(Math.PI).translate(i*.0145*k,y+.012*k,z+.015*k),0xfffbee),...(i%2?[tint(new T.ConeGeometry(.0075*k,.022*k,5).translate(i*.0145*k,y-.016*k,z+.015*k),0xfffbee)]:[])])]

export const noel=()=>({
  head:all([tint(ball(.108,.128,.114,0,.165,.008,16),BLACK),...angry(1,.186,.108,.9),...teeth(1,.098,.113),tint(ball(.02,.018,.02,0,.142,.124),0x7a1420),
    ...[[-.09,.24,-.04,-.8,.6,-.3],[.09,.22,-.05,.9,.4,-.3],[.0,.12,-.10,0,.1,-1]].map(a=>tint(spike(.02,.10,...a),BLACK))]),
  hair:all([...beard(1,.028,.072,BEARD),...hat(1,.246,-.004)]),
  torso:all([tint(ball(.235,.215,.205,0,.19,.03,18),RED),tint(ball(.205,.14,.145,0,.405,0,16),RED),tint(new T.TorusGeometry(.105,.036,8,18).rotateX(Math.PI/2).translate(0,.485,0),FUR),
    tint(ball(.034,.219,.211,0,.19,.031,18),FUR),tint(ball(.032,.144,.150,0,.405,0,16),FUR),tint(new T.TorusGeometry(.215,.026,8,24).rotateX(Math.PI/2).scale(1.02,1,.92).translate(0,.075,.025),BELT),tint(block(.08,.065,.03,0,.075,.232),GOLD),
    ...[[-.18,.44,-.06,-1,.7,-.4],[.18,.44,-.06,1,.7,-.4],[-.1,.3,-.17,-.4,.3,-1],[.1,.2,-.18,.4,.2,-1],[.02,.42,-.13,.1,.7,-1]].map(a=>tint(spike(.032,.17,...a),BLACK))]),
  hips:tint(ball(.17,.12,.15,0,0,.01,14),RED),
  upper:tint(limb(.066,.056,.27),RED),fore:all([tint(limb(.056,.05,.25),RED),tint(new T.TorusGeometry(.055,.024,8,16).rotateX(Math.PI/2).translate(0,-.225,0),FUR)]),
  hand:all([tint(ball(.052,.06,.042,0,-.05,0),BLACK),...[-1,0,1].map(i=>tint(spike(.013,.085,i*.026,-.085,.01,i*.25,-1,.25),BLACK))]),
  thigh:tint(limb(.088,.07,.43),RED),shin:all([tint(limb(.07,.062,.42),BELT),tint(new T.TorusGeometry(.074,.022,8,16).rotateX(Math.PI/2).translate(0,-.10,0),FUR)]),shoe:tint(ball(.062,.052,.128,0,-.005,.045),BELT)
})

// The great one. Everything is in metres round his middle, at the floor.
const HP=95,ARM=[2.9,2.8]
export function noelzao(ctx,{motor,suit,play,tell,flash,pop,feel,heroes,call,won,rede=null,seen=()=>{}}){
  const material=ctx.material({side:T.DoubleSide,dynamic:true,name:'Papai Noel gigante'}),group=new T.Group();group.name='Papai Noel gigante';group.visible=false;ctx.scene.add(group)
  const mesh=(geo,parent=group)=>{const m=new T.Mesh(geo,material);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;parent.add(m);return m}
  const body=new T.Group(),head=new T.Group();group.add(body);body.add(head);head.position.set(0,4.85,.35)
  mesh(all([tint(ball(2.35,2.15,2.05,0,1.35,.15,26),RED),tint(ball(2.05,1.45,1.5,0,3.55,0,24),RED),tint(new T.TorusGeometry(1.05,.34,10,28).rotateX(Math.PI/2).translate(0,4.55,.1),FUR),
    tint(ball(.32,2.19,2.10,0,1.35,.15,26),FUR),tint(ball(.30,1.49,1.55,0,3.55,0,24),FUR),tint(new T.TorusGeometry(2.22,.24,10,36).rotateX(Math.PI/2).scale(1,1.3,.94).translate(0,.72,.13),BELT),tint(block(.95,.78,.3,0,.75,2.22),GOLD),tint(block(.55,.40,.34,0,.75,2.23),BELT)]),body)
  const sickBody=mesh(all([[-1.7,4.1,-.6,-1,.8,-.4],[1.7,4.1,-.6,1,.8,-.4],[-1,3.2,-1.4,-.5,.4,-1],[1,2.8,-1.5,.5,.3,-1],[0,4.2,-1.2,0,.8,-1],[-2.1,2.3,-.3,-1,.2,-.2],[2.1,2.3,-.3,1,.2,-.2]].map(a=>tint(spike(.27,1.5,...a),BLACK))),body)
  const K=9.4
  const sickHead=mesh(all([tint(ball(.108*K,.128*K,.114*K,0,.12*K,.008*K,24),BLACK),...angry(K,.142*K,.108*K,1.1),...teeth(K,.060*K,.113*K),tint(ball(.024*K,.021*K,.023*K,0,.098*K,.124*K),0x8a1420),
    ...beard(K,-.012*K,.070*K,0x9a968f),...[[-.09,.20,-.04,-.8,.6,-.3],[.09,.18,-.05,.9,.4,-.3],[-.10,.08,-.03,-1,0,-.2],[.10,.08,-.03,1,0,-.2]].map(a=>tint(spike(.02*K,.10*K,a[0]*K,a[1]*K,a[2]*K,a[3],a[4],a[5]),BLACK))]),head)
  const wellHead=mesh(all([tint(ball(.108*K,.128*K,.114*K,0,.12*K,.008*K,24),SKIN),...[-1,1].flatMap(s=>[tint(ball(.02*K,.025*K,.012*K,s*.04*K,.142*K,.108*K),0xffffff),tint(ball(.012*K,.017*K,.008*K,s*.038*K,.142*K,.117*K),0x2a5fa8),tint(ball(.03*K,.022*K,.02*K,s*.058*K,.098*K,.096*K),0xe88a78),tint(ball(.034*K,.012*K,.014*K,s*.042*K,.178*K,.104*K),0xffffff)]),
    tint(ball(.024*K,.021*K,.023*K,0,.108*K,.124*K),0xe58270),tint(ball(.034*K,.014*K,.02*K,0,.052*K,.122*K),0x9a2f33),...beard(K,-.012*K,.070*K,0xffffff)]),head)
  mesh(all([...hat(K,.204*K,-.004*K)]),head)
  wellHead.visible=false
  // The arms reach from the shoulders to wherever the hands are.
  const palm=(skin,claw)=>all([tint(ball(.95,.30,.90,0,.30,0,20),skin),...[-1.5,-.5,.5,1.5].flatMap((i,k)=>[tint(new T.CapsuleGeometry(.20,.75,5,10).rotateX(Math.PI/2).rotateY(i*.16).translate(i*.40,.26,1.15-.10*Math.abs(i)),skin),...(claw?[tint(spike(.15,.45,i*.44+i*.13,.24,1.62-.14*Math.abs(i),i*.2,-.1,1),0x2b2230)]:[])]),
    tint(new T.CapsuleGeometry(.22,.55,5,10).rotateX(Math.PI/2).rotateY(1.0).translate(.98,.26,.30),skin)])
  const arms=[1,-1].map(s=>{
    const upper=mesh(tint(new T.CylinderGeometry(.52,.70,1,14).translate(0,.5,0),RED)),fore=mesh(tint(new T.CylinderGeometry(.44,.54,1,14).translate(0,.5,0),RED)),elbow=mesh(tint(ball(.56,.56,.56),RED)),cuff=mesh(tint(new T.TorusGeometry(.50,.20,8,20).rotateX(Math.PI/2),FUR))
    const hand=new T.Group();group.add(hand);const sick=mesh(palm(BLACK,true),hand),well=mesh(palm(0xffffff,false),hand);well.visible=false;hand.scale.x=s
    return {s,upper,fore,elbow,cuff,hand,sick,well,at:V(s*3,1.4,2.2),to:V(s*3,1.4,2.2),tilt:0}
  })
  // What is left of the floor about him.
  const slabs=[];let r=7
  const rnd=()=>(r=(r*16807)%2147483647)/2147483647
  for(let i=0;i<20;i++){const a=i/20*6.283+.2*rnd(),q=2.7+.9*rnd();const g=tint(block(.9+.8*rnd(),.22+.2*rnd(),.7+.7*rnd()),[0x8d8378,0x7a7168,0x9c9184][i%3]);g.rotateX((rnd()-.5)*.7-.35);g.rotateY(a);g.translate(Math.sin(a)*q,.16+.25*rnd(),Math.cos(a)*q);slabs.push(g)}
  const hole=mesh(all([...slabs,tint(new T.CylinderGeometry(2.9,2.9,.06,30).translate(0,.05,0),0x120d14)]))
  // Where the hand will fall: a ring that closes as it comes.
  const mark=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Alvo',transparent:true,depthWrite:false,uniforms:{k:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float k;void main(){float r=length(q);if(r>1.)discard;float edge=smoothstep(.86,.90,r)*(1.-smoothstep(.97,1.,r)),c=1.05-.95*k,ring=smoothstep(c-.10,c-.04,r)*(1.-smoothstep(c,c+.03,r));gl_FragColor=vec4(mix(vec3(1.,.25,.12),vec3(1.,.85,.3),ring),.16+.75*max(edge,ring)+.22*k);}'}))
  mark.visible=false;mark.renderOrder=2;ctx.scene.add(mark)
  const stars=Array.from({length:6},()=>mesh(tint((()=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?.16:.36;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}return new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false})})(),0xffd23a,1)))
  for(const s of stars)s.visible=false

  let on=false,mode='',age=0,t=0,hp=HP,daze=0,turn=0,busy=null,calls=0,base=V(),yaw=0,rise=0,cured=false,ground=0,dizzy=0
  const a=V(),b=V(),c=V(),q=new T.Quaternion(),up=V(0,1,0)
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
    group.rotation.y=yaw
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
      nod=.10*Math.sin(t*2);L.to.set(2.6,1.9,2.9);R.to.set(-3.0,5.6+.3*Math.sin(t*2),1.9);R.tilt=1.2+.5*Math.sin(t*7);L.tilt=0
    }
    if(mode!=='thanks'&&mode!=='rise'&&mode!=='burst')for(const k of arms)k.tilt+=((busy===k||busy==='both')&&mode==='raise'?-.55-k.tilt:-k.tilt)*Math.min(1,9*dt)
    const s=1-(1-rise)**2;body.position.set(0,-6.8*(1-s),0)
    body.rotation.x+=(lean-body.rotation.x)*Math.min(1,(mode==='slap'?16:4)*dt);body.rotation.z=wob+.03*Math.sin(t*1.3);head.rotation.x+=(nod-head.rotation.x)*Math.min(1,5*dt);head.rotation.z=.05*Math.sin(t*1.9)+wob*1.6
    body.updateMatrixWorld(true)
    for(const k of arms){
      k.at.lerp(k.to,Math.min(1,(mode==='slap'?24:mode==='raise'?7:4.5)*dt))
      k.hand.position.copy(k.at);k.hand.rotation.set(k.tilt,Math.atan2(k.at.x-k.s*1.2,k.at.z+.5)*.6,0)
      const from=a.set(k.s*1.85,3.85,.2).applyEuler(body.rotation).add(body.position),to=b.copy(k.at).add(c.set(0,.45,-.75))
      // Two bones of a set length: the elbow goes out to the side.
      const l=Math.min(from.distanceTo(to),ARM[0]+ARM[1]-.02),x=(ARM[0]**2-ARM[1]**2+l*l)/(2*l),y=Math.sqrt(Math.max(0,ARM[0]**2-x*x)),dir=to.clone().sub(from).normalize(),out=V(k.s,.35,-.25);out.addScaledVector(dir,-out.dot(dir)).normalize()
      const mid=from.clone().addScaledVector(dir,x).addScaledVector(out,y)
      for(const [m,p0,p1] of [[k.upper,from,mid],[k.fore,mid,to]]){m.position.copy(p0);c.subVectors(p1,p0);const n=c.length();m.quaternion.setFromUnitVectors(up,c.divideScalar(n||1));m.scale.set(1,n,1)}
      k.elbow.position.copy(mid);k.cuff.position.copy(to);k.cuff.quaternion.copy(k.fore.quaternion)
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
