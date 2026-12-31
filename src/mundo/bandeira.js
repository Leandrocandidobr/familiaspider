// A clan's flag. The alliance decides what kind of flag it is: the cut of the
// cloth, its hem and the emblem by the pole. The clan chooses the rest: how it
// is divided, two colours, and a figure of the game's own with its colour.
import {ALIANCAS,svg as brasao} from '../game/alianca/logos.js'
import {icons} from '../game/ui/icones.js'

export const CORES=['#c21a2c','#ff7a2f','#ffcf3f','#1f8f4e','#12a6a0','#2f6fe0','#6a3fc0','#e2508f','#1d1730','#8b5a34','#c9ccd6','#ffffff']
const ONDA=(y,h)=>`M0 ${y}q15-10 30 0t30 0 30 0 30 0v${h}q-15 10-30 0t-30 0-30 0-30 0z`
// How the cloth is divided, over the first colour.
export const FEITIOS=[['Lisa',''],['Faixa','M0 26H120V54H0Z'],['Metade','M60 0H120V80H60Z'],['Diagonal','M0 80L120 0V80Z'],['Banda','M0 54L82 0H120V26L38 80H0Z'],['Quadros','M60 0H120V40H60ZM0 40H60V80H0Z'],['Raios',Array.from({length:8},(_,i)=>{const p=(t,r)=>`${(60+r*Math.cos(t)).toFixed(1)} ${(40+r*Math.sin(t)).toFixed(1)}`,a=i*Math.PI/4;return `M60 40L${p(a,110)}L${p(a+Math.PI/8,110)}Z`}).join('')],['Ondas',ONDA(18,14)+ONDA(50,14)],['Bolinhas',[[22,16],[60,16],[98,16],[41,40],[79,40],[22,64],[60,64],[98,64]].map(([x,y])=>`M${x-6} ${y}a6 6 0 1 0 12 0a6 6 0 1 0-12 0z`).join('')]]
export const FIGURAS=['estrela','raio','coracao','fogo','chefe','gato','planeta','nave','robo','sol','lua','neve','cacto','pizza','garra','escudo','musica','voar','peso','alien']
// The cloth, by alliance, and its hem.
const CORTE={nacao:'M0 0H120L103 40L120 80H0Z',vida:'M0 0H104Q120 0 120 16V64Q120 80 104 80H0Z'}
export const padrao=alianca=>({f:alianca==='vida'?7:3,s:alianca==='vida'?9:1,a:ALIANCAS[alianca]?.cor??CORES[0],b:alianca==='vida'?'#12a6a0':'#1d1730',c:'#ffffff'})
const COR=/^#[0-9a-f]{6}$/
const escura=h=>parseInt(h.slice(1,3),16)*.3+parseInt(h.slice(3,5),16)*.59+parseInt(h.slice(5),16)*.11<92
let n=0
// Whatever comes from another phone is only ever numbers and colours by here.
export function bandeira(b,alianca){
  const A=ALIANCAS[alianca]??ALIANCAS.nacao,P=padrao(A.id),cor=k=>COR.test(b?.[k])?b[k]:P[k],F=FEITIOS[b?.f]??FEITIOS[0],i=icons[FIGURAS[b?.s]]??icons.estrela,corte=CORTE[A.id],id='bandeira'+n++
  return `<svg class="bandeira" viewBox="-3 -3 126 86" role="img" aria-label="Bandeira"><clipPath id="${id}"><path d="${corte}"/></clipPath><g clip-path="url(#${id})"><path d="M0 0H120V80H0Z" fill="${cor('a')}"/>${F[1]?`<path d="${F[1]}" fill="${cor('b')}"/>`:''}
    <g transform="translate(${A.id==='nacao'?43:47} 16) scale(2)" stroke-linecap="round" stroke-linejoin="round">${[[escura(cor('c'))?'#ffffff':'#1d1730',1.5],[cor('c'),0]].map(([x,w])=>(i.f?`<path d="${i.f}"${i.e?' fill-rule="evenodd"':''} fill="${x}" stroke="${x}" stroke-width="${w}"/>`:'')+(i.s?`<path d="${i.s}" fill="none" stroke="${x}" stroke-width="${(i.w??2.2)+w}"/>`:'')).join('')}</g>
    <path d="M0 0H30V80H0Z" fill="${A.fundo}"/><g transform="translate(2 27) scale(.26)">${brasao(A.id).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g></g><path d="${corte}" fill="none" stroke="${A.cor2}" stroke-width="5" stroke-linejoin="round"/></svg>`
}
