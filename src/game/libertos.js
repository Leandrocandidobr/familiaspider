// The heroes who are being held somewhere in the city, and can be played only
// once somebody has set them free (chamados/heroi.js). Kept on this device.
const PRESOS=['rafael','valdeir'],CHAVE='familia-libertos'
const le=()=>{try{return JSON.parse(localStorage.getItem(CHAVE)??'{}')??{}}catch{return {}}}
let soltos=le()
export const livre=id=>!PRESOS.includes(id)||!!soltos[id]
// Who is still to be freed, in the order they turn up.
export const presos=()=>PRESOS.filter(id=>!soltos[id])
export function liberta(id){
  if(livre(id))return false
  soltos={...le(),[id]:1};try{localStorage.setItem(CHAVE,JSON.stringify(soltos))}catch{/* This page only. */}
  return true
}
