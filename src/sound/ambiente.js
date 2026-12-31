// What a place sounds like: the street, a lake, the beach, under the sea,
// the woods of another world. Recordings (art/ambiente, all CC0), each brought
// when it is first heard and let go when it no longer is; they go round and
// round, the end of one turn under the start of the next.
const URLS=import.meta.glob('../../art/ambiente/*.mp3',{eager:true,query:'?url',import:'default'})
const EMENDA=2.4,onde=n=>URLS[`../../art/ambiente/${n}.mp3`]
export const AMBIENTES=Object.keys(URLS).map(k=>k.split('/').pop().slice(0,-4))
const guardados=new Map()
function pede(ac,n){
  let g=guardados.get(n);if(!g){g={b:null};guardados.set(n,g);g.vem=fetch(onde(n)).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(a=>ac.decodeAudioData(a)).then(b=>{g.b=b}).catch(()=>{setTimeout(()=>{if(guardados.get(n)===g)guardados.delete(n)},20000)})}
  return g.b
}
// `quais`: {name: how loud, 0 to 1}. `toca(f)` hands over the game's own
// sound, f(context, output); nothing is heard, nor fetched, where it does not.
export function ambiente(){
  const vozes=new Map();let saida=null,espera=0
  const larga=v=>{for(const s of v.fontes)try{s.stop()}catch{/* Over. */}v.g.disconnect()}
  function volta(ac,v,b){const s=ac.createBufferSource(),g=ac.createGain(),t=Math.max(ac.currentTime+.02,v.ate-EMENDA),fim=t+b.duration;s.buffer=b;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+EMENDA);g.gain.setValueAtTime(1,fim-EMENDA);g.gain.linearRampToValueAtTime(0,fim);s.connect(g).connect(v.g);s.start(t);v.fontes.push(s);s.onended=()=>{g.disconnect();v.fontes=v.fontes.filter(x=>x!==s)};v.ate=fim}
  function passo(ac,out,quais,dt){
    if(saida!==out){for(const v of vozes.values())larga(v);vozes.clear();saida=out}
    if((espera-=dt)>0)return;espera=.25;const t=ac.currentTime
    for(const n in quais)if(quais[n]>.01&&!vozes.has(n)&&onde(n)){const b=pede(ac,n);if(!b)continue;const g=ac.createGain();g.gain.value=0;g.connect(out);vozes.set(n,{g,fontes:[],ate:0,quieto:0})}
    for(const [n,v] of vozes){const x=Math.min(1,Math.max(0,quais[n]??0));v.g.gain.setTargetAtTime(x,t,.9);v.quieto=x>.01?0:v.quieto+.25;if(v.quieto>6){larga(v);vozes.delete(n);continue}const b=guardados.get(n)?.b;if(b&&v.ate-t<EMENDA+1)volta(ac,v,b)}
    // Two of them at most are kept for a place one may be back in soon.
    if(guardados.size>4)for(const [n,g] of guardados)if(g.b&&!vozes.has(n)){guardados.delete(n);break}
  }
  return {passo:(toca,quais,dt=.016)=>toca?.((ac,out)=>passo(ac,out,quais,dt)),cala(){for(const v of vozes.values())larga(v);vozes.clear()},get soam(){return [...vozes].map(([n,v])=>[n,+v.g.gain.value.toFixed(2),v.fontes.length])}}
}
// The one there is: from the city to the sky, what is left fades as what comes rises.
export const lugar=ambiente()
