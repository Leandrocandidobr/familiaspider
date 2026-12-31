// President Strike 1.6: a game of its own, on a page of its own (ps.html),
// entered from the city's headquarters. No superpowers here: feet, aim and
// paint. This page opens the door, shows the cover and runs the matches.
import {chave,sala} from '../senha.js'
import {conta} from '../mundo/conta.js'
import * as T from 'three'
import './ps.css'
import {nick} from '../nick.js'
import {cadencia} from '../cadencia.js'
import {leve as baixa} from '../leve.js'
import {opcoes} from './controles.js'
import {sons as facaSons} from './som.js'
import {vozes as facaVozes} from './vozes.js'
import {jogada} from './jogada.js'
import {capa} from './capa.js'
import {rede,eCodigo} from './rede.js'
const {min,max}=Math,q=new URLSearchParams(location.search),debug=q.has('debug')
// What a match pays goes to the account of whoever plays (mundo/).
conta.comeca({porta:chave,nick})
// The city, as this page was entered: with the same address, but for what is
// ours. In the app it goes by its name, as there is no host to know which it is.
const cidade=()=>{const u=new URL(globalThis.Casa?'index.html':'./',location.href);for(const [k,v] of q)if(!['ps','mapa','modo','debug','nivel','time','heroi'].includes(k))u.searchParams.set(k,v);if(debug)u.searchParams.set('debug','');return u.href}
// Where an invitation leads: the site, also from within the app or a computer at home.
const SITE='https://leandrocandidobr.github.io/familiaspider/',local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)
const convite=id=>new URL('ps.html?ps='+id,local&&debug?location.href:/(^|\.)github\.io$|workers\.dev$/.test(location.hostname)?location.href:SITE).href.replace(/&.*/,'')

const canvas=document.getElementById('ps'),palco=document.createElement('div');palco.className='ps-palco';document.body.append(palco)
// Baixa, as chosen in the city or for it (leve.js), is a smaller picture here.
const op=opcoes(),fraco=baixa||(navigator.deviceMemory??8)<=4||(navigator.hardwareConcurrency??8)<=4,low=()=>op.baixa||fraco
const sons=facaSons(),vozes=facaVozes({sons})
let r=null,leve=null,jogo=null,raf=0,antes=0,razao=1
function pinta(){
  if(r&&leve===low())return r;r?.dispose();leve=low()
  r=new T.WebGLRenderer({canvas,antialias:!leve,powerPreference:'high-performance',stencil:false});r.autoClear=false;r.outputColorSpace=T.LinearSRGBColorSpace;r.setClearColor(0x0b0f0a,1);return r
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(jogo)location.reload()})

// --- How sharp: as much as keeps the beat of the screen --------------------------------------
const teto=()=>min(baixa?1.15:leve?1.5:2,devicePixelRatio||1),piso=()=>min(teto(),baixa?.55:leve?.7:.85),ritmo=cadencia()
const M={t:0,n:0,bom:0}
function mede(){const w=innerWidth,h=innerHeight;if(!r)return;razao=max(piso(),min(teto(),razao));r.setPixelRatio(razao);r.setSize(w,h,false)}
function regula(dt){
  M.t+=dt;M.n++;if(M.t<.8)return;const ms=1000*M.t/M.n;M.t=M.n=0
  if(ritmo.presa)return;if(ms>18.6&&razao>piso()){razao*=max(.78,min(.94,17/ms));M.bom=0;mede()}else if(ms<17.3&&razao<teto()){if(++M.bom>7){M.bom=0;razao*=1.09;mede()}}else M.bom=0
}
addEventListener('resize',()=>{mede();ritmo.zera()})

function quadro(agora){
  raf=requestAnimationFrame(quadro);if(!jogo||document.hidden)return;if(!ritmo.pode(agora))return
  const s=(agora-antes)/1000,dt=min(.1,max(.001,s));antes=agora;const t0=performance.now();jogo.passo(dt);jogo.desenha();if(s<.25)regula(s);ritmo.fez(agora,s,performance.now()-t0,razao<=piso()*1.02)
}
function solta(){cancelAnimationFrame(raf);raf=0;jogo?.fim();jogo=null;sons.ambiente(null);document.body.dataset.jogo=''}

// --- The family, on their own phones -----------------------------------------------------------
const R=rede({palavra:sala()??'aberta',nome:()=>nick()||'Alguém',casas:local&&q.get('linha')?[q.get('linha')]:undefined,ao:{
  salas(){C.salas([...R.salas.values()])},sala(){C.mudouSala()},
  comeca(e){comeca(e)},volta(){solta();C.mostra('sala')},
  aviso(t){if(jogo)jogo.D.radio(null,t,{sinal:false});else C.recado(t)},
  sinal(on){if(jogo)jogo.D.aviso(on?'De volta!':'Sem sinal',on?'':'Esperando quem abriu a sala',{tempo:on?1.5:9})},
  fala(p,tipo,i){vozes.diz(p,tipo,{i,forca:true,onde:p.c})},
  caiu(t,denovo){solta();C.erro(t);R.ouveSalas();if(denovo)setTimeout(()=>{if(!jogo&&C.tela==='menu')bate(denovo)},900)}
}})
const PORQUE={ninguem:'Essa sala já fechou. Peça outro convite.',cheia:'A sala está cheia.',versao:'Os jogos estão em versões diferentes. Atualize os dois e tente de novo.',rede:'Não deu pra conectar. Confere a internet.'}
async function bate(id){
  C.esperando('Entrando na sala…');const e=C.escolha,r=await R.bate(id,{time:e.time,heroi:e.heroi[e.time]})
  if(r===true)C.mostra('sala');else if(r!==false)C.erro(PORQUE[r]??PORQUE.rede)
}
async function manda(como){
  const u=convite(R.sala),t='Bora de President Strike? Entra na minha sala: '+u
  if(como==='copia'){try{await navigator.clipboard.writeText(u);return true}catch{return false}}
  if(globalThis.Casa?.manda){globalThis.Casa.manda(t);return true}
  if(navigator.share&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({text:'Bora de President Strike? Entra na minha sala:',url:u});return true}catch(e){if(e?.name==='AbortError')return false}
  open('https://wa.me/?text='+encodeURIComponent(t),'_blank','noopener');return true
}

