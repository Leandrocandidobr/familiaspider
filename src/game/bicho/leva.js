// The little friend of whoever plays on this phone, wherever they are on
// foot: made when it is chosen, put away when another is (lista.js).
import {bicho} from './index.js'
import {qual,ouve} from './lista.js'
import {conta} from '../../mundo/conta.js'

const NOCHAO=new Set(['ground','land'])
export function levaBicho(ctx,jogo,{some=()=>false}={}){
  let b=null;const {motor,fight}=jogo
  const agora={p:motor.position,yaw:0,noAr:false,corre:0,some:false,actor:null}
  const dono=()=>{
    const a=motor.action,actor=jogo.actor;agora.actor=actor;agora.p=motor.position;agora.yaw=motor.yaw;agora.corre=motor.runSpeed??0
    agora.noAr=!!a.wall||!!motor.voo?.on||!!motor.trilho||!NOCHAO.has(a.mode)
    agora.some=!actor.root.visible||!!ctx.nave?.dentro||!!ctx.carro?.dentro||some();return agora
  }
  function troca(){
    const id=qual();if(b?.id===id||!b&&!id)return
    b?.fora();b=id?bicho(ctx,{id,dono,luta:fight,chao:(x,y,z,d)=>motor.below(x,y,z,d)?.y??null,livre:motor.clear,toca:s=>ctx.brawlSound?.(s)}):null
  }
  const tira=[ouve(troca),conta.ouve(troca)];troca()
  const passo=(t,dt)=>b?.passo(dt??0);ctx.tick(passo)
  return {some(){b?.some()},get id(){return b?.id??null},get bicho(){return b},fora(){for(const f of tira)f();ctx.untick(passo);b?.fora();b=null}}
}
