// People on the pavements near the player: they keep to the building line,
// go round its corners, look up at a hero and hurry off from a fight.
import * as T from 'three'
import {puppets,rest,stride} from './puppets.js'

const skins=[0xf0c4a2,0xe3ac84,0xc98d62,0x9a6440,0x6e452c,0xf6d3b8]
const hairs=[0x1d1512,0x33211a,0x5a3a25,0x8a5f3a,0xb98a4e,0x6b6763,0xc9c3ba]
const tops=[0x8b4a3f,0x4d647c,0x6b7a5c,0xb0925a,0x7a6c82,0xc7bda9,0x3a4048,0xa86a58,0x5e7f86]
const legs=[0x2e3442,0x3d4a5e,0x59503f,0x26262b,0x7a705c]
const shoes=[0x2b2320,0xd8d2c6,0x4a382b]
const up=new T.Vector3(0,1,0)

export function walkers(ctx,motor,most=ctx.borough?10:ctx.low?14:34){
  const crowd=puppets(ctx,'person',most),people=[]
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
  function join(q){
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
    people.push({p,side,turn,dir:[-side[1]*turn,side[0]*turn],yaw:0,first:true,speed:1.05+.55*Math.random(),phase:Math.random(),
      size:.9+.16*Math.random(),pose:rest(),turnq:new T.Quaternion(),look:0,think:Math.random()*.3,flee:0,wave:0,keep:least,
      colours:{skin:new T.Color(pick(skins)),hair:new T.Color(pick(hairs)),top:new T.Color(pick(tops)),legs:new T.Color(pick(legs)),shoes:new T.Color(pick(shoes))}})
  }
  function think(o,dt){
    o.think-=dt
    if(o.think>0)return
    o.think=.22
    const [dx,dz]=o.dir,[sx,sz]=o.side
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
  // `fight`: where a fight is going on, or null.
  function step(dt,fight){
    const q=motor.position,high=q.y-Math.max(-60,motor.street(q.x,q.z))
    wait-=dt
    if(high<75&&people.length<most&&wait<=0){for(let i=0;i<3;i++)join(q);wait=.05}
    for(let i=people.length-1;i>=0;i--){
      const o=people[i],away=Math.hypot(o.p.x-q.x,o.p.z-q.z)
      if(away>88||high>110){people.splice(i,1);continue}
      if(fight&&o.p.distanceToSquared(fight)<144&&o.flee<=0){
        o.flee=4
        if((fight.x-o.p.x)*o.dir[0]+(fight.z-o.p.z)*o.dir[1]>0){o.turn*=-1;o.dir=[-o.dir[0],-o.dir[1]]}
      }
      o.flee-=dt
      think(o,dt)
      const close=o.p.distanceTo(q)<5.5&&o.flee<=0
      o.wave+=((close?1:0)-o.wave)*Math.min(1,6*dt)
      const pace=o.flee>0?3.9:o.speed*(1-.92*o.wave)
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
    }
  }
  function draw(){
    crowd.begin()
    for(const o of people)crowd.set({p:o.p,turn:o.turnq,size:o.size,pose:o.pose,colours:o.colours})
    crowd.end()
  }
  function clear(){people.length=0}
  return {step,draw,clear,people}
}
