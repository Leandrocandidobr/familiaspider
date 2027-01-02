// The cities of the Earth that the ship knows its way to, on the globe
// (game/espaco/index.js has the flags of all there are).
export const CIDADES=[{id:'goiania',nome:'Goiânia',lat:-16.68,lon:-49.26},{id:'manhattan',nome:'Nova York',lat:40.75,lon:-73.98},{id:'sunset',nome:'Cidade dos Heróis',lat:-33.87,lon:151.21},{id:'shibuya',nome:'Shibuya',lat:35.66,lon:139.7},
  // (No city: a place with a world's own sheet, `mundo`: deserto.js.)
  {id:'deserto',nome:'Deserto do Calango',lat:23.4,lon:5.6,mundo:'deserto'}]
// What one half leaves for the other when they are two pages: which city the
// ship comes down on, and how it was when it left one.
const DESCE='familia-nave-desce',SOBE='familia-nave-sobe',MAR='familia-mar-desce',TOPO='familia-mar-topo'
const poe=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{/* It begins as usual. */}},tira=k=>{try{const v=sessionStorage.getItem(k);sessionStorage.removeItem(k);return v}catch{return null}}
export const deixaDescer=id=>poe(DESCE,id),chegaDescendo=()=>tira(DESCE),deixaSubir=o=>poe(SOBE,JSON.stringify(o)),veioSubindo=()=>{try{return JSON.parse(tira(SOBE)??'null')}catch{return null}}
// And of the way down into the sea, and up again: from which city, and where in it.
export const deixaMar=o=>poe(MAR,JSON.stringify(o)),veioDoMar=()=>{try{return JSON.parse(tira(MAR)??'null')}catch{return null}},deixaTopo=o=>poe(TOPO,JSON.stringify(o)),veioDoFundo=()=>{try{return JSON.parse(tira(TOPO)??'null')}catch{return null}}
