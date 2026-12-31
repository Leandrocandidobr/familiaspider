// The way out of whatever one is in the middle of: a small cross at the end of
// its bar, that asks once and then lets go of it. The bars write themselves
// anew all the time (`innerHTML`): `poe` puts it back after they have.
import {icone} from './icones.js'
export function largavel(faixa,larga,pergunta='Largar a missão?'){
  const x=document.createElement('button'),q=document.createElement('div');x.type='button';x.className='larga';x.setAttribute('aria-label',pergunta);x.innerHTML=icone('fechar')
  q.className='larga-pergunta';q.setAttribute('role','group');q.innerHTML='<span></span><button type="button" class="sim">Sim</button><button type="button" class="nao">Não</button>';q.firstChild.textContent=pergunta
  let relogio=0;const abre=v=>{clearTimeout(relogio);faixa.classList.toggle('pergunta',v);if(v)relogio=setTimeout(()=>abre(false),6000)}
  for(const type of ['pointerdown','touchstart','mousedown'])for(const e of [x,q])e.addEventListener(type,o=>o.stopPropagation())
  x.addEventListener('click',e=>{e.stopPropagation();abre(!faixa.classList.contains('pergunta'))})
  q.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();abre(false);if(b.classList.contains('sim'))larga()})
  return {poe(){faixa.append(x,q)},fecha(){abre(false)}}
}
