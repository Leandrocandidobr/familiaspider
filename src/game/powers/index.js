// Suits with powers. The same person in one of three:
//
//   corda   the rope: swings, ties robots up (the game as it was)
//   forte   the strongman of moss and rock: leaps over roofs, claps thunder,
//           shakes the ground, lifts robots and boulders and throws them
//   veloz   the runner: trails yellow lightning, runs up walls and over the
//           river, throws a dozen punches in one, and circles a whole gang
//
// This module holds what each suit changes in the motor, and draws what
// comes with it. The blows themselves are the fight's (brawl/).
import * as T from 'three'
import {rachaduras} from './racha.js'
import {ventania} from './vento.js'
import {conta as eleTem} from '../../mundo/conta.js'
import {motorDo} from '../../mundo/poder.js'

export const list=[
  {id:'corda',name:'Original'},
  {id:'forte',name:'Shape',motor:{pace:{walk:2.4,go:8,run:14.5},jump:27,climb:1.45,leap:{near:24,far:175,low:23.5,high:48}}},
  {id:'veloz',name:'Apressadinho',motor:{pace:{walk:4,go:23,run:42},drive:150,jump:21,climb:3.2,scale:33,water:true,sprint:true}},
  // Slime: it swings on strings of itself, climbs like nothing else, and bites.
  {id:'covid',name:'Covid'},
  // The one that flies: through the air, and through what is in the way.
  {id:'voador',name:'Capitão Sol',motor:{pace:{walk:2.6,go:9,run:17},jump:23,climb:1.3,fly:{go:23,fast:72,teto:430}}}
]
const key='pulso-roupa'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=V(0,1,0)

