// Who says what in President Strike, and when: one at a time to a mouth, not
// too many at once, the one over all of it first. Recorded (src/vozes.js);
// where a voice is missing, the telephone's own.
import {PRESIDENTES,LOCUTOR,limpa,TOM} from './roteiro.js'
import {clipe,carrega,tem} from '../vozes.js'
const {min,max,random,floor}=Math
export const TIPOS={comeca:'Vamos lá!',viu:'Olha o inimigo!',cobre:'Me cobre!',joga:'Olha a bomba!',planta:'Plantei!',limpa:'Tô limpando!',testa:'Na testa!',pinta:'Pintei!',pintado:'Me pintaram!',vence:'Ganhamos!',perde:'Perdemos',recarrega:'Recarregando',valeu:'Valeu!',menu:'Quem sou eu'}

export function vozes({sons}){
  let mostra=()=>{},vez=0,ate=0,loc=null,fila=[],ultimas=new Map(),falando=new Set(),alto=1
  const calado=new Map(),agora=()=>performance.now()/1000
  const id=(L,k,i)=>L[k].length>1?k+i:k
  function telefone(quem,texto){ // no recording: as the device can
    const s=globalThis.speechSynthesis;if(!s||!sons.ligado)return;const u=new SpeechSynthesisUtterance(texto),[p,r]=TOM[quem]??[1,1,1];u.lang='pt-BR';u.pitch=max(.1,p);u.rate=r;u.volume=.8*sons.volume;const v=s.getVoices().find(v=>/pt[-_]BR/i.test(v.lang));if(v)u.voice=v;s.speak(u)
  }
  async function toca(quem,k,texto,{onde=null,vol=1,locutor=false}={}){
    const ac=sons.ac;if(!ac||!sons.ligado)return 0
    if(!tem(quem)){telefone(quem,texto);return 1.6}
    const minha=vez;try{
      const b=await clipe(ac,quem,k);if(minha!==vez||!sons.ligado)return 0;if(!b){telefone(quem,texto);return 1.4}
      const o=sons.saida(onde,34,locutor?.22:onde?.12:0);if(!o)return 0
      const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=vol*alto;s.connect(g).connect(o);s.start();const q={s,g};falando.add(q);s.onended=()=>{falando.delete(q);o.disconnect?.()};return b.duration
    }catch{return 0}
  }
  // A president's words of one sort: said, and written over the radio.
  function diz(p,tipo,{onde=null,em=0,forca=false,i=null}={}){
    if(!p)return;const L=PRESIDENTES[p.heroi];if(!L?.[tipo])return;const t=agora()+em
    if(!forca&&(falando.size>1||(calado.get(p.id)??0)>t||ate>t+.4))return
    let n=i??floor(random()*L[tipo].length);const c=p.heroi+tipo;if(i==null&&L[tipo].length>1&&ultimas.get(c)===n)n=(n+1)%L[tipo].length;ultimas.set(c,n);const texto=limpa(L[tipo][n]);calado.set(p.id,t+(forca?3:6.5));if(!forca)ate=t+1.6
    const vai=()=>{if(onde&&sons.longe?.(onde,34))return;mostra(p,texto);toca(p.heroi,id(L,tipo,n),texto,{onde,vol:onde?1.35:1})};const m=vez;em>0?setTimeout(()=>{if(m===vez)vai()},em*1000):vai();return texto
  }
  // The voice over all of it: one after another, the stale ones forgotten.
  function locutor(k,{em=0}={}){if(!k||!LOCUTOR[k])return;fila.push({k,t:agora()+em});if(!loc)proxima()}
  function proxima(){
    clearTimeout(loc);loc=null;fila=fila.filter(f=>agora()-f.t<3.2).sort((a,b)=>a.t-b.t);const f=fila[0];if(!f)return;const falta=f.t-agora();if(falta>.02){loc=setTimeout(proxima,falta*1000);return}
    fila.shift();const m=vez;loc=setTimeout(()=>{},9e8);toca('locutor',f.k,limpa(LOCUTOR[f.k][0]),{locutor:true,vol:1.1}).then(d=>{if(m!==vez)return;loc=setTimeout(proxima,(d||.4)*1000+120)})
  }
  return {
    diz,locutor,quando(f){mostra=f},
    // At the cover: a president says who they are.
    apresenta(heroi){for(const q of falando)try{q.s.stop()}catch{/* Over already. */}const L=PRESIDENTES[heroi];if(L)toca(heroi,id(L,'menu',0),limpa(L.menu[0]))},
    frases(heroi){const L=PRESIDENTES[heroi]??{};return Object.keys(TIPOS).filter(k=>L[k]).flatMap(k=>L[k].map((x,i)=>({tipo:k,i,texto:limpa(x)})))},
    // So that the first words do not come late.
    prepara(quem){return quem.reduce((p,q)=>p.then(()=>tem(q)?carrega(q).then(()=>{},()=>{}):0),Promise.resolve())},
    cala(){vez++;fila=[];clearTimeout(loc);loc=null;ate=0;calado.clear();for(const q of falando)try{q.s.stop()}catch{/* Over already. */}falando.clear();globalThis.speechSynthesis?.cancel?.()},
    volume(v){alto=min(1.5,max(0,v))}
  }
}
