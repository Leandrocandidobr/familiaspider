// The game's music: songs for going about the city, one after another, one
// for a fight and one for the boss, crossfaded as the moment changes. The
// game brings three of its own (scripts/music). A copy of the game may keep
// others in assets/, or an app in a folder on the device
// (?songs=https://name.local/): tema.mp3, tema2.mp3, tema3.mp3 and so on for
// the city, in that order, and combate.mp3 and chefe.mp3.
// The published game carries the family's two songs as well, encrypted: the
// page and its source are public, and only the door's word opens them.
import {mapName} from '../map.js'
import {chave,aberto} from '../senha.js'
import passeio from '../../art/music/passeio.mp3?url'
import combate from '../../art/music/combate.mp3?url'
import moda from '../../art/music/moda.mp3?url'
import estrada from '../../art/music/estrada.mp3?url'
import chefe from '../../art/music/chefe.mp3?url'
import jingle from '../../art/music/jingle.mp3?url'
import noite from '../../art/music/noite.mp3?url'
import natalluta from '../../art/music/natalluta.mp3?url'
import natalchefe from '../../art/music/natalchefe.mp3?url'
// Written by Leandro, each for its moment.
import voando from '../../art/music/voando.mp3?url'
import anoitecer from '../../art/music/anoitecer.mp3?url'
import monstros from '../../art/music/monstros.mp3?url'
import gigantes from '../../art/music/gigantes.mp3?url'
import uniao from '../../art/music/uniao.mp3?url'
import subindo from '../../art/music/subindo.mp3?url'
import estrelas from '../../art/music/estrelas.mp3?url'
import predios from '../../art/music/predios.mp3?url'
import telhados from '../../art/music/telhados.mp3?url'
import luar from '../../art/music/luar.mp3?url'
import briga from '../../art/music/briga.mp3?url'
import robos from '../../art/music/robos.mp3?url'
import transforma from '../../art/music/transforma.mp3?url'
import espaco from '../../art/music/espaco.mp3?url'

