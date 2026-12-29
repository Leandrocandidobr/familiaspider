// How the city is drawn, as whoever plays may choose it: by itself, Baixa,
// Média or Alta (leve.js, quality.js). Baixa is a city made in another way,
// so going into it or out of it opens the page again; between the others it
// changes there and then.
import {icone} from './icones.js'
import {escolhas,nomes,leve,pequeno} from '../../leve.js'

const SOBRE={
  auto:'O jogo escolhe pelo seu aparelho',
  leve:'Pra celular mais simples: imagem menor, menos carros e gente, bem mais liso',
  low:'O meio-termo pra maioria dos celulares',
  high:'A mais bonita. Pede um aparelho forte'
}
const ICONE={auto:'giro',leve:'nivel1',low:'nivel2',high:'nivel3'}
// Whether the page has to open again to draw with this choice.
export const reabre=(id,{agora=leve,fraco=pequeno}={})=>(id==='leve'||id==='auto'&&!!fraco)!==!!agora

// `now()`: the choice kept; `usa(id,reabre)`: take this one.
export function grafico({now,usa,hold=()=>{}}){
  const page=document.createElement('dialog');page.className='guia grafico';page.setAttribute('aria-labelledby','grafico-titulo')
  document.body.append(page)
  let marcada='auto'
  function paint(){
    const era=now(),vai=marcada!==era,abre=vai&&reabre(marcada)
    page.innerHTML=`<div class="corpo"><header><h2 id="grafico-titulo">Imagem</h2><button type="button" data-ui="fechar" class="x" aria-label="Fechar">${icone('fechar')}</button></header>
      <div class="niveis" role="radiogroup" aria-labelledby="grafico-titulo">${escolhas.map(id=>`<button type="button" role="radio" data-nivel="${id}" aria-checked="${id===marcada}">${icone(ICONE[id])}<span><b>${nomes[id]}${id==='auto'&&pequeno?` <i>(aqui, ${nomes.leve})</i>`:''}</b>${SOBRE[id]}</span></button>`).join('')}</div>
      <p role="status">${abre?'O jogo abre de novo pra trocar.':vai?'':'É a que você está usando.'}</p>
      <button type="button" class="ir" data-ui="usa" ${vai?'':'disabled'}><span>${abre?'Usar e abrir de novo':'Usar esta'}</span></button></div>`
  }
  const open=()=>{if(page.open)return;marcada=now();paint();hold(true);page.showModal();page.querySelector('[aria-checked=true]').focus({preventScroll:true});requestAnimationFrame(pad)}
  const close=()=>{if(page.open)page.close()}
  page.addEventListener('close',()=>hold(false))
  page.addEventListener('click',e=>{
    if(e.target===page)return close()
    const b=e.target.closest('button');if(!b)return
    if(b.dataset.nivel){marcada=b.dataset.nivel;paint();page.querySelector(`[data-nivel="${marcada}"]`).focus({preventScroll:true})}
    else if(b.dataset.ui==='usa'){const abre=reabre(marcada);usa(marcada,abre);if(!abre)close()}
    else close()
  })
  // The arrows go from one to the next, as in any such group; its keys are its own.
  page.addEventListener('keydown',e=>{
    if(/^Arrow/.test(e.key)&&e.target.dataset?.nivel){
      const d=/Down|Right/.test(e.key)?1:-1;marcada=escolhas[(escolhas.indexOf(marcada)+d+escolhas.length)%escolhas.length];paint()
      page.querySelector(`[data-nivel="${marcada}"]`).focus({preventScroll:true});e.preventDefault()
    }
  })
  for(const type of ['keydown','keyup'])page.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  // A gamepad: up and down, A takes it, B shuts it. Not the press that opened it.
  let antes=null
  const pad=()=>{
    if(!page.open){antes=null;return}
    requestAnimationFrame(pad)
    let g=null;for(const x of navigator.getGamepads?.()??[])if(x?.connected)g=x
    if(!g)return
    const y=g.axes[1]??0,B={sobe:g.buttons[12]?.pressed||y<-.6,desce:g.buttons[13]?.pressed||y>.6,a:g.buttons[0]?.pressed,b:g.buttons[1]?.pressed},foi=k=>B[k]&&antes&&!antes[k]
    if(foi('sobe')||foi('desce')){marcada=escolhas[(escolhas.indexOf(marcada)+(foi('desce')?1:-1)+escolhas.length)%escolhas.length];paint();page.querySelector(`[data-nivel="${marcada}"]`).focus({preventScroll:true})}
    else if(foi('a'))page.querySelector('[data-ui=usa]:not([disabled])')?.click()
    else if(foi('b'))close()
    antes=B
  }
  return {open,close,get isOpen(){return page.open}}
}
