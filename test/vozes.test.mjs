import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {PRESIDENTES,LOCUTOR,limpa} from '../src/ps/roteiro.js'
import {GENTE} from '../src/ps/elenco.js'

// The recorded voices (art/vozes): int32 n; JSON {id:[at,bytes,seconds,text,shown]}; the mp3s.
const pasta=new URL('../art/vozes/',import.meta.url)
const le=q=>{const b=readFileSync(new URL(q+'.bin',pasta)),n=b.readInt32LE(0);return {falas:JSON.parse(b.subarray(4,4+n).toString()),som:b.subarray(4+n)}}
const mp3=(b,at)=>b[at]===0xff&&(b[at+1]&0xe0)===0xe0

test('every recording is whole, and is an mp3',()=>{
  for(const f of readdirSync(pasta).filter(f=>f.endsWith('.bin'))){
    const {falas,som}=le(f.slice(0,-4));let fim=0
    for(const [id,[em,bytes,s]] of Object.entries(falas)){assert.equal(em,fim,f+' '+id);assert.ok(mp3(som,em),f+' '+id);assert.ok(s>.2&&s<14,f+' '+id+' '+s);fim=em+bytes}
    assert.equal(fim,som.length,f)
  }
})
test('each president has every line of the script recorded, word for word, and so has the announcer',()=>{
  const confere=(q,roteiro)=>{const {falas}=le(q);for(const [k,L] of Object.entries(roteiro))L.forEach((t,i)=>{const v=falas[L.length>1?k+i:k];assert.ok(v,q+' '+k+i);assert.equal(limpa(v[3]),limpa(t),q+' '+k+i)})}
  for(const g of GENTE){assert.ok(PRESIDENTES[g.id],g.id);confere(g.id,PRESIDENTES[g.id])}
  confere('locutor',LOCUTOR)
})
test('what is said in the city is found by its text, and nobody else answers for it',()=>{
  const indice=JSON.parse(readFileSync(new URL('indice.json',pasta),'utf8'));assert.ok(indice.length>70)
  for(const [q,id,texto] of indice){const v=le(q).falas[id];assert.ok(v,q+' '+id);assert.equal(v[3],texto)}
})
test('a villain says who he is in his own recorded voice, with his name written in front of it',()=>{
  const indice=JSON.parse(readFileSync(new URL('indice.json',pasta),'utf8')),fonte=readFileSync(new URL('../src/game/brawl/invasores.js',import.meta.url),'utf8')
  const vozes=readFileSync(new URL('../src/vozes.js',import.meta.url),'utf8');assert.match(vozes,/const so=texto\.replace\(/)
  const viloes=[...fonte.matchAll(/^ {2}(\w+):\{nome:'([^']+)',hp:\d+,.*?diz:'([^']+)'(?:,cai:'[^']+')?\}/gm)];assert.equal(viloes.length,10)
  for(const [,q,nome,diz] of viloes){
    assert.match(nome+': '+diz,/^[^:!?.]{2,24}: /)
    assert.ok(indice.some(([de,,t,mostra])=>de===q&&(t===diz||mostra===diz)),q+': '+diz)
  }
})
