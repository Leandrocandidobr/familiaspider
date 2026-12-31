// What whoever plays on this phone has on over their clothes (lista.js), made
// again when they change it, change hero, or change what is under it.
import {monta} from './index.js'
import {vestido,ouve} from './lista.js'
import {conta} from '../../mundo/conta.js'

export function levaExtras(ctx,jogo,{quem,mostra=()=>true}){
  let prova=null,m=null,chave='',espera=0,actor=null
  const corpo=()=>{let c=null;jogo.actor.root.traverse(o=>{if(!c&&o.isSkinnedMesh&&!o.userData.extra&&o.geometry.attributes.cor)c=o});return c}
  function troca(){
    const id=quem(),r=prova??vestido(id),c=corpo(),k=JSON.stringify(r)+(c?.geometry.uuid??'');if(k===chave&&actor===jogo.actor&&(!m||m.malha.parent))return
    chave=k;actor=jogo.actor;m?.solta();m=null;try{m=monta(jogo.actor,r)}catch(e){console.warn('Extras',e)}
  }
  const tira=[ouve(troca),conta.ouve(troca)];troca()
  const passo=(t,dt)=>{if(m)m.malha.visible=m.de.visible&&mostra();if((espera-=dt??0)<0){espera=.6;troca()}};ctx.tick(passo)
  return {troca,
    // Tried on before it is bought (mundo/loja.js); null, and it is off again.
    prova(r){prova=r;troca()},get malha(){return m?.malha??null},fora(){for(const f of tira)f();ctx.untick(passo);m?.solta();m=null}}
}
