// The first mission, in Goiânia: the robots have run off with the children's
// presents. Someone in the square asks for help; five boxes are found by
// their beams of light, two of them guarded; the robots' leader comes for a
// last fight; and the presents go back to the square, with a party.
// A star on the compass always shows the next thing to do.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {fala} from '../ui/fala.js'
import {icone} from '../ui/icones.js'
import {largavel} from '../ui/larga.js'
import {premiar} from '../roupas.js'
import {sounds} from '../brawl/sounds.js'
import {conta} from '../../mundo/conta.js'
import './missao.css'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const MISSOES=[{id:'presentes',name:'O resgate dos presentes',where:'goiania',place:'Goiânia',text:'Os robôs roubaram os presentes das crianças. Ache os 5 e derrote o líder!',prize:'Roupa Dourada'},
  {id:'maremoto',name:'Maremoto, o gigante do mar',where:'manhattan',place:'Manhattan',text:'Um gigante sai do rio e quebra os prédios com laser nos olhos! Quebre os 4 cristais e mande ele de volta pro portal.',prize:'Roupa do Mar'},
  {id:'esquadrao',name:'Esquadrão Dino',where:'sunset',place:'Cidade dos Heróis',text:'O vilão do dia ataca a praça. Encha a energia, vire Dino, e quando ele ficar gigante chame os seis dinos-robô que se juntam no Dinotitã!',prize:'Traje de Dino, Juan e Kira'}]
const KEY='familia-missoes',GO='familia-missao'
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)??'{}')??{}}catch{return {}}}
export const feitas=id=>read()[id]??0
export const anota=id=>{try{localStorage.setItem(KEY,JSON.stringify({...read(),[id]:feitas(id)+1}))}catch{/* This page only. */}conta.fez('missao:'+id)}
// Asked for from another map: it begins on arrival.
// Whether this one was asked for from elsewhere: told once.
export const marcada=id=>{try{if(sessionStorage.getItem(GO)!==id)return false;sessionStorage.removeItem(GO);return true}catch{return false}}
export const marcar=id=>{try{sessionStorage.setItem(GO,id)}catch{/* The star is there anyway. */}}

const LUCIA=[-7,27],CHILDREN=[[-9.4,28.2],[-4.6,28.4],[-10.6,25.6]]
// x, z, and how many robots keep it. Two are up on roofs.
const PLACES=[[.6,-52,0],[-29,-74,0],[-92,72,3],[-30,122,0],[90,66,4]],LEADER=[33,88]
const COLOURS=[[0xd8322a,0xf4f1e8],[0x2f8f55,0xf2c21f],[0x1f6fc4,0xf4f1e8],[0x9a4fb0,0xf2c21f],[0xe2571c,0xf4f1e8]]

