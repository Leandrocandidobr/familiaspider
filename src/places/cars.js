// Traffic for a small place: cars two abreast up and down its avenues, the
// couriers on motorbikes between them, the long red buses of the Eixo
// Anhanguera, and lights where avenues cross. They answer to the fight as the city's
// fleet does (world/street/fleet.js, ctx.cars): lifted, thrown, blown up.
import {leve} from '../leve.js'
import * as T from 'three'
import {Batch} from '../world/batch.js'
import {deepen} from './goiania.js'
import {motor,motorPaint,motorBend,motorShapes} from '../world/street/motors.js'
import {haul,haulPaint,haulBend,haulColors} from '../world/street/haul.js'
import {vehicleMaterial} from '../world/street/fleet.js'

const STREET=-19.2,SIZES={car:[1.88,1.5,4.6],bus:[2.55,3.1,17],moto:[.85,1.75,2.1],truck:[2.2,3.04,6.55],rig:[2.5,3.7,15.5],onibus:[2.5,3.05,10.6]}
const cycle=13
// Lights: the avenues that run north and south, then those across them.
const green=(group,t)=>{const at=t%(2*cycle);return group?at>=cycle&&at<2*cycle-2.2:at<cycle-2.2}
// `rede`: the lanes of a real city (cidade/transito.js) in place of avenues,
// with those parked there, {x, z, yaw}.
export function cars(ctx,avenues,parks,r,{rede=null,parados=[],quantos=ctx.low?170:300,cores,mistura,povo}={}){
  // Fewer of them in "Baixa" (leve.js), and seen from less far.
  if(leve){quantos=Math.round(quantos*.45);parados=parados.filter((_,i)=>i%3===0)}
  const LONGE=leve?170:420
  // Where an avenue meets others, as metres along each direction of travel.
  function crossings(a,side){
    const [,x0,z0,x1,z1]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,out=[]
    for(const b of avenues){
      if(b===a||(Math.abs(b[4]-b[2])>Math.abs(b[3]-b[1]))===(Math.abs(uz)>Math.abs(ux)))continue
      const m=Math.hypot(b[3]-b[1],b[4]-b[2]),vx=(b[3]-b[1])/m,vz=(b[4]-b[2])/m,k=ux*vz-uz*vx
      const s=((b[1]-x0)*vz-(b[2]-z0)*vx)/k,q=((b[1]-x0)*uz-(b[2]-z0)*ux)/k
      if(s<6||s>l-6||q<2||q>m-2)continue
      out.push((side>0?s:l-s)-b[5]/Math.abs(k)-3.4)
    }
    return out
  }
  const boxes=[0xc4302b,0xe0a820,0x2f8f55,0x2b2d33,0xd9682a,0xe9e7e0]
  const list=[],paints=cores??[0xf2f2ee,0xd9dadd,0x2a2c31,0x8d9299,0xa8322a,0x2f5f94,0xe3dccb,0x4c7a5a]
  for(const a of avenues){
    const [name,x0,z0,x1,z1,w,mid]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l
    for(const side of [-1,1]){
      const wide=w-mid,eixo=name==='Anhanguera',stops=crossings(a,side)
      const row=(type,lane,every,v,colours)=>{
        const n=Math.max(1,Math.round(l/every)),line=[]
        for(let i=0;i<n;i++)line.push({type,a:[x0,z0],u:[ux,uz],l,side,lane:lane+(type==='moto'?(r()-.5)*.5:0),s:(i+r()*.55)/n*l,v:v+3.2*r(),stops,group:Math.abs(uz)>Math.abs(ux)?0:1,paint:colours[Math.floor(r()*colours.length)],beep:3+9*r()})
        for(let i=0;i<n;i++){line[i].line=line;line[i].n=i}
        list.push(...line)
      }
      for(const k of eixo?[.44,.70]:[.25,.66])row('car',mid+wide*k,ctx.low?46:32,8,paints)
      // Lorries, plenty of them: the small ones everywhere, the long ones on the wide avenues.
      row('truck',mid+wide*(eixo?.70:.66),ctx.low?150:105,7,haulColors)
      if(w>=13)row('rig',mid+wide*(eixo?.70:.66),l/(ctx.low?1.2:2.2),6.5,[0xb3261e,0x1f4f9a,0xe9e7e0,0x1f7a4a,0xe8a01f])
      row('moto',mid+wide*(eixo?.57:.455),ctx.low?64:42,11.5,boxes)
      if(eixo)row('bus',2.6,l/3,9,[0xb7302a])
      // Parked at the kerb.
      if(!mid)for(let t=20;t<l-20;t+=9+22*r())if(r()<.42){
        const x=x0+ux*t-uz*side*(w-1.2),z=z0+uz*t+ux*side*(w-1.2)
        if(avenues.some(b=>b!==a&&Math.abs((x-b[1])*(b[4]-b[2])-(z-b[2])*(b[3]-b[1]))/Math.hypot(b[3]-b[1],b[4]-b[2])<b[5]+4)||parks.some(([px,pz,R])=>Math.hypot(x-px,z-pz)<R+3))continue
        list.push({type:r()<.13?'truck':'car',still:true,x,z,yaw:Math.atan2(ux*side,uz*side),paint:paints[Math.floor(r()*paints.length)]})
      }
    }
  }
  if(rede){
    const um=l=>l[Math.floor(r()*l.length)]
    list.push(...rede.frota(quantos,(grande,q,alta,corredor)=>{
      if(corredor)return {type:'bus',L:SIZES.bus[2],pesado:true,paint:um([0xb7302a,0xb7302a,0xd9a21f]),beep:3+9*q()}
      const k=q(),type=mistura?mistura(grande,k,alta):grande?k<.66?'car':k<.77?'taxi':k<.88?'truck':k<.945||alta?'moto':'onibus':k<.80?'car':k<.90?'truck':'moto',T=type==='taxi'?'car':type
      return {type:T,L:SIZES[T][2],pesado:T==='onibus',paint:type==='taxi'?um([0x15171c,0x2f8f55,0xf2b81f,0x15171c]):T==='truck'?um(haulColors):T==='moto'?um(boxes):T==='onibus'?um([0xf1ede0,0x3f8fc4,0xd8e4d0]):um(paints),beep:3+9*q()}
    }))
    for(const [x,z,yaw,k] of parados)list.push({type:k%8===0?'truck':'car',still:true,x,z,yaw,paint:um(paints)})
  }
  list.sort((p,q)=>(p.still?1:0)-(q.still?1:0))
  const moving=list.filter(c=>!c.still).length
  // Where each is now. They turn round at the end of their avenue.
  list.forEach((c,i)=>{c.id=i})
  for(const c of list)if(c.still)ctx.solid(c.x,STREET+SIZES[c.type][1]/2,c.z,...SIZES[c.type],{yaw:c.yaw,tag:'parked',grip:false})
  function place(c){
    if(c.still||rede)return c
    const s=c.side>0?c.s:c.l-c.s
    c.x=c.a[0]+c.u[0]*s-c.u[1]*c.side*c.lane;c.z=c.a[1]+c.u[1]*s+c.u[0]*c.side*c.lane
    c.yaw=Math.atan2(c.u[0]*c.side,c.u[1]*c.side)
    return c
  }
  for(const c of list)place(c)
  const bus=()=>{
    const b=new Batch(),body={color:0xffffff,kind:'paint'},dark={color:0x141a20,kind:'glass'},tyre={color:0x1b1b1e,kind:'cloth'}
    for(const [z,l] of [[3.8,8.8],[-4.6,7.2]]){b.box(0,1.62,z,2.5,2.4,l,body).box(0,1.98,z,2.54,.95,l-.5,dark).box(0,2.86,z,2.4,.16,l-.2,{color:0xe8e4da,kind:'paint'})}
    b.box(0,1.6,-.8,2.2,2.2,1,{color:0x2a2b30,kind:'cloth'}).box(0,1.9,8.22,2.2,1.3,.05,dark).box(0,2.72,8.23,1.5,.24,.05,{color:0xffa928,kind:'light',glow:.8})
    for(const s of [-1,1]){b.box(s*.85,.8,8.22,.34,.2,.05,{color:0xfff4d8,kind:'light',glow:.7});for(const z of [6.2,1.4,-6])b.rod([s*.95,.5,z],[s*1.26,.5,z],.5,tyre,14)}
    return b.geometry(true)
  }
  // A town bus: tall windows, a green band, its number over the windscreen.
  const onibus=()=>{
    const b=new Batch(),own={color:0xffffff,kind:'paint'},dark={color:0x141a20,kind:'glass'},tyre={color:0x1b1b1e,kind:'cloth'},faixa={color:0x2f8f5a,kind:'paint'},vermelho={color:0xc8352a,kind:'paint'}
    b.box(0,1.62,0,2.46,2.5,10.5,own).box(0,1.98,-.2,2.50,1.0,9.6,dark).box(0,1.02,0,2.50,.34,10.4,faixa).box(0,.82,0,2.50,.07,10.4,vermelho).box(0,2.94,0,2.3,.16,10.1,own).box(0,2.98,-2,1.5,.22,2.2,{color:0xd9dadd,kind:'zinc'})
    b.box(0,1.9,5.27,2.3,1.35,.05,dark).box(0,2.74,5.28,1.7,.26,.05,{color:0xffa928,kind:'light',glow:.8}).box(0,2.0,-5.27,2.1,.9,.05,dark).box(0,.55,5.28,2.4,.3,.08,{color:0x2a2b30,kind:'iron'}).box(0,.55,-5.28,2.4,.3,.08,{color:0x2a2b30,kind:'iron'})
    for(const s of [-1,1]){b.box(s*.95,.86,5.29,.32,.2,.05,{color:0xfff4d8,kind:'light',glow:.7}).box(s*1.05,1.0,-5.29,.2,.3,.05,{color:0xd4281e,kind:'light',glow:.6});for(const z of [3.4,-2.9])b.rod([s*.9,.48,z],[s*1.24,.48,z],.48,tyre,14).rod([s*1.24,.48,z],[s*1.26,.48,z],.22,{color:0x9aa0a6,kind:'zinc'},10);b.box(s*1.38,2.1,5.0,.08,.5,.2,{color:0x1c1d21,kind:'iron'})}
    for(const z of [4.1,-.6])b.box(-1.24,1.55,z,.03,2.0,1.0,{color:0x2b3138,kind:'glass'})
    return b.geometry(true)
  }
  const mats=ctx.material({name:'Cars',side:T.DoubleSide,dynamic:true}),meshes={}
  // A courier: the bike, the rider bent to it, a box on their back.
  const moto=()=>{
    const b=new Batch(),own={color:0xffffff,kind:'paint'},dark={color:0x17181c,kind:'iron'},tyre={color:0x1b1b1e,kind:'cloth'},metal={color:0x9aa0a6,kind:'zinc'},jeans={color:0x2c3850,kind:'cloth'},coat={color:0x26282e,kind:'cloth'},skin={color:0x9a6440,kind:'plain'}
    for(const z of [.68,-.66])b.rod([-.055,.31,z],[.055,.31,z],.31,tyre,14).rod([-.06,.31,z],[.06,.31,z],.17,metal,10)
    b.rod([0,.34,.68],[0,.98,.42],.035,metal,6).rod([-.34,1.02,.36],[.34,1.02,.36],.02,dark,6)
    b.box(0,.72,.12,.26,.24,.46,own).box(0,.78,-.42,.24,.09,.72,dark).box(0,.44,.02,.24,.28,.40,dark).rod([.14,.34,-.1],[.15,.40,-.85],.04,metal,6)
    b.box(0,.92,.56,.16,.15,.08,{color:0xfff4d8,kind:'light',glow:.8}).box(0,.80,-.80,.14,.07,.04,{color:0xd4281e,kind:'light',glow:.6})
    for(const s of [-1,1])b.rod([s*.10,.86,-.22],[s*.21,.74,.20],.075,jeans,8,.06).rod([s*.21,.74,.20],[s*.17,.34,.04],.058,jeans,8,.045).box(s*.17,.29,.10,.09,.09,.24,dark).rod([s*.19,1.33,-.10],[s*.27,1.10,.10],.052,coat,8,.045).rod([s*.27,1.10,.10],[s*.29,1.04,.34],.042,coat,8,.035).box(s*.29,1.04,.37,.07,.06,.07,skin)
    b.rod([0,.84,-.26],[0,1.40,-.10],.155,coat,10,.15).rod([0,1.40,-.10],[0,1.50,-.06],.06,skin,8)
    b.rod([0,1.47,-.05],[0,1.74,-.03],.135,own,12,.10).box(0,1.60,.09,.19,.10,.05,{color:0x14161b,kind:'glass'})
    b.box(0,1.20,-.52,.46,.46,.42,own).box(0,1.44,-.52,.48,.03,.44,dark).box(0,1.22,-.735,.30,.05,.01,{color:0xf2efe6,kind:'paint'})
    return b.geometry(true)
  }
  // A long rig: the red or blue tractor and its cattle trailer, slatted, as
  // they come in from the farms.
  const rig=()=>{
    const b=new Batch(),own={color:0xffffff,kind:'paint'},dark={color:0x141a20,kind:'glass'},tyre={color:0x1b1b1e,kind:'cloth'},steel={color:0x9aa0a6,kind:'zinc'},wood={color:0xb88a56,kind:'wood'},black={color:0x1c1d21,kind:'iron'}
    b.box(0,1.95,6.55,2.44,2.5,2.1,own).box(0,.72,6.4,2.3,.5,2.4,black).box(0,2.42,7.62,2.2,.95,.05,dark).box(0,1.35,7.62,2.0,.7,.05,black).box(0,3.3,6.3,2.2,.35,1.5,own)
    for(const x of [-1.22,1.22])b.box(x,2.35,6.9,.05,.8,1.0,dark).box(x*1.12,2.4,7.5,.1,.6,.18,black)
    for(const x of [-.85,.85])b.box(x,.95,7.62,.4,.24,.06,{color:0xfff4d8,kind:'light',glow:.8}).box(x,1.0,-7.68,.34,.2,.05,{color:0xd4281e,kind:'light',glow:.6}).rod([x*1.25,1.2,5.2],[x*1.25,3.7,5.2],.07,steel,8)
    b.box(0,1.05,-1.3,1.0,.24,12.6,black).box(0,1.28,-1.45,2.46,.14,12.5,wood)
    for(let k=0;k<6;k++)for(const x of [-1.2,1.2])b.box(x,1.55+.36*k,-1.45,.06,.2,12.4,wood)
    for(let z=-7.6;z<=4.8;z+=1.55)for(const x of [-1.24,1.24])b.box(x,2.45,z,.08,2.4,.12,own)
    for(let k=0;k<6;k++)b.box(0,1.55+.36*k,-7.66,2.4,.2,.06,wood).box(0,1.55+.36*k,4.78,2.4,.2,.06,wood)
    // The load looks out.
    for(let z=-6.6;z<4.2;z+=1.7)b.box(z%3>0?.3:-.3,2.0,z,.75,.95,1.35,{color:0xefe9dc,kind:'cloth'}).box(z%3>0?.3:-.3,2.72,z+.75,.34,.36,.5,{color:0xe3dac8,kind:'cloth'})
    b.box(0,.62,-7.55,2.3,.16,.08,{color:0xe9e7e0,kind:'paint'});for(let x=-1;x<=1;x+=.5)b.box(x,.62,-7.6,.22,.16,.02,{color:0xc4302b,kind:'paint'})
    for(const x of [-1,1])for(const z of [6.6,4.4,3.3,-4.2,-5.3,-6.4])b.rod([x*.82,.5,z],[x*1.2,.5,z],.5,tyre,14).rod([x*1.2,.5,z],[x*1.23,.5,z],.24,steel,10)
    return b.geometry(true)
  }
  // The other city's own cars and vans, near to far in four drawings each.
  const finer={},enamel=vehicleMaterial(ctx,motorPaint(true,povo),motorBend),livery=vehicleMaterial(ctx,haulPaint(povo),haulBend)
  const looks=['sedan','wagon','sedan','wagon','wagon','sedan','van']
  list.forEach((c,i)=>{c.look=c.type==='truck'?'truck':c.type==='car'?looks[i%looks.length]:null})
  for(const look of ['sedan','wagon','van','truck']){
    const n=list.filter(c=>c.look===look).length;if(!n)continue
    finer[look]=[0,1,2,3].map(lod=>{
      const b=new Batch();if(look==='truck')haul(b,lod);else motor(b,look,0xffffff,lod,false,{sedan:1,wagon:2,van:2}[look])
      const room=Math.min(n,[24,70,160,400][lod]),mesh=new T.InstancedMesh(b.geometry(),look==='truck'?livery:enamel,room),g=mesh.geometry
      if(look!=='truck')motorShapes(g,look,lod)
      for(const [name,size] of [['coat',4],['travel',1],['movement',3]])g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(size*room),size).setUsage(T.DynamicDrawUsage))
      mesh.name=look+' · '+lod;mesh.frustumCulled=false;mesh.count=0;mesh.castShadow=false;mesh.userData.dynamic=true;ctx.scene.add(mesh)
      return mesh
    })
  }
  const all=Object.values(finer).flat()
  const COUNT=type=>list.filter(c=>c.type===type).length
  for(const [type,make] of [['bus',bus],['moto',moto],['rig',rig],['onibus',onibus]]){
    const n=COUNT(type);if(!n)continue
    const geo=make()
    const mesh=new T.InstancedMesh(deepen(geo,1.6,1),mats,n);mesh.setColorAt(0,new T.Color(1,1,1));mesh.name='Cars · '+type;mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.dynamic=true;ctx.scene.add(mesh);meshes[type]=mesh
  }
  const junk=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),p=new T.Vector3(),ink=new T.Color(),half=new T.Matrix4().makeRotationY(Math.PI)
  ctx.cars={junk,count:()=>list.length,moving:()=>moving,size:id=>({w:SIZES[list[id].type][0],h:SIZES[list[id].type][1],d:SIZES[list[id].type][2]}),paint:id=>list[id].paint,
    at:(id,out)=>out.set(list[id].x,list[id].y??STREET,list[id].z),heading:id=>list[id].yaw+Math.PI,
    nearest(x,z,reach){let best=-1,least=reach*reach;list.forEach((c,i)=>{if(junk.has(i)||c.type!=='car')return;const d=(c.x-x)**2+(c.z-z)**2;if(d<least){least=d;best=i}});return best}}
  ctx.cars.kind=id=>list[id].type
  // Bodies near the hero, as movers the motor stands on and runs into.
  const near=[]
  ctx.movers=(t,o)=>{
    near.length=0
    for(let i=0;i<moving;i++){
      const c=list[i];if(junk.has(i)||o&&(c.x-o.x)**2+(c.z-o.z)**2>4900)continue
      const [w,h,d]=SIZES[c.type]
      near.push({id:'g'+i,x:c.x,y:(c.y??STREET)+h/2,z:c.z,w,h,d,yaw:c.yaw,tag:'car',vx:Math.sin(c.yaw)*c.now,vz:Math.cos(c.yaw)*c.now,grip:false})
    }
    return near
  }
  // The lights themselves, at the kerb before each crossing.
  const posts=[],braço=(x,z,X,Z,y)=>ctx.solid((x+X)/2,y,(z+Z)/2,.12,.12,Math.hypot(X-x,Z-z),{yaw:Math.atan2(X-x,Z-z),tag:'barra',grip:false,camera:false})
  {
    const b=new Batch(),iron={color:0x2f3a33,kind:'iron'},seen=new Set()
    for(const o of rede?.semaforos??[]){
      const {x,z,ux,uz,yaw,braco,mao=-1}=o,hx=x+mao*uz*braco,hz=z-mao*ux*braco
      b.rod([x,STREET,z],[x,STREET+5.7,z],.10,iron,8).rod([x,STREET+5.45,z],[hx,STREET+5.6,hz],.05,iron,6)
      braço(x,z,hx,hz,STREET+5.52)
      if(mao>0){
        // Upright, over the road and on the post.
        for(const [X,Z,y] of [[hx,hz,5.2],[x,z,3.1]])b.push(X,STREET+y,Z,yaw).box(0,0,0,.42,1.15,.30,{color:0x1a1c1f,kind:'iron'}).box(0,0,.02,.62,1.36,.05,{color:0x24262a,kind:'iron'}).pop()
        ctx.solid(x,STREET+2.8,z,.24,5.6,.24,{r:.12,tag:'prop',grip:false,roof:false,camera:false})
        posts.push({x:hx-ux*.17,z:hz-uz*.17,y:5.2,ux,uz,yaw,rede:o.g},{x:x-ux*.17,z:z-uz*.17,y:3.1,ux,uz,yaw,rede:o.g});continue
      }
      // Lying down, as they are there: red to the right.
      b.push(hx,STREET+5.25,hz,yaw).box(0,0,0,1.25,.42,.26,{color:0xe4e4de,kind:'paint'}).box(0,.26,-.12,1.35,.05,.5,{color:0xe4e4de,kind:'paint'}).pop()
      ctx.solid(x,STREET+2.8,z,.24,5.6,.24,{r:.12,tag:'prop',grip:false,roof:false,camera:false})
      posts.push({x:hx-ux*.15,z:hz-uz*.15,ux,uz,yaw,rede:o.g})
    }
    for(const c of list){
      if(c.still||rede)continue
      for(const at of c.stops){
        const key=[c.a,c.u,c.side,at.toFixed(1)].join();if(seen.has(key))continue;seen.add(key)
        const w=avenues.find(a=>a[1]===c.a[0]&&a[2]===c.a[1])[5],s=c.side>0?at+1:c.l-at-1,q=w+.7,x=c.a[0]+c.u[0]*s-c.u[1]*c.side*q,z=c.a[1]+c.u[1]*s+c.u[0]*c.side*q
        const ix=c.u[1]*c.side,iz=-c.u[0]*c.side,yaw=Math.atan2(c.u[0]*c.side,c.u[1]*c.side),hx=x+ix*3.4,hz=z+iz*3.4
        b.rod([x,STREET,z],[x,STREET+5.6,z],.09,iron,8).rod([x,STREET+5.5,z],[hx,STREET+5.5,hz],.06,iron,6)
        braço(x,z,hx,hz,STREET+5.5)
        b.push(hx,STREET+5.2,hz,yaw).box(0,0,0,.42,1.15,.30,{color:0x1a1c1f,kind:'iron'}).pop()
        ctx.solid(x,STREET+2.8,z,.24,5.6,.24,{r:.12,tag:'prop',grip:false,roof:false,camera:false})
        posts.push({x:hx-c.u[0]*c.side*.17,z:hz-c.u[1]*c.side*.17,yaw,group:c.group})
      }
    }
    if(posts.length){const g=deepen(b.geometry(true),1.6,1);g.computeBoundingSphere();const mesh=new T.Mesh(g,ctx.material({name:'Signals'}));mesh.name='Signals';ctx.scene.add(mesh)}
  }
  const lamps=posts.length?new T.InstancedMesh(new T.CircleGeometry(.15,14).rotateY(Math.PI),new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),posts.length):null
  if(lamps){lamps.setColorAt(0,new T.Color(1,1,1));lamps.name='Signal lamps';lamps.frustumCulled=false;lamps.userData.dynamic=true;ctx.scene.add(lamps)}
  let shown=''
  function signals(t){
    if(rede){
      const now=posts.map(o=>rede.fase(o.rede,t)).join('');if(!lamps||now===shown)return
      shown=now;posts.forEach((o,i)=>{const s=now[i],k=s==='r'?-.40:s==='y'?0:.40;lamps.setMatrixAt(i,m.compose(o.y?p.set(o.x,STREET+o.y-k*.9,o.z):p.set(o.x+o.uz*k,STREET+5.25,o.z-o.ux*k),q.setFromAxisAngle(up,o.yaw),one));lamps.setColorAt(i,ink.set(s==='r'?0xff2a1c:s==='y'?0xffb21c:0x2fe0a0))})
      lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true;return
    }
    const now=[0,1].map(g=>green(g,t)?'g':green(g,t+2*cycle-2.2)&&!green(g,t)&&t%cycle>cycle-2.2?'y':'r').join('')
    if(!lamps||now===shown)return
    shown=now
    posts.forEach((o,i)=>{const s=now[o.group];lamps.setMatrixAt(i,m.compose(p.set(o.x,STREET+5.2+(s==='r'?.36:s==='y'?0:-.36),o.z),q.setFromAxisAngle(up,o.yaw),one));lamps.setColorAt(i,ink.set(s==='r'?0xff2a1c:s==='y'?0xffb21c:0x2fe06a))})
    lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true
  }
  const view=new T.Matrix4(),cone=new T.Frustum(),ball=new T.Sphere(new T.Vector3(),4)
  let last=0
  ctx.tick(t=>{
    const dt=Math.min(.1,Math.max(0,(t??ctx.u.time.value)-last));last=t??ctx.u.time.value
    const hero=ctx.actor?.root?.position,k={bus:0,moto:0,rig:0,onibus:0},eye=ctx.camera?.position??hero,[near0,near1,near2]=(leve?[7,18,42]:ctx.low?[15,42,95]:[30,72,150]).map(v=>v*v)
    for(const mesh of all)mesh.count=0
    if(eye&&ctx.camera){view.multiplyMatrices(ctx.camera.projectionMatrix,ctx.camera.matrixWorldInverse);cone.setFromProjectionMatrix(view)}
    rede?.step(dt,last,hero,eye,junk)
    for(let i=0;i<list.length;i++){
      const c=list[i],chao=c.y??STREET
      if(!rede&&!c.still&&!junk.has(i)){
        // They brake for the hero.
        let want=c.v
        if(hero&&hero.y<STREET+4){const dx=hero.x-c.x,dz=hero.z-c.z,fx=c.u[0]*c.side,fz=c.u[1]*c.side,f=dx*fx+dz*fz,s=Math.abs(dx*fz-dz*fx);if(f>0&&f<13+SIZES[c.type][2]/2&&s<2.2)want=0}
        // They keep behind the one ahead, and stop at a red light.
        const long=SIZES[c.type][2]/2
        if(c.line.length>1){
          let k=c.n,ahead
          for(let j=1;j<c.line.length&&j<4;j++){k=(k+1)%c.line.length;if(!junk.has(c.line[k].id)){ahead=c.line[k];break}}
          if(ahead){const g=(ahead.s-c.s+c.l)%c.l-long-SIZES[ahead.type][2]/2-(c.type==='moto'?1:2.2);if(g<30)want=Math.min(want,Math.max(0,g*.9))}
        }
        if(!green(c.group,last))for(const at of c.stops){const g=at-c.s-long;if(g>-1.2&&g<26)want=Math.min(want,Math.max(0,g*.9))}
        c.now=(c.now??c.v)+(want-(c.now??c.v))*Math.min(1,3*dt);c.s=(c.s+c.now*dt)%c.l;place(c)
      }
      const o=junk.get(i),type=c.type
      if(c.look){
        if(o&&!o.matrix)continue
        const away=eye?(c.x-eye.x)**2+(chao-eye.y)**2+(c.z-eye.z)**2:0
        if(!o&&eye){ball.center.set(c.x,chao+1.2,c.z);if(away>LONGE**2||!cone.intersectsSphere(ball))continue}
        const set=finer[c.look];let lod=o||away<near0?0:away<near1?1:away<near2?2:3
        while(lod<3&&set[lod].count>=set[lod].instanceMatrix.count)lod++
        const mesh=set[lod];if(mesh.count>=mesh.instanceMatrix.count)continue
        const n=mesh.count++,ink_=o?.paint??c.paint,g=mesh.geometry.attributes
        if(!c.still&&!o)c.rolled=(c.rolled??0)+c.now*dt
        if(o)m.copy(o.matrix).multiply(half);else m.compose(p.set(c.x,chao,c.z),q.setFromAxisAngle(up,c.yaw),one)
        mesh.setMatrixAt(n,m)
        g.travel.setX(n,c.rolled??0);g.movement.setXYZ(n,!c.still&&c.now<1?1:0,0,i)
        g.coat.setXYZW(n,(ink_>>16)/255,((ink_>>8)&255)/255,(ink_&255)/255,c.still||o?.13:1)
        continue
      }
      const mesh=meshes[type]
      if(o){if(!o.matrix)continue;m.copy(o.matrix).multiply(half)}
      else m.compose(p.set(c.x,chao,c.z),q.setFromAxisAngle(up,c.yaw),one)
      mesh.setMatrixAt(k[type],m);mesh.setColorAt(k[type]++,ink.set(o?.paint??c.paint).multiplyScalar(1.05))
    }
    for(const mesh of all){mesh.visible=mesh.count>0;if(!mesh.visible)continue;mesh.instanceMatrix.needsUpdate=true;for(const name of ['coat','travel','movement'])mesh.geometry.attributes[name].needsUpdate=true}
    signals(last)
    for(const type in meshes){meshes[type].count=k[type];meshes[type].instanceMatrix.needsUpdate=true;meshes[type].instanceColor.needsUpdate=true}
  })
}