// --- From the cover into a match, and back ----------------------------------------------------
let ultima=null
async function comeca(escolha){
  ultima=escolha;solta();const junto=R.sala?R:null;if(!junto)R.calaSalas();C.carrega(0,escolha.mapa);sons.musica(false);sons.ambiente(null);pinta();razao=min(teto(),leve?1.1:1.6);mede()
  const minha=ultima;try{
    await new Promise(f=>setTimeout(f,30))
    const j=await jogada({r,palco,op,sons,vozes,escolha:{...escolha,id:R.id,nome:nick()||'Você'},low:leve,rede:junto,progresso:(k,t)=>{if(ultima===minha)C.carrega(k,escolha.mapa,t)},ao:{fim:d=>{conta.fez(d.ganhou?'ps:ganhou':'ps:jogou');C.fim(d)},pausa:on=>{C.pausa(on);if(on)sons.toca('clique')}}})
    if(ultima!==minha||junto&&!R.sala){j.fim();return}jogo=j
  }catch(e){if(ultima!==minha)return;console.error(e);if(junto)R.larga();C.erro(junto?'Não deu pra entrar na partida. Tenta de novo.':'Não deu pra abrir o mapa. Confere a internet e tenta de novo.');R.ouveSalas();return}
  C.esconde();document.body.dataset.jogo='1';sons.ambiente(escolha.mapa);antes=performance.now();ritmo.zera();if(!raf)raf=requestAnimationFrame(quadro)
  vozes.prepara(['locutor',...jogo.G.jogadores.map(p=>p.heroi)]);if(debug)globalThis.PS=Object.assign(globalThis.PS??{},{jogo,r,sons,vozes,op,R});document.body.dataset.pronto='1'
}
function praMenu(){ultima=null;solta();R.larga();C.mostra('menu');sons.musica(true);R.ouveSalas()}
const C=capa({palco,op,sons,vozes,apelido:()=>nick()||'Você',ao:{
  comeca,continua:()=>jogo?.pausa(false),
  denovo(){if(R.sala){if(R.dono)comeca(R.comeca())}else comeca(ultima)},
  sai:praMenu,cidade(){const t=R.sala?350:30;solta();R.larga();setTimeout(()=>{location.href=cidade()},t)},
  // The room, as the menus show it.
  sala(){if(!R.sala||!R.escolha)return null;const g=[...R.gente.values()],m=g.find(o=>o.id===(R.dono?R.id:R.mestre));return {...R.escolha,id:R.sala,dono:R.dono,nome:m?.nome??'Alguém',jogando:!R.dono&&R.jogando,gente:g.map(o=>({...o,eu:o.id===R.id,dono:o===m}))}},
  async abreSala(e){C.esperando('Abrindo a sala…');const id=await R.abre(e);if(id)C.mostra('sala');else C.erro(PORQUE.rede)},
  // With the match under way: whoever comes takes the place of a bot.
  async chama(){if(!R.sala&&jogo){const p=jogo.eu;C.recado('Abrindo a sala…');const id=await R.abre({mapa:ultima.mapa,modo:ultima.modo,nivel:ultima.nivel,time:p.time,heroi:p.heroi},jogo.G);if(!id){C.recado(PORQUE.rede,true);return}jogo?.conecta(R)}if(R.sala)C.mostra('sala',true)},
  bate,convida:manda,quero:(t,h)=>R.quero(t,h),larga(){R.larga();R.ouveSalas()},
  comecaSala(){const e=R.comeca();if(e)comeca(e)},entraJa(){const e=R.vai();if(e)comeca(e)},praSala(){solta();R.paraSala();C.mostra('sala')}
}})
addEventListener('pointerdown',()=>{const era=sons.ac;sons.abre();if(!era&&sons.ac&&!jogo&&C.aberta)sons.musica(true)},{capture:true})
addEventListener('keydown',()=>{const era=sons.ac;sons.abre();if(!era&&sons.ac&&!jogo&&C.aberta)sons.musica(true)},{capture:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden){sons.dorme();if(jogo&&!R.sala)jogo.pausa(true)}else{sons.acorda();antes=performance.now();ritmo.zera()}})
globalThis.Casa?.comecou?.();globalThis.Casa?.roda?.()
if(debug)globalThis.PS={C,R,op,sons,vozes,comeca,solta,pinta,T}
addEventListener('pagehide',()=>R.larga())
// An invitation that comes with the game already open in the app.
globalThis.casaConvite=c=>{const o=new URLSearchParams(c),id=o.get('ps');if(eCodigo(o.get('nave'))){location.href='nave.html?app=android&'+c;return}if(eCodigo(id)&&id!==R.sala){ultima=null;solta();bate(id)}}
if(debug&&q.has('mapa'))comeca({mapa:q.get('mapa'),modo:q.get('modo')??'bomba',nivel:q.get('nivel')??'boas',time:+(q.get('time')??0),heroi:q.get('heroi')??(q.get('time')==='1'?'taok':'molusco')})
else if(eCodigo(q.get('ps')))bate(q.get('ps')).then(()=>{document.body.dataset.pronto='1'})
else{C.mostra('menu');R.ouveSalas();document.body.dataset.pronto='1'}
