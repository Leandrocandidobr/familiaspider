// The ships somebody has, and which of them comes when it is called: how each
// goes and shoots, its paint, its parts, and what is left in the tank. What is
// theirs is the account's (mundo/conta.js); the rest is kept on this phone and
// goes along with the account (mundo/tabela.js, `mochila`).
import {conta} from '../mundo/conta.js'

const {min,max}=Math
// `modelo`: the hull (frota.js). Speed, turning and shield are times what the
// family's own ship does. `tiro`: seconds between shots, what each takes, how
// it looks; `par`: both barrels at once; `leque`: how far aside each goes.
export const FROTA=[
  {id:'jabuticaba',nome:'Jabuticaba',o:'A nave da família: faz de tudo.',modelo:'jabuticaba',rapidez:1,giro:1,escudo:1,tiro:{ritmo:.13,dano:3}},
  {id:'besouro',nome:'Besouro',o:'Pequena, vira num segundo e atira em leque.',modelo:'besourinho',rapidez:1.12,giro:1.35,escudo:.85,tiro:{ritmo:.17,dano:1.8,leque:[-.045,0,.045],cor:0x9dff7a}},
  {id:'marimbondo',nome:'Marimbondo',o:'A mais rápida, com canhão dos dois lados.',modelo:'caca',rapidez:1.35,giro:1.12,escudo:1.1,tiro:{ritmo:.15,dano:2.4,par:true,cor:0xffc04a}},
  {id:'sucuri',nome:'Sucuri',o:'Capital: pesada, casco grosso e tiro de canhão.',modelo:'sucuri',rapidez:.95,giro:.68,escudo:2.3,tiro:{ritmo:.30,dano:11,cor:0xff7ad0,larg:.75,longo:12}},
  // With a drawing of their own (`dela`): they come in the colours they were made in.
  {id:'tatu',dela:true,nome:'Tatu',o:'Camuflada, casca dura e quatro motores.',modelo:'tatu',rapidez:1.06,giro:1,escudo:1.55,tiro:{ritmo:.16,dano:2.6,par:true,cor:0xff6a4a}},
  {id:'garca',dela:true,nome:'Garça',o:'Caça branco: fina, leve e boa de curva.',modelo:'garca',rapidez:1.25,giro:1.3,escudo:1,tiro:{ritmo:.12,dano:2.2,par:true,cor:0x7fd8ff}},
  {id:'calango',dela:true,nome:'Calango',o:'Corredora do deserto, com motorzão dos lados.',modelo:'calango',rapidez:1.45,giro:1.05,escudo:1.25,tiro:{ritmo:.17,dano:3.4,par:true,cor:0xffa23a}},
  {id:'carcara',dela:true,nome:'Carcará',o:'A caçadora do Ninho: preta, brava e atira em leque.',modelo:'carcara',rapidez:1.32,giro:1.28,escudo:1.35,tiro:{ritmo:.16,dano:2.7,leque:[-.05,-.017,.017,.05],cor:0xff4a4a}},
  {id:'arraia',dela:true,nome:'Arraia',o:'Capital de luxo: comprida, veloz e bem armada.',modelo:'arraia',rapidez:1.12,giro:.8,escudo:2.7,tiro:{ritmo:.26,dano:7,par:true,cor:0xffb03a,larg:.7,longo:12}}
]
export const PECAS=[
  {id:'motor',nome:'Motor',icone:'correr',fala:'Mais rápida e gasta menos.'},
  {id:'escudo',nome:'Escudo',icone:'escudo',fala:'Aguenta mais pancada.'},
  {id:'canhao',nome:'Canhão',icone:'raio',fala:'Tiro mais forte.'}
]
export const TINTAS={pintura:[0xe23a34,0xff5fa8,0xff8a2b,0xffc23a,0x3fb35a,0x1c8a9c,0x2f6fe0,0x8a3fd0,0x23262f,0xf4f4f4],casco:[0xffffff,0xb9c0cc,0x565d6b,0x2a2d38],luzes:[0x5fe0ff,0xffe066,0xff4a6a,0x7dff9a,0xd58aff]}
const PARTES=Object.keys(TINTAS),CHAVE='familia-nave',PADRAO=FROTA[0],TIRO=PADRAO.tiro
// How long the great drive runs on a full tank; and how much there always is, a while after it ran out.
export const TANQUE=42,RESERVA=.18

