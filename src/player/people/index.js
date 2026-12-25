// Who can play. Rook is built in, from the scene pack. Each other person is
// a module and a model of their own (see scripts/person.py), fetched only
// when chosen, so the game loads no more for Rook than before. `picture` is
// their portrait, painted by the game itself (head and shoulders, in their
// own outfit), for the Character panel and its menu entry. `outfit` is the
// one they wear until the player picks another.
// One whose first clothes are a body of their own comes with it at hand.
const dressed = (id,module) => import('../form.js').then(m=>m.sculpture(id)).then(()=>module).then(m=>m.look)
export const people = [
  {id:'rook', picture:new URL('../../../art/people/rook.webp',import.meta.url).href, name:'Rook', outfit:'tide'},
  {id:'tam', picture:new URL('../../../art/people/tam.webp',import.meta.url).href, name:'Tam', outfit:'tide', look:()=>import('./tam.js').then(m=>m.look)},
  {id:'nia', picture:new URL('../../../art/people/nia.webp',import.meta.url).href, name:'Nia', outfit:'chalk', look:()=>import('./nia.js').then(m=>m.look)},
  {id:'kai', picture:new URL('../../../art/people/kai.webp',import.meta.url).href, name:'Kai', outfit:'moss', look:()=>import('./kai.js').then(m=>m.look)},
  {id:'caio', picture:new URL('../../../art/people/caio.webp',import.meta.url).href, name:'Caio', outfit:'pulso', look:()=>import('./caio.js').then(m=>m.look)},
  {id:'jose', picture:new URL('../../../art/people/jose.webp',import.meta.url).href, name:'José', outfit:'jose', look:()=>import('./jose.js').then(m=>m.look)},
  {id:'leandro', picture:new URL('../../../art/people/leandro.webp',import.meta.url).href, name:'Leandro', outfit:'leandro', look:()=>import('./leandro.js').then(m=>m.look)},
  {id:'bruna', picture:new URL('../../../art/people/bruna.webp',import.meta.url).href, name:'Bruna', outfit:'bruna', look:()=>import('./bruna.js').then(m=>m.look)},
  {id:'miguel', picture:new URL('../../../art/people/miguel.webp',import.meta.url).href, name:'J. Miguel', outfit:'miguel', look:()=>dressed('traje-miguel',import('./miguel.js'))},
  {id:'hicaro', picture:new URL('../../../art/people/hicaro.webp',import.meta.url).href, name:'Hicaro', outfit:'hicaro', look:()=>dressed('traje-hicaro',import('./hicaro.js'))},
]
export const rook = people[0]
// Who a player starts as, until they pick someone.
export const hero = people.find(p => p.id === 'jose')
export const person = id => people.find(p => p.id === id)
