// The family's door: the published game asks for a word once in each browser,
// before anything else is fetched. Only the word's hash is here. It keeps
// passers-by out, not someone who reads the source, which is public.
const hash='f1268ff73f708bb8b084ec236df0fb13a30be14b67e4b3e6f3a36c9125ddd9fd'
const key='familia-porta',host=location.hostname
const closed=/(^|\.)(github\.io|workers\.dev)$/.test(host)||host==='appassets.androidplatform.net'||new URLSearchParams(location.search).has('porta')
const photo='familia-chave'
const known=()=>{try{return localStorage.getItem(key)===hash&&!!localStorage.getItem(photo)}catch{return false}}
// What opens the family's picture (abertura.js), made of the same word.
let opener=null
export const chave=()=>{try{return opener??localStorage.getItem(photo)}catch{return opener}}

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

function ask(){
  return new Promise(open=>{
    const door=document.createElement('form')
    door.id='porta'
    door.innerHTML='<h1>Família Spider</h1><label for="porta-senha">Senha da família</label><input id="porta-senha" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" enterkeyhint="go" required><button>Entrar</button><p role="alert"></p>'
    const style=document.createElement('style')
    style.textContent='#porta{position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;background:#18152f;color:#fff3dc;font:600 17px/1.3 "Barlow Condensed",system-ui,sans-serif}#porta h1{margin:0 0 8px;font-size:44px;line-height:1;font-style:italic;font-weight:800;color:#ffcc8d}#porta input,#porta button{box-sizing:border-box;width:min(300px,100%);height:50px;border-radius:8px;font:inherit;font-size:18px}#porta input{border:2px solid #8a536e;background:#0f0d20;color:#fff3dc;padding:0 14px}#porta button{border:0;background:#ff5367;color:#18152f;font-weight:800;cursor:pointer}#porta :focus-visible{outline:3px solid #ffcc8d;outline-offset:2px}#porta p{margin:0;min-height:1.4em;color:#ffb3a7}'
    door.append(style)
    document.body.append(door)
    const word=door.querySelector('input'),say=door.querySelector('p')
    word.focus()
    // The game's keys never hear the typing.
    for(const type of ['keydown','keyup','keypress'])door.addEventListener(type,e=>e.stopPropagation())
    door.addEventListener('submit',async e=>{
      e.preventDefault()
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