export function cria({guarda,conta}){
  const le=()=>{try{const o=JSON.parse(guarda.getItem(CHAVE)??'null');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return {}}}
  let S=le(),dito=S.tanque??1,avisou=false;const ouvem=new Set()
  const grava=()=>{try{guarda.setItem(CHAVE,JSON.stringify(S))}catch{/* This page only. */}},muda=()=>{grava();for(const f of ouvem)f()}
  const tem=id=>id===PADRAO.id||FROTA.some(n=>n.id===id)&&conta.tem('nave',id)&&conta.montou
  const nivel=p=>max(0,min(5,conta.nivel('peca',p)||0))
  const eu={ouve(f){ouvem.add(f);return ()=>ouvem.delete(f)},tem,nivel,
    get qual(){return FROTA.find(n=>n.id===S.qual&&tem(n.id))??PADRAO},
    usa(id){if(!tem(id))return false;S.qual=id;muda();return true},
    // Its paint: what was chosen, over the colours of whoever flies it.
    cores(id,dele){const c=S.cores?.[id];return PARTES.map((p,i)=>TINTAS[p].includes(c?.[i])?c[i]:FROTA.find(n=>n.id===id)?.dela?0xffffff:dele[i])},
    escolhida:(id,parte)=>S.cores?.[id]?.[PARTES.indexOf(parte)]??null,
    pinta(id,parte,cor){const i=PARTES.indexOf(parte);if(i<0||!TINTAS[parte].includes(cor))return;const c=[...(S.cores?.[id]??[null,null,null])];c[i]=c[i]===cor?null:cor;S.cores={...S.cores,[id]:c};muda()},
    // What it does, parts and all.
    get jeito(){const n=eu.qual,m=nivel('motor');return {rapidez:n.rapidez*(1+.05*m),giro:n.giro*(1+.02*m),escudo:n.escudo*(1+.2*nivel('escudo')),tiro:{...TIRO,...n.tiro,dano:n.tiro.dano*(1+.14*nivel('canhao'))}}},
    // The ship itself, painted; it is known by `chave` for as long as nothing of it changes.
    chave(quem){const n=eu.qual;return n.id+':'+quem+':'+(S.cores?.[n.id]??[]).join()},
    faz(frota,quem,CORES){const n=eu.qual,c=frota.faz(n.modelo,eu.cores(n.id,CORES[quem]??CORES.outra));c.chave=c.qual===n.modelo?eu.chave(quem):'vem';c.nave=n.id;return c},
    // --- The tank ----------------------------------------------------------------------
    get tanque(){return S.tanque??1},
    // Run on it for `dt`; false where there is nothing left.
    gasta(dt){const q=max(0,eu.tanque-dt/(TANQUE*(1+.18*nivel('motor'))));S.tanque=q;if(q<=0)avisou=true;eu.anota();return q>0},
    // Once dry it has to have something in it again before it runs.
    get anda(){if(avisou&&eu.tanque>=RESERVA*.6)avisou=false;return !avisou&&eu.tanque>0},
    poe(q,ate=1){const t=eu.tanque;if(t>=ate)return false;S.tanque=min(ate,t+q);eu.anota();return S.tanque>=ate},
    nivelMinimo:RESERVA,
    // Kept now and then, not at every step.
    anota(ja=false){if(ja&&S.tanque!==dito||Math.abs((S.tanque??1)-dito)>.06){dito=S.tanque;grava()}}
  }
  return eu
}
export const hangar=cria({guarda:globalThis.localStorage??{getItem:()=>null,setItem(){}},conta})
