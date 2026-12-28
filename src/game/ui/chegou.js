// Somebody has joined the family: their picture, for a while, over the play,
// and a button to go on as them at once.
import {icone} from './icones.js'
export function chegou({act}){
  const node=document.createElement('section');node.className='chegou';node.hidden=true;node.setAttribute('role','status');document.body.append(node)
  let sai=0,id=''
  const fecha=()=>{clearTimeout(sai);node.hidden=true;node.replaceChildren()}
  // The thumbs' game behind it does not feel these taps.
  for(const type of ['pointerdown','pointerup','touchstart'])node.addEventListener(type,e=>e.stopPropagation())
  node.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const quem=id;fecha();if('joga' in b.dataset)act.hero(quem)})
  return {fecha,mostra(p,tempo=14){
    fecha();id=p.id
    node.innerHTML=`<img src="${p.picture}" alt="" width="84" height="84"><p><b>${p.name}</b>entrou pro time!</p><button type="button" class="x" aria-label="Fechar">${icone('fechar')}</button><button type="button" class="ir" data-joga>${icone('ir')}<span>Jogar com o ${p.name}</span></button>`
    node.hidden=false;sai=setTimeout(fecha,tempo*1000)
  }}
}
