// The files of a hero: their bodies, the drawings on them, and the movements
// they all share. Fetched once, and more bodies as they are put on.
import * as T from 'three'
import {le} from './malha.js'
import {abre} from './clipes.js'
import {shadowCode} from '../render/shadows.js'
const arquivos=import.meta.glob('../../art/herois/*.{bin,webp}',{eager:true,query:'?url',import:'default'}),url=n=>arquivos['../../art/herois/'+n]
export const tem=n=>!!url(n+'.bin')
const guarda=new Map(),corpos=new Map()
const bin=n=>{if(!guarda.has(n))guarda.set(n,fetch(url(n)).then(r=>{if(!r.ok)throw Error(n+' '+r.status);return r.arrayBuffer()}).catch(e=>{guarda.delete(n);throw e}));return guarda.get(n)}
const desenho=n=>url(n)?new T.TextureLoader().loadAsync(url(n)).then(t=>{t.name=n;return t}):Promise.resolve(null)
let movimentos=null
async function corpo(id){
  if(corpos.has(id))return corpos.get(id)
  const [b,cor,relevo,pele]=await Promise.all([bin(id+'.bin'),desenho(id+'-cor.webp'),desenho(id+'-relevo.webp'),desenho(id+'-pele.webp')])
  if(!corpos.has(id)){const d=le(b);guarda.delete(id+'.bin');corpos.set(id,{...d,mapas:{cor,relevo,pele}})}
  return corpos.get(id)
}
export async function pacote(ids){
  movimentos??=bin('movimentos.bin').then(abre)
  const [clipes]=await Promise.all([movimentos,...ids.map(corpo)])
  return {clipes,corpos,sombra:shadowCode,busca:id=>corpo(id).then(()=>true).catch(e=>{console.warn('Corpo',id,e);return false})}
}
