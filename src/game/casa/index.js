// Going into the places that can be gone into (places/casas.js): the ring of
// light on the floor at each door, a lift at two of them; chairs, sofas and
// beds to use; the camera drawn in under a roof, and no rain there.
import * as T from 'three'
import {sounds} from '../brawl/sounds.js'
import {foto} from '../../abertura.js'
import './casa.css'

const V=()=>new T.Vector3()
export function casa({ctx,game}){
  const {assentos,portas,comodos=[]}=ctx.casas,motor=game.motor
  const luz=new T.ShaderMaterial({name:'Marca da porta',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 q;varying float d;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);d=distance(p.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform float t;varying vec2 q;varying float d;void main(){float a=(1.-q.y)*(1.-q.y);a*=.62+.22*sin(q.y*16.-t*4.);a+=smoothstep(.93,1.,1.-q.y)*.9;a*=smoothstep(.6,2.4,d);gl_FragColor=vec4(vec3(1.5,1.12,.25)*a,1.);}'})
  const anel=new T.CylinderGeometry(1.05,1.05,1.0,36,1,true).translate(0,.5,0),facho=new T.CylinderGeometry(.5,.75,46,16,1,true).translate(0,23,0)
  const poe=(g,p)=>{const m=new T.Mesh(g,luz);m.position.set(p.x,p.y,p.z);m.renderOrder=4;m.castShadow=false;m.userData.dynamic=true;m.name='Marca da porta';ctx.scene.add(m);return m}
  for(const p of portas){p.luz=poe(anel,p);p.armada=true;if(p.feixe)p.alto=poe(facho,p)}

  // The words over the buttons, and the one button.
  const nota=document.createElement('div');nota.className='casa-nota';nota.setAttribute('role','status');nota.hidden=true
  const botao=document.createElement('button');botao.type='button';botao.className='casa-botao';botao.hidden=true
  const sombra=document.createElement('div');sombra.className='casa-sombra'
  document.body.append(nota,botao,sombra)
  let quer=false
  for(const type of ['pointerdown','touchstart','mousedown'])botao.addEventListener(type,e=>{e.stopPropagation();if(type==='pointerdown'){e.preventDefault();quer=true}},{passive:false})
  botao.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)quer=true})
  addEventListener('keydown',e=>{if(e.code==='Enter'&&!botao.hidden&&!e.repeat&&!(e.target instanceof HTMLInputElement)&&!document.querySelector('[aria-modal="true"]')){quer=true;e.preventDefault()}})
  const diz=(el,text)=>{if(el.dito===text)return;el.dito=text;el.hidden=!text;if(text)el.textContent=text}

  // The family's own picture in its frame, once the door's word is known.
  if(ctx.casas.retrato){
    const {x,y,z,yaw,w,h}=ctx.casas.retrato
    foto().then(b=>createImageBitmap(b)).then(im=>{
      // The upper middle of the picture, where they stand.
      const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const k=Math.max(c.width/im.width,c.height/im.height),W=im.width*k,H=im.height*k
      c.getContext('2d').drawImage(im,(c.width-W)/2,(c.height-H)*.62,W,H);const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(x,y,z);m.rotation.y=yaw;m.name='Retrato';ctx.scene.add(m)
    }).catch(()=>{/* The drawn one stays. */})
  }

  let sentado=null,idade=0,t=0,perto=null,dentro=null,abrigo=0,longe=null,levando=0,fora=0,troca=0,batida=false,hip=null
  const de=V(),alvo=V(),q=V(),eu={kind:'cadeira',u:.5,side:1,aim:V(),w:0,t:0}
  const local=(c,p)=>{const x=p.x-c.x,z=p.z-c.z,co=Math.cos(c.yaw),si=Math.sin(c.yaw);return [x*co-z*si,x*si+z*co]}
  const onde=p=>comodos.find(c=>{if(p.y<c.y0||p.y>c.y1)return false;const [X,Z]=local(c,p);return Math.abs(X-(c.cx??0))<c.w/2&&Math.abs(Z-(c.cz??0))<c.d/2})??null

  function senta(a){
    sentado=a;idade=0;de.copy(motor.position);motor.velocity.set(0,0,0);motor.runSpeed=0
    eu.kind=a.tipo==='deitar'?'deitado':'cadeira';eu.aim.set(Math.sin(a.yaw),0,Math.cos(a.yaw));eu.w=0;eu.t=0
    alvo.set(a.x,a.y,a.z);hip=null
    ctx.brawlSound?.(sounds.senta())
  }
  function levanta(){
    if(!sentado)return
    sentado=null;motor.position.copy(de);motor.velocity.set(0,0,0)
  }
  function leva(p){
    levando=.001;p.armada=false;sombra.classList.add('on');ctx.brawlSound?.(sounds.elevador())
    setTimeout(()=>{
      const l=p.leva;for(const o of portas)if(Math.hypot(o.x-l.x,o.z-l.z)<6&&Math.abs(o.y-l.y)<3)o.armada=false
      game.leva({position:[l.x,l.y,l.z],heading:l.yaw,view:{yaw:l.yaw+Math.PI+(l.dentro?-.25:0),pitch:l.dentro?.16:.08,zoom:l.dentro?3.2:longe??5.24}})
      if(!l.dentro)longe=null
      setTimeout(()=>{sombra.classList.remove('on');levando=0},180)
    },420)
  }
  // Whoever works in each shop, there while somebody is near.
  const quem=[[8,.94,{1:0xf4f1e8,2:0xd8322a,7:0xd9a06e,8:0xd8d4cc}],[17,1.02,{1:0x17171a,3:0x2f4a74,7:0xc98656,8:0x17110f}],[12,.98,{1:0x1f6fe0,2:0xffcf2e,7:0x8a4f2e,8:0x17110f}],[8,.98,{1:0xe23a7a,3:0x22252c,7:0xf2ba8e,8:0x3b2519}],[15,1,{1:0xf2c21f,3:0x2f4a74,7:0xe8ad82,8:0x523322}]]
  let vez=0
  function atende(dt){
    if((vez-=dt)>0)return;vez=.7
    const rua=game.fight.street;if(!rua?.fixa)return
    ;(ctx.casas.gente??[]).forEach((g,i)=>{
      const perto=Math.hypot(motor.position.x-g.x,motor.position.z-g.z)<42&&Math.abs(motor.position.y-g.y)<14,tem=g.quem&&rua.people.includes(g.quem)
      if(perto&&!tem){const [design,size,dyes]=quem[{vovo:0,barbeiro:1,brinquedos:2,atelie:3,estudio:4,pizza:1,mercado:2,porteiro:4}[g.como]??i%5];g.quem=rua.fixa(V().set(g.x,g.y,g.z),size,design,dyes);g.quem.yaw=g.yaw;g.quem.loja=true}
    })
  }
  // Each tick, before the motor: true keeps the hero where they sit.
  function step(dt,input){
    t+=dt;luz.uniforms.t.value=t;troca-=dt;atende(dt)
    const p=motor.position,mexe=Math.hypot(input.x??0,input.y??0)>.45||input.jump||input.swing||input.grip||input.dive||input.cord,bate=input.hit&&!batida;batida=!!input.hit
    dentro=onde(sentado?de:p);abrigo+=((dentro?1:0)-abrigo)*Math.min(1,dt*6)
    // The view comes close under a roof, and goes back outside.
    if(dentro&&longe===null&&!levando){longe=game.lens.zoom}
    if(longe!==null){const z=dentro?Math.min(longe,dentro.zoom??3.1):longe,d=z-game.lens.zoom;if(Math.abs(d)>.03)game.lens.look({zoom:d*Math.min(1,dt*4),locked:true});else if(!dentro)longe=null}
    if(sentado){
      idade+=dt;eu.w=Math.min(1,idade/.28);eu.t+=dt
      const k=Math.min(1,idade/.28),s=k*k*(3-2*k)
      q.lerpVectors(de,alvo,s);p.set(q.x,p.y,q.z)
      // The hips come down to the seat, whoever's they are.
      const b=game.actor.rig?.find(b=>b.name==='hip'),h=b?b.getWorldPosition(V()).y-game.actor.root.position.y:.8
      hip=hip===null?h:hip+(h-hip)*Math.min(1,dt*20)
      const y=alvo.y+(sentado.tipo==='deitar'?.13:.10)*(game.actor.tall??1)-hip;p.y=de.y+(y-de.y)*s
      let d=sentado.yaw-motor.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));motor.yaw+=d*Math.min(1,dt*14)
      motor.velocity.set(0,0,0)
      diz(botao,'Levantar')
      if(idade>.35&&(mexe||quer||bate)){quer=false;troca=.5;levanta()}
      quer=false;diz(nota,null)
      if(sentado)return true
    }
    // The nearest thing to sit on.
    const calmo=motor.action.mode==='ground'&&!game.fight.state.fighting&&!levando&&!ctx.alianca?.cena
    perto=null;let m=1.35
    if(calmo&&troca<=0)for(const a of assentos){const y=p.y-a.y;if(y<-1.4||y>.7)continue;const d=Math.hypot(p.x-a.x,p.z-a.z)+(a.tipo==='deitar'?.1:0);if(d<m){m=d;perto=a}}
    diz(botao,perto?perto.nome:null)
    if(bate&&!quer&&ctx.alianca?.falavel){ctx.alianca.fala();return false}
    if(perto&&(quer||bate&&dentro)){quer=false;senta(perto);return true}
    quer=false
    // The doors: a word from near, and the lift for whoever stands in the ring.
    let palavra=null
    for(const o of portas){
      const d=Math.hypot(p.x-o.x,p.z-o.z),y=Math.abs(p.y-o.y),aqui=d<1.05&&y<1.2
      if(d>1.9||y>2.4)o.armada=true
      if(d<(o.leva?7:4)&&y<3&&!dentro||o.leva&&d<2.6&&y<2)palavra=o.leva?.dentro?o.nome+': entre no círculo':o.nome
      o.luz.visible=Math.hypot(ctx.camera.position.x-o.x,ctx.camera.position.z-o.z)<90
      if(o.leva&&aqui&&o.armada&&!levando&&motor.action.mode==='ground')leva(o)
    }
    diz(nota,palavra)
    return levando>0
  }
  return {step,pose:()=>sentado?eu:null,levanta,senta,leva,get dentro(){return dentro},get sentado(){return sentado},get abrigo(){return abrigo},get perto(){return perto}}
}
