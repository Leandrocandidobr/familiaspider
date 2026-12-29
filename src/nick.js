// The player's nick: typed at the door with the family's word (senha.js),
// changed from the menu (game/ui/nick.js), and shown above them to the rest
// of the family in the game (game/junto). Kept on this device.
const key='familia-nick'
export const MAIOR=14
export const MENOR=2

// What a nick may hold: letters of any alphabet, digits, spaces, _ . - and
// little pictures. The rest is dropped, here and from what the others send,
// so none can carry markup.
export const arruma=raw=>[...String(raw??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\p{Extended_Pictographic}\u200d\ufe0f _.-]+/gu,'')
  .replace(/\s+/g,' ').replace(/^ /,'')].slice(0,MAIOR).join('')
// Whole and ready to keep, or '' where there is not enough of it.
export const pronto=raw=>{const n=arruma(raw).trim();return [...n].length>=MENOR?n:''}

let agora=null
const ouvintes=new Set()
export function nick(){
  if(agora===null)try{agora=pronto(localStorage.getItem(key))}catch{agora=''}
  return agora
}
// Keeps a new one, tells whoever listens, and returns it; '' if it cannot be.
export function chamaSe(raw){
  const n=pronto(raw)
  if(!n)return ''
  const outro=n!==nick();agora=n
  try{localStorage.setItem(key,n)}catch{/* Until the page closes. */}
  if(outro)for(const f of ouvintes)f(n)
  return n
}
export const ouve=f=>{ouvintes.add(f);return ()=>ouvintes.delete(f)}

// A field for it: tidied as it is typed.
export function campo(input){
  input.maxLength=MAIOR*2
  input.addEventListener('input',e=>{
    if(e.isComposing)return
    const limpo=arruma(input.value)
    if(limpo!==input.value)input.value=limpo
  })
}
export const CURTO=`Seu nick precisa de pelo menos ${MENOR} letras.`
