// Fighting together. Every robot is kept by one phone: the one it turned up
// on. That phone moves it, and says five times a second where it is; on the
// others it stands where it is said to be, and a blow struck there is sent
// home. Who takes one in hand, on the rope or over the head, keeps it from
// then on. In the arena whoever is farthest along runs the challenge for all:
// which one it is, the waves, the villain, the hearts and the time.
import {Color,Vector3} from 'three'

const KINDS=['sucata','voador','blindado','noel','salta','bomba','ima','verde','polvo','bruto','caco'],MODES=['stand','cling','wind','punch','reel','bound','tied','held','thrown']
const NEAR=85,EVERY=190,AGAIN=3,LOST=4000
const r2=x=>Math.round(x*100)/100,num=(x,a=-1e5,b=1e5)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):0

export function luta({me,born,game,others,map,ctx={}}){
  const fight=()=>game.fight,seen=new Map(),dir=new Vector3()
  let ids=0,eid=0,news=[],lastList=0,emptied=0,leader=null,stopped=false
  const selves=new Map()
  const say=(to,...what)=>{news.push({n:AGAIN,e:[++eid,to,...what]});if(news.length>40)news.shift()}
  const f3=v=>[r2(v.x),r2(v.y),r2(v.z)]

  // What the fight tells of here (brawl/index.js, `rede`).
  const f0=fight(),rede=f0.rede
  rede.golpe=(f,kind,d,k,air)=>{if(f.remote!==true)say(f.remote,'b',f.rid,kind,f3(d),r2(k),air?1:0)}
  rede.laco=f=>say(f.remote,'w',f.rid)
  rede.toma=f=>{say(f.remote,'t',f.rid);seen.set(f.remote+f.rid,performance.now()+4000)}
  rede.maremoto=(part,hurt,heavy)=>{const to=ctx.maremoto?.dono;if(to)say(to,'m',part,r2(hurt),heavy?1:0)}
  rede.esquadrao=(...x)=>{const to=ctx.esquadrao?.dono;if(to)say(to,'z',...x)}
  rede.gigante=(part,hurt,heavy)=>leader&&say(leader,'g',part,r2(hurt),heavy?1:0)
  rede.coracao=()=>leader&&say(leader,'c')

  // Another's hero, as the robots here see it.
  function friend(o){
    let s=selves.get(o.id)
    if(!s){
      o.motor.fling??=()=>{}
      s={id:o.id,motor:o.motor,strong:()=>o.shown?.w==='forte',tend(){},harm(){},struck(f,d){if(!f.junto)say(o.id,'s',f3(f.p),f3(d))},singed(){say(o.id,'q')}}
      selves.set(o.id,s)
    }
    return s
  }
  const here=()=>[...others.values()].filter(o=>o.map===map&&o.news.length&&performance.now()-o.heard<LOST)

  // --- The arena: one of us runs it ----------------------------------------
  // A lead: [round, since when, which challenge, how it stands, hearts, seconds].
  const lead=a=>{const c=a.lead();return c&&[c[0],born,...c.slice(1)]},joga=l=>!!l&&l.length>=6&&l[2]>=0&&l[3]===0
  const before=(x,y,i,j)=>x[0]!==y[0]?x[0]>y[0]:x[1]!==y[1]?x[1]<y[1]:i<j
  function rule(now){
    const a=fight().arena
    if(!a)return
    if(a.over&&leader){leader=null;a.seguir(false)}
    if(leader){
      const o=others.get(leader)
      if(o&&o.map===map&&now-o.heard<LOST+2500&&o.lead)return
      if(!o||!o.gigante||now-o.heard>LOST+2500)return take()
      return
    }
    // One who has not begun anything goes along with whoever has.
    const own=a.over?null:lead(a)
    let best=null
    for(const o of here())if(joga(o.lead)&&(!best||before(o.lead,best.lead,o.id,best.id)))best=o
    if(best&&(!own||before(best.lead,own,best.id,me))){
      leader=best.id;a.seguir(true);a.ouve([best.lead[0],...best.lead.slice(2)],best.nick)
      for(const f of fight().foes)if(!f.remote&&!f.giant&&f.mode!=='held'){f.mode='gone';f.age=1}
    }
  }
  // Whoever ran it has gone: the next in line goes on from there.
  function take(){
    const gone=leader,a=fight().arena;leader=null
    const next=here().filter(o=>o.id!==gone).map(o=>o.id).concat(me).sort()[0]
    for(const f of [...fight().foes])if(f.remote===gone){if(next===me)keep(f);else remove(f)}
    a.seguir(false)
  }
  const keep=f=>{f.remote=null;f.rid=null;f.guia=null;f.prev=0;f.wait=1+Math.random();if(['wind','punch','held','thrown'].includes(f.mode))f.mode=f.wall?'cling':'stand'}
  const remove=f=>{const l=fight().foes,i=l.indexOf(f);if(i>=0)l.splice(i,1)}

  // --- Saying ---------------------------------------------------------------
  const pack=f=>[f.id,KINDS.indexOf(f.kind),...f3(f.p),r2(f.yaw),MODES.indexOf(f.mode),...f3(f.v),r2(f.hp),f.wraps,r2(f.size),f.big?1:0,f.colours.top.getHex(),f.colours.legs.getHex(),
    f.guard>0?f.guard:0,f.fly?1:0,f.wall?[r2(f.wall.x),r2(f.wall.z)]:0,f.air?1:0,(f.spin?1:0)|(f.caido?2:0)|(f.voa?4:0),f3(f.tumble)]
  let shots=0
  function speak(now){
    const g=fight(),near=here(),out={}
    rede.amigos=near.map(friend)
    rule(now)
    if(now-lastList>=EVERY){
      lastList=now
      const l=[]
      for(const f of g.foes){
        if(f.remote||f.giant||f.mode==='gone'||!KINDS.includes(f.kind))continue
        if(!near.some(o=>o.motor.position.distanceToSquared(f.p)<NEAR*NEAR))continue
        f.id??=++ids;l.push(pack(f));if(l.length>=16)break
      }
      // An empty street is said a few times too, so that none is left there.
      if(l.length)emptied=8;else emptied--
      if(l.length||emptied>0)out.l=l
      const s=g.sparks.filter(o=>!o.remote&&!o.said);if(s.length){for(const o of s)o.said=true;out.s=s.map(o=>[++shots,...f3(o.p),...f3(o.v)])}
    }
    if(ctx.maremoto){const m=ctx.maremoto.pack();if(m)out.m=m}
    if(ctx.esquadrao){const q=ctx.esquadrao.pack();if(q)out.q=q}
    if(news.length){out.e=news.map(x=>x.e);for(const x of news)x.n--;news=news.filter(x=>x.n>0)}
    const a=g.arena
    if(a){
      const c=lead(a);if(c)out.a=c
      if(!a.segue){const v=a.boss;if(v?.vilao)v.id??=++ids;const f=near.length&&a.falaVilao();if(f)out.v=f;if(a.santa?.on)out.g=a.santa.pack()}
    }
    return Object.keys(out).length?out:0
  }

  // --- Hearing --------------------------------------------------------------
  function event(o,e){
    const [,to,what,...x]=e,g=fight()
    if(to!==me)return
    const mineOf=id=>g.foes.find(f=>!f.remote&&f.id===id)
    if(what==='b'){const f=mineOf(x[0]);if(f&&Array.isArray(x[2])&&g.kinds[x[1]])g.deFora(f,'golpe',{kind:x[1],dir:dir.set(num(x[2][0],-1,1),num(x[2][1],-1,1),num(x[2][2],-1,1)).clone(),k:num(x[3],1,1.6),air:!!x[4],p:o.motor.position})}
    else if(what==='w'){const f=mineOf(x[0]);if(f)g.deFora(f,'laco',{p:o.motor.position})}
    else if(what==='t'){const f=mineOf(x[0]);if(f)remove(f)}
    else if(what==='g'){const s=g.arena?.santa;if(s&&!g.arena.segue){const f=s.foes.find(p=>p.giant===x[0]);if(f)s.struck(f,num(x[1],0,12),!!x[2],true)}}
    else if(what==='c'){const a=g.arena;if(a&&!a.segue)a.tomou()}
    else if(what==='m')ctx.maremoto?.golpeDeFora(String(x[0]),num(x[1],0,14))
    else if(what==='z')ctx.esquadrao?.deFora(o.id,x)
    else if(what==='s'&&Array.isArray(x[0])&&Array.isArray(x[1]))g.self.struck({p:new Vector3(...x[0].map(v=>num(v))),size:1},new Vector3(...x[1].map(v=>num(v,-1,1))))
    else if(what==='q')g.self.singed()
  }
  function hear(o,m){
    if(stopped||!m||typeof m!=='object')return
    const g=fight(),now=performance.now()
    o.lead=Array.isArray(m.a)&&m.a.every(Number.isFinite)?m.a:null
    if(Array.isArray(m.e)){
      o.done??=new Set()
      for(const e of m.e.slice(0,40)){if(!Array.isArray(e)||o.done.has(e[0]))continue;o.done.add(e[0]);try{event(o,e)}catch(x){console.warn('Luta',x)}}
      if(o.done.size>300)o.done=new Set([...o.done].slice(-120))
    }
    if(Array.isArray(m.l))list(o,m.l,now)
    if(Array.isArray(m.s))for(const s of m.s.slice(0,6))if(s.every(Number.isFinite)&&g.sparks.length<12)g.sparks.push({p:new Vector3(s[1],s[2],s[3]),v:new Vector3(s[4],s[5],s[6]),age:0,remote:true})
    if(ctx.maremoto){if(m.m){o.mar=now;ctx.maremoto.ouve(o.id,m.m,me,o.id)}else if(ctx.maremoto.dono===o.id&&now-(o.mar??0)>2600)ctx.maremoto.larga?.()}
    if(ctx.esquadrao){if(m.q){o.esq=now;ctx.esquadrao.ouve(o.id,m.q)}else if(now-(o.esq??now)>3200){o.esq=null;ctx.esquadrao.saiu(o.id)}}
    if(g.arena){
      o.gigante=!!m.g
      if(leader===o.id){if(o.lead)g.arena.ouve([o.lead[0],...o.lead.slice(2)],o.nick);if(m.v)g.arena.doVilao(m.v,o.id);if(Array.isArray(m.g)&&m.g[0]?.every?.(Number.isFinite))g.arena.gigante(m.g)}
    }
  }
  function list(o,l,now){
    const g=fight(),q=game.motor.position,told=new Set()
    for(const x of l.slice(0,16)){
      if(!Array.isArray(x)||x.length<22||!KINDS[x[1]])continue
      const [id,k,px,py,pz,yaw,mode,vx,vy,vz,hp,wraps,size,big,top,legs,guard,fly,wall,air,spin,tumble]=x
      if(![px,py,pz,yaw,vx,vy,vz].every(Number.isFinite))continue
      told.add(id)
      if((seen.get(o.id+id)??0)>now)continue
      let f=g.foes.find(f=>f.remote===o.id&&f.rid===id)
      if((q.x-px)**2+(q.z-pz)**2>NEAR*NEAR){if(f)remove(f);continue}
      if(!f){
        if(g.foes.length>26||!g.state.enabled&&!g.arena)continue
        const p=new Vector3(px,py,pz);f=g.recruit(p,null,!!big,KINDS[k]);f.remote=o.id;f.rid=id;f.ali=p.clone();f.vai=new Vector3();f.rumo=yaw;f.yaw=yaw
        f.size=num(size,.5,2);f.colours.top.copy(new Color(num(top,0,0xffffff)));f.colours.skin.copy(f.colours.top);f.colours.legs.copy(new Color(num(legs,0,0xffffff)))
      }
      f.ali.set(px,py,pz);f.vai.set(vx,vy,vz);f.rumo=yaw;f.dita=0;f.visto=now;f.hp=num(hp,.1,50)
      if(f.prev>0)continue
      const was=f.mode;f.mode=MODES[mode]??'stand';if(was!==f.mode)f.age=0
      f.wraps=num(wraps,0,3);f.guard=num(guard,0,9);f.fly=!!fly;f.air=!!air;f.spin=spin&1?9:0;f.caido=!!(spin&2);f.voa=!!(spin&4);if(Array.isArray(tumble))f.tumble.set(num(tumble[0]),num(tumble[1]),num(tumble[2]))
      f.wall=Array.isArray(wall)?(f.wall??new Vector3()).set(num(wall[0],-1,1),0,num(wall[1],-1,1)):null
      // Held on a phone far away: shown as bound, on that line.
      if(f.mode==='held'){f.by=null;f.carried=false}
    }
    // No longer spoken of: done for.
    for(const f of [...g.foes])if(f.remote===o.id&&!f.giant&&!f.vilao&&!told.has(f.rid)){if(f.mode==='tied')f.mode='gone';else g.finish(f);remove(f)}
  }

  function left(o){
    if(ctx.maremoto?.dono===o.id){const l=here().filter(x=>x.id!==o.id).map(x=>x.id).concat(me).sort();if(l[0]===me)ctx.maremoto.herda()}
    ctx.esquadrao?.saiu(o.id)
    selves.delete(o.id);rede.amigos=rede.amigos.filter(s=>s.id!==o.id)
    if(leader===o.id){others.delete(o.id);take()}
    else for(const f of [...fight().foes])if(f.remote===o.id&&!f.giant)remove(f)
  }
  return {say:speak,hear,left,
    // While there is a fight about, news goes out at the quick pace.
    get quente(){return !!ctx.maremoto?.on||!!ctx.esquadrao?.on||news.length>0||fight().foes.some(f=>f.mode!=='gone')},
    get leader(){return leader},
    stop(){stopped=true;rede.amigos=[];for(const k of ['golpe','laco','toma','gigante','maremoto','esquadrao','coracao'])rede[k]=()=>{};for(const f of [...fight().foes])if(f.remote&&!f.giant)remove(f)}}
}
