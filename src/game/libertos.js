import {conta} from '../mundo/conta.js'
// The heroes who can be played only once somebody has met them: those held
// somewhere in the city (chamados/heroi.js), and the cadets of Porto Estrela,
// up in space (cosmos/cadetes.js). Kept on this device.
export const CADETES=['noah','jeremy']
// Those who join when the Esquadrão Dino has won for the first time (esquadrao/index.js).
export const NOVATOS=['juan','kira']
const PRESOS=['rafael','valdeir'],CHAVE='familia-libertos'
const le=()=>{try{return JSON.parse(localStorage.getItem(CHAVE)??'{}')??{}}catch{return {}}}
let soltos=le()
let emprestados=new Set()
// Lent for as long as a mission lasts.
export const empresta=l=>{emprestados=new Set(l)}
const daqui=id=>PRESOS.includes(id)||CADETES.includes(id)||NOVATOS.includes(id)
// Not held anywhere: the family never is, whoever plays.
export const solto=id=>!daqui(id)||!!soltos[id]||conta.possui('heroi',id)
// May be played: whoever was met; and of the family, whoever the account has
// (mundo/conta.js), chosen at the start or bought.
export const livre=id=>emprestados.has(id)||(daqui(id)?solto(id):conta.tem('heroi',id))
// Set free on this very phone, whoever the account belongs to.
export const soltosAqui=()=>[...PRESOS,...CADETES,...NOVATOS].filter(id=>soltos[id])
// Who is still to be freed in the city, in the order they turn up.
export const presos=()=>PRESOS.filter(id=>!solto(id))
export function liberta(id){
  if(solto(id))return false
  soltos={...le(),[id]:1};try{localStorage.setItem(CHAVE,JSON.stringify(soltos))}catch{/* This page only. */}
  conta.fez('salvou:'+id)
  return true
}
