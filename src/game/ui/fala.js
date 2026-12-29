// Someone speaks: a line at a time, at the foot of the picture, gone on by a
// tap. The game plays on behind it. `then` is a choice at the end.
import {voz} from '../alianca/voz.js'
export function fala(who,lines,{then=null,colour='#a8161c'}={}){
  document.querySelector('.fala')?.remove()
  const box=document.createElement('div');box.className='fala';box.setAttribute('role','status');box.style.setProperty('--fala',colour)
  document.body.append(box)
  let i=-1,timer=0,done=()=>{}
  let falou=null
  const end=()=>{clearTimeout(timer);if(falou)voz.cala();box.remove();done()}
  function next(){
    clearTimeout(timer);i++
    if(i>=lines.length&&!then)return end()
    const last=i>=lines.length
    box.innerHTML=`<b></b><p></p>${last?`<div>${then.map((t,k)=>`<button type="button" data-k="${k}"></button>`).join('')}</div>`:'<button type="button" class="segue">Continuar</button>'}`
    box.querySelector('b').textContent=who;box.querySelector('p').textContent=last?then.text:lines[i]
    if(last)box.querySelectorAll('button').forEach((b,k)=>{b.textContent=then[k].label})
    else{timer=setTimeout(next,7500);if(falou)voz.cala();falou=voz.recado(lines[i])}
  }
  for(const type of ['pointerdown','touchstart','pointerup'])box.addEventListener(type,e=>e.stopPropagation())
  box.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return
    if(b.dataset.k!=null){const act=then[b.dataset.k].act;end();act?.();return}
    next()
  })
  next()
  return new Promise(r=>{done=r})
}
