// The ship on a page of its own, without the city.
import {chave,sala} from '../senha.js'
import {conta} from '../mundo/conta.js'
import {acerta} from '../mundo/acerta.js'
import {nick} from '../nick.js'
import {mundo} from '../mundo/index.js'
import {quickMenu} from '../game/ui/menu.js'
import {mudaNick} from '../game/ui/nick.js'
import {quando} from '../atualiza.js'
import * as T from 'three'
import {makeRenderer} from '../render/index.js'
import {leve} from '../leve.js'
import {cosmos} from './index.js'
import {canal} from './som.js'
import {list as PODERES} from '../game/powers/index.js'
import {controls} from '../game/controls.js'
import {closet} from '../game/closet.js'
import {person} from '../load.js'
import {roupaDe,vestir,roupasDe,escolher,aberta,PREMIOS} from '../game/roupas.js'
import {daqui} from './chamada.js'
import {corpos} from './colegas.js'
import {veioSubindo,deixaDescer,veioDoMar,deixaTopo} from './cidades.js'
import {travelTo} from '../map.js'
import {eCodigo} from '../game/junto/sala.js'
import {songs,jukebox} from '../game/tema.js'
import {own} from '../game/musicas.js'

const canvas=document.getElementById('nave'),q=new URLSearchParams(location.search),debug=q.has('debug'),renderer=makeRenderer(canvas)
renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.info.autoReset=false
const low=q.get('quality')==='low'||leve,som=canal(),armario=(acerta(),closet({best:()=>null}))
conta.comeca({porta:chave,nick})
const ui=controls(canvas,{sound:{get on(){return som.on},music:false},assist:{on:false},haptics:{on:true},multiplayer:{on:false},togglePause(){jogo?.painel.el.querySelector('.pausa').click()},toggleSound(){som.muda()}})
// Who goes, as dressed in the city.
async function quem(){const w=armario.person,[asset,look]=await Promise.all([w.novo?null:person(w.id),w.look(roupaDe(w.id).corpo)]);return {id:w.id,asset,look,roupa:roupaDe(w.id).id,outro:corpos(armario.people,person,vestir),vestir(jogo){jogo.suit.vestir=vestir;jogo.suit.dress(jogo.actor);jogo.web(armario.web)}}}
let jogo=null
// The same menu and the same shops as in the cities, without the city behind them.
function casaDaqui(J){
  const diz=t=>J()?.painel.diz(t,2.8),gente=['jose','bruna','leandro','miguel','hicaro','rafael','valdeir','noah','jeremy','juan','kira'].map(id=>armario.people.find(p=>p.id===id)).filter(Boolean),eu=()=>armario.person.id,nada=()=>{}
  const daConta=(h,r)=>conta.livre||!!r.premio||r.id==='segunda'||conta.veste(h,r.id),comPoder=r=>!r.poder||conta.tem('poder',r.poder),pode=(h,r)=>aberta(r)&&daConta(h,r)&&comPoder(r)
  const meuPoder=()=>{try{const p=localStorage.getItem('pulso-roupa');if(PODERES.some(q=>q.id===p))return p}catch{/* The first. */}return PODERES.find(q=>conta.tem('poder',q.id))?.id??'corda'}
  const chama=mudaNick({hold:nada,diz}),suits=PODERES
  const salvo=mundo({so:true,carro:id=>J().chamaVeiculo(id),heroes:gente,suits,still:nada,palavra:sala(),porta:chave,quem:eu,poder:meuPoder,troca:id=>J().vira(id),arruma:nada,abreNick:()=>chama.open(),diz,som:n=>J()?.bipa(n==='nao'?'alerta':n==='compra'?'descobre':'bip'),
    veste(id){const q=roupasDe(eu()).find(r=>r.id===id);if(!q||!pode(eu(),q))return null;const r=escolher(eu(),id);if(r)J().vira(eu());return r},
    roupas:h=>roupasDe(h).map(r=>({id:r.id,name:r.name,aberta:pode(h,r),usando:h===eu()&&roupaDe(h).id===r.id,premio:aberta(r)?'':PREMIOS[r.premio],falta:aberta(r)&&!comPoder(r)?'Precisa do poder '+(suits.find(s=>s.id===r.poder)?.name??''):''}))})
  const cidade=()=>{location.href='./'+location.search}
  const menu=quickMenu({botao:false,heroes:gente,suits,hold:nada,guide:cidade,
    state:()=>({conta:salvo.resumo(meuPoder()),meu:id=>conta.tem('poder',id),nave:'Chamar a nave',capivara:'Nave pra 4',lojas:'Achar lojas',mar:'Fundo do mar',deserto:'Deserto',ninho:'Base aérea',nick:nick(),versao:quando(),online:0,hero:eu(),suit:meuPoder(),poder:suits.find(s=>s.id===meuPoder())?.name,sound:som.on,music:false,imagem:'Auto',robots:true}),
    act:{suit(id){try{localStorage.setItem('pulso-roupa',id)}catch{/* This page only. */}},elenco:()=>salvo.abreMeu('heroi'),roupa:()=>salvo.abreMeu('roupa'),extra:()=>salvo.abreMeu('extra'),mascote:()=>salvo.abreMeu('mascote'),naves:()=>salvo.abreMeu('nave'),carros:()=>salvo.abreMeu('veiculo'),conta:()=>salvo.abreConta?.(),cla:()=>salvo.abreCla?.(),nick:()=>chama.open(),som:()=>som.muda()}})
  return {loja:(aba,qual)=>salvo.abreLoja(aba,qual),folha:{abre:(la,fim)=>menu.open({...la,nao:[...(la?.nao??[]),'online','tocar','guia']},fim),fecha:()=>menu.close(),get aberta(){return menu.isOpen}}}
}
const fit=()=>{const r=Math.min(leve?.62:low?1.1:1.5,devicePixelRatio||1);renderer.setSize(Math.round(innerWidth*r),Math.round(innerHeight*r),false);if(jogo?.on)jogo.tamanho()}
fit();addEventListener('resize',fit)
// The music of the way up, and of the quiet up there.
if(!debug||q.has('musica'))songs().then(async l=>{const j=jukebox(l,{sound:{get on(){return som.on},music:true},paused:()=>!jogo?.on,moment:()=>'espaco'});j.change(await own())}).catch(e=>console.warn('Música',e))
let antes=performance.now()
quem().then(async w=>{
  const mar=veioDoMar(),teste={x:0,y:0},olhar={dx:0,dy:0},maos=debug&&!q.has('maos')?{...ui,read:()=>({...teste}),look:()=>({...olhar})}:ui
  jogo=cosmos({renderer,canvas,low,leve,toca:p=>som.toca(p),quem:w,ui:maos,palavra:sala()??'aberta',nome:()=>nick()||'Alguém',casas:daqui(),casa:{nome:'Voltar pra cidade',...casaDaqui(()=>jogo),async vira(id){armario.cast(id);return quem()},volta(){location.href='./'+location.search},...(mar&&{mar(){deixaTopo(mar);location.href='./'+location.search}}),desce(o){deixaDescer(o.id);travelTo(o.id,null,new URL('./'+location.search,location.href).href);return false}}})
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