const MOST=12
// The game's own songs for going about, Goiânia's first in Goiânia.
const ours=()=>mapName==='goiania'?[moda,voando,telhados,estrada,predios,passeio]:[voando,predios,passeio,telhados,estrada,moda]
// All of them take turns, each once to a round. The family's first song opens
// the game; after that it waits for its turn like any other, and the round is
// dealt anew each time.
// Christmas comes round now and then, in between: never two together, and
// drawn anew each time the game is opened.
const NATAL=new Set([jingle,noite,natalluta,natalchefe]),sorte=Math.random()<.5,embaralha=l=>{const o=[...l];for(let i=o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[o[i],o[j]]=[o[j],o[i]]}return o}
const festivo=list=>{
  const [a,b]=sorte?[jingle,noite]:[noite,jingle],out=[...list]
  // After the two that open; then again farther on.
  out.splice(Math.min(2,out.length),0,a);out.splice(Math.min(6,out.length),0,b)
  return out
}
const NOSSAS=mapName==='bistro'?{combate:[natalluta,monstros,briga,combate],chefe:[natalchefe]}:{combate:[monstros,briga,combate],chefe:[chefe]}
const mixed=mine=>{
  const dele=embaralha(mine.slice(1)),nosso=mapName==='goiania'?[ours()[0],...embaralha(ours().slice(1))]:embaralha(ours()),list=mine.slice(0,1)
  for(let i=0;i<Math.max(dele.length,nosso.length);i++){if(nosso[i])list.push(nosso[i]);if(dele[i])list.push(dele[i])}
  return festivo(list)
}
// By the moment, beside the city's: the night, the giants, a change of clothes, the way up.
const MAIS={noite:[anoitecer,luar],robos:[gigantes,robos],transforma:[uniao,transforma],espaco:[subindo,espaco,estrelas]}
const folder=()=>{
  try{const at=new URL(new URLSearchParams(location.search).get('songs'));if(at.protocol==='https:'&&at.hostname.endsWith('.local'))return at.href}catch{/* The page's own. */}
  return new URL('assets/',document.baseURI).href
}
// Whether this copy of the game brings the family's songs with it.
export const trazidas=()=>songs().then(l=>l.familia.length>0)
// The two songs, opened and kept in memory: a file there plays the same in
// every browser and inside the app. The second is fetched once the first is
// in, so that nothing holds up the one the game opens with.
const trancadas=[()=>new URL('../../art/musicas/1.bin',import.meta.url),()=>new URL('../../art/musicas/2.bin',import.meta.url)]
const again=async work=>{for(let i=0;;i++)try{return await work()}catch(e){if(i>2)throw e;await new Promise(r=>setTimeout(r,700*(i+1)))}}
const abrir=i=>again(async()=>URL.createObjectURL(await aberto(trancadas[i](),'audio/mpeg')))
let primeira=null,segunda=null
if(chave()){
  primeira=abrir(0).catch(()=>null)
  segunda=primeira.then(()=>abrir(1)).catch(()=>null)
}
// Resolves once the opening song is ready to play, or will not be.
export const tocavel=()=>primeira??Promise.resolve()
export async function songs(){
  const um=await primeira
  if(um)return {...MAIS,familia:[um],cidade:mixed([um]),combate:NOSSAS.combate,chefe:NOSSAS.chefe,depois:segunda.then(dois=>dois&&{familia:[um,dois],cidade:mixed([um,dois])})}
  const at=folder()
  const has=async name=>{try{const r=await fetch(at+name,{method:'HEAD'});return r.ok&&(/^(audio|application\/octet)/.test(r.headers.get('content-type')??'')||at.includes('.local/')&&Number(r.headers.get('content-length'))>9999)?at+name:null}catch{return null}}
  const city=[]
  const first=await has('tema.mp3')
  if(first){
    city.push(first)
    for(let i=2;i<=MOST;i++){const next=await has(`tema${i}.mp3`);if(!next)break;city.push(next)}
  }
  const [a,b]=first?await Promise.all([has('combate.mp3'),has('chefe.mp3')]):[]
  return {...MAIS,familia:city,cidade:mixed(city),combate:a?[a]:NOSSAS.combate,chefe:b?[b]:NOSSAS.chefe}
}
// The game's own, for when nothing else will play.
const OURS={cidade:passeio,combate,chefe,noite:anoitecer,robos,transforma,espaco}
// The family's song opens the game loud, for two minutes of play, then
// comes down to where the game's own sounds are over it.
const OPENING={level:.74,time:120,down:10}
const LEVEL={cidade:.32,combate:.34,chefe:.38,noite:.27,robos:.38,transforma:.46,espaco:.26}
const CALMAS=new Set(['cidade','noite','espaco']),UMA=new Set(['transforma'])
// moment(): 'cidade', 'noite', 'combate', 'chefe', 'robos', 'transforma' or 'espaco'.
// fala(): somebody is speaking over the radio, and the song comes down for them.
const NOMES=['cidade','combate','chefe','noite','robos','transforma','espaco']
export function jukebox(lists,{sound,paused,moment,fala=()=>false}){
  const decks={}
  for(const name of NOMES){
    const list=lists[name]?.length?lists[name]:[OURS[name]],a=new Audio();a.preload=name==='cidade'?'auto':'none';a.volume=0
    const deck=decks[name]={a,list:[...list],at:0,v:0}
    a.src=list[0];a.loop=list.length===1
    const next=()=>{deck.at=(deck.at+1)%deck.list.length;a.src=deck.list[deck.at];if(deck.v>.01)a.play().catch(()=>{})}
    a.addEventListener('ended',next)
    // One that will not play is passed over.
    a.addEventListener('error',()=>{if(deck.list.length>1){deck.list.splice(deck.at,1);deck.at=Math.max(-1,deck.at-1);next()}
      else if(deck.list[0]!==OURS[name]){deck.list=[OURS[name]];deck.at=0;a.loop=true;a.src=OURS[name];if(deck.v>.01)a.play().catch(()=>{})}})
  }
  // A phone lets a song start only from a touch, each song its own: the
  // first touch opens all three.
  const wake=()=>{for(const name of ['cidade','combate','chefe']){const {a}=decks[name];if(a.paused)a.play().then(()=>{if(decks[name].v===0&&name!==now)a.pause()}).catch(()=>{})}}
  for(const type of ['pointerup','keydown','touchend'])addEventListener(type,wake,{once:true,capture:true})
  let last=performance.now(),now=moment()==='espaco'?'espaco':'cidade',hold=0,played=0
  function step(){
    const t=performance.now(),dt=Math.min(.25,(t-last)/1000);last=t
    const on=sound.on&&sound.music&&!document.hidden,quiet=(paused()?.4:1)*(fala()?.42:1),want=moment()
    // A fight's song stays a moment after the last robot falls.
    // (Between two quiet ones there is no hurry: dusk comes and goes.)
    if(want===now)hold=CALMAS.has(want)?CALMAS.has(now)?6:0:UMA.has(want)?.1:3.5
    else if(CALMAS.has(now)&&!CALMAS.has(want)||['chefe','robos','transforma'].includes(want)||(hold-=dt)<=0){const d=decks[want];now=want;hold=CALMAS.has(want)?6:UMA.has(want)?.1:3.5;
      // Another of its songs each time, from the top.
      if(!CALMAS.has(want)){if(d.list.length>1&&d.v===0&&d.foi){d.at=(d.at+1)%d.list.length;d.a.src=d.list[d.at]}else if(d.a.readyState)d.a.currentTime=0;d.foi=true}}
    if(on&&now==='cidade'&&!decks.cidade.a.paused)played+=dt
    const loud=lists.familia?.length?Math.max(0,Math.min(1,(OPENING.time+OPENING.down-played)/OPENING.down)):0
    for(const name in decks){
      const d=decks[name],full=name==='cidade'?LEVEL.cidade+(OPENING.level-LEVEL.cidade)*loud:LEVEL[name],level=on&&name===now?full*quiet:0
      d.v+=(level-d.v)*Math.min(1,dt*(level>d.v?2.6:1.9));if(level===0&&d.v<.008)d.v=0
      d.a.volume=Math.min(1,d.v)
      if(level>0&&d.a.paused)d.a.play().catch(()=>{})
      else if(d.v===0&&!d.a.paused)d.a.pause()
    }
  }
  // Songs picked on this device join the ones already there.
  function change(own){
    for(const name in decks){
      const d=decks[name],mine=own[name],nossas=lists[name]?.length?lists[name]:[OURS[name]],list=!mine?[...nossas]:name==='cidade'?mixed([...lists.familia??[],...mine]):[...mine,...nossas]
      if(list.join()===d.list.join())continue
      const going=!d.a.paused
      d.list.splice(0,d.list.length,...list);d.at=0;d.a.src=list[0];d.a.loop=list.length===1
      if(going)d.a.play().catch(()=>{})
    }
  }
  // The rest of the family's songs, come after the first began: the one
  // playing goes on.
  lists.depois?.then(more=>{
    if(!more)return
    lists.familia=more.familia;lists.cidade=more.cidade
    const d=decks.cidade,on=d.list[d.at],list=[...more.cidade,...d.list.filter(u=>!more.cidade.includes(u))]
    d.list.splice(0,d.list.length,...list);d.at=Math.max(0,list.indexOf(on));d.a.loop=false
  })
  setInterval(step,60)
  // A Christmas song at once, whatever was on; then the round goes on.
  function festa(){
    const d=decks.cidade;d.list.splice(d.at+1,0,jingle);d.at++;d.a.loop=false;d.a.src=jingle
    now='cidade';hold=0;d.a.play().catch(()=>{})
  }
  return {change,festa,
    // While a Christmas song is heard, it snows (weather.js).
    get natal(){const d=decks[now];return !d.a.paused&&NATAL.has(d.list[d.at])},decks,get now(){return now}}
}
