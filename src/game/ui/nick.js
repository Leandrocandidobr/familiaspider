// The player's nick, changed in the middle of the game: one field, over the
// menu. What a nick may be is in ../../nick.js.
import {icone} from './icones.js'
import {nick,chamaSe,campo,CURTO} from '../../nick.js'

export function mudaNick({hold,diz=()=>{}}){
  const page=document.createElement('dialog');page.className='guia nick';page.setAttribute('aria-labelledby','nick-titulo')
  page.innerHTML=`<form class="corpo" novalidate><header><h2 id="nick-titulo">Seu nick</h2><button type="button" class="x" aria-label="Fechar">${icone('fechar')}</button></header>
    <p id="nick-sobre">É o nome que aparece em cima de você quando a família joga junto.</p>
    <input type="text" aria-labelledby="nick-titulo" aria-describedby="nick-sobre" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done">
    <button class="ir">Guardar</button><p role="status"></p></form>`
  document.body.append(page)
  const field=page.querySelector('input'),say=page.querySelector('[role=status]')
  campo(field)
  const open=()=>{if(page.open)return;field.value=nick();say.textContent='';hold(true);page.showModal();field.focus({preventScroll:true});field.select()}
  const close=()=>{if(page.open)page.close()}
  page.addEventListener('close',()=>hold(false))
  page.addEventListener('click',e=>{if(e.target===page||e.target.closest('.x'))close()})
  page.querySelector('form').addEventListener('submit',e=>{
    e.preventDefault()
    const antes=nick(),n=chamaSe(field.value)
    if(!n){say.textContent=CURTO;return field.focus()}
    close();if(n!==antes)diz('Agora você é '+n+'!')
  })
  // Its keys are its own: none reaches the game behind.
  for(const type of ['keydown','keyup','keypress'])page.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  return {open,close,get isOpen(){return page.open}}
}
