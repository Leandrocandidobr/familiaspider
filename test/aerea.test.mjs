// The base that flies (src/cosmos/aerea.js): where one stands on it, and that
// what is asked for there can be done.
import test from 'node:test'
import assert from 'node:assert/strict'
import {noConves,PISTAS,ALTURA} from '../src/cosmos/aerea.js'
import {MUNDOS,RT} from '../src/cosmos/mundos.js'
import {FROTA} from '../src/cosmos/hangar.js'
import {NAVES} from '../src/cosmos/frota.js'

const N=MUNDOS.ninho
test('every kind of place is put together by one alone',async()=>{
  const {readFileSync,readdirSync}=await import('node:fs'),d=new URL('../src/cosmos/',import.meta.url),de={};for(const f of readdirSync(d).filter(f=>f.endsWith('.js'))){const s=readFileSync(new URL(f,d),'utf8');for(const m of s.matchAll(/^  (?:async )?([a-zA-Z]+)\(k\)\{/gm)){assert.ok(!de[m[1]],m[1]+' in '+f+' and '+de[m[1]]);de[m[1]]=f}}
  assert.equal(de.ninho,'conteudo.js');assert.equal(de[N.lugares[0].tipo],'aerea.js')
})
test('its decks hold: the pads, the bridges, and nothing between',()=>{
  for(const [x,z,r] of PISTAS)for(let i=0;i<8;i++)assert.ok(noConves(x+Math.sin(i)*r,z+Math.cos(i)*r),`${x},${z}`)
  for(const [x,z] of [[0,57],[0,-3],[0,-48],[-31,0],[31,0]])assert.equal(N.molda(x,z),0)
  for(const [x,z] of [[0,30],[0,-25],[60,0],[0,100],[31,99]])assert.ok(N.molda(x,z)<-1000,`${x},${z}`)
})
test('what is to be picked up there lies where it can be reached',()=>{
  for(const m of N.missoes)for(const p of m.passos)if(p.tipo==='junta')for(const [x,z] of p.itens)assert.ok(noConves(x,z),m.id+' '+x+','+z)
  assert.equal(new Set(N.missoes.map(m=>m.id)).size,N.missoes.length)
})
test('it hangs over the Earth, under the way of those who come from afar',()=>{assert.ok(Math.abs(Math.hypot(...N.onde)-RT-ALTURA)<1);assert.ok(ALTURA>9000&&ALTURA<4e4)})
test('ships with a drawing of their own say which parcel, and what of them takes a paint',()=>{for(const n of FROTA)if(n.dela){const c=NAVES[n.modelo];assert.ok(c.so&&(c.dela===1||c.dela===2),n.id)}})
