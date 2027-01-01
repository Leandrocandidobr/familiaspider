// The rest of the crew of the Capivara (bordo.js), as they are seen aboard:
// whoever each of them plays, in the suit they chose, walking about or at the
// wheel. A weak phone has no room for three more bodies: there they go with
// somebody's head on, in a colour of their own.
import * as T from 'three'
import {makePlayer} from '../player/index.js'
import {away} from '../player/cut.js'
import {comando} from '../player/people/comando.js'
import {mandaAntes} from '../render/aosPoucos.js'
import {traje} from './traje.js'
import {abre,vivo} from './coisas.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),{exp,min,max,sin,cos,atan2}=Math,volta=a=>atan2(sin(a),cos(a))
// What it takes to make somebody of the family: `gente` as the closet has them, `modelo(id)` their body, `vestir` what they wear.
export const corpos=(gente,modelo,vestir)=>async id=>{
  const p=gente.find(x=>x.id===id)??comando.find(x=>x.id===id);if(!p?.look)return null;const [asset,look]=await Promise.all([p.novo?null:modelo(id),p.look(null,true)])
  return {id,asset,look:{...look,alheio:true},sewn:look.pacote?null:await away(asset,id),veste(actor,poder,roupa){vestir(actor,poder,roupa)}}
}
const CARAS=['abelha','flamingo','sapo','panda'],TONS=[[1,.55,.52],[.55,.72,1],[1,.70,.88],[.62,.92,.62]],ALTURA=1.58

