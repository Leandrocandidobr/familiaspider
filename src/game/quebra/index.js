// Knocking the city about: a way straight through a building for whoever
// meets it fast enough, holes where blows and beams land, and a building that
// has had enough comes down in its own dust, to be put up again a while later.
// The walls are cut and lowered where they are drawn (render/wash.vert and
// .frag: furo, cai), so it is the same in every city.
import * as T from 'three'
import {Batch,rng} from '../../world/batch.js'
import {STREET} from '../../places/index.js'
import {LUGARES} from '../../places/casas.js'
import {sounds} from '../brawl/sounds.js'
const CIDADES={shibuya:[[-48.6,28.7,16]]}

const FUROS=12,QUEDAS=4,VOLTA=48
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const TAGS=new Set(['building','parapet','casa','bridgewall','trim','casing','skylight','piso','parede','platform','movel'])
// Left standing: what the missions need, and the places that are gone into.
const GUARDA={goiania:[[20,-20,10],[47,-27,14],[-60,124,16],[-40,162,20],[60,124,16],[0,150,18],[9,84,10],[0,212,40],[-44,162,24],[44,162,24],...LUGARES.map(l=>[l.x,l.z,Math.max(l.w,l.d)*.62])]}

export function quebra({ctx,motor,mapa,toca=()=>{},sente=()=>{},raios=()=>{}}){
  const u=ctx.u,scene=ctx.scene,caidos=ctx.caidos=new Set(),guarda=GUARDA[mapa]??CIDADES[mapa]??[]
  const furos=[],quedas=[],predios=new Map(),lista=[],near=[]
  const a=V(),b=V(),c=V(),q=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4(),s=V(),up=V(0,1,0),col=new T.Color()
  const guardado=(x,z)=>guarda.some(([X,Z,r])=>(x-X)**2+(z-Z)**2<r*r)

  // --- The rooms seen through a hole --------------------------------------
  const sala=(()=>{
    const g=new Batch(),p=(c,glow=.16)=>({color:c,kind:'paint',glow}),w=c=>({color:c,kind:'wood',glow:.25}),r=rng(8)
    g.box(0,-1.62,0,7,.24,4,{color:0x9a7a55,kind:'wood',glow:.15}).box(0,1.74,0,7,.24,4,p(0xe2d3b4,.25)).box(-3.45,.05,0,.14,3.2,4,p(0xd9b98a)).box(3.45,.05,0,.14,3.2,4,p(0x9fc0c4))
    g.box(0,1.60,0,1.3,.05,.32,{color:0xfff2d2,kind:'plain',glow:1})
    // A partition with a way burst through it.
    const n=18,at=k=>{const t=k/n*6.283,R=1.28+.34*((k*7)%3)/2;return [R*Math.cos(t),.1+R*.98*Math.sin(t)]},to=k=>{const t=k/n*6.283,x=Math.cos(t),y=Math.sin(t),q=Math.min(3.42/Math.max(.001,Math.abs(x)),1.6/Math.max(.001,Math.abs(y)));return [x*q,.05+y*q]}
    for(let k=0;k<n;k++){const A=at(k),B=at(k+1),C=to(k+1),D=to(k);for(const z of [1.90,2.0])g.quad([A[0],A[1],z],[B[0],B[1],z],[C[0],C[1],z],[D[0],D[1],z],p(z<1.95?0xd9cbb0:0xb98f6a));g.quad([A[0],A[1],1.90],[A[0],A[1],2.0],[B[0],B[1],2.0],[B[0],B[1],1.90],{color:0x8d5a40,kind:'brick',glow:.2})}
    for(const x of [-2.45,2.4]){g.box(x,-.80,-.6,1.5,.06,.8,w(0xa9764a)).box(x-.68,-1.15,-.6,.06,.7,.7,w(0x7a5234)).box(x+.68,-1.15,-.6,.06,.7,.7,w(0x7a5234)).box(x,-.52,-.8,.6,.38,.05,{color:0x1a1c22,kind:'iron',glow:.1}).box(x,-.52,-.77,.54,.32,.01,{color:0x67b7ea,kind:'plain',glow:.8}).box(x+.1,-1.1,.35,.5,.08,.5,{color:0x3a4a78,kind:'cloth',glow:.2}).box(x+.1,-.8,.58,.5,.6,.07,{color:0x3a4a78,kind:'cloth',glow:.2})}
    g.box(-3.2,-.55,1.2,.36,1.9,1.1,w(0x8a5d3a));for(let k=0;k<12;k++)g.box(-3.02,-1.1+.55*Math.floor(k/4),.85+.22*(k%4),.10,.34,.12,p([0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55][k%4]))
    return g.geometry(true)
  })()
  const salas=new T.InstancedMesh(sala,ctx.material({name:'Salas',side:T.DoubleSide,dynamic:true}),ctx.low?26:44)
  // --- Broken masonry -------------------------------------------------------
  const pedra=(()=>{
    const g=new T.BoxGeometry(1,1,1,2,2,2).toNonIndexed(),p=g.attributes.position,n=p.count
    for(let i=0;i<n;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.80+.34*Math.abs(Math.sin(X*12.1+Y*7.7+1)*Math.cos(Z*9.3+X*5.2));p.setXYZ(i,X*k,Y*k,Z*k)}
    g.computeVertexNormals();const cs=new Float32Array(3*n).fill(1),su=new Float32Array(3*n);for(let i=0;i<n;i++)su.set([2,.04,1],3*i)
    g.setAttribute('color',new T.BufferAttribute(cs,3));g.setAttribute('surface',new T.BufferAttribute(su,3));return g
  })()
  const CACOS=ctx.low?70:120,MONTE=ctx.low?96:160
  const pedras=new T.InstancedMesh(pedra,ctx.material({name:'Entulho',side:T.FrontSide,dynamic:true}),CACOS+MONTE);pedras.setColorAt(0,col.set(1,1,1))
  // --- Dust -----------------------------------------------------------------
  const PO=ctx.low?70:120,folha=new T.PlaneGeometry(2,2),vida=new T.InstancedBufferAttribute(new Float32Array(PO*4),4);folha.setAttribute('vida',vida)
  const poeira=new T.InstancedMesh(folha,new T.ShaderMaterial({name:'Poeira',transparent:true,depthWrite:false,uniforms:{night:u.night,time:u.time},
    vertexShader:'attribute vec4 vida;varying vec2 k;varying vec4 w;varying float fundo;void main(){k=uv*2.-1.;w=vida;vec3 c=instanceMatrix[3].xyz;float r=length(instanceMatrix[0].xyz);vec4 p=viewMatrix*vec4(c,1.);float s=sin(vida.z),t=cos(vida.z);p.xy+=mat2(t,s,-s,t)*position.xy*r;fundo=clamp((-p.z-1.2)/4.,0.,1.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float night,time;varying vec2 k;varying vec4 w;varying float fundo;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(k);if(r>1.)discard;float c=n(k*2.1+w.y*9.)*.6+n(k*4.7-w.y*5.)*.4;float a=smoothstep(1.,.25,r+.55*(c-.5))*w.x*fundo;if(a<.01)discard;float luz=.80+.30*(k.y*.6-k.x*.3)+.25*(c-.5);vec3 q=mix(vec3(.86,.78,.68),vec3(.62,.56,.52),w.w)*luz;gl_FragColor=vec4(q*mix(1.,.34,night),a);}'}),PO)
  poeira.renderOrder=6
  // What is left standing inside while one comes down: its broken middle.
  const miolo=new T.InstancedMesh((()=>{const g=new Batch(),r=rng(4);g.box(0,.5,0,1,1,1,{color:0x8a7a6b,kind:'brick',glow:.05});for(let i=0;i<9;i++)g.box(0,(i+.5)/9,0,1.004,.018,1.004,{color:0xc2b6a2,kind:'stone',glow:.05});for(let i=0;i<26;i++)g.box(r()-.5,1+.004*r(),r()-.5,.10+.16*r(),.03+.07*r(),.10+.16*r(),{color:[0xa8998a,0xc7baa5,0x7d6c5e][i%3],kind:'stone'},r()*3);return g.geometry(true)})(),ctx.material({name:'Miolo',side:T.DoubleSide,dynamic:true}),QUEDAS)
  for(const mesh of [miolo,salas,pedras,poeira]){mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;mesh.castShadow=false;mesh.userData.dynamic=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh)}

  const cacos=[],nuvens=[]
  function caco(p,v,size,cor){cacos.push({p:p.clone(),v:v.clone(),s:size*(.6+.8*Math.random()),x:.7+.7*Math.random(),y:.5+.6*Math.random(),q:new T.Quaternion().random(),w:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),r:3+8*Math.random(),age:0,cor,floor:motor.below(p.x,Math.min(p.y,motor.position.y+3),p.z,200)?.y??STREET});if(cacos.length>CACOS)cacos.shift()}
  function nuvem(p,size,time,v,forte=.8,escura=0){nuvens.push({p:p.clone(),v:v?.clone()??V(0,.6,0),size,time,age:0,seed:Math.random()*6.28,forte,escura});if(nuvens.length>PO)nuvens.shift()}
  const CORES=[0xb8a894,0xa28d78,0xc9bba6,0x8f7f70,0xb5714f]
  function estoura(at,dir,n,force){
    for(let i=0;i<n;i++){c.set(Math.random()-.5,Math.random()-.4,Math.random()-.5).multiplyScalar(2.6);b.copy(dir).multiplyScalar(force*(.35+.8*Math.random())).add(a.copy(c).multiplyScalar(force*.24)).setY(b.y+2+4*Math.random());caco(c.add(at),b,.16+.40*Math.random()**2,CORES[Math.floor(Math.random()*5)])}
    for(let i=0;i<(ctx.low?4:7);i++){c.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(2.4).add(at);nuvem(c,1.2+1.4*Math.random(),1.1+.8*Math.random(),b.copy(dir).multiplyScalar(force*.18).add(a.set(Math.random()-.5,.5,Math.random()-.5).multiplyScalar(1.6)),.75)}
  }

  // --- Holes ----------------------------------------------------------------
  function furo(at,r,dono=null){
    if(furos.length>=FUROS)furos.shift()
    const f={x:at.x,y:at.y,z:at.z,r,k:0,age:0,dono};furos.push(f);return f
  }
  // Inside any solid of the building's kind, at this point.
  function dentroDe(geo,p,margem=.02){
    for(const o of geo.query(p.x,p.z,p.x,p.z,near,p.y-.4,p.y+.4))if(o.player&&!o.dynamic&&TAGS.has(o.tag)&&geo.overlap(o,p.x,p.z,margem))return o
    return null
  }

  // --- A whole building ------------------------------------------------------
  function predio(s,geo){
    let base=s
    // In the big city each solid knows its building (island/index.js).
    if(mapa==='manhattan'||ctx.lotes){
      let l=s.lote
      if(!l)for(const o of geo.query(s.x,s.z,s.x,s.z,near,STREET-3,1e4))if(o.lote&&geo.overlap(o,s.x,s.z,.3)){l=o.lote;break}
      if(!l){for(const o of geo.query(s.minX,s.minZ,s.maxX,s.maxZ,near,STREET-3,1e4))if(o.lote&&geo.overlap(s,o.x,o.z,.5)){l=o.lote;break}}
      if(!l){let P=predios.get(s.id);if(!P){P={key:s.id,x:s.x,z:s.z,w:s.w,d:s.d,yaw:s.yaw,alto:s.maxY-STREET,ids:[s.id],dano:0,quando:0,firme:true,limite:99};predios.set(s.id,P)}return P}
      let P=predios.get(l.id);if(P)return P
      const co=Math.cos(l.yaw),si=Math.sin(l.yaw),ids=new Set(l.ids);let top=STREET+3
      const R=Math.hypot(l.w,l.d)/2+1,all=geo.query(l.x-R,l.z-R,l.x+R,l.z+R,[],STREET-3,1e4)
      const dentro=(o,m)=>{const X=o.x-l.x,Z=o.z-l.z;return Math.abs(X*co-Z*si)<l.w/2+m&&Math.abs(X*si+Z*co)<l.d/2+m}
      for(const o of all)if(ids.has(o.id))top=Math.max(top,o.maxY);else if(!o.lote&&!o.dynamic&&o.maxY>STREET+1.2&&dentro(o,.5))ids.add(o.id)
      // Which of its four sides stand free: there, what sticks out goes too.
      const livre=[[1,0],[-1,0],[0,1],[0,-1]].map(([i,j])=>{for(const k of [-.4,0,.4]){const X=i*(l.w/2+1.3)+(j?k*l.w:0),Z=j*(l.d/2+1.3)+(i?k*l.d:0),x=l.x+X*co+Z*si,z=l.z-X*si+Z*co;for(const o of geo.query(x,z,x,z,near,STREET+3,STREET+9))if(o.lote&&o.lote!==l&&geo.overlap(o,x,z,.2))return 0}return 1.5})
      const w=l.w+livre[0]+livre[1],d=l.d+livre[2]+livre[3],X=(livre[0]-livre[1])/2,Z=(livre[2]-livre[3])/2,alto=top-STREET
      P={key:l.id,x:l.x,z:l.z,w:l.w,d:l.d,yaw:l.yaw,alto,ids:[...ids],dano:0,quando:0,corte:[l.x+X*co+Z*si,l.z-X*si+Z*co,w/2,d/2],
        firme:alto>165||l.w>66||l.d>66||l.fill<.78||alto<4||guardado(l.x,l.z),limite:2.6+alto/26}
      predios.set(l.id,P);return P
    }
    // The part of it that stands on the ground.
    for(const o of geo.query(s.x-1,s.z-1,s.x+1,s.z+1,near,STREET-3,STREET+4))if(o.tag==='building'&&!o.dynamic&&!o.r&&geo.overlap(o,s.x,s.z,.05)&&o.w*o.d>base.w*base.d*.8)base=o
    const key=base.id
    let P=predios.get(key);if(P)return P
    const co=base.cos,si=base.sin,parts=[base]
    let x0=-base.w/2,x1=base.w/2,z0=-base.d/2,z1=base.d/2,top=base.maxY
    const local=o=>{const X=o.x-base.x,Z=o.z-base.z;return [X*co-Z*si,X*si+Z*co]},R=Math.max(base.w,base.d)/2+34
    const all=geo.query(base.x-R,base.z-R,base.x+R,base.z+R,[],STREET-3,1e4).filter(o=>!o.dynamic&&o!==base)
    // The rest of a building cut into slices, told one after another.
    let grew=true
    while(grew){grew=false
      for(const o of all){if(o.tag!=='building'||parts.includes(o)||o.minY>STREET+3||Math.abs(o.id-base.id)>28)continue
        const [X,Z]=local(o),w=o.w/2*Math.abs(Math.cos(o.yaw-base.yaw))+o.d/2*Math.abs(Math.sin(o.yaw-base.yaw)),d=o.w/2*Math.abs(Math.sin(o.yaw-base.yaw))+o.d/2*Math.abs(Math.cos(o.yaw-base.yaw))
        if(X-w>x1+.4||X+w<x0-.4||Z-d>z1+.4||Z+d<z0-.4)continue
        const A=[Math.min(x0,X-w),Math.max(x1,X+w),Math.min(z0,Z-d),Math.max(z1,Z+d)];if(A[1]-A[0]>66||A[3]-A[2]>66)continue
        ;[x0,x1,z0,z1]=A;parts.push(o);grew=true}
    }
    for(const o of all){const [X,Z]=local(o);if(X>x0-.7&&X<x1+.7&&Z>z0-.7&&Z<z1+.7&&o.maxY>STREET+.6){if(!parts.includes(o))parts.push(o);top=Math.max(top,o.maxY)}}
    const X=(x0+x1)/2,Z=(z0+z1)/2,x=base.x+X*co+Z*si,z=base.z-X*si+Z*co,w=x1-x0,d=z1-z0,alto=top-STREET
    P={key,x,z,w,d,yaw:base.yaw,alto,ids:parts.map(o=>o.id),dano:0,quando:0,firme:alto>165||w>70||d>70||alto<3||guardado(x,z),limite:2.6+alto/26}
    predios.set(key,P);if(predios.size>60)for(const [k,o] of predios)if(!o.dano&&!o.queda){predios.delete(k);break}
    return P
  }
  function fere(P,n,dir){
    if(!P||P.queda)return false
    P.dano+=n;P.quando=t
    if(P.firme||P.dano<P.limite)return false
    return derruba(P,dir)
  }
  function derruba(P,dir){
    if(P.queda||quedas.length>=QUEDAS)return false
    const o={P,age:0,drop:0,v:0,fase:'treme',tomba:dir?Math.atan2(dir.x,dir.z):Math.random()*6.28,lista:[]}
    P.queda=o;quedas.push(o);toca(sounds.desaba(Math.min(1.3,.7+P.alto/80)));sente(true)
    return true
  }
  const noPredio=(P,x,z,m=0)=>{const X=x-P.x,Z=z-P.z,co=Math.cos(P.yaw),si=Math.sin(P.yaw);return Math.abs(X*co-Z*si)<P.w/2+m&&Math.abs(X*si+Z*co)<P.d/2+m}
  const borda=(P,k,out,m=0)=>{const per=2*(P.w+P.d);let r=(k%1)*per,X,Z;if(r<P.w){X=r-P.w/2;Z=P.d/2+m}else if((r-=P.w)<P.d){X=P.w/2+m;Z=P.d/2-r}else if((r-=P.d)<P.w){X=P.w/2-r;Z=-P.d/2-m}else{r-=P.w;X=-P.w/2-m;Z=r-P.d/2}const co=Math.cos(P.yaw),si=Math.sin(P.yaw);return out.set(P.x+X*co+Z*si,STREET,P.z-X*si+Z*co)}

  // --- What is asked of it ----------------------------------------------------
  let t=0,ultima=-9
  const rotas=[]
  // From outside, at `at`, going `dir`: how far it is to the other side, with
  // the way opened; 0 if there is no going through.
  function atravessa(at,dir,speed,solid,geo){
    if(guardado(at.x,at.z)&&guarda.length)return 0
    let L=0,vazio=0
    for(let k=.3;k<92;k+=.6){a.copy(at).addScaledVector(dir,k);if(a.y<STREET+1)break;if(dentroDe(geo,a,.5)){L=k;vazio=0}else if((vazio+=.6)>2.4)break}
    if(L>88)return 0
    const P=predio(solid,geo)
    b.copy(at).addScaledVector(dir,.55);furo(b,2.7,P);estoura(b,c.copy(dir).multiplyScalar(-1).clone(),ctx.low?12:20,9)
    rotas.push({from:at.clone(),dir:dir.clone(),len:L,P,age:0,yaw:Math.atan2(dir.x,dir.z)});if(rotas.length>7)rotas.shift()
    toca(sounds.rompe(1));ctx.flourish?.('impact',b.clone(),1);sente(true)
    fere(P,1.5,dir)
    return L
  }
  function dentro(p,dir,go){if(Math.random()<go*.25){a.copy(p).addScaledVector(dir,3+3*Math.random()).y+=1;estoura(a,dir,ctx.low?2:4,8)}}
  function saiu(at,dir,speed){
    const P=rotas.at(-1)?.P;b.copy(at).addScaledVector(dir,-1.1);furo(b,3.0,P);estoura(b,dir,ctx.low?16:28,17)
    raios(at.clone(),dir.clone());toca(sounds.rompe(1.15));ctx.flourish?.('impact',b.clone(),1.1);sente(true)
  }
  // The wall in front, within reach.
  function parede(p,dir,reach=3){
    a.copy(p);a.y+=1.1;b.copy(a).addScaledVector(dir,reach)
    const far=motor.geo.cast(a,b,.08,false);if(far>=reach-.02)return null
    c.copy(a).addScaledVector(dir,far+.25);const s=dentroDe(motor.geo,c,.12);if(!s||s.tag==='movel')return null
    return {at:a.clone().addScaledVector(dir,far),s,far}
  }
  // A blow on a wall, or a beam: `r` how wide, `n` how much it takes.
  function golpe(at,dir,s,{r=1.7,n=1,cacos:k=14,som=.9}={}){
    if(guardado(at.x,at.z)&&guarda.length){estoura(at,c.copy(dir).multiplyScalar(-1).clone(),3,4);return}
    const P=predio(s,motor.geo)
    if(r)furo(b.copy(at).addScaledVector(dir,.35),r,P)
    if(r>1.2)rotas.push({from:at.clone(),dir:dir.clone().setY(0).normalize(),len:4.6,P,age:0,yaw:Math.atan2(dir.x,dir.z),raso:true}),rotas.length>7&&rotas.shift()
    estoura(at,c.copy(dir).multiplyScalar(-1).clone(),k,8);if(som)toca(sounds.rompe(som))
    fere(P,n,dir)
  }

  function step(dt,herois){
    t+=dt
    for(let i=furos.length-1;i>=0;i--){const f=furos[i];f.age+=dt;const fim=f.fim??40;f.k=Math.min(1,f.age/.07)*Math.max(0,Math.min(1,(fim-f.age)/1.2));if(f.age>fim)furos.splice(i,1)}
    for(let i=rotas.length-1;i>=0;i--){const r=rotas[i];r.age+=dt;if(r.age>(r.fim??40.5))rotas.splice(i,1)}
    for(const P of predios.values())if(P.dano&&!P.queda&&t-P.quando>40)P.dano=0
    for(let i=quedas.length-1;i>=0;i--){
      const o=quedas[i],P=o.P;o.age+=dt
      if(o.fase==='treme'){
        o.drop=.001
        if(Math.random()<dt*30)nuvem(borda(P,Math.random(),a,.6).setY(STREET+Math.random()*P.alto),1.6+Math.random()*2,1.4,b.set(0,-1,0),.55)
        if(o.age>.85){
          o.fase='cai';o.age=0;for(const id of P.ids)caidos.add(id)
          for(const h of herois())if(noPredio(P,h.p.x,h.p.z,.6)&&h.p.y<STREET+P.alto+3&&h.solta)h.solta(o)
        }
      }else if(o.fase==='cai'){
        o.v=Math.min(30,o.v+15*dt);o.drop+=o.v*dt
        const n=(ctx.low?34:70)*dt
        for(let k=0;k<n;k++)if(k<Math.floor(n)||Math.random()<n%1){borda(P,Math.random(),a,1);a.y+=Math.random()*2;c.set(a.x-P.x,0,a.z-P.z).normalize();nuvem(a,2.6+3.4*Math.random(),2.4+2*Math.random(),b.copy(c).multiplyScalar(5+7*Math.random()).setY(1.5+3*Math.random()),.85)
          if(P.corte&&Math.random()<.8){borda(P,Math.random(),a,.6);a.y=STREET+Math.max(1,P.alto-o.drop+1.5*Math.random());nuvem(a,2+2.6*Math.random(),1.3+Math.random(),b.copy(c).multiplyScalar(2+4*Math.random()).setY(-3),.85);if(Math.random()<.6)caco(a,b.copy(c).multiplyScalar(3+6*Math.random()).setY(1+3*Math.random()),.3+.7*Math.random()**2,CORES[Math.floor(Math.random()*5)])}
          if(Math.random()<.5){a.y+=4*Math.random();caco(a,b.copy(c).multiplyScalar(4+8*Math.random()).setY(4+6*Math.random()),.3+.6*Math.random()**2,CORES[Math.floor(Math.random()*5)])}}
        if(!o.lista.length&&o.drop>P.alto*.45){
          const n=Math.min(MONTE/QUEDAS*1.6,14+P.w*P.d*.10)|0,co=Math.cos(P.yaw),si=Math.sin(P.yaw)
          for(let k=0;k<n;k++){const X=(Math.random()-.5)*P.w*.96,Z=(Math.random()-.5)*P.d*.96,meio=1-Math.max(Math.abs(X)/P.w,Math.abs(Z)/P.d)*2,z=.8+2.2*Math.random()
            o.lista.push({x:P.x+X*co+Z*si,z:P.z-X*si+Z*co,y:STREET+.2+meio*1.7*Math.random(),s:[z*(.8+Math.random()),z*(.25+.4*Math.random()),z*(.7+.6*Math.random())],q:new T.Quaternion().setFromEuler(e.set((Math.random()-.5)*.8,Math.random()*6.28,(Math.random()-.5)*.8)),cor:CORES[Math.floor(Math.random()*5)]})}
        }
        if(o.drop>P.alto+4){o.drop=P.alto+1000;o.fase='chao';o.age=0;for(const f of furos)if(f.dono===P)f.fim=f.age;for(const r of rotas)if(r.P===P)r.fim=r.age;sente(true)}
      }else if(o.fase==='chao'){
        if(Math.random()<dt*4&&o.age<7)nuvem(borda(P,Math.random(),a,-1),3+2*Math.random(),3,b.set(0,.8,0),.4)
        if(o.age>VOLTA&&!herois().some(h=>noPredio(P,h.p.x,h.p.z,2.5))){o.fase='volta';o.age=0;o.drop=P.alto+4;toca(sounds.refaz());raios(V(P.x,STREET+.2,P.z),null,Math.max(P.w,P.d)*.8)}
      }else{
        const k=Math.min(1,o.age/2.6);o.drop=(P.alto+4)*(1-k*k*(3-2*k));o.lista.length=k<.5?o.lista.length:0
        // Someone in the way of it is stood on the pavement beside.
        if(k>=1){for(const h of herois())if(noPredio(P,h.p.x,h.p.z,.5)&&h.p.y<STREET+P.alto&&h.fora)h.fora(P);for(const id of P.ids)caidos.delete(id);P.queda=null;P.dano=0;quedas.splice(i,1)}
      }
    }
    u.furos.value=furos.length;furos.forEach((f,i)=>u.furo.value[i].set(f.x,f.y,f.z,f.r*f.k))
    u.quedas.value=quedas.length;quedas.forEach((o,i)=>{const P=o.P;if(P.corte){u.cai.value[2*i].fromArray(P.corte);u.cai.value[2*i+1].set(P.yaw,o.drop,-20,STREET+P.alto-o.drop);return}u.cai.value[2*i].set(P.x,P.z,P.w/2+(P.w>14?.75:.4),P.d/2+(P.d>14?.75:.4));u.cai.value[2*i+1].set(P.yaw,o.drop,Math.atan2(Math.sin(o.tomba),Math.cos(o.tomba))+(mapa==='goiania'?10:0),o.fase==='cai'?Math.min(.10,o.drop*.0035):0)})
    for(let i=cacos.length-1;i>=0;i--){const o=cacos[i];o.age+=dt;if(o.age>3.4){cacos.splice(i,1);continue}o.v.y-=22*dt;o.p.addScaledVector(o.v,dt);if(o.p.y<o.floor+o.s*.3){o.p.y=o.floor+o.s*.3;o.v.y*=-.28;o.v.x*=.62;o.v.z*=.62;o.r*=.5}else o.q.premultiply(q.setFromAxisAngle(o.w,o.r*dt))}
    for(let i=nuvens.length-1;i>=0;i--){const o=nuvens[i];o.age+=dt;if(o.age>o.time){nuvens.splice(i,1);continue}o.p.addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-1.7*dt));o.v.y+=.5*dt}
  }
  function draw(){
    let n=0
    for(const o of quedas){const P=o.P;if(!P.corte||o.fase==='treme'||o.drop>P.alto)continue;miolo.setMatrixAt(n++,m.compose(a.set(P.x,STREET,P.z),q.setFromAxisAngle(up,P.yaw),s.set(P.w-.7,Math.max(.4,P.alto-o.drop-.9),P.d-.7)))}
    miolo.count=n;miolo.visible=n>0;miolo.instanceMatrix.needsUpdate=true;n=0
    for(const o of cacos){if(n>=CACOS)break;const k=o.s*Math.min(1,(3.4-o.age)/.5);pedras.setMatrixAt(n,m.compose(o.p,o.q,s.set(k*o.x,k*o.y,k)));pedras.setColorAt(n++,col.set(o.cor).convertLinearToSRGB())}
    for(const o of quedas){const k=o.fase==='cai'?Math.min(1,o.v/22):o.fase==='volta'?Math.max(0,1-o.age*1.4):1;for(const r of o.lista){if(n>=CACOS+MONTE)break;pedras.setMatrixAt(n,m.compose(a.set(r.x,r.y,r.z),r.q,s.set(r.s[0]*k,r.s[1]*k,r.s[2]*k)));pedras.setColorAt(n++,col.set(r.cor).convertLinearToSRGB())}}
    pedras.count=n;pedras.visible=n>0;pedras.instanceMatrix.needsUpdate=true;pedras.instanceColor.needsUpdate=true
    n=0
    for(const r of rotas){if(r.P?.queda&&r.P.queda.fase!=='treme')continue;const N=r.raso?1:Math.floor((r.len-1.6)/4)
      for(let i=0;i<N||i<1&&r.len>2.4;i++){if(n>=salas.instanceMatrix.count)break;const L=N?4:Math.max(1.2,r.len-2.2);a.copy(r.from).addScaledVector(r.dir,1.25+L/2+i*((r.len-2.3)/Math.max(1,N))).y+=.1;salas.setMatrixAt(n++,m.compose(a,q.setFromAxisAngle(up,r.yaw),s.set(r.raso?.62:1,1,(N?(r.len-2.3)/N:L)/4)))}}
    salas.count=n;salas.visible=n>0;salas.instanceMatrix.needsUpdate=true
    n=0
    for(const o of nuvens){const k=o.age/o.time,g=o.size*(.55+1.5*(1-(1-k)**2));poeira.setMatrixAt(n,m.compose(o.p,q.identity(),s.setScalar(g)));vida.setXYZW(n++,o.forte*Math.min(1,k*9)*(1-k)**1.3,o.seed,o.seed+k*.7,o.escura)}
    poeira.count=n;poeira.visible=n>0;poeira.instanceMatrix.needsUpdate=true;vida.needsUpdate=true
  }
  function limpa(){for(const o of quedas)o.P.queda=null;furos.length=quedas.length=rotas.length=cacos.length=nuvens.length=0;caidos.clear();predios.clear();u.furos.value=u.quedas.value=0}
  return ctx.quebra={atravessa,dentro,saiu,parede,golpe,predio,derruba,step,draw,limpa,nuvem,estoura,noPredio,get quedas(){return quedas},get furos(){return furos},guardado}
}
