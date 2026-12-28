// The calls there are, for the guide; and what has been done so far, kept on
// this telephone.
import {presos} from '../libertos.js'
// While some hero has yet to be set free, theirs is another story.
const NOMES={rafael:'o Rafael',valdeir:'o Valdeir'},faltam=()=>presos().map(id=>NOMES[id]).join(' e ')
export const LISTA=[
  {id:'fogo',icon:'fogo',cor:'#ff8a2f',name:'Prédio em chamas',com:'Com a Sargento Rosa, dos bombeiros',text:'Tem gente presa nas varandas. Suba, pegue um de cada vez nas costas e traga pro círculo verde.'},
  {id:'heroi',icon:'heroi',cor:'#6cc4ff',name:'Herói em apuros',get com(){return faltam()?'Com '+faltam():'Com alguém da família'},get text(){return 'Prenderam um dos nossos numa bolha! Derrube quem está em volta, solte ele e lutem juntos.'+(faltam()?' Quem você salva entra pro time!':'')}},
  {id:'andaime',icon:'socorro',cor:'#ffe14a',name:'Pendurado no andaime',com:'Com o Seu Zeca e o Tião',text:'A corda arrebentou e ele está pendurado lá no alto! Suba, pegue ele e desça até o amigo.'},
  {id:'ladrao',icon:'bolsa',cor:'#ff7ac0',name:'O robô ladrão',com:'Com a Dona Neide',text:'Um robô fugiu com a bolsa dela. Corra atrás, derrube ele e devolva a bolsa.'},
  {id:'crianca',icon:'crianca',cor:'#ffcf4a',name:'Cadê a mamãe?',com:'Com o Pedrinho ou a Sofia',text:'Uma criança se perdeu na rua. Leve nas costas até a mãe, de cavalinho.'},
  {id:'gato',icon:'gato',cor:'#ffa34d',name:'O gato no telhado',com:'Com o Paçoca, o Mochi ou o cachorrinho Pipoca',text:'O bichinho subiu e não sabe descer. Busque ele lá no alto.'},
  {id:'pipa',icon:'pipa',cor:'#7fd0ff',name:'A pipa e o balão',com:'Com o Biel',text:'Foi parar lá em cima! Alcance e traga de volta.'}
]
export const CHAVE='familia-chamados'
const le=()=>{try{return JSON.parse(localStorage.getItem(CHAVE)??'{}')??{}}catch{return {}}}
const grava=o=>{try{localStorage.setItem(CHAVE,JSON.stringify(o))}catch{/* This page only. */}}
// How many people were helped, in all; `soma(n)` adds.
export const salvas=()=>le().salvas??0
export function soma(n){const o=le();o.salvas=(o.salvas??0)+n;grava(o);return o.salvas}
// How many calls of a kind were answered; with `mais`, one more.
export function atendidos(tipo,mais=0){const o=le();if(mais){o[tipo]=(o[tipo]??0)+mais;grava(o)}return o[tipo]??0}
// Adds to a call what is asked of it, the parts that are worked out each time
// they are read among them.
export const expoe=(o,mais)=>Object.defineProperties(o,Object.getOwnPropertyDescriptors(mais))
