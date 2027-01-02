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
import {turma} from '../../heroi/turma.js'
import {wreckage} from './cars.js'
import {bed,beira} from './bed.js'
import {lugar} from '../../sound/ambiente.js'
import {arena as arenaOf} from './arena.js'
import {chefao} from './chefoes.js'
import {invasores,RUA} from './invasores.js'
import {povo as multidao} from '../../povo/index.js'
import {walkers} from './walkers.js'
import {sounds} from './sounds.js'
import {linha,enfeites} from './mira.js'
import {compass,marks} from '../ui/bussola.js'
import {pinos} from '../ui/pinos.js'
import {tela,medida} from '../../tela.js'
import {icone,poderes} from '../ui/icones.js'
import {modoDe,GOLPES_NOVOS,ARREMATE,MEMBROS} from './estilos.js'
import {efeitos} from './efeitos.js'
import {leve} from '../../leve.js'
import {conta} from '../../mundo/conta.js'
import {forca,descanso} from '../../mundo/poder.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=V(0,1,0),PESO=23.5,MOST=10,COILS=4
const paint=[[0x8fa09c,0x6f8f94],[0xb87a4e,0xa8643c],[0x8494b0,0x5f7396],[0xb5a56c,0x98864a]]
// How long each blow takes, how hard it hits, and where it sends them.
const BLOWS={
  jab:{span:.29,hurt:1,push:2.4}, direto:{span:.31,hurt:1.15,push:3.2}, gancho:{span:.40,hurt:1.8,push:7}, joelho:{span:.40,hurt:1.6,push:3.4,lift:2.6},
  kick:{span:.40,hurt:1.6,push:8}, chute:{span:.42,hurt:1.7,push:8.5}, giratoria:{span:.52,hurt:1.6,push:8.5,wide:2.7}, spin:{span:.52,hurt:1.6,push:8.5,wide:2.7},
  // The feet from under them; down with a boot on one that lies there.
  rasteira:{span:.48,hurt:1.1,push:1.6,lift:4.4,wide:2.5,derruba:true}, pisada:{span:.46,hurt:1.7,push:1.5}, doispes:{span:.50,hurt:2.2,push:10.5,lift:4.4,derruba:true},
  upper:{span:.44,hurt:1.6,push:1.2,lift:11.5}, mortal:{span:.56,hurt:1.7,push:1.2,lift:11.5},
  slam:{span:.46,hurt:3,push:3,lift:-26}, dive:{span:.44,hurt:2.4,push:9.5,lift:4,derruba:true},
  // The strongman's: a sweep of the arm, a clap of thunder, both fists down.
  swat:{span:.46,hurt:2.3,push:15,wide:3,lift:3}, clap:{span:.62,hurt:2.2,push:24,lift:5,far:11},
  quake:{span:.7,hurt:2.6,push:6,lift:11,around:8},
  // Slime: a bite with that whole mouth, and spikes in every direction.
  arranha:{span:.40,hurt:1.5,push:5}, bite:{span:.5,hurt:3.4,push:5}, burst:{span:.62,hurt:2.2,push:12,lift:6,around:5.5},
  // The runner's: a dozen punches in one, and rings round the whole gang.
  // The rope's: straight to them along the line, one pulled in on it, and
  // the line swung round the whole gang.
  zip:{span:.46,hurt:2.2,push:9,lift:3.5,derruba:true}, icar:{span:.46,hurt:.6,push:0}, yank:{span:.44,hurt:.7,push:0}, whip:{span:.56,hurt:1.5,push:10,lift:4,wide:4.6},
  // The flier's: a straight punch that sends them across the street, and the eyes.
  murro:{span:.40,hurt:3.2,push:27,lift:5}, raio:{span:.2,hurt:.75,push:2.2},
  flurry:{span:.56,hurt:.62,push:1.2,times:7}, cyclone:{span:1.35,hurt:.7,push:2}
}
Object.assign(BLOWS,GOLPES_NOVOS,{toque:{span:.2,hurt:.62,push:1.1}})
const WALL=['jab','direto','kick','dive'],SOBE=new Set(['upper','mortal'])
// Up in the air on the rope, with one that was hauled up there.
const ALTO=['jab','direto','joelho','giratoria','kick','slam']
const NEVE=[0xffffff,0xffffff,0xe8f2ff,0xb81f26,0x2f8f55,0xe0a92e].map(c=>new T.Color(c))
const words=['POW!','TUM!','PÁ!','BLAM!','TOIN!','ZÁS!']
// How a run of blows is spoken of, by how many there are in it.
const POSTOS=[[40,'INACREDITÁVEL!','#ff5fae'],[25,'LENDÁRIO!','#c58bff'],[16,'BRABO!','#ff7a3a'],[10,'MASSA!','#ffd23f'],[5,'BOA!','#7dffb0'],[2,'COMBO','#fff3dc']]
const cssDe=c=>'#'+c.toString(16).padStart(6,'0')
// Too big to be thrown about: these blows are not for them.
const DE_PERTO=new Set(['mortal','upper','rasteira','slam','pisada','cyclone','whip','burst','ippon','helice','helicona','machado','compasso','ombrada','furacao','foguete'])
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))

