// Flight, in the suit that has it. The stick goes where the view looks:
// level, unless it is turned well up or down; jump climbs, dive comes down, the great button is flat
// out. At that speed a building does not stop them: they go in at one side
// and out at the other (game/quebra).
import {Vector3} from 'three'

const R=.45,H=1.7,RAM=30
// The street, and where the sky ends (espaco/ceu.js).
const TOPO=2600
const WALLS=new Set(['building','parapet','casa','bridgewall','trim','casing','skylight','piso','parede','platform'])
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

export function voo(ctx,geo,feet,p,v,action,waterAt){
  const SOLO=geo.nivel?.rua??-19.2,AGUA=(geo.nivel?.agua??-22.2)+1
  let empurra=0,quer=false,alto=0,arranca=0,avisou=false,on=false,held=0,turbo=0,bank=0,last=0,passa=null,depois=0,folga=0
  const wish=new Vector3(),to=new Vector3(),dir=new Vector3(),near=[],at=new Vector3()
  const estado={get on(){return on},get turbo(){return turbo},get bank(){return bank},get passando(){return !!passa},impulso:0,saltou:false,caiu:0,ar:null,reset,sai,entra}
  // Falling from high up they lie on the air, over the city, and dive head
  // first only for the last of it: `ar`, the way they seem to go.
  const plana=new Vector3();let deita=0
  function reset(){on=false;held=turbo=bank=depois=0;passa=null;geo.livre=false}
  function sai(){estado.ar=null;on=false;turbo=0;passa=null;geo.livre=false}
  function entra(){on=true;folga=.35}

  // The first thing in the way between p and `to`.
  function hit(){
    let best=null
    geo.query(Math.min(p.x,to.x)-R,Math.min(p.z,to.z)-R,Math.max(p.x,to.x)+R,Math.max(p.z,to.z)+R,near,Math.min(p.y,to.y),Math.max(p.y,to.y)+H)
    for(const s of near){
      if(!s.player)continue
      const h=geo.sweep(s,p,to,R,H)
      if(h&&(!best||h.t<best.t)){best=h;best.s=s}
    }
    return best
  }
  function anda(dt){
    let left=dt
    for(let i=0;i<4&&left>1e-5;i++){
      to.copy(p).addScaledVector(v,left)
      const h=hit()
      if(!h){p.copy(to);break}
      const speed=v.length()
      p.lerp(to,Math.max(0,h.t-1e-3));left*=1-h.t
      const into=-(v.x*h.nx+v.y*h.ny+v.z*h.nz)
      // Through it, if it is a wall met hard enough.
      // Or leaned on for a moment, flat out: it gives way in the end.
      const parede=Math.abs(h.ny)<.55&&!h.s.dynamic&&WALLS.has(h.s.tag)&&ctx.quebra
      if(parede&&quer&&into>.5)empurra+=dt*2
      if(parede&&(speed>RAM&&into>speed*.35||empurra>.30)){
        if(empurra>.30)dir.set(-h.nx,0,-h.nz);else dir.copy(v).normalize();empurra=0;dir.y=clamp(dir.y,-.35,.35);dir.normalize()
        at.copy(p).y+=.9
        const len=ctx.quebra.atravessa(at,dir,speed,h.s,geo)
        if(len>0){passa={left:len+1.4,dir:dir.clone(),speed:Math.max(42,speed*.86,len/2.6)};geo.livre=true;return}
      }
      if(into>18&&Math.abs(h.ny)<.55)estado.impulso=into
      if(into>0){v.x+=h.nx*into;v.y+=h.ny*into;v.z+=h.nz*into}
      if(h.ny>.6)return h
    }
    return null
  }
  // One tick; true while the body flies.
  function step(dt,input,yaw,pitch,power,standing){
    depois-=dt;folga-=dt
    if(depois<=0&&!passa)geo.livre=false
    const k=power.fly
    if(!on){
      // Off the ground on the great button, or in the air on jump.
      held=input.jump?held+dt:0
      if(input.voa&&!input.dive){entra();if(standing){v.y=Math.max(v.y,17);p.y+=.06;estado.saltou=true}}
      else if(!standing&&(input.jumpDown&&action.age>.08||held>.30))entra()
      if(!on)return false
      action.mode='air';action.age=0
    }
    if(passa){
      const go=Math.min(passa.left,passa.speed*dt)
      p.addScaledVector(passa.dir,go);v.copy(passa.dir).multiplyScalar(passa.speed);passa.left-=go
      // The street is no solid: what is flown through never leads under it.
      const rua=feet.street(p.x,p.z)+.05;if(p.y<rua){p.y=rua;passa.dir.y=0;passa.dir.normalize();v.y=0}
      ctx.quebra?.dentro(p,passa.dir,go)
      if(passa.left<=1e-3){ctx.quebra?.saiu(at.copy(p).setY(p.y+.9),passa.dir,passa.speed);passa=null;depois=.32}
      turbo=1;return true
    }
    quer=!!input.voa;empurra=Math.max(0,empurra-dt)
    turbo+=((input.voa?1:0)-turbo)*Math.min(1,dt*(input.voa?5:3))
    const x=input.x||0,y=input.y||0,push=Math.hypot(x,y),[meio,folgado]=input.locked?[.16,.03]:[.34,.17],d=pitch-meio,tilt=input.jump&&p.y>SOLO+110?0:clamp(-Math.sign(d)*Math.max(0,Math.abs(d)-folgado)*1.4,-1.25,1.25),c=Math.cos(tilt)
    const fx=-Math.sin(yaw),fz=-Math.cos(yaw)
    // With no stick, flat out still goes where the view looks.
    const f=input.voa&&push<.2?1:y,s=input.voa&&push<.2?0:x
    wish.set(fx*f*c-fz*s,Math.sin(tilt)*f*(push>.2||input.voa?1:0),fz*f*c+fx*s)
    if(input.jump)wish.y+=.9
    if(input.dive)wish.y-=1.1
    if(wish.length()>1)wish.normalize()
    // Up there everything is far apart, and they go accordingly: the higher
    // the faster, on the way up and on the way down. Held, the climb gathers.
    const livre=!!ctx.ceu&&!!ctx.subiu&&!ctx.juntos?.(),teto=livre?TOPO+SOLO:ctx.teto?ctx.teto(p):k.teto,h=p.y-SOLO,alem=livre?clamp((h-120)/88,0,28):0
    arranca=input.jump||input.dive?Math.min(1,arranca+dt*.9):Math.max(0,arranca-dt*3)
    const base=k.go+(k.fast-k.go)*turbo,top=livre&&h>30?Math.max(base,k.go+(k.fast*.90-k.go)*arranca):base
    wish.x*=top*(1+.22*Math.min(alem,9));wish.z*=top*(1+.22*Math.min(alem,9));wish.y*=top*(1+alem)
    v.lerp(wish,1-Math.exp(-dt*(wish.lengthSq()>1?3.2+2*turbo:4.2+Math.min(alem,6)*.5)))
    // The edges of the place, and its ceiling.
    for(const [axis,limit,sign] of ctx.edges??[]){const room=(p[axis]-limit)*sign;if(room<26&&v[axis]*sign<0)v[axis]*=clamp(room/26,0,1);if(room<0)v[axis]=sign*4}
    if(p.y>teto&&v.y>0)v.y*=clamp(1-(p.y-teto)/30,0,1)
    // Still asking for up at the very top of the sky: out of it (espaco/).
    if(ctx.subiu){
      alto=p.y>teto-(livre?140:30)&&wish.y>top*.2?alto+dt:Math.min(alto,0)
      if(alto>(livre?.02:.35)){alto=-2;ctx.subiu({voando:true})}
      if(h>330&&v.y>3&&!avisou){avisou=true;ctx.quaseLa?.()}else if(h<120)avisou=false
    }
    // Never into the ground by the way: only when asked down.
    const floor=feet.below(p.x,p.y+.5,p.z,7),gap=floor?p.y-floor.y:9
    if(!input.dive&&folga<=0&&gap<1.3&&v.y<1.2&&v.length()>5)v.y+=(1.3-gap)*14*dt+Math.max(0,-v.y)*Math.min(1,10*dt)
    const ax=p.x,ay=p.y,az=p.z;let met=anda(dt)
    const laje=!passa&&geo.pousa?.(ax,ay,az,p.x,p.y,p.z);if(laje){if(v.y<-34)estado.caiu=-v.y;p.set(laje.x,laje.y,laje.z);v.y=Math.max(0,v.y);met??=laje}
    // Nor does any speed carry them through it, however far one tick takes them.
    const rua=feet.street(p.x,p.z);if(p.y<rua){if(v.y<-34)estado.caiu=-v.y;p.y=rua;v.y=Math.max(0,v.y)}
    const under=feet.below(p.x,p.y+.6,p.z,.75)
    if(under&&p.y<=under.y+.05||met){
      if(under)p.y=Math.max(p.y,under.y)
      if(folga<=0&&(input.dive||v.length()<3&&!input.voa)){on=false;turbo=0;v.y=Math.min(v.y,-3);return false}
      v.y=Math.max(0,v.y)
    }
    if(waterAt?.(p.x,p.z)&&p.y<AGUA){p.y=AGUA;v.y=Math.max(0,v.y);action.rente=true}else action.rente=false
    {const q=clamp((p.y-SOLO-70)/70,0,1)*clamp((-v.y-14)/20,0,1)*clamp(1-Math.hypot(v.x,v.z)/Math.max(1,-v.y*.7),0,1);deita+=(q-deita)*Math.min(1,dt*5);if(deita>.01){plana.set(fx*44,-5,fz*44).lerp(at.copy(v).clampLength(0,60),1-deita);estado.ar=plana}else estado.ar=null}
    const going=Math.atan2(v.x,v.z);let turn=going-last;turn=Math.atan2(Math.sin(turn),Math.cos(turn));last=going
    const fast=Math.hypot(v.x,v.z)
    bank+=((fast>7?clamp(turn/dt*.32,-1,1):0)-bank)*Math.min(1,dt*6)
    return true
  }
  estado.step=step
  return estado
}
