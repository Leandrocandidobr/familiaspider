// The three dots out in space: the same sheet as the city's (game/ui/menu.js),
// with the same three tabs in the same places. Who goes and what they wear,
// where to, and how it sounds; only what the buttons do is of out here.
import '../game/ui/ui.css'
import '../mundo/mundo.css'
import {icone} from '../game/ui/icones.js'
const limpo=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const ABAS=[['heroi','amigo','Herói'],['jogar','mapa','Jogar'],['ajustes','ajustes','Ajustes']]

// `itens()`: {heroi,jogar,ajustes}, each a list of {texto,icone,vai,ligado,novo,apagado,fica}.
// `ficha()`: who plays, {nome,foto,nick,codigo,carteira,cla,dono,tudo,versao}, or nothing.
export function folhaDaPausa({tocar=()=>{},ficha=()=>null}={}){
  const el=document.createElement('dialog');el.className='folha do-espaco';el.setAttribute('aria-label','Menu');document.body.append(el)
  let aba='heroi',pega=null,fechou=null,lista={}
  function pinta(){
    const f=ficha(),p=pega(),y=el.scrollTop;lista=p
    const grade=l=>`<div class="grade tres-col">${l.map((o,i)=>`<button type="button" data-i="${i}" ${o.novo?'class="tem"':''} ${o.apagado?'disabled':''} ${o.ligado==null?'':`aria-pressed="${!!o.ligado}"`}>${icone(o.icone)}<span>${limpo(o.texto)}</span></button>`).join('')}</div>`
    const quem=f?`<div class="ficha"><div class="retrato"><img src="${f.foto??''}" alt="" width="104" height="104"></div><div class="dados"><b>${limpo(f.nome)}</b>${f.nick?`<p>${icone('lapis')}<span>${limpo(f.nick)}</span></p>`:''}${f.codigo?`<p>${icone('conta')}<span>${limpo(f.codigo)}</span></p>`:''}${f.cla?`<p>${icone('cla')}<span>${limpo(f.cla)}</span></p>`:''}${f.dono?`<p>${icone('chefe')}<span>Dono do jogo</span></p>`:f.tudo?`<p>${icone('chefe')}<span>Tudo liberado</span></p>`:''}</div></div>${f.carteira?`<div class="bolso">${f.carteira}</div>`:''}`:''
    el.innerHTML=`<div class="corpo"><header><div class="abas" role="tablist" aria-label="Menu">${ABAS.map(([id,ic,n])=>`<button type="button" role="tab" id="esp-${id}" data-aba="${id}" aria-selected="${id===aba}" aria-controls="esp-p-${id}" tabindex="${id===aba?0:-1}">${icone(ic)}<span>${n}</span></button>`).join('')}</div><button type="button" class="x" data-x aria-label="Fechar">${icone('fechar')}</button></header>
      ${ABAS.map(([id])=>`<section role="tabpanel" id="esp-p-${id}" aria-labelledby="esp-${id}" ${id===aba?'':'hidden'}>${id==='heroi'?quem:''}${grade(p[id]??[])}${id==='ajustes'&&f?.versao?`<p class="versao">Versão ${limpo(f.versao)}</p>`:''}</section>`).join('')}</div>`
    el.scrollTop=y
  }
  const vai=id=>{aba=id;pinta();el.scrollTop=0;el.querySelector(`[data-aba="${id}"]`)?.focus({preventScroll:true})}
  const acabou=()=>{const f=fechou;fechou=null;f?.()},fecha=()=>{if(el.open)el.close();acabou()}
  el.addEventListener('close',()=>{if(!el.open)acabou()})
  el.addEventListener('click',e=>{
    if(e.target===el)return fecha();const b=e.target.closest('button');if(!b)return;e.stopPropagation();tocar('toque')
    if(b.dataset.aba)return vai(b.dataset.aba);if('x' in b.dataset)return fecha()
    const o=lista[aba]?.[+b.dataset.i];if(!o)return;if(o.fica){o.vai?.();setTimeout(pinta,30);return}fecha();o.vai?.()
  })
  el.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();const de=e.target.closest?.('[data-aba]');if(!de||!['ArrowLeft','ArrowRight'].includes(e.key))return;const i=ABAS.findIndex(a=>a[0]===de.dataset.aba);e.preventDefault();vai(ABAS[(i+(e.key==='ArrowRight'?1:2))%3][0])})
  for(const k of ['pointerdown','pointerup','touchstart','mousedown','keyup'])el.addEventListener(k,e=>e.stopPropagation(),{passive:true})
  return {abre(itens,aoFechar){pega=itens;aba='heroi';pinta();fechou=aoFechar;el.showModal();el.scrollTop=0;el.querySelector('.x').focus({preventScroll:true})},fecha,get aberta(){return el.open},fora(){el.remove()}}
}
