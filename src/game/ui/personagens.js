// Who plays: everyone on one page, which scrolls as the family grows, with
// the mask of whoever is playing; those who are held in the city and have to
// be set free first (libertos.js); and those still to come, in the dark.
import {icone} from './icones.js'
import {livre} from '../libertos.js'

const fotos=import.meta.glob('../../../art/roupas/*.webp',{eager:true,query:'?url',import:'default'})
const foto=(who,id)=>fotos["../../../art/roupas/"+who+'-'+id+'.webp']??fotos[`../../../art/roupas/poder-${id}.webp`]??''

// Not here yet: a name and a shape. Someone who arrives moves to
// people/index.js and leaves this list.
const BLOQUEADOS=[
  {name:'Higor',hair:'M35 47c-3-20 9-31 26-30 17 0 26 12 23 31-3-9-8-14-15-15-11 4-25 3-34 14z'},
  {name:'Juan',hair:'M34 50c-6-9-3-16 1-19-1-6 5-11 10-10 4-6 14-7 19-2 7-2 14 3 13 9 6 4 7 14 2 22-4-12-11-15-22-15s-19 4-23 15z'},
  {name:'Thiago',hair:'M33 40c0-15 11-24 27-24s27 9 27 24l12 3c1 3-1 5-4 5H34c-1-2-1-5-1-8z'}
]
const vulto=hair=>`<svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="#1a1622"/><g fill="#050408"><path d="M12 120c2-23 17-34 36-36V72h24v12c19 2 34 13 36 36z"/><ellipse cx="60" cy="50" rx="23" ry="29"/><path d="${hair}"/></g></svg>`

export function personagens({heroes,state,act,hold}){
  const page=document.createElement('dialog');page.className='guia elenco';page.setAttribute('aria-labelledby','elenco-titulo')
  document.body.append(page)
  let busy=false,quem=''
  function paint(said=''){
    const s=state(),now=heroes.find(h=>h.id===s.hero),cativos=heroes.filter(h=>!livre(h.id)),dele=cativos.find(h=>h.id===quem)
    page.innerHTML=`<div class="corpo"><header><h2 id="elenco-titulo">Personagens</h2><button type="button" data-ui="fechar" class="x" aria-label="Fechar">${icone('fechar')}</button></header>
      <div class="cartas" role="group" aria-label="Personagem">${heroes.filter(h=>livre(h.id)).map(h=>`<button type="button" data-hero="${h.id}" aria-pressed="${h.id===s.hero}"><img src="${h.picture}" alt="" width="112" height="112"><span>${h.name}</span></button>`).join('')}${cativos.map(h=>`<button type="button" class="preso cativo" data-cativo="${h.id}" aria-expanded="${h.id===quem}" aria-label="${h.name}, bloqueado"><img src="${h.picture}" alt="" width="112" height="112"><i>${icone('cadeado')}</i><span>${h.name}</span></button>`).join('')}</div>
      ${dele?`<div class="salvar"><p>O ${dele.name} está preso numa bolha! ${s.arena?'Volte pra cidade pra salvar ele.':'Derrube os guardas, solte ele e ele entra pro time.'}</p>${s.arena?'':`<button type="button" class="ir" data-salva="${dele.id}">${icone('ir')}<span>Salvar o ${dele.name}</span></button>`}</div>`:cativos.length?`<p class="dica">${icone('cadeado')}<span>Salve ${cativos.map(h=>'o '+h.name).join(' e ')} na cidade pra jogar com ${cativos.length>1?'eles':'ele'}!</span></p>`:''}
      ${now?`<button type="button" class="ir mascara" data-ui="mascara" aria-pressed="${s.mascara}" ${s.podeMascara?'':'disabled'}>${icone('mascara')}<span>${s.mascara?'Tirar a máscara':'Colocar a máscara'}</span></button>${s.podeMascara?'':'<p>Com o poder '+s.poder+' não dá pra usar máscara.</p>'}`:''}
      ${now?`<h3 id="elenco-roupas">Roupas ${/^[AEIOU]/.test(now.name)?'de':'de'} ${now.name}</h3>
      <div class="cartas roupas" role="group" aria-label="Roupas">${(s.roupas??[]).map(r=>`<button type="button" data-roupa="${r.id}" ${r.aberta?`aria-pressed="${r.id===s.roupa}"`:'class="preso"'}><img src="${foto(now.id,r.id)}" alt="" width="150" height="190">${r.aberta?r.id===s.roupa?`<i class="ok">${icone('certo')}</i>`:'':`<i>${icone('cadeado')}</i>`}<span>${r.name}</span></button>`).join('')}</div>`:''}
      <h3>Em breve</h3>
      <div class="cartas" role="group" aria-label="Em breve">${BLOQUEADOS.map(b=>`<button type="button" class="preso" data-preso="${b.name}" aria-label="${b.name}, em breve">${vulto(b.hair)}<i>${icone('cadeado')}</i><span>${b.name}</span></button>`).join('')}</div>
      <p role="status">${said}</p></div>`
  }
  const open=(at='')=>{if(page.open)return;quem='';paint();hold(true);page.showModal();page.querySelector('.x').focus({preventScroll:true});page.scrollTop=0
    if(at==='roupas'){const h=page.querySelector('#elenco-roupas'),top=page.querySelector('header').offsetHeight;if(h)page.scrollTop=h.offsetTop-top-6}}
  const close=()=>{if(page.open)page.close()}
  page.addEventListener('close',()=>hold(false))
  page.addEventListener('click',async e=>{
    if(e.target===page)return close()
    const b=e.target.closest('button');if(!b||busy)return
    if(b.dataset.preso){
      paint(b.dataset.preso+' chega em breve!')
      page.querySelector(`[data-preso="${b.dataset.preso}"]`)?.focus({preventScroll:true});page.querySelector('[role=status]').scrollIntoView({block:'nearest'});return
    }
    if(b.dataset.cativo){
      const at=page.scrollTop;quem=quem===b.dataset.cativo?'':b.dataset.cativo;paint();page.scrollTop=at
      page.querySelector(`[data-cativo="${b.dataset.cativo}"]`)?.focus({preventScroll:true});page.querySelector('.salvar')?.scrollIntoView({block:'nearest'});return
    }
    if(b.dataset.salva){const id=b.dataset.salva;close();return act.salva(id)}
    if(b.dataset.roupa){
      const id=b.dataset.roupa,at=page.scrollTop,r=state().roupas.find(x=>x.id===id)
      const done=r?.aberta?act.roupa(id):null
      paint(done?'Roupa trocada: '+done.name:r?.como??'Ainda bloqueada')
      page.scrollTop=at;const c=page.querySelector(`[data-roupa="${id}"]`);c?.classList.add(done?'trocou':'nao');c?.focus({preventScroll:true});return
    }
    if(b.dataset.hero){
      busy=true;b.classList.add('vindo')
      try{await act.hero(b.dataset.hero)}finally{busy=false}
      paint();page.querySelector(`[data-hero="${b.dataset.hero}"]`)?.focus({preventScroll:true});return
    }
    if(b.dataset.ui==='fechar')return close()
    // The mask goes on in sight: the page steps aside for it.
    if(b.dataset.ui==='mascara'){close();act.mascara()}
  })
  for(const type of ['keydown','keyup'])page.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  return {open,close,get isOpen(){return page.open}}
}
