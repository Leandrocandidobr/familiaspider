// What each hero can put on, chosen in the menu and kept for each: their own
// clothes, a second set, one for the night, and what is won in the game.
// `form` 0 is the body they were cut with, 1 the other they have (form.js);
// `set` recolours the jacket (wardrobe.js); `gorro`, a Santa hat.
export const PREMIOS={natal:'Vença o Papai Noel gigante na Arena',ouro:'Complete a missão O resgate dos presentes',mar:'Mande o Maremoto de volta pro portal, em Manhattan',resgate:'Ajude 5 pessoas nos chamados da cidade',nacao:'Entre pra Aliança Nação Profética, em Manhattan',vida:'Entre pra Aliança Vida Nova, em Shibuya'}
// `corpo`: the suit, or what they wear at home; `tons`: its colours, of their
// own (heroi/trajes.js).
const ROUPAS=[
  {id:'segunda',name:'Herói',corpo:'heroi'},
  {id:'original',name:'Casual',corpo:'casual'},
  {id:'noite',name:'Noturna',corpo:'heroi',tons:'noite'},
  {id:'natal',name:'Natal',corpo:'heroi',tons:'natal',gorro:true,premio:'natal'},
  {id:'ouro',name:'Dourada',corpo:'heroi',tons:'ouro',premio:'ouro'},
  {id:'mar',name:'Do Mar',corpo:'heroi',tons:'mar',premio:'mar'},
  {id:'resgate',name:'Do Resgate',corpo:'heroi',tons:'resgate',premio:'resgate'},
  {id:'nacao',name:'Nação Profética',corpo:'heroi',tons:'nacao',premio:'nacao'},
  {id:'vida',name:'Vida Nova',corpo:'heroi',tons:'vida',premio:'vida'}
]
export const roupasDe=()=>ROUPAS
const read=k=>{try{return JSON.parse(localStorage.getItem(k)??'{}')??{}}catch{return {}}}
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{/* This page only. */}}
let chosen=read('familia-roupas'),won=read('familia-premios')
export const ganhou=id=>!!won[id]
export function premiar(id){const nova=!won[id];won={...won,[id]:1};write('familia-premios',won);return nova}
export const aberta=r=>!r.premio||ganhou(r.premio)
export function roupaDe(who){const all=roupasDe(who),r=all.find(x=>x.id===chosen[who]);return r&&aberta(r)?r:all[0]}
export function escolher(who,id){
  const r=roupasDe(who).find(x=>x.id===id);if(!r||!aberta(r))return null
  chosen={...chosen,[who]:id};write('familia-roupas',chosen);return r
}
// Dresses a figure: `suit`, the power of the moment; `id`, for someone else's
// figure, what they say they wear.
export function vestir(actor,suit,id=null){
  const who=actor.quem;if(!who||!actor.veste)return actor.form?.(suit)
  actor.veste(id?ROUPAS.find(x=>x.id===id)??ROUPAS[0]:roupaDe(who),suit)
}
