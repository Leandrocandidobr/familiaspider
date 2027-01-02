// Playing together: everyone of the family who is in the game, on any phone,
// seen in the city as they are, with their clothes, their mask, their power
// and their blows. Each page moves its own hero and says where they are ten
// times a second (linha.js); here the others are drawn a moment behind, so
// that they move smoothly.
import {Vector3} from 'three'
import {createFiber} from '../fiber.js'
import {makePlayer} from '../../player/index.js'
import {away} from '../../player/cut.js'
import {mandaAntes} from '../../render/aosPoucos.js'
import {linha} from './linha.js'
import {tela} from '../../tela.js'
import {luta} from './luta.js'
import {bicho} from '../bicho/index.js'
import {BICHOS} from '../bicho/lista.js'
import {nick,pronto,ouve} from '../../nick.js'
import './junto.css'

const FIELDS=['mode','age','hand','tension','impact','touchdown','clearance','dive','windup','wetTouch','move','moveAge','hoist','releaseQuality','releaseRise','speed','catchAge','catchSpeed']
const FAST=100,SLOW=450,DELAY=190,GONE=9000,MOST=5
const r2=x=>Math.round(x*100)/100,r3=x=>Math.round(x*1000)/1000
const vec=v=>v?[r2(v.x),r2(v.y),r2(v.z)]:0
export const MAPAS={manhattan:'Manhattan',goiania:'Goiânia',shibuya:'Shibuya',bistro:'Arena',sunset:'Cidade dos Heróis'}