export function powers(ctx,motor,{actor,storage=()=>localStorage}={}){
  let on=list[0]
  try{on=list.find(p=>p.id===storage().getItem(key))??on}catch{/* The rope. */}
  // Only what the account has (mundo/conta.js).
  if(!eleTem.tem('poder',on.id))on=list.find(p=>eleTem.tem('poder',p.id))??on
  // The rope has two looks: their own clothes, and the family's suit.
  let dressed=0
  try{dressed=storage().getItem(key+'-traje')==='1'?1:0}catch{/* Their own clothes. */}
  const heard=new Set()

  // The rope asked for again changes its look.
  function wear(id,quiet=false,as){
    const next=list.find(p=>p.id===id)??list[0]
    if(!quiet&&!eleTem.tem('poder',next.id)){eleTem.falta('poder',next.id);return on}
    if(!api.vestir&&next.id==='corda'&&(as!=null||on===next&&!quiet)){dressed=as??1-dressed;try{storage().setItem(key+'-traje',dressed)}catch{/* This page only. */}}
    on=next
    motor.power=motorDo(next.motor,eleTem.nivel('poder',next.id))
    dress(actor?.())
    if(!quiet){
      try{storage().setItem(key,next.id)}catch{/* This page only. */}
      const p=motor.position
      ring(V(p.x,p.y+.9,p.z),2.2,.4,next.id==='forte'?[.55,1.1,.35]:next.id==='veloz'?[2,1.45,.35]:next.id==='covid'?[1.3,.25,.75]:next.id==='voador'?[2.2,1.3,.3]:[1,1.05,1.2],true)
    }
    for(const fn of heard)fn(next)
    return next
  }
  // Their clothes are the wardrobe's (roupas.js), under any power but the two
  // that are a body of their own.
  function dress(who){if(!who)return;if(api.vestir)api.vestir(who,on.id);else who.form?.(on.id==='corda'&&dressed?'traje':on.id)}
  // Round all of them, the rope counting as two.
  function turn(by=1){
    if(api.vestir){let k=list.indexOf(on);for(let i=0;i<list.length;i++){k=(k+by+list.length)%list.length;if(eleTem.tem('poder',list[k].id))break}return list[k]===on?on:wear(list[k].id)}
    const k=list.indexOf(on),at=k?k+1:dressed,n=list.length+1,to=(at+by+n)%n
    return to<2?wear('corda',false,to):wear(list[to-1].id)
  }

  // --- Lightning: strands through where the runner has just been -----------
  const strands=ctx.low?4:7,links=13
  const spark=new T.ShaderMaterial({name:'Lightning',transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 k;varying vec2 q;void main(){k=instanceColor;q=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 k;varying vec2 q;void main(){gl_FragColor=vec4(k,1.);}'})
  const bolts=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0),spark,strands*links+40)
  bolts.setColorAt(0,new T.Color(1,1,1))
  // --- Rings: a shock on the ground, or a wave in the air -------------------
  const rings=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Shock',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    vertexShader:'varying vec3 k;varying vec2 q;void main(){k=instanceColor;q=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 k;varying vec2 q;void main(){
      float r=length(q),a=atan(q.y,q.x),w=.05*sin(a*9.)+.035*sin(a*23.+2.);
      float line=smoothstep(.62,.86+w,r)*(1.-smoothstep(.90+w,.97+w,r));
      float inner=smoothstep(.30,.60,r)*(1.-smoothstep(.62,.70,r))*.35;
      gl_FragColor=vec4(k*(line+inner)*.62,1.);if(line+inner<.01)discard;}`}),14)
  rings.setColorAt(0,new T.Color(1,1,1))
  // --- Rock: the strongman's gauntlets and shoulders, boulders, rubble ------
  const stone=(()=>{
    const g=new T.IcosahedronGeometry(1,1).toNonIndexed(),p=g.attributes.position,n=p.count
    for(let i=0;i<n;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+.2*Math.abs(Math.sin(x*5.1+y*3.7)*Math.cos(z*4.3+x*2.2))
      p.setXYZ(i,x*k,y*k,z*k)
    }
    g.computeVertexNormals()
    const col=new Float32Array(3*n).fill(1),sur=new Float32Array(3*n)
    for(let i=0;i<n;i++)sur.set([4,0,1],3*i)
    g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('surface',new T.BufferAttribute(sur,3))
    return g
  })()
  const rocks=new T.InstancedMesh(stone,ctx.material({side:T.FrontSide,dynamic:true,name:'Rock'}),130)
  rocks.setColorAt(0,new T.Color(1,1,1))
  // --- What that strength does to a street or a wall (racha.js), with slabs
  // of it heaved up round the hole.
  const marcas=rachaduras(ctx)
  // Where a leap would land, and the way there.
  const conta=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({color:0xd8ff5a,transparent:true,opacity:.92,depthWrite:false,toneMapped:false}),40)
  const alvo=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Alvo do salto',transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:0}},
    vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t,k;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;
      float ring=smoothstep(.80,.84,r)*(1.-smoothstep(.95,.99,r))*step(.32,fract(a*1.2732+t*.9)),in_=smoothstep(.40,.44,r)*(1.-smoothstep(.52,.56,r)),dot_=1.-smoothstep(.10,.15,r);
      float x=max(max(ring,in_*.8),dot_),ink=smoothstep(.76,.80,r)*(1.-smoothstep(.97,1.,r));
      gl_FragColor=vec4(mix(vec3(.08,.06,.14),mix(vec3(.72,1.,.28),vec3(1.,.62,.15),k),x),max(x,ink*.55));}`}))
  alvo.frustumCulled=false;alvo.visible=false;alvo.renderOrder=5;conta.renderOrder=5;alvo.userData.dynamic=true;ctx.scene.add(alvo)
  const lajes=[],racha=marcas.add
  // Slabs of the street stood on edge round the hole.
  function laje(at,wide=1.3,count=8,life=8){
    for(let i=0;i<count;i++){
      const w=i/count*6.283+Math.random()*.5,r=wide*(.62+.45*Math.random()),x=Math.sin(w),z=Math.cos(w),s=wide*(.22+.16*Math.random())
      const q=new T.Quaternion().setFromAxisAngle(V(z,0,-x),-(.45+.5*Math.random())).multiply(new T.Quaternion().setFromAxisAngle(up,w+Math.random()*.6))
      lajes.push({p:V(at.x+x*r,at.y+s*.10,at.z+z*r),q,s:V(s*1.25,s*.36,s),age:0,life:life+Math.random()*2,kind:i})
    }
    while(lajes.length>44)lajes.shift()
  }
  bolts.renderOrder=rings.renderOrder=3
  for(const mesh of [bolts,rings,rocks,conta]){
    mesh.frustumCulled=false;mesh.count=0;mesh.castShadow=mesh===rocks;mesh.visible=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.userData.dynamic=true
    ctx.scene.add(mesh)
  }

  const waves=[],rubble=[],past=[]
  let t=0,charge=0,phase=0
  // `at`, how wide it grows, seconds, colour. `flat` false: facing `dir`.
  function ring(at,size,time,color,flat=true,dir=null){
    waves.push({at:at.clone(),size,time,age:0,color,flat,dir:dir?.clone()})
    if(waves.length>14)waves.shift()
  }
  function break_(at,n=9,force=7,floor=null){
    const under=floor??motor.below(at.x,at.y+.5,at.z,30)?.y??at.y
    for(let i=0;i<n;i++){
      const a=Math.random()*6.283,s=.05+.13*Math.random()
      rubble.push({p:at.clone().add(V(Math.cos(a)*.3,.1,Math.sin(a)*.3)),v:V(Math.cos(a)*force*(.3+.7*Math.random()),force*(.4+.8*Math.random()),Math.sin(a)*force*(.3+.7*Math.random())),
        s,q:new T.Quaternion().random(),w:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),age:0,floor:under})
    }
    if(rubble.length>56)rubble.splice(0,rubble.length-56)
  }
  // The strongman's own: gathering, in the air, come down, on a wall.
  const corpo={baque:9,junta:0,mao:0,forca:0,vibra:0}
  const dita=nome=>api.som?.(nome)
  function forte(dt){
    const s=motor.salto,a=motor.action
    corpo.baque+=dt;corpo.junta+=((s.on?1:0)-corpo.junta)*Math.min(1,14*dt)
    if(s.on&&!a.wall){
      if((corpo.vibra-=dt)<=0){
        corpo.vibra=.13-.07*s.k;const p=motor.position,w=Math.random()*6.283,r=.5+.8*Math.random()
        break_(V(p.x+Math.sin(w)*r,p.y+.05,p.z+Math.cos(w)*r),1,1.6+2.4*s.k,p.y)
        if(s.k>.25&&Math.random()<.3+.4*s.k)ring(V(p.x,p.y+.06,p.z),.9+1.2*s.k,.3,[.5+.9*s.k,1.1,.35])
      }
      if(s.k>=1&&!corpo.cheio){corpo.cheio=true;ring(V(motor.position.x,motor.position.y+.08,motor.position.z),2.8,.4,[2.2,1.5,.4]);dita('cheio')}
    }else corpo.cheio=false
    // Sprung: the street gives way under it.
    if(s.voando&&!corpo.ar){const p=motor.position,y=motor.below(p.x,p.y+.6,p.z,3)?.y;corpo.ar=true;if(y!=null){racha(V(p.x,y,p.z),1.5+1.4*s.k,up,7);break_(V(p.x,y,p.z),10,5+4*s.k,y);ring(V(p.x,y+.08,p.z),2.4+2.4*s.k,.45,[1.2,1.1,.6])}dita('salto')}
    if(!s.voando)corpo.ar=false
    if(a.caiu){
      const {force}=a.caiu,k=Math.min(1,force/40),p=motor.position;a.caiu=null;corpo.baque=0;corpo.forca=k
      const y=motor.below(p.x,p.y+.5,p.z,1.5)?.y??p.y;racha(V(p.x,y,p.z),2.4+3.2*k,up,11);laje(V(p.x,y,p.z),1.1+1.1*k,6+Math.round(5*k),9);break_(V(p.x,y,p.z),16,7+5*k,y)
    }
    if(a.cravou){
      const n=a.wall,k=Math.min(1,a.cravou.force/45);a.cravou=null
      if(n){b.copy(motor.position).addScaledVector(n,-.42);b.y+=1.5;racha(b,1.3+1.6*k,n,9);break_(b.addScaledVector(n,.3),12,5+4*k);dita('crava')}
    }
    // One hand after the other into the wall.
    if(a.wall&&a.mode==='wall'){
      const m=Math.floor((a.garra??0)*2)
      if(m!==corpo.mao){
        corpo.mao=m;const n=a.wall,e=m%2?1:-1,who=actor?.(),h=who?.tall??1
        b.copy(motor.position).addScaledVector(n,-.42);b.x+=-n.z*e*-.34*h;b.z+=n.x*e*-.34*h;b.y+=1.72*h
        const face=motor.geo.cast(c.copy(b).addScaledVector(n,1),b,.02,false)
        if(face<.995){racha(b,.62+.2*Math.random(),n,7);break_(c.copy(b).addScaledVector(n,.25),4,2.4);dita('crava')}
      }
    }
  }

  // The one that flies: the street cracks as they leave it, and the air rings
  // when they lie down on it for good.
  const sol={rapido:false}
  function solar(){
    const f=motor.voo,p=motor.position,q=motor.velocity.length();if(!f)return
    if(f.saltou){f.saltou=false;const y=motor.below(p.x,p.y+.5,p.z,3)?.y;if(y!=null){racha(V(p.x,y,p.z),1.7,up,8);break_(V(p.x,y,p.z),9,5.5,y);ring(V(p.x,y+.08,p.z),3.4,.5,[2,1.25,.45])}dita('salto')}
    // Down on the street at full speed: it feels it.
    if(f.caiu){const k=Math.min(1,f.caiu/90),y=motor.below(p.x,p.y+.5,p.z,3)?.y??p.y;f.caiu=0;racha(V(p.x,y,p.z),1.6+1.6*k,up,8);break_(V(p.x,y,p.z),12,6,y);ring(V(p.x,y+.08,p.z),4+4*k,.5,[2,1.25,.45]);dita('pouso')}
    if(!f.on)sol.rapido=false
    else if(q>34&&!sol.rapido){sol.rapido=true;ring(a.copy(p).setY(p.y+.9*(actor?.()?.tall??1)),2.6,.38,[2.1,1.5,.7],false,b.copy(motor.velocity).normalize());dita('voa')}
    else if(q<24)sol.rapido=false
  }

  // The lines at work: a pull of the sling, a bar caught.
  const fio={tiros:0,barra:false}
  function corda(){
    const ac=motor.action,sl=ac.sling,p=motor.position
    if(sl&&sl.tiros!==fio.tiros){fio.tiros=sl.tiros;if(sl.solto<.1){dita('estilinga');ring(a.copy(p).setY(p.y+.06),3.2,.34,[1.1,1.15,1.3]);break_(a.clone(),5,3.5,p.y)}}
    const b=!!ac.barra;if(b!==fio.barra){fio.barra=b;dita(b?'ferro':'sopro')}
  }
  const spinQ=new T.Quaternion(),vento=ventania(ctx,motor)
  function step(dt){
    t+=dt
    const speed=motor.velocity.length(),a=motor.action
    if(on.id==='veloz'){
      const going=api.dash?1:Math.min(1,Math.max(0,(speed-9)/13))
      charge+=(going-charge)*Math.min(1,9*dt)
      phase+=dt*Math.max(0,speed)/3.1
      past.unshift(motor.position.clone());if(past.length>26)past.pop()
      // Feet on the river throw it up behind.
      if(a.water!=null&&Math.abs(motor.position.y-a.water)<.2&&speed>10&&Math.random()<.5)
        ring(V(motor.position.x,a.water+.05,motor.position.z),1.5,.45,[.8,.9,1])
    }else{charge=0;past.length=0}
    if(on.id==='forte')forte(dt)
    if(on.id==='voador')solar()
    corda()
    vento.step(dt,on.id)
    marcas.step(dt)
    for(let i=lajes.length-1;i>=0;i--){lajes[i].age+=dt;if(lajes[i].age>lajes[i].life)lajes.splice(i,1)}
    for(const o of waves)o.age+=dt
    for(let i=waves.length-1;i>=0;i--)if(waves[i].age>waves[i].time)waves.splice(i,1)
    for(let i=rubble.length-1;i>=0;i--){
      const o=rubble[i];o.age+=dt
      if(o.age>1.6){rubble.splice(i,1);continue}
      o.v.y-=23.5*dt;o.p.addScaledVector(o.v,dt)
      if(o.p.y<o.floor+o.s*.6){o.p.y=o.floor+o.s*.6;o.v.y*=-.3;o.v.x*=.6;o.v.z*=.6}
      else o.q.premultiply(spinQ.setFromAxisAngle(o.w,8*dt))
    }
  }

  // --- Drawing ---------------------------------------------------------------
  const m=new T.Matrix4(),q=new T.Quaternion(),s=V(),a=V(),b=V(),c=V(),col=new T.Color(),side=V(),look=V()
  const grey=[0xb9b2a2,0xa79f90,0xc8c1b0]
  function draw(dt,camera,who){
    let n=0
    for(const o of api.boulders){
      if(n>=130)break
      rocks.setMatrixAt(n,m.compose(o.p,o.q,s.setScalar(o.size)))
      rocks.setColorAt(n++,col.set(grey[o.kind%3]))
    }
    for(const o of lajes){
      if(n>=130)break
      const k=Math.min(1,o.age/.12)*(1-Math.max(0,o.age-o.life+.8)/.8)
      rocks.setMatrixAt(n,m.compose(a.copy(o.p).setY(o.p.y-(1-k)*.5),o.q,s.copy(o.s).multiplyScalar(Math.max(.01,.4+.6*k))))
      rocks.setColorAt(n++,col.set(grey[o.kind%3]))
    }
    for(const o of rubble){
      if(n>=130)break
      const k=1-Math.max(0,o.age-1.2)/.4
      rocks.setMatrixAt(n,m.compose(o.p,o.q,s.setScalar(o.s*k)))
      rocks.setColorAt(n++,col.set(grey[n%3]))
    }
    rocks.count=n
    marcas.draw()
    // The arc, its beads running along it, and the ring at its end.
    const mira=motor.salto,mostra=on.id==='forte'&&mira?.on&&mira.n>1&&who&&!who.alheio
    conta.count=0;alvo.visible=!!mostra
    if(mostra){
      const L=mira.n-1,go=(t*6)%1
      for(let i=0;i<L&&conta.count<40;i++){a.lerpVectors(mira.pts[i],mira.pts[i+1],go);const far=a.distanceTo(camera.position);if(far<2.2)continue;conta.setMatrixAt(conta.count++,m.compose(a,q.identity(),s.setScalar(Math.min(.55,.05+far*.0052)*(1-.4*i/L))))}
      alvo.position.copy(mira.at).addScaledVector(mira.normal,.12);alvo.quaternion.setFromUnitVectors(up,mira.normal);const R=1.9+.016*mira.at.distanceTo(camera.position)*2.2;alvo.scale.setScalar(R*(1+.05*Math.sin(t*9)))
      alvo.material.uniforms.t.value=t;alvo.material.uniforms.k.value=mira.k;alvo.visible=mira.hit
    }
    // Waves.
    rings.count=waves.length
    waves.forEach((o,i)=>{
      const u=o.age/o.time,k=o.size*(1-(1-u)**2.2)
      if(o.dir)q.setFromUnitVectors(up,o.dir)
      else if(o.flat)q.identity()
      rings.setMatrixAt(i,m.compose(o.at,q,s.set(k,1,k)))
      const f=(1-u)**1.2
      rings.setColorAt(i,col.setRGB(o.color[0]*f,o.color[1]*f,o.color[2]*f))
    })
    // Lightning, new every frame.
    let j=0
    if(charge>.05&&past.length>3&&who){
      const tall=who.tall
      for(let k=0;k<strands;k++){
        const high=(.18+1.35*((k*.618+.1)%1))*tall,wide=((k*.37)%1-.5)*.55*tall
        let had=false
        const length=Math.min(past.length-1,Math.round(6+14*((k*.71)%1)+5*charge))
        for(let i=0;i<=links;i++){
          const w=i/links*length,h=Math.floor(w),f=w-h
          a.lerpVectors(past[Math.min(h,past.length-1)],past[Math.min(h+1,past.length-1)],f)
          look.subVectors(past[Math.max(0,h-1)],past[Math.min(past.length-1,h+2)]).setY(0)
          if(look.lengthSq()<1e-5)look.set(Math.sin(motor.yaw),0,Math.cos(motor.yaw))
          look.normalize();side.set(look.z,0,-look.x)
          const shake=(.05+.22*Math.min(1,i/5))*tall
          a.addScaledVector(side,wide+(Math.random()-.5)*shake*1.5);a.y+=high+(Math.random()-.5)*shake*1.7
          if(had){
            c.subVectors(a,b);const l=c.length()
            if(l>.001&&l<9){
              const fade=(1-i/links)**.8*charge*(.55+.45*Math.random()),r=(.003+.0055*fade)*(k%3?1:1.7)*Math.sqrt(tall)*Math.min(1,Math.max(.12,(a.distanceTo(camera.position)-.6)/4))
              bolts.setMatrixAt(j,m.compose(b,q.setFromUnitVectors(up,c.divideScalar(l)),s.set(r,l,r)))
              bolts.setColorAt(j++,col.setRGB(2.3*fade,1.62*fade,.42*fade))
            }
          }
          b.copy(a);had=true
        }
      }
    }
    // The beams: a white core in an amber one, from each eye.
    if(api.raio.on&&who){
      const r=api.raio,eye=who.eyes
      side.crossVectors(r.dir,up).normalize()
      for(const e of [-1,1]){
        a.copy(r.a).addScaledVector(side,e*.034*who.tall);b.copy(r.b).addScaledVector(side,e*.02)
        c.subVectors(b,a);const l=c.length();q.setFromUnitVectors(up,c.divideScalar(l||1));const w=.8+.35*Math.random()
        for(const [R,k] of [[.018,[3.2,2.7,1.8]],[.05,[1.5,.62,.10]],[.10,[.42,.14,.02]]]){bolts.setMatrixAt(j,m.compose(a,q,s.set(R*w,l,R*w)));bolts.setColorAt(j++,col.setRGB(...k))}
      }
    }
    bolts.count=j
    vento.draw(camera,who)
    for(const mesh of [bolts,rings,rocks,conta]){mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
  }
  // The body at speed, for player/strike.js: legs that keep up with it.
  const shown={kind:'dash',phase:0,w:1,aim:V(),u:.4,side:1}
  const noar={kind:'voo',phase:0,w:0,aim:V(0,0,1),u:.5,side:1},olhar={kind:'raio',w:1,aim:V(0,0,1),u:.5,side:1}
  const peso={kind:'agacha',w:0,u:0,t:0,phase:0,aim:V(0,0,1),side:1}
  function pose(){
    if(motor.trilho){noar.w+=(1-noar.w)*.16;noar.phase=0;noar.aim.lerp(a.copy(motor.trilho.ar??motor.velocity).normalize(),.2);return noar}
    if(on.id==='forte'){
      const ac=motor.action,s=motor.salto;peso.t=t;peso.aim.set(Math.sin(motor.yaw),0,Math.cos(motor.yaw))
      if(corpo.junta>.04&&(s.on||corpo.junta>.3&&!s.voando)&&!ac.wall){peso.kind='agacha';peso.w=corpo.junta;peso.u=s.k;return peso}
      if(s.voando&&(ac.mode==='jump'||ac.mode==='air')){peso.kind='saltao';peso.w=Math.min(1,s.voando*9);peso.u=Math.min(.97,s.voando/Math.max(.6,ac.boundTime??2));return peso}
      if(corpo.baque<.72&&(ac.mode==='land'||ac.mode==='ground')){peso.kind='baque';peso.u=corpo.baque/.72;return peso}
      if(ac.wall&&ac.mode==='wall'){peso.kind='escala';peso.w=1;peso.phase=(ac.garra??0)%1;peso.aim.set(-ac.wall.x,0,-ac.wall.z);return peso}
      return null
    }
    if(on.id==='voador'){
      if(motor.voo?.on){noar.w+=(Math.min(1,motor.velocity.length()/52)-noar.w)*.16;noar.phase=motor.voo.bank;if(motor.velocity.lengthSq()>4)noar.aim.lerp(a.copy(motor.voo.ar??motor.velocity).normalize(),.2);else noar.aim.lerp(a.set(Math.sin(motor.yaw),0,Math.cos(motor.yaw)),.1);return noar}
      noar.w*=.9
      if(api.raio.on){olhar.aim.copy(api.raio.dir);return olhar}
      return null
    }
    if(on.id!=='veloz')return null
    const foot=motor.action.mode==='ground'||motor.action.mode==='land'
    const w=api.dash?1:foot?Math.min(1,Math.max(0,(motor.velocity.length()-15)/8)):0
    if(w<.05)return null
    shown.w=w;shown.phase=api.dash?t*4.2:phase%1
    if(api.dash)shown.aim.copy(api.dash)
    else shown.aim.copy(motor.velocity).setY(0).normalize()
    return shown
  }
  function reset(){waves.length=rubble.length=past.length=lajes.length=0;marcas.reset();corpo.baque=9;charge=0;api.boulders.length=0;api.dash=null}

  const api={raio:{on:false,dir:V(0,0,1),a:V(),b:V()},step,draw,pose,reset,dress,wear,turn,ring,shatter:break_,racha,laje,som:null,boulders:[],dash:null,list,
    get id(){return on.id},get now(){return on},
    onchange(fn){heard.add(fn);fn(on)}}
  wear(on.id,true)
  return api
}
