import {quebra} from './quebra/index.js'
import {sounds as sons} from './brawl/sounds.js'
import {tecido} from '../player/capa.js'
import {mapName} from '../map.js'
import {makePlayer} from '../player/index.js'
import {away} from '../player/cut.js'
import {onSigns} from '../player/signs.js'
import {createMotor} from './motor.js'
import {createLens} from './camera.js'
import {createFiber} from './fiber.js'
import {createRoutes} from './routes.js'
import {ends} from './dances.js'
import {canyon} from '../render/canyon.js'
import {brawl} from './brawl/index.js'
import {weather} from './weather.js'
import {powers} from './powers/index.js'
import {duo as duoOf} from './duo/index.js'
import {doors} from '../places/doors.js'
import {arrival,island} from '../map.js'

export const beat=1/60

// `first` is who plays from the start, {id,asset,look}, when it is not Rook.
export function play(ctx,asset,first){
  const {scene,u,camera}=ctx
  tecido(ctx)
  // Each person is built once, when first chosen, and kept for a change back.
  const cast=new Map()
  const build=(id,model,look,sewn=null)=>{
    if(!cast.has(id))cast.set(id,makePlayer(model,u,look,sewn))
    return cast.get(id)
  }
  // The same, with the costly cutting done in a worker first (player/cut.js):
  // for others in the city, made while the game plays. Anyone chosen in the
  // meantime is built at once, as before, and kept.
  const others=new Set()
  const later=async(id,model,look)=>{
    if(!cast.has(id)){
      const sewn=look?.pacote?null:await away(model||asset,id)
      if(!cast.has(id))others.add(id)
      return build(id,model||asset,look,sewn)
    }
    return cast.get(id)
  }
  // Those built only for the others, let go when they are gone: out of the
  // GPU, and out of memory too but for Rook, whose model is the city's
  // own and cannot be cut again. Says who was let go, to be fetched again
  // if they are chosen.
  const textures=material=>new Set(Object.values(material?.uniforms??{}).map(u=>u?.value).filter(v=>v?.isTexture))
  function uncast(){
    const gone=[]
    for(const id of others){
      const made=cast.get(id)
      if(!made||made===actor)continue
      const body=made.root.getObjectByProperty('isSkinnedMesh',true)
      body?.geometry.dispose()
      if(id==='rook')continue
      others.delete(id)
      // Its paint, cloth and bones are its own; a texture the player is
      // drawn with too is left.
      const kept=textures(actor.root.getObjectByProperty('isSkinnedMesh',true)?.material)
      for(const texture of textures(body?.material))if(!kept.has(texture))texture.dispose()
      body?.skeleton.dispose()
      body?.customDepthMaterial?.dispose()
      body?.material.dispose()
      cast.delete(id)
      gone.push(id)
    }
    return gone
  }
  let playing=first?.id||'rook'
  let actor=build(playing,first?.asset||asset,first?.look)
  scene.add(actor.root)
  // The great ones wait at their own places (brawl/chefoes.js).
  if(mapName==='manhattan'&&!ctx.mundo)ctx.chefes??=[{id:'sucata',at:[2094.5,12,1868],raio:30}]
  const motor=createMotor(ctx)
  ctx.actor=actor
  ctx.action=motor.action
  const lens=createLens(camera,motor,ctx)
  const fiber=createFiber(ctx)
  // The city's race, or a course a player made in its place (course below).
  const own=createRoutes(ctx)
  let routes=own
  // The hour and the rain. Off in a capture build, whose pictures are of the
  // sunset, until it asks for them.
  // Another world (cosmos/) has an air of its own, and nothing there comes down.
  const sky=ctx.clima??weather(ctx,{sound:play=>ctx.brawlSound?.(play)})
  if(typeof __CAPTURE__!=='undefined'&&__CAPTURE__){sky.set({sky:'tarde',rain:'nao'});globalThis.sky=sky}
  // What each suit can do (powers/).
  const suit=powers(ctx,motor,{actor:()=>actor})
  // Robots to fight, and people in the street.
  const fight=brawl(ctx,motor,{actor:()=>actor,suit,sound:play=>ctx.brawlSound?.(play),feel:heavy=>ctx.brawlFeel?.(heavy),mission:()=>ctx.alianca?.ocupado?ctx.alianca.alvo():(ctx.missao?.state&&ctx.missao.state!=='livre'?ctx.missao.alvo():null)??(routes.state==='run'?routes.target:null)})
  if(typeof __CAPTURE__!=='undefined'&&__CAPTURE__)globalThis.fight=fight
  // The city knocked about (quebra/).
  ctx.segundo=()=>second?.motor.position
  const herois=()=>[game_(motor),...(second?[game_(second.motor)]:[])]
  const game_=m=>({p:m.position,solta(){if(m.action.mode==='ground'||m.action.wall)m.fling(m.velocity.x*.3,2,m.velocity.z*.3)},
    fora(P){for(let r=1;r<9;r++){const x=P.x+Math.sin(P.yaw)*(P.d/2+r),z=P.z+Math.cos(P.yaw)*(P.d/2+r);if(m.clear(x,-19.1,z)){m.position.set(x,-19.1,z);return}}m.position.y=-19.2+P.alto+1}})
  const obras=ctx.arena||ctx.mundo?null:quebra({ctx,motor,mapa:mapName,toca:play=>ctx.brawlSound?.(play),sente:h=>ctx.brawlFeel?.(h),lenta:s=>fight.devagar(s),raios:(at,dir,size)=>{if(dir)for(let i=0;i<3;i++)suit.ring(at.clone().addScaledVector(dir,i*2.4),2.2+i,.35+.08*i,[1.6,1.4,1.1],false,dir);else suit.ring(at,size,1.6,[1.8,1.4,.4])}})
  // Out of Manhattan to the smaller places, and back out of the same door.
  const ways=island&&!ctx.mundo&&typeof document!=='undefined'?doors(ctx,motor):null
  let came=island&&!ctx.mundo?arrival():null
  let bum=false
  const shade=canyon(ctx.towers??ctx.shapes,ctx.canyon)
  const standoff=onSigns(ctx)
  const state={paused:false,paint:true,night:false,summit:false}
  let frame=0,t=0,twilight=0,origin=0

  function animate(first=false){
    const p=motor.position
    const wind=.50+Math.sin(t*.97+.052*p.x)*.13+Math.cos(t*1.59+.037*p.z)*.09
    u.time.value=t
    u.wind.value=Math.min(1,wind+.28*lens.flight+.118*Math.sin(2.19*t))
    u.focus.value=lens.focus
    u.vision.value=lens.flight
    const key=shade(p,motor.velocity,first?0:beat)
    const phase=Math.max(twilight*twilight*(3-2*twilight),sky.now.night)
    u.dusk.value=phase
    u.night.value=phase+(1-phase)*key*(1-.62*sky.now.day)
    u.mist.value.z=sky.now.day*(1-phase)
    u.mist.value.w=sky.now.rain*(1-(ctx.casa?.abrigo??0))
    actor.root.rotation.y=motor.yaw
    // The solids the drawn figure may not enter, as the motor sees them now.
    motor.limits.gather(p)
    actor.limits=motor.limits
    actor.blow=first?null:ctx.esquadrao?.pose()??ctx.carro?.pose()??ctx.casa?.pose()??ctx.alianca?.pose()??fight.pose();fight.foco?.(actor)
    const ar=motor.trilho?motor.trilho.ar:motor.voo?.on?motor.voo.ar:null
    actor.update(t,first?0:beat,motor.runSpeed,first,ar?{...motor.action,velocity:motor.velocity.clone().copy(ar)}:motor.action)
    if(!first&&Math.abs(p.y)<3.1&&actor.feet.contact)
      ctx.footfall?.(actor.feet,Math.min(1.,.3+motor.runSpeed*.113),t)
    fiber.step(t,first?0:beat,motor,actor,camera)
  }

  function reset({position,heading,view,start=0,scoreTime=start}={}){
    state.summit=false
    t=origin=start
    ctx.scoreOffset=scoreTime-start
    ctx.cut?.()
    frame=0
    twilight=+state.night
    routes.reset()
    motor.reset(position,heading,start)
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,0))
    lens.reset(view)
    fiber.reset()
    fight.reset()
    suit.reset()
    animate(true)
    second?.reset(t)
  }

  // Put down somewhere else in the same place, everything else going on.
  function leva({position,heading=motor.yaw,view}){
    motor.reset(position,heading,t)
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,0));actor.root.rotation.y=motor.yaw
    lens.reset(view);fiber.reset();animate(true)
  }

  function step(input,look){
    if(state.paused)return
    t=origin+(++frame)*beat
    // What the hands ask, for whoever else has to know (cosmos/mergulho.js).
    ctx.entrada=input
    // At the stick of the ship (cosmos/cidade.js) the look goes round its seat.
    if(ctx.nave?.dentro){ctx.nave.olha(look);look={dx:0,dy:0,zoom:0,span:look?.span??1}}
    if(ctx.carro?.dentro){ctx.carro.olha(look);look={dx:0,dy:0,zoom:0,span:look?.span??1}}
    lens.look(look)
    if(look?.locked)input.locked=true
    // Something great going on in the city (game/maremoto): it moves first, for
    // whoever stands on it; while it is shown, the hero waits.
    ctx.evento?.passo(beat,input);if(ctx.evento?.mudo)input={x:0,y:0,quiet:true}
    // Dancing: any move, jump or swing ends it; the glide moves her back.
    if(actor.dancing){
      if(ends(input))actor.toggleDance()
      else {
        // On the spot while a race waits or runs: no dance moves her there.
        if(routes.state==='idle')input.glide=actor.travel
        // After each spin she faces the way she came: the next glide goes back.
        motor.yaw+=actor.flipDance()
      }
    }
    // Sat down, or in a lift (game/casa), the body stays where it is.
    // At the wheel (cosmos/rodas.js) it goes where the car does, and the look goes round that.
    const roda=ctx.esquadrao?.passo(beat,input,look)||ctx.carro?.passo(beat,input,look,t),quieto=roda||ctx.casa?.step(beat,input)
    if(quieto)input={...input,x:0,y:0,hit:false,cord:false,quiet:true}
    else motor.step(t,beat,input,lens.yaw,lens.pitch)
    if(ctx.nave?.dentro)input=ctx.nave.quieto
    // A thrown corner swing asks the view to come round with it.
    if(motor.action.swivel)lens.look({dx:motor.action.swivel,locked:look?.locked})
    fight.step(beat,state.summit&&ctx.summit&&motor.position.y>ctx.summit.position[1]-6?{...input,quiet:true}:input,lens.yaw)
    lens.soco=fight.soco??0
    lens.longe+=((fight.chefao?.on&&fight.chefao.mode!=='fim'?1:ctx.evento?.longe??ctx.ceu?.longe??0)-lens.longe)*Math.min(1,1.8*beat)
    lens.aberto+=((ctx.evento?.aberto??0)-lens.aberto)*Math.min(1,1.6*beat);lens.ergue=ctx.evento?.ergue??null;lens.alto=ctx.evento?.alto??0
    const round=fight.turn(lens.yaw,beat,!!(look?.dx||look?.dy))
    if(round)lens.look({dx:round,locked:look?.locked})
    // Climbing the face of an awning can carry the body well away
    // from the wall. The view and the rig must share that displacement.
    actor.root.position.copy(motor.position).add(standoff(motor.position,motor.action,beat))
    lens.update(beat,input,actor.root.position,routes.target??ctx.evento?.marca)
    routes.step(t,beat,motor,input)
    twilight+=Math.min(beat,Math.max(-beat,+state.night-twilight))
    suit.step(beat)
    obras?.step(beat,herois)
    // Through the sound of it, once each time.
    {const f=motor.voo,q=motor.velocity.length();if(f?.on&&q>60&&!bum){bum=true;const d=motor.velocity.clone().normalize();suit.ring(motor.position.clone().setY(motor.position.y+.9),4.6,.5,[1.7,1.8,2],false,d);ctx.brawlSound?.(sons.estrondo())}if(bum&&q<40)bum=false}
    if(ways)ways(beat,input);else ctx.portals?.step(beat,motor.position)
    sky.step(beat)
    animate()
    second?.step(t,beat)
  }

  function listen(){
    const {x,y,z}=motor.position
    const {mode,age,hand,tension,impact}=motor.action
    return {t,scoreTime:t+ctx.scoreOffset,x,y,z,yaw:lens.yaw,wind:u.wind.value,foot:actor.feet.contact,
      paused:state.paused,speed:mode==='ground'||mode==='land'||mode==='swim'?motor.runSpeed:motor.velocity.length(),
      mode,age,hand,tension,impact,vy:motor.velocity.y,act:actor.feet.act,peak:actor.pace.peak,
      corners:(motor.action.cornerLeft?1:0)|(motor.action.cornerRight?2:0),
      water:motor.action.water,splash:motor.action.splash,
      immersion:motor.action.immersion,splashAge:motor.action.splashAge,stroke:actor.feet.stroke??0,
      crossing:ctx.crossing===true,borough:ctx.borough===true,placed:ctx.placedSounds!==false,
      mark:routes.mark}
  }

  function render(dt,hide=false){
    u.paint.value=+state.paint
    ctx.evento?.draw(dt,camera)
    if(second)return second.render(t,dt,hide)
    const volta=ctx.evento?.filma(camera,dt),deLa=ctx.esquadrao?.filma(camera,dt)??ctx.nave?.filma(camera,dt)??ctx.carro?.filma(camera,dt)
    routes.draw(camera,{paused:state.paused,hide})
    fight.draw(dt,camera,actor,state.paused||hide)
    suit.draw(dt,camera,actor);obras?.draw()
    sky.draw(motor.velocity)
    ctx.render(t,dt,motor.position,actor)
    volta?.();deLa?.()
    routes.painted(dt,ctx.canvas)
  }

  // The second player at the same screen (duo/).
  let second=null
  const pair={ctx,scene,u,camera,motor,lens,fight,suit,sky,get actor(){return actor},get routes(){return routes},build,beat,
    view(dt,hide){routes.draw(camera,{paused:state.paused,hide});fight.draw(dt,camera,actor,state.paused||hide);suit.draw(dt,camera,actor);obras?.draw();sky.draw(motor.velocity);u.focus.value=lens.focus;u.vision.value=lens.flight}}
  function join(id,model,look,input){if(second)return second;second=duoOf(pair,{id,model:model||asset,look,input,standoff:onSigns(ctx)});return second}
  function part(){second?.dispose();second=null}
  // The race starts from the summit: the clock starts on leaving the roof.
  function summit(){
    if(came?.position){
      const [x,,z]=came.position,y=motor.below(x,120,z,140)?.y
      came=null
      if(y!=null){reset({position:[x,y+.05,z],heading:Math.PI,start:t,view:{yaw:.9,pitch:.1,zoom:6}});return}
    }
    // Look out toward the river, down at the first sphere. Keep Rook
    // aligned with forward input.
    const yaw=ctx.summit?.yaw??0
    reset({position:ctx.summit?.position??[94,460,294],heading:Math.PI+yaw,start:t,
      view:ctx.portals?{yaw:ctx.summit?.look??yaw,pitch:.08,zoom:6.6}:{yaw,pitch:.85,zoom:6.10}})
    state.summit=true
  }

  // Someone else takes the same place, pose and outfit. Without a model,
  // Rook from the scene pack.
  function swap(id,model,look){
    const next=build(id,model||asset,look)
    if(next===actor)return next
    // The one who leaves stops dancing, so they do not resume on return.
    if(actor.dancing)actor.toggleDance()
    next.root.position.copy(actor.root.position)
    next.root.rotation.copy(actor.root.rotation)
    next.wear(actor.outfit)
    scene.remove(actor.root)
    scene.add(next.root)
    actor=ctx.actor=next
    suit.dress(next)
    playing=id
    // The offline capture build measures whoever plays.
    if(typeof __CAPTURE__!=='undefined'&&__CAPTURE__)globalThis.rook=next
    animate(true)
    return next
  }

  // Race a course a player made (courses/) in place of the city's, or with
  // none the city's again. `race` and what the game reports stay the city's.
  function course(other){
    if((other||own)===routes)return
    routes.draw(camera,{hide:true})
    routes=other||own
  }

  reset()
  // A person built as the player is, without playing them: for others
  // drawn as the game's own character. The same one when they do play.
  const castOf=(id,model,look)=>build(id,model||asset,look)
  return {leva,join,part,get second(){return second},fight,sky,suit,lens,get actor(){return actor},get playing(){return playing},swap,cast:castOf,castLater:later,uncast,motor,step,render,reset,summit,state,listen,race:own,web:fiber.dye,
    course,get routes(){return routes},get t(){return t},get challengeOn(){return own.active},get finished(){return own.finished}}
}
