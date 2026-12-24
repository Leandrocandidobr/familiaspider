// The opening: the family's picture with the loading under it, then a press
// to begin, once everything is in place. The picture travels encrypted, for
// the page and its source are public: the door's word opens it (senha.js). A
// copy on the family's own machine may keep it plain, by its songs.
import {chave} from './senha.js'

const params=new URLSearchParams(location.search)
let skip=typeof __CAPTURE__!=='undefined'&&__CAPTURE__||params.has('debug')&&!params.has('abertura')
// Through a portal the game goes straight on.
try{if(sessionStorage.getItem('abertura')==='pula'){sessionStorage.removeItem('abertura');skip=true}}catch{/* Shown. */}

async function plain(){
  let at=new URL('assets/',document.baseURI).href
  try{const own=new URL(params.get('songs'));if(own.protocol==='https:'&&own.hostname.endsWith('.local'))at=own.href}catch{/* The page's own. */}
  const r=await fetch(at+'familia.webp')
  if(!r.ok||/html/.test(r.headers.get('content-type')??''))throw Error('none')
  return r.blob()
}
async function opened(hex){
  const data=await(await fetch(new URL('../art/abertura.bin',import.meta.url))).arrayBuffer()
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt'])
  return new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))],{type:'image/webp'})
}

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
@keyframes chega{from{opacity:0;transform:scale(1.03)}}
@keyframes pulsa{50%{opacity:.55}}
@media(prefers-reduced-motion:reduce){#abertura img,#abertura.pronta .pe p{animation:none}}`
  page.append(style);document.body.append(page)
  bar=page.querySelector('.barra');number=page.querySelector('b');line=page.querySelector('.pe p')
  const word=chave()
  ;(word?opened(word).catch(plain):plain()).then(async blob=>{
    const img=page?.querySelector('img');if(!img)return
    img.src=URL.createObjectURL(blob);await img.decode();img.hidden=false
  }).catch(()=>{/* The sunset alone. */})
}
export function carregando(v){
  if(!page)return
  bar.firstChild.style.transform=`scaleX(${Math.max(.01,v/100)})`
  bar.setAttribute('aria-valuenow',v);number.textContent=v+'%'
}
export function fechar(){
  if(!page)return
  const old=page,img=old.querySelector('img');page=null
  old.classList.add('indo');setTimeout(()=>{old.remove();if(img?.src)URL.revokeObjectURL(img.src)},500)
}
// Everything is loaded: waits for a tap, a key or a pad's button. False when
// there was no opening to wait on.
export function pronto(){
  if(!page)return Promise.resolve(false)
  page.classList.add('pronta');line.textContent='Aperte pra começar'
  return new Promise(go=>{
    let frame=0,held=true
    const end=e=>{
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
