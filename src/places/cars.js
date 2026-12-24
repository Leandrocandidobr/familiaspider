// Traffic for a small place: cars up and down its avenues and the long red
// buses of the Eixo Anhanguera. They answer to the fight as the city's
// fleet does (world/street/fleet.js, ctx.cars): lifted, thrown, blown up.
import * as T from 'three'
import {Batch} from '../world/batch.js'
import {deepen} from './goiania.js'

const STREET=-19.2,SIZES={car:[1.8,1.45,4.3],bus:[2.55,3.1,17]}
export function cars(ctx,avenues,parks,r){
  const list=[],paints=[0xf2f2ee,0xd9dadd,0x2a2c31,0x8d9299,0xa8322a,0x2f5f94,0xe3dccb,0x4c7a5a]
  for(const a of avenues){
    const [name,x0,z0,x1,z1,w,mid]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l
    for(const side of [-1,1]){
      const lane=mid+(w-mid)*.36,count=Math.round(l/(ctx.low?85:52))
      for(let i=0;i<count;i++)list.push({type:'car',a:[x0,z0],u:[ux,uz],l,side,lane,s:(i+r()*.5)/count*l,v:8+3*r(),paint:paints[Math.floor(r()*paints.length)]})
      if(name==='Anhanguera')for(let i=0;i<3;i++)list.push({type:'bus',a:[x0,z0],u:[ux,uz],l,side,lane:2.6,s:(i+.4)*l/3,v:9,paint:0xb7302a})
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
  for(const [type,geo] of [['car',sedan()],['bus',bus()]]){
    const n=list.filter(c=>c.type===type).length;if(!n)continue
    const mesh=new T.InstancedMesh(deepen(geo,1.6,1),mats,n);mesh.setColorAt(0,new T.Color(1,1,1));mesh.name='Cars · '+type;mesh.frustumCulled=false;mesh.castShadow=false;mesh.userData.dynamic=true;ctx.scene.add(mesh);meshes[type]=mesh
  }
  const junk=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI),up=new T.Vector3(0,1,0),one=new T.Vector3(1,1,1),p=new T.Vector3(),ink=new T.Color(),half=new T.Matrix4().makeRotationY(Math.PI)
  ctx.cars={junk,count:()=>list.length,moving:()=>moving,size:id=>({w:SIZES[list[id].type][0],h:SIZES[list[id].type][1],d:SIZES[list[id].type][2]}),paint:id=>list[id].paint,
    at:(id,out)=>out.set(list[id].x,STREET,list[id].z),heading:id=>list[id].yaw+Math.PI,
    nearest(x,z,reach){let best=-1,least=reach*reach;list.forEach((c,i)=>{if(junk.has(i)||c.type==='bus')return;const d=(c.x-x)**2+(c.z-z)**2;if(d<least){least=d;best=i}});return best}}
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
  let last=0
  ctx.tick(t=>{
    const dt=Math.min(.1,Math.max(0,(t??ctx.u.time.value)-last));last=t??ctx.u.time.value
    const hero=ctx.actor?.root?.position,k={car:0,bus:0}
    for(let i=0;i<list.length;i++){
      const c=list[i]
      if(!c.still&&!junk.has(i)){
        // They brake for the hero.
        let want=c.v
        if(hero&&hero.y<STREET+4){const dx=hero.x-c.x,dz=hero.z-c.z,fx=c.u[0]*c.side,fz=c.u[1]*c.side,f=dx*fx+dz*fz,s=Math.abs(dx*fz-dz*fx);if(f>0&&f<13+SIZES[c.type][2]/2&&s<2.2)want=0}
        c.now=(c.now??c.v)+(want-(c.now??c.v))*Math.min(1,3*dt);c.s=(c.s+c.now*dt)%c.l;place(c)
      }
      const mesh=meshes[c.type],o=junk.get(i)
      if(o){if(!o.matrix)continue;m.copy(o.matrix).multiply(half)}
      else m.compose(p.set(c.x,STREET,c.z),q.setFromAxisAngle(up,c.yaw),one)
      mesh.setMatrixAt(k[c.type],m);mesh.setColorAt(k[c.type]++,ink.set(o?.paint??c.paint).multiplyScalar(1.05))
    }
    for(const type in meshes){meshes[type].count=k[type];meshes[type].instanceMatrix.needsUpdate=true;meshes[type].instanceColor.needsUpdate=true}
  })
}
