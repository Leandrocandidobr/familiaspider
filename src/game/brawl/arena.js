// The arena: five waves of Santas with the virus, then the great one, who
// comes up through the floor (noel.js); he is cured, and the way out opens.
// Everything is made easy on purpose: the heroes cannot lose, only be sent
// flying for a moment.
import * as T from 'three'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
import {noelzao} from './noel.js'
import {fala} from '../ui/fala.js'
import {premiar} from '../roupas.js'
const ROUNDS=[5,6,7,8,10].map(n=>Array(n).fill('noel'))
const SAY=['Papais Noéis com covid! Derrube todos!','Tem mais vindo!','Eles estão bravos!','Quase lá!','Última onda!']
const BOSS=70

export function arena(all){
  const {prey,ctx,motor,options,page,foes,state,suit,recruit,play,tell,flash,pop,harm}=all
  const alive=f=>f.mode!=='gone'&&f.mode!=='tied',middle=(f,out)=>out.copy(f.p).setY(f.p.y+.95*f.size)
  const spots=ctx.arena.spots,a=V(),b=V(),d=V()
  let round=-1,wait=3.2,boss=null,bar=null,called=0,over=false,t=0,puffs=0
  state.arena=true
  if(page){
    bar=document.createElement('div');bar.className='boss';bar.hidden=true
    bar.innerHTML='<b>Papai Noel Covid</b><span><i></i></span>';page.append(bar)
  }
  function open(at,kind){
    suit.ring(at.clone().setY(at.y+.08),2.2,.45,[.5,1.1,1.5]);suit.ring(at.clone().setY(at.y+1),1.6,.4,[.5,1.1,1.5],true)
    recruit(kind==='voador'?at.clone().setY(at.y+4):at,null,kind==='noel'&&Math.random()<.16,kind)
  }
  function enter(kinds){
    // The openings nearest the hero, but not on top of them.
    const q=motor.position,free=spots.map(([x,z])=>{const under=motor.below(x,motor.street(x,z)+1.4,z,2.2);return under&&V(x,under.y,z)})
      .filter(p=>p&&p.distanceTo(q)>4.5&&motor.clear(p.x,p.y+.02,p.z)).sort((m,n)=>m.distanceTo(q)-n.distanceTo(q))
    kinds.forEach((kind,i)=>free.length&&open(free[i%Math.min(free.length,kinds.length+1)].clone().add(V((i%3-1)*.4,0,(i%2)*.5)),kind))
  }
  let santa=null
  const giant=()=>santa??=noelzao(ctx,{motor,suit,play,tell,flash,pop,feel:h=>options.feel?.(h),heroes:()=>all.heroes(),call:n=>enter(Array(n).fill('noel')),won:thanks,rede:all.rede,
    seen(k){if(bar)bar.querySelector('i').style.width=(100*k).toFixed(1)+'%'}})
  let segue=false,dita=-1
  function crown(){
    const [x,z]=ctx.arena.throne,y=motor.below(x,motor.street(x,z)+1.4,z,2.2)?.y??motor.street(x,z)
    ctx.arena.abrir?.(x,z,y);giant().start(x,y,z);boss=santa
    for(const f of santa.foes)if(!foes.includes(f))foes.push(f)
    // No one stands where he comes out.
    for(const h of all.heroes()){d.subVectors(h.motor.position,V(x,y,z)).setY(0);const far=d.length();if(far<4.6){d.normalize();if(!far)d.set(0,0,1);h.motor.fling(d.x*13,8,d.z*13)}}
    if(bar)bar.hidden=false
    ctx.olha?.(x,z,-.04,8)
  }
  // Cured: he says so, and gives what he has.
  function thanks(){
    over=true;wait=.2;if(bar)bar.hidden=true
    for(const f of foes)if(!f.giant&&alive(f)){f.mode='gone';f.age=0}
    boss??=santa;play('cheer');play('sinos');ctx.jukebox?.festa?.();ctx.nevar?.(70);tell('VOCÊS SALVARAM O NATAL!',5);{const [x,z]=ctx.arena.throne;ctx.olha?.(x,z,-.06,7.5)}
    if(!page)ctx.arena.won?.()
    const nova=premiar('natal')
    if(page)fala('Papai Noel',['Ho ho ho! Muito obrigado, heróis!','Aquele vírus tinha pegado em mim e nos meus ajudantes. Agora estou curado!','Feliz Natal pra toda a família! Trouxe um presente pra vocês.'],{then:Object.assign([{label:'Vestir agora',act:()=>ctx.vestirNatal?.()},{label:'Depois'}],{text:nova?'Roupa de Natal liberada!':'A roupa de Natal já é sua. Quer vestir?'})}).then(()=>ctx.arena.won?.())
  }
  function crownOld(){
    const [x,z]=ctx.arena.throne,y=motor.below(x,motor.street(x,z)+1.4,z,2.2)?.y??motor.street(x,z)
    recruit(V(x,y+9,z),null,true,'chefe')
    boss=foes.at(-1);Object.assign(boss,{boss:true,size:2.5,hp:BOSS,daze:0,slow:0,wait:2.4,turnOf:0,air:true,guard:0})
    if(bar)bar.hidden=false
    tell('REI SUCATA chegou!',3);play('roar');play('alert')
  }
  // The king: walks up, slams the ground, now and then spits embers.
  function rule(f,dt){
    if(f.giant)return
    f.age+=dt;f.fresh-=dt;f.slow=Math.max(0,f.slow-dt);f.free=0;f.wraps=0
    const hunted=prey(f.p),q=hunted.motor.position,ground=motor.below(f.p.x,f.p.y+2,f.p.z,60)?.y??motor.street(f.p.x,f.p.z)
    f.v.y=f.air?f.v.y-24*dt:0;f.p.y+=f.v.y*dt
    if(f.p.y<=ground+.01){
      if(f.air&&f.v.y<-8){suit.ring(V(f.p.x,ground+.1,f.p.z),6.5,.5,[2.2,1.2,.4]);suit.shatter(V(f.p.x,ground,f.p.z),14,8,ground);play('quake')}
      f.p.y=ground;f.air=false;f.v.y=0
    }
    d.subVectors(q,f.p).setY(0);const flat=d.length();d.normalize()
    const e=Math.atan2(Math.sin(Math.atan2(d.x,d.z)-f.yaw),Math.cos(Math.atan2(d.x,d.z)-f.yaw))
    f.v.x=f.v.z=0
    if(f.mode==='reel'){if(f.age>f.wait){f.mode='stand';f.wait=.9}return}
    if(f.mode!=='punch')f.yaw+=e*Math.min(1,(f.slow?1.4:3.4)*dt)
    if(f.mode==='stand'){
      f.wait-=dt*(f.slow?.4:1)
      if(flat>2.9&&!f.air){
        const v=f.slow?1.2:3.1
        a.copy(f.p).setY(f.p.y+3.2);b.copy(a).addScaledVector(d,v*dt+1.3)
        if(motor.geo.cast(a,b,.7,false)>1.25){f.v.copy(d).multiplyScalar(v);f.p.addScaledVector(d,v*dt)}
        else{// Round whatever stands in the way.
          b.set(-d.z,0,d.x).multiplyScalar(f.flip);a.copy(f.p).setY(f.p.y+3.2);const c=a.clone().addScaledVector(b,1.6)
          if(motor.geo.cast(a,c,.7,false)>1.5){f.v.copy(b).multiplyScalar(v);f.p.addScaledVector(b,v*dt)}else f.flip*=-1}
      }
      if(f.wait<=0&&(flat<4.6||f.turnOf%3===2)){f.mode='wind';f.age=0;f.far=flat>=4.6;play('alert')}
      else if(f.wait<-3){f.mode='wind';f.age=0;f.far=true;play('alert')}
    }else if(f.mode==='wind'&&f.age>1.05){
      f.mode='punch';f.age=0;f.turnOf++
      if(f.far){
        middle(f,a);a.addScaledVector(d,1.1)
        for(let i=-1;i<=1;i++){b.copy(q).setY(q.y+1).sub(a).normalize().applyAxisAngle(V(0,1,0),i*.2);all.sparks.push({p:a.clone(),v:b.clone().multiplyScalar(9.5),age:0})}
        play('zap');play('boom',.35)
      }else{
        const at=V(f.p.x,f.p.y,f.p.z).addScaledVector(d,1.9)
        suit.ring(at.clone().setY(at.y+.1),5,.45,[2.4,1.1,.35]);suit.shatter(at,12,7,f.p.y);play('quake');options.feel?.(true)
        for(const h of all.heroes())if(h.motor.position.distanceTo(at)<4.2&&h.motor.position.y<f.p.y+1.4)h.harm(8.5,d.clone())
      }
    }else if(f.mode==='punch'&&f.age>.75){f.mode='stand';f.wait=1.5+1.1*Math.random()}
  }
  function wounded(f){
    const left=Math.max(0,f.hp/BOSS)
    if(bar)bar.querySelector('i').style.width=(100*left).toFixed(1)+'%'
    // Twice he calls for help.
    if(called<(left<.34?2:left<.67?1:0)){called++;tell('Ele chamou ajuda!',1.8);play('alert');enter(called===1?['sucata','sucata']:['voador','sucata','voador'])}
  }
  function step(dt){
    t+=dt
    if(!over)cercar(dt)
    santa?.step(dt)
    if(over){
      // Fireworks over the square.
      if(puffs<14&&(wait-=dt)<=0){puffs++;wait=.35;const [x,z]=spots[puffs%spots.length];suit.ring(V(x,motor.position.y+9+5*Math.random(),z),4,.7,[[2.2,.7,.4],[.5,1.6,2.2],[2.1,1.7,.4],[1.6,.5,2]][puffs%4],true);play('boom',.25)}
      return
    }
    if(boss){if(!santa&&!alive(boss))win();return}
    if(segue)return
    if(foes.some(alive))return
    if((wait-=dt)>0)return
    round++
    if(round<ROUNDS.length){tell(`Onda ${round+1} de ${ROUNDS.length} · ${SAY[round]}`,2.8);play(round%2?'hohoho':'sinos');play('alert');enter(ROUNDS[round]);wait=2.4}
    else crown()
  }
  // Walls that are not seen, round the square and over it.
  const cerca=(ctx.arena.cerca??[]).map(([x,z],i,l)=>{const [X,Z]=l[(i+1)%l.length],n=Math.hypot(X-x,Z-z);return {x,z,nx:-(Z-z)/n,nz:(X-x)/n}})
  let aviso=0
  function segura(p,v,rope){
    let hit=null
    for(const e of cerca){
      const far=(p.x-e.x)*e.nx+(p.z-e.z)*e.nz
      if(far>=.4)continue
      p.x+=e.nx*(.4-far);p.z+=e.nz*(.4-far);const out=v.x*e.nx+v.z*e.nz
      if(out<0){v.x-=e.nx*out*1.25;v.z-=e.nz*out*1.25;if(out<-3)hit=e}
    }
    const lid=motor.street(p.x,p.z)+(ctx.arena.teto??30);if(p.y>lid){p.y=lid;if(v.y>0)v.y=0}
    if(hit&&rope&&aviso<=0){aviso=.5;suit.ring(V(p.x-hit.nx*.5,p.y+1,p.z-hit.nz*.5),1.9,.4,[.5,1.3,1.9],false,V(hit.nx,0,hit.nz));play('swish',.4)}
  }
  function cercar(dt){
    aviso-=dt
    for(const h of all.daqui())segura(h.motor.position,h.motor.velocity,true)
    for(const f of foes)if(!f.giant&&!f.remote)segura(f.p,f.v,false)
  }
  function win(){
    over=true;wait=.2;if(bar)bar.hidden=true
    const p=boss.p.clone();p.y+=2
    for(let i=0;i<3;i++)suit.ring(p,4+3*i,.5+.15*i,[2.6,1.4,.4],i>0);play('boom');play('cheer');flash(p,2)
    for(const f of foes)if(f!==boss&&alive(f)){f.mode='gone';f.age=0}
    tell('VITÓRIA! O portal abriu!',7);ctx.arena.won?.()
  }
  function reset(){if(boss&&!over){santa?.off();for(let i=foes.length-1;i>=0;i--)if(foes[i].giant)foes.splice(i,1);boss=null;called=0;round=ROUNDS.length-1;if(bar){bar.hidden=true;bar.querySelector('i').style.width='100%'}}wait=3}
  // Along with whoever began first: the waves are theirs, and the great one.
  function seguir(x){segue=x;giant();santa.segue=x;if(!x)wait=Math.max(wait,1.5)}
  function ouve(n){if(n>round){round=n;if(n<ROUNDS.length&&n>=0&&n!==dita){dita=n;tell(`Onda ${n+1} de ${ROUNDS.length} · ${SAY[n]}`,2.8);play(n%2?'hohoho':'sinos')}}}
  function gigante(m){
    if(over)return
    if(m&&!giant().on){
      const [x,y,z]=m[0];ctx.arena.abrir?.(x,z,y);round=ROUNDS.length;santa.take(m);boss=santa
      for(const f of santa.foes)if(!foes.includes(f))foes.push(f)
      const me=all.heroes()[0];d.subVectors(me.motor.position,V(x,y,z)).setY(0);if(d.length()<4.6){d.normalize();me.motor.fling(d.x*13,8,d.z*13||9)}
      if(bar)bar.hidden=false;ctx.olha?.(x,z,-.04,8)
    }else if(m||santa?.on)m&&santa.take(m)
  }
  return {seguir,ouve,gigante,get segue(){return segue},step,rule,wounded,reset,get over(){return over},get round(){return round},get boss(){return boss},get santa(){return santa},giant,skip(n){round=n-1;foes.length=0;wait=0},bar(on,k){if(bar){bar.hidden=!on;bar.querySelector('i').style.width=(100*k).toFixed(1)+'%'}},get waves(){return ROUNDS.length}}
}
