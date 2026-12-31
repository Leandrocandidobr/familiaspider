// The phone's side of the account (src/mundo/conta.js), against the very rules
// of the server (mundo/regras.js): with internet, without it, and back.
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mundo,ESQUEMA,resumo} from '../mundo/regras.js'
import {TABELA} from '../src/mundo/tabela.js'
import {cria,junta,conta as deCasa} from '../src/mundo/conta.js'
import {novoCodigo,limpaCodigo,QUANTOS} from '../src/mundo/palavras.js'
import {solto,livre,presos} from '../src/game/libertos.js'

function nuvem(){
  const db=new DatabaseSync(':memory:');for(const q of ESQUEMA)db.exec(q)
  const w={t:Date.UTC(2026,11,31,15),pedidos:[],cai:false}
  const m=mundo({sql:(q,...a)=>db.prepare(q).all(...a).map(r=>({...r})),junto:f=>{db.exec('BEGIN');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}},agora:()=>w.t,tabela:()=>TABELA})
  // As mundo/servidor.js does it, with a door of its own.
  w.pede=async p=>{
    w.pedidos.push(p.faz);p=JSON.parse(JSON.stringify(p));if(w.cai===true||w.cai===p.faz)return {ok:false,erro:'rede'}
    try{const ficha=await resumo('ficha:'+p.ficha),codigo=p.codigo&&await resumo('codigo:'+p.codigo),porta=p.porta==='palavra';let r
      if(p.faz==='abre'){r=m.abre({ficha,codigo,nick:p.nick,porta,convite:p.convite});if(!porta)r.sala='sala'}else if(p.faz==='volta'){if(!porta&&!p.convidado)throw {erro:'porta'};r=m.volta({ficha,codigo})}else if(p.faz==='dono'){if(p.senha!=='donodojogo')throw {erro:'senha'};r=m.dono({ficha})}else r=m.faz({...p,ficha,codigo})
      const o=JSON.parse(JSON.stringify({ok:true,...r}));if(w.perdeResposta){w.perdeResposta=false;return {ok:false,erro:'rede'}}return o
    }catch(e){if(!e.erro)throw e;return {ok:false,erro:e.erro}}
  }
  return w
}
function celular(w,{nick='Zé',porta='palavra',antes={}}={}){
  const caixa=new Map(Object.entries(antes)),guarda={getItem:k=>caixa.get(k)??null,setItem:(k,v)=>caixa.set(k,String(v)),removeItem:k=>caixa.delete(k)}
  const abre=()=>{const relogios=new Map(),c=cria({guarda,pede:w.pede,agora:()=>w.t,espera:f=>{const i=Symbol();relogios.set(i,f);return i},desiste:i=>relogios.delete(i)});c.comeca({porta:()=>porta,nick:()=>nick});return Object.assign(c,{caixa,async tique(){for(const [i,f] of [...relogios]){relogios.delete(i);f()}await c.sobe()}})}
  return {abre,caixa,set nick(n){nick=n}}
}
const TIME={heroi:['jose','bruna'],poder:['corda']}

test('on a developer\'s own machine nothing is asked and everything is open',()=>{
  assert.equal(deCasa.livre,true);assert.equal(deCasa.tem('heroi','hicaro'),true);assert.equal(deCasa.nivel('poder','voador'),1);assert.equal(deCasa.possui('heroi','noah'),false);assert.equal(deCasa.fez('missao:x'),null);assert.equal(deCasa.montou,true)
})

test('codes are easy to say, many, and forgiving to type',()=>{
  assert.ok(QUANTOS>1e8);for(let i=0;i<50;i++)assert.match(novoCodigo(),/^[a-z]+-[a-z]+-\d{4}$/);assert.equal(limpaCodigo(' Capivára Foguete-0042 '),'capivarafoguete0042')
})

