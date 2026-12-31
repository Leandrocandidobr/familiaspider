// The family's door: the published game asks for a word once in each browser,
// before anything else is fetched, and for the nick the others will see
// (nick.js). Only the word's hash is here. It keeps passers-by out, not
// someone who reads the source, which is public.
import {nick,chamaSe,campo,MAIOR,CURTO} from './nick.js'

const hash='f1268ff73f708bb8b084ec236df0fb13a30be14b67e4b3e6f3a36c9125ddd9fd'
// To have everyone asked again, give `key` a new name and add the old one to
// `antigas`: what an earlier door left behind no longer opens this one.
const key='familia-porta-2',antigas=['familia-porta'],host=location.hostname
const closed=/(^|\.)(github\.io|workers\.dev)$/.test(host)||host==='appassets.androidplatform.net'||new URLSearchParams(location.search).has('porta')
const photo='familia-chave'
// A friend called to somebody's clan has no word: the invitation opens the
// door (mundo/), and the server says where to meet the others (`sala`).
const visita='familia-visita',convite='familia-convite',quarto='familia-sala'
const known=()=>{try{return localStorage.getItem(key)===hash&&(!!localStorage.getItem(photo)||!!localStorage.getItem(visita))}catch{return false}}
if(closed&&!known())try{for(const k of [...antigas,photo])localStorage.removeItem(k)}catch{/* Nothing kept here. */}
// What opens the family's picture (abertura.js), made of the same word.
let opener=null
export const chave=()=>{try{return opener??localStorage.getItem(photo)}catch{return opener}}
// What those who play together meet under, on the public relays (game/junto):
// made of the word, and never the word's own key.
let encontro=null
export const sala=()=>encontro

// The word as typed, whatever its capitals.
async function mixed(word,salt='familia-spider'){
  const code=new TextEncoder(),from=await crypto.subtle.importKey('raw',code.encode(word.trim().toLowerCase()),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:code.encode(salt),iterations:250000},from,256)
  return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')
}

// What the word locked (the family's picture and songs), opened.
export async function aberto(url,type){
  const hex=chave();if(!hex)throw Error('locked')
  const r=await fetch(url);if(!r.ok)throw Error('missing')
  const data=await r.arrayBuffer()
  const key=await crypto.subtle.importKey('raw',Uint8Array.from(hex.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt'])
  return new Blob([await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12))],{type})
}

