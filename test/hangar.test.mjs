// The ships somebody has (src/cosmos/hangar.js): which comes, how it is
// painted, what its parts do and what is left in its tank.
import test from 'node:test'
import assert from 'node:assert/strict'
import {cria,FROTA,PECAS,TINTAS,RESERVA,TANQUE} from '../src/cosmos/hangar.js'
import {NAVES,CORES} from '../src/cosmos/frota.js'
import {pilotagem} from '../src/cosmos/nave.js'
import {TABELA} from '../src/mundo/tabela.js'

function novo(itens={},caixa=new Map()){
  const conta={montou:true,tem:(t,i)=>!!itens[t]?.[i],nivel:(t,i)=>itens[t]?.[i]??0}
  return {itens,caixa,h:cria({conta,guarda:{getItem:k=>caixa.get(k)??null,setItem:(k,v)=>caixa.set(k,v)}})}
}
test('every ship has a hull, and a price but for the family\'s own',()=>{
  for(const n of FROTA){assert.ok(NAVES[n.modelo],n.id);assert.equal(!!TABELA.loja.nave.itens[n.id],n.id!=='jabuticaba')}
  assert.deepEqual(Object.keys(TABELA.loja.peca.itens),PECAS.map(p=>p.id));assert.equal(TABELA.loja.peca.nivel.precos.length,TABELA.loja.peca.nivel.max-1);assert.ok(TABELA.mochila.includes('familia-nave'))
})
test('only what is theirs comes; sold, the first one does again',()=>{
  const {h,itens,caixa}=novo();assert.equal(h.usa('sucuri'),false);assert.equal(h.qual.id,'jabuticaba')
  itens.nave={sucuri:1};assert.equal(h.usa('sucuri'),true);assert.equal(h.qual.id,'sucuri');assert.equal(novo(itens,caixa).h.qual.id,'sucuri','kept')
  delete itens.nave.sucuri;assert.equal(h.qual.id,'jabuticaba')
})
test('paint: over the colours of who flies, and off again; nothing that is no colour',()=>{
  const {h}=novo(),k=h.chave('jose');assert.deepEqual(h.cores('jabuticaba',CORES.jose),CORES.jose)
  h.pinta('jabuticaba','pintura',TINTAS.pintura[4]);assert.deepEqual(h.cores('jabuticaba',CORES.jose),[TINTAS.pintura[4],...CORES.jose.slice(1)]);assert.notEqual(h.chave('jose'),k)
  h.pinta('jabuticaba','pintura',TINTAS.pintura[4]);assert.deepEqual(h.cores('jabuticaba',CORES.jose),CORES.jose);h.pinta('jabuticaba','luzes',123);assert.equal(h.escolhida('jabuticaba','luzes'),null)
})
test('parts make it better, a step at a time',()=>{
  const {h,itens}=novo(),a=h.jeito;itens.peca={motor:3,escudo:2,canhao:5};const b=h.jeito;assert.ok(b.rapidez>a.rapidez&&b.escudo>a.escudo&&b.tiro.dano>a.tiro.dano&&b.rapidez<1.3)
  const P=pilotagem(),Q=pilotagem();P.casco=b;for(let i=0;i<600;i++)for(const s of [P,Q])s.passo(1/60,{x:0,y:0},{alt:1000});assert.ok(P.rapido>Q.rapido*1.1)
})
test('the tank: runs dry, always has a drop again, and is filled',()=>{
  const {h,caixa}=novo();assert.equal(h.tanque,1);let s=0;while(h.gasta(1/10))s+=.1;assert.ok(Math.abs(s-TANQUE)<1);assert.equal(h.anda,false)
  h.poe(RESERVA*.3,h.nivelMinimo);assert.equal(h.anda,false,'not at the first drop');for(let i=0;i<50;i++)h.poe(.01,h.nivelMinimo);assert.equal(h.anda,true);assert.ok(Math.abs(h.tanque-RESERVA)<1e-9,'no more than that by itself')
  assert.equal(h.poe(1),true);h.anota(true);assert.equal(JSON.parse(caixa.get('familia-nave')).tanque,1);assert.equal(h.poe(.1),false,'full')
})
