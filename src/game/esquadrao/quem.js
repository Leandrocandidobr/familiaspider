// The Esquadrão Dino: who is which colour, with which weapon and which
// dinosaur; and what they wear, put beside everybody else's clothes.
import {soma,PREMIOS} from '../roupas.js'

// `tiro`: what comes out of the weapon. How many at once (`n`), side by side (`leque`) or one after another; how fast, how hard (`k`), and what is round where it lands (`area`).
export const ESQUADRAO=[
  {id:'jose',cor:'vermelho',hex:0xe0262c,css:'#ff4a4f',nome:'José',arma:'Espada-vela',grito:'Oxalaia!',dino:'Oxalaia',pose:'pose_vermelho',vira:'vira_vermelho',tiro:{forma:'corte',vel:34,k:.95,fura:true}},
  {id:'juan',cor:'azul',hex:0x2266ea,css:'#4f8dff',nome:'Juan',arma:'Marreta-trovão',grito:'Uberabatitã!',dino:'Uberabatitã',pose:'pose_azul',vira:'vira_azul',tiro:{forma:'bola',vel:27,k:1.15,area:3.2}},
  {id:'valdeir',cor:'preto',hex:0x3c4358,css:'#aab4d0',nome:'Valdeir',arma:'Canhão-chifre',grito:'Carnotauro!',dino:'Carnotauro',pose:'pose_preto',vira:'vira_preto',tiro:{forma:'bola',vel:40,k:.62,n:2}},
  {id:'leandro',cor:'verde',hex:0x17a552,css:'#36d47a',nome:'Leandro',arma:'Machado-clava',grito:'Anquilossauro!',dino:'Anquilossauro',pose:'pose_verde',vira:'vira_verde',tiro:{forma:'corte',vel:30,k:1.1,area:2.4}},
  {id:'bruna',cor:'rosa',hex:0xf0479c,css:'#ff6db6',nome:'Bruna',arma:'Adagas-asa',grito:'Tupandactylus!',dino:'Tupandactylus',pose:'pose_rosa',vira:'vira_rosa',tiro:{forma:'seta',vel:50,k:.55,n:2,leque:.10}},
  {id:'kira',cor:'amarelo',hex:0xffc21c,css:'#ffd23f',nome:'Kira',arma:'Bumerangue-raio',grito:'Santanaraptor!',dino:'Santanaraptor',pose:'pose_amarelo',vira:'vira_amarelo',tiro:{forma:'seta',vel:44,k:.45,n:3,leque:.18}}
]
export const membro=id=>ESQUADRAO.find(m=>m.id===id)??null
// Anybody at all, in the colours they have on, or José's.
const SUAS={miguel:'azul',hicaro:'preto',rafael:'verde',noah:'azul',jeremy:'verde'}
export const corDe=(id,roupa='')=>membro(id)??ESQUADRAO.find(m=>roupa.endsWith(m.cor))??ESQUADRAO.find(m=>m.cor===SUAS[id])??ESQUADRAO[0]
export const traje=m=>'dino'+m.cor,jaqueta=m=>'jaqueta'+m.cor
const DELAS=new Set(['bruna','kira']),SO_DELAS=new Set(['rosa','amarelo']),nomes={vermelho:'Vermelho',azul:'Azul',preto:'Preto',verde:'Verde',rosa:'Rosa',amarelo:'Amarelo'}
const TRAJES=ESQUADRAO.flatMap(m=>[{id:traje(m),name:'Dino '+nomes[m.cor],corpo:'heroi',dino:m.cor,poder:'corda',premio:'dino'},{id:jaqueta(m),name:'Jaqueta '+nomes[m.cor],corpo:'casual',dino:m.cor,poder:'corda'}])
PREMIOS.dino='Vença o Esquadrão Dino, na Cidade dos Heróis'
// While the mission lasts (index.js) they are everybody's: lent, and asked for back.
export const emprestimo={on:false}
const EMPRESTA=TRAJES.map(({premio,...r})=>({...r,empresta:true}))
const sabe=new Map()
soma((quem,l)=>{
  const k=(DELAS.has(quem)?'elas':'eles')+(emprestimo.on?'+':'');let m=sabe.get(l);if(!m)sabe.set(l,m={})
  return m[k]??=[...l,...(emprestimo.on?EMPRESTA:TRAJES).filter(r=>SO_DELAS.has(r.dino)===DELAS.has(quem))]
})
