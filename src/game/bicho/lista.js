// The little friends there are, and which of them goes along, kept on this
// phone with the rest of what the account carries (mundo/tabela.js).
import {conta} from '../../mundo/conta.js'

export const BICHOS=[
  {id:'cachorro',nome:'Caramelo',o:'Cachorro',fala:'O vira-lata mais corajoso da rua.'},
  {id:'gato',nome:'Farofa',o:'Gato',fala:'Só ajuda quando quer. Quase sempre quer.'},
  {id:'tartaruga',nome:'Rodinha',o:'Tartaruga de rodinha',fala:'Cansou de chegar atrasada.'},
  {id:'coelho',nome:'Panqueca',o:'Coelho astronauta',fala:'Pula alto até onde não tem ar.'},
  {id:'calopsita',nome:'Caloi',o:'Calopsita',fala:'Vai no ombro e dá bicada de lá.'}
]
const CHAVE='familia-bicho',ouvem=new Set()
const existe=id=>BICHOS.some(b=>b.id===id)
let escolhido=null
const le=()=>{try{return JSON.parse(localStorage.getItem(CHAVE)??'null')}catch{return null}}
// Whoever goes along now, if they are still theirs.
export function qual(){const id=escolhido??le();return existe(id)&&conta.tem('mascote',id)&&conta.montou?id:null}
export function leva(id){
  escolhido=id&&existe(id)?id:'';try{localStorage.setItem(CHAVE,JSON.stringify(escolhido))}catch{/* This page only. */}
  for(const f of ouvem)f()
}
export const ouve=f=>{ouvem.add(f);return ()=>ouvem.delete(f)}
