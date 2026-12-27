// Whoever is carried: a person rides on the hero's back, arms round the neck,
// whatever the hero is doing: running, hanging from a wall, flying flat out.
// A cat sits on the shoulder; a bag hangs from the hand, a kite is held up
// over the head and leans back with the pace. Small hands, small things.
import * as T from 'three'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
// How far behind the breastbone their middle comes, by the body carrying.
const COSTAS={corda:.235,veloz:.235,voador:.30,forte:.41,covid:.37}

export function garupa({ctx,game,gente}){
  const levando=new Map(),q=new T.Quaternion(),e=new T.Quaternion(),a=V(),b=V(),s=V(),X=V(1,0,0),up=V(0,1,0)
  const herois=()=>[{id:0,motor:game.motor,actor:()=>game.actor,suit:game.suit},...(game.second?[{id:1,motor:game.second.motor,actor:()=>game.second.actor,suit:game.second.suit}]:[])]
  const osso=(actor,nome)=>actor.rig?.find?.(o=>o.name===nome)
  // `carga`: {pessoa} out of the cast, or {coisa, tipo}.
  function pega(h,carga){
    levando.set(h.id,{...carga,t:0,tam:carga.coisa?.scale.x??1,deita:0,de:(carga.pessoa??carga.coisa)[carga.pessoa?'p':'position'].clone()})
    if(carga.pessoa){const o=carga.pessoa;o.indo=null;o.rumo=null;gente.faz(o,'cavalinho');o.q=(o.q??new T.Quaternion()).setFromAxisAngle(up,o.yaw)}
  }
  const de=h=>levando.get(h.id)??null
  function solta(h){const c=levando.get(h.id);if(!c)return null;levando.delete(h.id);if(c.pessoa){const o=c.pessoa;o.yaw=h.motor.yaw;o.q=null}else c.coisa.scale.setScalar(c.tam);return c}
  function passo(dt,t){
    for(const h of herois()){
      const c=levando.get(h.id);if(!c)continue
      const actor=h.actor(),alto=actor.tall??1,peito=osso(actor,'spine_03'),k=Math.min(1,(c.t+=dt)*4.5),suave=k*k*(3-2*k)
      if(!peito){a.copy(h.motor.position);a.y+=1.2*alto;q.setFromAxisAngle(up,h.motor.yaw)}
      else{peito.updateWorldMatrix(true,false);peito.matrixWorld.decompose(a,q,s)}
      if(c.pessoa){
        // A small hero has a grown-up on the shoulders: it is them that is seen.
        const o=c.pessoa,quadril=gente.quadril(o),ombros=alto<.82&&quadril>.62,fundo=ombros?.03:(COSTAS[h.suit.id]??.235)*alto+.035
        // Leaning in a little, and swaying with the pace.
        e.setFromAxisAngle(X,.12+.03*Math.sin(t*7)*Math.min(1,h.motor.velocity.length()*.2));q.multiply(e)
        b.set(0,(ombros?.24:-.30)*alto+.02*Math.sin(t*9)*Math.min(1,h.motor.runSpeed*.2),-fundo).applyQuaternion(q).add(a);b.addScaledVector(s.set(0,1,0).applyQuaternion(q),-quadril)
        o.p.lerpVectors(c.de,b,suave);o.q.slerp(q,k<1?.25:1)
      }else if(c.tipo==='bicho'){
        // On a grown-up's shoulder; on a small one's head, where it hides no face.
        const topo=alto<.82?osso(actor,'head'):null;if(topo){topo.updateWorldMatrix(true,false);topo.matrixWorld.decompose(a,q,s);b.set(0,.255,-.045)}else b.set(.21*alto,.27*alto,-.04)
        b.applyQuaternion(q).add(a);c.coisa.position.lerpVectors(c.de,b,suave);e.setFromAxisAngle(up,h.motor.yaw);c.coisa.quaternion.copy(q).slerp(e,.35);c.coisa.scale.setScalar((topo?.60:.52+.40*alto)*(c.tam/1.35))
      }else{
        const mao=actor.wrists?.[0],k=c.tam*Math.min(1,c.tipo==='alto'?.42+.58*alto:.12+.88*alto),v=h.motor.velocity;b.copy(mao??a);c.coisa.scale.setScalar(k)
        c.deita+=(Math.min(1.25,(c.tipo==='alto'?.075:.03)*Math.hypot(v.x,v.y*.5,v.z))-c.deita)*Math.min(1,6*dt);q.setFromAxisAngle(up,h.motor.yaw).multiply(e.setFromAxisAngle(X,-c.deita))
        b.add(s.set(0,(c.coisa.userData.mao??-.56)*k,-.06*alto).applyQuaternion(q));c.coisa.position.lerpVectors(c.de,b,suave);c.coisa.quaternion.slerp(q,.35)
      }
    }
  }
  return {pega,solta,de,passo,herois,limpa(){levando.clear()},get algum(){return levando.size>0},levando}
}
