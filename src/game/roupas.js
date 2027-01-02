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
const VISUAIS=[
  {"id":"skin1","name":"Original Clássico","corpo":"heroi","visual":1,"poder":"corda"},
  {"id":"skin2","name":"Original Simbionte","corpo":"heroi","visual":2,"poder":"corda"},
  {"id":"skin3","name":"Miles","corpo":"heroi","visual":3,"poder":"corda"},
  {"id":"skin4","name":"Original Scarlate","corpo":"heroi","visual":4,"poder":"corda"},
  {"id":"skin5","name":"Original Noir","corpo":"heroi","visual":5,"poder":"corda"},
  {"id":"skin6","name":"Abissal","corpo":"heroi","visual":6,"poder":"covid"},
  {"id":"skin7","name":"Jade","corpo":"heroi","visual":7,"poder":"forte"},
  {"id":"skin8","name":"Coliseu","corpo":"heroi","visual":8,"poder":"forte"},
  {"id":"skin9","name":"Faísca","corpo":"heroi","visual":9,"poder":"veloz"},
  {"id":"skin10","name":"Cromo","corpo":"heroi","visual":10,"poder":"veloz"},
  {"id":"skin11","name":"Aurora","corpo":"heroi","visual":11,"poder":"voador"},
  {"id":"skin12","name":"Original Fantasma","corpo":"heroi","visual":12,"poder":"corda"}
]
ROUPAS.splice(3,0,...VISUAIS)
const comuns=ROUPAS.filter(r=>r.visual!==12)
export const roupasDe=quem=>junto(quem,quem==='bruna'?ROUPAS:comuns)
// What others bring for them to wear (game/esquadrao/quem.js): who, and what there is already, to what there is then.
let junto=(quem,l)=>l
export const soma=f=>{junto=f}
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
  actor.veste(id?roupasDe(who).find(x=>x.id===id)??ROUPAS[0]:roupaDe(who),suit)
}