test('the first choice makes the account; what was done before it was sent is paid',async()=>{
  const w=nuvem(),a=celular(w).abre();assert.equal(a.montou,false);assert.equal(a.tem('heroi','hicaro'),true,'nothing is shut before the choice')
  w.cai=true;let r=await a.monta(TIME);assert.equal(r.erro,'rede');assert.deepEqual([a.montou,a.tem('heroi','jose'),a.tem('heroi','hicaro'),a.nivel('poder','corda'),a.g],[true,true,false,1,300])
  const d=a.fez('missao:presentes');assert.deepEqual([d.g,d.m,a.g,a.m],[400,4,700,4]);assert.equal((await a.compra('roupa','miguel:skin1')).erro,'rede');assert.equal(a.semRede,'rede')
  w.cai=false;await a.tique();assert.deepEqual([a.g,a.m,a.semRede,a.estado.escolheu,!!a.id],[700,4,null,true,true]);assert.deepEqual(Object.keys(a.estado.itens.heroi),['bruna','jose'])
  // And after closing the game.
  const n=w.pedidos.length;await a.tique();assert.equal(w.pedidos.length,n)
})

test('an answer lost on the way: nothing is made twice, nothing is paid twice',async()=>{
  const w=nuvem(),cel=celular(w),a=cel.abre();w.perdeResposta=true;await a.monta(TIME);assert.equal(a.semRede,'rede');await a.tique();assert.equal(a.g,300)
  a.fez('chamado:gato');w.perdeResposta=true;await a.sobe();assert.equal(a.g,420,'still counted here');await a.tique();assert.deepEqual([a.g,a.m],[420,1])
  // Closed in the middle: the next time the game opens it is all there.
  a.fez('chamado:gato');const b=cel.abre();assert.equal(b.g,540);await b.sobe();assert.deepEqual([b.g,b.m,b.id],[540,2,a.id])
})

test('buying and levels: told at once, charged once',async()=>{
  const w=nuvem(),a=celular(w).abre();await a.monta(TIME);for(let i=0;i<20;i++)a.fez('missao:presentes');await a.sobe();assert.deepEqual([a.g,a.m],[8300,80])
  let r=await a.compra('heroi','hicaro');assert.equal(r.ok,true);assert.deepEqual([a.tem('heroi','hicaro'),a.g],[true,2300]);assert.equal((await a.compra('heroi','miguel')).erro,'semGrana')
  r=await a.compra('poder','corda');assert.equal(a.nivel('poder','corda'),2);await a.compra('poder','corda');assert.deepEqual([a.nivel('poder','corda'),a.m],[3,80-8]);assert.equal((await a.compra('poder','voador')).erro,'falta')
  assert.equal(a.veste('jose','skin1'),true);assert.equal(a.veste('hicaro','skin1'),false);await a.compra('roupa','hicaro:skin1');assert.equal(a.veste('hicaro','skin1'),true)
})

test('street robots are told by the handful, and somebody set free only once',async()=>{
  const w=nuvem(),a=celular(w).abre();await a.monta(TIME);for(let i=0;i<120;i++)a.fez('rua');assert.equal(a.g,300+120*4);w.pedidos.length=0;await a.sobe();assert.deepEqual([a.g,w.pedidos.filter(x=>x==='feitos').length],[780,1])
  assert.equal(a.fez('salvou:noah').g,200);assert.equal(a.tem('heroi','noah'),true);assert.equal(a.fez('salvou:noah'),null);await a.sobe();assert.equal(a.fez('salvou:noah'),null);assert.equal(a.fez('nada'),null)
})

test('another phone, with the code: everything is there, how far they got too',async()=>{
  const w=nuvem(),A=celular(w,{antes:{'familia-libertos':'{"noah":1}','familia-missoes':'{"presentes":2,"apagao":1}'}}),a=A.abre();await a.monta(TIME);a.fez('missao:presentes');await a.sobe()
  const B=celular(w,{nick:'Zezinho',antes:{'familia-missoes':'{"presentes":5}'}}),b=B.abre();assert.equal((await b.entra('nada-disso-1234')).erro,'codigo');assert.equal(b.existe,false)
  let foi=null;b.ouve(o=>{if(o.entrou)foi=true});assert.equal((await b.entra(a.codigo.toUpperCase().replaceAll('-',' '))).ok,true);assert.deepEqual([b.id,b.g,b.montou,foi],[a.id,700,true,true])
  assert.deepEqual(JSON.parse(B.caixa.get('familia-missoes')),{presentes:5,apagao:1},'the most of each');assert.equal(B.caixa.get('familia-libertos'),'{"noah":1}')
  // A phone that already had somebody's: theirs stays on the server, and does not mix.
  const c0=celular(w,{nick:'Lia',antes:{'familia-libertos':'{"jeremy":1}'}}),c=c0.abre();await c.monta(TIME);const dela=c.codigo;await c.entra(a.codigo);assert.equal(c0.caixa.get('familia-libertos'),'{"noah":1}');await c.entra(dela);assert.equal(c0.caixa.get('familia-libertos'),'{"jeremy":1}');assert.equal(c0.caixa.get('familia-missoes'),undefined)
})

