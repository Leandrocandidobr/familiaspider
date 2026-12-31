// What a level of a power is worth, from 1 to 10: at the first it is the power
// as it always was; from there it hits harder, moves faster, and its special
// is ready sooner.
const passo=n=>Math.max(0,Math.min(9,(n||1)-1))/9
export const forca=n=>1+.65*passo(n)
export const pressa=n=>1+.15*passo(n)
export const descanso=n=>1-.32*passo(n)
// The motor of a power (game/powers/), so much faster. Its climb and its jump go by halves:
// a leap that is a sixth longer is felt; one that is a sixth higher is lost sight of.
const INTEIRO=['walk','go','run','drive','scale','fast','far'],MEIO=['jump','climb','low','high']
export function motorDo(m,n){
  if(!m)return null;const k=pressa(n);if(k===1)return m
  const h=1+(k-1)/2,anda=o=>Object.fromEntries(Object.entries(o).map(([q,v])=>[q,v&&typeof v==='object'?anda(v):typeof v!=='number'?v:INTEIRO.includes(q)?v*k:MEIO.includes(q)?v*h:v]));return anda(m)
}