// What a link that calls somebody to a clan carries.
const chamado=()=>/^[a-z0-9]{6,12}$/i.exec(new URLSearchParams(location.search).get('cla')??'')?.[0].toLowerCase()??''
async function ask(){
  // Whose clan it is, if the invitation is still good.
  const pra=chamado(),cla=pra?await import('./mundo/conta.js').then(m=>m.espia(pra)).catch(()=>null):null
  return new Promise(open=>{
    const door=document.createElement('form')
    door.id='porta'
    door.noValidate=true
    door.innerHTML='<h1>Família Spider</h1><div class="campos"><div><label for="porta-nick">Seu nick</label><input id="porta-nick" name="username" type="text" autocomplete="username" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="next" aria-describedby="porta-sobre"><p id="porta-sobre">É o nome que aparece em cima de você quando a família joga junto.</p></div>'+
      '<div><label for="porta-senha">Senha da família</label><input id="porta-senha" name="password" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div></div>'+
      '<button>Entrar</button><p role="alert"></p>'
    const style=document.createElement('style')
    style.textContent='#porta{position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:24px;overflow-y:auto;background:#18152f;color:#fff3dc;font:600 17px/1.3 "Barlow Condensed",system-ui,sans-serif}#porta h1{margin:0 0 8px;font-size:44px;line-height:1;font-style:italic;font-weight:800;color:#ffcc8d}#porta .campos{display:grid;gap:14px;width:min(300px,100%)}#porta label{display:block;margin:0 0 6px}#porta input,#porta button{box-sizing:border-box;height:50px;border-radius:8px;font:inherit;font-size:18px}#porta input{width:100%}#porta button{flex:none;width:min(300px,100%)}#porta input{border:2px solid #8a536e;background:#0f0d20;color:#fff3dc;padding:0 14px}#porta button{border:0;background:#ff5367;color:#18152f;font-weight:800;cursor:pointer}#porta.visita .campos{grid-template-columns:1fr;width:min(300px,100%)}#porta .oi{max-width:340px;color:#fff3dc;font-weight:500;font-size:19px}#porta .oi strong{color:#ffcc8d;font-weight:800}#porta .quieto{height:auto;padding:8px;background:none;color:#ffcc8d;font-weight:600;text-decoration:underline}#porta :focus-visible{outline:3px solid #ffcc8d;outline-offset:2px}#porta p{margin:0;min-height:1.4em;color:#ffb3a7;text-align:center}#porta #porta-sobre{margin-top:7px;color:#d9c9c0;font-weight:500;font-size:15px;text-align:left}@media (max-height:460px){#porta{padding:12px 24px;gap:8px}#porta h1{font-size:30px;margin:0}#porta .campos{grid-template-columns:1fr 1fr;width:min(520px,100%)}}'
    door.append(style)
    document.body.append(door)
    const name=door.querySelector('#porta-nick'),word=door.querySelector('#porta-senha'),say=door.querySelector('[role=alert]')
    let visitando=!!cla?.ok
    if(visitando){
      const oi=document.createElement('p'),b=document.createElement('strong'),outro=document.createElement('button'),caixa=word.closest('div');b.textContent=cla.cla.nome;oi.className='oi';oi.append('Você foi chamado pro clã ',b,'! Escolha seu nick e entre.')
      outro.type='button';outro.className='quieto';outro.textContent='Tenho a senha da família';outro.addEventListener('click',()=>{visitando=false;caixa.hidden=false;door.classList.remove('visita');outro.remove();oi.remove();word.focus()});caixa.hidden=true;door.classList.add('visita');door.querySelector('h1').after(oi);say.before(outro)
    }else if(pra)say.textContent=cla?'Esse convite não vale mais. Peça outro, ou entre com a senha.':'Não deu pra ver o convite. Confere a internet.'
    campo(name);name.value=nick();name.maxLength=MAIOR*2
    ;(name.value?word:name).focus()
    // The game's keys never hear the typing.
    for(const type of ['keydown','keyup','keypress'])door.addEventListener(type,e=>e.stopPropagation())
    door.addEventListener('submit',async e=>{
      e.preventDefault()
      const quem=chamaSe(name.value)
      if(!quem){say.textContent=CURTO;name.focus();return}
      name.value=quem
      if(visitando){try{localStorage.setItem(key,hash);localStorage.setItem(visita,'1');localStorage.setItem(convite,pra)}catch{/* Asked again next time. */}door.remove();return open()}
      // Enter on the first field only goes on to the second.
      if(!word.value){say.textContent=document.activeElement===word?'Falta a senha da família.':'';word.focus();return}
      say.textContent='Abrindo…'
      if(await mixed(word.value).catch(()=>'')!==hash){say.textContent='Senha errada. Tenta de novo.';word.select();return}
      opener=await mixed(word.value,'familia-foto')
      try{localStorage.setItem(key,hash);localStorage.setItem(photo,opener)}catch{/* Asked again next time. */}
      door.remove()
      open()
    })
  })
}
if(closed&&!known())await ask()
const daKey=chave()
if(daKey)encontro=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sala:'+daKey)))].map(b=>b.toString(16).padStart(2,'0')).join('')
else try{encontro=localStorage.getItem(quarto)}catch{/* Alone. */}
// The server has told a guest where to meet.
export function guardaSala(s){try{if(s&&!chave())localStorage.setItem(quarto,s)}catch{/* Asked again. */}}
