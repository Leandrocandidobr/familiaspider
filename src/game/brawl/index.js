// Fights in the city: scrap robots that turn up on the roofs, in the street
// and on the walls, blows that chain into combos on the ground, in the air
// and up a wall, and a rope that catches, whirls, throws and ties them up.
// Nobody is hurt: robots fall to bits, and a hero who is hit only stumbles.
//
//   hit   tap: the next blow of the chain, at the nearest robot
//   cord  tap: a turn of rope round it, the third ties it up for good
//         hold: keep it on the line; let go to throw it
import './hud.css'
import * as T from 'three'
import {puppets,rest,stride,shieldShape} from './puppets.js'
import {wreckage} from './cars.js'
import {bed} from './bed.js'
import {arena as arenaOf} from './arena.js'
import {chefao} from './chefoes.js'
import {walkers} from './walkers.js'
import {sounds} from './sounds.js'
import {compass,marks} from '../ui/bussola.js'
import {icone,poderes} from '../ui/icones.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=V(0,1,0),G=23.5,MOST=10,COILS=4
const paint=[[0x8fa09c,0x6f8f94],[0xb87a4e,0xa8643c],[0x8494b0,0x5f7396],[0xb5a56c,0x98864a]]
// How long each blow takes, how hard it hits, and where it sends them.
const BLOWS={
  jab:{span:.27,hurt:1,push:3.2},  kick:{span:.34,hurt:1.4,push:7},
  spin:{span:.44,hurt:1.6,push:9,wide:2.6}, upper:{span:.36,hurt:1.6,push:1.5,lift:11.5},
  slam:{span:.44,hurt:3,push:3,lift:-26}, dive:{span:.36,hurt:2.4,push:13},
  // The strongman's: a sweep of the arm, a clap of thunder, both fists down.
  swat:{span:.44,hurt:2.3,push:15,wide:3}, clap:{span:.62,hurt:2.2,push:24,lift:5,far:11},
  quake:{span:.7,hurt:2.6,push:6,lift:11,around:8},
  // Slime: a bite with that whole mouth, and spikes in every direction.
  bite:{span:.5,hurt:3.4,push:5}, burst:{span:.62,hurt:2.2,push:12,lift:6,around:5.5},
  // The runner's: a dozen punches in one, and rings round the whole gang.
  // The rope's: straight to them along the line, one pulled in on it, and
  // the line swung round the whole gang.
  zip:{span:.46,hurt:2.2,push:7}, yank:{span:.44,hurt:.7,push:0}, whip:{span:.56,hurt:1.5,push:10,lift:4,wide:4.6},
  // The flier's: a straight punch that sends them across the street, and the eyes.
  murro:{span:.40,hurt:3.2,push:27,lift:5}, raio:{span:.2,hurt:.75,push:2.2},
  flurry:{span:.56,hurt:.62,push:1.2,times:7}, cyclone:{span:1.35,hurt:.7,push:2}
}
const CHAINS={
  corda:null,
  forte:{ground:['swat','swat','clap','quake'],air:['swat','slam'],wall:['jab','kick','dive']},
  covid:{ground:['swat','flurry','bite','burst'],air:['flurry','bite','slam'],wall:['swat','bite','dive']},
  voador:{ground:['jab','murro','upper','quake'],air:['murro','murro','slam'],wall:['jab','kick','dive']},
  veloz:{ground:['flurry','kick','flurry','cyclone'],air:['flurry','kick','slam'],wall:['flurry','kick','dive']}
}
const GROUND=['jab','jab','yank','kick','whip','upper'], AIR=['jab','kick','yank','slam'], WALL=['jab','kick','jab','dive']
const NEVE=[0xffffff,0xffffff,0xe8f2ff,0xb81f26,0x2f8f55,0xe0a92e].map(c=>new T.Color(c))
const words=['POW!','TUM!','PÁ!','BLAM!','TOIN!','ZÁS!']
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

