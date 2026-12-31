// The heroes who can be played only once somebody has met them: those held
// somewhere in the city (chamados/heroi.js), and the cadets of Porto Estrela,
// up in space (cosmos/cadetes.js). Kept on this device.
export const CADETES=['noah','jeremy']
const PRESOS=['rafael','valdeir'],CHAVE='familia-libertos'
const le=()=>{try{return JSON.parse(localStorage.getItem(CHAVE)??'{}')??{}}catch{return {}}}
let soltos=le()
export const livre=id=>!PRESOS.includes(id)&&!CADETES.includes(id)||!!soltos[id]
// Who is still to be freed in the city, in the order they turn up.
export const presos=()=>PRESOS.filter(id=>!soltos[id])
export function liberta(id){
  if(livre(id))return false
  soltos={...le(),[id]:1};try{localStorage.setItem(CHAVE,JSON.stringify(soltos))}catch{/* This page only. */}
  return true
}
