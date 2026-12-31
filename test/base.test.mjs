// Somebody's own base (src/cosmos/base/estado.js): what may go where, what it
// costs, what it gives, and how long it waits for whoever built it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {cria,PECAS,TURMA,MORADA,CHAVE,PRAZO,ABAS,hoje} from '../src/cosmos/base/estado.js'
import {TABELA} from '../src/mundo/tabela.js'
import {icons} from '../src/game/ui/icones.js'

const novo=(caixa=new Map(),t={v:1.8e12})=>({caixa,t,b:cria({agora:()=>t.v,guarda:{getItem:k=>caixa.get(k)??null,setItem:(k,v)=>caixa.set(k,v)}})})
const rica=()=>{const w=novo();w.b.funda('terra',{m:'lua',x:300,z:40});w.b.ganha({metal:900,cristal:900});return w}
test('every piece has a name, a picture and a price; and all of it goes along with the account',()=>{
  for(const [t,P] of Object.entries(PECAS)){assert.ok(P.nome&&P.m>0&&P.c>=0,t);assert.ok(ABAS.some(a=>a[0]===P.aba),t)}
  assert.ok(TABELA.mochila.includes(CHAVE));assert.deepEqual(Object.keys(TABELA.loja.recruta.itens),TURMA.map(q=>q[0]));for(let n=1;n<=TURMA.length;n++)assert.ok(TABELA.loja.salario.itens['t'+n].preco.g>0);void icons
})
test('the first flag comes with something to begin with; one more takes the old one down and gives half back',()=>{
  const {b}=novo();assert.equal(b.funda('terra',{m:'marte',x:0,z:0}),false);assert.ok(b.funda('terra',{m:'lua',x:300,z:40}));const m=b.metal;assert.ok(m>=60)
  assert.ok(b.poe('terra',['piso',2,0,0,0]));assert.equal(b.metal,m-2);assert.ok(b.funda('terra',{m:'mil',x:1,z:2}));assert.equal(b.metal,m-1);assert.equal(b.de('terra').p.length,0)
  assert.ok(b.funda('mar',{m:'atlantida',x:1,z:2}));assert.equal(b.conta('mar','domo'),1,'there is air from the start');assert.equal(b.tira('mar',0),null,'and it stays')
})
test('nothing stands on the flag, in another thing, in the air or out of reach',()=>{
  const {b}=rica(),p=(...q)=>b.porque('terra',q);assert.ok(p('cama',0,0,0,0));assert.equal(p('piso',0,0,0,0),null);assert.ok(p('domo',3,3,0,0));assert.ok(p('piso',8,0,0,0));assert.ok(p('pista',7,0,0,0));assert.ok(p('piso',2,2,1,0),'nothing under it')
  b.poe('terra',['parede',2,2,0,0]);assert.ok(p('janela',2,2,0,0));assert.ok(p('porta',2,3,0,2),'the same side, seen from the next square');assert.equal(p('porta',2,2,0,1),null);assert.equal(p('piso',2,2,1,0),null,'a wall holds a floor')
  b.poe('terra',['piso',2,2,1,0]);assert.equal(p('piso',3,2,1,0),null,'and that one the next');assert.equal(p('cama',2,2,1,0),null);assert.ok(p('cama',3,2,1,0));assert.ok(p('mina',2,2,0,5))
  const n=b.em('terra',2,2,0,0);assert.equal(b.tira('terra',n)[0],'parede')
})
test('it costs what it says, and gives it back when taken down',()=>{
  const {b}=novo();b.funda('terra',{m:'lua',x:0,z:300});const m=b.metal,c=b.cristal;assert.ok(b.poe('terra',['mina',3,3,0,0]));assert.deepEqual([b.metal,b.cristal],[m-PECAS.mina.m,c-PECAS.mina.c]);b.tira('terra',0);assert.deepEqual([b.metal,b.cristal],[m,c])
  let k=0;while(b.poe('terra',['piso',(k%7)-3,(k/7|0)-3,0,0]))k++;assert.match(b.porque('terra',['piso',5,5,0,0]),/metal/)
})
test('machines work while nobody is there, for a day at the most, and more with hands to help',()=>{
  const {b,t}=rica();b.poe('terra',['mina',3,3,0,0]);b.poe('terra',['horta',-3,3,0,0]);b.recolhe('terra');t.v+=36e5*3;const r=b.pronto('terra');assert.ok(r.metal>=18&&r.cristal>=6&&r.horta===1);assert.ok(b.pronto('terra',4).metal>r.metal)
  t.v+=864e5*9;assert.equal(b.pronto('terra').metal,6*24);const m=b.metal;b.recolhe('terra');assert.equal(b.metal,m+144);assert.equal(b.pronto('terra').metal,0)
})
test('sixty days without anybody and it is gone; the other one is not',()=>{
  const {b,t}=rica();b.funda('mar',{m:'atlantida',x:0,z:0});t.v+=PRAZO-1;assert.equal(b.visita('mar'),'ok');t.v+=2;assert.equal(b.visita('terra'),'sumiu');assert.equal(b.de('terra'),null);assert.equal(b.visita('mar'),'ok')
})
test('they are paid by the day; and what is kept badly opens as nothing',()=>{
  const w=rica();assert.equal(w.b.pago,false);w.b.paga();assert.equal(w.b.pago,true);w.t.v+=864e5;assert.equal(w.b.pago,false);assert.match(hoje(w.t.v),/^\d{4}-\d\d-\d\d$/)
  for(const v of ['{','null','[]','{"terra":{"m":"marte"}}','{"terra":{"m":"lua","x":1,"z":2,"p":[["piso",99,0,0,0],["nada",0,0,0,0],["piso",1,0,0,0]]}}']){const b=novo(new Map([[CHAVE,v]])).b;assert.ok((b.de('terra')?.p.length??0)<=1,v)}
  assert.equal(novo(w.caixa).b.metal,w.b.metal);assert.ok(MORADA.terra.length>4)
})
