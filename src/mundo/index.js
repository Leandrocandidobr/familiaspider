// The saved world in the city's page: the first choice, the shop, the account
// and the clan, and what is earned said over the play. Nothing of it is
// fetched where the account does not count (conta.js, `livre`).
import {conta} from './conta.js'
import {nick,chamaSe,ouve as ouveNick} from '../nick.js'
import {guardaSala} from '../senha.js'
import {soltosAqui} from '../game/libertos.js'
import {carteira,limpo} from './valor.js'
import './mundo.css'

const VISITA='familia-convite'
// `d`: heroes, suits, still(on), quem(), poder(), troca(hero), veste(outfit), roupas(hero), usa(power),
// arruma(): the clothes and the power of whoever plays put right, som(name), diz(text), abreNick().
export function mundo(d){
  const c=conta
  let F=null,loja=null,meus=null,minha=null,cla=null
  const traz=async()=>F??=await Promise.all([import('./loja.js'),import('./minha.js'),import('./cla.js'),import('./comeco.js'),import('./folha.js')]).then(([l,m,q,k,f])=>({...l,...m,...q,...k,...f}))
  const fecha=()=>{for(const p of [loja,meus,minha,cla])p?.fecha()}
  const deLoja={carro:d.carro,heroes:d.heroes,suits:d.suits,hold:d.still,quem:d.quem,troca:d.troca,veste:d.veste,roupas:d.roupas,poder:d.arruma,som:d.som}
  // One of the shops of the world (lojas.js), and what was bought in them.
  async function abreLoja(aba,qual){const f=await traz();fecha();loja??=f.loja(deLoja);loja.abre(aba,qual)}
  async function abreMeu(aba){const f=await traz();fecha();meus??=f.loja({...deLoja,so:'meu'});meus.abre(aba)}
  if(c.livre)return {livre:true,resumo:()=>null,abreLoja,abreMeu}
  async function abreConta(){const f=await traz();fecha();minha??=f.minha({hold:d.still,nick:{nome:nick,abre:d.abreNick}});minha.abre()}
  async function abreCla(convite){const f=await traz();fecha();cla??=f.cla({hold:d.still,mexeu:d.mexeuNoCla});cla.abre();if(convite)cla.chamado(convite)}
  // What was already done on this phone before there were accounts counts for something.
  const conta_oque_ja_fez=()=>{for(const id of soltosAqui())c.fez('salvou:'+id)}
  // An account is there: chosen just now, `e`, or found by its code, and then the page begins again as them.
  function comecou(e){
    if(!e){const n=c.estado?.nick;if(n)chamaSe(n);guardaSala(c.sala);return location.reload()}
    conta_oque_ja_fez();try{localStorage.removeItem(VISITA)}catch{/* Asked for again. */}
    d.arruma();if(!e.heroi.includes(d.quem()))d.troca(e.heroi[0])
  }
  async function primeira(){
    const f=await traz();while(document.querySelector('#abertura,#nuvens'))await new Promise(r=>setTimeout(r,120))
    if(c.montou)return;let v=null;try{const s=localStorage.getItem(VISITA);if(s)v={codigo:s}}catch{/* None. */}
    f.comeco({heroes:d.heroes,suits:d.suits,hold:d.still,agora:()=>({hero:d.quem(),suit:d.poder()}),convite:v,visita:!d.porta?.(),pronto:comecou,
      // A guest has just been told where the others meet: from the top, among them.
      fim(){if(c.sala&&!d.palavra){guardaSala(c.sala);location.reload()}}}).abre()
  }
  // A link that calls to a clan, opened by somebody who has an account already.
  async function convidado(){
    let q='';try{const u=new URL(location.href);q=(/^[a-z0-9]{6,12}$/i.exec(u.searchParams.get('cla')??'')?.[0]??'').toLowerCase();if(q){u.searchParams.delete('cla');history.replaceState(null,'',u)}}catch{/* No link. */}
    if(!q||c.cla)return;while(document.querySelector('#abertura,#nuvens'))await new Promise(r=>setTimeout(r,200));abreCla(q)
  }
  let mandava=c.tudo
  c.ouve(({falta,acabou,recomecou,recarrega})=>{
    if(acabou)return location.reload()
    // The page begins again by itself in a moment (conta.js).
    if(recomecou){if(recarrega){fecha();d.diz('O mundo recomeçou do zero! Agora tá valendo.')}return}
    if(c.tudo!==mandava){mandava=c.tudo;d.arruma()}
    if(!falta)return
    const [tipo,id]=falta,n=tipo==='poder'?d.suits.find(s=>s.id===id)?.name:d.heroes.find(h=>h.id===id)?.name;d.diz(n+(tipo==='poder'?' ainda não é seu poder. Vende nas lojas da cidade!':' ainda não tá no seu time. Procure as lojas da cidade!'))
  })
  ouveNick(()=>c.sobe());c.comeca({porta:d.porta,nick})
  // (`so`: a page that only looks at it: who has no account yet makes it in the city.)
  if(d.so);else if(c.montou){if(c.tudo)d.arruma();convidado()}else primeira().catch(e=>console.warn('Mundo',e))
  // For the menu: what there is in the pocket, the level of a power, and whose clan.
  return {abreLoja,abreMeu,abreConta,abreCla,resumo:poder=>c.montou?{carteira:carteira(),codigo:limpo(c.codigo),nivel:c.nivel('poder',poder),cla:c.cla?limpo(c.cla.nome):'',dono:c.dono,tudo:c.tudo,codigoVelho:c.codigoVelho}:null}
}
