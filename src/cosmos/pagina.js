// The ship on a page of its own, without the city.
import {chave,sala} from '../senha.js'
import {conta} from '../mundo/conta.js'
import {acerta} from '../mundo/acerta.js'
import {nick} from '../nick.js'
import {carteira} from '../mundo/valor.js'
import {quando} from '../atualiza.js'
import * as T from 'three'
import {makeRenderer} from '../render/index.js'
import {leve} from '../leve.js'
import {cosmos} from './index.js'
import {canal} from './som.js'
import {controls} from '../game/controls.js'
import {closet} from '../game/closet.js'
import {person} from '../load.js'
import {roupaDe,vestir} from '../game/roupas.js'
import {daqui} from './chamada.js'
import {corpos} from './colegas.js'
import {veioSubindo,deixaDescer,veioDoMar,deixaTopo} from './cidades.js'
import {travelTo} from '../map.js'
import {eCodigo} from '../game/junto/sala.js'

const canvas=document.getElementById('nave'),q=new URLSearchParams(location.search),debug=q.has('debug'),renderer=makeRenderer(canvas)
renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.info.autoReset=false
const low=q.get('quality')==='low'||leve,som=canal(),armario=(acerta(),closet({best:()=>null}))
conta.comeca({porta:chave,nick})
const ui=controls(canvas,{sound:{get on(){return som.on},music:false},assist:{on:false},haptics:{on:true},multiplayer:{on:false},togglePause(){jogo?.painel.el.querySelector('.pausa').click()},toggleSound(){som.muda()}})
// Who goes, as dressed in the city.
async function quem(){const w=armario.person,[asset,look]=await Promise.all([w.novo?null:person(w.id),w.look(roupaDe(w.id).corpo)]);return {id:w.id,asset,look,roupa:roupaDe(w.id).id,outro:corpos(armario.people,person,vestir),vestir(jogo){jogo.suit.vestir=vestir;jogo.suit.dress(jogo.actor);jogo.web(armario.web)}}}
let jogo=null
const fit=()=>{const r=Math.min(leve?.62:low?1.1:1.5,devicePixelRatio||1);renderer.setSize(Math.round(innerWidth*r),Math.round(innerHeight*r),false);if(jogo?.on)jogo.tamanho()}
fit();addEventListener('resize',fit)
let antes=performance.now()
quem().then(async w=>{
  const mar=veioDoMar(),teste={x:0,y:0},olhar={dx:0,dy:0},maos=debug&&!q.has('maos')?{...ui,read:()=>({...teste}),look:()=>({...olhar})}:ui
  jogo=cosmos({renderer,canvas,low,leve,toca:p=>som.toca(p),quem:w,ui:maos,palavra:sala()??'aberta',nome:()=>nick()||'Alguém',casas:daqui(),casa:{nome:'Voltar pra cidade',ficha:()=>({nome:armario.person.name,foto:armario.person.picture,nick:nick(),codigo:conta.codigo,cla:conta.cla?.nome,dono:conta.dono,tudo:conta.tudo,carteira:conta.montou?carteira():'',versao:quando()}),ajustes:()=>[{texto:som.on?'Som ligado':'Som desligado',icone:som.on?'som':'mudo',ligado:som.on,fica:true,vai:()=>som.muda()}],async vira(id){armario.cast(id);return quem()},volta(){location.href='./'+location.search},...(mar&&{mar(){deixaTopo(mar);location.href='./'+location.search}}),desce(o){deixaDescer(o.id);travelTo(o.id,null,new URL('./'+location.search,location.href).href);return false}}})
  if(debug)Object.assign(globalThis,{JOGO:jogo,ENTRADA:teste,OLHAR:olhar,T,RENDERER:renderer,ARMARIO:armario})
  // From a city's clouds, on a weak phone (cidade.js): on from there. Else in orbit.
  const veio=veioSubindo();if(veio){await jogo.prepara();const n=jogo.nave;n.q.fromArray(veio.q);n.v.fromArray(veio.v);n.rapido=veio.rapido;jogo.vemDaCidade(veio)}else if(mar)await (mar.ir?jogo.aoSolo(mar.ir):jogo.aoMar());else await jogo.entra()
  // Straight aboard the great ship; or to the foot of it, called there by a link (chamada.js). Once: not when it is opened again.
  const convite=q.get('nave');if(convite||q.has('bordo')){const u=new URL(location.href);for(const k of ['nave','bordo'])u.searchParams.delete(k);history.replaceState(null,'',u);if(eCodigo(convite))await jogo.aoLugar('porto',null,{pe:true});else await jogo.aBordo()}
  document.body.classList.add('pronta')
  if(eCodigo(convite))jogo.tripular(convite)
  globalThis.casaConvite=s=>{const m=/(^|&)(ps|nave)=([A-Z0-9]{5})(&|$)/.exec(s);if(!m)return;if(m[2]==='nave')jogo.tripular(m[3]);else location.href='ps.html?app=android&'+s}
  if(q.get('ir'))await jogo.aoLugar(q.get('ir'),null,{pe:q.has('pe')})
  globalThis.PRONTO=true;const roda=n=>{requestAnimationFrame(roda);const dt=(n-antes)/1000;antes=n;if(!globalThis.PARADO&&!document.hidden)jogo.frame(dt)};requestAnimationFrame(roda)})