// `outro`: as `corpos` gives it. `base`: the middle of the floor they walk on.
export function colegas({cena,tinta,u,uh,renderer,leve,outro,base}){
  const eles=new Map(),a=V();let mascotes=null,vindo=false,fila=Promise.resolve(),t=0
  const novo=id=>({id,g:null,corpo:null,ator:null,roupa:null,feito:'',fazendo:'',vestido:'',novo:true,ato:'',quadril:null,
    motor:{position:V(),velocity:V(),yaw:0,runSpeed:0,action:{velocity:V(),anchor:null,runWall:null,wall:null,mode:'ground',age:0,hand:0,touchdown:Infinity,clearance:0,catchAge:Infinity,releaseAge:Infinity}},pose:{kind:'cadeira',u:.5,side:1,aim:V(0,0,-1),w:1,t:0}})
  function tira(o){o.roupa?.solta();o.roupa=null;if(o.ator){o.ator.root.removeFromParent();o.ator.play?.hold?.();o.ator=null}if(o.g){o.corpo.solta();o.g.removeFromParent();o.g=o.corpo=null}o.feito='';o.vestido=''}
  // One at a time, and only while they are still there.
  function monta(o,quem){
    if(o.fazendo===quem)return;o.fazendo=quem;const vale=()=>eles.get(o.id)===o&&o.fazendo===quem
    fila=fila.then(async()=>{if(!vale())return;const d=await outro(quem);if(!vale())return;if(!d){o.mascara=true;return}const ator=makePlayer(d.asset,uh,d.look,d.sewn);await mandaAntes({renderer},ator.root);if(!vale())return;tira(o);o.ator=ator;o.dele=d;o.feito=quem;o.novo=true;cena.add(ator.root)}).catch(e=>{o.mascara=true;console.warn('Colega',e)}).finally(()=>{if(o.fazendo===quem)o.fazendo=''})
  }
  function fantasia(o,n){
    if(!mascotes){if(!vindo){vindo=true;abre('gente').then(m=>{mascotes=m}).catch(()=>{vindo=false})}return}
    const m=mascotes[CARAS[n%4]],c=vivo(m,tinta.comum({nome:'Tripulante',lado:T.DoubleSide}));c.malha.customDepthMaterial=DE_LONGE;marca(c.malha);c.malha.geometry.computeBoundingBox();const h=c.malha.geometry.boundingBox;c.raiz.scale.setScalar(ALTURA/max(.5,(h.max.y-h.min.y)*(c.raiz.scale.y||1)));c.malha.material.uniforms.tom?.value.set(...TONS[n%4]);o.g=new T.Group();o.g.add(c.raiz);o.corpo=c;o.ato='';cena.add(o.g)
  }
  return {
    // `lista`: [{id, sobre, vez, p: [x, y, z, yaw, speed, mode], banco: {x, y, z, yaw} to sit on, or null, la: whether they are to be seen}].
    passo(dt,lista,camera){
      t+=dt;for(const [id,o] of eles)if(!lista.some(q=>q.id===id)){tira(o);eles.delete(id)}
      for(const q of lista){
        let o=eles.get(q.id);if(!o)eles.set(q.id,o=novo(q.id));const s=q.sobre??{},m=o.motor,quem=typeof s.h==='string'?s.h:'';o.la=!!q.la;const usa=!leve&&!!outro&&!!quem&&!o.mascara
        if(usa){if(o.feito!==quem)monta(o,quem)}else if(!o.g)fantasia(o,q.vez)
        if(q.la){
          const [x,y,z,yaw]=q.banco?[q.banco.x,q.banco.y,q.banco.z,q.banco.yaw]:q.p;a.set(base[0]+x,base[1]+y,base[2]+z);if(o.novo||a.distanceTo(m.position)>4||!!q.banco!==o.sentado){m.position.copy(a);m.yaw=yaw;o.novo=true}else{m.velocity.copy(a).sub(m.position);m.position.lerp(a,1-exp(-dt*10));m.yaw+=volta(yaw-m.yaw)*(1-exp(-dt*12))}
          o.sentado=!!q.banco;m.runSpeed+=((q.banco?0:q.p[4]??0)-m.runSpeed)*(1-exp(-dt*12));const modo=q.banco?'ground':typeof q.p[5]==='string'?q.p[5].slice(0,12):'ground';if(modo!==m.action.mode){m.action.mode=modo;m.action.age=0}else m.action.age+=dt;m.action.velocity.copy(m.velocity)
        }else o.novo=true
        const c=o.ator;if(c){
          c.root.visible=o.la;if(!o.la||!(dt>0))continue;const roupa=s.w+'|'+s.r;if(o.vestido!==roupa){o.vestido=roupa;try{o.dele.veste(c,s.w,s.r)}catch(e){console.warn('Colega',e)}}
          if(!o.roupa||o.traje!==s.t+s.k){o.roupa?.solta();o.traje=s.t+s.k;o.roupa=traje({tinta,u,leve,fixo:{traje:s.t,capacete:s.k!==0}});o.roupa.ligado=true}
          c.root.position.copy(m.position);if(q.banco){const b=c.rig?.find(b=>b.name==='hip'),h=b?b.getWorldPosition(a).y-c.root.position.y:.8;o.quadril=o.quadril==null?h:o.quadril+(h-o.quadril)*min(1,dt*20);c.root.position.y+=.10*(c.tall??1)-o.quadril;o.pose.t+=dt;o.pose.aim.set(sin(m.yaw),0,cos(m.yaw))}else o.quadril=null
          c.root.rotation.y=m.yaw;if(camera)c.ante?.(camera.position);c.blow=q.banco?o.pose:null;c.update(t,dt,m.runSpeed,o.novo,m.action);o.roupa.passo(dt,c,0)
        }else if(o.g){
          o.g.visible=o.la;if(!o.la)continue;o.g.position.copy(m.position);o.g.rotation.y=m.yaw;const ato=q.banco?'parado':m.runSpeed>3?'corre':m.runSpeed>.4?'anda':'parado';if(ato!==o.ato){o.ato=ato;o.corpo.faz(o.corpo.atos[ato]?ato:'parado',{passa:.18})}o.corpo.passo(dt)
        }
        o.novo=false
      }
    },
    // Where each is, for the name over them.
    onde(f){for(const o of eles.values())if(o.la)f(o.id,o.motor.position)},limpa(){for(const o of eles.values())tira(o);eles.clear()}}
}