export function brawl(ctx,motor,options={}){
  // A second hero fights the same robots: the first one's fight (`host`)
  // keeps them, moves them and draws them, and this one only strikes.
  const host=options.host??null
  // How hard things fall: another world (cosmos/) has its own.
  let G=PESO*(ctx.gravidade??1)
  // Who there may be to draw, a crew to each kind. In the city all of them
  // stand ready; in the arena each is got ready by the challenge it is in.
  const TURMAS={sucata:()=>turma(ctx,'robo',MOST,'robo',()=>puppets(ctx,'robot',MOST)),voador:()=>puppets(ctx,'drone',6),blindado:()=>turma(ctx,'tanque',4,'robo',()=>puppets(ctx,'tank',4)),noel:()=>turma(ctx,'noel',12,'noel',()=>puppets(ctx,'noel',16)),
    salta:()=>puppets(ctx,'mola',6),bomba:()=>puppets(ctx,'bomba',8),ima:()=>puppets(ctx,'ima',4),verde:()=>puppets(ctx,'verde',8),polvo:()=>puppets(ctx,'polvo',6),bruto:()=>puppets(ctx,'bruto',3),
    apagao:()=>puppets(ctx,'apagao',1),vespa:()=>puppets(ctx,'vespa',1),fantasma:()=>puppets(ctx,'fantasma',4),magnetao:()=>puppets(ctx,'magnetao',1),nevasca:()=>puppets(ctx,'nevasca',1),rei:()=>puppets(ctx,'rei',1),
    rojao:()=>puppets(ctx,'rojao',1),enchente:()=>puppets(ctx,'enchente',1),tatu:()=>puppets(ctx,'tatu',1),carrapicho:()=>puppets(ctx,'carrapicho',1),caco:()=>puppets(ctx,'caco',14)}
  // Those of another world bring their own (cosmos/), made as they turn up.
  if(ctx.turmas)Object.assign(TURMAS,ctx.turmas(ctx))
  const crews={},equipe=k=>crews[k]??=TURMAS[k]()
  if(!host&&!ctx.arena&&!ctx.mundo)for(const k in TURMAS)if(k!=='noel'&&k!=='rei'&&k!=='caco')equipe(k)
  const street=host?.street??walkers(ctx,motor), massa=host||!ctx.povo||!ctx.pavements?null:multidao(ctx,motor), foes=host?.foes??[]
  const guests=[]
  // Friends on other phones (junto/luta.js): their heroes, whom the robots
  // go for too, and a word to whoever keeps the robot that is struck here.
  const rede=host?.rede??{amigos:[],golpe(){},laco(){},toma(){}}
  let calado=false,quem=null
  const state={score:0,combo:0,best:0,enabled:options.enabled!==false}
  let blow=null,queued=0,chain=0,chainAge=9,last='',calm=22,still=0,stop=0,hurt=0,cordAge=0,held=null,casting=0,whirl=0,hero=null
  // The rope: seconds since the whirl was let go of, still coming round; and
  // in the air, how long the hero still hangs there, and which blow is next.
  // `serie`: which of the two runs they are on; `pousou`: down on their feet since the last blow from above.
  let solto=0,altura=0,alto=0,serie=0,pousou=true
  let view=0,hitWas=false,cordWas=false,t=0,wave=0,told=0
  const a=V(),b=V(),c=V(),d=V(),aim=V(0,0,1),chest=V(),near=[]
  // What the suit of the moment can do (powers/).
  const suit=options.suit??{id:'corda',boulders:[],ring(){},shatter(){},pose:()=>null}
  const strong=()=>suit.id==='forte',slimy=()=>suit.id==='covid',roped=()=>suit.id==='corda'||slimy(),quick=()=>suit.id==='veloz',solar=()=>suit.id==='voador'
  const play=(name,...args)=>calado?undefined:options.sound?.(sounds[name](...args))
  const escola=()=>modoDe(options.actor?.()?.quem,suit.id),fx=typeof document==='undefined'||!ctx.scene?.add?null:efeitos(ctx,{pouco:leve});let soco=0,avisou=false
  motor.clock=0

  const cars=host?.cars??wreckage(ctx,motor,{suit,play:(...x)=>play(...x),feel:h=>options.feel?.(h),hurt:(at,reach)=>{
    for(const f of foes)if(alive(f)&&f.mode!=='held'&&f.p.distanceTo(at)<reach){d.subVectors(f.p,at).setY(0).normalize();f.guard=0;strike(f,'dive',d.clone());f.v.y=7;f.air=true;f.hp-=3}}})
  // Each suit has a voice of its own (sounds.js).
  let voiced=0
  function shout(){if(t-voiced<1.1)return;voiced=t;if(strong())play(Math.random()<.4?'grito':'roar');else if(slimy())play('gurgle');else if(quick())play('zoom')}
  suit.som=(name,...x)=>{if(sounds[name])play(name,...x)}
  // --- What the fight shows on the screen -------------------------------
  const page=typeof document!=='undefined'&&options.hud!==false?document.createElement('div'):null
  const pops=[]
  let combo,say,sayUntil=0
  if(page){
    page.className='brawl'+(host?' guest':'')
    page.innerHTML='<div class="combo"><b></b><i></i><em></em><u><s></s></u></div><div class="say" role="status"></div>'+
      '<div class="touch"><button type="button" class="b-hit" data-brawl="hit" aria-label="Bater">'+icone('soco')+'</button><button type="button" class="b-cord" data-brawl="cord" aria-label="Teia">'+icone('teia')+'</button></div>'
    combo=page.querySelector('.combo');say=page.querySelector('.say')
    for(let i=0;i<7;i++){const el=document.createElement('span');el.className='pop';page.append(el);pops.push({el,age:9,p:V(),tilt:0})}
    document.body.append(page)
  }
  const HELP={corda:'Original',forte:'Shape',covid:'Covid',veloz:'Apressadinho',voador:'Capitão Sol'}
  const folha=page?medida(page):tela
  let marcas=[],marcado=0
  const way=page&&compass(page,()=>ctx.compassNorth),alfinetes=page&&pinos(page,(x,z)=>motor.below(x,460,z,700)?.y??motor.position.y)
  // The special's button shows what the suit does with it.
  if(page&&suit.list){
    let first=true
    suit.onchange(now=>{
      const [,does,name,blow_]=poderes[now.id],c=page.querySelector('.b-cord');c.innerHTML=icone(does);c.setAttribute('aria-label',name);page.querySelector('.b-hit').innerHTML=icone(blow_);page.dataset.poder=now.id
      if(!first){tell(HELP[now.id],1.5);play('suit');voiced=-9;shout()}
      first=false
    })
  }
  function tell(text,time=2.6){if(say){say.textContent=text;say.classList.add('on');sayUntil=t+time;ctx.voz?.recado(text)}}
  // (With a colour it is the word of a great blow: bigger, and alone up there for a moment.)
  function pop(at,text,cor){
    if(cor)for(const o of pops)o.age=9;else if(pops.some(o=>o.cor&&o.age<.40))return
    const o=pops.reduce((x,y)=>x.age>y.age?x:y,pops[0])
    if(!o)return
    o.age=0;o.dura=cor?.95:.62;o.p.copy(at);o.tilt=(Math.random()-.5)*(cor?12:22);o.el.textContent=text
    if(!!cor!==!!o.cor)o.el.classList.toggle('grande',!!cor);o.cor=cor;if(cor)o.el.style.setProperty('--m',cor)
  }
  function count(){
    if(!combo)return
    combo.classList.toggle('on',state.combo>1)
    if(state.combo<2)return
    const [,diz,cor]=POSTOS.find(p=>state.combo>=p[0]),M=escola();combo.firstChild.textContent=state.combo+'×';combo.style.setProperty('--c',cor);combo.style.setProperty('--m',cssDe(M.cor))
    if(combo.children[1].textContent!==diz){combo.children[1].textContent=diz;combo.classList.remove('sobe');void combo.offsetWidth;combo.classList.add('sobe')}if(combo.children[2].textContent!==M.nome)combo.children[2].textContent=M.nome
    combo.classList.remove('bump');void combo.offsetWidth;combo.classList.add('bump')
  }

  // The arena, in a place that is one (arena.js).
  const arena=host?.arena??(ctx.arena?arenaOf({ctx,motor,options,page,foes,state,suit,recruit,equipe,play:(...x)=>play(...x),heroes:()=>[self,...guests.map(g=>g.self),...rede.amigos],daqui:()=>[self,...guests.map(g=>g.self)],rede,tell,flash:(...x)=>flash(...x),pop,get inva(){return inva},barra:mostraBarra,larga(){held=null}}):null)
  // The great ones of the streets (chefoes.js).
  let barra=null
  function mostraBarra(on,k=1,nome){if(!page)return;if(!barra){if(!on)return;barra=document.createElement('div');barra.className='boss';barra.innerHTML='<b></b><span><i></i></span>';page.append(barra)}barra.hidden=!on;if(nome&&barra.firstChild.textContent!==nome)barra.firstChild.textContent=nome;barra.querySelector('i').style.width=(100*k).toFixed(1)+'%'}
  const rua_=host||ctx.arena||!ctx.chefes?.length?null:chefao(ctx,{motor,suit,play:(...x)=>play(...x),tell,flash:(...x)=>flash(...x),pop,feel:h=>options.feel?.(h),foes,sparks:{push:o=>sparks.push(o)},pagina:page,
    heroes:()=>[self,...guests.map(g=>g.self),...rede.amigos],vivo:f=>alive(f),ocupado:()=>ctx.missao?.state==='lider',quando:on=>{state.chefao=ctx.chefaoLigado=on;calm=6},venceu:id=>ctx.venceu?.(id),
    chama:(kinds,at)=>{for(const [i,kind] of kinds.entries())for(let k=0;k<12;k++){const w=i*2.1+k*.9,x=at.x+Math.sin(w)*(8+k*.3),z=at.z+Math.cos(w)*(8+k*.3),u=motor.below(x,at.y+2,z,5);if(u&&motor.clear(x,u.y+.02,z)){recruit(V(x,u.y,z),null,false,kind);break}}},
    bar:mostraBarra})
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
  const lines=new T.InstancedMesh(white(new T.CylinderGeometry(1,1,1,6,1,true).translate(0,.5,0),0xf4efe4),cordage,40)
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
  const orbs=new T.InstancedMesh(white(new T.IcosahedronGeometry(1,2),0xffffff,1.6),material,24);orbs.setColorAt(0,new T.Color(1,1,1));orbs.frustumCulled=false;orbs.count=0;ctx.scene.add(orbs)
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
      hp:kind==='caco'?big?8:4:kind==='salta'?3.6:kind==='bomba'?1.2:kind==='ima'?6.5:kind==='blindado'?10:kind==='voador'?3.4:noel?big?7:3.2:big?9:4.5,size:kind==='salta'?1.08:kind==='bomba'?.82:kind==='ima'?1.2:kind==='blindado'?1.3:kind==='voador'?1.3:noel?big?1.42:.92+.2*Math.random():big?1.28:1,big:big||kind==='blindado',mode:wall?'cling':'stand',age:0,wait:.6+1.5*Math.random(),phase:Math.random(),wraps:0,free:0,air:false,flip:Math.random()<.5?1:-1,fresh:.5,
      colours:{skin:new T.Color(k),hair:new T.Color(noel?0xffffff:0xc65a3c),top:new T.Color(noel?k:big?0xa8553c:k),legs:new T.Color(m),shoes:new T.Color(0xffffff)}})
    const cor={salta:0xffc23a,bomba:0x4a5470,ima:0x8fb4d8,caco:0xd9733c}[kind];if(cor)for(const c of Object.values(foes.at(-1).colours))c.set(0xffffff)
    foes.at(-1).cor=cor
    return foes.at(-1)
  }
  // What turns up, one after another: those from the saucer first. Between one lot
  // and the next, so many seconds of peace and up to so many more.
  const SOSSEGO=[42,30]
  const CARTAZ=['aliens','robos','vilao','robos','aliens','robos','vilao'],BANDOS=[['verde','verde','polvo'],['verde','polvo','bruto'],['polvo','verde','bruto','verde'],['bruto','polvo','verde','polvo','verde']]
  let quadro=0,qual=Math.floor(Math.random()*RUA.length)
  function gather(){
    if(inva&&!motor.action.wall&&!motor.action.runWall){
      const k=CARTAZ[quadro%CARTAZ.length],q=motor.position
      if(k==='aliens'&&inva.invade(BANDOS[Math.min(BANDOS.length-1,Math.floor(quadro/4)+(quadro?1:0))])){quadro++;wave++;return 1}
      if(k==='vilao')for(let i=0;i<40;i++){
        const w=Math.atan2(-Math.sin(view),-Math.cos(view))+(i%2?1:-1)*.09*i,r=8.5+(i%3)*1.3,x=q.x+r*Math.sin(w),z=q.z+r*Math.cos(w),u=motor.below(x,q.y+1.3,z,2.6)
        if(!u||u.s?.dynamic||!motor.clear(x,u.y+.02,z)||motor.geo.occluded(a.set(q.x,q.y+1.2,q.z),b.set(x,u.y+1.2,z)))continue
        inva.vilao(RUA[qual++%RUA.length],V(x,u.y,z));quadro++;wave++;return 1
      }
    }
    const q=motor.position,want=Math.min(4,2+Math.floor(wave/2)),wall=motor.action.wall||motor.action.runWall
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
      wave++;play('alert');if(!wall&&CARTAZ[quadro%CARTAZ.length]==='robos')quadro++
      if(!told){told=1;tell(page?.classList.contains('touchy')?'Robôs!':'Robôs! Bater: clique ou J · Teia: botão direito ou K',page?.classList.contains('touchy')?1.8:4)}
      else tell(wall?'Robôs na parede!':'Mais robôs!',1.6)
    }
    return n
  }

  const alive=f=>f.mode!=='gone'&&f.mode!=='tied',DEITA=new Set(['sucata','blindado','noel'])
  const middle=(f,out)=>out.copy(f.p).setY(f.p.y+.95*f.size)
  // --- Who is near, and who is first in view -------------------------------
  // Everyone within reach of the eye is marked (mira.js); `mirado` is the one
  // nearest the middle of the picture, kept until another is plainly nearer.
  let mirado=null,olhada=0
  const enfeite=host?null:enfeites(ctx.scene)
  function vista(dt,camera){
    olhada++;linha.t.value=t;linha.px.value=2*Math.tan(camera.fov*Math.PI/360)/Math.max(320,tela.h)
    let best=null,least=1e9
    for(const [i,f] of foes.entries()){
      if(f.giant)continue
      const vivo=alive(f)&&f.mode!=='held'&&!(f.fresh>.3)&&(f.some??1)>.5,longe=f.p.distanceTo(motor.position);let quer=vivo?1-T.MathUtils.smoothstep(longe,27,34):0
      if(vivo&&longe<36){
        middle(f,a);screen.copy(a).project(camera)
        if(screen.z<1&&Math.abs(screen.x)<1.02&&Math.abs(screen.y)<1.02){
          if((olhada+i)%5===0||f.visto_===undefined){b.copy(camera.position);f.visto_=!motor.geo.occluded(b,a)}
          const custo=Math.hypot(screen.x*Math.min(1,camera.aspect*1.4),screen.y*.8)+longe*.013-(f===mirado?.12:0)+(f.caido?.10:0)+(f.mode==='bound'?.22:0)
          if(f.visto_&&custo<least){least=custo;best=f}
        }else f.visto_=undefined
      }
      if(!host)f.quer=quer
    }
    mirado=best
    if(!host)for(const f of foes)if(!f.giant){const q=f===mirado?2*(f.quer??0):f.quer??0;f.marca=(f.marca??0)+(q-(f.marca??0))*Math.min(1,dt*(q>(f.marca??0)?14:9));if(f.marca<.02)f.marca=0}
    if(enfeite){
      const s=enfeite.seta,f=mirado&&roped()&&!strong()?mirado:null,u=s.material.uniforms.k;u.value+=((f?1:0)-u.value)*Math.min(1,14*dt);s.visible=u.value>.03;if(f)s.position.copy(f.p).setY(f.p.y+(f.fly?1.75:2.12)*f.size+.10*Math.sin(t*7))
    }
  }
  function target(reach,skip=null){
    const q=motor.position
    let best=null,least=1e9
    for(const f of foes){
      if(!alive(f)||f===skip||f.mode==='held'||f.some<.3)continue
      middle(f,a);b.set(q.x,q.y+1,q.z);d.subVectors(a,b)
      const far=d.length()
      if(far>reach+(f.alcance??0))continue
      const ahead=far>.01?(d.x*aim.x+d.z*aim.z)/far:1
      const cost=far*(1.35-.45*ahead)-(f===blow?.foe?1.2:0)-(f===mirado&&far>3.4?2.4:0)+(f.caido?2.2:0)
      if(cost<least&&(f.alcance||!motor.geo.occluded(b,a))){least=cost;best=f}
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
  function score(n){if(calado)return;ctx.esquadrao?.acerto?.(n);clashed=t;state.combo+=n;state.best=Math.max(state.best,state.combo);chainAge=0;if(state.combo>1&&blow?.kind!=='raio')play('nota',state.combo);count()}
  // The great blow that ends a run: a moment to look at it.
  function arremata(kind,at){const M=escola();lento=Math.max(lento,.42);soco=1;stop=.12;fx?.raia(at,M.cor,2.3,.42);fx?.raia(at,M.luz,1.4,.30);fx?.solta(at,blow?.dir,M.luz,18,1.5);suit.ring(at.clone(),2.4,.34,[1.8,1.7,1.5],false,blow?.dir?.clone()??V(0,0,1));pop(at,M.grito[Math.floor(Math.random()*M.grito.length)],cssDe(M.cor));play('arremate');options.feel?.(true)}
  // One kept on another phone falls here at once, and is told of there.
  // How much more than its worth a blow takes: the combo's share, and the level of the power
  // (mundo/poder.js); not on a blow that somebody else struck.
  const nivel=()=>conta.nivel('poder',suit.id),brio=()=>(1+Math.min(.6,state.combo*.02))*(calado?1:forca(nivel()))
  function strike(f,kind,dir){
    if(f.remote){rede.golpe(f,kind,dir,brio(),!!hero?.air);f.prev=.5}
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
    const k=BLOWS[kind],heavy=k.hurt>=1.6
    if(f.copia){inva.errou(f);stop=.03;return}
    if(f.chefe){f.chefe.struck(f,k.hurt*brio(),heavy);stop=kind==='raio'?0:heavy?.085:.045;score(1);return}
    if(f.giant){if(f.remote)return void(stop=heavy?.085:.045,score(1),arena?.santa?.toque(f,k.hurt*brio(),heavy));arena?.santa?.struck(f,k.hurt*brio(),heavy);stop=heavy?.085:.045;score(1);return}
    if(f.boss){
      if(!alive(f))return
      f.hp-=k.hurt*brio();middle(f,a);a.addScaledVector(c.subVectors(motor.position,f.p).setY(0).normalize(),.55*f.size);a.y=Math.min(a.y,motor.position.y+1.6)
      flash(a,heavy?.95:.6);if(!calado&&fx){const M=escola();fx.solta(a,dir,M.luz,heavy?8:3,1);if(heavy)fx.raia(a,M.cor,1.5)}if(heavy||Math.random()<.4)pop(a,words[Math.floor(Math.random()*words.length)])
      play(heavy?'heavy':'hit',1);play('clang');options.feel?.(heavy);stop=heavy?.085:.045;score(1)
      // (Dizzy once, they take more to be so again: it would be no fight.)
      if(f.mode!=='reel')f.daze+=k.hurt*(f.vilao&&f.ato==='copias'?2.6:1);if(f.vilao)inva.apanhou(f)
      if(f.remote)f.hp=Math.max(.3,f.hp)
      if(f.hp<=0)return finish(f)
      if(f.daze>(f.vilao?12:9)+6*Math.min(4,f.tontos??0)&&!f.remote){f.daze=0;f.tontos=(f.tontos??0)+1;f.mode='reel';f.age=0;f.wait=1.7;pop(a,'TONTO!');play('scrap')}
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
    f.hp-=k.hurt*brio();f.age=0
    middle(f,a);flash(a,heavy?.82:.5);if(!calado&&fx){const M=escola();fx.solta(a,dir,M.luz,heavy?9:4,heavy?1.15:.8);if(heavy)fx.raia(a,M.cor,1.25)}
    if(heavy||Math.random()<.4)pop(a,words[Math.floor(Math.random()*words.length)])
    play(heavy?'heavy':'hit',1);if(!calado)options.feel?.(heavy)
    stop=heavy?.085:.045
    score(1)
    f.v.copy(dir).multiplyScalar(k.push/(f.big?1.7:1))
    if(k.lift)f.v.y=k.lift*(f.big&&k.lift>0?.8:1);else if(f.air||hero?.air)f.v.y=2.5
    f.air=f.air||!!k.lift||(!!hero?.air&&!f.wall)
    if(f.wall&&(kind==='dive'||kind==='slam'||f.hp<=0)){f.v.addScaledVector(f.wall,8).setY(5);f.wall=null;f.air=true}
    f.mode='reel';f.wait=f.kind==='voador'?4.2:.42+(k.hurt<1.3?0:.25);f.voa=!!k.derruba||(k.lift??0)>8;if(f.caido&&!f.air)f.wait=1.1
    f.spin=k.derruba||kind==='slam'||kind==='murro'||f.hp<=0&&heavy?8:0;f.tumble.set(dir.z,0,-dir.x)
    // Beaten already, it is kept in the air by a few blows more, not for ever.
    if(f.hp<=0){f.morto=(f.morto??0)+1;f.last=f.morto>5?.04:.5;ultimo()}
  }
  function finish(f){
    if(f.mode==='gone')return
    if(f.kind==='bomba'&&!f.foi){estouro(f);return}
    // Small change for a robot of the street, something more for a villain (mundo/tabela.js).
    if(!calado&&!f.remote&&!f.copia)conta.fez(f.vilao?'vilao':'rua')
    // Somebody else's, who says what becomes of it (cosmos/bando.js).
    if(f.fim){f.mode='gone';state.score+=f.boss?1000:f.big?300:100;f.fim(f);return}
    if(f.vilao){state.score+=1000;inva.derrota(f);return}
    if(ESPACO.has(f.kind)){f.mode='gone';scatter(f);middle(f,a);play('squelch');play('pluf');pop(a,'PLUFT!');suit.ring(a,2.4,.3,[1,2,.5],false,V(0,0,1));flash(a,.8);state.score+=f.big?300:120;return}
    f.mode='gone';scatter(f);if(f.kind==='noel'){play('neve');middle(f,a);suit.ring(a,2.2,.35,[1.6,1.8,2.2],false,V(0,0,1))}else if(f.kind!=='sucata'){middle(f,a);play('boom',.5);suit.ring(a,2.6,.3,[2.2,1.2,.4],false,V(0,0,1))};play('scrap');state.score+=f.big?300:100
    middle(f,a);flash(a,.95)
  }
  let salto=0,puxoes=0,saltou=-9
  function begin(){
    const action=motor.action,wall=!!action.wall,air=!wall&&action.mode!=='ground'&&action.mode!=='land'
    // Whoever is about, they go straight for them: farther off for those who
    // can get there in a bound.
    let f=target(wall?15:solar()?30:roped()?(slimy()?20:26):quick()?22:16)
    if(chainAge>1.1)chain=serie=0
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
    const own=escola(),list=wall?own.wall??WALL:own[air?'air':'ground']
    let kind=list[chain%list.length]
    if(!wall&&!air){const meio=serie?list.findIndex(k=>SOBE.has(k))+1:0;if(meio+chain>=list.length)chain=serie=0;kind=list[(serie?meio:0)+chain]}
    // A beat waited after a few blows, or the last of them all about to go down: the great blow of their school.
    const so=f&&!air&&!wall&&!f.caido&&!f.wall&&chain>=2,resta=so?foes.filter(o=>alive(o)&&o.hp>0&&o.mode!=='gone'):null
    if(so&&!f.fly&&(chainAge>.48&&chainAge<1.05||resta.length===1&&resta[0]===f&&!f.boss&&!f.giant&&chain>=3&&f.hp<=BLOWS[own.pausa].hurt*1.1)){kind=own.pausa;serie=0;chain=list.length-1}
    // Of something very big, from its skin.
    const longe=f?Math.max(0,f.p.distanceTo(motor.position)-(f.alcance?f.folga+1.6:0)):0
    // One on the ground is stamped on; a step or two off, they leap in.
    if(f&&f.caido&&!f.air&&!air&&!wall&&!strong()&&kind!=='machado')kind='pisada'
    else if(f&&!air&&!wall&&!strong()&&!slimy()&&longe>2.7&&longe<=5.2&&!f.wall&&(chain===0||chain%4===0)&&t-saltou>1.1){kind=salto++%2?'doispes':'dive';saltou=t}
    // From a swing or a long way off, the first blow is a flying kick.
    if(f&&(air&&(action.anchor||motor.velocity.length()>15)||longe>5.2)&&!wall)kind=strong()?(air?'slam':'quake'):'dive'
    // On the rope: along the line to anyone far off or overhead.
    const above=f?f.p.y-motor.position.y:0
    if(f&&roped()&&!wall&&(kind==='dive'&&longe>5.2||above>1.5&&longe>2.6))kind=!air&&above<1.5&&!f.boss&&!f.giant&&!f.wall&&++puxoes%3===0?'yank':'zip'
    if(f?.alcance){if(strong())kind=longe>5.2?'murro':chain%2?'swat':'murro';else if(DE_PERTO.has(kind))kind=roped()&&!slimy()?['direto','kick','giratoria'][chain%3]:quick()?'flurry':slimy()?'bite':'murro'}
    // The whole gang about: the line goes round.
    if(roped()&&!slimy()&&!air&&!wall&&chain%6===3&&foes.filter(o=>alive(o)&&!o.caido&&!o.wall&&o.p.distanceToSquared(motor.position)<21).length>2)kind='whip'
    // In the air with one below: it is hauled up here on the line, and kept
    // up for as long as the blows go on.
    if(f&&roped()&&air&&!wall&&!f.boss&&!f.giant&&!f.wall&&!f.big){
      if(f.leve>0){kind=ALTO[alto%ALTO.length];alto++}
      else if(!f.fly&&above<-.6&&f.p.distanceTo(motor.position)<19){if(pousou){kind='icar';alto=0}else kind='dive'}
    }
    if(kind==='yank'){const o=haul(f);if(o)f=o;else kind='kick'}
    if(kind==='slam'&&!f&&!strong())kind='kick'
    if(kind==='cyclone'&&!f)kind='flurry'
    // Nobody that size goes over a shoulder.
    if(kind==='ippon'&&(!f||f.boss||f.giant||f.big||f.fly||f.copia||f.wall))kind='cruzadao'
    if(kind==='cyclone'){chain++;return circle(f)}
    chain++
    const side=last==='l'?-1:1;last=side>0?'l':'r'
    const start=motor.position.clone()
    blow={kind,foe:f,side,age:0,span:BLOWS[kind].span,start,end:start.clone(),air:air||SOBE.has(kind),wall,done:false,dir:aim.clone()}
    if(kind==='yank'||kind==='icar'){blow.dir.subVectors(f.p,motor.position).setY(0);if(blow.dir.lengthSq()<.01)blow.dir.copy(aim);blow.dir.normalize();blow.line=f;play('rope');if(kind==='icar'){blow.air=true;altura=1.1;motor.fling(0,Math.max(2.4,Math.min(6,motor.velocity.y)),0)}}
    else if(f){
      const gap=(f.folga??0)+(.82+.2*f.size)+(kind==='jab'||kind==='direto'||kind==='flurry'?0:kind==='chute'||kind==='giratoria'||kind==='doispes'||kind==='dive'?.34:.12)+(strong()?.55:0)+(kind==='clap'?1.6:kind==='quake'?.9:0)
      d.subVectors(f.p,motor.position)
      if(wall||f.wall){
        const n=f.wall||action.wall
        blow.dir.copy(d).addScaledVector(n,-d.dot(n))
        if(blow.dir.lengthSq()<.01)blow.dir.copy(up)
        blow.dir.normalize()
      }else{blow.dir.copy(d).setY(0);if(blow.dir.lengthSq()<.01)blow.dir.copy(aim);blow.dir.normalize()}
      if(f.fora&&f.alcance){blow.dir.copy(f.fora).negate();blow.junto=gap}
      blow.end.copy(f.p).addScaledVector(blow.dir,-gap)
      // On the wall the body keeps its own distance from the face.
      if(wall){const n=action.wall;blow.end.addScaledVector(n,d.subVectors(start,blow.end).dot(n))}
      else if(f.wall)blow.end.addScaledVector(f.wall,.35)
      else if(!air&&Math.abs(f.p.y-start.y)<.6)blow.end.y=start.y
      const far=blow.end.distanceTo(start)
      blow.span+=f.alcance?clamp((far-4)*.0062,0,.95):kind==='zip'?clamp(far*.012,0,.3):clamp((far-1.5)*.022,0,.24)
      if(kind==='zip'){blow.air=true;blow.gap=gap;blow.line=f;motor.fling(0,0,0);play('teia')}
      if((air||f.p.y-start.y>.9||f.wall)&&!wall){motor.fling(0,0,0);blow.air=true}
      // Never through a wall: stop short of whatever is between.
      a.copy(start).y+=.9;b.copy(blow.end).y+=.9
      const open=f.alcance?far:motor.geo.cast(a,b,.3,false)
      if(open<far-.01)blow.gap=0,blow.end.lerpVectors(start,blow.end,Math.max(0,open-.05)/far)
      else if(!wall&&!f.wall&&!f.alcance&&kind!=='zip')blow.perto=gap
      // To something that big and that far they go up and over what is between.
      if(f.alcance&&far>9)blow.arco=arco(start,blow.end)
    }
    play('swish',kind==='jab'||kind==='direto'?1:.75)
    if(['clap','quake','bite','burst'].includes(kind))shout()
  }
  // How high a leap from one point to another has to go to clear the roofs.
  function arco(p,q){
    motor.geo.semVivos=true;let H=6
    for(const h of [4,10,18,30,46]){
      H=h;let livre=true;a.copy(p).y+=1.2
      for(let i=1;i<=7&&livre;i++){const u=i/7;b.lerpVectors(p,q,u).y+=1.2+h*4*u*(1-u);const l=a.distanceTo(b);if(motor.geo.cast(a,b,.45,false)<l-.05)livre=false;a.copy(b)}
      if(livre)break
    }
    motor.geo.semVivos=false;return H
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
    const puxa=blow.kind==='yank'||blow.kind==='icar',u=blow.age/blow.span,f=puxa?null:blow.foe,move=zip?clamp((u-.2)/.38,0,1):clamp(u/.4,0,1),ease=zip?move*move*(3-2*move):move*(2-move)
    if(blow.junto&&f&&!blow.done)blow.end.copy(f.p).addScaledVector(blow.dir,-blow.junto)
    // They go with whoever it is until the blow lands, so that it does land on them.
    if(blow.perto&&f&&!blow.done&&!blow.pegou&&alive(f)&&d.subVectors(f.p,blow.start).setY(0).length()<7.5){const y=blow.end.y;if(d.subVectors(f.p,motor.position).setY(0).lengthSq()>.5)blow.dir.lerp(d.normalize(),Math.min(1,10*dt)).normalize();blow.end.copy(f.p).addScaledVector(blow.dir,-blow.perto);if(!blow.air)blow.end.y=y}
    // The line takes them to where it is now, not to where it was.
    if(zip&&blow.gap&&f&&!blow.done){blow.end.copy(f.p).addScaledVector(blow.dir,-blow.gap);if(f.fly)f.v.multiplyScalar(.8)}
    if(puxa){motor.velocity.x*=.6;motor.velocity.z*=.6;if(blow.air)motor.fling(0,blow.kind==='icar'?1.6:1.2,0);motor.yaw=Math.atan2(blow.dir.x,blow.dir.z)}
    if(puxa&&!blow.done&&u>=.36){blow.done=true;if(blow.kind==='icar')ica(blow.foe);else reel(blow.foe)}
    if(f&&u<1){
      if(u<=lands+.03||blow.air||blow.wall){
        a.lerpVectors(blow.start,blow.end,ease);if(blow.arco)a.y+=blow.arco*4*ease*(1-ease)
        if(blow.air||blow.wall)motor.position.copy(a)
        else {motor.position.x=a.x;motor.position.z=a.z}
      }
      motor.velocity.set(0,0,0)
      if(!blow.wall)motor.yaw=Math.atan2(blow.dir.x,blow.dir.z)
    }
    if(blow.kind==='flurry'&&f&&blow.hits!==BLOWS.flurry.times-1&&u>=.2+(blow.hits??0)*.085&&u<.9){
      blow.hits=(blow.hits??0)+1
      if(alive(f)&&f.p.distanceTo(motor.position)<3+(f.folga??0)*1.3){strike(f,'flurry',c.copy(blow.dir).setY(0).normalize());f.v.y=blow.air?1.5:0}
    }
    // Many in one: each a touch, and the last of them the hard one.
    const M_=BLOWS[blow.kind],vezes=blow.kind==='flurry'?0:M_.times??0
    if(vezes&&u>=.20+.60*(blow.hits??0)/(vezes-1)&&(blow.hits??0)<vezes){
      blow.hits=(blow.hits??0)+1;const ultima=blow.hits===vezes;let foi=false
      for(const o of foes){if(!alive(o)||o.mode==='held')continue;const far=o.p.distanceTo(motor.position);if(!(o===f?far<3+(o.folga??0)*1.3:M_.wide&&far<M_.wide+.3))continue
        foi=true;hero={air:blow.air&&!blow.wall};d.subVectors(o.p,motor.position).setY(0);if(d.lengthSq()<.01)d.copy(blow.dir);strike(o,ultima?blow.kind:'toque',d.normalize().clone());if(!ultima){o.v.multiplyScalar(.5);o.v.y=blow.kind==='furacao'?3.2:blow.air?1.5:.8;stop=Math.min(stop,.03)}}
      if(ultima){blow.done=true;if(foi&&f&&ARREMATE.has(blow.kind))arremata(blow.kind,middle(f,a).clone())}else if(foi)blow.done=blow.hits>=vezes-1&&blow.done
    }
    // Taken by the arm, over the shoulder, and down behind.
    if(blow.kind==='ippon'&&f&&!blow.done){
      if(!blow.pegou&&u>=.28){if(alive(f)){blow.pegou=true;meu(f);if(f.guard>0){f.guard=0;play('scrap')}f.wall=null;play('wrap')}else blow.done=true}
      if(blow.pegou){
        // The middle of them goes over the hero's back and down behind, and they turn head first about it.
        const q=clamp((u-.28)/.32,0,1),w=Math.PI*q,k=options.actor?.()?.tall??1,quadril=DEITA.has(f.kind),r=(quadril?5.0:4.71)*q*(1.35-.35*q),L=.92*f.size
        f.p.copy(motor.position).addScaledVector(blow.dir,Math.cos(w)*1.02+(quadril?0:L*Math.sin(r)));f.p.y=motor.position.y+(.95*k+.90*k*Math.sin(w))*(1-q)+(.30+.95*k*Math.sin(w))*q-(quadril?L:L*Math.cos(r))
        f.mode='reel';f.age=0;f.wait=1.3;f.air=true;f.spin=1e-6;f.tumble.set(blow.dir.z,0,-blow.dir.x);f.roll=6.283-r;f.v.set(0,0,0)
        if(q>=1){blow.done=true;hero={air:false};c.copy(blow.dir).setY(0).negate().normalize();strike(f,'ippon',c.clone());f.p.y=motor.position.y+.05;f.v.copy(c).multiplyScalar(2.2);f.v.y=-2;f.spin=0;f.tumble.set(blow.dir.z,0,-blow.dir.x);f.roll=DEITA.has(f.kind)?.8:1.57;f.air=false;f.caido=DEITA.has(f.kind);f.wait=1.5;b.copy(motor.position).addScaledVector(blow.dir,-1.05);suit.racha?.(b,1.6,up,6);suit.shatter?.(b,8,4,b.y);suit.ring(b.clone().setY(b.y+.08),2.8,.36,[1.4,1.2,.8]);play('quake',.5);arremata('ippon',middle(f,a).clone())}
      }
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
      if(f&&ARREMATE.has(blow.kind)&&f.p.distanceTo(motor.position)<5)arremata(blow.kind,middle(f,a).clone())
    }
    if(!blow.done&&u>=lands&&!vezes&&blow.kind!=='ippon'){
      blow.done=true
      const k=BLOWS[blow.kind],q=motor.position
      const wide=k.wide??0
      const reach=strong()?2.7:1.75
      for(const o of foes){
        if(!alive(o)||o.mode==='held')continue
        const far=o.p.distanceTo(q)
        if(o===f?far<reach+1.1+(o.folga??0)*1.3:wide&&far<wide+.3||!f&&far<reach&&d.subVectors(o.p,q).dot(blow.dir)>0){
          d.subVectors(o.p,q).setY(0);if(d.lengthSq()<.01)d.copy(blow.dir)
          hero={air:blow.air&&!blow.wall}
          strike(o,blow.kind,o===f&&!blow.wall?c.copy(blow.dir).setY(0).normalize():c.copy(d).normalize())
          // Kept up there for the next one; or sent down into the street.
          if(roped()&&!o.boss&&!o.giant&&!blow.wall){
            if(blow.kind==='slam'&&blow.air){o.marreta=o.leve>0||alto>3;o.leve=0;if(o.marreta){altura=.5;tell('Combo no alto!',1.5);play('cheer')}}
            else if(SOBE.has(blow.kind)||pousou&&blow.air&&o.air&&blow.kind!=='zip'&&blow.kind!=='dive'){o.leve=1.05;altura=1;o.v.multiplyScalar(SOBE.has(blow.kind)?1:.45);if(!SOBE.has(blow.kind))o.v.y=1.1}
          }
        }
      }
      if(f&&ARREMATE.has(blow.kind)&&!['quake','burst'].includes(blow.kind)&&f.p.distanceTo(q)<reach+3+(f.folga??0)*1.3)arremata(blow.kind,middle(f,a).clone())
      // Straight through them, and on.
      if(blow.kind==='ombrada'&&f&&!blow.air&&!f.alcance){blow.foe=null;blow.passa=true}
      // An uppercut takes the hero up after them.
      if(SOBE.has(blow.kind)&&f){motor.fling(0,10.6,0);blow.foe=null;blow.air=true;chain=alto=0;serie=1}
      if(blow.kind==='slam'&&strong()){motor.fling(0,-34,0);blow.foe=null}
      else if(blow.kind==='slam'&&f){motor.fling(blow.dir.x*2,4,blow.dir.z*2);blow.foe=null;pousou=false;chain=0}
    }
    if(blow.passa&&u<.82){motor.velocity.x=blow.dir.x*9.5;motor.velocity.z=blow.dir.z*9.5}
    if(u>=1){
      // Left with their back to where they began.
      if(blow.kind==='ippon'&&blow.pegou)motor.yaw=Math.atan2(-blow.dir.x,-blow.dir.z)
      // In the air each blow holds the hero up a little longer.
      if(blow.air&&!blow.wall&&blow.kind!=='slam'&&f)motor.fling(0,pousou?3.4:-8,0)
      blow=null
    }
  }

  // Hauled in on the line, to land at the feet, shield or no shield.
  function reel(f){
    if(!f||!alive(f))return
    if(f.copia)return inva.errou(f)
    meu(f);middle(f,a);score(1);play('wrap');options.feel?.(false)
    if(f.guard>0){f.guard=0;play('scrap');suit.shatter(a,8,6,f.p.y);pop(a,'QUEBROU!')}else pop(a,'VEM CÁ!')
    if(f.fly){f.fly=false;f.fell=true}
    d.subVectors(motor.position,f.p);const flat=Math.hypot(d.x,d.z),time=clamp(flat/26,.16,.5),go=Math.max(0,flat-1.35)/time
    f.hp-=BLOWS.yank.hurt;f.wall=null
    f.v.set(d.x/(flat||1)*go,d.y/time+.5*G*time,d.z/(flat||1)*go);f.air=true;f.mode='reel';f.age=0;f.wait=.9;f.spin=0;f.hauled=time
  }
  // Hauled up to where the hero hangs, and left hanging there too.
  function ica(f){
    if(!f||!alive(f))return
    if(f.copia)return inva.errou(f)
    meu(f);middle(f,a);score(1);play('wrap');options.feel?.(false);pop(a,'PRO ALTO!')
    if(f.guard>0){f.guard=0;play('scrap');suit.shatter(a,8,6,f.p.y)}
    f.hp-=BLOWS.icar.hurt;f.wall=null;f.mode='reel';f.age=0;f.wait=.9;f.air=true;f.spin=9;f.tumble.set(blow.dir.z,0,-blow.dir.x)
    const time=clamp(f.p.distanceTo(motor.position)/34,.18,.42)
    b.copy(motor.position).addScaledVector(blow.dir,1.25);b.y+=.35;f.v.subVectors(b,f.p).divideScalar(time)
    f.sobe=time;f.leve=time+1.25;altura=time+1.15
  }
  // --- The rope -----------------------------------------------------------
  // Taken in hand here, it is kept here from now on.
  function meu(f){if(f.remote&&!f.giant){rede.toma(f);f.remote=null;f.rid=null;f.prev=0}}
  function wrap(f){
    if(f.copia)return inva.errou(f)
    if(f.remote&&!f.giant){rede.laco(f);f.prev=.6}
    if(f.chefe){casting=.22;play('rope');f.chefe.struck(f,1.2,false);return}
    if(f.giant&&f.remote){casting=.22;play('rope');score(1);arena?.santa?.toque(f,1.2,false);return}
    if(f.giant){casting=.22;play('rope');arena?.santa?.struck(f,1.2,false);return}
    if(f.boss){casting=.22;play('rope');play('wrap');f.daze+=2.5;f.slow=2.2;middle(f,a);pop(a,'ZUP!');return}
    // Two shots and it is tied up for good; three for the big ones.
    casting=.22;f.wraps=Math.min(3,f.wraps+(f.big?1:2));f.free=6.5;f.age=0;play('wrap');score(1)
    f.v.multiplyScalar(.2)
    // The line hauls a flier down to the feet of whoever threw it.
    if(f.kind==='voador'&&(f.fly||f.air)){f.fly=false;f.fell=true;d.subVectors(quem??motor.position,f.p);const far=d.length();f.v.copy(d).setY(0).normalize().multiplyScalar(Math.min(15,far*1.2)).setY(-6);f.air=true}
    f.guard=0
    middle(f,a)
    if(f.wraps>=3){f.mode='tied';f.age=0;state.score+=150;pop(a,'AMARRADO!');play('cheer')}
    else {f.mode='bound';pop(a,'PRESO!')}
  }
  // --- The line shot -------------------------------------------------------
  // A tap sends the line at the one in view, wherever the hero is: standing,
  // in the air, on a swing. It flies there, and holds what it meets: on the
  // spot, or to the wall behind.
  const tiros=[]
  function mao(){const w=options.actor?.()?.wrists;return w?w[tiro.lado>0?0:1].clone():motor.position.clone().setY(motor.position.y+1.3)}
  function tiro(){
    const f=mirado&&alive(mirado)?mirado:blow?.foe&&alive(blow.foe)?blow.foe:target(30);tiro.lado=-(tiro.lado??1)
    step.mark=f;casting=.26;play('teia')
    const o={f,p:mao(),lado:tiro.lado,age:0,ate:null};if(!f){a.copy(motor.position).y+=1.3;b.copy(a).addScaledVector(aim,24);b.y+=1.5;const l=motor.geo.cast(a,b,.1,false);o.ate=a.clone().lerp(b,Math.min(1,l/a.distanceTo(b)));play('swish',1.3)}
    else if(motor.action.mode==='ground'&&!blow)motor.yaw=Math.atan2(f.p.x-motor.position.x,f.p.z-motor.position.z)
    tiros.push(o);if(tiros.length>4)tiros.shift()
  }
  function voam(dt){
    for(let i=tiros.length-1;i>=0;i--){
      const o=tiros[i];o.age+=dt
      if(o.fim!==undefined){if((o.fim-=dt)<=0)tiros.splice(i,1);continue}
      if(o.f&&!alive(o.f)&&!o.ate)o.ate=o.p.clone()
      if(o.ate)a.copy(o.ate);else middle(o.f,a)
      d.subVectors(a,o.p);const l=d.length(),s=(74+o.age*60)*dt
      if(l<=s+.25||o.age>1.1){o.p.copy(a);o.fim=.13;if(o.f&&!o.ate)prende(o.f,d.setY(0).lengthSq()>.001?d.normalize().clone():aim.clone());else suit.ring(o.p.clone(),.7,.22,[1.5,1.5,1.7],false,aim.clone())}
      else o.p.addScaledVector(d,s/l)
    }
  }
  function prende(f,dir){
    if(!alive(f))return
    middle(f,a);const at=a.clone();suit.ring(at.clone(),1.15*f.size,.26,[1.7,1.7,1.9],false,dir.clone());flash(at,.45);options.feel?.(false)
    wrap(f);if(f.giant||f.boss||f.chefe||f.copia||f.remote||f.wall||f.big||f.kind==='voador'&&f.mode==='tied'&&f.air&&false)return
    // A wall right behind: held to that.
    const longe=wallAt(at,dir.x,dir.z,4.6);if(longe===null||longe<.05)return
    const de=k=>{b.set(at.x-dir.z*k,at.y,at.z+dir.x*k);c.copy(b).addScaledVector(dir,longe+1.5);const l=motor.geo.cast(b,c,.05,false);return l<longe+1.45?b.clone().addScaledVector(dir,l):null},p=de(-.35),q=de(.35);if(!p||!q)return
    const n=V(q.z-p.z,0,-(q.x-p.x)).normalize();if(n.dot(dir)>0)n.negate();if(n.dot(dir)>-.35)return
    f.gruda={t:0,T:.10+longe*.03,de:f.p.clone(),para:f.p.clone().addScaledVector(dir,Math.max(0,longe-.30)).setY(Math.max(f.p.y+.55,f.p.y)),n};f.mode='tied';f.wraps=3;f.age=0;f.fly=false;f.air=false;f.spin=0;f.v.set(0,0,0);pop(at,'GRUDOU!')
  }
  function grudado(f,dt){
    const g=f.gruda;g.t+=dt;const u=Math.min(1,g.t/g.T);f.p.lerpVectors(g.de,g.para,u);f.yaw=Math.atan2(g.n.x,g.n.z);f.v.set(0,0,0);f.air=false
    if(u>=1&&!g.bateu){g.bateu=true;middle(f,a);play('hit',.9);suit.ring(a.clone().addScaledVector(g.n,-.3),1.5,.28,[1.6,1.6,1.8],false,g.n.clone())}
    if(f.age>7)f.mode='gone',f.age=1
  }
  function grab(f){if(f.boss||f.copia)return wrap(f);meu(f);f.fly=false;f.fell=f.kind==='voador';f.guard=0;held=f;f.by=self;f.mode='held';f.wall=null;f.air=true;f.wraps=Math.max(1,f.wraps);f.line=clamp(f.p.distanceTo(motor.position),2.2,20);whirl=0;play('rope');score(1)}
  // Let go of the button: round as far as it must, and off along the way it
  // is going then. Before the first turn it only drops at the feet.
  function letGo(){
    const f=held
    if(!f||f.mode!=='held'){held=null;solto=0;return}
    if(f.angle!==undefined&&whirl>.5){solto||=.001;return}
    held=null;solto=0;esfria('cord',.7)
    if(motor.action.mode==='ground'||motor.action.mode==='land'){f.mode='reel';f.wait=1.1;f.age=0;f.spin=0;f.v.clampLength(0,5);return}
    atira(f)
  }
  function atira(f){
    held=null;solto=0;esfria('cord',1.4)
    middle(f,a)
    // Whirled or swung, it flies where the view points, at what is there.
    const o=target(26,f)
    const pace=clamp(17+whirl*3.4,17,33)
    d.copy(aim)
    if(o)d.subVectors(o.p,f.p).setY(0).normalize()
    f.v.copy(d).multiplyScalar(pace).addScaledVector(motor.velocity,.4)
    f.v.y=o?clamp((o.p.y-f.p.y)*1.1+3,-6,12):5
    f.mode='thrown';f.age=0;f.air=true;f.spin=13;f.tumble.set(d.z,0,-d.x);f.hits=0;f.angle=undefined
    if(motor.action.mode==='ground')motor.yaw=Math.atan2(d.x,d.z)
    lanco=.34;lancoDir.copy(d);play('swish',.6);play('sopro')
  }
  let lanco=0;const lancoDir=V(0,0,1)
  // --- Rest between the great blows -----------------------------------------
  // Each special has a moment before it can be had again; its button fills up
  // as it passes (hud.css, ui.css).
  const recarga={cord:0,grip:0},cheia={cord:1,grip:1},visto={cord:-1,grip:-1}
  let calor=0,quente=false,negou=0
  function esfria(k,s){s*=descanso(nivel());recarga[k]=Math.max(recarga[k],s);cheia[k]=recarga[k]}
  const pode=k=>recarga[k]<=0
  // Asked for too soon: a dull knock, and the button shakes.
  function nega(k){if(t-negou<.25)return;negou=t;play('vazio');const b=botao(k);if(b){b.classList.remove('nega');void b.offsetWidth;b.classList.add('nega')}}
  const botoes={}
  function botao(k){if(!page||host)return null;return botoes[k]??=k==='cord'?page.querySelector('.b-cord'):document.querySelector('.ink-controls [data-hold=grip]')}
  function descansa(dt){
    for(const k in recarga)if(recarga[k]>0){recarga[k]=Math.max(0,recarga[k]-dt);if(!recarga[k]&&cheia[k]>.7)play('pronto')}
    // The eyes grow hot, and have to cool once they are too hot.
    if(solar()){const on=!!suit.raio?.on;calor=clamp(calor+(on?dt/3.2:-dt/(quente?2.0:1.5)),0,1);if(calor>=1&&!quente){quente=true;suit.raio.on=false;const w=options.actor?.()?.eyes;if(w)suit.ring(w.clone(),.7,.3,[2,1,.4],false,aim.clone())}if(quente&&calor<=0){quente=false;play('pronto')}}else{calor=0;quente=false}
    const g=strong()?motor.descanso/.85:recarga.grip/cheia.grip,c=solar()?calor:recarga.cord/cheia.cord
    for(const [k,v] of [['cord',c],['grip',g]]){const q=Math.round(clamp(v||0,0,1)*50)/50;if(q!==visto[k]||k==='cord'&&visto.quente!==quente){visto[k]=q;if(k==='cord')visto.quente=quente;const b=botao(k);if(b){b.style.setProperty('--falta',q);b.classList.toggle('espera',q>0&&!(k==='cord'&&solar()&&!quente))}}}
  }
  // The strongman's hands. `stone`: the rock he holds. `pega`: how far he is
  // with taking hold of something; `lanca`: with throwing it.
  let stone=null,boundAir=0,pega=null,lanca=null
  const PISA=.44,ERGUE=.62,palma=V(),frente=V()
  // Between the two palms, as they were drawn last.
  function maos(out){
    const w=options.actor?.()?.wrists
    if(w)return out.copy(w[0]).add(w[1]).multiplyScalar(.5)
    return out.copy(motor.position).setY(motor.position.y+2)
  }
  function pegando(dt){
    if(!pega)return
    if(!strong()||hurt>.3&&pega.kind==='pedra'&&!stone){solta();return}
    pega.t+=dt
    if(motor.action.mode==='ground'||motor.action.mode==='land'){motor.velocity.x*=.4;motor.velocity.z*=.4}
    motor.yaw=Math.atan2(pega.dir.x,pega.dir.z)
    if(pega.kind==='pedra'){
      if(!pega.bateu&&pega.t>=PISA*.60){
        // The foot goes through the street, and up comes a piece of it.
        pega.bateu=true;const at=pega.at,y=at.y
        suit.racha(at,3.0,up,10);suit.laje(at,1.15,8,9);suit.shatter(at,16,6.5,y);suit.ring(at.clone().setY(y+.08),3.6,.42,[1.3,1.1,.6]);play('quake',.9);play('arranca');options.feel?.(true);ctx.quebra?.nuvem?.(at.clone().setY(y+.3),1.4,.9,V(0,1,0),.5)
        for(const f of foes)if(alive(f)&&!f.boss&&f.mode!=='held'&&f.p.distanceTo(at)<3.4){d.subVectors(f.p,at).setY(0).normalize();strike(f,'kick',d.clone());f.v.y=6;f.air=true}
        stone={p:at.clone().setY(y-.95),v:V(),q:new T.Quaternion().random(),size:.80,kind:Math.floor(Math.random()*3),age:0,held:true,novo:0,hits:new Set()};suit.boulders.push(stone)
      }
      if(stone&&!stone.car){
        const u=(pega.t-PISA*.60)
        // Up out of the hole by itself, and into the hands as they come down for it.
        a.copy(pega.at).setY(pega.at.y-.95+1.55*Math.min(1,u/.34)**.6)
        const k=clamp((pega.t-PISA-ERGUE*.26)/(ERGUE*.16),0,1);maos(palma).addScaledVector(pega.dir,.16*(1-clamp((pega.t-PISA)/ERGUE,0,1)));palma.y+=stone.size*(.25+.42*clamp((pega.t-PISA)/ERGUE,0,1))
        stone.p.lerpVectors(a,palma,k);stone.q.premultiply(spinRock.setFromAxisAngle(c.set(.3,1,.2).normalize(),(1-k)*5*dt))
      }
    }
    if(pega.t>=(pega.kind==='pedra'?PISA:0)+ERGUE){const cedo=!cordWas;pega=null;motor.lento=.72;if(cedo)segura=true}
  }
  let segura=false
  function solta(){
    pega=null;segura=false;motor.lento=1
    if(stone&&!stone.car){const o=stone;stone=null;o.held=false;o.v.set(0,2,0);o.age=0}
    else if(stone?.car){cars.hurl(stone.car,V(0,-1,0),4);stone=null}
  }
  function lift(cast,cord,loosed,dt){
    const chao=motor.action.mode==='ground'||motor.action.mode==='land'
    if(cast&&!held&&!stone&&!pega&&!lanca){
      cordAge=0
      if(!pode('cord'))return nega('cord')
      const f=target(5.2)
      const car=!f&&cars.near(motor.position,4.8)
      if(f?.boss||f?.copia){strike(f,'swat',d.subVectors(f.p,motor.position).setY(0).normalize().clone());esfria('cord',.8)}
      else if(f){frente.subVectors(f.p,motor.position).setY(0);if(frente.lengthSq()<.01)frente.copy(aim);grab(f);f.wraps=0;f.carried=true;pega={kind:'robo',t:0,dir:frente.normalize().clone()};segura=false;shout()}
      else if(car&&chao){frente.subVectors(car.p,motor.position).setY(0).normalize();stone={car:cars.lift(car),held:true,de:car.p.clone()};pega={kind:'carro',t:0,dir:frente.clone()};segura=false;shout()}
      else if(chao){
        const at=motor.position.clone().addScaledVector(aim,1.05),y=motor.below(at.x,at.y+.8,at.z,2)?.y
        if(y!=null){pega={kind:'pedra',t:0,dir:aim.clone(),at:at.setY(y)};segura=false;shout()}
      }
      return
    }
    if(cord)cordAge+=dt
    // Held through the lift and let go: thrown. Only tapped: kept overhead
    // until the button is pressed again.
    if((held||stone)&&!pega&&!lanca&&(segura?cast:loosed&&cordAge>.25))hurl()
  }
  // Beams from the eyes for as long as the button is down: at the nearest of
  // them ahead, else where the view looks.
  let ardor=0,zunido=0,brasa=0,alvo=null,cordWasOlhos=false
  const mira=V(),olho=V()
  function olhos(cord,dt){
    const r=suit.raio;if(!r)return
    if(cord&&!cordWasOlhos&&quente)nega('cord');cordWasOlhos=cord
    if(!cord||hurt>.3||quente){r.on=false;ardor=0;alvo=null;return}
    const who=options.actor?.()
    const h=who?.rig?.find(b=>b.name==='head')
    if(h){h.getWorldPosition(olho);olho.y+=.06*(who.tall??1)}else olho.copy(motor.position).setY(motor.position.y+1.5)
    if(!alvo||!alive(alvo)||alvo.p.distanceTo(motor.position)>70||motor.geo.occluded(olho,middle(alvo,a)))alvo=mirado&&alive(mirado)?mirado:target(64)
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
    queued=0
    if(!strong()){if(held)letGo();return}
    if(!lanca&&!pega){lanca={t:0,foi:false};segura=false;motor.lento=1;play('swish',.8)}
  }
  function lancando(dt){
    if(!lanca)return
    lanca.t+=dt
    const o=target(46,held);if(o){d.subVectors(o.p,motor.position).setY(0).normalize();lanca.dir=d.clone()}else lanca.dir??=aim.clone()
    motor.yaw=Math.atan2(lanca.dir.x,lanca.dir.z)
    if(!lanca.foi&&lanca.t>=.17){lanca.foi=true;arremessa()}
    if(lanca.t>=.42)lanca=null
  }
  function arremessa(){
    if(!held&&!stone)return
    esfria('cord',stone?.car?2.4:1.7)
    const from=maos(V()),o=target(46,held)
    if(stone&&!stone.car)from.copy(stone.p)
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
    if(stone?.car){
      if(!strong()){cars.hurl(stone.car,V(0,-1,0),4);stone=null}
      else{
        maos(a);a.y+=.05;const k=pega?.kind==='carro'?clamp((pega.t-ERGUE*.22)/(ERGUE*.5),0,1):1
        if(k<1){b.copy(stone.de).lerp(a,k*k*(3-2*k));b.y+=.5*Math.sin(Math.PI*k);a.copy(b)}
        cars.hold(stone.car,a,motor.yaw,dt*(k<1?2.4:1.6))
      }
    }
    for(let i=list.length-1;i>=0;i--){
      const o=list[i];o.age+=dt
      if(o.held){
        if(o!==stone||!strong()){list.splice(i,1);if(o===stone)stone=null;continue}
        if(pega)continue
        maos(a);a.y+=o.size*.67;o.p.lerp(a,Math.min(1,26*dt));continue
      }
      o.v.y-=G*.8*dt
      const l=o.v.length()*dt
      b.copy(o.p).addScaledVector(o.v,dt)
      const free=motor.geo.cast(o.p,b,.3,false),floor=motor.below(b.x,o.p.y+.4,b.z,Math.max(.8,-o.v.y*dt+.8))
      let met=free<l-1e-3||floor&&b.y<floor.y+o.size*.6
      o.p.copy(b);o.q.premultiply(spinRock.setFromAxisAngle(c.set(o.v.z,0,-o.v.x).normalize(),9*dt))
      for(const f of foes)if(alive(f)&&f.mode!=='held'&&!o.hits.has(f)&&middle(f,a).distanceTo(o.p)<.55+o.size+.35*f.size){
        o.hits.add(f);d.copy(o.v).setY(0).normalize();strike(f,'dive',d.clone());f.v.y=6;f.air=true;f.hp-=1.5
        if(o.hits.size>2)met=true
      }
      if(met||o.age>4){
        suit.shatter(o.p,18,8);flash(o.p,1.1);pop(o.p,'CRASH!');play('heavy');play('scrap');play('quake',.5);options.feel?.(true)
        if(floor&&b.y<floor.y+1.2)suit.racha(V(o.p.x,floor.y,o.p.z),2.0,up,8);else if(free<l-1e-3){d.copy(o.v).normalize();const w=ctx.quebra?.parede?.(c.copy(o.p).addScaledVector(d,-.8),d,3);if(w)ctx.quebra.golpe(w.at,d.clone(),w.s,{r:1.25,n:.7})}
        for(const f of foes)if(alive(f)&&!o.hits.has(f)&&f.mode!=='held'&&f.p.distanceTo(o.p)<2.8){d.subVectors(f.p,o.p).setY(0).normalize();strike(f,'kick',d.clone());f.v.y=5;f.air=true}
        list.splice(i,1)
      }
    }
  }
  const spinRock=new T.Quaternion()
  function tether(f,dt){
    if(f.carried){
      // Over his head, kicking.
      // Laid across the two hands, on its back.
      const r=f.roll??0;f.tumble.set(Math.sin(motor.yaw),0,Math.cos(motor.yaw));f.yaw=motor.yaw
      maos(a);a.y+=.10+(1-Math.sin(r))*.55*f.size-Math.cos(r)*.95*f.size;a.x+=Math.cos(motor.yaw)*Math.sin(r)*.95*f.size;a.z-=Math.sin(motor.yaw)*Math.sin(r)*.95*f.size
      const k=pega?.kind==='robo'?clamp((pega.t-ERGUE*.16)/(ERGUE*.2),0,1):1
      if(k<1){b.copy(motor.position).addScaledVector(pega.dir,1.15);b.y+=.15;a.lerpVectors(b,a,k)}
      f.v.subVectors(a,f.p).multiplyScalar(Math.min(1/dt,k<1?12:24)).clampLength(0,45)
      f.angle=undefined
      return
    }
    // Held on the line. In the street the feet stay where they are: in it
    // comes, hand over hand, and then round and round, the hero turning with
    // it and leaning out against it. In the air it hangs below.
    const tall=options.actor?.()?.tall??1,hand=c.copy(motor.position);hand.y+=1.5*tall
    const chao=motor.action.mode==='ground'||motor.action.mode==='land'
    if(chao){
      motor.velocity.x=motor.velocity.z=0
      if(f.angle===undefined){
        d.subVectors(f.p,motor.position).setY(0);const far=d.length()
        if(far<.05)d.copy(aim);else d.divideScalar(far)
        motor.yaw=Math.atan2(d.x,d.z)
        a.copy(motor.position).addScaledVector(d,2.2);a.y+=.12+.5*clamp((far-2.2)/6,0,1)
        f.v.subVectors(a,f.p).multiplyScalar(Math.min(1/dt,10)).clampLength(0,26);f.yaw=motor.yaw+Math.PI
        if(f.p.distanceTo(a)<.55||cordAge>1.3){f.angle=motor.yaw;f.line=2.2;f.volta=0;whirl=0}
      }else{
        whirl=Math.min(4.6,whirl+(solto?6:2.6)*dt);if(solto)solto+=dt
        const w=2.4+1.7*whirl,k=clamp(whirl/3.2,0,1),alto=k*k*(3-2*k)
        f.line+=(2.3+.36*whirl-f.line)*Math.min(1,5*dt)
        f.angle+=w*dt;motor.yaw=f.angle;f.yaw=f.angle+Math.PI
        a.set(motor.position.x+Math.sin(f.angle)*f.line,motor.position.y+.12+1.05*tall*alto+.16*alto*Math.sin(f.angle-Math.atan2(aim.x,aim.z)),motor.position.z+Math.cos(f.angle)*f.line)
        f.v.subVectors(a,f.p).multiplyScalar(1/dt).clampLength(0,70)
        // The wind of it, once for each half turn.
        f.volta=(f.volta??0)+w*dt
        if(f.volta>Math.PI){f.volta-=Math.PI;play('sopro',.55+.1*whirl);suit.ring(b.copy(motor.position).setY(motor.position.y+.35+1.1*tall*alto).clone(),f.line+.7,.26,[.20+.09*whirl,.30+.12*whirl,.42+.14*whirl])}
        // Anyone in the way is bowled over.
        d.set(Math.cos(f.angle),0,-Math.sin(f.angle));const go=d.clone()
        for(const o of foes)if(o!==f&&alive(o)&&o.mode!=='reel'&&o.p.distanceToSquared(f.p)<2.4){strike(o,'kick',go.clone());o.v.y=5;o.air=true;stop=0}
        // Let go when it is on its way to where it should fly.
        if(solto){const o=target(26,f);if(o)b.subVectors(o.p,motor.position).setY(0).normalize();else b.copy(aim);if(go.dot(b)>.93||solto>.62)atira(f)}
      }
    }else{
      if(f.angle!==undefined){f.angle=undefined;if(solto)return atira(f)}
      f.line+=(4-f.line)*Math.min(1,3.4*dt);whirl=Math.max(0,whirl-2*dt)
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
      const met=slide(f,dt)
      // Into a wall at that pace, and the line is torn from the hands.
      if(held===f&&f.angle!==undefined&&met.slammed>7){held=null;solto=0;esfria('cord',1);f.angle=undefined;f.hp-=2;middle(f,a);flash(a,.95);pop(a,'BLAM!');play('heavy');score(1);f.mode='reel';f.wait=1;f.age=0;f.spin=0;if(f.hp<=0)finish(f)}
      else if(held===f&&f.p.distanceTo(motor.position)>32)letGo()
    },
    // Struck by a robot, unless in the middle of something better.
    struck(f,dir){
      if(fuga){if(!fuga.livre)perfeita(f);return}
      if(blow||hurt>0||motor.action.mode==='swing')return
      arena?.tomou();clashed=t;hurt=.75;chain=0;state.combo=0;count();play('hit',.8)
      middle(f,a);a.lerp(motor.position,.5);flash(a,.7)
      if(strong())hurt=.32
      else if(!motor.action.wall)motor.fling(dir.x*5.5,4.2,dir.z*5.5)
    },
    puxa(x,y,z){if(strong()||blow)return;motor.fling(x,y,z);options.feel?.(false)},
    singed(){if(blow||hurt>0||strong()||motor.action.mode==='swing')return;hurt=.6;chain=0;state.combo=0;count()},
    harm(force,dir){if(hurt>0||blow&&strong())return;arena?.tomou();hurt=.8;chain=0;state.combo=0;count();options.feel?.(true);if(strong())hurt=.32;else motor.fling(dir.x*force,force*.75,dir.z*force)}}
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
    if(f.remote&&!f.giant&&!f.vilao){longe(f,dt);return}
    const hunted=prey(f.p),q=hunted.motor.position
    if(f.giant)return
    if(f.vilao){inva.manda(f,dt);return}
    f.age+=dt;f.fresh-=dt
    if(f.mode==='gone')return
    if(f.desce&&f.mode!=='held'){inva.desce(f,dt);return}
    if(regraDe(f)&&['stand','wind','punch'].includes(f.mode)&&!f.wall){regraDe(f)(f,dt,hunted,q);return}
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
    if(f.gruda&&f.mode==='tied'){grudado(f,dt);return}
    if(f.mode==='tied'){if(!f.wall){if(f.air)f.v.y-=G*dt;f.v.x*=1-4*dt;f.v.z*=1-4*dt;slide(f,dt)}if(f.age>7)f.mode='gone',f.age=1;return}
    if(f.hauled>0){f.hauled-=dt;if(f.hauled<=0){f.v.x*=.15;f.v.z*=.15}}
    if(f.sobe>0){f.sobe-=dt;if(f.sobe<=0){f.v.set(0,.8,0);f.spin=0}}
    if(f.leve>0){f.leve-=dt;if(!f.air)f.leve=0;else if(!(f.sobe>0)){f.v.x*=1-3*dt;f.v.z*=1-3*dt}}
    if(f.mode==='reel'||f.mode==='bound'){
      if(f.mode==='bound'){f.free-=dt;if(f.free<=0){f.mode=f.wall?'cling':'stand';f.wraps=0;return}}
      if(f.wall){
        f.v.multiplyScalar(Math.exp(-6*dt));f.v.addScaledVector(f.wall,-f.v.dot(f.wall))
        c.copy(f.p).addScaledVector(f.v,dt)
        if(holds(f,c))f.p.copy(c)
      }else{
        // Struck in the air they hang a moment, within reach of the next.
        if(f.air&&!(f.sobe>0))f.v.y-=G*(f.leve>0&&f.v.y<4?.10:hero?.air&&f.age<.5?.35:1)*dt
        const met=slide(f,dt)
        if(met.floor){
          f.v.x*=Math.exp(-7*dt);f.v.z*=Math.exp(-7*dt)
          if(DEITA.has(f.kind)&&(f.voa||met.fall>7)&&f.hp>0){f.voa=false;f.caido=true;f.spin=0;f.wait=f.age+1.15+.35*Math.random();if(met.fall>4)play('baque')}
          if(met.fall>13){middle(f,a);a.y=f.p.y+.2;flash(a,.8);play('heavy');f.hp-=1.2;stop=.05}
          // Struck down out of the sky: the street shows it.
          if(f.marreta){f.marreta=false;b.copy(f.p);suit.racha?.(b,1.7,up,6);suit.shatter(b,8,4,b.y);suit.ring(b.clone().setY(b.y+.08),2.6,.35,[1.4,1.1,.6]);play('quake',.5);options.feel?.(true);f.hp-=1.5}
          if(f.hp<=0)return finish(f)
        }
        if(met.slammed>7){middle(f,a);flash(a,.7);play('hit',1.2);f.hp-=1;f.spin=0}
      }
      if(f.hp<=0&&(f.last-=dt)<=0)return finish(f)
      if(f.mode==='reel'&&f.age>f.wait&&(!f.air||f.wall)&&f.hp>0){f.mode=f.wall?'cling':'stand';f.wait=.3+.8*Math.random();f.spin=0;f.wraps=0;f.caido=f.voa=false}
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
      // On to the next of its blows, a step nearer.
      if(f.mode==='wind'&&f.avanca&&flat>1.45*f.size&&!f.air){f.v.set(d.x/flat*4.6,0,d.z/flat*4.6);a.copy(f.p).addScaledVector(f.v,.2);if(!motor.below(a.x,f.p.y+.6,a.z,1.4))f.v.x=f.v.z=0}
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
    if(f===striker&&f.wait<=0&&far<2.5*f.size&&(f.mode==='stand'||f.mode==='cling')){f.mode='wind';f.age=0;f.avanca=false;f.seq=f.wall||f.kind==='blindado'?1:f.big?2:Math.random()<.42?Math.random()<.3?3:2:1;play('alert');if(hunted===self){aviso=.72;play('sentido')}}
    else if(f.mode==='wind'&&f.age>.72){
      f.mode='punch';f.age=0;f.mao=-(f.mao??1)
      play('swish',.6)
      // The arm is seen to go by; the big ones bring both down on the ground.
      middle(f,a);a.y+=.12*f.size;const baque_=f.big&&f.seq===1&&!f.wall
      fx?.arco(a,f.yaw,(baque_?1.55:1.22)*f.size,{lado:f.mao,tomba:baque_?1.5:.28,cor:f.kind==='noel'?0x8dff5a:0xff5a3a})
      if(baque_){b.copy(f.p).addScaledVector(c.set(Math.sin(f.yaw),0,Math.cos(f.yaw)),1.15*f.size);suit.ring(b.clone().setY(f.p.y+.08),2.2,.32,[1.8,.8,.4]);suit.racha?.(b,1.1,up,5);play('quake',.35)}
      if(far<(baque_?2.5:2.2)*f.size)hunted.struck(f,d.setY(0).normalize().clone())
    }else if(f.mode==='punch'&&f.age>(f.seq>1?.34:.5)){
      // Not one alone: another after it, and quicker to come, while there is somebody there.
      if(--f.seq>0&&far<3.3*f.size&&f===striker){f.mode='wind';f.age=.30;f.avanca=true;if(hunted===self){aviso=.42;play('sentido')}}
      else{f.mode=f.wall?'cling':'stand';f.wait=1.3+1.4*Math.random()}
    }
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
      }else{if(f.age>.35-1e-6&&f.age-dt<=.35-1e-6&&far<2.6)hunted.struck(f,d.setY(0).normalize().clone());if(f.age>.9){f.mode='stand';f.wait=2.6+1.6*Math.random()}}
      slide(f,dt)
    }
  }
  // `regra`: a way of its own, from whoever sent it (game/chamados).
  const regraDe=f=>f.regra??ESTRANHOS[f.kind]??inva?.regras[f.kind]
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
    }else if(inva?.posa[f.kind]&&(f.mode==='stand'||f.mode==='wind'||f.mode==='punch')){inva.posa[f.kind](f,dt,s,ease,lean)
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
    else if(f.gruda&&f.mode==='tied')f.roll=0
    else if(f.mode==='tied'&&!f.wall&&!f.air)f.roll=(f.roll??0)+(1.5-(f.roll??0))*Math.min(1,5*dt)
    else if(f.mode==='held'&&f.carried)f.roll=(f.roll??0)%6.283+(1.5-(f.roll??0)%6.283)*Math.min(1,(pega?4:9)*dt)
    else if(f.mode==='held'&&f.angle!==undefined)f.roll=(f.roll??0)+(.25+1.15*clamp(whirl/3,0,1)-(f.roll??0))*Math.min(1,7*dt)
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

  // Those who are not robots (invasores.js).
  const ESPACO=new Set(['verde','polvo','bruto'])
  // The second player strikes at the same ones, by the first one's rules.
  const inva=host?host.inva:invasores(ctx,{motor,suit,foes,sparks,play:(...x)=>play(...x),flash,pop,tell,feel:h=>options.feel?.(h),recruit,middle,alive,prey,herois:()=>[self,...guests.map(g=>g.self),...rede.amigos],slide,scatter,barra:mostraBarra,fx,vista:()=>Math.atan2(-Math.sin(view),-Math.cos(view))})

  // --- Out of the way ---------------------------------------------------------
  // On their feet with foes about, the dive button is a dodge: a leap back, a
  // cartwheel or a roll, the way the stick says. Just before a blow lands,
  // all goes slow and the one who swung is left open.
  let segura2=0,fuga=null,mergAntes=false,lento=0,ritmo=1,aviso=0
  function foge(dt,input,action){
    const aperta=!!input.dive&&!mergAntes;mergAntes=!!input.dive
    lento-=dt/Math.max(.2,ritmo);const quer=lento>0?.38:1;ritmo+=(quer-ritmo)*(quer<ritmo?1:Math.min(1,dt*10))
    const chao=action.mode==='ground'||action.mode==='land'
    if(aperta&&chao&&!fuga&&!held&&!stone&&!pega&&!lanca&&!state.paz&&(!blow||blow.done||blow.age<.10)){
      const perto=foes.filter(f=>alive(f)&&f.p.distanceToSquared(motor.position)<100)
      if(perto.length){
        const bravo=perto.filter(f=>f.mode==='wind'||f.mode==='punch'&&f.age<.2).sort((x,y)=>x.p.distanceToSquared(motor.position)-y.p.distanceToSquared(motor.position))[0]
        const x=input.x||0,y=input.y||0,go=V()
        if(Math.hypot(x,y)>.3)go.copy(aim);else if(bravo)go.subVectors(motor.position,bravo.p).setY(0).normalize();else go.set(-Math.sin(motor.yaw),0,-Math.cos(motor.yaw))
        if(bravo)motor.yaw=Math.atan2(bravo.p.x-motor.position.x,bravo.p.z-motor.position.z)
        const fx=Math.sin(motor.yaw),fz=Math.cos(motor.yaw),frente=go.x*fx+go.z*fz,lado=go.x*fz-go.z*fx
        fuga={t:0,T:.56,go,tipo:Math.abs(lado)>.6?'lado':frente<0?'tras':'frente',side:lado>0?1:-1};blow=null;queued=0;play('esquiva')
        if(bravo&&(bravo.mode==='punch'||bravo.age>.22))perfeita(bravo)
      }
    }
    if(fuga){
      fuga.t+=dt;const u=fuga.t/fuga.T;if(u>=1||!chao&&u>.5)fuga=null
      else{const v=9.5*(1-u*u*.8);motor.velocity.x=fuga.go.x*v;motor.velocity.z=fuga.go.z*v}
    }
  }
  function perfeita(f){
    lento=.55;middle(f,a);a.copy(motor.position).setY(motor.position.y+1.7*(options.actor?.()?.tall??1));pop(a,'ESQUIVOU!');play('sentido');suit.ring(motor.position.clone().setY(motor.position.y+.08),2.6,.4,[.5,1.3,1.6]);score(1)
    f.mode='reel';f.age=0;f.wait=1.5;f.spin=0;f.v.set(0,0,0);fuga&&(fuga.livre=1)
  }
  // The last one down: a moment to look at it.
  function ultimo(){if(!host&&!calado&&!foes.some(f=>alive(f)&&f.hp>0&&f.mode!=='gone')){lento=.7;options.feel?.(true)}}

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
    if(step.suit!==suit.id){if(suit.raio)suit.raio.on=false;if(held){held.carried=false;held.mode='reel';held.wait=.5;held.age=0;held=null}blow=null;suit.dash=null;solta();lanca=null;stone=null;solto=altura=0;chain=0;step.suit=suit.id;recarga.cord=recarga.grip=0}
    descansa(dt);pegando(dt);lancando(dt)
    boulders(dt)
    // Down hard out of the sky.
    if(solar()&&action.mode==='land'&&action.age<dt*1.5&&action.impact>17){b.copy(motor.position);shock('quake',b.clone(),aim.clone(),Math.min(1.2,.4+action.impact*.018))}
    // A long drop on those feet shakes the ground.
    if(strong()){
      if(action.mode==='land'&&action.age<dt*1.5&&action.impact>19&&boundAir>.25){b.copy(motor.position);shock('quake',b.clone(),aim.clone(),Math.min(1.35,.40+action.impact*.018));if(action.impact>30)play('estrondo')}
      boundAir=action.mode==='air'||action.mode==='jump'?boundAir+dt:action.mode==='land'&&action.age<dt*1.5?boundAir:0
    }
    chainAge+=dt;hurt-=dt;casting-=dt;if(action.mode!=='air'&&action.mode!=='jump')pousou=true
    if(chainAge>3&&state.combo){state.combo=0;count()}
    if(sayUntil&&t>sayUntil){say?.classList.remove('on');sayUntil=0}

    // Blows are asked for a little ahead, so mashing chains cleanly.
    if(hit)queued=.32
    // Held down, one follows another by itself.
    segura2=input.hit?segura2+dt:0;if(segura2>.24&&!blow&&!held&&!stone&&!pega&&!lanca)queued=.1;else if(segura2>.24&&blow?.done)queued=.1
    foge(dt,input,action)
    queued-=dt
    if(stop>0){
      stop-=dt
      if(blow?.foe){motor.velocity.set(0,0,0);if(blow.air||blow.wall)motor.position.copy(blow.end)}
    }else{
      swing(dt)
      if(queued>0&&hurt<.4&&!fuga&&(action.mode!=='swim'||ctx.evento?.on)&&(!blow||blow.done&&blow.age>blow.span*.70)){
        queued=0
        if(pega||lanca){/* Both hands full. */}
        else if(held||stone){hurl()}
        else begin()
      }
      // The strongman takes hold with his hands, of a robot or of a rock; the
      // runner circles for as long as the button is down.
      // (A weapon of the Esquadrão Dino shoots where the rope would go: game/esquadrao/armas.js.)
      if(ctx.armas?.minha){if(cord&&hurt<.4&&!held&&pode('cord')&&ctx.armas.atira(motor.position,motor.yaw))esfria('cord',ctx.armas.ritmo)}
      else if(strong())lift(cast,cord,loosed,dt)
      else if(solar())olhos(cord,dt)
      else if(quick()){if(cord&&!blow&&hurt<.4){if(!pode('cord')){if(cast)nega('cord')}else{const f=target(12);if(f&&!f.wall){circle(f);esfria('cord',BLOWS.cyclone.span+1.9)}}}}
      // The rope: a tap wraps, a hold keeps them on the line.
      else if(cast&&!held){
        if(!pode('cord')){nega('cord');step.mark=null}
        else{cordAge=0;tiro();esfria('cord',.42)}
      }
      if(cord&&roped()&&!ctx.armas?.minha){
        cordAge+=dt
        const f=step.mark
        if(!held&&f&&cordAge>.36&&alive(f)&&f.p.distanceTo(motor.position)<30&&!f.gruda)grab(f)
      }
      if(loosed&&roped()){
        if(held)letGo()
        step.mark=null
      }
      if(!host){
      const ready=foes.filter(f=>!f.remote&&!f.fly&&!f.boss&&f.kind!=='voador'&&!regraDe(f)).filter(f=>f.mode==='stand'||f.mode==='cling'||f.mode==='wind'||f.mode==='punch')
      const busy=ready.find(f=>f.mode==='wind'||f.mode==='punch')
      const striker=busy??ready.reduce((m,f)=>!m||f.wait+.2*f.p.distanceTo(prey(f.p).motor.position)<m.wait+.2*m.p.distanceTo(prey(m.p).motor.position)?f:m,null)
      for(const f of foes)mind(f,dt,striker)
      shots(dt)
      cars.step(dt,foes.filter(f=>alive(f)&&f.mode!=='held'),(f,kind,dir)=>{strike(f,kind,dir);f.v.y=7;f.air=true})
      }
      hero=null
    }
    voam(dt)
    if(held&&!foes.includes(held))held=null
    if(!held)solto=0
    lanco-=dt
    // Between blows up there the hero hangs, for as long as there is someone
    // to strike.
    if(altura>0){
      altura-=dt
      if(!roped()||action.anchor||action.wall||action.mode==='ground'||action.mode==='swim')altura=0
      else if(!blow&&motor.velocity.y<-1){motor.velocity.y=-1;motor.velocity.x*=1-2.5*dt;motor.velocity.z*=1-2.5*dt}
    }
    if(!host){
    inva?.step(dt)
    for(const f of foes)if(!f.giant)carry(f,dt)
    for(let i=foes.length-1;i>=0;i--){
      const f=foes[i]
      if(f.giant)continue
      if(f.mode==='gone'||(!f.boss||f.vilao)&&f.p.distanceToSquared(prey(f.p).motor.position)>(f.vilao?130*130:95*95)){if(f===held)held=null;if(f.vilao)mostraBarra(false);foes.splice(i,1)}
    }
    // More turn up once the hero has stood or hung somewhere a while.
    const settled=action.mode==='ground'||!!action.wall
    still=settled?still+dt:0
    rua_?.step(dt)
    if(arena)arena.step(dt,input)
    else if(state.chefao)calm=6
    else if(!foes.some(alive)){
      // A good while of peace before the next ones: the city is for getting about in, too.
      if(calm<=0&&wave&&state.fighting){state.fighting=false;calm=SOSSEGO[0]+SOSSEGO[1]*Math.random();if(!(sayUntil>t+1.2)){tell('Tudo limpo!',1.8);play('cheer')}}
      calm-=dt
      if(state.enabled&&!state.paz&&!state.resgate&&calm<=0&&still>1.4&&!input.quiet){state.fighting=gather()>0;if(!state.fighting)calm=1.2}
    }else calm=0
    const fight=foes.length&&foes.some(f=>alive(f)&&!f.wall)?motor.position:null
    // Out from under a ship that is coming down (cosmos/cidade.js), too.
    const susto=ctx.esquadrao?.susto??ctx.nave?.susto??ctx.carro?.susto??fight;street.step(dt,susto);massa?.step(dt,susto)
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
    shown.w=1;shown.tipo=undefined
    if(fuga&&!blow){shown.kind='esquiva';shown.tipo=fuga.tipo;shown.side=fuga.side;shown.u=Math.min(1,fuga.t/fuga.T);shown.aim.set(0,0,0);return shown}
    if(blow?.kind==='flurry'||blow?.kind==='metralha'){
      const u=blow.age/blow.span,c=blow.kind==='flurry'?Math.max(0,u-.12)*11.8:Math.max(0,u-.128)/.15,n=Math.floor(c)
      shown.kind='jab';shown.side=n%2?1:-1;shown.u=.22+.44*(c-n);shown.aim.copy(blow.dir)
      return shown
    }
    if(lanca&&strong()){shown.kind='hurl';shown.u=lanca.t/.42;shown.side=1;shown.aim.copy(lanca.dir??aim);return shown}
    if(pega&&strong()){
      const p=pega.kind==='pedra'&&pega.t<PISA;shown.kind=p?'pisa':'ergue';shown.u=p?pega.t/PISA:Math.min(1,(pega.t-(pega.kind==='pedra'?PISA:0))/ERGUE);shown.side=-1;shown.aim.copy(pega.dir);return shown
    }
    if(strong()&&(held||stone)){shown.kind='carry';shown.u=.5;shown.aim.set(Math.sin(motor.yaw),0,Math.cos(motor.yaw));return shown}
    if(blow){shown.kind=blow.kind;shown.u=Math.min(1,blow.age/blow.span);shown.side=blow.side
      if(blow.kind==='icar')shown.kind='yank'
      else if(blow.kind==='jab')shown.side=1
      // Along the line: the throw of it, the pull, and both feet or one.
      else if(blow.kind==='zip'){const u=shown.u;if(u<.20){shown.kind='cast';shown.side=1;shown.u=.45}else if(u<.40){shown.kind='vaiteia';shown.u=(u-.2)/.2}else{shown.kind=blow.side>0?'doispes':'dive';shown.u=u<.60?.20+(u-.40)/.20*.23:.43+(u-.60)/.40*.57}}
      if(blow.foe){middle(blow.foe,a);if(blow.foe.caido)a.y=blow.foe.p.y+.2;b.copy(motor.position).y+=1.25*(options.actor?.()?.tall??1);shown.aim.subVectors(a,b).normalize()}else shown.aim.copy(blow.dir)
      return shown}
    if(held&&held.angle!==undefined){shown.kind='gira';shown.u=.5;shown.w=clamp(whirl/2.4,0,1);shown.phase=held.angle/2.1;shown.side=1;shown.aim.set(Math.sin(motor.yaw),clamp((held.p.y+.6-motor.position.y-1.3)/3,-.5,.3),Math.cos(motor.yaw)).normalize();return shown}
    if(lanco>0&&roped()){shown.kind='larga';shown.u=1-lanco/.34;shown.side=1;shown.aim.copy(lancoDir);return shown}
    if(held){shown.kind='hold';shown.u=.5;middle(held,a);b.copy(motor.position).y+=1.2;shown.aim.subVectors(a,b).normalize();return shown}
    if(hurt>.3){shown.kind='hurt';shown.n=Math.floor(clashed*7)%3;shown.u=(.75-hurt)/.45;shown.side=1;shown.aim.copy(aim);return shown}
    if(casting>0){shown.kind='cast';shown.u=.45;shown.side=tiro.lado??1;if(step.mark){middle(step.mark,a);b.copy(motor.position).y+=1.2;shown.aim.subVectors(a,b).normalize()}else shown.aim.copy(aim);return shown}
    return suit.pose()
  }

  // How much the view should come round this tick to keep the fight in
  // sight: toward whoever is being struck or is about to strike, unless the
  // player is turning it (`busy`).
  function turn(yaw,dt,busy){
    if(busy){turn.rest=.9;return 0}
    turn.rest=(turn.rest??0)-dt
    if(turn.rest>0)return 0
    const ev=ctx.evento?.olhar?.(),la=rua_?.on?rua_.pos:inva?.olhar()
    // Something as big as that is only kept in the picture, not in the middle.
    if(ev){const x=ev.x-motor.position.x,z=ev.z-motor.position.z,want=Math.atan2(-x,-z),e=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw)),over=Math.abs(e)-(blow?.12:.34);return x*x+z*z>9&&over>0?Math.sign(e)*Math.min(over,1.2)*(blow?3.6:1.9)*dt:0}
    if(la){const x=la.x-motor.position.x,z=la.z-motor.position.z,want=Math.atan2(-x,-z),e=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw)),over=Math.abs(e)-(rua_?.on?.22:.09);return x*x+z*z>1&&over>0?Math.sign(e)*Math.min(over,1.4)*3.4*dt:0}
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
  ctx.lugar=lugar
  let molha=0,agua=0,strung=null,heat=0,horned=0,listened=0,heard=-1,nose=0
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
    const todos=massa?.gente.length?massa.gente:street.people;if((povo-=dt)<=0&&todos?.length){
      povo=.5
      let best=null,least=26*26
      for(const o of todos){const r=(o.p.x-q.x)**2+(o.p.z-q.z)**2+(o.p.y-q.y)**2;if(r<least&&Math.random()<.6){least=r;best=o}}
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
    // The place itself: the street far down, the water when it is near.
    {const fechado=!!ctx.evento?.on,p=motor.position,rua=clamp(1-(p.y+19)/90,0,1);if((molha-=dt)<=0){molha=.6;agua=fechado?0:beira(ctx,p.x,p.z)*clamp(1-(p.y+19)/45,0,1)}lugar.passo(options.sound,fechado?{}:{cidade:(.14+.30*rua)*(1-.6*heat)*(1-.4*agua),[ctx.crossing&&!ctx.beiras&&ctx.praia?'praia':'agua']:.62*agua},dt)}
    options.sound?.((ac,out)=>under(ac,out,{dt,car,heat:ctx.themed?0:heat,speed:motor.velocity.length(),raio:quick()?motor.velocity.length():0,street:clamp(1-(motor.position.y+19)/70,0,1)}))
  }
  // Little lines about the head when a blow is on its way.
  const raios=new T.InstancedMesh(new T.PlaneGeometry(.022,.105),new T.MeshBasicMaterial({color:0xffe14a,transparent:true,depthTest:false}),14);raios.frustumCulled=false;raios.count=0;raios.renderOrder=6;ctx.scene.add(raios)
  function avisa(dt,camera,actor){
    aviso-=dt;const k=actor?.eyes&&!actor.alheio?clamp((aviso-.30)*7,0,1)*clamp((.72-aviso)*14,0,1):0;raios.count=0;raios.visible=k>0;if(!k)return
    const tall=Math.max(.72,actor.tall??1);chest.copy(actor.eyes);chest.y+=.05*tall
    for(let i=0;i<7;i++)for(let z=0;z<2;z++){
      const w=-1.25+2.5*i/6,r=(.27+.08*z+.02*Math.sin(t*38+i))*tall,x=Math.sin(w)*r,y=Math.cos(w)*r;a.set(x,y,0).applyQuaternion(camera.quaternion).add(chest)
      raios.setMatrixAt(raios.count++,mat.compose(a,quat.setFromAxisAngle(b.set(0,0,1),-w+(z?-.5:.5)).premultiply(camera.quaternion),screen.setScalar(k*tall)))
    }
    raios.instanceMatrix.needsUpdate=true
  }
  function foco(actor){
    if(!actor)return
    let best=null,least=144;for(const f of foes){if(!alive(f)||f.mode==='held')continue;const r=f.p.distanceToSquared(motor.position)+(f.caido?20:0);if(r<least){least=r;best=f}}
    actor.guarda=!!best&&!best.fly&&(roped()||solar()||quick()||strong()||slimy());actor.olhar=best?middle(best,olhoF).setY(best.p.y+1.5*best.size):null
  }
  const olhoF=V(),raiz=V(),meio_=V()
  // The air each limb cuts, for as long as the blow is on its way.
  function rastros(dt,camera,actor){
    if(!fx)return;soco=Math.max(0,soco-dt*1.7);const u=blow?blow.age/blow.span:1,k=blow&&MEMBROS[blow.kind]
    if(k&&stop<=0&&u>.08&&u<(BLOWS[blow.kind].times?.95:.80)&&actor?.wrists&&!actor.alheio){
      const M=escola(),tall=actor.tall??1;let quais=blow.kind==='swat'||blow.kind==='aubatido'&&blow.side<0?blow.kind==='swat'?blow.side>0?'e':'d':'q':blow.kind==='slam'&&blow.side<0?'ed':k
      for(const x of quais){const mao=x==='e'||x==='d',i=x==='e'?0:x==='d'?1:x==='p'?2:3,ponta=mao?actor.wrists[i]:actor.feet[i===2?1:0];if(!ponta)continue
        meio_.copy(actor.root.position);meio_.y+=(mao?1.22:.90)*tall;raiz.lerpVectors(ponta,meio_,mao?.62:.60);fx.corta(i,ponta,raiz,M.cor,M.luz)}
    }
    fx.desenha(stop>0?0:dt*ritmo,camera,dt*Math.max(.55,ritmo))
    if(combo&&state.combo>1){const s=combo.lastChild.firstChild,v=Math.round(clamp(1-chainAge/3,0,1)*50)/50;if(s.v!==v){s.v=v;s.style.transform='scaleX('+v+')'}}
  }
  function draw(dt,camera,actor,hide){
    avisa(dt,camera,actor);vista(dt,camera);rastros(dt,camera,actor)
    if(!host)ambience(dt);else strings()
    for(const k in crews)crews[k].begin(dt,camera)
    let shields=0
    let n=0,m=0
    if(!host)for(const f of foes){
      if(f.giant)continue
      if(f.guard>0){
        a.set(-.05,.95*f.size,.52*f.size).applyQuaternion(f.turn).add(f.p)
        shield.setMatrixAt(shields,mat.compose(a,f.turn,screen.setScalar(f.size)));shield.setColorAt(shields++,f.colours.top)
      }
      if((f.some??1)>.04)equipe(f.kind).set({f,p:f.p,turn:f.turn,size:f.size*Math.min(1,.25+(.5-Math.max(0,f.fresh))*1.5)*(f.some??1),pose:f.pose,colours:f.colours})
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
    orbs.count=Math.min(24,sparks.length);orbs.visible=sparks.length>0;sparks.forEach((o,i)=>{if(i>23)return;orbs.setMatrixAt(i,mat.compose(o.p,quat.identity(),screen.setScalar(((o.cor?.17:.13)*(o.r??1)+.03*Math.sin(t*40))*clamp((o.p.distanceTo(camera.position)-1.4)/2.4,.05,1))));orbs.setColorAt(i,col.set(o.cor??0xff7a3c))});orbs.instanceMatrix.needsUpdate=orbs.instanceColor.needsUpdate=true
    cars.draw(camera);street.draw(camera);massa?.draw(camera);inva?.draw(dt,camera)
    }
    const hand=held?.angle!==undefined&&!held.carried?chest.addVectors(actor.wrists[0],actor.wrists[1]).multiplyScalar(.5).clone():actor.wrists[blow?.line&&blow.side<0?1:0]
    const line=blow?.line&&alive(blow.line)&&blow.age/blow.span<(blow.kind==='zip'?.62:.75)?blow.line:null
    const f=strong()||quick()?null:held||line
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
    // The shots on their way: the line paid out behind, a knot of it in front.
    for(const o of tiros){
      const de=(actor.wrists?.[o.lado>0?0:1]??motor.position).clone(),k=o.fim!==undefined?o.fim/.13:1,g=Math.max(.012,.0024*camera.position.distanceTo(o.p));let from=de
      d.subVectors(o.p,de);const l=d.length();for(let i=1;i<=5&&m<34;i++){const u=i/5,to=V().lerpVectors(de,o.p,u);to.y+=Math.sin(u*9+o.age*40)*.05*Math.min(1,l*.1)*(1-u);rope(m++,from,to,g*k);from=to}
      if(o.fim===undefined&&m<36){d.divideScalar(l||1);rope(m++,o.p.clone().addScaledVector(d,-.34),o.p,Math.max(.075,g*3.4))}
    }
    if(enfeite){let r=0;for(const f of foes)if(f.gruda?.bateu&&f.mode==='tied'&&r<8){middle(f,a).addScaledVector(f.gruda.n,.16);enfeite.rede.setMatrixAt(r++,mat.compose(a,quat.setFromUnitVectors(d.set(0,0,1),f.gruda.n),screen.setScalar(f.size*Math.min(1,.6+f.gruda.t*3))))}enfeite.rede.count=r;enfeite.rede.visible=r>0;enfeite.rede.instanceMatrix.needsUpdate=true}
    cordage.uniforms.slime.value=slimy()?1:0
    lines.count=m;coils.count=n
    bits.count=shards.length
    shards.forEach((o,i)=>{const k=1-Math.max(0,o.age-1.4)/.5;bits.setMatrixAt(i,mat.compose(o.p,o.q,screen.copy(o.s).multiplyScalar(k)));bits.setColorAt(i,o.color)})
    star.count=flashes.length
    flashes.forEach((o,i)=>{const k=o.age/.24;star.setMatrixAt(i,mat.compose(o.p,camera.quaternion,screen.setScalar(Math.min(o.size*.66*(.55+.65*Math.min(1,k*2.4)),Math.max(0,o.p.distanceTo(camera.position)-1.6)*.13))));star.setColorAt(i,col.setRGB(1,o.seed,k>.35?(k-.35)*1.5:0))})
    for(const mesh of [lines,coils,bits,star]){mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
    if(page){
      page.style.display=hide?'none':''
      ctx.brawling=!!blow||t-clashed<1.2
      if(!hide){
        // What the compass and the pins show, looked at thirty times a second.
        const agora=performance.now()
        if(agora-marcado>=33||agora<marcado){marcado=agora;marcas=marks({limpa:true,eu:motor.position,marca:ctx.marcador?.alvo,so:ctx.alianca?.ocupado?ctx.alianca.outros():null,qgs:ctx.casa?.dentro?.qg?null:ctx.qgs,foes,portals:ctx.portals?.list,mission:options.mission?.(),online:ctx.others,casas:ctx.casa?.dentro?null:ctx.casas?.portas,chefes:rua_?.on?null:ctx.chefes,chamados:ctx.chamados?.alvos(),friend:(host??guests[0])?.self.motor.position,nave:ctx.naveLa?.()})}
        way?.(agora,view,motor.position,marcas);alfinetes?.(agora,camera,motor.position,marcas)
      }
      const w=folha.w||tela.w,h=folha.h||tela.h
      for(const o of pops){
        o.age+=dt
        const D=o.dura??.62;if(o.age>D){if(o.el.style.opacity!=='0')o.el.style.opacity='0';continue}
        screen.copy(o.p).project(camera)
        const k=Math.min(1,o.age/.1),s=.5+.65*k-.15*Math.min(1,o.age/.22)
        o.el.style.opacity=screen.z>1||Math.abs(screen.x)>1.1?'0':String(Math.min(1,(D-o.age)/.18))
        o.el.style.transform=`translate(${(screen.x*.5+.5)*w}px,${(.5-screen.y*.5)*h-50*o.age-(o.cor?.17*h:40)}px) translate(-50%,-50%) rotate(${o.tilt}deg) scale(${s})`
      }
    }
  }
  function reset(){fx?.limpa();soco=0;tiros.length=0;mirado=null;fuga=null;lento=aviso=0;ritmo=1;pega=lanca=null;segura=false;solto=altura=lanco=0;motor.lento=1;if(host){stone=null;suit.dash=null;shards.length=flashes.length=0;held=blow=null;state.combo=0;stop=0;count();return}stone=null;arena?.reset();rua_?.limpa();inva?.reset();cars.reset();sparks.length=0;suit.dash=null;foes.length=shards.length=flashes.length=0;held=blow=null;state.combo=0;calm=3;still=0;stop=0;street.clear();massa?.limpa();count()}
  // Robots on or off, from the menu's settings or the keyboard.
  function toggle(on=!state.enabled){state.enabled=on;if(!on){inva?.reset();foes.length=0;held=null}tell(on?'Robôs ligados':'Robôs desligados',1.6);return on}
  function dispose(){fx?.fora();page?.remove();enfeite?.dispose();for(const mesh of [lines,coils,bits,star,shield,orbs]){ctx.scene.remove(mesh);mesh.dispose?.()}ctx.scene.remove(raios)}
  const ganchos={flash,pop,bar:mostraBarra,heroes:()=>[self,...guests.map(g=>g.self),...rede.amigos]}
  return {massa,ganchos,mundo:{slide,middle,flash,pop,strike,play:(...x)=>play(...x),barra:mostraBarra},foco,devagar(s){if(!host)lento=Math.max(lento,s)},get ritmo(){return ritmo},get soco(){return soco},self,guests,rede,deFora,finish,alive,kinds:BLOWS,dispose,tell,step,draw,pose,turn,reset,toggle,state,foes,street,page,gather,cars,sparks,recruit,arena,inva,get heat(){return heat},get chefao(){return rua_},get fighting(){return !!state.chefao||state.enabled&&!arena?.over&&foes.some(f=>alive(f)&&f.p.distanceToSquared(motor.position)<900)},get clash(){return t-clashed},get busy(){return !!blow||!!held||!!stone},get mirado(){return mirado},get tiros(){return tiros}}
}