test('a phone wiped clean loses nothing',async()=>{
  const w=nuvem(),A=celular(w,{antes:{'familia-cosmos':'{"estrelas":40}'}}),a=A.abre();await a.monta(TIME);a.fez('salvou:jeremy');await a.sobe();const cod=a.codigo;A.caixa.clear()
  const b=A.abre();assert.equal(b.montou,false);await b.entra(cod);assert.deepEqual([b.tem('heroi','jeremy'),b.g],[true,500]);assert.equal(A.caixa.get('familia-cosmos'),'{"estrelas":40}')
})

test('an account wiped out by the owner begins again; a key that was forgotten comes back by the code',async()=>{
  const w=nuvem(),dono=celular(w,{nick:'Dono'}).abre();await dono.monta(TIME);assert.equal((await dono.viraDono('errado')).erro,'senha');assert.equal((await dono.viraDono('Dono do jogo')).ok,true);assert.deepEqual([dono.dono,dono.tem('poder','voador'),dono.nivel('poder','voador')],[true,true,10])
  const a=celular(w).abre();await a.monta(TIME);const b=celular(w).abre();await b.entra(a.codigo);await b.pede({faz:'esquece',outros:true});a.fez('chamado:gato');await a.sobe();await a.sobe();assert.deepEqual([a.montou,a.g],[true,420],'the code opened it again')
  let acabou=false;a.ouve(o=>{acabou||=!!o.acabou});await dono.pede({faz:'expulsa',quem:a.id});a.fez('chamado:gato');await a.sobe();assert.deepEqual([acabou,a.existe,a.montou],[true,false,false])
})

test('an invited friend comes in with no word, and gets where to meet from the server',async()=>{
  const w=nuvem(),a=celular(w).abre();await a.monta(TIME);await a.pede({faz:'funda',nome:'Os Calangos',alianca:'vida',bandeira:{}});const {convite}=await a.pede({faz:'convida'})
  const b=celular(w,{nick:'Amiga',porta:null}).abre();assert.equal((await b.monta(TIME)).erro,'porta');assert.equal((await b.monta({...TIME,convite})).ok,true);assert.deepEqual([b.cla.nome,b.sala,b.montou],['Os Calangos','sala',true])
  const novo=await a.socorre(b.id);const c=celular(w,{nick:'Amiga',porta:null}).abre();assert.equal((await c.entra(novo.codigo)).ok,true);assert.equal(c.id,b.id)
})

test('two tellings of how far somebody got make one',()=>{
  assert.deepEqual(junta({a:1,b:{c:2,d:true},l:[1,2]},{a:3,b:{c:1,e:'x'},l:[2,3]}),{a:3,b:{c:2,d:true,e:'x'},l:[1,2,3]});assert.equal(junta(null,5),5);assert.equal(junta('a','b'),'a');assert.deepEqual(junta([{x:1}],[{x:1},{x:2}]),[{x:1},{x:2}])
})

test('the family is never held anywhere: only who is met in the city or in space is',()=>{
  for(const id of ['jose','leandro','bruna','miguel','hicaro'])assert.equal(solto(id),true,id);for(const id of ['rafael','valdeir','noah','jeremy']){assert.equal(solto(id),false,id);assert.equal(livre(id),false,id)}
  assert.deepEqual(presos(),['rafael','valdeir'])
})
