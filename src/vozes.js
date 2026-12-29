// The recorded voices: one file to whoever speaks (art/vozes, put together by
// scripts/vozes/empacota.py), fetched when they first open their mouth. Those
// of the city's heads and villains, and of President Strike.
const arquivos=import.meta.glob('../art/vozes/*.bin',{eager:true,query:'?url',import:'default'}),url=q=>arquivos['../art/vozes/'+q+'.bin']
import indice from '../art/vozes/indice.json'
const abertos=new Map(),prontas=new Map(),CABEM=26
export const tem=q=>!!url(q)
export function carrega(q){
  if(!tem(q))return Promise.reject(Error('Sem voz: '+q))
  if(!abertos.has(q))abertos.set(q,fetch(url(q)).then(r=>{if(!r.ok)throw Error('Voz '+r.status);return r.arrayBuffer()}).then(b=>{const n=new Int32Array(b,0,1)[0];return {J:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,base:4+n}}).catch(e=>{abertos.delete(q);throw e}))
  return abertos.get(q)
}
const igual=(a,b)=>a.replace(/\s+/g,' ').trim()===b.replace(/\s+/g,' ').trim()
// Which recording a text is, as the game writes it: the same words, or what
// the script says stands for them (a hero's name changes, the voice does not).
export const qual=(J,texto)=>Object.keys(J).find(k=>{const [,,,t,de]=J[k];if(!de)return igual(t,texto);if(igual(t,texto))return true;const r=/^\/(.*)\/$/.exec(de);return r?new RegExp(r[1]).test(texto):texto.includes(de)})??null
// Who of the city says a text, wherever it is shown: {q, id} or null.
const JA=indice.map(([q,id,t,de])=>{const r=de&&/^\/(.*)\/$/.exec(de);return {q,id,t,de,r:r&&new RegExp(r[1])}})
// A name in front of the words ("Magnetão: …") is not part of what is said.
export function acha(texto,quem=null){
  for(const o of JA)if((!quem||o.q===quem)&&(igual(o.t,texto)||(o.r?o.r.test(texto):!!o.de&&texto.includes(o.de))))return o
  const so=texto.replace(/^[^:!?.]{2,24}: /,'');return so===texto?null:acha(so,quem)
}
// One phrase, ready to be played through `ac`; the latest few are kept.
export async function clipe(ac,q,id){
  const k=q+'/'+id;if(prontas.has(k)){const v=prontas.get(k);prontas.delete(k);prontas.set(k,v);return v}
  const {J,b,base}=await carrega(q),l=J[id];if(!l)return null
  const v=ac.decodeAudioData(b.slice(base+l[0],base+l[0]+l[1]));prontas.set(k,v);v.catch(()=>prontas.delete(k));if(prontas.size>CABEM)prontas.delete(prontas.keys().next().value);return v
}
