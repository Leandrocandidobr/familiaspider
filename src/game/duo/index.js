// Two at one screen: a second hero with a motor, a view, a rope and suits of
// their own, in the same city, against the same robots. Each has a half of
// the picture.
import {PerspectiveCamera,Vector3} from 'three'
import {createMotor} from '../motor.js'
import {createLens} from '../camera.js'
import {createFiber} from '../fiber.js'
import {powers} from '../powers/index.js'
import {brawl} from '../brawl/index.js'

// Farther apart than this, the second is brought to the first's side: the
// streamed city stands in full only round the first.
const LEASH=240
export function duo(first,{id,model,look,input,standoff}){
  const {scene,u,camera,beat}=first
  // Their own place for what a module keeps on the stage for "the" hero.
  const ctx=Object.create(first.ctx)
  const actor=first.build(id,model,look)
  scene.add(actor.root)
  ctx.actor=actor
  const eye=new PerspectiveCamera(camera.fov,camera.aspect,camera.near,camera.far)
  ctx.camera=eye
  const motor=createMotor(ctx)
  ctx.action=motor.action
  const lens=createLens(eye,motor,ctx),fiber=createFiber(ctx)
  const store={getItem:k=>localStorage.getItem(k.replace('pulso-roupa','pulso-roupa-2')),setItem:(k,v)=>localStorage.setItem(k.replace('pulso-roupa','pulso-roupa-2'),v)}
  const suit=powers(ctx,motor,{actor:()=>actor,storage:()=>store})
  // No buttons for suits here: the pad's Left and Right change them.
  const list=suit.list;suit.list=null
  const fight=brawl(ctx,motor,{actor:()=>actor,suit,host:first.fight,sound:play=>ctx.brawlSound?.(play),feel:h=>input.rumble?.(h)})
  suit.list=list
  first.fight.guests.push(fight)
  suit.vestir=first.suit.vestir
  suit.wear(suit.id,true)
  const names={corda:'Original',forte:'Shape',veloz:'Apressadinho',covid:'Covid',voador:'Capitão Sol'}
  let hush=true
  suit.onchange?.(now=>{if(!hush)fight.tell('Roupa: '+(names[now.id]??now.id),1.6)});hush=false
  let clock=0,ready=false

  function beside(){
    // The nearest clear spot by the first, on what they stand on.
    const p=first.motor.position,a=first.motor.yaw,out=new Vector3().copy(p)
    for(const r of [1.5,2.2,3.2])for(const k of [1.57,-1.57,2.4,-2.4,3.14,.6,-.6,0]){
      const x=p.x+r*Math.sin(a+k),z=p.z+r*Math.cos(a+k),under=first.motor.below(x,p.y+1,z,2.4)
      if(under&&first.motor.clear(x,under.y+.02,z))return out.set(x,under.y+.03,z)
    }
    return out
  }
  function reset(t=clock){
    clock=t
    motor.reset(beside().toArray(),first.motor.yaw,t)
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,0))
    lens.reset({yaw:first.lens.yaw,pitch:Math.min(.25,first.lens.pitch),zoom:6.2})
    fiber.reset();fight.reset();suit.reset()
    animate(true);ready=true
  }
  function animate(now=false){
    actor.root.rotation.y=motor.yaw
    motor.limits.gather(motor.position)
    actor.limits=motor.limits
    actor.blow=now?null:fight.pose();fight.foco?.(actor)
    actor.update(clock,now?0:beat,motor.runSpeed,now,motor.action)
    fiber.step(clock,now?0:beat,motor,actor,eye)
  }
  function step(t){
    clock=t
    if(!ready)reset(t)
    const {move,look}=input.read(beat)
    if(input.took('left'))suit.turn(-1)
    if(input.took('right'))suit.turn(1)
    if(input.took('hero'))ctx.nextHero?.()
    lens.look(look)
    motor.step(t,beat,move,lens.yaw,lens.pitch)
    if(motor.action.swivel)lens.look({dx:motor.action.swivel})
    fight.step(beat,move,lens.yaw)
    const round=fight.turn(lens.yaw,beat,!!(look.dx||look.dy));if(round)lens.look({dx:round})
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,beat))
    lens.update(beat,move,actor.root.position,null)
    suit.step(beat)
    animate()
    if(motor.position.distanceTo(first.motor.position)>LEASH||input.took('call'))reset(t)
  }
  // Both halves. The one camera everything was built round looks for each in turn.
  const kept={position:new Vector3(),q:camera.quaternion.clone(),fov:0}
  function render(t,dt,hide){
    const stage=first.ctx
    first.view(dt,hide)
    stage.half(0)
    stage.render(t,dt,first.motor.position,first.actor)
    kept.position.copy(camera.position);kept.q.copy(camera.quaternion);kept.fov=camera.fov
    camera.position.copy(eye.position);camera.quaternion.copy(eye.quaternion);camera.fov=eye.fov
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
    u.focus.value=lens.focus;u.vision.value=lens.flight
    // What turns to face the eye turns again for this one.
    first.fight.draw(0,camera,first.actor,hide,true);first.suit.draw(0,camera,first.actor)
    fight.draw(dt,camera,actor,hide);suit.draw(dt,camera,actor)
    stage.actor=actor
    stage.half(1)
    stage.render(t,0,first.motor.position,actor)
    stage.actor=first.actor
    camera.position.copy(kept.position);camera.quaternion.copy(kept.q);camera.fov=kept.fov
    camera.updateProjectionMatrix();camera.updateMatrixWorld()
  }
  first.ctx.halve(true)
  document.body.classList.add('duo')
  function dispose(){
    const i=first.fight.guests.indexOf(fight);if(i>=0)first.fight.guests.splice(i,1)
    scene.remove(actor.root);fight.dispose();suit.dispose?.();fiber.reset()
    first.ctx.halve(false);document.body.classList.remove('duo')
  }
  // Back where the one before stood, as someone else.
  function place(at,yaw,[turn,pitch],t){reset(t);motor.reset(at,yaw,clock);actor.root.position.copy(motor.position);lens.reset({yaw:turn,pitch,zoom:6.2});animate(true)}
  return {place,step,render,reset,dispose,motor,lens,fight,suit,actor,input,id}
}
