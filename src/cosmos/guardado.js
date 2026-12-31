// What is kept of all that was done out there, on this phone.
const CHAVE='familia-cosmos'
export const guardado=(()=>{let d={feitas:{},visitou:[],estrelas:0};try{d={...d,...JSON.parse(localStorage.getItem(CHAVE)??'{}')}}catch{/* As new. */}return d})()
export const guarda=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(guardado))}catch{/* Not kept. */}}
