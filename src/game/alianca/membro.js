// Which alliances whoever plays on this telephone has joined: one, both or
// none; and what has been said to them already.
const CHAVE='familia-aliancas'
const le=()=>{try{return JSON.parse(localStorage.getItem(CHAVE)??'{}')??{}}catch{return {}}}
const grava=o=>{try{localStorage.setItem(CHAVE,JSON.stringify(o))}catch{/* This page only. */}}
export const membro=id=>!!le()[id]
export const aliancasDele=()=>['nacao','vida'].filter(membro)
export function entra(id){const novo=!membro(id);grava({...le(),[id]:Date.now()});return novo}
export const visto=q=>!!le()['v-'+q]
export const viu=q=>grava({...le(),['v-'+q]:1})
