import test from 'node:test'
import assert from 'node:assert/strict'
import {le} from './ps-mapas.test.mjs'
import {partida} from '../src/ps/jogo.js'
import {bots} from '../src/ps/bots.js'
import {doTime} from '../src/ps/elenco.js'
import {rede,eCodigo} from '../src/ps/rede.js'

const map=le('camelodromo'),VEZES=12,espera=ms=>new Promise(f=>setTimeout(f,ms))
// A line that is slow, loses some of what it is given and mixes the order.
function relé(perda=.1){
  const canais=new Map()
  return async({channels,hear})=>{const eu={hear};for(const c of channels){if(!canais.has(c))canais.set(c,new Set());canais.get(c).add(eu)}
    return {ligada:true,async send(c,m){const t=JSON.stringify(m);for(const o of canais.get(c)??[])if(o!==eu&&Math.random()>=perda)setTimeout(()=>o.hear(c,JSON.parse(t)),(50+90*Math.random())/VEZES)},close(){for(const s of canais.values())s.delete(eu)}}}
}
function aparelho(nome,linha){const a={nome,G:null,B:null,log:[]};a.R=rede({palavra:'x',nome:()=>nome,linha,faz:()=>null,ao:{caiu:(t,s)=>a.log.push([t,s]),comeca:e=>a.vem?.(e)}});return a}
async function monta(a,e){
  const G=a.G=partida({map,modo:e.modo,nivel:e.nivel,vence:2,alvo:8,dono:a.R.dono});a.B=bots(G)
  if(a.R.dono){G.entra({id:a.R.id,nome:a.nome,time:e.time,heroi:e.heroi});for(const g of a.R.gente.values())if(g.id!==a.R.id)G.entra({...g,bot:false,meu:false});for(const t of [0,1])for(const h of doTime(t))if(!G.jogadores.some(p=>p.heroi===h.id))G.entra({id:h.id,nome:h.nome,time:t,heroi:h.id,bot:true});a.R.liga(G);await a.R.todosProntos(4000);G.comeca()}
  else{await a.R.pronto(4000);a.R.monta(G)}
  // Somebody plays for them.
  G.acha(a.R.id).bot=true
}
async function joga(todos,fim,ms=40000){const t=performance.now();while(!fim()&&performance.now()-t<ms){for(const a of todos)if(a.G){a.G.passo(1/60,a.B.pensa);a.R.passo(1/60)}await espera(1000/60/VEZES)}}
const placar=G=>G.jogadores.map(p=>[p.id,p.k,p.d]).sort((a,b)=>a[0]<b[0]?-1:1)

test('the code of a room is easy to read out, and only that is taken for one',()=>{assert.ok(eCodigo('AB2CD'));for(const c of ['ab2cd','AB2C','AB2CDE','AB0CD','A<2CD','',null,undefined])assert.equal(eCodigo(c),false)})
test('three phones, a line that loses messages: a room is heard of, entered, and all see the same match',{timeout:90000},async t=>{
  const linha=relé(),A=aparelho('Pai',linha),B=aparelho('Filho',linha),C=aparelho('Mãe',linha),todos=[A,B,C];t.after(()=>{for(const a of todos)a.R.fim()});for(const a of todos)a.R.ouveSalas()
  const sala=await A.R.abre({mapa:'camelodromo',modo:'bomba',nivel:'boas',time:0,heroi:'molusco'});assert.ok(eCodigo(sala));for(let i=0;i<80&&!B.R.salas.size;i++)await espera(60)
  assert.equal(B.R.salas.get(sala)?.nome,'Pai')
  assert.equal(await B.R.bate(sala,{time:0,heroi:'molusco'}),true);assert.equal(await C.R.bate(sala,{time:1,heroi:'taok'}),true);await espera(150)
  const g=[...A.R.gente.values()];assert.equal(g.length,3);assert.equal(new Set(g.map(o=>o.heroi)).size,3,'nobody is somebody else');assert.equal(g.find(o=>o.nome==='Filho').time,0);assert.notEqual(g.find(o=>o.nome==='Filho').heroi,'molusco');assert.equal(g.find(o=>o.nome==='Mãe').heroi,'taok')
  const vem=[B,C].map(a=>new Promise(f=>{a.vem=f}).then(e=>monta(a,e)));await Promise.all([monta(A,A.R.comeca()),...vem])
  for(const a of todos){assert.equal(a.G.jogadores.length,10);assert.equal(a.G.jogadores.filter(p=>!p.bot||p.id===a.R.id).length>=3,true);assert.ok(Number.isFinite(a.G.acha(a.R.id).dinheiro))}
  let longe=0,n=0;const olha=setInterval(()=>{if(A.G.fase!=='joga')return;for(const v of [B,C])for(const p of v.G.jogadores)if(!p.meu&&p.vivo){const o=A.G.acha(p.id);if(o?.vivo){longe+=Math.hypot(o.c.x-p.c.x,o.c.z-p.c.z);n++}}},40)
  await joga(todos,()=>todos.every(a=>a.G.fase==='acabou'));clearInterval(olha)
  for(const a of todos){assert.equal(a.G.fase,'acabou',a.nome);assert.deepEqual(a.G.placar,A.G.placar);assert.deepEqual(placar(a.G),placar(A.G))}
  assert.ok(longe/n<1.2,'as they are seen elsewhere: '+longe/n)
  // One leaves: a bot is there instead; the one who opened leaves: all know.
  B.R.larga();for(let i=0;i<60&&A.R.gente.size>2;i++)await espera(50);assert.equal(A.R.gente.size,2);assert.equal(A.G.jogadores.length,10);assert.ok(A.G.jogadores.every(p=>p.id!==B.R.id));A.R.larga();for(let i=0;i<60&&!C.log.length;i++)await espera(50);assert.equal(C.log.length,1);assert.equal(B.log.length,0);for(const a of todos)a.R.fim()
})
test('a room that is not there is not entered',{timeout:30000},async()=>{const a=aparelho('Só',relé(0));assert.equal(await a.R.bate('ZZZZZ'),'ninguem');assert.equal(a.R.fase,'fora');a.R.fim()})
test('the mata-mata over the line: whoever is out waits on every phone, and all come back at once',{timeout:90000},async t=>{
  const linha=relé(),A=aparelho('Pai',linha),B=aparelho('Filho',linha),todos=[A,B];t.after(()=>{for(const a of todos)a.R.fim()});for(const a of todos)a.R.ouveSalas()
  const sala=await A.R.abre({mapa:'camelodromo',modo:'mata',nivel:'boas',time:0,heroi:'molusco'});assert.equal(await B.R.bate(sala,{time:1,heroi:'taok'}),true);await espera(120)
  const vem=new Promise(f=>{B.vem=f}).then(e=>monta(B,e));await Promise.all([monta(A,A.R.comeca()),vem]);let sozinhos=0
  for(const a of todos){a.G.ouve('nasce',({p})=>{if(p.meu&&a.G.fase!=='compra')sozinhos++})}
  await joga(todos,()=>todos.every(a=>a.G.fase==='acabou'))
  for(const a of todos){assert.equal(a.G.fase,'acabou',a.nome);assert.deepEqual(a.G.placar,A.G.placar);assert.deepEqual(placar(a.G),placar(A.G))}assert.equal(sozinhos,0);for(const a of todos)assert.ok(a.G.rodada>=2,a.nome+' saw '+a.G.rodada);assert.ok(Math.max(...A.G.placar)>=8)
})
