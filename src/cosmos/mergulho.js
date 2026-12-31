// The way down into the sea, as it is met in the city: while somebody swims
// there is a button to go under, and holding the one that dives does the
// same. All that is under there comes afterwards (cidade.js, mergulha); this
// is only the door, and the water that goes over the picture meanwhile; or
// the sand, on the way to the desert, that is gone to from the menu.
import './mergulho.css'
import '../game/casa/casa.css'
import {icone} from '../game/ui/icones.js'

const {random}=Math
// What goes over the picture on the way to each.
export const VEU={deserto:'areia',ninho:'ceu'}
export function aguas(){
  const v=document.createElement('div');v.className='mar-veu';v.setAttribute('role','status')
  for(let i=0;i<26;i++){const b=document.createElement('i'),k=10+random()**2*74;b.style.cssText=`--y:${random()*100}vh;left:${random()*100}%;width:${k}px;height:${k}px;--x:${(random()-.5)*90}px;animation-duration:${1.5+random()*2.2}s;animation-delay:${-random()*3}s`;v.append(b)}
  const t=document.createElement('b');v.append(t);document.body.append(v)
  const de_=de=>{for(const k of ['areia','ceu'])v.classList.toggle(k,de===k)}
  return {
    // Over all of it: told when nothing else is to be seen.
    sobe(texto='',de=''){t.textContent=texto;v.classList.remove('ja');de_(de);v.classList.add('on');return new Promise(r=>setTimeout(r,420))},
    ja(texto='',de=''){t.textContent=texto;de_(de);v.classList.add('ja','on');void v.offsetWidth},
    desce(){v.classList.remove('ja');requestAnimationFrame(()=>requestAnimationFrame(()=>v.classList.remove('on')))},
    get on(){return v.classList.contains('on')}}
}

// `vai()` takes them down, or `vai('deserto')` off to the sand, and is done when they are there.
export function mergulho({ctx,game,vai}){
  const veu=ctx.aguas=aguas(),botao=document.createElement('button');botao.type='button';botao.className='casa-botao mar-botao';botao.hidden=true;botao.innerHTML=icone('mergulho')+'<span>Mergulhar</span>';document.body.append(botao)
  let quer=false,indo=false,segura=0,seco=0
  for(const k of ['pointerdown','touchstart','mousedown'])botao.addEventListener(k,e=>{e.stopPropagation();if(k==='pointerdown'){e.preventDefault();quer=true}},{passive:false})
  botao.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)quer=true})
  addEventListener('keydown',e=>{if((e.code==='Enter'||e.code==='KeyF')&&!botao.hidden&&!e.repeat&&!e.target.matches?.('input,textarea')&&!document.querySelector('[aria-modal="true"],dialog[open]')){quer=true;e.preventDefault();e.stopPropagation()}},{capture:true})
  // In the river, or out at sea; and on the lakes of Goiânia, which are deeper than they look.
  const noMar=()=>{const m=game.motor,p=m.position;return m.action.mode==='swim'&&!!ctx.waterAt?.(p.x,p.z)||m.action.mode==='ground'&&!!ctx.lagoEm?.(p.x,p.y,p.z)}
  async function parte(ir,texto,nao,ruim){
    if(indo)return;indo=true;botao.hidden=true
    if(game.second){game.fight.tell(nao,2.6);indo=false;return}
    await veu.sobe(texto,VEU[ir]??'');try{await vai(ir)}catch(e){console.warn(ir||'mar',e);game.fight.tell(ruim,2.8)}veu.desce();indo=false
  }
  const desce=()=>parte('','Mergulhando...','Com 2 jogadores na tela não dá pra mergulhar!','Não deu pra mergulhar agora. Tenta de novo!')
  function deserto(){
    if(ctx.nave?.dentro||ctx.nave?.la||ctx.casa?.dentro||ctx.evento?.on||game.motor.trilho)return game.fight.tell('Agora não dá! Vai pra rua e tenta de novo.',2.6)
    return parte('deserto','Indo pro deserto...','Com 2 jogadores na tela não dá pra ir pro deserto!','Não deu pra ir agora. Tenta de novo!')
  }
  function ninho(){
    if(ctx.nave?.dentro||ctx.nave?.la||ctx.casa?.dentro||ctx.evento?.on||game.motor.trilho)return game.fight.tell('Agora não dá! Vai pra rua e tenta de novo.',2.6)
    return parte('ninho','Subindo pro Ninho...','Com 2 jogadores na tela não dá pra subir!','Não deu pra subir agora. Tenta de novo!')
  }
  ctx.tick((t,dt)=>{
    const livre=!indo&&!ctx.nave?.dentro&&!ctx.nave?.la&&!ctx.casa?.dentro&&!ctx.evento?.on&&!game.motor.trilho,la=livre&&noMar();seco=la?0:seco+(dt??0)
    const mostra=la||livre&&!botao.hidden&&seco<.35;if(botao.hidden===mostra)botao.hidden=!mostra
    segura=la&&ctx.entrada?.dive?segura+(dt??0):0;if(quer||segura>.55){quer=false;segura=0;if(la)desce()}
  })
  return {desce,deserto,ninho}
}
