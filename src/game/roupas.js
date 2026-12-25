// What each hero can put on, chosen in the menu and kept for each: their own
// clothes, a second set, one for the night, and what is won in the game.
// `form` 0 is the body they were cut with, 1 the other they have (form.js);
// `set` recolours the jacket (wardrobe.js); `gorro`, a Santa hat.
const PROPRIA={
  jose:['Original','Herói'],bruna:['Original','Herói'],leandro:['Original','Herói'],miguel:['Original','Jaqueta'],hicaro:['Original','Jaqueta']
}
// The two whose first clothes are a tee have the jacket for a second.
const TEE=new Set(['miguel','hicaro'])
export const PREMIOS={natal:'Vença o Papai Noel gigante na Arena',ouro:'Complete a missão O resgate dos presentes'}
export function roupasDe(who){
  const names=PROPRIA[who]??['Original','Casual'],coat=TEE.has(who)?1:0
  return [
    {id:'original',name:names[0],form:0},
    {id:'segunda',name:names[1],form:1},
    {id:'noite',name:'Noturna',form:coat,set:'noite'},
    {id:'natal',name:'Natal',form:coat,set:'natal',gorro:true,premio:'natal'},
    {id:'ouro',name:'Dourada',form:coat,set:'ouro',premio:'ouro'}
  ]
}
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
  const who=actor.quem;if(!who)return actor.form?.(suit)
  const r=id?roupasDe(who).find(x=>x.id===id)??roupasDe(who)[0]:roupaDe(who)
  actor.wear(r.set??who);actor.form(suit==='corda'?r.form?'traje':'corda':suit)
  actor.gorro?.(!!r.gorro)
}
