import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const s=readFileSync(new URL('../src/game/anonovo/index.js',import.meta.url),'utf8'),tira=n=>{const i=s.indexOf('export function '+n);return s.slice(i+7,s.indexOf('\n}\n',i)+2)}
const {hora,rumo}=new Function('const {random,min,max,sin,cos,PI,sqrt,floor}=Math;'+tira('hora')+tira('rumo')+';return {hora,rumo}')()
test('the party is on from six on the 31st until the 1st is over, and counts to midnight',()=>{
  const em=(...a)=>hora(new Date(...a))
  assert.equal(em(2026,11,31,17,59).on,false);assert.equal(em(2026,11,31,18,0).on,true);assert.equal(em(2027,0,1,23,59).on,true);assert.equal(em(2027,0,2,0,0).on,false);assert.equal(em(2026,6,1).on,false)
  assert.equal(em(2026,11,31,23,59,50).falta,10);assert.equal(em(2026,11,31,23,0).ano,2027);assert.equal(em(2027,0,1,0,0,5).ano,2027);assert.equal(em(2027,0,1,0,0,5).falta,-5)
})
test('every shape of them stays within its size',()=>{
  for(const f of ['bola','dupla','anel','chorao','coracao','estrela'])for(let i=0;i<150;i++){const p=rumo(f,i,150);assert.ok(p.every(Number.isFinite),f);assert.ok(Math.hypot(...p)<1.25,f)}
})
