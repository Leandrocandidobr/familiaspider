// The three dots: who plays, their power and their clothes, and the way to
// everything else, all in pictures, so the play screen keeps only what the
// thumbs need. The game holds still while it is open.
import './ui.css'
import {icone,poderes} from './icones.js'

const tile=(id,icon,label,more='')=>`<button type="button" data-ui="${id}" ${more}>${icone(icon)}<span>${label}</span></button>`
export function quickMenu({heroes,suits,state,act,hold,guide}){
  const dots=document.createElement('button');dots.type='button';dots.className='tres';dots.innerHTML=icone('pontos')
  dots.setAttribute('aria-label','Menu');dots.setAttribute('aria-haspopup','dialog');dots.setAttribute('aria-expanded','false');dots.tabIndex=-1
  const sheet=document.createElement('dialog');sheet.className='folha';sheet.setAttribute('aria-label','Menu')
  document.body.append(dots,sheet)
  function paint(){
    const s=state(),now=heroes.find(h=>h.id===s.hero)
    sheet.innerHTML=`<div class="corpo"><header><h2>Quem joga</h2><button type="button" data-ui="fechar" class="x" aria-label="Fechar">${icone('fechar')}</button></header>
      <div class="quem"><button type="button" data-ui="elenco"><img src="${now?.picture??''}" alt="" width="64" height="64"><span><b>${now?.name??''}</b>Trocar personagem</span>${icone('gente')}</button>
        <button type="button" data-ui="mascara" aria-pressed="${s.mascara}" ${s.podeMascara?'':'disabled'}>${icone('mascara')}<span>${s.mascara?'Tirar máscara':'Pôr máscara'}</span></button>
        <button type="button" data-ui="nick" class="meu-nick">${icone('lapis')}<span>${s.nick?`Seu nick: <b>${s.nick}</b>`:'Escolher seu nick'}</span></button></div>
      <h2>Poder</h2>
      <div class="grade quatro" role="group" aria-label="Poder">${suits.map(p=>`<button type="button" data-suit="${p.id}" aria-pressed="${p.id===s.suit}">${icone(poderes[p.id][0])}<span>${p.name}</span></button>`).join('')}</div>
      <div class="grade tres-col">
        ${tile('roupa','roupa','Roupas')}
        ${tile('online','online',s.online?'Online: '+s.online:'Online',s.online?'class="tem"':'')}
        ${tile('dois','dois',s.duo?'Só 1 jogador':'2 jogadores',`aria-pressed="${s.duo}"`)}
        ${tile('guia','ajuda','O que é?')}
        ${s.nave?tile('nave','nave',s.nave,'class="tem"'):''}
        ${s.capivara?tile('capivara','gente',s.capivara,'class="tem"'):''}
        ${s.mar?tile('mar','mergulho',s.mar,'class="tem"'):''}
        ${s.deserto?tile('deserto','cacto',s.deserto,'class="tem"'):''}
        ${tile('mapa','mapa','Mapas')}
        ${tile('missoes','missao','Missões')}
        ${tile('tocar','musica',s.music?'Música ligada':'Música desligada',`aria-pressed="${s.music}"`)}
        ${s.trazidas?'':tile('musicas','nota','Escolher músicas')}
        ${tile('som',s.sound?'som':'mudo',s.sound?'Som ligado':'Som desligado',`aria-pressed="${s.sound}"`)}
        ${tile('ceu',s.sky==='noite'?'lua':'sol','Dia e noite')}
        ${tile('chuva','chuva','Chuva')}
        ${tile('imagem','imagem','Imagem: '+s.imagem)}
        ${tile('robos','robo',s.robots?'Robôs ligados':'Robôs desligados',`aria-pressed="${s.robots}"`)}
        ${tile('ajustes','ajustes','Ajustes')}
        ${s.app?tile('atualizar','baixar',s.app.texto,s.app.vivo?'class="tem"':''):''}
      </div></div>`
  }
  function open(){if(sheet.open)return;paint();hold(true);sheet.showModal();dots.setAttribute('aria-expanded','true');sheet.querySelector('.x').focus({preventScroll:true})}
  function close(){if(sheet.open)sheet.close()}
  sheet.addEventListener('close',()=>{hold(false);dots.setAttribute('aria-expanded','false')})
  sheet.addEventListener('click',e=>{
    if(e.target===sheet)return close()
    const b=e.target.closest('button');if(!b)return
    const {suit,ui}=b.dataset
    if(suit){act.suit(suit);return paint()}
    if(ui==='fechar')return close()
    if(['guia','mapa','missoes'].includes(ui)){close();return guide(ui==='guia'?'icones':ui==='mapa'?'mapas':'missoes')}
    if(['musicas','ajustes'].includes(ui)){close();return act[ui]()}
    if(['elenco','mascara','roupa','online','nick','imagem','nave','capivara','mar','deserto'].includes(ui)){close();return act[ui]()}
    if(ui==='dois'){close();return act.dois()}
    act[ui]();setTimeout(paint,30)
  })
  // Its keys are its own: none reaches the game behind.
  for(const type of ['keydown','keyup'])sheet.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  for(const type of ['pointerdown','pointerup','touchstart'])dots.addEventListener(type,e=>e.stopPropagation())
  dots.addEventListener('click',open)
  return {open,close,dots,refaz(){if(sheet.open)paint()},get isOpen(){return sheet.open}}
}
