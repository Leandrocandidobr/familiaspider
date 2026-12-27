// The opening: the family's picture with the loading under it, then a press
// to begin, once everything is in place. The picture travels encrypted, for
// the page and its source are public: the door's word opens it (senha.js). A
// copy on the family's own machine may keep it plain, by its songs.
import {chave,aberto} from './senha.js'
import {own,guardar} from './game/musicas.js'
import {trazidas,tocavel} from './game/tema.js'
import {icone} from './game/ui/icones.js'

const params=new URLSearchParams(location.search)
let skip=typeof __CAPTURE__!=='undefined'&&__CAPTURE__||params.has('debug')&&!params.has('abertura')
// Through a portal the game goes straight on.
try{if(sessionStorage.getItem('abertura')==='pula'){sessionStorage.removeItem('abertura');skip=true}}catch{/* Shown. */}
// Down out of space (game/espaco): the clouds stay until the city is there.
let ceu=null
try{ceu=sessionStorage.getItem('familia-ceu')}catch{/* None. */}

async function plain(){
  let at=new URL('assets/',document.baseURI).href
  try{const own=new URL(params.get('songs'));if(own.protocol==='https:'&&own.hostname.endsWith('.local'))at=own.href}catch{/* The page's own. */}
  const r=await fetch(at+'familia.webp')
  if(!r.ok||/html/.test(r.headers.get('content-type')??''))throw Error('none')
  return r.blob()
}
const opened=()=>aberto(new URL('../art/abertura.bin',import.meta.url),'image/webp')
// The picture itself, for the frame on their wall (game/casa).
export const foto=()=>chave()?opened().catch(plain):plain()

