// Who can play. Rook is built in, from the scene pack. Each other person is
// a module and a model of their own (see scripts/person.py), fetched only
// when chosen, so the game loads no more for Rook than before. `picture` is
// their portrait, painted by the game itself (head and shoulders, in their
// own outfit), for the Character panel and its menu entry. `outfit` is the
// one they wear until the player picks another.
// The family: bodies of their own (heroi/), with what they wear at first.
export const novo = (id,height,energy) => ({novo:true, look:(roupa,alheio) => Promise.all([import('../../heroi/pacote.js'),import('../mascara.js')]).then(([m,k]) =>
  m.pacote([roupa==='casual' && m.tem(id+'-casual') ? id+'-casual' : id]).then(pacote => ({traje:id,height,energy,pacote,mascarado:k.mascarado(id),lembra:on => k.lembrar(id,on)})))})
export const people = [
  {id:'rook', picture:new URL('../../../art/people/rook.webp',import.meta.url).href, name:'Rook', outfit:'tide'},
  {id:'tam', picture:new URL('../../../art/people/tam.webp',import.meta.url).href, name:'Tam', outfit:'tide', look:()=>import('./tam.js').then(m=>m.look)},
  {id:'nia', picture:new URL('../../../art/people/nia.webp',import.meta.url).href, name:'Nia', outfit:'chalk', look:()=>import('./nia.js').then(m=>m.look)},
  {id:'kai', picture:new URL('../../../art/people/kai.webp',import.meta.url).href, name:'Kai', outfit:'moss', look:()=>import('./kai.js').then(m=>m.look)},
  {id:'caio', picture:new URL('../../../art/people/caio.webp',import.meta.url).href, name:'Caio', outfit:'pulso', look:()=>import('./caio.js').then(m=>m.look)},
  {id:'jose', picture:new URL('../../../art/people/jose.webp',import.meta.url).href, name:'José', outfit:'jose', ...novo('jose',.62,[.5,.66,.95])},
  {id:'leandro', picture:new URL('../../../art/people/leandro.webp',import.meta.url).href, name:'Leandro', outfit:'leandro', ...novo('leandro',1.03,[.9,.5,.5])},
  {id:'bruna', picture:new URL('../../../art/people/bruna.webp',import.meta.url).href, name:'Bruna', outfit:'bruna', ...novo('bruna',.98,[.95,.62,.74])},
  {id:'miguel', picture:new URL('../../../art/people/miguel.webp',import.meta.url).href, name:'J. Miguel', outfit:'miguel', ...novo('miguel',.85,[.7,1,.35])},
  {id:'hicaro', picture:new URL('../../../art/people/hicaro.webp',import.meta.url).href, name:'Hicaro', outfit:'hicaro', ...novo('hicaro',1,[.55,.85,1])},
  {id:'rafael', picture:new URL('../../../art/people/rafael.webp',import.meta.url).href, name:'Rafael', outfit:'rafael', ...novo('rafael',1.01,[.62,.5,1])},
  {id:'valdeir', picture:new URL('../../../art/people/valdeir.webp',import.meta.url).href, name:'Valdeir', outfit:'valdeir', ...novo('valdeir',1.02,[1,.78,.35])},
  // The cadets of Porto Estrela, who join in up there (cosmos/cadetes.js). What they wear is all theirs (heroi/): `outfit` is only a name here.
  {id:'noah', picture:new URL('../../../art/people/noah.webp',import.meta.url).href, name:'Noah', outfit:'tide', ...novo('noah',.89,[.35,.95,1]),
    espera:['O Noah está no espaço! A cápsula dele ficou sem combustível perto do Porto Estrela. Busque ele de nave e ele entra pro time.','Buscar o Noah']},
  {id:'jeremy', picture:new URL('../../../art/people/jeremy.webp',import.meta.url).href, name:'Jeremy', outfit:'moss', ...novo('jeremy',.81,[.75,1,.35]),
    espera:['O Jeremy está no espaço! Ele vive escondido no Porto Estrela. Ganhe dele no esconde-esconde e ele entra pro time.','Achar o Jeremy']},
  // They join whoever wins with the Esquadrão Dino (game/esquadrao). Kira is a robot.
  {id:'juan', picture:new URL('../../../art/people/juan.webp',import.meta.url).href, name:'Juan', outfit:'tide', ...novo('juan',.99,[.25,.66,1]),
    espera:['O Juan é o Dino Azul! Vença a missão do Esquadrão Dino, na Cidade dos Heróis, e ele entra pro time.','Ir pra missão']},
  {id:'kira', picture:new URL('../../../art/people/kira.webp',import.meta.url).href, name:'Kira', outfit:'ouro', ...novo('kira',.97,[1,.82,.25]),
    espera:['A Kira é a robô do Esquadrão Dino, a Dino Amarela! Vença a missão na Cidade dos Heróis e ela entra pro time.','Ir pra missão']}
]
export const rook = people[0]
// Who a player starts as, until they pick someone.
export const hero = people.find(p => p.id === 'jose')
export const person = id => people.find(p => p.id === id)
