// Money, written: a price, a prize, what there is in the pocket.
import {icone} from '../game/ui/icones.js'
import {conta} from './conta.js'

export const limpo=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const numero=n=>Math.round(n).toLocaleString('pt-BR')
export const NOMES={g:['grana','Grana'],m:['medalha','Medalhas'],c:['cristal','Cristal']}
// Only what there is of it.
export const valor=(p,mais='')=>['g','m','c'].filter(k=>p?.[k]).map(k=>`<span class="valor ${k}">${icone(NOMES[k][0])}<b>${mais}${numero(p[k])}</b></span>`).join('')
export const carteira=()=>`<span class="carteira" aria-label="O que você tem">${['g','m',...conta.c?['c']:[]].map(k=>`<span class="valor ${k}" title="${NOMES[k][1]}">${icone(NOMES[k][0])}<b>${conta.dono?'∞':numero(conta[k])}</b></span>`).join('')}</span>`
