// Who of the family is in the game now, where, and the way to their side.
import {icone} from './icones.js'

const MAPA={manhattan:'Manhattan',goiania:'Goiânia',shibuya:'Shibuya',bistro:'Arena',sunset:'Cidade dos Heróis'}
export function online({heroes,state,act,hold}){
  const page=document.createElement('dialog');page.className='guia online';page.setAttribute('aria-labelledby','online-titulo')
  document.body.append(page)
  let timer=0,last=''
  function paint(){
    const s=state()
    const list=s.gente.map(g=>`<li><img src="${heroes.find(h=>h.id===g.hero)?.picture??''}" alt="" width="64" height="64"><div><b>${g.name}</b><span>${g.nick?'Jogando de '+g.heroi+'<br>':''}${g.here?g.far==null?'Neste mapa':'Neste mapa · '+g.far+' m':'Em '+(MAPA[g.map]??g.map)}</span></div><button type="button" class="ir" data-ate="${g.id}">${icone('correr')}<span>Ir até lá</span></button></li>`).join('')
    const say=!s.pode?'Pra jogar junto, entre com a senha da família.':!s.ligada?'Procurando a família…':s.gente.length?'':'Ninguém mais entrou ainda. Abra o jogo em outro celular, com a mesma senha.'
    const html=`<div class="corpo"><header><h2 id="online-titulo">Quem está online</h2><button type="button" data-ui="fechar" class="x" aria-label="Fechar">${icone('fechar')}</button></header>
      <ul>${list}</ul>${say?`<p role="status">${say}</p>`:''}
      ${s.ligada?`<p class="sinal"><i></i>Conectado</p>`:''}
      ${s.pode?`<p class="eu">${s.nick?`Você aparece como <b>${s.nick}</b>`:'Você ainda não tem nick'}<button type="button" data-ui="nick">${icone('lapis')}<span>${s.nick?'Trocar':'Escolher'}</span></button></p>`:''}</div>`
    if(html===last)return
    const f=page.contains(document.activeElement)?document.activeElement.dataset:null
    last=html;page.innerHTML=html
    if(f)(f.ate?page.querySelector(`[data-ate="${f.ate}"]`):page.querySelector('.x'))?.focus({preventScroll:true})
  }
  const open=()=>{if(page.open)return;last='';paint();hold(true);page.showModal();page.querySelector('.x').focus({preventScroll:true});timer=setInterval(paint,900)}
  const close=()=>{if(page.open)page.close()}
  page.addEventListener('close',()=>{clearInterval(timer);hold(false)})
  page.addEventListener('click',e=>{
    if(e.target===page)return close()
    const b=e.target.closest('button');if(!b)return
    if(b.dataset.ate){close();act.ate(b.dataset.ate)}
    else if(b.dataset.ui==='nick'){close();act.nick()}
    else close()
  })
  for(const type of ['keydown','keyup'])page.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  return {open,close,get isOpen(){return page.open}}
}
