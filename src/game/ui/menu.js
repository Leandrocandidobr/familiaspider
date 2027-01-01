// The three dots: who plays and what is theirs, where to go, and how the game
// is set, in three tabs and all in pictures, so the play screen keeps only
// what the thumbs need. The game holds still while it is open.
//
// It is one and the same everywhere: in the cities, in the ship, in space and on
// the other worlds. Whoever opens it from out there (`open(la)`) gives
// {faz:{button:what it does there}, nao:[buttons of no use there], aqui:[what there is besides]}.
// Only what is theirs is in it; what is not is in the shops (mundo/lojas.js).
import './ui.css'
import {icone,poderes} from './icones.js'

const peca=(id,icon,label,more='')=>`<button type="button" data-ui="${id}" ${more}>${icone(icon)}<span>${label}</span></button>`
const ABAS=[['heroi','amigo','Herói'],['jogar','mapa','Jogar'],['ajustes','ajustes','Ajustes']]
export function quickMenu({heroes,suits,state,act,hold,guide,botao=true}){
  const dots=document.createElement('button');dots.type='button';dots.className='tres';dots.innerHTML=icone('pontos')
  dots.setAttribute('aria-label','Menu');dots.setAttribute('aria-haspopup','dialog');dots.setAttribute('aria-expanded','false');dots.tabIndex=-1
  const sheet=document.createElement('dialog');sheet.className='folha';sheet.setAttribute('aria-label','Menu')
  if(botao)document.body.append(dots);document.body.append(sheet)
  let aba='heroi',la=null,fim=null
  const limpo=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
  function paint(){
    const s=state(),tile=(id,ic,nome,mais='')=>peca(id,ic,nome,la?.nao?.includes(id)&&!mais.includes('disabled')?mais+' disabled':mais),now=heroes.find(h=>h.id===s.hero),c=s.conta,novo=!!s.app?.vivo
    // Whatever had the focus has it again, on the page made anew.
    const f=sheet.contains(document.activeElement)?document.activeElement.dataset:null,y=sheet.scrollTop
    // Who plays, and what is theirs: the name, the nick, the code of the account (always in sight,
    // so nobody loses it), the power and its level, the clan, the pocket.
    const heroi=`<div class="ficha"><button type="button" data-ui="elenco" class="retrato" aria-label="Trocar personagem"><img src="${now?.picture??''}" alt="" width="104" height="104"><i>${icone('gente')}</i></button>
        <div class="dados"><b>${now?.name??''}</b>
          <button type="button" data-ui="nick" class="meu-nick">${icone('lapis')}<span>${s.nick||'Escolher seu nick'}</span></button>
          ${c?.codigo?`<button type="button" data-ui="conta" class="meu-codigo" aria-label="${c.codigoVelho?'Seu código foi trocado':'Meu código: '+c.codigo}. Abrir Minha conta">${icone('conta')}<span>${c.codigoVelho?'Código trocado: peça o novo':c.codigo}</span></button>`:''}
          <p>${icone(poderes[s.suit]?.[0]??'teia')}<span>${s.poder??''}${c?' · nível '+c.nivel:''}</span></p>
          ${c?.cla?`<p>${icone('cla')}<span>${c.cla}</span></p>`:''}${c?.dono?`<p>${icone('chefe')}<span>Dono do jogo</span></p>`:c?.tudo?`<p>${icone('chefe')}<span>Tudo liberado</span></p>`:''}</div></div>
      ${c?`<div class="bolso">${c.carteira}</div>`:''}
      ${novo?`<div class="grade">${tile('atualizar','baixar',s.app.texto,'class="tem"')}</div>`:''}
      <h2>Poder</h2>
      <div class="grade quatro" role="group" aria-label="Poder">${suits.filter(p=>!s.meu||s.meu(p.id)).map(p=>`<button type="button" data-suit="${p.id}" aria-pressed="${p.id===s.suit}">${icone(poderes[p.id][0])}<span>${p.name}</span></button>`).join('')}</div>
      <div class="grade tres-col">
        ${tile('elenco','gente','Personagens')}
        ${tile('roupa','roupa','Roupas')}
        ${tile('extra','chapeu','Acessórios')}
        ${tile('mascote','pata','Bichinhos')}
        ${tile('naves','nave','Minhas naves')}
        ${tile('carros','carro','Meus carros')}
        ${tile('mascara','mascara',s.mascara?'Tirar máscara':'Pôr máscara',`aria-pressed="${s.mascara}" ${s.podeMascara?'':'disabled'}`)}
      </div>`
    // Who with, and where to.
    const jogar=`<div class="grade tres-col">
        ${tile('online','online',s.online?'Online: '+s.online:'Online',s.online?'class="tem"':'')}
        ${tile('dois','dois',s.duo?'Só 1 jogador':'2 jogadores',`aria-pressed="${s.duo}"`)}
        ${c?tile('cla','cla',c.cla?'Meu clã':'Clã'):''}
        ${tile('mapa','mapa','Mapas')}
        ${tile('missoes','missao','Missões')}
        ${tile('guia','ajuda','O que é?')}
      </div>
      <h2>Pra onde?</h2>
      <div class="grade tres-col">
        ${s.nave?tile('nave','nave',s.nave):''}
        ${s.capivara?tile('capivara','gente',s.capivara):''}
        ${s.lojas?tile('lojas','loja',s.lojas):''}
        ${s.mar?tile('mar','mergulho',s.mar):''}
        ${s.ninho?tile('ninho','voar',s.ninho):''}
        ${s.deserto?tile('deserto','cacto',s.deserto):''}
      </div>
      ${la?.aqui?.length?`<h2>Aqui</h2><div class="grade tres-col">${la.aqui.map((o,i)=>`<button type="button" data-aqui="${i}" ${o.novo?'class="tem"':''}>${icone(o.icone)}<span>${limpo(o.texto)}</span></button>`).join('')}</div>`:''}`
    // How it sounds and how it is drawn, and below it all which version this is.
    const ajustes=`<div class="grade tres-col">
        ${tile('tocar','musica',s.music?'Música ligada':'Música desligada',`aria-pressed="${s.music}"`)}
        ${s.trazidas?'':tile('musicas','nota','Escolher músicas')}
        ${tile('som',s.sound?'som':'mudo',s.sound?'Som ligado':'Som desligado',`aria-pressed="${s.sound}"`)}
        ${tile('ceu',s.sky==='noite'?'lua':'sol','Dia e noite')}
        ${tile('chuva','chuva','Chuva')}
        ${tile('imagem','imagem','Imagem: '+s.imagem)}
        ${tile('robos','robo',s.robots?'Robôs ligados':'Robôs desligados',`aria-pressed="${s.robots}"`)}
        ${tile('ajustes','ajustes','Mais ajustes')}
        ${c?tile('conta','conta','Minha conta'):''}
        ${s.app&&!novo?tile('atualizar','baixar',s.app.texto):''}
      </div>${s.versao?`<p class="versao">Versão ${s.versao}</p>`:''}`
    const paginas={heroi,jogar,ajustes}
    sheet.innerHTML=`<div class="corpo"><header><div class="abas" role="tablist" aria-label="Menu">${ABAS.map(([id,ic,nome])=>`<button type="button" role="tab" id="aba-${id}" data-aba="${id}" aria-selected="${id===aba}" aria-controls="pagina-${id}" tabindex="${id===aba?0:-1}">${icone(ic)}<span>${nome}</span></button>`).join('')}</div>
      <button type="button" data-ui="fechar" class="x" aria-label="Fechar">${icone('fechar')}</button></header>
      ${ABAS.map(([id])=>`<section role="tabpanel" id="pagina-${id}" aria-labelledby="aba-${id}" ${id===aba?'':'hidden'}>${paginas[id]}</section>`).join('')}</div>`
    sheet.scrollTop=y
    if(f)(f.aba?sheet.querySelector(`[data-aba="${aba}"]`):f.suit?sheet.querySelector(`[data-suit="${f.suit}"]`):f.ui?sheet.querySelector(`section:not([hidden]) [data-ui="${f.ui}"]`):null)?.focus({preventScroll:true})
  }
  function vai(id){aba=id;paint();sheet.scrollTop=0;sheet.querySelector(`[data-aba="${id}"]`)?.focus({preventScroll:true})}
  // Always on who plays: the same first page every time.
  function open(la_=null,fim_=null){if(sheet.open)return;la=la_?.nao||la_?.aqui||la_?.faz?la_:null;fim=fim_;aba='heroi';paint();if(!la)hold(true);sheet.showModal();sheet.scrollTop=0;dots.setAttribute('aria-expanded','true');sheet.querySelector('.x').focus({preventScroll:true})}
  // (Whoever opened it is told at once, before anything else is opened from it.)
  const acabou=()=>{const f=fim;fim=null;f?.()}
  function close(){if(sheet.open)sheet.close();acabou()}
  sheet.addEventListener('close',()=>{if(sheet.open)return;if(!la)hold(false);acabou();dots.setAttribute('aria-expanded','false')})
  sheet.addEventListener('click',e=>{
    if(e.target===sheet)return close()
    const b=e.target.closest('button');if(!b)return
    const {suit,ui}=b.dataset
    if(b.dataset.aba)return vai(b.dataset.aba)
    if(b.dataset.aqui){const o=la.aqui[+b.dataset.aqui];close();return o.vai()}
    if(suit){act.suit(suit);return paint()}
    if(ui==='fechar')return close()
    if(la?.faz?.[ui]){const f=la.faz[ui];close();return f()}
    if(['guia','mapa','missoes'].includes(ui)){close();return guide(ui==='guia'?'icones':ui==='mapa'?'mapas':'missoes')}
    if(['musicas','ajustes'].includes(ui)){close();return act[ui]()}
    if(['elenco','extra','mascote','naves','carros','lojas','conta','cla','mascara','roupa','online','nick','imagem','nave','capivara','mar','deserto','ninho'].includes(ui)){close();return act[ui]()}
    if(ui==='dois'){close();return act.dois()}
    act[ui]();setTimeout(paint,30)
  })
  // Its keys are its own: none reaches the game behind. Left and right go from tab to tab.
  sheet.addEventListener('keydown',e=>{
    const de=e.target.closest?.('[data-aba]');if(!de||!['ArrowLeft','ArrowRight'].includes(e.key))return
    const i=ABAS.findIndex(a=>a[0]===de.dataset.aba);e.preventDefault();vai(ABAS[(i+(e.key==='ArrowRight'?1:ABAS.length-1))%ABAS.length][0])
  })
  for(const type of ['keydown','keyup'])sheet.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  for(const type of ['pointerdown','pointerup','touchstart'])dots.addEventListener(type,e=>e.stopPropagation())
  dots.addEventListener('click',()=>open())
  return {open,close,dots,refaz(){if(sheet.open)paint()},get isOpen(){return sheet.open}}
}
