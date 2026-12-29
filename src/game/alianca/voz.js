// A voice for what is said, for whoever cannot read yet: the one recorded for
// it (vozes.js), and for what was not recorded the telephone's own, in
// Portuguese. In the app that is asked of Android (window.Voz, Jogo.java); in
// a browser, of the browser. Where there is none, or it is turned off, small
// notes go with the words instead (radio.js).
import {DADOS} from './falantes.js'
import {acha,carrega,clipe} from '../../vozes.js'
const CHAVE='familia-voz',s=typeof speechSynthesis==='undefined'?null:speechSynthesis
let ligada=true;try{ligada=localStorage.getItem(CHAVE)!=='nao'}catch{/* On. */}
let vozes=[],vez=0,agora=null,saida=null,ultimo='',quando=-1e9
const pega=()=>{vozes=(s?.getVoices?.()??[]).filter(v=>/^pt/i.test(v.lang)).sort((a,b)=>nota(b)-nota(a))}
// Brazil's before Portugal's; the better ones a device has before the rest.
const nota=v=>(/BR/i.test(v.lang)?10:0)+(/google|natural|enhanced|premium|luciana|francisca/i.test(v.name)?3:0)+(v.localService?1:0)
const deHomem=v=>/daniel|felipe|antonio|ant[oô]nio|ricardo|male|homem|-ptd|-afs-?m/i.test(v.name)&&!/female/i.test(v.name)
if(s){pega();s.addEventListener?.('voiceschanged',pega)}
const doApp=()=>{const v=globalThis.Voz;try{return v?.tem?.()?v:null}catch{return null}}
const limpa=t=>t.replace(/TherezinhaX/g,'Terezinha Xis').replace(/Higinex/g,'Higinéks').replace(/\bQG\b/g,'quê gê').replace(/Bzzz+/gi,'Bzz').replace(/[“”"]/g,'')
// A recording, through the game's own sound: true once it has been said, null
// if it could not be, false where there is nothing to be heard.
function toca(g,n){
  return new Promise(ok=>{
    let s=null,t=0,ouve=false;const fim=r=>{if(agora?.n===n)agora=null;clearTimeout(t);try{if(s){s.onended=null;s.stop()}}catch{/* Over. */}ok(r)}
    agora={n,fim};saida?.((ac,out)=>{ouve=true;clipe(ac,g.q,g.id).then(b=>{if(agora?.n!==n)return;if(!b)return fim(null);clearTimeout(t);s=ac.createBufferSource();s.buffer=b;s.connect(out);s.onended=()=>fim(true);s.start();t=setTimeout(()=>fim(true),1000*b.duration+500)}).catch(()=>{if(agora?.n===n)fim(null)})})
    if(ouve)t=setTimeout(()=>fim(null),4000);else fim(false)
  })
}
export const voz={
  get ligada(){return ligada},get tem(){return !!saida||!!doApp()||vozes.length>0},
  // `f`: how the game lets a sound out, f((ac,out)=>{…}).
  poeSaida(f){saida=f},
  // The voices of those who are about to speak, brought before they do.
  prepara(quem){for(const q of quem)carrega(q).catch(()=>{/* When they speak, then. */})},
  // What is written on the picture, said by whoever it is of, if it was
  // recorded; the same words again and again are said once.
  recado(texto){
    if(!ligada||!texto)return null;const g=acha(texto);if(!g)return null;const t=performance.now();if(texto===ultimo&&t-quando<9000)return null
    ultimo=texto;quando=t;voz.cala();return toca(g,++vez)
  },
  liga(on){ligada=on;try{localStorage.setItem(CHAVE,on?'sim':'nao')}catch{/* This page only. */}if(!on)voz.cala()},
  // Says it; answers when it has been said, or at once with false.
  fala(quem,texto){
    voz.cala();if(!ligada)return Promise.resolve(false)
    const g=saida&&acha(texto,quem);if(g){const n=++vez;return toca(g,n).then(r=>r===null&&vez===n?voz.aparelho(quem,texto):!!r)}
    return voz.aparelho(quem,texto)
  },
  // By the telephone's own voice.
  aparelho(quem,texto){
    const d=DADOS[quem]??{tom:1,passo:1},n=++vez,app=doApp()
    return new Promise(ok=>{
      const fim=r=>{if(agora?.n===n)agora=null;clearTimeout(t);ok(r)},t=setTimeout(()=>fim(true),2500+texto.length*130)
      agora={n,fim}
      if(app){globalThis.vozFim=k=>{if(+k===n)fim(true)};try{app.fala(limpa(texto),d.tom,d.passo,n)}catch{fim(false)}return}
      if(!s||!vozes.length)return fim(false)
      const u=new SpeechSynthesisUtterance(limpa(texto));u.lang='pt-BR';u.voice=(d.homem?vozes.find(deHomem):vozes.find(v=>!deHomem(v)))??vozes[0];u.pitch=d.tom;u.rate=d.passo;u.volume=1;u.onend=()=>fim(true);u.onerror=()=>fim(false);s.speak(u)
    })
  },
  cala(){const a=agora;agora=null;vez++;try{doApp()?.cala?.();s?.cancel?.()}catch{/* Nothing was being said. */}a?.fim(true)}
}
