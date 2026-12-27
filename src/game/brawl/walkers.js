// People on the pavements near the player: they keep to the building line,
// go round its corners, look up at a hero and hurry off from a fight.
import * as T from 'three'
import {puppets,rest,stride} from './puppets.js'
import {cast,palette} from '../../world/sidewalk/wardrobe.js'

const skins=[0xf0c4a2,0xe3ac84,0xc98d62,0x9a6440,0x6e452c,0xf6d3b8]
const hairs=[0x1d1512,0x33211a,0x5a3a25,0x8a5f3a,0xb98a4e,0x6b6763,0xc9c3ba]
const tops=[0x8b4a3f,0x4d647c,0x6b7a5c,0xb0925a,0x7a6c82,0xc7bda9,0x3a4048,0xa86a58,0x5e7f86]
const legs=[0x2e3442,0x3d4a5e,0x59503f,0x26262b,0x7a705c]
const shoes=[0x2b2320,0xd8d2c6,0x4a382b]
const up=new T.Vector3(0,1,0)

export function walkers(ctx,motor,most=ctx.multidao?ctx.multidao[ctx.low?0:1]:ctx.pavements?(ctx.low?44:96):ctx.borough?16:ctx.low?18:44){
  // Where the city draws its own tailored figures (world/sidewalk), these
  // people wear them too, handed over as its guests.
  const guests=ctx.sidewalkGuests??=[],crowd=guests?null:puppets(ctx,'person',most),people=[]
  // Not the ones who only stand: the watchers, players and singers.
  const looks=cast.map((d,i)=>i).filter(i=>i!==21&&cast[i].prop!=='guitar'&&cast[i].prop!=='ticket')
  // In the heat of Goiânia nobody goes out in a scarf or a wool hat.
  const quente=[2,6,7,8,11,12,14,15,16,17,18,19,20,22,25]
  if(ctx.pavements)looks.splice(0,looks.length,...quente)
  let turn=0
  // Everyone their own colours: skin from the fairest to the darkest, hair,
  // and light clothes for a hot place. Each list is gone through before it
  // repeats, so that no two side by side are alike.
  const bag=list=>{let left=[];return ()=>{if(!left.length)left=[...list].sort(()=>Math.random()-.5);return left.pop()}}
  const pele=bag([0xffe9d6,0xffdcc2,0xffd2b0,0xf7c8a2,0xf2ba8e,0xe8ad82,0xdc9c6c,0xcf8d5c,0xc07c4c,0xad6b3f,0x965833,0x7d4628,0x64361f,0x4f2a19,0xeab38d,0xc98656,0x8a4f2e])
  const cabelo=bag([0x17110f,0x1f1613,0x2a1c15,0x17110f,0x3b2519,0x523322,0x6d4527,0x8f5d30,0xc08a45,0xe0b668,0x9c3f22,0x8d8a86,0xd8d4cc,0x17110f,0x2a1c15,0xc2478a,0x3a6fb0])
  const camisa=bag([0xf4f1e8,0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55,0xe2571c,0x7a3f9a,0x17181d,0xe86fa0,0x27b0a8,0xb9c4cc,0x8c1f2f,0xf0a24a,0x3d5a8a,0x9ad05a,0x5a4a3f])
  const calca=bag([0x2f4a74,0x4a6a96,0x22252c,0x6b7f99,0x7b6a52,0xc9b896,0x3a3f35,0x86a0bd,0x54382c,0x1b2233])
  function dress(o){
    const design=looks[(turn=(turn+7)%looks.length)]
    o.actor={design,role:'walk',x:o.p.x,y:o.p.y,z:o.p.z,yaw:0,scale:cast[design].height*(.90+.14*Math.random()),side:Math.random()<.5?1:-1,
      stride:1.27,phase:Math.random(),seed:Math.random()*16,dyes:tones(design),yield:0,aside:0,glance:0,distance:0,
      notice:0,lookSide:0,lookHeight:0,minZ:-1e5,maxZ:1e5}
  }
  // Coat, collar, trousers, second cloth, bag and boots, skin, hair, sole.
  function tones(design){
    const d=palette(design,Math.floor(Math.random()*4)),top=camisa()
    d[1]=top;d[2]=Math.random()<.5?camisa():d[2];d[3]=calca();d[4]=Math.random()<.4?0xf4f1e8:camisa();d[5]=camisa();d[7]=pele();d[8]=cabelo()
    return d
  }
  const from=new T.Vector3(),to=new T.Vector3(),near=[]
  const pick=list=>list[Math.floor(Math.random()*list.length)]
  let wait=0
  const floor=(x,y,z)=>motor.below(x,y+.6,z,1.5)
  // The wall within `reach` of a point towards (dx, dz): how far, or null.
  function wall(p,dx,dz,reach){
    from.set(p.x,p.y+1,p.z);to.set(p.x+dx*reach,p.y+1,p.z+dz*reach)
    const d=motor.geo.cast(from,to,.12,false)
    return d<reach-.02?d:null
  }
  const ways=ctx.pavements,far=ways?125:88
  // A great crossing (ctx.travessia): people gather at its corners, and go
  // over all together, every way, while every light is red.
  const X=ctx.travessia,noCanto=c=>{const a=Math.random()*6.283,r=Math.sqrt(Math.random());return [c[0]+c[2]*r*Math.cos(a)*c[4]-c[3]*r*Math.sin(a)*c[5],c[1]+c[2]*r*Math.cos(a)*c[5]+c[3]*r*Math.sin(a)*c[4]]}
  function reune(q){
    const c=Math.floor(Math.random()*X.cantos.length),p=noCanto(X.cantos[c]),under=motor.below(p[0],-18.2,p[1],1.6)
    if(!under||under.s?.dynamic||!motor.clear(p[0],under.y+.02,p[1])||people.some(e=>(e.p.x-p[0])**2+(e.p.z-p[1])**2<.5))return
    const h=Math.atan2(X.meio[0]-p[0],X.meio[1]-p[1]);arrive({p:new T.Vector3(p[0],under.y,p[1]),side:[1,0],dir:[Math.sin(h),Math.cos(h)],turn:1,keep:0,canto:c,pressa:Math.random()*2.6,speed:1.35+.5*Math.random()})
  }
  function atravessa(o){
    if(!o.vai){
      const left=X.livre();if(!(left>0)||X.total-left<o.pressa)return 0
      let c=Math.floor(Math.random()*(X.cantos.length-1));if(c>=o.canto)c++
      const p=noCanto(X.cantos[c]);if(Math.hypot(p[0]-o.p.x,p[1]-o.p.z)/o.speed>left+1)return 0
      o.vai=p;o.canto=c
    }
    const x=o.vai[0]-o.p.x,z=o.vai[1]-o.p.z,l=Math.hypot(x,z)
    if(l<.5){
      o.vai=null
      // Some go on their way; the rest wait to go back over.
      const w=Math.random()<.45&&ways.lines.find(([a,b,ux,uz,l])=>{const t=(o.p.x-a)*ux+(o.p.z-b)*uz;return l>30&&t>2&&t<l-2&&Math.hypot(a+ux*t-o.p.x,b+uz*t-o.p.z)<5})
      if(w){const s=Math.random()<.5?1:-1;o.canto=null;o.way=w;o.dir=[w[2]*s,w[3]*s];o.side=[-o.dir[1],o.dir[0]]}
      else{const h=Math.atan2(X.meio[0]-o.p.x,X.meio[1]-o.p.z);o.dir=[Math.sin(h),Math.cos(h)]}
      return 0
    }
    o.dir=[x/l,z/l];return o.speed*(X.livre()>0?1:1.35)
  }
  // Along a pavement, or anywhere on a square.
  function strollIn(q){
    let p=null,o
    if(X&&Math.hypot(q.x-X.meio[0],q.z-X.meio[1])<120&&people.reduce((n,e)=>n+(e.canto!=null?1:0),0)<most*.5)return reune(q)
    if(Math.random()<.3){
      const near=ways.squares.filter(([x,z,R])=>Math.hypot(q.x-x,q.z-z)<R+70);if(!near.length)return
      const [x,z,R]=pick(near),a=Math.random()*6.283,r=R*Math.sqrt(Math.random()),h=Math.random()*6.283
      p=[x+r*Math.sin(a),z+r*Math.cos(a)];o={square:[x,z,R],dir:[Math.sin(h),Math.cos(h)]}
    }else{
      const near=ways.lines.filter(([x,z,ux,uz,l])=>{const t=Math.max(0,Math.min(l,(q.x-x)*ux+(q.z-z)*uz));return Math.hypot(x+ux*t-q.x,z+uz*t-q.z)<105});if(!near.length)return
      const w=pick(near),[x,z,ux,uz,l]=w,mid=Math.max(0,Math.min(l,(q.x-x)*ux+(q.z-z)*uz)),t=Math.max(0,Math.min(l,mid+(Math.random()*2-1)*95)),off=w[5]*(w[6]!=null?(Math.random()*2-1)*w[6]:Math.random()*4.2-.5),turn=Math.random()<.5?1:-1
      p=[x+ux*t-uz*off,z+uz*t+ux*off];o={way:w,dir:[ux*turn,uz*turn]}
    }
    const d=Math.hypot(p[0]-q.x,p[1]-q.z)
    if(d<9||d>far-10||people.some(e=>(e.p.x-p[0])**2+(e.p.z-p[1])**2<4))return
    const under=motor.below(p[0],-18.2,p[1],1.6)
    if(!under||under.s?.dynamic||!motor.clear(p[0],under.y+.02,p[1]))return
    arrive({...o,p:new T.Vector3(p[0],under.y,p[1]),side:[-o.dir[1],o.dir[0]],turn:1,keep:0})
  }
  function arrive(given){
    const o={yaw:0,first:true,speed:1.05+.55*Math.random(),phase:Math.random(),
      size:.9+.16*Math.random(),pose:rest(),turnq:new T.Quaternion(),look:0,think:Math.random()*.3,flee:0,wave:0,
      colours:{skin:new T.Color(pick(skins)),hair:new T.Color(pick(hairs)),top:new T.Color(pick(tops)),legs:new T.Color(pick(legs)),shoes:new T.Color(pick(shoes))},...given}
    if(guests)dress(o)
    people.push(o)
  }
  function join(q){
    if(ways)return strollIn(q)
    const angle=Math.random()*2*Math.PI,r=16+52*Math.random()
    const x=q.x+r*Math.cos(angle),z=q.z+r*Math.sin(angle)
    const level=motor.street(x,z)
    if(!Number.isFinite(level))return
    const under=motor.below(x,level+1.2,z,1.7)
    if(!under||under.s?.dynamic||under.y>level+.5||!motor.clear(x,under.y+.02,z))return
    const p=new T.Vector3(x,under.y,z)
    let side=null,least=4.2
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const d=wall(p,dx,dz,4.3)
      if(d!==null&&d>.7&&d<least){least=d;side=[dx,dz]}
    }
    // Pavements lie along a wall; the open road has none so close.
    if(!side)return
    if(people.some(o=>o.p.distanceToSquared(p)<9))return
    const turn=Math.random()<.5?1:-1
    arrive({p,side,turn,dir:[-side[1]*turn,side[0]*turn],keep:least})
  }
  function think(o,dt){
    o.think-=dt
    if(o.think>0)return
    o.think=.22
    const [dx,dz]=o.dir,[sx,sz]=o.side
    if(o.way){
      const [x,z,ux,uz,l]=o.way,t=(o.p.x-x)*ux+(o.p.z-z)*uz,on=dx*ux+dz*uz>0
      if((on?t>l-1:t<1)||wall(o.p,dx,dz,1.1)!==null)o.dir=[-dx,-dz]
      return
    }
    if(o.square){
      const [x,z,R]=o.square,out=Math.hypot(o.p.x-x,o.p.z-z)>R
      if(out||wall(o.p,dx,dz,1.3)!==null){const h=out?Math.atan2(x-o.p.x,z-o.p.z)+Math.random()-.5:Math.atan2(dx,dz)+2+2*Math.random();o.dir=[Math.sin(h),Math.cos(h)]}
      return
    }
    if(wall(o.p,dx,dz,1.1)!==null){
      // Something in the way: back the way they came.
      o.turn*=-1;o.dir=[-dx,-dz]
      return
    }
    const d=wall(o.p,sx,sz,6)
    if(d===null){
      // The building ends: go round its corner once past it.
      o.gone=(o.gone??0)+1
      if(o.gone>3){o.gone=0;o.dir=[sx,sz];o.side=[-dx,-dz]}
    } else {o.gone=0;o.drift=Math.max(-.35,Math.min(.35,(d-o.keep)*.4))}
  }
  // Someone who stays where they are, turned to the hero, and waves.
  function fixa(p,size=1,design=null,dyes={}){
    arrive({p:p.clone(),side:[1,0],dir:[0,-1],turn:1,keep:0,fixo:true,size})
    const o=people.at(-1);if(o.actor){if(design!=null){o.actor.design=design;o.actor.dyes=tones(design)}for(const k in dyes)o.actor.dyes[k]=dyes[k];o.actor.scale=cast[o.actor.design].height*size;o.actor.y=p.y}
    return o
  }
  function espera(o,dt,q,away){
    const want=away<40?Math.atan2(q.x-o.p.x,q.z-o.p.z):o.yaw,e=Math.atan2(Math.sin(want-o.yaw),Math.cos(want-o.yaw))
    o.yaw+=e*Math.min(1,5*dt);if(o.loja){if(away>18)o.visto=0;else o.visto=(o.visto??0)+dt}
    o.wave+=((away<(o.loja?9:16)&&!(o.visto>4.5)?1:0)-o.wave)*Math.min(1,5*dt);stride(o.pose,o.phase,.02)
    const w=o.wave,s=o.pose;for(const part of [s.legL,s.legR,s.armL])part[0]*=.1
    s.armR[0]=.25;s.armR[1]=.1+2.35*w;s.armR[2]=.25+(.55+.35*Math.sin(motor.clock*9+o.phase*6))*w
    o.turnq.setFromAxisAngle(up,o.yaw)
    const a=o.actor;if(a){a.x=o.p.x;a.y=o.p.y;a.z=o.p.z;a.yaw=o.yaw;a.role='wait';a.notice+=((away<13?1:0)-a.notice)*Math.min(1,5*dt)}
  }
  // `fight`: where a fight is going on, or null.
  function step(dt,fight){
    const q=motor.position,high=q.y-Math.max(-60,motor.street(q.x,q.z))
    wait-=dt
    if(high<(ways?130:75)&&people.length<most&&wait<=0){for(let i=0;i<(ways?6:3);i++)join(q);wait=.05}
    for(let i=people.length-1;i>=0;i--){
      const o=people[i],away=Math.hypot(o.p.x-q.x,o.p.z-q.z)
      if(o.fixo){espera(o,dt,q,away);continue}
      if(away>far||high>(ways?170:110)){people.splice(i,1);continue}
      if(fight&&o.p.distanceToSquared(fight)<144&&o.flee<=0){
        o.flee=4
        if((fight.x-o.p.x)*o.dir[0]+(fight.z-o.p.z)*o.dir[1]>0){o.turn*=-1;o.dir=[-o.dir[0],-o.dir[1]]}
      }
      o.flee-=dt
      let anda=null;if(o.canto!=null&&o.flee<=0)anda=atravessa(o);else if(o.canto!=null){o.vai=null;const h=Math.atan2(o.p.x-q.x,o.p.z-q.z);o.dir=[Math.sin(h),Math.cos(h)]}else think(o,dt)
      const close=o.p.distanceTo(q)<5.5&&o.flee<=0
      o.wave+=((close?1:0)-o.wave)*Math.min(1,6*dt)
      const pace=o.flee>0?3.9:(anda??o.speed)*(1-.92*o.wave)
      o.p.x+=(o.dir[0]*pace+o.side[0]*(o.drift??0))*dt
      o.p.z+=(o.dir[1]*pace+o.side[1]*(o.drift??0))*dt
      const under=floor(o.p.x,o.p.y,o.p.z)
      if(!under||under.s?.dynamic||Math.abs(under.y-o.p.y)>.55){people.splice(i,1);continue}
      o.p.y+=(under.y-o.p.y)*Math.min(1,14*dt)
      const facing=close?Math.atan2(q.x-o.p.x,q.z-o.p.z):Math.atan2(o.dir[0],o.dir[1])
      const error=Math.atan2(Math.sin(facing-o.yaw),Math.cos(facing-o.yaw))
      o.yaw+=o.first?error:error*Math.min(1,7*dt);o.first=false
      o.phase+=dt*pace/(o.flee>0?2.1:1.42)
      stride(o.pose,o.phase,o.flee>0?.85:.05)
      if(o.wave>.02){
        const w=o.wave,s=o.pose
        for(const part of [s.legL,s.legR,s.armL])part[0]*=1-w
        s.legL[2]*=1-.8*w;s.legR[2]*=1-.8*w
        s.armR[0]=s.armR[0]*(1-w)+.25*w;s.armR[1]=.1+2.35*w;s.armR[2]=.25+(.55+.35*Math.sin(o.phase*9+motor.clock*9))*w
      }
      o.turnq.setFromAxisAngle(up,o.yaw)
      const a=o.actor
      if(a){
        const fast=o.flee>0,still=o.wave>.6||pace<.1
        a.x=o.p.x;a.y=o.p.y;a.z=o.p.z;a.yaw=o.yaw
        a.role=fast?'jog':still?'wait':'walk'
        a.phase+=dt*pace/((fast?2.05:1.27)*a.scale)
        // Up at the hero, whoever is near.
        const hx=q.x-a.x,hz=q.z-a.z,hd=Math.hypot(hx,hz),see=!fast&&hd<13&&Math.abs(q.y-a.y)<14?1:0
        const s=Math.sin(a.yaw),c=Math.cos(a.yaw),ahead=hx*s+hz*c
        if(see){a.lookSide+=(Math.max(-.9,Math.min(.9,Math.atan2(hx*c-hz*s,Math.max(.9,ahead))))-a.lookSide)*Math.min(1,8*dt);a.lookHeight+=(Math.min(.68,.74*Math.atan2(q.y-a.y-.4,Math.max(.6,hd)))-a.lookHeight)*Math.min(1,8*dt)}
        a.notice+=((see&&ahead>-1?1:0)-a.notice)*Math.min(1,5*dt)
      }
    }
  }
  // Nobody stands between the lens and the hero.
  function inTheWay(p,eye){
    const q=motor.position,x=q.x-eye.x,z=q.z-eye.z,l=Math.max(.01,x*x+z*z)
    const t=((p.x-eye.x)*x+(p.z-eye.z)*z)/l
    if(eye.y-p.y>4||t>.88)return false
    const k=Math.max(0,t)
    return Math.hypot(eye.x+x*k-p.x,eye.z+z*k-p.z)<(t<.35?1.5:.75)
  }
  function draw(camera){
    if(guests)return
    crowd.begin()
    for(const o of people)if(!camera||!inTheWay(o.p,camera.position))crowd.set({p:o.p,turn:o.turnq,size:o.size,pose:o.pose,colours:o.colours})
    crowd.end()
  }
  function clear(){people.length=0}
  if(guests)guests.push((t,dt,camera,player,out)=>{for(const o of people)if(!inTheWay(o.p,camera.position))out.push(o.actor)})
  return {step,draw,clear,people,fixa}
}