let page=null,bar,number,line
if(!skip){
  page=document.createElement('div');page.id='abertura'
  page.innerHTML='<img alt="" hidden><div class="topo"><h1>Família Spider</h1><p>by Big José Studio</p></div>'+
    '<div class="pe"><div class="barra" role="progressbar" aria-label="Carregando" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p role="status"><span>Carregando</span> <b>0%</b></p></div>'
  const style=document.createElement('style')
  style.textContent=`#abertura{position:fixed;inset:0;z-index:98;overflow:hidden;background:linear-gradient(#2a1a4a,#b2433f 58%,#f08a35 74%,#18152f 76%);color:#fff3dc;font-family:'Barlow Condensed',system-ui,sans-serif;text-align:center;user-select:none;-webkit-user-select:none;transition:opacity .45s;touch-action:manipulation}
#abertura.indo{opacity:0;pointer-events:none}
#abertura img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:49% 72%;animation:chega .7s ease-out}
#abertura img[hidden]{display:none}
#abertura::after{content:'';position:absolute;inset:0;background:linear-gradient(#120c26cc,#120c2600 34%,#120c2600 62%,#120c26ee 96%)}
#abertura .topo,#abertura .pe{position:absolute;left:0;right:0;z-index:1;padding:0 24px}
#abertura .topo{top:calc(5vh + env(safe-area-inset-top))}
#abertura h1{margin:0;font-size:clamp(46px,11vmin,112px);line-height:.92;font-weight:800;font-style:italic;color:#ffcc8d;text-shadow:4px 4px 0 #18152f}
#abertura .topo p{margin:.35em 0 0;font-size:clamp(18px,3.4vmin,32px);font-weight:700;letter-spacing:.02em;text-shadow:2px 2px 0 #18152f}
#abertura .pe{bottom:calc(5vh + env(safe-area-inset-bottom))}
#abertura .barra{height:12px;max-width:520px;margin:0 auto;border-radius:6px;background:#18152fcc;border:2px solid #fff3dc;overflow:hidden}
#abertura .barra i{display:block;height:100%;background:#ff5367;transform-origin:0 50%;transform:scaleX(.01);transition:transform .3s ease-out}
#abertura .pe p{margin:.5em 0 0;font-size:clamp(18px,3.2vmin,28px);font-weight:700;font-variant-numeric:tabular-nums}
#abertura.pronta{cursor:pointer}
#abertura.pronta .barra{display:none}
#abertura.pronta .pe p{font-size:clamp(28px,6.4vmin,60px);font-weight:800;font-style:italic;color:#ffcc8d;text-shadow:3px 3px 0 #18152f;animation:pulsa 1.5s ease-in-out infinite}
#abertura .canto{position:absolute;z-index:2;top:calc(14px + env(safe-area-inset-top));right:calc(14px + env(safe-area-inset-right))}
#abertura .canto button{display:flex;align-items:center;gap:10px;height:52px;padding:0 20px 0 14px;border:3px solid #18152f;border-radius:26px;background:#fff3dc;color:#18152f;font:800 18px/1 'Barlow Condensed',system-ui,sans-serif;cursor:pointer}
#abertura .canto .ic{width:26px;height:26px}
#abertura .canto button:disabled{background:#7fe08a}
@media (max-width:640px){#abertura .canto{top:auto;right:0;left:0;bottom:calc(17vh + env(safe-area-inset-bottom));display:flex;justify-content:center}}
#abertura .empe{position:absolute;z-index:2;left:calc(16px + env(safe-area-inset-left));bottom:calc(18px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;height:64px;padding:0 20px 0 8px;border-radius:32px;background:#18152fe0;font-size:19px;font-weight:800}
#abertura .empe i{width:28px;height:48px;margin:0 12px;box-sizing:border-box;border:3px solid #ffcc8d;border-radius:7px;background:radial-gradient(circle at 50% 88%,#ffcc8d 2.5px,#0000 3px);animation:empe 2.6s ease-in-out infinite}
@keyframes empe{0%,18%{transform:rotate(-90deg)}48%,88%{transform:none}100%{transform:rotate(-90deg)}}
@media (orientation:portrait){#abertura .empe{display:none}}
@keyframes chega{from{opacity:0;transform:scale(1.03)}}
@keyframes pulsa{50%{opacity:.55}}
@media(prefers-reduced-motion:reduce){#abertura img,#abertura.pronta .pe p,#abertura .empe i{animation:none}}`
  page.append(style);document.body.append(page)
  bar=page.querySelector('.barra');number=page.querySelector('b');line=page.querySelector('.pe p')
  const word=chave()
  ;(word?opened().catch(plain):plain()).then(async blob=>{
    const img=page?.querySelector('img');if(!img)return
    img.src=URL.createObjectURL(blob);await img.decode();img.hidden=false
  }).catch(()=>{/* The sunset alone. */})
}
if(skip&&ceu){
  page=document.createElement('div');page.id='nuvens'
  page.innerHTML='<i></i><i></i><i></i><p role="status">Descendo em <strong></strong></p><div class="barra" role="progressbar" aria-label="Carregando" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><b hidden></b>'
  page.querySelector('strong').textContent={goiania:'Goiânia',manhattan:'Nova York',bistro:'Arena',shibuya:'Shibuya'}[ceu]??''
  const style=document.createElement('style')
  style.textContent=`#nuvens{position:fixed;inset:0;z-index:98;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:linear-gradient(#8fc4f2,#dcedfb 55%,#f4f9ff);color:#1d1730;font-family:'Barlow Condensed',system-ui,sans-serif;text-align:center;transition:opacity .7s}
#nuvens.indo{opacity:0;pointer-events:none}
#nuvens>i{position:absolute;left:-30%;right:-30%;height:46%;background:radial-gradient(closest-side,#fff,#fff0) 8% 70%/44% 62% no-repeat,radial-gradient(closest-side,#fff,#fff0) 50% 30%/52% 80% no-repeat,radial-gradient(closest-side,#fff,#fff0) 92% 76%/42% 60% no-repeat;animation:nuvem-sobe 2.6s linear infinite}
#nuvens>i:nth-child(2){animation-delay:-.9s;transform:scaleX(-1)}#nuvens>i:nth-child(3){animation-delay:-1.8s}
#nuvens p{position:relative;margin:0;font-size:clamp(26px,6vmin,46px);font-weight:700}
#nuvens strong{display:block;font-size:1.9em;font-weight:900;font-style:italic;line-height:1}
#nuvens .barra{position:relative;width:min(62vw,340px);height:12px;border-radius:7px;background:#1d173033;overflow:hidden}
#nuvens .barra i{display:block;height:100%;background:#ff5367;transform-origin:0 50%;transform:scaleX(.01);transition:transform .3s ease-out}
@keyframes nuvem-sobe{from{top:104%;opacity:0}20%{opacity:1}80%{opacity:1}to{top:-52%;opacity:0}}
@media(prefers-reduced-motion:reduce){#nuvens>i{animation:none;top:20%}}`
  page.append(style);document.body.append(page);bar=page.querySelector('.barra');number=page.querySelector('b')
}
export function carregando(v){
  if(!page)return
  bar.firstChild.style.transform=`scaleX(${Math.max(.01,v/100)})`
  bar.setAttribute('aria-valuenow',v);number.textContent=v+'%'
}
export function fechar(){
  if(!page)return
  const old=page,img=old.querySelector('img');page=null
  old.classList.add('indo');setTimeout(()=>{old.remove();if(img?.src)URL.revokeObjectURL(img.src)},old.id==='nuvens'?800:500)
}
// The family's songs, picked here the first time (game/musicas.js).
async function songs(){
  const has=!!(await own().catch(()=>({}))).cidade
  if(has||await trazidas().catch(()=>false)||!page)return
  const box=document.createElement('div'),file=document.createElement('input'),b=document.createElement('button')
  box.className='canto';file.type='file';file.accept='audio/*,.mp3,.m4a,.ogg,.wav';file.multiple=true;file.hidden=true
  b.type='button';b.innerHTML=icone('musica')+'<span>Pôr minhas músicas</span>'
  b.addEventListener('click',()=>file.click())
  file.addEventListener('change',async()=>{
    if(!file.files.length)return
    const say=b.querySelector('span');say.textContent='Guardando…'
    try{await guardar(file.files);say.textContent=file.files.length>1?file.files.length+' músicas prontas':'Música pronta';b.disabled=true}catch{say.textContent='Não deu. Tente de novo'}
  })
  box.append(b,file);page.append(box)
}
// On a phone held on its side: better upright. It goes as the phone turns.
function upright(){
  const tip=document.createElement('div');tip.className='empe'
  tip.innerHTML='<i></i><span>Vire o celular em pé</span>'
  page.append(tip)
}
// Everything is loaded: waits for a tap, a key or a pad's button. False when
// there was no opening to wait on.
export async function pronto(){
  if(!page)return false
  if(page.id==='nuvens'){setTimeout(fechar,350);return false}
  // The game opens with the family's song: a moment more for it, if need be.
  line.textContent='Preparando a música'
  await Promise.race([tocavel(),new Promise(r=>setTimeout(r,20000))])
  await new Promise(r=>setTimeout(r,60))
  if(!page)return false
  page.classList.add('pronta');line.textContent='Aperte pra começar'
  if(matchMedia('(pointer:coarse)').matches)upright()
  songs()
  return new Promise(go=>{
    let frame=0,held=true
    const end=e=>{
      if(e?.target?.closest?.('.canto'))return
      if(e?.type==='keydown'&&(e.metaKey||e.altKey||e.ctrlKey||/^(F\d+|Tab)$/.test(e.key)))return
      e?.preventDefault?.();e?.stopPropagation?.()
      cancelAnimationFrame(frame)
      removeEventListener('keydown',end,true);removeEventListener('pointerup',end,true)
      fechar();go(true)
    }
    addEventListener('keydown',end,true);addEventListener('pointerup',end,true)
    // One already held down as it finished does not count.
    const pads=()=>{
      const on=[...navigator.getGamepads?.()??[]].some(g=>g?.buttons.some(b=>b.pressed))
      if(on&&!held)return end()
      held=on;frame=requestAnimationFrame(pads)
    }
    pads()
  })
}
