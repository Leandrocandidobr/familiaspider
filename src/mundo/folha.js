// What the pages of the saved world have in common: a sheet over the game,
// which holds still under it; the wallet; how a thing is sent to somebody.
import './mundo.css'
import {icone} from '../game/ui/icones.js'
import {conta,porque} from './conta.js'

export {numero,valor,carteira,limpo,NOMES} from './valor.js'
import {limpo} from './valor.js'

// `pinta()` gives what is inside; `clica(botao)` hears its buttons. What was
// said at the foot stays until the next thing is.
export function folha({nome,titulo,hold=()=>{},pinta,clica,fechavel=true,abas:dadas=null,topo=()=>'',aoFechar}){
  const page=document.createElement('dialog');page.className='guia mundo '+nome;page.setAttribute('aria-labelledby',nome+'-titulo');document.body.append(page)
  // (The tabs may be others each time it is opened.)
  const abas_=()=>typeof dadas==='function'?dadas():dadas
  let abas=abas_(),aviso='',ruim=false,aba=abas?.[0]?.[0],ocupado=false,tempo=0
  function refaz(){
    if(!page.open)return
    const y=page.scrollTop,f=page.contains(document.activeElement)?document.activeElement:null,chave=f&&(f.id?'#'+CSS.escape(f.id):f.dataset.faz?`[data-faz="${CSS.escape(f.dataset.faz)}"]${f.dataset.id?`[data-id="${CSS.escape(f.dataset.id)}"]`:''}`:null),cursor=f?.matches('input')?f.selectionStart:null,escrito=[...page.querySelectorAll('input[id]')].map(i=>[i.id,i.value])
    const t=typeof titulo==='function'?titulo():titulo;abas=abas_()
    page.innerHTML=`<div class="corpo"><header><h2 id="${nome}-titulo">${t}</h2>${topo()}${fechavel?`<button type="button" class="x" data-faz="fechar" aria-label="Fechar">${icone('fechar')}</button>`:''}</header>${abas?`<div class="abas" role="tablist">${abas.map(([id,ic,n])=>`<button type="button" role="tab" data-faz="aba" data-id="${id}" aria-selected="${id===aba}">${icone(ic)}<span>${n}</span></button>`).join('')}</div>`:''}${pinta(aba)}<p role="status" class="${ruim?'ruim':''}">${aviso}</p></div>`
    // What was being typed is still there.
    for(const [i,v] of escrito){const n=page.querySelector('#'+CSS.escape(i));if(n&&v)n.value=v}
    {const f=page.querySelector('.abas'),n=f?.querySelector('[aria-selected=true]');if(n)f.scrollLeft=n.offsetLeft-f.offsetLeft-(f.clientWidth-n.offsetWidth)/2}
    page.scrollTop=y;if(chave){const n=page.querySelector(chave);n?.focus({preventScroll:true});if(cursor!=null)try{n?.setSelectionRange(cursor,cursor)}catch{/* Not a line of text. */}}
  }
  const diz=(t,mal=false)=>{aviso=limpo(t);ruim=mal;clearTimeout(tempo);if(t)tempo=setTimeout(()=>{aviso='';if(page.open)refaz()},5200);refaz()}
  const api={
    page,refaz,diz,get aba(){return aba},vai(a){aba=a;aviso='';page.scrollTop=0;refaz()},get aberta(){return page.open},
    abre(a){if(a)aba=a;if(page.open)return refaz();aviso='';hold(true);page.showModal();refaz();page.scrollTop=0;page.querySelector('.x,button,input')?.focus({preventScroll:true})},
    fecha(){if(page.open)page.close()},
    // One thing at a time with the server: the button waits, and what went wrong is said.
    async tenta(b,f,certo){if(ocupado)return null;ocupado=true;b?.setAttribute('aria-busy','true');page.classList.add('esperando');let r;try{r=await f()}catch(e){console.warn('Mundo',e);r={ok:false}}finally{ocupado=false;page.classList.remove('esperando')}if(r?.ok)diz(certo??'');else diz(porque(r),true);return r}
  }
  const solta=conta.ouve(()=>refaz())
  page.addEventListener('close',()=>{hold(false);aoFechar?.()});page.addEventListener('cancel',e=>{if(!fechavel)e.preventDefault()})
  page.addEventListener('click',e=>{if(e.target===page)return fechavel&&api.fecha();const b=e.target.closest('button');if(!b||b.disabled)return;const {faz,id}=b.dataset;if(faz==='fechar')return api.fecha();if(faz==='aba')return api.vai(id);clica?.(b,faz,id)})
  page.addEventListener('submit',e=>{e.preventDefault();const b=e.target.querySelector('[data-faz].ir');if(b&&!b.disabled)clica?.(b,b.dataset.faz,b.dataset.id)})
  // Its keys are its own: none reaches the game behind.
  for(const t of ['keydown','keyup','keypress'])page.addEventListener(t,e=>{if(e.key!=='Escape')e.stopPropagation()})
  api.tira=()=>{solta();page.remove()};return api
}
// A line of text to type in. Whatever is typed goes through `arruma` first.
export const campo=(id,rotulo,mais='')=>`<label class="campo" for="${id}"><span>${rotulo}</span><input id="${id}" type="text" autocomplete="off" autocorrect="off" spellcheck="false" ${mais}></label>`
export const pega=(page,id)=>page.querySelector('#'+id)?.value??''

const SITE='https://leandrocandidobr.github.io/familiaspider/'
// To somebody, by whatever the phone sends things with.
export async function manda(texto,url=''){
  const t=url?texto+' '+url:texto
  if(globalThis.Casa?.manda){globalThis.Casa.manda(t);return true}
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share(url?{text:texto,url}:{text:texto});return true}catch(e){if(e?.name==='AbortError')return false}
  open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');return true
}
export const linkDoCla=c=>SITE+'?cla='+c
export async function copia(texto){try{await navigator.clipboard.writeText(texto);return true}catch{const a=document.createElement('textarea');a.value=texto;a.style.cssText='position:fixed;opacity:0';(document.querySelector('dialog[open]')??document.body).append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{/* No. */}a.remove();return ok}}
