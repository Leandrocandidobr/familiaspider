// One of the family who is not being played, there all the same: held in the
// bubble, beating on it; then out, and at the enemy's side with their own
// blows. They stand on the ground, run, strike, cheer, and leave as they came.
import * as T from 'three'
import {makePlayer} from '../../player/index.js'
import {away} from '../../player/cut.js'
import {vestir} from '../roupas.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,cos,abs}=Math,gira=a=>atan2(sin(a),cos(a))
// What each of them strikes with, and for how long each takes.
const JEITO={jose:['jab','direto','giratoria','mortal'],leandro:['jab','direto','gancho','joelho','upper'],bruna:['chute','giratoria','jab','rasteira'],miguel:['direto','joelho','chute','upper'],hicaro:['chute','gancho','giratoria','jab'],rafael:['giratoria','chute','jab','mortal'],valdeir:['direto','gancho','joelho','upper']}
const TEMPO={jab:.32,direto:.34,gancho:.44,joelho:.42,chute:.46,giratoria:.56,rasteira:.52,mortal:.62,upper:.48,dive:.5}

// Each of them is built once, and comes back as they were.
const prontos=new Map()
export function parceiro(K,id){
  const {ctx,game,herois}=K,fight=game.fight,motor=game.motor,quem=herois.lista.find(p=>p.id===id),p=V(),v=V(),o={id,nome:quem?.name??id,p,v,yaw:0,modo:'espera',alto:1,pronto:false,falhou:false,fora:false}
  const acao={mode:'ground',age:0,velocity:v,anchor:null,runWall:null,wall:null,hand:1,tension:0,impact:0,touchdown:Infinity,clearance:0,catchAge:Infinity,releaseAge:Infinity,move:null,moveAge:0}
  const golpe={kind:'jab',u:0,side:1,aim:V(0,0,1),w:1,phase:0};let actor=null,bate=null,n=0,alvo=null,descansa=.4,relogio=0,fresco=true,morto=false,soco=0,acertou=false
  // Built as the others are who play from another telephone (game/junto).
  ;(async()=>{
    let feito=prontos.get(id)
    if(!feito){const [asset,look]=await Promise.all([herois.model(id),quem.look(null,true)]),sewn=look.pacote?null:await away(asset,id);feito=makePlayer(asset,ctx.u,{...look,alheio:true},sewn);vestir(feito,'corda','segunda');prontos.set(id,feito)}
    if(morto)return
    actor=feito;o.alto=actor.tall??1;actor.root.visible=false;if(actor.dancing)actor.toggleDance();actor.blow=null;ctx.scene.add(actor.root);o.pronto=true
  })().catch(e=>{o.falhou=true;console.warn('Parceiro',e)})
  const a=V(),b=V()
  function anda(x,z,vel,dt){
    const dx=x-p.x,dz=z-p.z,l=hypot(dx,dz)||1;v.x+=(dx/l*vel-v.x)*min(1,8*dt);v.z+=(dz/l*vel-v.z)*min(1,8*dt);o.yaw+=gira(atan2(dx,dz)-o.yaw)*min(1,10*dt)
    a.set(p.x,p.y+.9,p.z);b.set(p.x+v.x*dt,p.y+.9,p.z+v.z*dt);const s=a.distanceTo(b);if(s<1e-5||motor.geo.cast(a,b,.3,false)>=s-1e-3){p.x=b.x;p.z=b.z}else{v.x*=.2;v.z*=.2}
  }
  const chao=dt=>{const u=motor.below(p.x,p.y+.7,p.z,5);if(u)p.y+=(u.y-p.y)*min(1,14*dt)}
  function comeca(kind,dir){bate={kind,t:0,T:TEMPO[kind]??.42,dir:dir.clone(),side:n++%2?-1:1};acertou=false}
  function passo(dt){
    relogio+=dt;acao.age+=dt;if(bate){bate.t+=dt;if(bate.t>=bate.T)bate=null}
    if(o.modo==='preso'){
      // Beats on the wall of the bubble, on the side of whoever has come.
      const q=motor.position;v.set(0,0,0);o.yaw+=gira(atan2(q.x-p.x,q.z-p.z)-o.yaw)*min(1,5*dt)
      if((soco-=dt)<0&&!bate){soco=.75+.9*random();comeca(n%3===2?'chute':n%2?'direto':'jab',a.set(sin(o.yaw),.05,cos(o.yaw)));o.bateu=true}
    }else if(o.modo==='luta'){
      chao(dt)
      if(!alvo||!fight.alive(alvo)||!fight.foes.includes(alvo)||random()<dt*.15){alvo=null;let best=1e9;for(const f of fight.foes)if(fight.alive(f)&&!f.wall&&f.mode!=='held'&&!f.giant){const d=f.p.distanceToSquared(p)+(f.fly?60:0)+(f===fight.mirado?30:0);if(d<best&&d<40*40){best=d;alvo=f}}}
      if(alvo){
        const d=hypot(alvo.p.x-p.x,alvo.p.z-p.z),perto=1.25+.2*alvo.size
        if(!bate){
          if(d>perto+.35&&!(alvo.p.y-p.y>2.2&&d<3))anda(alvo.p.x,alvo.p.z,min(8.6,3+d*1.6),dt)
          else{v.multiplyScalar(Math.exp(-10*dt));o.yaw+=gira(atan2(alvo.p.x-p.x,alvo.p.z-p.z)-o.yaw)*min(1,14*dt);if((descansa-=dt)<0&&alvo.p.y-p.y<3){const l=JEITO[id]??JEITO.leandro;descansa=.16+.5*random();a.subVectors(alvo.p,p).setY(0).normalize();comeca(l[n%l.length],a)}}
        }else{
          v.multiplyScalar(Math.exp(-9*dt))
          // The last blow is left to whoever plays.
          if(!acertou&&bate.t>bate.T*.43){acertou=true;if(d<perto+1.2){const f=alvo;a.subVectors(f.p,p).setY(0).normalize();fight.deFora(f,'golpe',{kind:f.hp<2.2&&!f.guard?'jab':bate.kind,dir:a.clone(),k:f.hp<1.4?.05:.8,p:p.clone()});K.som('hit',.8)}}
        }
      }else{const q=motor.position,d=hypot(q.x-p.x,q.z-p.z);if(d>4.2&&d<70)anda(q.x,q.z,min(8,d),dt);else{v.multiplyScalar(Math.exp(-10*dt));o.yaw+=gira(atan2(q.x-p.x,q.z-p.z)-o.yaw)*min(1,6*dt)}}
      // Left behind, a bound brings them near again.
      if(p.distanceTo(motor.position)>75){const q=motor.position;for(const w of [2.4,-2.4,1.6,-1.6]){const x=q.x+3*sin(w),z=q.z+3*cos(w),u=motor.below(x,q.y+1.5,z,4);if(u){p.set(x,u.y,z);break}}}
    }else if(o.modo==='festa'){chao(dt);v.multiplyScalar(Math.exp(-10*dt));const q=motor.position;o.yaw+=gira(atan2(q.x-p.x,q.z-p.z)-o.yaw)*min(1,6*dt)}
    else if(o.modo==='sai'){
      // Up on a line, and away over the roofs.
      o.saindo=(o.saindo??0)+dt;const t=o.saindo;if(t<dt*1.5){v.set(sin(o.yaw)*7,19,cos(o.yaw)*7);acao.anchor=V(p.x+sin(o.yaw)*46,p.y+58,p.z+cos(o.yaw)*46);acao.age=0}
      acao.mode=t<.25?'jump':'swing';a.subVectors(acao.anchor,p);const l=a.length()||1;v.addScaledVector(a,dt*30/l);v.multiplyScalar(Math.exp(-.35*dt));p.addScaledVector(v,dt);if(t>1.7||l<9)o.fora=true
    }
    if(o.modo!=='sai'){const s=hypot(v.x,v.z);if(acao.mode!=='ground'){acao.mode='ground';acao.age=0}acao.anchor=null;void s}
    if(!actor)return
    const root=actor.root;root.visible=o.modo!=='espera'&&!o.fora;if(!root.visible)return
    root.position.copy(p);root.rotation.y=o.yaw;actor.olhar=null
    if(bate){golpe.kind=bate.kind;golpe.u=min(1,bate.t/bate.T);golpe.side=bate.side;golpe.aim.copy(bate.dir);actor.blow=golpe}else actor.blow=null
    if((o.modo==='festa')!==!!actor.dancing)actor.toggleDance()
    actor.update(relogio,dt,hypot(v.x,v.z),fresco,acao);fresco=false;actor.ante?.(ctx.camera?.position)
  }
  function solta(){morto=true;if(actor)ctx.scene.remove(actor.root);actor=null}
  void max;void abs
  return Object.assign(o,{passo,solta,topo:()=>V(p.x,p.y+2.15*o.alto,p.z)})
}
