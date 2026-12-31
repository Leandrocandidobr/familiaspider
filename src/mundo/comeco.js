// The first page of all: two of the family and one power to begin with, or the
// code of an account there is already. And then the code, to be kept.
import {icone,poderes} from '../game/ui/icones.js'
import {conta} from './conta.js'
import {TABELA} from './tabela.js'
import {limpaCodigo} from './palavras.js'
import {folha,campo,pega,manda,copia,limpo} from './folha.js'

const {heroi:[QUANTOS,HEROIS],poder:[,PODERES]}=TABELA.inicio.escolhe
const FALA_CODIGO=c=>'Meu código do Família Spider: '+c+'. Com ele eu entro na minha conta em qualquer celular.'

// `heroes`, `suits`: who and what there is; `agora`: who is playing and in what; `convite`: the
// invitation they came by; `pronto(escolha|null)`: an account is there, chosen here or found by its code.
export function comeco({heroes,suits,hold,agora,convite=null,visita=false,pronto,fim=()=>{}}){
  const a=agora(),time=new Set(HEROIS.includes(a.hero)?[a.hero]:[]);let poder=PODERES.includes(a.suit)?a.suit:null,passo='time'
  const P=folha({nome:'comeco',titulo:()=>passo==='time'?'Monte seu time':passo==='codigo'?'Entrar na minha conta':'Guarde seu código',hold,fechavel:false,pinta(){
    if(passo==='codigo')return `<form><p>Digite o código que você guardou. Pode ser sem os tracinhos.</p>${campo('meu-codigo','Código','autocapitalize="none" enterkeyhint="go" placeholder="capivara-foguete-1234"')}<button class="ir" data-faz="entra">${icone('ir')}<span>Entrar</span></button><button type="button" class="outro" data-faz="volta">${icone('voltar')}<span>Não tenho conta ainda</span></button></form>`
    if(passo==='guarde')return cartaoDoCodigo('Já guardei')
    const falta=QUANTOS-time.size
    return `<p>Escolha <b>${QUANTOS} personagens</b> e <b>1 poder</b> pra começar. O resto você consegue jogando!</p>
      <div class="cartas" role="group" aria-label="Personagens">${HEROIS.map(id=>heroes.find(h=>h.id===id)).filter(Boolean).map(h=>`<button type="button" data-faz="heroi" data-id="${h.id}" aria-pressed="${time.has(h.id)}"><img src="${h.picture}" alt="" width="112" height="112">${time.has(h.id)?`<i class="ok">${icone('certo')}</i>`:''}<span>${h.name}</span></button>`).join('')}</div>
      <div class="poderes" role="group" aria-label="Poder">${suits.map(p=>{const pode=PODERES.includes(p.id);return `<button type="button" data-faz="poder" data-id="${p.id}" aria-pressed="${p.id===poder}" ${pode?'':'disabled'}>${icone(pode?poderes[p.id][0]:'cadeado')}<span>${p.name}</span></button>`}).join('')}</div>
      <button type="button" class="ir" data-faz="comeca" ${falta||!poder?'disabled':''}>${icone('ir')}<span>${falta>0?`Falta escolher ${falta===1?'1 personagem':falta+' personagens'}`:!poder?'Falta escolher o poder':'Começar!'}</span></button>
      <button type="button" class="outro" data-faz="codigo">${icone('conta')}<span>Já tenho conta</span></button>`
  },async clica(b,faz,id){
    if(faz==='heroi'){if(time.has(id))time.delete(id);else{if(time.size>=QUANTOS)time.delete([...time][0]);time.add(id)}P.refaz()}
    else if(faz==='poder'){poder=id;P.refaz()}
    else if(faz==='codigo'||faz==='volta'){passo=faz==='codigo'?'codigo':'time';P.vai();P.page.querySelector('input')?.focus()}
    else if(faz==='comeca'){
      const e={heroi:[...time],poder:[poder]};b.setAttribute('aria-busy','true');const r=await conta.monta({...e,convite:convite?.codigo})
      // With no internet, or with the server out of sorts, it is all kept here and goes up later.
      // Only a guest whose invitation is no good stays at the door.
      if(!r.ok&&visita&&['convite','claCheio','porta'].includes(r.erro)){b.removeAttribute('aria-busy');return P.diz(r.erro==='claCheio'?'Esse clã lotou. Peça outro convite.':'Esse convite não vale mais. Peça outro.',true)}
      pronto(e);passo='guarde';P.vai()
    }else if(faz==='entra'){
      const s=pega(P.page,'meu-codigo'),r=await P.tenta(b,async()=>{
        let r=await conta.entra(s)
        // The code of the owner of the game makes the owner's account.
        if(r.erro==='codigo'&&/^[a-z0-9]{16}$/.test(limpaCodigo(s))){const h=time.size===QUANTOS?[...time]:HEROIS.slice(0,QUANTOS);const m=await conta.monta({heroi:h,poder:[poder??PODERES[0]]});if(!m.ok)return m;r=await conta.viraDono(s);if(r.ok)pronto({heroi:h,poder:[poder??PODERES[0]]})}
        return r
      });if(r?.ok){P.fecha();if(!conta.dono||conta.guardou)pronto(null)}
    }else if(await botaoDoCodigo(faz,P))P.fecha()
  },aoFechar(){setTimeout(()=>P.tira(),50);fim()}})
  return P
}

// --- The code, shown and sent ------------------------------------------------------------------
export const cartaoDoCodigo=(pronto,mostra=true)=>`<p>Esse código é a sua conta. Com ele você entra em outro celular e não perde nada: time, grana, roupas, tudo.</p>
  <p class="codigo">${mostra?limpo(conta.codigo):conta.codigo.replace(/[a-z0-9]/g,'•')}</p>
  <div class="dupla"><button type="button" class="ir" data-faz="manda">${icone('manda')}<span>Mandar pra mim</span></button><button type="button" class="outro" data-faz="copia">${icone('copiar')}<span>Copiar</span></button></div>
  ${pronto?`<button type="button" class="outro" data-faz="guardei">${icone('certo')}<span>${pronto}</span></button>`:''}`
// True when it is time to go on.
export async function botaoDoCodigo(faz,P){
  if(faz==='manda'){if(await manda(FALA_CODIGO(conta.codigo)))conta.guardei();return false}
  if(faz==='copia'){const ok=await copia(conta.codigo);P.diz(ok?'Copiado! Cole num lugar seguro.':'Não deu pra copiar. Anote num papel!',!ok);if(ok)conta.guardei();return false}
  if(faz==='guardei'){conta.guardei();return true}
  return false
}
