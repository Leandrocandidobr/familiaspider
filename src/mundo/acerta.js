// Whoever the phone remembers playing last has to be one of the account's own
// by now; and so has the power (game/powers sees to that). Said before the
// wardrobe is opened, so nobody is fetched only to be sent back.
import {conta} from './conta.js'
import {livre} from '../game/libertos.js'

const KEY='swing-character',TODOS=['jose','bruna','leandro','miguel','hicaro','rafael','valdeir','noah','jeremy']
export function acerta(){
  if(conta.livre||!conta.montou)return
  try{const s=JSON.parse(localStorage.getItem(KEY)??'{}')??{};if(TODOS.includes(s.person)&&livre(s.person))return;const meu=TODOS.find(livre);if(meu)localStorage.setItem(KEY,JSON.stringify({...s,person:meu}))}catch{/* Whoever it is. */}
}