export function brawl(ctx,motor,options={}){
  // A second hero fights the same robots: the first one's fight (`host`)
  // keeps them, moves them and draws them, and this one only strikes.
  const host=options.host??null
  const crews=host?{}:{sucata:puppets(ctx,'robot',MOST),voador:puppets(ctx,'drone',6),blindado:puppets(ctx,'tank',4),...!ctx.arena&&{salta:puppets(ctx,'mola',6),bomba:puppets(ctx,'bomba',8),ima:puppets(ctx,'ima',4)},...ctx.arena&&{noel:puppets(ctx,'noel',16)}}, street=host?.street??walkers(ctx,motor), foes=host?.foes??[]
  const guests=[]
  // Friends on other phones (junto/luta.js): their heroes, whom the robots
  // go for too, and a word to whoever keeps the robot that is struck here.
  const rede=host?.rede??{amigos:[],golpe(){},laco(){},toma(){}}
  let calado=false,quem=null
  const state={score:0,combo:0,best:0,enabled:options.enabled!==false}
  let blow=null,queued=0,chain=0,chainAge=9,last='',calm=5,still=0,stop=0,hurt=0,cordAge=0,held=null,casting=0,whirl=0,hero=null
  let view=0,hitWas=false,cordWas=false,t=0,wave=0,told=0
  const a=V(),b=V(),c=V(),d=V(),aim=V(0,0,1),chest=V(),near=[]
  // What the suit of the moment can do (powers/).
  const suit=options.suit??{id:'corda',boulders:[],ring(){},shatter(){},pose:()=>null}
  const strong=()=>suit.id==='forte',slimy=()=>suit.id==='covid',roped=()=>suit.id==='corda'||slimy(),quick=()=>suit.id==='veloz',solar=()=>suit.id==='voador'
  const play=(name,...args)=>calado?undefined:options.sound?.(sounds[name](...args))
  motor.clock=0

  const cars=host?.cars??wreckage(ctx,motor,{suit,play:(...x)=>play(...x),feel:h=>options.feel?.(h),hurt:(at,reach)=>{
    for(const f of foes)if(alive(f)&&f.mode!=='held'&&f.p.distanceTo(at)<reach){d.subVectors(f.p,at).setY(0).normalize();f.guard=0;strike(f,'dive',d.clone());f.v.y=7;f.air=true;f.hp-=3}}})
  // Each suit has a voice of its own (sounds.js).
  let voiced=0
  function shout(){if(t-voiced<1.1)return;voiced=t;if(strong())play(Math.random()<.4?'grito':'roar');else if(slimy())play('gurgle');else if(quick())play('zoom')}
  // --- What the fight shows on the screen -------------------------------
  const page=typeof document!=='undefined'&&options.hud!==false?document.createElement('div'):null
  const pops=[]
  let combo,say,sayUntil=0
  if(page){
    page.className='brawl'+(host?' guest':'')
    page.innerHTML='<div class="combo"><b></b><i></i></div><div class="say" role="status"></div>'+
      '<div class="touch"><button type="button" class="b-hit" data-brawl="hit" aria-label="Bater">'+icone('soco')+'</button><button type="button" class="b-cord" data-brawl="cord" aria-label="Teia">'+icone('teia')+'</button></div>'
    combo=page.querySelector('.combo');say=page.querySelector('.say')
    for(let i=0;i<7;i++){const el=document.createElement('span');el.className='pop';page.append(el);pops.push({el,age:9,p:V(),tilt:0})}
    document.body.append(page)
  }
  const HELP={corda:'Original',forte:'Shape',covid:'Covid',veloz:'Apressadinho',voador:'Capitão Sol'}
  const way=page&&compass(page,()=>ctx.compassNorth)
  // The special's button shows what the suit does with it.
  if(page&&suit.list){
    let first=true
    suit.onchange(now=>{
      const [,does,name,blow_]=poderes[now.id],c=page.querySelector('.b-cord');c.innerHTML=icone(does);c.setAttribute('aria-label',name);page.querySelector('.b-hit').innerHTML=icone(blow_);page.dataset.poder=now.id
      if(!first){tell(HELP[now.id],1.5);play('suit');voiced=-9;shout()}
      first=false
    })
  }
  function tell(text,time=2.6){if(say){say.textContent=text;say.classList.add('on');sayUntil=t+time}}
  function pop(at,text){
    const o=pops.reduce((x,y)=>x.age>y.age?x:y,pops[0])
    if(!o)return
    o.age=0;o.p.copy(at);o.tilt=(Math.random()-.5)*22;o.el.textContent=text
  }
  function count(){
    if(!combo)return
    combo.classList.toggle('on',state.combo>1)
    if(state.combo<2)return
    combo.firstChild.textContent=state.combo+'×'
    combo.lastChild.textContent=state.combo>=20?'LENDÁRIO!':state.combo>=12?'INCRÍVEL!':state.combo>=6?'BOA!':'COMBO'
    combo.classList.remove('bump');void combo.offsetWidth;combo.classList.add('bump')
  }

  // The arena, in a place that is one (arena.js).
  const arena=host?.arena??(ctx.arena?arenaOf({ctx,motor,options,page,foes,get sparks(){return sparks},state,suit,recruit,play:(...x)=>play(...x),prey:p=>prey(p),heroes:()=>[self,...guests.map(g=>g.self),...rede.amigos],daqui:()=>[self,...guests.map(g=>g.self)],rede,tell,flash:(...x)=>flash(...x),pop,
harm(force,dir){if(hurt>0||blow&&strong())return;hurt=.8;chain=0;state.combo=0;count();options.feel?.(true);if(strong())hurt=.32;else motor.fling(dir.x*force,force*.75,dir.z*force)}}):null)
  // The great ones of the streets (chefoes.js).
  let barra=null
  const rua_=host||ctx.arena||!ctx.chefes?.length?null:chefao(ctx,{motor,suit,play:(...x)=>play(...x),tell,flash:(...x)=>flash(...x),pop,feel:h=>options.feel?.(h),foes,sparks:{push:o=>sparks.push(o)},pagina:page,
    heroes:()=>[self,...guests.map(g=>g.self),...rede.amigos],vivo:f=>alive(f),ocupado:()=>ctx.missao?.state==='lider',quando:on=>{state.chefao=on;calm=6},venceu:id=>ctx.venceu?.(id),
    chama:(kinds,at)=>{for(const [i,kind] of kinds.entries())for(let k=0;k<12;k++){const w=i*2.1+k*.9,x=at.x+Math.sin(w)*(8+k*.3),z=at.z+Math.cos(w)*(8+k*.3),u=motor.below(x,at.y+2,z,5);if(u&&motor.clear(x,u.y+.02,z)){recruit(V(x,u.y,z),null,false,kind);break}}},
    bar(on,k=1,nome){if(!page)return;if(!barra){barra=document.createElement('div');barra.className='boss';barra.innerHTML='<b></b><span><i></i></span>';page.append(barra)}barra.hidden=!on;if(nome)barra.firstChild.textContent=nome;barra.querySelector('i').style.width=(100*k).toFixed(1)+'%'}})
  for(const c of rua_?ctx.chefes:[])rua_.posto(c)
  // --- Ropes, coils and flashes -----------------------------------------
  const white=(g,hex,glow=.12)=>{
    g=g.index?g.toNonIndexed():g
    const n=g.attributes.position.count,k=new T.Color(hex),col=new Float32Array(3*n),sur=new Float32Array(3*n)
    for(let i=0;i<n;i++){col.set([k.r,k.g,k.b],3*i);sur.set([0,glow,1],3*i)}
    g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('surface',new T.BufferAttribute(sur,3))
    return g
  }
  const material=ctx.material({side:T.FrontSide,dynamic:true,name:'Ropes'}),cordage=ctx.material({side:T.FrontSide,dynamic:true,name:'Cord',uniforms:{slime:{value:0}},finish:'lit*=1.-.93*slime;lit+=slime*vec3(.05,.01,.07)*rim;'})
  cordage.fragmentShader='uniform float slime;\n'+cordage.fragmentShader
  const lines=new T.InstancedMesh(white(new T.CylinderGeometry(1,1,1,6,1,true).translate(0,.5,0),0xf4efe4),cordage,14)
  const coils=new T.InstancedMesh(white(new T.TorusGeometry(1,.032,6,20).rotateX(Math.PI/2),0xf4efe4),cordage,MOST*COILS)
  const bits=new T.InstancedMesh(white(new T.BoxGeometry(1,1,1),0xffffff,0),material,90)
  bits.setColorAt(0,new T.Color(1,1,1))
  // Comic bursts: a jagged star, turned to the eye.
  const star=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 q;varying vec3 k;void main(){q=uv*2.-1.;k=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 q;varying vec3 k;void main(){
      float a=atan(q.y,q.x),r=length(q),n=abs(fract(a*1.2732+k.y*7.)*2.-1.),m=abs(fract(a*2.0690+k.y*3.)*2.-1.);
      float edge=k.x*(.42+.42*n+.14*m),line=.055+.03*k.x,w=fwidth(r)+.004;
      float body=1.-smoothstep(edge-w,edge,r),ink=1.-smoothstep(edge+line-w,edge+line,r),hollow=smoothstep(k.z-.05,k.z,r+.0001);
      vec3 c=mix(vec3(.07,.045,.12),mix(vec3(1.,.95,.82),vec3(1.,.7,.25),smoothstep(edge*.35,edge*.8,r)),body);
      gl_FragColor=vec4(c,ink*hollow);if(gl_FragColor.a<.01)discard;}`}),8)
  star.setColorAt(0,new T.Color(1,1,1));star.renderOrder=5
  const shield=new T.InstancedMesh(shieldShape(),material,4);shield.setColorAt(0,new T.Color(1,1,1));shield.frustumCulled=false;shield.count=0;ctx.scene.add(shield)
  const orbs=new T.InstancedMesh(white(new T.IcosahedronGeometry(1,2),0xff7a3c,1.6),material,6);orbs.frustumCulled=false;orbs.count=0;ctx.scene.add(orbs)
  for(const mesh of [lines,coils,bits,star]){mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(mesh)}
  const flashes=[],shards=[]
  const flash=(p,size)=>{flashes.push({p:p.clone(),size,age:0,seed:Math.random()});if(flashes.length>8)flashes.shift()}
  function scatter(f){
    for(let i=0;i<13;i++){
      const s=.05+.11*Math.random()
      shards.push({p:f.p.clone().add(V((Math.random()-.5)*.5,.4+1.1*Math.random(),(Math.random()-.5)*.5)),
        v:V((Math.random()-.5)*7,3+6*Math.random(),(Math.random()-.5)*7).addScaledVector(f.v,.25),s:V(s,s*(.5+Math.random()),s*1.4),
        q:new T.Quaternion().random(),w:V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),age:0,
        floor:motor.below(f.p.x,f.p.y+1,f.p.z,30)?.y??-1e3,color:f.kind==='noel'?NEVE[Math.floor(Math.random()*NEVE.length)]:f.cor&&Math.random()<.7?new T.Color(f.cor):Math.random()<.6?f.colours.top:f.colours.legs})
    }
    if(shards.length>90)shards.splice(0,shards.length-90)
  }

  // --- Where a robot may stand or cling ----------------------------------
  function wallAt(p,dx,dz,reach){
    a.copy(p);b.set(p.x+dx*reach,p.y,p.z+dz*reach)
    const far=motor.geo.cast(a,b,.1,false)
    return far<reach-.02?far:null
  }
  // Not all alike: some darker, some greener with it.
  const doente=[0xffffff,0xc9b8c4,0x9fa0ae,0xd6f0c0,0xffffff,0x8b7f8a]
  function recruit(p,wall=null,big=false,kind='sucata'){
    const noel=kind==='noel',k0=paint[Math.floor(Math.random()*paint.length)],k=noel?doente[Math.floor(Math.random()*doente.length)]:k0[0],m=noel?k:k0[1]
    foes.push({p:p.clone(),v:V(),yaw:Math.random()*6.28,turn:new T.Quaternion(),tumble:V(),spin:0,pose:rest(),wall:wall&&wall.clone(),
      kind,fly:kind==='voador',guard:kind==='blindado'?4:0,shot:2+2*Math.random(),orbit:Math.random()*6.28,
      hp:kind==='salta'?3.6:kind==='bomba'?1.2:kind==='ima'?6.5:kind==='blindado'?10:kind==='voador'?3.4:noel?big?7:3.2:big?9:4.5,size:kind==='salta'?1.08:kind==='bomba'?.82:kind==='ima'?1.2:kind==='blindado'?1.3:kind==='voador'?1.3:noel?big?1.42:.92+.2*Math.random():big?1.28:1,big:big||kind==='blindado',mode:wall?'cling':'stand',age:0,wait:.6+1.5*Math.random(),phase:Math.random(),wraps:0,free:0,air:false,flip:Math.random()<.5?1:-1,fresh:.5,
      colours:{skin:new T.Color(k),hair:new T.Color(noel?0xffffff:0xc65a3c),top:new T.Color(noel?k:big?0xa8553c:k),legs:new T.Color(m),shoes:new T.Color(0xffffff)}})
    const cor={salta:0xffc23a,bomba:0x4a5470,ima:0x8fb4d8}[kind];if(cor)for(const c of Object.values(foes.at(-1).colours))c.set(0xffffff)
    foes.at(-1).cor=cor
    return foes.at(-1)
  }
  function gather(){
    const q=motor.position,want=Math.min(5,3+Math.floor(wave/2)),wall=motor.action.wall||motor.action.runWall
    let n=0
    if(wall){
      const nx=wall.x,nz=wall.z
      for(let i=0;i<40&&n<Math.min(4,want);i++){
        const side=(Math.random()<.5?-1:1)*(2.4+5*Math.random()),rise=-1+6.5*Math.random()
        c.set(q.x-nz*side+nx*1.6,q.y+1+rise,q.z+nx*side+nz*1.6)
        const far=wallAt(c,-nx,-nz,3.2)
        if(far===null||far<.5||!motor.clear(c.x,c.y,c.z))continue
        // The whole body needs wall behind it.
        d.copy(c);d.y+=1.5
        const top=wallAt(d,-nx,-nz,3.2)
        if(top===null||Math.abs(top-far)>.12)continue
        c.addScaledVector(d.set(-nx,0,-nz),far-.32)
        if(foes.some(f=>f.p.distanceToSquared(c)<2.6))continue
        recruit(c,d.set(nx,0,nz));n++
      }
    }else for(let i=0;i<60&&n<want;i++){
      const angle=Math.random()*6.283,r=5.5+6*Math.random()
      const x=q.x+r*Math.cos(angle),z=q.z+r*Math.sin(angle),under=motor.below(x,q.y+1.3,z,2.6)
      if(!under||under.s?.dynamic||!motor.clear(x,under.y+.02,z)||foes.some(f=>(f.p.x-x)**2+(f.p.z-z)**2<4))continue
      a.set(q.x,q.y+1.2,q.z);b.set(x,under.y+1.2,z)
      if(motor.geo.occluded(a,b))continue
      // Fliers from the first, an armoured one every other wave.
      // From the second wave on, one or two of the odd ones among them.
      const raro=['salta','bomba','ima'],kind=n===1||n===3&&wave>1?'voador':n===0&&wave%2===1?'blindado':n===2?raro[wave%3]:n===4||n===0&&wave>2?raro[(wave+1)%3]:'sucata'
      if(kind==='voador'){if(foes.filter(f=>f.kind==='voador').length>3||!motor.clear(x,under.y+4,z))continue;recruit(c.set(x,under.y+4.4,z),null,false,kind)}
      else recruit(c.set(x,under.y,z),null,false,kind)
      n++
    }
    if(n){
      wave++;play('alert')
      if(!told){told=1;tell(page?.classList.contains('touchy')?'Robôs!':'Robôs! Bater: clique ou J · Teia: botão direito ou K',page?.classList.contains('touchy')?1.8:4)}
      else tell(wall?'Robôs na parede!':'Mais robôs!',1.6)
    }
    return n
  }

  const alive=f=>f.mode!=='gone'&&f.mode!=='tied'
  const middle=(f,out)=>out.copy(f.p).setY(f.p.y+.95*f.size)
  function target(reach,skip=null){
    const q=motor.position
    let best=null,least=1e9
    for(const f of foes){
      if(!alive(f)||f===skip||f.mode==='held')continue
      middle(f,a);b.set(q.x,q.y+1,q.z);d.subVectors(a,b)
      const far=d.length()
      if(far>reach)continue
      const ahead=far>.01?(d.x*aim.x+d.z*aim.z)/far:1
      const cost=far*(1.35-.45*ahead)-(f===blow?.foe?1.2:0)
      if(cost<least&&!motor.geo.occluded(b,a)){least=cost;best=f}
    }
    return best
  }

  // One worth pulling in: a way off, or behind a shield.
  function haul(near){
    let best=null,least=1e9
    for(const f of foes){
      if(!alive(f)||f.boss||f.mode==='held'||f.wall)continue
      const far=f.p.distanceTo(motor.position)
      if(far<3.2&&!(f.guard>0)||far>20)continue
      middle(f,a);b.copy(motor.position).y+=1
      const cost=far-(f.fly?5:0)-(f.guard>0?4:0)
      if(cost<least&&!motor.geo.occluded(b,a)){least=cost;best=f}
    }
    return best??(near&&!near.boss?near:null)
  }
  // --- Landing blows ------------------------------------------------------
  let clashed=-99
  function score(n){if(calado)return;clashed=t;state.combo+=n;state.best=Math.max(state.best,state.combo);chainAge=0;count()}
  // One kept on another phone falls here at once, and is told of there.
  function strike(f,kind,dir){
    if(f.remote){rede.golpe(f,kind,dir,1+Math.min(.6,state.combo*.02),!!hero?.air);f.prev=.5}
    bate(f,kind,dir)
    if(f.remote)f.hp=Math.max(.3,f.hp)
  }
  // A blow, a turn of rope struck elsewhere at a robot that is kept here.
  function deFora(f,what,at){
    if(!alive(f)&&f.mode!=='tied')return
    const s=stop,h=hero,c0=casting;calado=true;quem=at.p??null;hero={air:!!at.air}
    try{if(what==='golpe'){if(BLOWS[at.kind]){bate(f,at.kind,at.dir);f.hp-=BLOWS[at.kind].hurt*(at.k-1)}}else if(what==='laco')wrap(f)}
    finally{calado=false;quem=null;stop=s;hero=h;casting=c0}
  }
  function bate(f,kind,dir){
    const k=BLOWS[kind],heavy=k.hurt>=2||kind==='upper'
    if(f.chefe){f.chefe.struck(f,k.hurt*(1+Math.min(.6,state.combo*.02)),heavy);stop=kind==='raio'?0:heavy?.085:.045;score(1);return}
    if(f.giant){if(f.remote)return void(stop=heavy?.085:.045,score(1),arena?.santa?.toque(f,k.hurt*(1+Math.min(.6,state.combo*.02)),heavy));arena?.santa?.struck(f,k.hurt*(1+Math.min(.6,state.combo*.02)),heavy);stop=heavy?.085:.045;score(1);return}
    if(f.boss){
      if(!alive(f))return
      f.hp-=k.hurt*(1+Math.min(.6,state.combo*.02));middle(f,a);a.addScaledVector(c.subVectors(motor.position,f.p).setY(0).normalize(),.55*f.size);a.y=Math.min(a.y,motor.position.y+1.6)
      flash(a,heavy?.95:.6);if(heavy||Math.random()<.4)pop(a,words[Math.floor(Math.random()*words.length)])
      play(heavy?'heavy':'hit',1);play('clang');options.feel?.(heavy);stop=heavy?.085:.045;score(1)
      f.daze+=k.hurt
      if(f.hp<=0)return finish(f)
      if(f.daze>9){f.daze=0;f.mode='reel';f.age=0;f.wait=1.7;pop(a,'TONTO!');play('scrap')}
      arena?.wounded(f)
      return
    }
    // The shield takes light blows until it is knocked out of its hands.
    if(f.guard>0&&!f.wraps){
      f.guard-=heavy?3:1;middle(f,a);flash(a,.45);pop(a,f.guard>0?'TOIN!':'QUEBROU!');play('clang');stop=.05;score(1)
      if(f.guard<=0){play('scrap');suit.shatter(a,8,6,f.p.y);f.mode='reel';f.wait=.9;f.age=0;f.v.copy(dir).multiplyScalar(4)}
      else {f.v.copy(dir).multiplyScalar(1.5);f.wait=Math.max(f.wait,.4)}
      return
    }
    // A flier that is hit drops out of the air and lies there a while.
    if(f.fly){f.fly=false;f.fell=true}
    f.hp-=k.hurt*(1+Math.min(.6,state.combo*.02));f.age=0
    middle(f,a);flash(a,heavy?.82:.5)
    if(heavy||Math.random()<.4)pop(a,words[Math.floor(Math.random()*words.length)])
    play(heavy?'heavy':'hit',1);if(!calado)options.feel?.(heavy)
    stop=heavy?.085:.045
    score(1)
    f.v.copy(dir).multiplyScalar(k.push/(f.big?1.7:1))
    if(k.lift)f.v.y=k.lift*(f.big&&k.lift>0?.8:1);else if(f.air||hero?.air)f.v.y=2.5
    f.air=f.air||!!k.lift||(!!hero?.air&&!f.wall)
    if(f.wall&&(kind==='dive'||kind==='slam'||f.hp<=0)){f.v.addScaledVector(f.wall,8).setY(5);f.wall=null;f.air=true}
    f.mode='reel';f.wait=f.kind==='voador'?4.2:.45+(kind==='jab'?0:.25)
    f.spin=heavy||f.hp<=0?9:0;f.tumble.set(dir.z,0,-dir.x)
    if(f.hp<=0)f.last=.5
  }
  function finish(f){
    if(f.mode==='gone')return
    if(f.kind==='bomba'&&!f.foi){estouro(f);return}
    f.mode='gone';scatter(f);if(f.kind==='noel'){play('neve');middle(f,a);suit.ring(a,2.2,.35,[1.6,1.8,2.2],false,V(0,0,1))}else if(f.kind!=='sucata'){middle(f,a);play('boom',.5);suit.ring(a,2.6,.3,[2.2,1.2,.4],false,V(0,0,1))};play('scrap');state.score+=f.big?300:100
    middle(f,a);flash(a,.95)
  }
  function begin(){
    const action=motor.action,wall=!!action.wall,air=!wall&&action.mode!=='ground'&&action.mode!=='land'
    // Whoever is about, they go straight for them: farther off for those who
    // can get there in a bound.
    let f=target(wall?15:solar()?30:roped()?(slimy()?20:26):quick()?22:16)
    if(chainAge>1.1)chain=0
    if(!f&&!wall&&!air){
      const car=cars.near(motor.position,strong()?4.6:3.4)
      if(car){
        d.subVectors(car.p,motor.position).setY(0).normalize();motor.yaw=Math.atan2(d.x,d.z)
        const kind=strong()?'swat':slimy()?'bite':quick()?'flurry':chain%2?'kick':'jab';chain++
        const side=last==='l'?-1:1;last=side>0?'l':'r'
        blow={kind,foe:null,car,side,age:0,span:BLOWS[kind].span,start:motor.position.clone(),end:motor.position.clone(),air:false,wall:false,done:false,dir:d.clone()}
        play('swish',.8);return
      }
    }
    // A wall in front of a fist like that is a wall with a hole in it.
    if(!f&&(strong()||solar())&&ctx.quebra){
      const w=ctx.quebra.parede(motor.position,aim,3.1)
      if(w){
        const side=last==='l'?-1:1;last=side>0?'l':'r';motor.yaw=Math.atan2(aim.x,aim.z)
        blow={kind:strong()?'swat':'murro',foe:null,muro:w,side,age:0,span:.40,start:motor.position.clone(),end:motor.position.clone(),air,wall:false,done:false,dir:aim.clone()}
        play('swish',.7);shout();return
      }
    }
    const own=CHAINS[suit.id],list=own?own[wall?'wall':air?'air':'ground']:wall?WALL:air?AIR:GROUND
    let kind=list[chain%list.length]
    // From a swing or a long way off, the first blow is a flying kick.
    if(f&&(air&&(action.anchor||motor.velocity.length()>15)||f.p.distanceTo(motor.position)>6.5)&&!wall)kind='dive'
    // On the rope: along the line to anyone far off or overhead.
    const above=f?f.p.y-motor.position.y:0
    if(f&&roped()&&!wall&&(kind==='dive'||above>1.5&&f.p.distanceTo(motor.position)>2.6))kind='zip'
    if(kind==='yank'){const o=haul(f);if(o)f=o;else kind='kick'}
    if(kind==='slam'&&!f&&!strong())kind='kick'
    if(kind==='cyclone'&&!f)kind='flurry'
    if(kind==='cyclone'){chain++;return circle(f)}
    chain++
    const side=last==='l'?-1:1;last=side>0?'l':'r'
    const start=motor.position.clone()
    blow={kind,foe:f,side,age:0,span:BLOWS[kind].span,start,end:start.clone(),air:air||kind==='upper',wall,done:false,dir:aim.clone()}
    if(kind==='yank'){blow.dir.subVectors(f.p,motor.position).setY(0).normalize();blow.line=f;play('rope')}
    else if(f){
      const gap=(.82+.2*f.size)+(kind==='jab'||kind==='flurry'?0:.2)+(strong()?.55:0)+(kind==='clap'?1.6:kind==='quake'?.9:0)
      d.subVectors(f.p,motor.position)
      if(wall||f.wall){
        const n=f.wall||action.wall
        blow.dir.copy(d).addScaledVector(n,-d.dot(n))
        if(blow.dir.lengthSq()<.01)blow.dir.copy(up)
        blow.dir.normalize()
      }else{blow.dir.copy(d).setY(0);if(blow.dir.lengthSq()<.01)blow.dir.copy(aim);blow.dir.normalize()}
      blow.end.copy(f.p).addScaledVector(blow.dir,-gap)
      // On the wall the body keeps its own distance from the face.
      if(wall){const n=action.wall;blow.end.addScaledVector(n,d.subVectors(start,blow.end).dot(n))}
      else if(f.wall)blow.end.addScaledVector(f.wall,.35)
      else if(!air&&Math.abs(f.p.y-start.y)<.6)blow.end.y=start.y
      const far=blow.end.distanceTo(start)
      blow.span+=kind==='zip'?clamp(far*.012,0,.3):clamp((far-1.5)*.022,0,.24)
      if(kind==='zip'){blow.air=true;blow.gap=gap;blow.line=f;motor.fling(0,0,0);play('teia')}
      if((air||f.p.y-start.y>.9||f.wall)&&!wall){motor.fling(0,0,0);blow.air=true}
      // Never through a wall: stop short of whatever is between.
      a.copy(start).y+=.9;b.copy(blow.end).y+=.9
      const open=motor.geo.cast(a,b,.3,false)
      if(open<far-.01)blow.gap=0,blow.end.lerpVectors(start,blow.end,Math.max(0,open-.05)/far)
    }
    play('swish',kind==='jab'?1:.75)
    if(['clap','quake','bite','burst'].includes(kind))shout()
  }
  // Round and round them, too quick to follow, a blow for each at every pass.
  function circle(f){
    const mid=f.p.clone();let n=1
    for(const o of foes)if(o!==f&&alive(o)&&!o.wall&&o.p.distanceTo(f.p)<5){mid.add(o.p);n++}
    mid.divideScalar(n).y=motor.position.y
    let wide=1.9
    for(const o of foes)if(alive(o)&&!o.wall&&o.p.distanceTo(mid)<5)wide=Math.max(wide,o.p.distanceTo(mid)+1)
    blow={kind:'cyclone',foe:null,side:1,age:0,span:BLOWS.cyclone.span,start:motor.position.clone(),end:motor.position.clone(),mid,wide:Math.min(4.2,wide),
      angle:Math.atan2(motor.position.x-mid.x,motor.position.z-mid.z),next:.12,done:true,dir:aim.clone(),air:false,wall:false}
    play('whirl');shout()
  }
  function round(dt){
    const u=blow.age/blow.span,k=Math.min(1,blow.age/.12)
    blow.angle+=dt*17.5
    a.set(blow.mid.x+Math.sin(blow.angle)*blow.wide,blow.mid.y,blow.mid.z+Math.cos(blow.angle)*blow.wide)
    // Over kerbs and round lamp posts: a place that is taken is passed by.
    const floor=motor.below(a.x,a.y+1.2,a.z,2.4)
    if(floor&&motor.clear(a.x,floor.y+.02,a.z))motor.position.lerp(a.setY(floor.y),k)
    d.set(Math.cos(blow.angle),0,-Math.sin(blow.angle))
    motor.velocity.set(0,0,0);motor.yaw=Math.atan2(d.x,d.z)
    suit.dash=(suit.dash||V()).copy(d)
    blow.next-=dt
    if(blow.next<=0){
      blow.next=.15
      suit.ring(blow.mid.clone().setY(blow.mid.y+.25+1.5*u),blow.wide*1.25,.3,[1.5,1.05,.3])
      const last=u>.8
      for(const o of foes){
        if(!alive(o)||o.wall||o.mode==='held'||o.p.distanceTo(blow.mid)>blow.wide+1.6)continue
        c.subVectors(blow.mid,o.p).setY(0).add(b.copy(d).multiplyScalar(.8)).normalize()
        strike(o,last?'upper':'cyclone',c.clone())
        if(!last){o.v.y=2.4;o.air=true;o.spin=11;o.tumble.set(0,1,0)}
      }
    }
    if(u>=1){blow=null;suit.dash=null;motor.velocity.copy(d).multiplyScalar(13)}
  }
  // Everyone in front of the palms, or all round the fists.
  function shock(kind,at,dir,power=1){
    const k=BLOWS[kind]
    if(kind==='clap'){
      for(let i=0;i<4;i++)suit.ring(a.copy(at).addScaledVector(dir,1+i*2.3).clone(),1.2+i*1.15,.34+.09*i,[.75,1.15,1.5],false,dir)
      play('thunder')
    }else{
      suit.ring(at.clone().setY(at.y+.08),k.around*power,.55,[1.1,1.0,.62]);suit.ring(at.clone().setY(at.y+.1),k.around*.62*power,.42,[1.5,1.3,.8])
      if(kind==='burst'){
        for(let i=0;i<3;i++)suit.ring(at.clone().setY(at.y+.5+.5*i),k.around*(1-.2*i),.35+.06*i,[1.6,.3,.85]);play('squelch')
      }else {suit.shatter(at,14,8*power,at.y);play('quake')}
    }
    ctx.flourish?.('impact',at,kind==='quake'?1.15:.8);options.feel?.(true)
    // Cars caught in it are thrown aside.
    if(kind!=='burst'&&strong()){const car=cars.near(b.copy(at).addScaledVector(dir,kind==='clap'?4:0),kind==='clap'?5:6.5);if(car)cars.dent(car,d.subVectors(car.p,at).setY(0).normalize().clone(),15,1.5)}
    for(const o of foes){
      if(!alive(o)||o.mode==='held')continue
      d.subVectors(o.p,at);const far=d.length()
      if(kind==='clap'?far>k.far||d.clone().setY(0).normalize().dot(dir)<.45:far>k.around*power||Math.abs(d.y)>3)continue
      d.setY(0);if(d.lengthSq()<.01)d.copy(dir);d.normalize()
      strike(o,kind,d.clone())
      o.v.multiplyScalar(1-.35*far/(k.far??k.around))
    }
  }
  function swing(dt){
    if(!blow)return
    blow.age+=dt
    if(blow.kind==='cyclone')return round(dt)
    const zip=blow.kind==='zip',lands=zip?.60:.43
    const u=blow.age/blow.span,f=blow.kind==='yank'?null:blow.foe,move=zip?clamp((u-.2)/.38,0,1):clamp(u/.4,0,1),ease=zip?move*move*(3-2*move):move*(2-move)
    // The line takes them to where it is now, not to where it was.
    if(zip&&blow.gap&&f&&!blow.done){blow.end.copy(f.p).addScaledVector(blow.dir,-blow.gap);if(f.fly)f.v.multiplyScalar(.8)}
    if(blow.kind==='yank'){motor.velocity.x*=.6;motor.velocity.z*=.6;if(blow.air)motor.fling(0,1.2,0);motor.yaw=Math.atan2(blow.dir.x,blow.dir.z)}
    if(blow.kind==='yank'&&!blow.done&&u>=.36){blow.done=true;reel(blow.foe)}
    if(f&&u<1){
      if(u<=lands+.03||blow.air||blow.wall){
        a.lerpVectors(blow.start,blow.end,ease)
        if(blow.air||blow.wall)motor.position.copy(a)
        else {motor.position.x=a.x;motor.position.z=a.z}
      }
      motor.velocity.set(0,0,0)
      if(!blow.wall)motor.yaw=Math.atan2(blow.dir.x,blow.dir.z)
    }
    if(blow.kind==='flurry'&&f&&blow.hits!==BLOWS.flurry.times-1&&u>=.2+(blow.hits??0)*.085&&u<.9){
      blow.hits=(blow.hits??0)+1
      if(alive(f)&&f.p.distanceTo(motor.position)<3){strike(f,'flurry',c.copy(blow.dir).setY(0).normalize());f.v.y=blow.air?1.5:0}
    }
    if(blow.muro&&!blow.done&&u>=.43){
      blow.done=true;const w=blow.muro;flash(w.at,1);pop(w.at,'CRASH!');stop=.07;options.feel?.(true)
      ctx.quebra.golpe(w.at,blow.dir,w.s,{r:1.75,n:1.1})
    }
    if(blow.car&&!blow.done&&u>=.43){
      blow.done=true
      const force=strong()?17:slimy()?11:quick()?8:5.5
      b.copy(blow.car.p).setY(blow.car.p.y+.9);flash(b,.7);pop(b,strong()?'CRASH!':'PÁ!');stop=.06
      cars.dent(blow.car,blow.dir,force,strong()?1.6:slimy()?1.2:.75)
    }
    if(!blow.done&&(blow.kind==='clap'||blow.kind==='quake'||blow.kind==='burst')&&u>=.43){
      blow.done=true
      b.copy(motor.position);if(blow.kind==='clap')b.y+=1.1
      shock(blow.kind,b.clone(),c.copy(blow.dir).setY(0).normalize().clone())
    }
    if(!blow.done&&u>=lands){
      blow.done=true
      const k=BLOWS[blow.kind],q=motor.position
      const wide=k.wide??0
      const reach=strong()?2.7:1.75
      for(const o of foes){
        if(!alive(o)||o.mode==='held')continue
        const far=o.p.distanceTo(q)
        if(o===f?far<reach+1.1:wide&&far<wide+.3||!f&&far<reach&&d.subVectors(o.p,q).dot(blow.dir)>0){
          d.subVectors(o.p,q).setY(0);if(d.lengthSq()<.01)d.copy(blow.dir)
          hero={air:blow.air&&!blow.wall}
          strike(o,blow.kind,o===f&&!blow.wall?c.copy(blow.dir).setY(0).normalize():c.copy(d).normalize())
        }
      }
      // An uppercut takes the hero up after them.
      if(blow.kind==='upper'&&f){motor.fling(0,10.6,0);blow.foe=null;blow.air=true;chain=0}
      if(blow.kind==='slam'&&strong()){motor.fling(0,-34,0);blow.foe=null}
      else if(blow.kind==='slam'&&f){motor.fling(blow.dir.x*2,4,blow.dir.z*2);blow.foe=null}
    }
    if(u>=1){
      // In the air each blow holds the hero up a little longer.
      if(blow.air&&!blow.wall&&blow.kind!=='slam'&&f)motor.fling(0,3.4,0)
      blow=null
    }
  }

  // Hauled in on the line, to land at the feet, shield or no shield.
  function reel(f){
    if(!f||!alive(f))return
    meu(f);middle(f,a);score(1);play('wrap');options.feel?.(false)
    if(f.guard>0){f.guard=0;play('scrap');suit.shatter(a,8,6,f.p.y);pop(a,'QUEBROU!')}else pop(a,'VEM CÁ!')
    if(f.fly){f.fly=false;f.fell=true}
    d.subVectors(motor.position,f.p);const flat=Math.hypot(d.x,d.z),time=clamp(flat/26,.16,.5),go=Math.max(0,flat-1.35)/time
    f.hp-=BLOWS.yank.hurt;f.wall=null
    f.v.set(d.x/(flat||1)*go,d.y/time+.5*G*time,d.z/(flat||1)*go);f.air=true;f.mode='reel';f.age=0;f.wait=.9;f.spin=0;f.hauled=time
  }
  // --- The rope -----------------------------------------------------------
  // Taken in hand here, it is kept here from now on.
  function meu(f){if(f.remote&&!f.giant){rede.toma(f);f.remote=null;f.rid=null;f.prev=0}}
  function wrap(f){
    if(f.remote&&!f.giant){rede.laco(f);f.prev=.6}
    if(f.chefe){casting=.22;play('rope');f.chefe.struck(f,1.2,false);return}
    if(f.giant&&f.remote){casting=.22;play('rope');score(1);arena?.santa?.toque(f,1.2,false);return}
    if(f.giant){casting=.22;play('rope');arena?.santa?.struck(f,1.2,false);return}
    if(f.boss){casting=.22;play('rope');play('wrap');f.daze+=2.5;f.slow=2.2;middle(f,a);pop(a,'ZUP!');return}
    casting=.22;f.wraps++;f.free=6;f.age=0;play('rope');play('wrap');score(1)
    f.v.multiplyScalar(.2)
    // The line hauls a flier down to the feet of whoever threw it.
    if(f.kind==='voador'&&(f.fly||f.air)){f.fly=false;f.fell=true;d.subVectors(quem??motor.position,f.p);const far=d.length();f.v.copy(d).setY(0).normalize().multiplyScalar(Math.min(15,far*1.2)).setY(-6);f.air=true}
    f.guard=0
    middle(f,a)
    if(f.wraps>=3){f.mode='tied';f.age=0;state.score+=150;pop(a,'PRESO!');play('cheer')}
    else {f.mode='bound';pop(a,'ZUP!')}
  }
  function grab(f){if(f.boss)return wrap(f);meu(f);f.fly=false;f.fell=f.kind==='voador';f.guard=0;held=f;f.by=self;f.mode='held';f.wall=null;f.air=true;f.wraps=Math.max(1,f.wraps);f.line=clamp(f.p.distanceTo(motor.position),2.2,20);whirl=0;play('rope');score(1)}
  function letGo(){
    const f=held
    held=null
    if(!f||f.mode!=='held')return
    middle(f,a)
    // Whirled or swung, it flies where the view points, at what is there.
    const o=target(26,f)
    const pace=clamp(17+whirl*3,17,31)
    d.copy(aim)
    if(o)d.subVectors(o.p,f.p).setY(0).normalize()
    f.v.copy(d).multiplyScalar(pace).addScaledVector(motor.velocity,.4)
    f.v.y=o?clamp((o.p.y-f.p.y)*1.1+3,-6,12):5
    f.mode='thrown';f.age=0;f.air=true;f.spin=13;f.tumble.set(d.z,0,-d.x);f.hits=0
    play('swish',.6)
  }
  // The strongman's hands. `stone`: the rock he holds.
  let stone=null,hurling=0,boundAir=0
  function lift(cast,cord,loosed,dt){
    if(cast&&!held&&!stone){
      cordAge=0
      const f=target(5.2)
      const car=!f&&cars.near(motor.position,4.8)
      if(f?.boss){strike(f,'swat',d.subVectors(f.p,motor.position).setY(0).normalize().clone())}
      else if(f){grab(f);f.wraps=0;f.carried=true}
      else if(car){stone={car:cars.lift(car),held:true};shout()}
      else if(motor.action.mode==='ground'||motor.action.mode==='land'){
        stone={p:motor.position.clone().addScaledVector(aim,.9),v:V(),q:new T.Quaternion().random(),size:.52,kind:Math.floor(Math.random()*3),age:0,held:true,hits:new Set()}
        suit.boulders.push(stone);suit.shatter(stone.p,8,4,motor.position.y);play('quake',.5)
      }
    }
    if(cord)cordAge+=dt
    if((held||stone)&&loosed&&cordAge>.25)hurl()
  }
  // Beams from the eyes for as long as the button is down: at the nearest of
  // them ahead, else where the view looks.
  let ardor=0,zunido=0,brasa=0,alvo=null
  const mira=V(),olho=V()
  function olhos(cord,dt){
    const r=suit.raio;if(!r)return
    if(!cord||hurt>.3){r.on=false;ardor=0;alvo=null;return}
    const who=options.actor?.()
    const h=who?.rig?.find(b=>b.name==='head')
    if(h){h.getWorldPosition(olho);olho.y+=.06*(who.tall??1)}else olho.copy(motor.position).setY(motor.position.y+1.5)
    if(!alvo||!alive(alvo)||alvo.p.distanceTo(motor.position)>70||motor.geo.occluded(olho,middle(alvo,a)))alvo=target(64)
    const cam=ctx.camera
    if(alvo)middle(alvo,mira)
    else{
      cam.getWorldDirection(d);b.copy(cam.position).addScaledVector(d,170);a.copy(cam.position).addScaledVector(d,cam.position.distanceTo(olho)+.6)
      const far=motor.geo.cast(a,b,.05,false);mira.copy(a).addScaledVector(d,far)
    }
    d.subVectors(mira,olho);const len=d.length();d.normalize()
    if(!r.on){r.b.copy(mira);shout()}
    r.on=true;r.a.copy(olho).addScaledVector(d,.10);r.b.lerp(mira,Math.min(1,dt*18));r.dir.subVectors(r.b,olho).normalize()
    if(motor.action.mode==='ground'||motor.velocity.length()<8){motor.yaw=Math.atan2(r.dir.x,r.dir.z)}
    if((zunido-=dt)<=0){zunido=.13;play('raio')}
    ardor+=dt;if((brasa-=dt)>0)return
    brasa=.15;flash(r.b,.28)
    if(alvo){hero={air:false};strike(alvo,'raio',c.copy(r.dir).setY(0).normalize().clone());return}
    for(const o of foes)if(alive(o)&&o.mode!=='held'&&middle(o,a).distanceTo(r.b)<1.3)strike(o,'raio',c.copy(r.dir).setY(0).normalize().clone())
    if(len<165&&ctx.quebra){
      const w=ctx.quebra.parede(c.copy(r.b).addScaledVector(r.dir,-1.2).setY(r.b.y-r.dir.y*1.2-1.1),r.dir,2.6)
      olhos.n=(olhos.n??0)+1
      if(w)ctx.quebra.golpe(w.at,r.dir,w.s,olhos.n%4===0?{r:1.05,n:.42,cacos:7,som:.4}:{r:0,n:.05,cacos:2,som:0})
      const car=cars.near(r.b,2.6);if(car&&olhos.n%3===0)cars.dent(car,c.copy(r.dir).setY(0).normalize().clone(),6,1.1)
    }
  }
  const over=out=>out.copy(motor.position).setY(motor.position.y+1.86*(options.actor?.()?.tall??1))
  function hurl(){
    if(!held&&!stone)return
    hurling=.34;queued=0
    if(!strong()){if(held)letGo();return}
    const from=over(V()),o=target(46,held)
    d.copy(aim);d.y=.12
    if(o){middle(o,a);d.subVectors(a,from);const far=d.length();d.normalize();d.y+=Math.min(.35,far*.0085)}
    d.normalize()
    if(held){
      const f=held;held=null;f.carried=false;f.p.copy(from).y-=.6
      f.v.copy(d).multiplyScalar(30);f.mode='thrown';f.age=0;f.air=true;f.spin=13;f.tumble.set(d.z,0,-d.x);f.hits=0
    }else if(stone.car){d.y+=.06;d.normalize();cars.hurl(stone.car,d,27);stone=null;shout()}
    else{stone.held=false;stone.v.copy(d).multiplyScalar(36);stone.age=0;stone=null}
    play('swish',.5)
  }
  function boulders(dt){
    const list=suit.boulders
    if(stone?.car){if(!strong()){cars.hurl(stone.car,V(0,-1,0),4);stone=null}else {over(a);a.y+=.35;cars.hold(stone.car,a,motor.yaw,dt)}}
    for(let i=list.length-1;i>=0;i--){
      const o=list[i];o.age+=dt
      if(o.held){
        if(o!==stone||!strong()){list.splice(i,1);if(o===stone)stone=null;continue}
        over(a);a.y+=.28;o.p.lerp(a,Math.min(1,14*dt));continue
      }
      o.v.y-=G*.8*dt
      const l=o.v.length()*dt
      b.copy(o.p).addScaledVector(o.v,dt)
      const free=motor.geo.cast(o.p,b,.3,false),floor=motor.below(b.x,o.p.y+.4,b.z,Math.max(.8,-o.v.y*dt+.8))
      let met=free<l-1e-3||floor&&b.y<floor.y+.35
      o.p.copy(b);o.q.premultiply(spinRock.setFromAxisAngle(c.set(o.v.z,0,-o.v.x).normalize(),9*dt))
      for(const f of foes)if(alive(f)&&f.mode!=='held'&&!o.hits.has(f)&&middle(f,a).distanceTo(o.p)<1.05+.35*f.size){
        o.hits.add(f);d.copy(o.v).setY(0).normalize();strike(f,'dive',d.clone());f.v.y=6;f.air=true;f.hp-=1.5
        if(o.hits.size>2)met=true
      }
      if(met||o.age>4){
        suit.shatter(o.p,13,7);flash(o.p,.9);pop(o.p,'CRASH!');play('heavy');play('scrap')
        for(const f of foes)if(alive(f)&&!o.hits.has(f)&&f.mode!=='held'&&f.p.distanceTo(o.p)<2.8){d.subVectors(f.p,o.p).setY(0).normalize();strike(f,'kick',d.clone());f.v.y=5;f.air=true}
        list.splice(i,1)
      }
    }
  }
  const spinRock=new T.Quaternion()
  function tether(f,dt){
    if(f.carried){
      // Over his head, kicking.
      over(a);a.y-=.35
      f.v.subVectors(a,f.p).multiplyScalar(Math.min(1/dt,16)).clampLength(0,45)
      f.angle=undefined
      return
    }
    // Held on the line: a weight on the end of it, whirled round overhead
    // while the feet are planted, and hanging below in the air.
    const hand=c.copy(motor.position);hand.y+=1.55*(options.actor?.()?.tall??1)
    const planted=motor.action.mode==='ground'&&motor.velocity.length()<9
    f.line+=((planted?2.7:4)-f.line)*Math.min(1,3.4*dt)
    if(planted&&cordAge>.55){
      whirl=Math.min(4.6,whirl+2.6*dt)
      f.angle=(f.angle??Math.atan2(f.p.x-hand.x,f.p.z-hand.z))+dt*(3.2+2.1*whirl)
      a.set(hand.x+Math.sin(f.angle)*f.line,hand.y-.6-.35/(1+whirl),hand.z+Math.cos(f.angle)*f.line)
      f.v.subVectors(a,f.p).multiplyScalar(Math.min(1/dt,12)).clampLength(0,40)
      // Anyone in the way is bowled over.
      for(const o of foes)if(o!==f&&alive(o)&&o.mode!=='reel'&&o.p.distanceToSquared(f.p)<2.2){
        d.set(Math.cos(f.angle),0,-Math.sin(f.angle));strike(o,'kick',d.clone());o.v.y=5;o.air=true
      }
    }else{
      f.angle=undefined;whirl=Math.max(0,whirl-2*dt)
      f.v.y-=G*dt;f.v.multiplyScalar(1-.5*dt)
      d.subVectors(f.p,hand).add(a.set(0,.9,0))
      const far=d.length()
      if(far>f.line){
        d.divideScalar(far)
        const out=f.v.dot(d)-motor.velocity.dot(d)
        if(out>0)f.v.addScaledVector(d,-out)
        f.v.addScaledVector(d,-Math.min(26,(far-f.line)*9))
      }
    }
  }

  // --- The robots ---------------------------------------------------------
  function slide(f,dt){
    const pace=Math.hypot(f.v.x,f.v.z)
    let slammed=0
    if(pace>.05){
      a.copy(f.p).y+=.9;b.copy(a).addScaledVector(d.set(f.v.x,0,f.v.z),dt)
      const far=pace*dt,free=motor.geo.cast(a,b,.32,false)
      if(free<far-1e-4){slammed=pace;f.p.addScaledVector(d,Math.max(0,free-.01)/pace);f.v.x*=-.25;f.v.z*=-.25}
      else {f.p.x+=d.x*dt;f.p.z+=d.z*dt}
    }
    let floor=null
    if(f.v.y<=0||!f.air)floor=motor.below(f.p.x,f.p.y+.6,f.p.z,.7+Math.max(0,-f.v.y*dt)+.05)
    f.p.y+=f.v.y*dt
    if(floor&&f.p.y<=floor.y+.06){
      const fall=-f.v.y
      f.p.y=floor.y;f.v.y=0;f.air=false
      return {floor,fall,slammed}
    }
    f.air=true
    return {floor:null,fall:0,slammed}
  }
  // What the robots need to know of each hero, and who is nearest to one.
  const self={motor,strong,
    tend(f,dt){
      if(held!==f){f.mode='reel';f.wait=.5;f.age=0;f.carried=false;return}
      tether(f,dt)
      if(f.carried){f.p.addScaledVector(f.v,dt);f.air=true;return}
      slide(f,dt);if(f.p.distanceTo(motor.position)>32)letGo()
    },
    // Struck by a robot, unless in the middle of something better.
    struck(f,dir){
      if(blow||hurt>0||motor.action.mode==='swing')return
      clashed=t;hurt=.75;chain=0;state.combo=0;count();play('hit',.8)
      middle(f,a);a.lerp(motor.position,.5);flash(a,.7)
      if(strong())hurt=.32
      else if(!motor.action.wall)motor.fling(dir.x*5.5,4.2,dir.z*5.5)
    },
    puxa(x,y,z){if(strong()||blow)return;motor.fling(x,y,z);options.feel?.(false)},
    singed(){if(blow||hurt>0||strong()||motor.action.mode==='swing')return;hurt=.6;chain=0;state.combo=0;count()},
    harm(force,dir){if(hurt>0||blow&&strong())return;hurt=.8;chain=0;state.combo=0;count();options.feel?.(true);if(strong())hurt=.32;else motor.fling(dir.x*force,force*.75,dir.z*force)}}
  const prey=p=>{let best=self,least=motor.position.distanceToSquared(p);for(const g of guests){const far=g.self.motor.position.distanceToSquared(p);if(far<least){least=far;best=g.self}}for(const g of rede.amigos){const far=g.motor.position.distanceToSquared(p);if(far<least){least=far;best=g}}return best}
  // One kept on another phone: where it is said to be, and between two
  // sayings as it was going; just struck here, it falls on its own.
  function longe(f,dt){
    f.age+=dt;f.fresh-=dt;f.dita=(f.dita??0)+dt
    if(f.prev>0){
      f.prev-=dt
      if(f.wall){f.v.multiplyScalar(Math.exp(-6*dt));return}
      if(f.air)f.v.y-=G*dt
      if(slide(f,dt).floor){f.v.x*=Math.exp(-7*dt);f.v.z*=Math.exp(-7*dt)}
      return
    }
    f.v.copy(f.vai);a.copy(f.vai);if(f.mode==='reel'&&f.air)a.y-=G*.5*f.dita
    a.multiplyScalar(Math.min(.35,f.dita)).add(f.ali)
    if(f.p.distanceToSquared(a)>64)f.p.copy(a);else f.p.lerp(a,1-Math.exp(-11*dt))
    f.yaw+=Math.atan2(Math.sin(f.rumo-f.yaw),Math.cos(f.rumo-f.yaw))*(1-Math.exp(-9*dt))
  }
  function mind(f,dt,striker){
    if(f.remote&&!f.giant){longe(f,dt);return}
    const hunted=prey(f.p),q=hunted.motor.position
    if(f.giant)return
    if(f.boss){if(f.mode==='gone')f.age+=dt;else arena.rule(f,dt);return}
    f.age+=dt;f.fresh-=dt
    if(f.mode==='gone')return
    if(ESTRANHOS[f.kind]&&['stand','wind','punch'].includes(f.mode)&&!f.wall){ESTRANHOS[f.kind](f,dt,hunted,q);return}
    // Up again once it has shaken off the fall.
    if(f.fell&&(f.mode==='stand')&&!f.wraps){f.fell=false;f.fly=true;f.v.set(0,5,0);play('alert')}
    if(f.fly){hover(f,dt);return}
    if(f.mode==='held'){(f.by??self).tend(f,dt);return}
    if(f.mode==='thrown'){
      f.v.y-=G*dt
      const speed=f.v.length(),met=slide(f,dt)
      for(const o of foes)if(o!==f&&alive(o)&&o.mode!=='held'&&f.hits<3&&o.p.distanceToSquared(f.p)<2){
        f.hits++;d.copy(f.v).setY(0).normalize();strike(o,'dive',d.clone());o.v.y=6;o.air=true
      }
      if(met.slammed>9||met.floor&&(speed>12||f.age>.5)){
        if(f.kind==='bomba'){estouro(f);return}
        f.hp-=speed*.16;middle(f,a);flash(a,.95);pop(a,'BLAM!');play('heavy');score(1)
        f.mode='reel';f.wait=.9;f.age=0;f.spin=0
        if(f.hp<=0)finish(f)
      }
      return
    }
    if(f.mode==='tied'){if(!f.wall){if(f.air)f.v.y-=G*dt;f.v.x*=1-4*dt;f.v.z*=1-4*dt;slide(f,dt)}if(f.age>7)f.mode='gone',f.age=1;return}
    if(f.hauled>0){f.hauled-=dt;if(f.hauled<=0){f.v.x*=.15;f.v.z*=.15}}
    if(f.mode==='reel'||f.mode==='bound'){
      if(f.mode==='bound'){f.free-=dt;if(f.free<=0){f.mode=f.wall?'cling':'stand';f.wraps=0;return}}
      if(f.wall){
        f.v.multiplyScalar(Math.exp(-6*dt));f.v.addScaledVector(f.wall,-f.v.dot(f.wall))
        c.copy(f.p).addScaledVector(f.v,dt)
        if(holds(f,c))f.p.copy(c)
      }else{
        // Struck in the air they hang a moment, within reach of the next.
        if(f.air)f.v.y-=G*(hero?.air&&f.age<.5?.35:1)*dt
        const met=slide(f,dt)
        if(met.floor){
          f.v.x*=Math.exp(-7*dt);f.v.z*=Math.exp(-7*dt)
          if(met.fall>13){middle(f,a);a.y=f.p.y+.2;flash(a,.8);play('heavy');f.hp-=1.2;stop=.05}
          if(f.hp<=0)return finish(f)
        }
        if(met.slammed>7){middle(f,a);flash(a,.7);play('hit',1.2);f.hp-=1;f.spin=0}
      }
      if(f.hp<=0&&(f.last-=dt)<=0)return finish(f)
      if(f.mode==='reel'&&f.age>f.wait&&(!f.air||f.wall)&&f.hp>0){f.mode=f.wall?'cling':'stand';f.wait=.3+.8*Math.random();f.spin=0;f.wraps=0}
      if(f.p.y<q.y-120)f.mode='gone',f.age=1
      return
    }
    // Standing or clinging: come closer, wait for a turn, strike.
    d.subVectors(q,f.p)
    const far=d.length()
    f.wait-=dt
    if(f.wall){
      c.copy(d).addScaledVector(f.wall,-d.dot(f.wall))
      const along=c.length()
      f.v.set(0,0,0)
      if(f.mode==='cling'&&along>1.7&&along<30){
        c.multiplyScalar(2.1/along);a.copy(f.p).addScaledVector(c,dt)
        if(holds(f,a)&&!foes.some(o=>o!==f&&o.wall&&o.p.distanceToSquared(a)<1.4)){f.p.copy(a);f.v.copy(c)}
      }
    }else{
      const flat=Math.hypot(d.x,d.z)
      f.v.x=f.v.z=0
      if(f.mode==='stand'&&flat<34&&Math.abs(d.y)<6){
        const keep=f===striker?1.35*f.size:2.9+.5*f.size
        c.set(d.x/flat||0,0,d.z/flat||0)
        const want=flat>keep+.2?(flat>6?4.4:2.7):flat<keep-.7?-1.6:0
        f.v.addScaledVector(c,want)
        // Those waiting circle, and keep off each other.
        if(f!==striker&&flat<5.5)f.v.add(a.set(c.z*f.flip,0,-c.x*f.flip).multiplyScalar(.9))
        for(const o of foes)if(o!==f&&alive(o)&&!o.wall){a.subVectors(f.p,o.p).setY(0);const g=a.length();if(g<1.5&&g>.01)f.v.addScaledVector(a,(1.5-g)*2.4/g)}
        // Not off the edge of the roof.
        a.copy(f.p).addScaledVector(f.v,.28)
        if(!motor.below(a.x,f.p.y+.6,a.z,1.4)){f.v.x=f.v.z=0;f.flip*=-1}
      }
      if(f.air)f.v.y-=G*dt
      slide(f,dt)
      const facing=Math.atan2(d.x,d.z),e=Math.atan2(Math.sin(facing-f.yaw),Math.cos(facing-f.yaw))
      f.yaw+=e*Math.min(1,9*dt)
    }
    if(f===striker&&f.wait<=0&&far<2.5*f.size&&(f.mode==='stand'||f.mode==='cling')){f.mode='wind';f.age=0;play('alert')}
    else if(f.mode==='wind'&&f.age>.72){
      f.mode='punch';f.age=0
      play('swish',.6)
      if(far<2.2*f.size)hunted.struck(f,d.setY(0).normalize().clone())
    }else if(f.mode==='punch'&&f.age>.5){f.mode=f.wall?'cling':'stand';f.wait=1.3+1.4*Math.random()}
  }
  // The odd ones: a spring that comes down on you, a bomb in a hurry, and a
  // magnet that has you by the line.
  const olha=(f,q,dt,k=9)=>{const w=Math.atan2(q.x-f.p.x,q.z-f.p.z);f.yaw+=Math.atan2(Math.sin(w-f.yaw),Math.cos(w-f.yaw))*Math.min(1,k*dt)}
  function estouro(f){
    if(f.foi)return;f.foi=true;middle(f,a);const at=a.clone()
    f.mode='gone';f.age=0;scatter(f);state.score+=100;flash(at,1.5);pop(at,'BUM!');play('boom',1);suit.ring(at.clone().setY(f.p.y+.1),4.2,.4,[2.6,1.2,.3]);suit.ring(at.clone(),3,.3,[2.4,1.6,.5],false,V(0,0,1));ctx.quebra?.nuvem(at,1.8,1,V(0,1,0),.6);options.feel?.(true)
    for(const o of foes)if(o!==f&&alive(o)&&o.mode!=='held'&&o.p.distanceTo(f.p)<4){d.subVectors(o.p,f.p).setY(0).normalize();o.guard=0;strike(o,'dive',d.clone());o.v.y=8;o.air=true;o.hp-=1.5}
    for(const h of [self,...guests.map(g=>g.self),...rede.amigos])if(h.motor.position.distanceTo(f.p)<2.7){d.subVectors(h.motor.position,f.p).setY(0).normalize();h.harm(7,d.clone())}
  }
  const ESTRANHOS={
    salta(f,dt,hunted,q){
      f.v.y-=G*dt;const was=f.air,met=slide(f,dt);olha(f,q,dt,f.air?3:8)
      if(met.floor){
        if(was){f.mola=1;play('mola');if(f.salto){f.salto=false;suit.ring(f.p.clone().setY(f.p.y+.08),2.3,.3,[1.6,1.3,.5]);if(f.p.distanceTo(q)<2)hunted.struck(f,d.subVectors(q,f.p).setY(0).normalize().clone())}}
        f.v.x=f.v.z=0;f.wait-=dt;f.mode=f.wait<.35?'wind':'stand'
        if(f.wait<=0){
          d.subVectors(q,f.p);const far=Math.hypot(d.x,d.z),alto=clamp(d.y,-4,7),T1=clamp(.75+far*.02,.75,1.25);if(far<60){const vy=(alto+.5*G*T1*T1)/T1,go=Math.min(far,24)/T1/(far||1);f.v.set(d.x*go,Math.max(9,vy),d.z*go);f.air=true;f.salto=true;f.mode='stand';play('mola')}
          f.wait=.7+.7*Math.random()
        }
      }
      f.mola=(f.mola??0)*Math.exp(-7*dt)
    },
    bomba(f,dt,hunted,q){
      if(f.air)f.v.y-=G*dt;d.subVectors(q,f.p);const far=d.length(),flat=Math.hypot(d.x,d.z)||1;olha(f,q,dt,12)
      if(f.mode==='wind'){f.v.x=f.v.z=0;slide(f,dt);if(Math.floor(f.age*9)!==Math.floor((f.age-dt)*9))play('bipe');if(f.age>.95)estouro(f);return}
      const v=far<40&&Math.abs(d.y)<7?6.4:0;f.v.x=d.x/flat*v;f.v.z=d.z/flat*v
      a.copy(f.p).addScaledVector(f.v,.25);if(!f.air&&!motor.below(a.x,f.p.y+.6,a.z,1.6))f.v.x=f.v.z=0
      slide(f,dt);if(far<1.8){f.mode='wind';f.age=0;play('alert')}
    },
    ima(f,dt,hunted,q){
      if(f.air)f.v.y-=G*dt;d.subVectors(q,f.p);const far=d.length(),flat=Math.hypot(d.x,d.z)||1;olha(f,q,dt,6);f.v.x=f.v.z=0
      if(f.mode==='stand'){
        const go=far>11?3.4:far<5.5?-2.6:0;f.v.x=d.x/flat*go+d.z/flat*f.flip*.9;f.v.z=d.z/flat*go-d.x/flat*f.flip*.9
        a.copy(f.p).addScaledVector(f.v,.3);if(!motor.below(a.x,f.p.y+.6,a.z,1.4)){f.v.x=f.v.z=0;f.flip*=-1}
        f.wait-=dt;if(f.wait<=0&&far<26){f.mode='wind';f.age=0;play('ima')}
      }else if(f.mode==='wind'){
        if(Math.floor(f.age*7)!==Math.floor((f.age-dt)*7)){middle(f,a);a.y+=.5;b.copy(q).y+=1;c.subVectors(b,a).normalize();suit.ring(a.clone().addScaledVector(c,1+far*(1-f.age)),1.1,.3,[.4,1.3,2],false,c.clone())}
        if(f.age>1){f.mode='punch';f.age=0;const w=motor.geo.occluded(a.copy(f.p).setY(f.p.y+1.4),b.copy(q).setY(q.y+1));if(!w&&far<30&&hunted.puxa){d.normalize();hunted.puxa(-d.x*Math.min(19,6+far),4.5+Math.max(0,-d.y*8),-d.z*Math.min(19,6+far))}}
      }else{if(f.age>.35&&f.age-dt<=.35&&far<2.6)hunted.struck(f,d.setY(0).normalize().clone());if(f.age>.9){f.mode='stand';f.wait=2.6+1.6*Math.random()}}
      slide(f,dt)
    }
  }
  // A place on the face a robot clings to, clear at its feet and its head.
  function holds(f,p){
    for(const y of [.2,1.5]){
      a.copy(p).y+=y;const far=a.addScaledVector(f.wall,.6)&&wallAt(a.clone(),-f.wall.x,-f.wall.z,1.6)
      if(far===null||Math.abs(far-.92)>.2)return false
    }
    return motor.clear(p.x+f.wall.x*.12,p.y,p.z+f.wall.z*.12)
  }

  // --- How they stand -------------------------------------------------------
  const spinQ=new T.Quaternion()
  function carry(f,dt){
    const s=f.pose,k=Math.min(1,14*dt),pace=f.v.length()
    const ease=(o,...x)=>x.forEach((v,i)=>o[i]+=(v-o[i])*k)
    const lean=(v,n=0,w=0,r=0,tip=0,lift=0)=>{s.lean+=(v-s.lean)*k;s.nod+=(n-s.nod)*k;s.twist+=(w-s.twist)*k;s.roll+=(r-s.roll)*k;s.tip+=(tip-s.tip)*k;s.lift+=(lift-s.lift)*k}
    if(f.wall){
      // On the wall: belly to it, hands and feet spread.
      f.yaw=Math.atan2(-f.wall.x,-f.wall.z);f.phase+=dt*pace*.9
      const w=Math.sin(f.phase*6.28)*.35
      ease(s.armL,2.3+w,.5,.5-w);ease(s.armR,2.3-w,.5,.5+w);ease(s.legL,.9-w,.6,1.5-w);ease(s.legR,.9+w,.6,1.5+w)
      lean(.05,-.5,0,0,0,-.1)
      if(f.mode==='wind'){ease(s.armR,2.9,1.3,.9);lean(0,-.3,-.7)}
      if(f.mode==='punch'){ease(s.armR,1.7,1.5,.1);lean(0,-.2,.6)}
    }else if(f.boss&&(f.mode==='wind'||f.mode==='punch')){
      if(f.mode==='wind'){ease(s.armL,2.7,.35,.5);ease(s.armR,2.7,.35,.5);ease(s.legL,.3,.3,.4);ease(s.legR,.1,.3,.3);lean(-.28,-.2)}
      else{for(const e of [s.armL,s.armR]){e[0]+=(.75-e[0])*Math.min(1,30*dt);e[2]+=(.1-e[2])*Math.min(1,30*dt)};ease(s.legL,.7,.3,1.1);ease(s.legR,.4,.3,.9);lean(.55,-.2,0,0,0,-.12)}
    }else if(f.kind==='voador'){
      // Rotors out to the sides; lying on its back once it is down.
      const w=f.fly?0:Math.sin(t*15+f.phase*5)*(f.mode==='reel'?.25:.08)
      ease(s.armL,w,1.5+.1*Math.sin(t*6),0);ease(s.armR,-w,1.5+.1*Math.sin(t*6),0);ease(s.legL,.3+w,.25,.6);ease(s.legR,.3-w,.25,.6)
      a.copy(f.v).applyAxisAngle(up,-f.yaw)
      lean(f.fly?clamp(a.z*.05,-.4,.4):.2,0,0,f.fly?clamp(-a.x*.05,-.4,.4):.5,0,f.fly?.05*Math.sin(t*4+f.phase):-.62)
    }else if(f.kind==='salta'&&f.mode!=='reel'&&f.mode!=='bound'&&f.mode!=='tied'&&f.mode!=='held'&&f.mode!=='thrown'){
      const w=f.air?1:0;ease(s.armL,w?2.4:.4,.7,.5);ease(s.armR,w?2.4:.4,.7,.5);lean(f.air?.15:0,0,0,0,0,(f.mode==='wind'?-.26:0)-.30*(f.mola??0)+.03*Math.sin(t*6+f.phase*6))
    }else if(f.kind==='ima'&&f.mode==='wind'){
      ease(s.armL,1.5,.5,.2);ease(s.armR,1.5,.5,.2);ease(s.legL,.3,.15,.4);ease(s.legR,-.25,.15,.3);lean(-.10,.12)
    }else if(f.mode==='stand'||f.mode==='wind'||f.mode==='punch'){
      f.phase+=dt*pace/1.35
      if(pace>.4)stride(s,f.phase,clamp((pace-2)/4,0,1)*.6)
      else{ease(s.legL,.25,.12,.35);ease(s.legR,-.15,.12,.3);lean(.1,0,0,0,0,-.05+.012*Math.sin(t*5+f.phase*6))}
      if(f.mode==='stand'){ease(s.armL,.7,.25,1.5);ease(s.armR,.7,.25,1.5)}
      if(f.mode==='wind'){ease(s.armR,-1.1,.35,1.5);ease(s.armL,1,.2,1.3);lean(-.08,0,-.75)}
      if(f.mode==='punch'){const j=f.age<.25;s.armR[0]+=((j?1.55:.8)-s.armR[0])*Math.min(1,28*dt);s.armR[2]+=((j?.05:1.3)-s.armR[2])*Math.min(1,28*dt);lean(.3,0,.7)}
    }else if(f.mode==='bound'||f.mode==='tied'||f.mode==='held'){
      const w=f.mode==='tied'?0:Math.sin(t*17+f.phase*9)*.14
      ease(s.armL,.05,-.04,.15);ease(s.armR,.05,-.04,.15);ease(s.legL,.03,-.03,.05);ease(s.legR,.03,-.03,.05);lean(w,0,w,w,0,0)
    }else{
      const w=Math.sin(t*20+f.phase*7)
      ease(s.armL,1.2+.5*w,1.1,.4);ease(s.armR,1.2-.5*w,1.1,.4);ease(s.legL,.7,.2,.7);ease(s.legR,-.3,.2,.6);lean(-.35,-.3)
    }
    f.turn.setFromAxisAngle(up,f.yaw)
    if(f.spin&&(f.air||f.mode==='thrown')){f.roll=(f.roll??0)+f.spin*dt}
    else if(f.mode==='tied'&&!f.wall&&!f.air)f.roll=(f.roll??0)+(1.5-(f.roll??0))*Math.min(1,5*dt)
    else if(f.mode==='held'&&f.angle!==undefined)f.roll=(f.roll??0)+(1.25-(f.roll??0))*Math.min(1,5*dt)
    else {const r=(f.roll??0)%6.283;f.roll=r+((r>3.14?6.283:0)-r)*Math.min(1,10*dt)}
    if(f.mode==='held'&&f.angle!==undefined)f.tumble.set(-Math.cos(f.angle),0,Math.sin(f.angle))
    if(Math.abs(f.roll)>.01&&f.tumble.lengthSq()>.5)f.turn.premultiply(spinQ.setFromAxisAngle(f.tumble,f.roll))
  }

  // A flier keeps its distance above, circles, and spits sparks.
  const sparks=[]
  function hover(f,dt){
    const q=prey(f.p).motor.position
    f.orbit+=dt*.55*f.flip;f.phase+=dt
    const hx=q.x+Math.sin(f.orbit)*6.5,hz=q.z+Math.cos(f.orbit)*6.5,hy=q.y+3.3+.6*Math.sin(f.phase*1.7)
    c.set(hx,hy,hz).sub(f.p)
    f.v.addScaledVector(c,2.6*dt);f.v.multiplyScalar(Math.exp(-1.9*dt)).clampLength(0,9.5)
    for(const o of foes)if(o!==f&&o.fly){a.subVectors(f.p,o.p);const g=a.length();if(g<2.6&&g>.01)f.v.addScaledVector(a,(2.6-g)*3*dt/g)}
    a.copy(f.p);b.copy(f.p).addScaledVector(f.v,dt)
    const l=a.distanceTo(b)
    if(l>1e-5&&motor.geo.cast(a,b,.45,false)<l-1e-4){f.v.multiplyScalar(-.4);f.flip*=-1;f.v.y+=2}
    else f.p.copy(b)
    const under=motor.below(f.p.x,f.p.y,f.p.z,1.6);if(under)f.v.y+=9*dt
    d.subVectors(q,f.p);const far=d.length()
    const facing=Math.atan2(d.x,d.z),e=Math.atan2(Math.sin(facing-f.yaw),Math.cos(facing-f.yaw));f.yaw+=e*Math.min(1,6*dt)
    f.shot-=dt
    if(f.shot<=0&&far<20&&sparks.length<6){
      f.shot=3+2.2*Math.random();middle(f,a);b.copy(q).y+=1
      if(!motor.geo.occluded(a,b)){sparks.push({p:a.clone(),v:b.sub(a).normalize().multiplyScalar(10.5),age:0});play('zap')}
    }
    f.mode='stand';f.air=true
  }
  function shots(dt){
    for(let i=sparks.length-1;i>=0;i--){
      const o=sparks[i];o.age+=dt
      b.copy(o.p).addScaledVector(o.v,dt)
      const l=o.v.length()*dt,wall=motor.geo.cast(o.p,b,.12,false)<l-1e-3
      o.p.copy(b);if(o.remote){if(wall||o.age>4||[self,...rede.amigos].some(h=>h.motor.position.distanceToSquared(o.p)<2))sparks.splice(i,1);continue}const at=prey(o.p);c.copy(at.motor.position).y+=1
      const met=o.p.distanceTo(c)<.95
      if(met)at.singed()
      if(met||wall||o.age>4){flash(o.p,.35);play('hit',.4);sparks.splice(i,1)}
    }
  }

  // One tick, after the motor's own. `yaw` is the view's.
  function step(dt,input,yaw){
    t+=dt;motor.clock=t;view=yaw
    const action=motor.action,x=input.x||0,y=input.y||0
    const fx=-Math.sin(yaw),fz=-Math.cos(yaw)
    aim.set(fx,0,fz)
    if(Math.hypot(x,y)>.3)aim.set(-fz*x+fx*y,0,fx*x+fz*y).normalize()
    const hit=!!input.hit&&!hitWas,cord=!!input.cord,cast=cord&&!cordWas,loosed=!cord&&cordWas
    hitWas=!!input.hit;cordWas=cord
    // Let go of what the last suit was doing.
    if(step.suit!==suit.id){if(suit.raio)suit.raio.on=false;if(held){held.carried=false;held.mode='reel';held.wait=.5;held.age=0;held=null}blow=null;suit.dash=null;stone=null;chain=0;step.suit=suit.id}
    hurling-=dt
    boulders(dt)
    // Down hard out of the sky.
    if(solar()&&action.mode==='land'&&action.age<dt*1.5&&action.impact>17){b.copy(motor.position);shock('quake',b.clone(),aim.clone(),Math.min(1.2,.4+action.impact*.018))}
    // A long drop on those feet shakes the ground.
    if(strong()){
      if(action.mode==='land'&&action.age<dt*1.5&&action.impact>19&&boundAir>.25){b.copy(motor.position);shock('quake',b.clone(),aim.clone(),Math.min(1.15,.45+action.impact*.012))}
      boundAir=action.mode==='air'||action.mode==='jump'?boundAir+dt:action.mode==='land'&&action.age<dt*1.5?boundAir:0
    }
    chainAge+=dt;hurt-=dt;casting-=dt
    if(chainAge>3&&state.combo){state.combo=0;count()}
    if(sayUntil&&t>sayUntil){say?.classList.remove('on');sayUntil=0}

    // Blows are asked for a little ahead, so mashing chains cleanly.
    if(hit)queued=.32
    queued-=dt
    if(stop>0){
      stop-=dt
      if(blow?.foe){motor.velocity.set(0,0,0);if(blow.air||blow.wall)motor.position.copy(blow.end)}
    }else{
      swing(dt)
      if(queued>0&&hurt<.4&&action.mode!=='swim'&&(!blow||blow.done&&blow.age>blow.span*.68)){
        queued=0
        if(held||stone){hurl()}
        else begin()
      }
      // The strongman takes hold with his hands, of a robot or of a rock; the
      // runner circles for as long as the button is down.
      if(strong())lift(cast,cord,loosed,dt)
      else if(solar())olhos(cord,dt)
      else if(quick()){if(cord&&!blow&&hurt<.4){const f=target(12);if(f&&!f.wall)circle(f)}}
      // The rope: a tap wraps, a hold keeps them on the line.
      else if(cast&&!held){cordAge=0;casting=.2;const f=blow?.foe&&alive(blow.foe)?blow.foe:target(24);step.mark=f;if(!f){play('swish',1.3)}}
      if(cord&&roped()){
        cordAge+=dt
        const f=step.mark
        if(!held&&f&&cordAge>.2&&alive(f)&&f.p.distanceTo(motor.position)<30)grab(f)
      }
      if(loosed&&roped()){
        if(held)letGo()
        else if(step.mark&&alive(step.mark)&&cordAge<=.24)wrap(step.mark)
        step.mark=null
      }
      if(!host){
      const ready=foes.filter(f=>!f.remote&&!f.fly&&!f.boss&&f.kind!=='voador'&&!ESTRANHOS[f.kind]).filter(f=>f.mode==='stand'||f.mode==='cling'||f.mode==='wind'||f.mode==='punch')
      const busy=ready.find(f=>f.mode==='wind'||f.mode==='punch')
      const striker=busy??ready.reduce((m,f)=>!m||f.wait+.2*f.p.distanceTo(prey(f.p).motor.position)<m.wait+.2*m.p.distanceTo(prey(m.p).motor.position)?f:m,null)
      for(const f of foes)mind(f,dt,striker)
      shots(dt)
      cars.step(dt,foes.filter(f=>alive(f)&&f.mode!=='held'),(f,kind,dir)=>{strike(f,kind,dir);f.v.y=7;f.air=true})
      }
      hero=null
    }
    if(held&&!foes.includes(held))held=null
    if(!host){
    for(const f of foes)if(!f.giant)carry(f,dt)
    for(let i=foes.length-1;i>=0;i--){
      const f=foes[i]
      if(f.giant)continue
      if(f.mode==='gone'||!f.boss&&f.p.distanceToSquared(prey(f.p).motor.position)>95*95){if(f===held)held=null;foes.splice(i,1)}
    }
    // More turn up once the hero has stood or hung somewhere a while.
    const settled=action.mode==='ground'||!!action.wall
    still=settled?still+dt:0
    rua_?.step(dt)
    if(arena)arena.step(dt)
    else if(state.chefao)calm=6
    else if(!foes.some(alive)){
      if(calm<=0&&wave&&state.fighting){state.fighting=false;calm=9;tell('Tudo limpo!',1.8);play('cheer')}
      calm-=dt
      if(state.enabled&&!state.paz&&calm<=0&&still>1.4&&!input.quiet){state.fighting=gather()>0;if(!state.fighting)calm=1.2}
    }else calm=0
    const fight=foes.length&&foes.some(f=>alive(f)&&!f.wall)?motor.position:null
    street.step(dt,fight)
    }
    for(const o of flashes)o.age+=dt
    while(flashes[0]?.age>.24)flashes.shift()
    for(let i=shards.length-1;i>=0;i--){
      const o=shards[i];o.age+=dt
      if(o.age>1.9){shards.splice(i,1);continue}
      o.v.y-=G*dt;o.p.addScaledVector(o.v,dt)
      if(o.p.y<o.floor+.05){o.p.y=o.floor+.05;o.v.y*=-.35;o.v.x*=.6;o.v.z*=.6}
      else o.q.premultiply(spinQ.setFromAxisAngle(o.w,9*dt))
    }
  }
  // What the hero's body should do now, for player/strike.js.
  const shown={kind:'',u:0,side:1,aim:V()}
  function pose(){
    if(blow?.kind==='cyclone')return suit.pose()
    if(blow?.kind==='flurry'){
      const c=Math.max(0,blow.age/blow.span-.12)*11.8,n=Math.floor(c)
      shown.kind='jab';shown.side=n%2?1:-1;shown.u=.16+.5*(c-n);shown.aim.copy(blow.dir)
      return shown
    }
    if(hurling>0&&strong()){shown.kind='hurl';shown.u=1-hurling/.34;shown.side=1;shown.aim.copy(aim);return shown}
    if(strong()&&(held||stone)){shown.kind='carry';shown.u=.5;shown.aim.set(Math.sin(motor.yaw),0,Math.cos(motor.yaw));return shown}
    if(blow){shown.kind=blow.kind;shown.u=Math.min(1,blow.age/blow.span);
      if(blow.kind==='zip'){const u=shown.u;shown.kind=u<.24?'cast':'dive';shown.u=u<.24?.45:.16+(u-.24)*1.1}
      shown.side=blow.side
      if(blow.foe){middle(blow.foe,a);b.copy(motor.position).y+=1.25;shown.aim.subVectors(a,b).normalize()}else shown.aim.copy(blow.dir)
      return shown}
    if(held){shown.kind='hold';shown.u=.5;middle(held,a);b.copy(motor.position).y+=1.2;shown.aim.subVectors(a,b).normalize();return shown}
    if(hurt>.3){shown.kind='hurt';shown.u=(.75-hurt)/.45;shown.side=1;shown.aim.copy(aim);return shown}
    if(casting>0){shown.kind='cast';shown.u=.45;shown.side=1;if(step.mark){middle(step.mark,a);b.copy(motor.position).y+=1.2;shown.aim.subVectors(a,b).normalize()}else shown.aim.copy(aim);return shown}
    return suit.pose()
  }

  // How much the view should come round this tick to keep the fight in
  // sight: toward whoever is being struck or is about to strike, unless the
  // player is turning it (`busy`).
  function turn(yaw,dt,busy){
    if(busy){turn.rest=.9;return 0}
    turn.rest=(turn.rest??0)-dt
    if(turn.rest>0)return 0
    if(rua_?.on){const x=rua_.pos.x-motor.position.x,z=rua_.pos.z-motor.position.z,want=Math.atan2(-x,-z),e=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw)),over=Math.abs(e)-.22;return x*x+z*z>1&&over>0?Math.sign(e)*Math.min(over,1.4)*3.2*dt:0}
    const f=blow?.foe||(motor.action.mode==='ground'||motor.action.mode==='air'?foes.find(o=>o.mode==='wind'):null)
    if(!f||f.wall)return 0
    const x=f.p.x-motor.position.x,z=f.p.z-motor.position.z
    if(x*x+z*z<.3)return 0
    const want=Math.atan2(-x,-z),e=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw)),over=Math.abs(e)-.55
    return over>0?Math.sign(e)*Math.min(over,1.6)*2.6*dt:0
  }

  const mat=new T.Matrix4(),quat=new T.Quaternion(),one=V(1,1,1),col=new T.Color(),screen=V()
  function rope(i,from,to,r){
    d.subVectors(to,from);const l=d.length()
    quat.setFromUnitVectors(up,d.divideScalar(l||1))
    lines.setMatrixAt(i,mat.compose(from,quat,screen.set(r,l,r)))
  }
  // The wind, the streets and the fight's music (bed.js).
  const under=bed()
  let strung=null,heat=0,horned=0,listened=0,heard=-1,nose=0
  const passed=new Map()
  function strings(){
    const x=motor.action.mode==='swing'?motor.action.anchor:null
    if(x&&(!strung||strung.distanceToSquared(x)>1))play(slimy()?'gosma':'teia')
    if(!x&&strung)play('solta')
    strung=x?(strung??V()).copy(x):null
  }
  // Feet and hands: down on the ground, up a wall, round in the air.
  let modo='',subida=0,truque=null,povo=2,motorista=3
  function corpo(dt){
    const m=motor.action,mode=m.mode
    if((mode==='land'||mode==='ground')&&modo!=='land'&&modo!=='ground'&&modo){const k=clamp((m.impact??0)/26,.12,1.3);play('pouso',k);if(k>.95&&!strong())play('quake',.5)}
    if(mode==='wall'||m.runWall){subida+=motor.velocity.length()*dt;if(subida>1.15){subida=0;play('mao')}}
    modo=mode
    const now=options.actor?.()?.play?.now??null
    if(now!==truque&&(['giro','mortal','pirueta','parafuso'].includes(now)))play('giro')
    truque=now
  }
  // The street has its say: it talks, cheers a hero who comes near, and
  // shouts at a fight. The nearest car pulls away now and then.
  function rua(dt){
    const q=motor.position
    if((povo-=dt)<=0&&street.people?.length){
      povo=.5
      let best=null,least=26*26
      for(const o of street.people){const r=(o.p.x-q.x)**2+(o.p.z-q.z)**2+(o.p.y-q.y)**2;if(r<least&&Math.random()<.6){least=r;best=o}}
      if(best){
        const x=best.p.x-q.x,z=best.p.z-q.z,far=Math.sqrt(least),pan=clamp((x*Math.cos(view)-z*Math.sin(view))/Math.max(5,far),-1,1),g=clamp(1.15-far/26,.12,1)
        if(best.flee>0){play('susto',pan,g);povo=.7+.9*Math.random()}
        else if(far<15&&(motor.velocity.length()>9||motor.action.mode==='swing')){play('viva',pan,g);povo=1.1+1.6*Math.random()}
        else if(best.wave>.4){play('viva',pan,g*.8);povo=2.4+3*Math.random()}
        else{play('conversa',pan,g*.42);povo=1.6+2.4*Math.random()}
      }
    }
    if((motorista-=dt)<=0&&heard>=0&&ctx.cars&&q.y<20){ctx.cars.at(heard,a);const x=a.x-q.x,z=a.z-q.z,far=Math.hypot(x,z);if(far<28)play('acelera',clamp((x*Math.cos(view)-z*Math.sin(view))/Math.max(5,far),-1,1),clamp(1-far/30,.1,.9));motorista=3.5+5*Math.random()}
  }
  function ambience(dt){
    strings();corpo(dt);rua(dt)
    const near=foes.reduce((n,f)=>n+(f.mode!=='gone'&&f.p.distanceToSquared(motor.position)<900),0)
    const want=state.enabled&&near?state.arena?1:Math.min(.8,.25+.12*near):state.arena?.35:0
    heat+=(want-heat)*Math.min(1,dt*(want>heat?1.6:.45));if(heat<.03&&!want)heat=0
    // The nearest car on the move is heard for what it is, and one that finds
    // a hero in its way leans on the horn.
    let car=null
    if(ctx.cars&&motor.position.y<8){
      // Looked for a few times a second, among those that drive.
      if((listened-=dt)<=0){
        listened=.18;heard=-1;let least=900;if(passed.size>80)passed.clear()
        for(let i=0,n=ctx.cars.moving();i<n;i++){
          if(ctx.cars.junk?.has(i))continue
          ctx.cars.at(i,a);const x=a.x-motor.position.x,z=a.z-motor.position.z,r=x*x+z*z
          if(r>=900)continue
          const h=ctx.cars.heading(i),was=passed.get(i)
          // Which way a heading points is learnt from the first car seen to move.
          if(was){const m=(a.x-was[0])*Math.sin(h)+(a.z-was[1])*Math.cos(h);if(Math.abs(m)>.4&&Math.abs(m)<8)nose=Math.sign(m)}
          passed.set(i,[a.x,a.z])
          const ahead=-nose*(x*Math.sin(h)+z*Math.cos(h)),aside=Math.abs(x*Math.cos(h)-z*Math.sin(h))
          // Its nose points at the hero, close and square: it cannot pass.
          if(ahead>1&&ahead<18&&aside<2.1&&motor.position.y<-16.5&&horned<=0){horned=2.4+2.6*Math.random();play(ctx.cars.kind?.(i)==='moto'?'bibi':'buzina',clamp((x*Math.cos(view)-z*Math.sin(view))/Math.max(6,ahead),-1,1),i)}
          // Couriers beep their way between the cars.
          else if(horned<=0&&r<700&&ctx.cars.kind?.(i)==='moto'&&Math.random()<.035){horned=3+4*Math.random();play('bibi',clamp((x*Math.cos(view)-z*Math.sin(view))/Math.max(6,Math.sqrt(r)),-1,1),i)}
          if(r<least){least=r;heard=i}
        }
      }
      horned-=dt
      if(heard>=0){
        ctx.cars.at(heard,a);d.subVectors(a,motor.position);const far=Math.hypot(d.x,d.z)
        car={far:Math.hypot(far,d.y),pan:clamp((d.x*Math.cos(view)-d.z*Math.sin(view))/Math.max(6,far),-1,1)}
      }
    }
    options.sound?.((ac,out)=>under(ac,out,{dt,car,heat:ctx.themed?0:heat,speed:motor.velocity.length(),raio:quick()?motor.velocity.length():0,street:clamp(1-(motor.position.y+19)/70,0,1)}))
  }
  function draw(dt,camera,actor,hide){
    if(!host)ambience(dt);else strings()
    for(const k in crews)crews[k].begin()
    let shields=0
    let n=0,m=0
    if(!host)for(const f of foes){
      if(f.giant)continue
      if(f.guard>0){
        a.set(-.05,.95*f.size,.52*f.size).applyQuaternion(f.turn).add(f.p)
        shield.setMatrixAt(shields,mat.compose(a,f.turn,screen.setScalar(f.size)));shield.setColorAt(shields++,f.colours.top)
      }
      crews[f.kind].set({p:f.p,turn:f.turn,size:f.size*Math.min(1,.25+(.5-Math.max(0,f.fresh))*1.5),pose:f.pose,colours:f.colours})
      const turns=f.mode==='tied'?COILS:f.wraps?f.wraps+1:0
      for(let i=0;i<turns&&n<MOST*COILS;i++){
        a.set(0,(.82+.17*i)*f.size,0).applyQuaternion(f.turn).add(f.p)
        const r=(.3-.035*Math.abs(i-1.2))*f.size
        coils.setMatrixAt(n++,mat.compose(a,quat.setFromAxisAngle(d.set(1,0,.3).normalize(),.16*(i%2?1:-1)).premultiply(f.turn),screen.set(r,f.size*.5,r*.86)))
      }
    }
    for(const k in crews)crews[k].end()
    if(!host){
    shield.count=shields;shield.visible=shields>0;shield.instanceMatrix.needsUpdate=true;if(shield.instanceColor)shield.instanceColor.needsUpdate=true
    orbs.count=sparks.length;orbs.visible=sparks.length>0;sparks.forEach((o,i)=>orbs.setMatrixAt(i,mat.compose(o.p,quat.identity(),screen.setScalar(.13+.03*Math.sin(t*40)))));orbs.instanceMatrix.needsUpdate=true
    cars.draw(camera);street.draw(camera)
    }
    const hand=actor.wrists[blow?.line&&blow.side<0?1:0]
    const line=blow?.line&&alive(blow.line)&&blow.age/blow.span<(blow.kind==='zip'?.62:.75)?blow.line:null
    const f=strong()||quick()?null:held||line||(casting>0?step.mark:null)
    // Thick enough to be seen from where the eye is.
    const thick=Math.max(.011,.0021*camera.position.distanceTo(hand))
    if(f){
      a.set(0,1.05*f.size,0).applyQuaternion(f.turn).add(f.p)
      // Slack hangs in a curve; a taut line is straight.
      const parts=6,sag=held&&f.angle===undefined&&motor.action.mode==='ground'?.35:0
      let from=c.copy(hand).clone()
      for(let i=1;i<=parts;i++){
        const k=i/parts,to=chest.lerpVectors(hand,a,k).clone();to.y-=sag*4*k*(1-k)
        rope(m++,from,to,thick);from=to
      }
    }else if(blow?.kind==='whip'&&roped()){
      // The line whirled out from the hand, its end trailing.
      const arm=actor.wrists[blow.side>0?0:1],u=blow.age/blow.span,long=4.3*Math.min(1,u*5)*Math.min(1,(1-u)*6)
      chest.copy(motor.position);let turn=Math.atan2(arm.x-chest.x,arm.z-chest.z),from=arm.clone()
      for(let i=1;i<=7;i++){const k=i/7,w=turn+blow.side*k*k*.9,to=V(arm.x+Math.sin(w)*long*k,arm.y-.25*k,arm.z+Math.cos(w)*long*k);rope(m++,from,to,thick);from=to}
    }
    cordage.uniforms.slime.value=slimy()?1:0
    lines.count=m;coils.count=n
    bits.count=shards.length
    shards.forEach((o,i)=>{const k=1-Math.max(0,o.age-1.4)/.5;bits.setMatrixAt(i,mat.compose(o.p,o.q,screen.copy(o.s).multiplyScalar(k)));bits.setColorAt(i,o.color)})
    star.count=flashes.length
    flashes.forEach((o,i)=>{const k=o.age/.24;star.setMatrixAt(i,mat.compose(o.p,camera.quaternion,screen.setScalar(o.size*.66*(.55+.65*Math.min(1,k*2.4)))));star.setColorAt(i,col.setRGB(1,o.seed,k>.35?(k-.35)*1.5:0))})
    for(const mesh of [lines,coils,bits,star]){mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
    if(page){
      page.style.display=hide?'none':''
      ctx.brawling=!!blow||t-clashed<1.2
      if(!hide)way?.(performance.now(),view,motor.position,marks({eu:motor.position,foes,portals:ctx.portals?.list,mission:options.mission?.(),online:ctx.others,casas:ctx.casa?.dentro?null:ctx.casas?.portas,chefes:rua_?.on?null:ctx.chefes,friend:(host??guests[0])?.self.motor.position}))
      const w=page.clientWidth||innerWidth,h=page.clientHeight||innerHeight
      for(const o of pops){
        o.age+=dt
        if(o.age>.62){if(o.el.style.opacity!=='0')o.el.style.opacity='0';continue}
        screen.copy(o.p).project(camera)
        const k=Math.min(1,o.age/.1),s=.5+.65*k-.15*Math.min(1,o.age/.22)
        o.el.style.opacity=screen.z>1||Math.abs(screen.x)>1.1?'0':String(Math.min(1,(.62-o.age)/.18))
        o.el.style.transform=`translate(${(screen.x*.5+.5)*w}px,${(.5-screen.y*.5)*h-50*o.age-40}px) translate(-50%,-50%) rotate(${o.tilt}deg) scale(${s})`
      }
    }
  }
  function reset(){if(host){stone=null;suit.dash=null;shards.length=flashes.length=0;held=blow=null;state.combo=0;stop=0;count();return}stone=null;arena?.reset();rua_?.limpa();cars.reset();sparks.length=0;suit.dash=null;foes.length=shards.length=flashes.length=0;held=blow=null;state.combo=0;calm=3;still=0;stop=0;street.clear();count()}
  // Robots on or off, from the menu's settings or the keyboard.
  function toggle(on=!state.enabled){state.enabled=on;if(!on){foes.length=0;held=null}tell(on?'Robôs ligados':'Robôs desligados',1.6);return on}
  function dispose(){page?.remove();for(const mesh of [lines,coils,bits,star,shield,orbs]){ctx.scene.remove(mesh);mesh.dispose?.()}}
  return {self,guests,rede,deFora,finish,alive,kinds:BLOWS,dispose,tell,step,draw,pose,turn,reset,toggle,state,foes,street,page,gather,cars,sparks,recruit,arena,get heat(){return heat},get chefao(){return rua_},get fighting(){return !!state.chefao||state.enabled&&!arena?.over&&foes.some(f=>alive(f)&&f.p.distanceToSquared(motor.position)<900)},get clash(){return t-clashed},get busy(){return !!blow||!!held||!!stone}}
}
