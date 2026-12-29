// Somebody who is there without being played: a commander, or one of the
// family who leads an alliance. They stand where they are put, look at whoever
// comes near, talk with their hands and their mouth, and can walk a little.
import * as T from 'three'
import {makePlayer} from '../../player/index.js'
import {away} from '../../player/cut.js'
import {people,person} from '../../player/people/index.js'
import {comando} from '../../player/people/comando.js'
import {person as modelo} from '../../load.js'
import {vestir} from '../roupas.js'
import {mandaAntes} from '../../render/aosPoucos.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{min,max,hypot,atan2,sin,cos,abs,random}=Math,gira=a=>atan2(sin(a),cos(a))
export const quem=id=>comando.find(p=>p.id===id)??person(id)
// One of each is made, the first time anybody asks for them.
const feitos=new Map()
export function figura(ctx,id){
  if(!feitos.has(id))feitos.set(id,(async()=>{
    const q=quem(id),[asset,look]=await Promise.all([q.novo?null:modelo(id),q.look(null,true)]),sewn=look.pacote?null:await away(asset,id),f=makePlayer(asset,ctx.u,{...look,alheio:true},sewn)
    vestir(f,'corda','segunda');f.root.visible=false;if(f.dancing)f.toggleDance();f.blow=null;return f
  })().catch(e=>{feitos.delete(id);throw e}))
  return feitos.get(id)
}
void people
// What a mouth does while words come: open and shut by syllables, and glad in
// between. `t` runs in seconds; returns [open, glad].
export function boca(t,falando,alegre=.25){
  if(!falando)return [0,alegre]
  const k=t*7.3,s=sin(k)*.5+sin(k*1.73+1.1)*.32+sin(k*.61+.4)*.30,a=max(0,min(1,.38+.62*s)),pausa=sin(t*1.9)>.93?0:1
  return [a*pausa,.18+.25*(1-a)]
}
export function pessoa({ctx,game},id){
  const p=V(),v=V(),o={id,nome:quem(id)?.name??id,p,yaw:0,modo:'lider',visivel:false,pronto:false,falando:false,alegre:0,alto:1,olha:true,para:null,longe:90}
  const acao={mode:'ground',age:0,velocity:v,anchor:null,runWall:null,wall:null,hand:1,tension:0,impact:0,touchdown:Infinity,clearance:0,catchAge:Infinity,releaseAge:Infinity,move:null,moveAge:0},gesto={kind:'lider',u:0,side:1,w:1,phase:random()*3}
  let actor=null,pedido=false,t=0,relogio=0,fresco=true,sorri=0,abre=0
  // Their paintings go to the card before they are seen, one a frame.
  const chama=()=>{pedido=true;figura(ctx,id).then(f=>mandaAntes(ctx,f.root).then(()=>f,()=>f)).then(f=>{if(o.fim)return;actor=f;o.alto=f.tall??1;f.root.removeFromParent();ctx.scene.add(f.root);o.pronto=true;fresco=true}).catch(e=>{pedido=false;o.longeAte=8;console.warn('Aliança',id,e)})}
  o.poe=(l,modo='lider')=>{p.set(l.x,l.y,l.z);o.yaw=o.rumo=l.yaw??o.yaw;o.para=null;v.set(0,0,0);o.modo=modo;fresco=true;return o}
  o.anda=(l,vel=2.2)=>{o.para={...l,vel}}
  // Once: a nod, a cheer.
  o.faz=(kind,T)=>{gesto.kind=kind;gesto.u=0;o.vez={kind,t:0,T}}
  o.topo=()=>V(p.x,p.y+2.12*o.alto,p.z)
  o.passo=dt=>{
    const c=ctx.camera?.position,perto=o.visivel&&c&&c.distanceTo(p)<o.longe
    if(perto&&!pedido)chama()
    if(!actor)return
    const root=actor.root;root.visible=!!perto;if(!perto){fresco=true;return}
    relogio+=dt;t+=dt;acao.age+=dt
    const q=game.motor.position,dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)
    if(o.para){const x=o.para.x-p.x,z=o.para.z-p.z,l=hypot(x,z);if(l<.12){o.rumo=o.para.yaw??o.rumo;o.para=null;v.set(0,0,0)}else{const s=min(o.para.vel,l*3);v.x+=(x/l*s-v.x)*min(1,8*dt);v.z+=(z/l*s-v.z)*min(1,8*dt);o.yaw+=gira(atan2(x,z)-o.yaw)*min(1,8*dt);p.x+=v.x*dt;p.z+=v.z*dt;p.y+=((o.para.y??p.y)-p.y)*min(1,6*dt)}}
    else{
      v.multiplyScalar(Math.exp(-10*dt))
      // Towards whoever stands before them, and back to their place.
      const quer=o.olha&&d<9&&abs(q.y-p.y)<4?atan2(dx,dz):o.rumo??o.yaw;o.yaw+=gira(quer-o.yaw)*min(1,3.2*dt)
    }
    if(o.vez){o.vez.t+=dt;gesto.kind=o.vez.kind;gesto.u=min(1,o.vez.t/o.vez.T);if(o.vez.t>=o.vez.T)o.vez=null}else gesto.kind=o.falando?'conversa':o.modo
    root.position.copy(p);root.rotation.y=o.yaw;actor.blow=o.para||!o.vez&&o.modo==='pe'&&!o.falando?null:gesto
    actor.olhar=o.olha&&d<16&&d>.6?V(q.x,q.y+1.45*(game.actor?.tall??1),q.z):null
    actor.update(relogio,dt,hypot(v.x,v.z),fresco,acao);fresco=false
    const [a,s]=boca(t,o.falando,o.alegre);abre+=(a-abre)*min(1,dt*22);sorri+=(s-sorri)*min(1,dt*8);actor.fala?.(abre<.04?0:abre,abre<.04&&sorri<.05?0:sorri)
    actor.ante?.(c)
  }
  o.solta=()=>{o.fim=true;if(actor)ctx.scene.remove(actor.root);actor=null}
  void cos
  return o
}