const tint=(g,hex,glow=.12)=>{
  g=g.index?g.toNonIndexed():g
  const c=new T.Color(hex),n=g.attributes.position.count,color=new Float32Array(n*3),surface=new Float32Array(n*3)
  for(let i=0;i<n;i++){color.set([c.r,c.g,c.b],3*i);surface.set([0,glow,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('surface',new T.BufferAttribute(surface,3));return g
}
const present=([box,ribbon])=>mergeGeometries([tint(new T.BoxGeometry(1.1,.9,1.1),box),tint(new T.BoxGeometry(1.22,.24,1.22).translate(0,.50,0),box),
  tint(new T.BoxGeometry(.24,1.17,1.25).translate(0,.06,0),ribbon),tint(new T.BoxGeometry(1.25,1.17,.24).translate(0,.06,0),ribbon),
  ...[-1,1].map(s=>tint(new T.TorusGeometry(.22,.075,8,18).scale(1.25,.85,1).rotateZ(s*.5).translate(s*.25,.82,0),ribbon)),tint(new T.SphereGeometry(.12,10,8).translate(0,.72,0),ribbon)])

export function missoes({ctx,game,map}){
  const m=MISSOES.find(m=>m.where===map&&m.id!=='maremoto')
  if(!m)return {alvo:()=>null,tick(){},begin(){},state:null}
  const motor=game.motor,fight=game.fight,suit=game.suit,play=(n,...a)=>ctx.brawlSound?.(sounds[n](...a))
  const height=(x,z,from=60)=>motor.below(x,from,z,120)?.y??-19.2
  const material=ctx.material({side:T.FrontSide,dynamic:true,name:'Presentes'})
  const light=new T.ShaderMaterial({name:'Facho',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 q;varying float near;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);near=smoothstep(5.,24.,distance(p.xz,cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform float t;varying vec2 q;varying float near;void main(){float a=(.10+.90*near)*(1.-q.y)*(1.-q.y)*(.7+.3*sin(q.y*40.-t*5.));gl_FragColor=vec4(vec3(1.5,1.05,.28)*a*.55,1.);}'})
  const beamShape=new T.CylinderGeometry(.75,1.0,70,18,1,true).translate(0,35,0)
  const beam=()=>{const b=new T.Mesh(beamShape,light);b.frustumCulled=false;b.renderOrder=4;b.visible=false;b.userData.dynamic=true;ctx.scene.add(b);return b}
  const boxes=PLACES.map(([x,z,guards],i)=>{
    const box=new T.Mesh(present(COLOURS[i]),material);box.castShadow=true;box.frustumCulled=false;box.visible=false;box.userData.dynamic=true;ctx.scene.add(box)
    return {x,z,guards,box,beam:beam(),p:V(x,0,z),got:true,crew:null,told:false}
  })
  const guide=beam()   // over whoever asks for help
  let state='livre',t=0,crew=null,lead=null,talking=false,rest=0,folk=null,auto=false
  try{auto=sessionStorage.getItem(GO)===m.id;sessionStorage.removeItem(GO)}catch{/* Go and ask. */}
  const chip=document.createElement('div');chip.className='missao-faixa';chip.hidden=true;chip.setAttribute('role','status');document.body.append(chip)
  let shown=''
  const saida=largavel(chip,()=>{stop();fight.tell('Missão largada. A Dona Lúcia espera na praça!',2.6)})
  function note(){
    const got=boxes.filter(b=>b.got).length
    const text=state==='busca'?`Presentes ${got}/5`:state==='lider'?'Derrote o líder':state==='volta'?'Leve pra Dona Lúcia':''
    if(text===shown)return
    shown=text;chip.hidden=!text;document.body.classList.toggle('em-missao',!!text);chip.innerHTML=icone('missao')+'<span></span>';chip.lastChild.textContent=text;if(text)saida.poe();else saida.fecha()
  }
  const alive=f=>fight.foes.includes(f)&&f.mode!=='gone'&&f.mode!=='tied'
  const flat=(x,z)=>Math.hypot(motor.position.x-x,motor.position.z-z)

  // Dona Lúcia and the children, who wait there.
  function gather(){
    if(!fight.street?.fixa)return
    folk=[[LUCIA,.96,8,{1:0x7a3f9a,7:0xe3ad86,8:0xc9c5cc}],...CHILDREN.map((c,i)=>[c,.60+.05*i,[2,19,7][i],{1:[0xe86fa0,0x1f6fc4,0xf2c21f][i],7:[0xf2ba8e,0x8a4f2e,0x64361f][i]}])]
      .map(([[x,z],...rest])=>fight.street.fixa(V(x,height(x,z,-15),z),...rest))
  }
  function robots(x,z,kinds){
    const out=[]
    kinds.forEach((kind,i)=>{
      const a=i/kinds.length*6.283+.6,r=3.2
      let px=x+r*Math.sin(a),pz=z+r*Math.cos(a);const y=height(px,pz,motor.position.y+4>-10?60:-12)
      if(!motor.clear(px,y+.02,pz)){px=x;pz=z}
      const p=V(px,height(px,pz)+(kind==='voador'?4:0),pz)
      suit.ring(p.clone().setY(p.y+.1),2,.4,[1.8,.7,.3]);const f=fight.recruit(p,null,false,kind);if(f)out.push(f)
    })
    play('alert');return out
  }
  // Both in the picture: the hero to one side, whoever speaks to the other.
  function look(zoom){const p=motor.position;game.lens.reset({yaw:Math.atan2(LUCIA[0]-p.x,LUCIA[1]-p.z)+Math.PI+.42,pitch:.04,zoom})}
  function begin(){
    if(talking)return
    talking=true;const first=!feitas(m.id)
    look(4.6)
    fala('Dona Lúcia',[first?'Ainda bem que vocês chegaram!':'Vocês de novo! Aqueles robôs voltaram!','Os robôs roubaram os 5 presentes de Natal das crianças!','Sigam a estrela e as luzes no céu. Tragam os presentes de volta!'],{colour:'#7a3f9a'}).then(()=>{
      talking=false;state='busca'
      for(const b of boxes){b.got=false;b.crew=null;b.told=false;b.p.y=height(b.x,b.z)+1.15;b.box.visible=b.beam.visible=true;b.beam.position.set(b.x,b.p.y-1,b.z);b.box.scale.setScalar(1)}
      play('sinos');fight.tell('Ache os 5 presentes!',2.6);note()
    })
  }
  function take(b){
    b.got=true;b.box.visible=b.beam.visible=false
    const n=boxes.filter(b=>b.got).length
    suit.ring(b.p.clone(),3,.5,[2,1.5,.4],true);suit.ring(b.p.clone().setY(b.p.y-.9),3.6,.5,[2,1.5,.4]);play('sinos');play('viva',0,1)
    if(n<5)fight.tell(`Presente ${n} de 5!`,1.8)
    else{state='lider';crew=null;fight.tell('O líder dos robôs apareceu! Siga a estrela!',3.2);play('roar')}
    note()
  }
  function seek(dt){
    const q=motor.position
    for(const b of boxes){
      if(b.got)continue
      const far=flat(b.x,b.z),up=Math.abs(q.y+1-b.p.y)
      b.box.position.copy(b.p).setY(b.p.y+.18*Math.sin(t*2+b.x));b.box.rotation.y=t*1.1+b.x
      if(b.guards){
        // Those who keep it turn up as a hero draws near, once.
        if(!b.crew&&far<24&&up<14)b.crew=robots(b.x,b.z,b.guards>3?['blindado','sucata','voador','sucata']:['sucata','sucata','voador'])
        // Left behind, they wait there for the next time.
        if(b.crew&&far>75){for(const f of b.crew)if(alive(f)&&!f.remote){f.mode='gone';f.age=1}b.crew=b.crew.some(alive)?null:b.crew}
        if(!b.crew||b.crew.some(alive)){if(far<4&&!b.told&&b.crew){b.told=true;fight.tell('Derrube os robôs pra pegar o presente!',2.2)}continue}
      }
      if(far<5.5&&up<6){
        // The last few metres it comes by itself.
        b.p.lerp(V(q.x,q.y+1.1,q.z),1-Math.exp(-7*dt));b.pull=(b.pull??0)+dt
        if(b.p.distanceTo(V(q.x,q.y+1.1,q.z))<1||b.pull>.7){take(b);break}
      }
    }
  }
  function leader(){
    const far=flat(...LEADER)
    if(!crew){
      if(far>30)return
      crew=robots(...LEADER,['blindado','sucata','sucata','voador']);lead=crew[0]
      if(lead)Object.assign(lead,{size:1.95,hp:24,guard:7,big:true,wait:1.5})
      play('quake');fight.tell('Quebre o escudo do líder!',2.4);return
    }
    if(far>85&&crew.some(alive)){for(const f of crew)if(alive(f)&&!f.remote){f.mode='gone';f.age=1}crew=null;return}
    if(crew.some(alive))return
    crew=null;state='volta';play('cheer');fight.tell('Conseguiram! Levem os presentes pra Dona Lúcia!',3.2);note()
  }
  function home(){
    if(talking||flat(...LUCIA)>7)return
    talking=true;state='festa';anota(m.id);note()
    const nova=premiar('ouro')
    look(5.4)
    boxes.forEach((b,i)=>{const a=i/5*6.283,x=LUCIA[0]+4.6+1.5*Math.sin(a),z=LUCIA[1]+1+1.5*Math.cos(a);b.p.set(x,height(x,z,-15)+.5,z);b.box.position.copy(b.p);b.box.scale.setScalar(.8);b.box.visible=true})
    play('cheer');play('viva',0,1);ctx.jukebox?.festa?.();ctx.nevar?.(60);rest=9;sparks=0
    fala('Dona Lúcia',['Os presentes! Vocês conseguiram!','As crianças vão ter um Natal lindo. Muito obrigada, heróis!'],{colour:'#7a3f9a',then:Object.assign([{label:'Vestir agora',act:()=>ctx.vestir?.('ouro')},{label:'Depois'}],{text:nova?'Vocês ganharam a Roupa Dourada!':'A Roupa Dourada já é sua. Quer vestir?'})}).then(()=>{talking=false;rest=30})
  }
  let sparks=0,puff=0
  function tick(time,dt){
    if(!(dt>0))return
    // No robots turn up by the way while someone is talking.
    fight.state.paz=!!ctx.casa?.dentro||talking||state==='festa'||flat(...LUCIA)<22&&state!=='lider'
    dt=Math.min(dt,.05);t+=dt;light.uniforms.t.value=t
    if(!folk||fight.street&&folk.some(o=>!fight.street.people.includes(o)))gather()
    if(state==='livre'){
      guide.visible=true;guide.position.set(LUCIA[0],height(...LUCIA,-15),LUCIA[1])
      if(rest>0){rest-=dt;guide.visible=false}
      else if(!talking&&(auto&&t>1.2||flat(...LUCIA)<4.5&&motor.position.y<-15)){auto=false;begin()}
    }else if(state==='busca'){guide.visible=false;seek(dt)}
    else if(state==='lider'){guide.visible=!crew;guide.position.set(LEADER[0],height(...LEADER,-12),LEADER[1]);leader()}
    else if(state==='volta'){guide.visible=true;guide.position.set(LUCIA[0],height(...LUCIA,-15),LUCIA[1]);home()}
    else if(state==='festa'){
      guide.visible=false;rest-=dt
      if(sparks<14&&(puff-=dt)<=0){puff=.4;sparks++;suit.ring(V(LUCIA[0]+(Math.random()-.5)*22,-19+10+7*Math.random(),LUCIA[1]+(Math.random()-.5)*22),4,.7,[[2.2,.7,.4],[.5,1.6,2.2],[2.1,1.7,.4],[1.6,.5,2]][sparks%4],true);play('boom',.25)}
      if(!talking&&(flat(...LUCIA)>30||rest<0)){state='livre';rest=25;for(const b of boxes)b.box.visible=false}
    }
  }
  function stop(){state='livre';rest=4;crew=null;for(const b of boxes){b.got=true;b.box.visible=b.beam.visible=false}note()}
  return {tick,begin(){if(state==='livre'){rest=0;auto=true;t=Math.max(t,2);if(flat(...LUCIA)>60)fight.tell('Siga a estrela até a Dona Lúcia!',2.4),auto=false}},stop,
    get state(){return state},get presentes(){return boxes.filter(b=>b.got).length},
    // The next thing to do, for the compass and the maps.
    alvo(){
      if(state==='livre')return rest>0?null:{x:LUCIA[0],z:LUCIA[1]}
      if(state==='volta')return {x:LUCIA[0],z:LUCIA[1]}
      if(state==='lider')return {x:LEADER[0],z:LEADER[1]}
      if(state!=='busca')return null
      let best=null,least=1e9;for(const b of boxes)if(!b.got){const far=flat(b.x,b.z);if(far<least){least=far;best=b}}
      return best&&{x:best.x,z:best.z}
    }}
}
