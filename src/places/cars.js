// Traffic for a small place: cars two abreast up and down its avenues, the
// couriers on motorbikes between them, the long red buses of the Eixo
// Anhanguera, and lights where avenues cross. They answer to the fight as the city's
// fleet does (world/street/fleet.js, ctx.cars): lifted, thrown, blown up.
import * as T from 'three'
import {Batch} from '../world/batch.js'
import {deepen} from './goiania.js'

const STREET=-19.2,SIZES={car:[1.8,1.45,4.3],bus:[2.55,3.1,17],moto:[.85,1.75,2.1]}
const cycle=13
// Lights: the avenues that run north and south, then those across them.
const green=(group,t)=>{const at=t%(2*cycle);return group?at>=cycle&&at<2*cycle-2.2:at<cycle-2.2}
export function cars(ctx,avenues,parks,r){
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
  const list=[],paints=[0xf2f2ee,0xd9dadd,0x2a2c31,0x8d9299,0xa8322a,0x2f5f94,0xe3dccb,0x4c7a5a]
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
      for(const k of eixo?[.44,.70]:[.25,.66])row('car',mid+wide*k,ctx.low?74:40,8,paints)
      row('moto',mid+wide*(eixo?.57:.455),ctx.low?105:58,11.5,boxes)
      if(eixo)row('bus',2.6,l/3,9,[0xb7302a])
      // Parked at the kerb.
      if(!mid)for(let t=20;t<l-20;t+=9+22*r())if(r()<.42){
        const x=x0+ux*t-uz*side*(w-1.2),z=z0+uz*t+ux*side*(w-1.2)
        if(avenues.some(b=>b!==a&&Math.abs((x-b[1])*(b[4]-b[2])-(z-b[2])*(b[3]-b[1]))/Math.hypot(b[3]-b[1],b[4]-b[2])<b[5]+4)||parks.some(([px,pz,R])=>Math.hypot(x-px,z-pz)<R+3))continue
        list.push({type:'car',still:true,x,z,yaw:Math.atan2(ux*side,uz*side),paint:paints[Math.floor(r()*paints.length)]})
      }
    }
  }
  list.sort((p,q)=>(p.still?1:0)-(q.still?1:0))
  const moving=list.filter(c=>!c.still).length
  // Where each is now. They turn round at the end of their avenue.
  list.forEach((c,i)=>{c.id=i})
  for(const c of list)if(c.still)ctx.solid(c.x,STREET+.72,c.z,1.8,1.44,4.3,{yaw:c.yaw,tag:'parked',grip:false})
  function place(c){
    if(c.still)return c
    const s=c.side>0?c.s:c.l-c.s
    c.x=c.a[0]+c.u[0]*s-c.u[1]*c.side*c.lane;c.z=c.a[1]+c.u[1]*s+c.u[0]*c.side*c.lane
    c.yaw=Math.atan2(c.u[0]*c.side,c.u[1]*c.side)
    return c
  }
  for(const c of list)place(c)
  // The body, nose to +z here and turned below.
  const sedan=()=>{
    const b=new Batch(),body={color:0xffffff,kind:'paint'},dark={color:0x15181d,kind:'glass'},tyre={color:0x1b1b1e,kind:'cloth'},hub={color:0xb9bdc2,kind:'zinc'}
    b.box(0,.56,0,1.78,.52,4.25,body).box(0,.84,.1,1.72,.12,3.9,body)
    // The cabin leans in at both ends.
    const q=(z0,z1,y0,y1,w0,w1,st)=>{const p=[[-w0,y0,z0],[w0,y0,z0],[w1,y1,z1],[-w1,y1,z1]];b.quad(...p,st)}
    q(.95,.35,.88,1.38,.80,.66,dark);q(-1.65,-1.2,.88,1.38,.80,.66,dark)
    for(const s of [-1,1])b.quad([s*.82,.88,-1.62],[s*.82,.88,.92],[s*.67,1.38,.35],[s*.67,1.38,-1.18],dark)
    b.box(0,1.41,-.42,1.36,.07,1.6,body)
    for(const s of [-1,1]){b.box(s*.60,.68,2.13,.40,.16,.04,{color:0xfff4d8,kind:'light',glow:.7}).box(s*.62,.72,-2.13,.36,.15,.04,{color:0xd4281e,kind:'light',glow:.55}).box(s*.95,.95,.72,.16,.11,.1,body);for(const z of [1.32,-1.32])b.rod([s*.70,.33,z],[s*.91,.33,z],.33,tyre,14).rod([s*.90,.33,z],[s*.93,.33,z],.19,hub,10)}
    b.box(0,.40,2.12,1.3,.2,.06,{color:0x24272c})
    return b.geometry(true)
  }
  const bus=()=>{
    const b=new Batch(),body={color:0xffffff,kind:'paint'},dark={color:0x141a20,kind:'glass'},tyre={color:0x1b1b1e,kind:'cloth'}
    for(const [z,l] of [[3.8,8.8],[-4.6,7.2]]){b.box(0,1.62,z,2.5,2.4,l,body).box(0,1.98,z,2.54,.95,l-.5,dark).box(0,2.86,z,2.4,.16,l-.2,{color:0xe8e4da,kind:'paint'})}
    b.box(0,1.6,-.8,2.2,2.2,1,{color:0x2a2b30,kind:'cloth'}).box(0,1.9,8.22,2.2,1.3,.05,dark).box(0,2.72,8.23,1.5,.24,.05,{color:0xffa928,kind:'light',glow:.8})
    for(const s of [-1,1]){b.box(s*.85,.8,8.22,.34,.2,.05,{color:0xfff4d8,kind:'light',glow:.7});for(const z of [6.2,1.4,-6])b.rod([s*.95,.5,z],[s*1.26,.5,z],.5,tyre,14)}
    return b.geometry(true)
  }
  const mats=ctx.material({name:'Cars',side:T.DoubleSide,dynamic:true}),meshes={}
  // From afar a car is two boxes.
  const small=()=>new Batch().box(0,.62,0,1.78,.62,4.2,{color:0xffffff,kind:'paint'}).box(0,1.13,-.35,1.5,.5,2.1,{color:0x1a1f26,kind:'glass'}).geometry(true)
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
  const COUNT=type=>list.filter(c=>type==='far'?c.type==='car':c.type===type).length
  for(const [type,geo] of [['car',sedan()],['far',small()],['bus',bus()],['moto',moto()]]){
    const n=COUNT(type);if(!n)continue
    const mesh=new T.InstancedMesh(deepen(geo,1.6,1),mats,n);mesh.setColorAt(0,new T.Color(1,1,1));mesh.name='Cars · '+type;mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.dynamic=true;ctx.scene.add(mesh);meshes[type]=mesh
  }
  const junk=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),p=new T.Vector3(),ink=new T.Color(),half=new T.Matrix4().makeRotationY(Math.PI)
  ctx.cars={junk,count:()=>list.length,moving:()=>moving,size:id=>({w:SIZES[list[id].type][0],h:SIZES[list[id].type][1],d:SIZES[list[id].type][2]}),paint:id=>list[id].paint,
    at:(id,out)=>out.set(list[id].x,STREET,list[id].z),heading:id=>list[id].yaw+Math.PI,
    nearest(x,z,reach){let best=-1,least=reach*reach;list.forEach((c,i)=>{if(junk.has(i)||c.type!=='car')return;const d=(c.x-x)**2+(c.z-z)**2;if(d<least){least=d;best=i}});return best}}
  ctx.cars.kind=id=>list[id].type
  // Bodies near the hero, as movers the motor stands on and runs into.
  const near=[]
  ctx.movers=(t,o)=>{
    near.length=0
    for(let i=0;i<moving;i++){
      const c=list[i];if(junk.has(i)||o&&(c.x-o.x)**2+(c.z-o.z)**2>4900)continue
      const [w,h,d]=SIZES[c.type]
      near.push({id:'g'+i,x:c.x,y:STREET+h/2,z:c.z,w,h,d,yaw:c.yaw,tag:'car',vx:c.u[0]*c.side*c.now,vz:c.u[1]*c.side*c.now,grip:false})
    }
    return near
  }
  // The lights themselves, at the kerb before each crossing.
  const posts=[]
  {
    const b=new Batch(),iron={color:0x2f3a33,kind:'iron'},seen=new Set()
    for(const c of list){
      if(c.still)continue
      for(const at of c.stops){
        const key=[c.a,c.u,c.side,at.toFixed(1)].join();if(seen.has(key))continue;seen.add(key)
        const w=avenues.find(a=>a[1]===c.a[0]&&a[2]===c.a[1])[5],s=c.side>0?at+1:c.l-at-1,q=w+.7,x=c.a[0]+c.u[0]*s-c.u[1]*c.side*q,z=c.a[1]+c.u[1]*s+c.u[0]*c.side*q
        const ix=c.u[1]*c.side,iz=-c.u[0]*c.side,yaw=Math.atan2(c.u[0]*c.side,c.u[1]*c.side),hx=x+ix*3.4,hz=z+iz*3.4
        b.rod([x,STREET,z],[x,STREET+5.6,z],.09,iron,8).rod([x,STREET+5.5,z],[hx,STREET+5.5,hz],.06,iron,6)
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
    const now=[0,1].map(g=>green(g,t)?'g':green(g,t+2*cycle-2.2)&&!green(g,t)&&t%cycle>cycle-2.2?'y':'r').join('')
    if(!lamps||now===shown)return
    shown=now
    posts.forEach((o,i)=>{const s=now[o.group];lamps.setMatrixAt(i,m.compose(p.set(o.x,STREET+5.2+(s==='r'?.36:s==='y'?0:-.36),o.z),q.setFromAxisAngle(up,o.yaw),one));lamps.setColorAt(i,ink.set(s==='r'?0xff2a1c:s==='y'?0xffb21c:0x2fe06a))})
    lamps.instanceMatrix.needsUpdate=lamps.instanceColor.needsUpdate=true
  }
  let last=0
  ctx.tick(t=>{
    const dt=Math.min(.1,Math.max(0,(t??ctx.u.time.value)-last));last=t??ctx.u.time.value
    const hero=ctx.actor?.root?.position,k={car:0,far:0,bus:0,moto:0},eye=ctx.camera?.position??hero,clear=(ctx.low?80:170)**2
    for(let i=0;i<list.length;i++){
      const c=list[i]
      if(!c.still&&!junk.has(i)){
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
      const o=junk.get(i),type=c.type==='car'&&!o&&eye&&(c.x-eye.x)**2+(STREET-eye.y)**2+(c.z-eye.z)**2>clear?'far':c.type,mesh=meshes[type]
      if(o){if(!o.matrix)continue;m.copy(o.matrix).multiply(half)}
      else m.compose(p.set(c.x,STREET,c.z),q.setFromAxisAngle(up,c.yaw),one)
      mesh.setMatrixAt(k[type],m);mesh.setColorAt(k[type]++,ink.set(o?.paint??c.paint).multiplyScalar(1.05))
    }
    signals(last)
    for(const type in meshes){meshes[type].count=k[type];meshes[type].instanceMatrix.needsUpdate=true;meshes[type].instanceColor.needsUpdate=true}
  })
}
