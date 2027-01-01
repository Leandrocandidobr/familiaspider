// The shops: what each sells is in the price list, each city has one of each, the
// stalls have room before them, and the menu sells nothing.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {LOJAS} from '../src/mundo/lojas.js'
import {TABELA} from '../src/mundo/tabela.js'
import {ONDE} from '../src/game/lojas/onde.js'
import {ARMAS,VEICULOS,DE_TODOS} from '../src/cosmos/catalogo.js'

test('what is on sale has a price, and there is somewhere to buy every kind of thing',()=>{
  const TIPO={roupa:'roupa',extra:'extra',mascote:'mascote',nave:'nave',peca:'peca',posto:'combustivel',veiculo:'veiculo',arma:'arma',poder:'poder',heroi:'heroi'}
  for(const [id,l] of Object.entries(LOJAS)){assert.ok(l.nome&&l.placa.length<20&&/^#[0-9a-f]{6}$/.test(l.cor)&&l.abas.length,id);for(const a of l.abas)assert.ok(TABELA.loja[TIPO[a]],id+': '+a)}
  const nas=new Set(['atelie','treino','bichos','oficina'].flatMap(i=>LOJAS[i].abas));for(const a of Object.keys(TIPO)){assert.ok(nas.has(a),'in the cities: '+a);assert.ok(LOJAS.feira.abas.includes(a),'out there: '+a)}
  assert.deepEqual([...DE_TODOS.arma,...Object.keys(TABELA.loja.arma.itens)].sort(),ARMAS.map(a=>a.id).sort());assert.deepEqual([...DE_TODOS.veiculo,...Object.keys(TABELA.loja.veiculo.itens)].sort(),Object.keys(VEICULOS).sort())
  assert.ok(TABELA.loja.combustivel.conta&&TABELA.troca.c.g>0)
})
test('each city has one of each, and none stands on another',()=>{
  for(const [c,l] of Object.entries(ONDE)){
    for(const q of ['atelie','treino','bichos','oficina'])assert.ok(l.some(o=>o[0]===q),c+': '+q)
    for(const [i,a] of l.entries())for(const b of l.slice(i+1))assert.ok(Math.hypot(a[1]-b[1],a[2]-b[2])>5.4,c+': '+a+' / '+b)
  }
  for(const c of ['manhattan','goiania','shibuya','sunset'])assert.ok(ONDE[c],c)
})
test('the menu is one everywhere, and sells nothing',()=>{
  const m=readFileSync(new URL('../src/game/ui/menu.js',import.meta.url),'utf8');assert.ok(!/tranca|data-ui="loja"/.test(m))
  for(const f of ['cosmos/pagina.js','main.js'])assert.match(readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),/quickMenu\(/)
})
test('João Reis and Magna keep a shop each at the port, and both have work to give',async()=>{
  const {DONOS,MISSOES,LOJA}=await import('../src/cosmos/donos.js'),{comando}=await import('../src/player/people/comando.js'),{existsSync}=await import('node:fs')
  for(const [id,d] of Object.entries(DONOS)){assert.ok(LOJAS[d.loja],id);assert.ok(MISSOES.filter(m=>m.com===id).length>=2,id);assert.ok(comando.some(p=>p.id===id));for(const e of ['.bin','-cor.webp','-pele.webp','-relevo.webp'])assert.ok(existsSync(new URL('../art/herois/'+id+e,import.meta.url)),id+e)}
  assert.ok(LOJAS[DONOS.joao.loja].abas.includes('posto')&&LOJAS[DONOS.magna.loja].abas.includes('nave'));assert.ok(Math.hypot(LOJA.x,LOJA.z)<60)
})
test('the cars of the other worlds are driven in the cities too, by the same rules',()=>{
  const le=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8'),r=le('cosmos/rodas.js');assert.match(r,/veiculos\(\{/);assert.match(r,/meu\('veiculo',id\)/);assert.match(le('game/play.js'),/ctx\.carro\?\.passo/);assert.match(le('game/play.js'),/ctx\.carro\?\.filma/)
  for(const [id,v] of Object.entries(VEICULOS))if(!v.mar&&!v.sub)assert.ok(v.top<v.turbo,id)
})