export function junto({ctx,game,word,people,model,who,wear,map,say,travel,houses,onchange=()=>{}}){
  const me=Math.random().toString(36).slice(2,8),born=Date.now()
  const others=new Map(),scene=ctx.scene
  let going=null;try{going=sessionStorage.getItem('familia-ir');sessionStorage.removeItem('familia-ir')}catch{/* No one. */}
  let line=null,seq=0,sent=0,shown='',lastMap=0,stopped=false,count=-1,relays=0
  const layer=document.createElement('div');layer.className='junto-nomes';layer.setAttribute('aria-hidden','true');document.body.append(layer)
  const heroi=id=>people.find(p=>p.id===id)?.name??'Alguém'
  // By their nick; by who they play where an older game sends none.
  const nameOf=o=>o.nick||heroi(o.hero)

  // --- Saying where this one is ------------------------------------------
  function mine(){
    const m=game.motor,a=m.action,act=[]
    for(const f of FIELDS){const v=a[f];act.push(typeof v==='number'?Number.isFinite(v)?r3(v):null:v===true?1:v===false?0:v??null)}
    const b=game.actor.blow??game.fight.pose()
    return {i:me,n:++seq,h:game.playing,w:game.suit.id,d:wear.now(),k:game.actor.mask?.on?1:0,t:ctx.bicho?.id??undefined,
      p:vec(m.position),v:vec(m.velocity),y:r3(m.yaw),s:r2(m.runSpeed??0),a:act,l:vec(a.anchor),x:vec(a.runWall),q:vec(a.wall),
      // Lines in both hands, and the bar they hang from.
      z:a.linhas?[vec(a.linhas[0]),vec(a.linhas[1]),r2(a.sling?.k??0)]:0,j:a.barra?[vec(a.barra.at),vec(a.barra.eixo),r3(a.barra.ang),r2(a.barra.w),a.barra.ponta?1:0]:0,
      b:b?[b.kind,r2(b.u),b.side,vec(b.aim),b.w==null?null:r2(b.w),b.phase==null?null:r2(b.phase),b.tipo??null,b.n??null]:0}
  }
  function speak(now){
    if(!line?.ligada)return
    if(now-lastMap>2500){lastMap=now;line.send('gente',{i:me,h:game.playing,m:map,e:born,a:nick()||undefined})}
    if(![...others.values()].some(o=>o.map===map&&now-o.heard<GONE))return
    const m=game.motor,calm=m.velocity.lengthSq()<.01&&!game.actor.blow&&m.action.mode==='ground'&&!fight.quente
    if(now-sent<(calm?SLOW:FAST))return
    sent=now;const s=mine();s.f=fight.say(now);line.send(map,s)
  }

  // --- Hearing the others ---------------------------------------------------
  function meet(i){
    let o=others.get(i)
    if(!o){
      const tag=document.createElement('div');tag.hidden=true;layer.append(tag)
      o={id:i,tag,hero:null,map:null,heard:0,born:Date.now(),news:[],actor:null,making:false,fiber:null,offset:Infinity,last:0,label:'',
        motor:{position:new Vector3(),velocity:new Vector3(),yaw:0,runSpeed:0,action:{velocity:new Vector3(),anchor:null,runWall:null,wall:null,mode:'ground',age:0,hand:0,touchdown:Infinity,clearance:0,catchAge:Infinity,releaseAge:Infinity}},
        dressed:'',fresh:true}
      others.set(i,o)
    }
    return o
  }
  function hear(channel,m){
    if(stopped||!m||typeof m!=='object'||m.i===me||typeof m.i!=='string'||m.i.length>12)return
    const now=performance.now()
    if(others.size>24&&!others.has(m.i))return
    const o=meet(m.i),was=now-o.heard>GONE
    if(channel==='gente'){
      const moved=o.map!==m.m;o.heard=now;o.map=String(m.m).slice(0,20);o.hero=m.h;o.nick=pronto(m.a);if(Number.isFinite(m.e))o.born=m.e
      if(m.g){drop(o);return}
      if(was)say(nameOf(o)+(o.map===map?' entrou no jogo!':' está online em '+(MAPAS[o.map]??o.map)))
      else if(moved&&o.map===map)say(nameOf(o)+' chegou!')
      if(was)lastMap=0
      return tell()
    }
    if(channel!==map||!Array.isArray(m.p)||!m.p.every(Number.isFinite))return
    if(m.n<=o.last&&o.last-m.n<500)return
    o.last=m.n;o.heard=now;o.map=map;o.hero=m.h
    if(was)tell()
    // The quickest arrivals set the clock; their own seq times are not needed.
    // Come from another place to be with them.
    if(going&&going===m.h&&game.t>.5){going=null;setTimeout(()=>api.ate(o.id),60)}
    o.news.push({at:now,m});while(o.news.length>12)o.news.shift()
    if(m.f)fight.hear(o,m.f)
  }
  function drop(o){
    if(!others.delete(o.id))return
    o.tag.remove();lose(o);fight.left(o)
    say(nameOf(o)+' saiu');tell()
  }
  function lose(o){
    if(o.actor){scene.remove(o.actor.root);o.actor.play?.hold?.()}
    o.fiber?.reset();o.actor=null;o.built=null;o.bicho?.fora();o.bicho=null
  }
  function tell(){const n=[...others.values()].filter(o=>performance.now()-o.heard<GONE).length;if(n!==count){count=n}onchange()}

  // Their figure, built as the player's is, one at a time.
  let building=Promise.resolve()
  function build(o){
    const hero=o.hero
    if(o.making===hero)return
    o.making=hero
    building=building.then(async()=>{
      if(stopped||o.hero!==hero||!others.has(o.id))return
      const p=people.find(x=>x.id===hero)
      if(!p?.look)return
      const [asset,look]=await Promise.all([model(hero),p.look(null,true)])
      const sewn=look.pacote?null:await away(asset,hero)
      if(stopped||o.hero!==hero||!others.has(o.id))return
      const actor=makePlayer(asset,ctx.u,{...look,alheio:true},sewn)
      // Their paintings go to the card before they are seen, one a frame.
      await mandaAntes(ctx,actor.root)
      if(stopped||o.hero!==hero||!others.has(o.id))return
      if(o.actor)scene.remove(o.actor.root)
      o.actor=actor;o.built=hero;o.dressed='';o.fresh=true
      o.fiber??=createFiber(ctx)
      scene.add(actor.root)
    }).catch(e=>console.warn('Junto',e)).finally(()=>{if(o.making===hero)o.making=false})
  }
  function clothe(o,m){
    const key=m.h+m.w+m.d+m.k
    if(o.dressed===key||!o.actor)return
    const was=o.dressed;o.dressed=key
    wear.on(o.actor,m.h,m.w,m.d)
    const mask=o.actor.mask;if(mask&&mask.on!==!!m.k)mask.wear(!!m.k,!was)
  }

  const a=new Vector3(),b=new Vector3(),blow={kind:'',u:0,side:1,aim:new Vector3(),w:1,phase:0}
  // Where the news puts them at `at`: between two, or a little past the last.
  function place(o,at,dt){
    const list=o.news;let i=list.length-1
    while(i>0&&list[i-1].at>at)i--
    const next=list[i],prev=list[Math.max(0,i-1)],m=next.m,mo=o.motor,act=mo.action
    if(!next)return null
    a.fromArray(prev.m.p);b.fromArray(m.p)
    const span=next.at-prev.at,k=span>0?(at-prev.at)/span:1
    // A jump from one place to another is not walked through.
    if(a.distanceTo(b)>45)a.copy(b)
    if(k<=1)a.lerp(b,Math.max(0,k));else a.copy(b).addScaledVector(c.fromArray(m.v),Math.min(.35,(at-next.at)/1000))
    if(o.fresh||mo.position.distanceTo(a)>45){mo.position.copy(a);o.fresh=true}
    else mo.position.lerp(a,1-Math.exp(-22*dt))
    mo.velocity.fromArray(m.v)
    const e=Math.atan2(Math.sin(m.y-mo.yaw),Math.cos(m.y-mo.yaw));mo.yaw+=o.fresh?e:e*(1-Math.exp(-16*dt));mo.runSpeed=m.s
    if(o.shown!==m){
      o.shown=m
      FIELDS.forEach((f,j)=>{const v=m.a[j];act[f]=f==='touchdown'||f==='catchAge'?v??Infinity:f==='dive'||f==='windup'||f==='wetTouch'?!!v:v})
      act.velocity.copy(mo.velocity)
      // One line, one anchor: the rope is thrown again only for another.
      if(!m.l)act.anchor=null;else if(!act.anchor||c.fromArray(m.l).distanceTo(act.anchor)>.6)act.anchor=new Vector3().fromArray(m.l)
      act.runWall=m.x?new Vector3().fromArray(m.x):null;act.wall=m.q?new Vector3().fromArray(m.q):null
    }else{act.age+=dt;if(act.moveAge!=null)act.moveAge+=dt;if(Number.isFinite(act.touchdown))act.touchdown=Math.max(0,act.touchdown-dt)}
    act.linhas=Array.isArray(m.z)?[0,1].map(i=>m.z[i]?new Vector3().fromArray(m.z[i]):null):null;act.sling=act.move==='estilingue'?{on:true,k:m.z?.[2]??0,solto:0}:null
    act.barra=Array.isArray(m.j)?{at:new Vector3().fromArray(m.j[0]||[0,0,0]),eixo:new Vector3().fromArray(m.j[1]||[1,0,0]),ang:+m.j[2]||0,w:+m.j[3]||0,ponta:!!m.j[4]}:null
    if(m.b){
      blow.kind=m.b[0];blow.side=m.b[2];blow.aim.fromArray(m.b[3]||[0,0,1]);blow.w=m.b[4]??undefined;blow.phase=m.b[5]??undefined;blow.tipo=m.b[6]??undefined;blow.n=m.b[7]??undefined
      const p=prev.m.b;blow.u=p&&p[0]===m.b[0]&&p[1]<=m.b[1]&&k<=1?p[1]+(m.b[1]-p[1])*Math.max(0,k):Math.min(1,m.b[1]+Math.max(0,at-next.at)/420)
      o.blow=blow
    }else o.blow=null
    return m
  }
  const c=new Vector3()
  // Their little friend, which goes along with them here as on their own phone.
  function amigo(o,m,perto,dt){
    const id=perto&&BICHOS.some(b=>b.id===m.t)?m.t:null
    if((o.bicho?.id??null)!==id){o.bicho?.fora();o.bicho=id&&bicho(ctx,{id,chao:(x,y,z,d)=>game.motor.below(x,y,z,d)?.y??null,dono:()=>{const a=o.motor.action;return o.actor?{p:o.motor.position,yaw:o.motor.yaw,noAr:!!a.wall||a.mode!=='ground'&&a.mode!=='land',corre:o.motor.runSpeed??0,actor:o.actor,some:!o.actor.root.visible}:null}})}
    if(dt>0)o.bicho?.passo(dt)
  }

  // --- Every frame ------------------------------------------------------------
  let clock=0
  function tick(t,dt,cam){
    if(stopped)return
    const now=performance.now(),step=Math.min(.05,Math.max(0,dt||0));clock+=step
    speak(now)
    for(const o of [...others.values()])if(now-o.heard>GONE)drop(o)
    const here=[...others.values()].filter(o=>o.map===map&&o.news.length)
    here.sort((p,q)=>p.motor.position.distanceToSquared(cam.position)-q.motor.position.distanceToSquared(cam.position))
    here.forEach((o,n)=>{
      if(n<MOST&&o.built!==o.hero)build(o)
      const m=place(o,now-DELAY,step);if(!m)return
      const far=ctx.esquadrao?.dentro(o.id)?1e9:o.motor.position.distanceTo(cam.position)
      if(o.actor){
        clothe(o,m)
        const actor=o.actor,root=actor.root,see=far<420
        root.visible=see
        if(see&&step>0){
          root.position.copy(o.motor.position);root.rotation.y=o.motor.yaw;actor.ante?.(cam.position)
          actor.blow=o.blow
          // From far off a figure is posed on every other frame.
          o.owed=(o.owed??0)+step
          if(o.fresh||far<45||(n+Math.round(t*60))%2===0){actor.update(clock,o.owed,o.motor.runSpeed,o.fresh,o.motor.action);o.owed=0}
          o.fiber.step(clock,step,o.motor,actor,cam)
        }
        amigo(o,m,see&&far<90,step)
      }
      o.fresh=false
      // Their name, seen through walls, so that they can be found.
      c.copy(o.motor.position).y+=2.25*(o.actor?.tall??1);const near=far<6
      c.project(cam)
      const out=c.z>1||Math.abs(c.x)>1.05||Math.abs(c.y)>1.05
      o.tag.hidden=out
      if(!out){
        const to=o.motor.position.distanceTo(game.motor.position),label=nameOf(o)+(to>12?' · '+Math.round(to)+' m':'')
        if(label!==o.label)o.tag.textContent=o.label=label
        o.tag.style.transform=`translate(-50%,-100%) translate(${((c.x*.5+.5)*tela.w).toFixed(1)}px,${((.5-c.y*.5)*tela.h).toFixed(1)}px)`
      }
    })
  }
  const fight=luta({me,born,game,others,map,ctx})
  ctx.tick(tick)
  const leave=()=>{line?.send('gente',{i:me,h:game.playing,m:map,g:1})}
  addEventListener('pagehide',leave)
  // A new nick is told at once.
  const calado=ouve(()=>{lastMap=0})
  linha({word,channels:['gente',map],hear,houses,changed(n){relays=n;onchange()}}).then(l=>{if(stopped)l.close();else line=l}).catch(e=>console.warn('Linha',e))

  const list=()=>[...others.values()].filter(o=>performance.now()-o.heard<GONE)
  const api={
    me,fight,
    get ligada(){return !!line?.ligada},get relays(){return relays},
    get gente(){return list().map(o=>({id:o.id,hero:o.hero,name:nameOf(o),nick:o.nick,heroi:heroi(o.hero),map:o.map,here:o.map===map,far:o.map===map&&o.news.length?Math.round(o.motor.position.distanceTo(game.motor.position)):null}))},
    // To their side: here at once, or in the place where they are.
    ate(id){
      const o=others.get(id);if(!o)return false
      if(o.map!==map){try{sessionStorage.setItem('familia-ir',o.hero)}catch{/* Only the place. */}travel(o.map);return true}
      if(!o.news.length)return false
      const p=o.news.at(-1).m.p,y=o.news.at(-1).m.y,motor=game.motor
      // Far off in the big city, the streets by them come first; then beside
      // them, on the roof they are on.
      if(ctx.island&&Math.hypot(p[0]-motor.position.x,p[2]-motor.position.z)>240&&ctx.viaja?.(p[0],p[2],y)){
        let n=0;const v=()=>{if(stopped||++n>80)return;const q=motor.position;setTimeout(Math.hypot(p[0]-q.x,p[2]-q.z)<160?()=>api.ate(id):v,250)};setTimeout(v,250);return true
      }
      for(const r of [1.8,3,5,0])for(const k of [1.57,-1.57,3.14,0]){
        const x=p[0]+r*Math.sin(y+k),z=p[2]+r*Math.cos(y+k),under=motor.below(x,p[1]+1.2,z,r?3:400)
        if(under&&(motor.clear(x,under.y+.02,z)||!r)){game.reset({position:[x,under.y+.05,z],heading:y,start:game.t,view:{yaw:y+Math.PI,pitch:.12,zoom:6}});return true}
      }
      game.reset({position:[p[0],p[1]+.5,p[2]],heading:y,start:game.t,view:{yaw:y+Math.PI,pitch:.12,zoom:6}});return true
    },
    // Where they are, for the maps and the compass.
    spots(into){let n=0;for(const o of others.values())if(o.map===map&&o.news.length&&n*2+1<into.length){into[n*2]=o.motor.position.x;into[n*2+1]=o.motor.position.z;n++}return n},
    names(){return [...others.values()].filter(o=>o.map===map&&o.news.length).map(nameOf)},
    stats:{},room:()=>null,rename(){},join(){},
    stop(){if(stopped)return;leave();calado();stopped=true;ctx.untick?.(tick);removeEventListener('pagehide',leave);for(const o of others.values()){o.tag.remove();lose(o)}others.clear();fight.stop();layer.remove();setTimeout(()=>line?.close(),300)}
  }
  return api
}
