// The phone's side of the account (src/mundo/conta.js), against the very rules
// of the server (mundo/regras.js): with internet, without it, and back.
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mundo,prepara,resumo} from '../mundo/regras.js'
import {TABELA} from '../src/mundo/tabela.js'
import {cria,junta,conta as deCasa} from '../src/mundo/conta.js'
import {novoCodigo,limpaCodigo,QUANTOS} from '../src/mundo/palavras.js'
import {solto,livre,presos} from '../src/game/libertos.js'

function nuvem(){
  const db=new DatabaseSync(':memory:'),sql=(q,...a)=>db.prepare(q).all(...a).map(r=>({...r})),junto=f=>{db.exec('BEGIN');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
  prepara(sql,junto)
  const w={t:Date.UTC(2026,11,31,15),pedidos:[],cai:false}
  const m=mundo({sql,junto,agora:()=>w.t,tabela:()=>TABELA})
  // As mundo/servidor.js does it, with a door of its own.
  w.pede=async p=>{
    w.pedidos.push(p.faz);p=JSON.parse(JSON.stringify(p));if(w.cai===true||w.cai===p.faz)return {ok:false,erro:'rede'}
    try{const ficha=await resumo('ficha:'+p.ficha),codigo=p.codigo&&await resumo('codigo:'+p.codigo),porta=p.porta==='palavra';let r
      if(p.faz==='abre'){r=m.abre({ficha,codigo,nick:p.nick,porta,convite:p.convite});if(!porta)r.sala='sala'}else if(p.faz==='volta'){if(!porta&&!p.convidado)throw {erro:'porta'};r=m.volta({ficha,codigo})}else if(p.faz==='dono'){if(p.senha!=='donodojogo')throw {erro:'senha'};r=m.dono({ficha})}else r=m.faz({...p,ficha,codigo})
      const o=JSON.parse(JSON.stringify({ok:true,...r}));if(w.perdeResposta){w.perdeResposta=false;return {ok:false,erro:'rede'}}return o
    }catch(e){if(!e.erro)throw e;return {ok:false,erro:e.erro,...(e.mais??{})}}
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

const espera=()=>new Promise(r=>setTimeout(r,25))
test('the owner opens everything for somebody, who is no owner for all that',async()=>{
  const w=nuvem(),dono=celular(w,{nick:'Dono'}).abre();await dono.monta(TIME);await dono.viraDono('dono do jogo')
  const f=celular(w,{nick:'Filho'}).abre();await f.monta(TIME);assert.deepEqual([f.tudo,f.tem('heroi','hicaro'),f.nivel('poder','corda')],[false,false,1])
  assert.equal((await f.libera(dono.id,true)).erro,'naoPode');assert.equal((await dono.libera(f.id,true)).ok,true)
  await f.pede({faz:'eu'});assert.deepEqual([f.tudo,f.dono,f.tem('heroi','hicaro'),f.possui('poder','voador'),f.nivel('poder','voador')],[true,false,true,true,10])
  assert.equal((await f.compra('heroi','hicaro')).ok,true);assert.equal(f.g,300)
  await dono.libera(f.id,false);await f.pede({faz:'eu'});assert.deepEqual([f.tudo,f.tem('heroi','hicaro'),f.tem('heroi','miguel')],[false,true,false])
})

test('the world begins again: the phone forgets how far it had got, and starts from the first choice',async()=>{
  const w=nuvem(),dono=celular(w,{nick:'Dono'}).abre();await dono.monta(TIME);await dono.viraDono('dono do jogo')
  const A=celular(w,{antes:{'familia-missoes':'{"presentes":2}','outra-coisa':'fica'}}),a=A.abre();await a.monta(TIME);a.fez('missao:presentes');await a.sobe();assert.deepEqual([a.g,a.estado.era],[700,0])
  const F=celular(w,{nick:'Filho'}),f=F.abre();await f.monta(TIME);await dono.libera(f.id,true)
  // What the phone had not told yet is of the world before.
  let visto=null;a.ouve(o=>{if(o.recomecou)visto=o});const D=[];dono.ouve(o=>{if(o.recomecou)D.push(o)})
  assert.equal((await a.recomeca()).erro,'naoPode');a.fez('chamado:gato');const r=await dono.recomeca();assert.deepEqual([r.ok,r.era,dono.dono,dono.montou,D.length],[true,1,true,true,1])
  await a.tique();assert.deepEqual([visto?.recarrega,a.montou,a.g,a.m,a.tem('heroi','hicaro'),a.semRede],[true,false,300,0,true,'era']);assert.equal(A.caixa.get('familia-missoes'),undefined);assert.equal(A.caixa.get('outra-coisa'),'fica')
  // The page that was open may still write what it had in its head: it is not sent, and it is gone when the game opens again.
  A.caixa.set('familia-missoes','{"presentes":2}');w.pedidos.length=0;await a.tique();assert.equal(w.pedidos.includes('mochila'),false)
  const b=A.abre();assert.equal(A.caixa.get('familia-missoes'),undefined);assert.deepEqual([b.montou,b.existe,b.codigo],[false,true,a.codigo])
  // From the first choice, and it all counts again.
  assert.equal((await b.monta({heroi:['leandro','miguel'],poder:['forte']})).ok,true);b.fez('missao:presentes');await b.sobe();assert.deepEqual([b.g,b.m,Object.keys(b.estado.itens.heroi).join(),b.semRede],[700,4,'leandro,miguel',null])
  // Whoever has everything open still has; an account made after it has nothing to forget.
  w.t+=12e4;await f.tique();const g=F.abre();assert.deepEqual([g.tudo,g.montou,g.g],[true,true,300])
  const N=celular(w,{nick:'Nova',antes:{'familia-missoes':'{"presentes":9}'}}),n=N.abre();let nv=null;n.ouve(o=>{if(o.recomecou)nv=o});await n.monta(TIME)
  assert.deepEqual([n.montou,n.estado.era,nv?.recarrega,N.caixa.get('familia-missoes')],[true,1,true,undefined]);assert.deepEqual(Object.keys(n.estado.itens.heroi),['bruna','jose'])
  const M=celular(w,{nick:'Limpa'}),m=M.abre();let mv=null;m.ouve(o=>{if(o.recomecou)mv=o});await m.monta(TIME);assert.deepEqual([m.montou,mv?.recarrega],[true,false])
})

test('a code changed somewhere else shows as old here, until the new one is typed',async()=>{
  const w=nuvem(),dono=celular(w,{nick:'Dono'}).abre();await dono.monta(TIME);await dono.viraDono('dono do jogo')
  const a=celular(w).abre();await a.monta(TIME);await espera();assert.equal(a.codigoVelho,false)
  const novo=await dono.socorre(a.id);w.t+=12e4;await a.tique();await espera();assert.equal(a.codigoVelho,true)
  assert.equal((await a.entra(novo.codigo)).ok,true);await espera();assert.deepEqual([a.codigoVelho,a.codigo],[false,novo.codigo])
  await a.novoCodigo();await espera();assert.equal(a.codigoVelho,false)
})

test('looked at with nothing to say, it still tells what is earned after that, and the shop believes it',async()=>{
  const w=nuvem(),a=celular(w).abre();await a.monta(TIME);await a.sobe();await a.sobe();await a.sobe()
  for(let i=0;i<4;i++)a.fez('missao');assert.equal(a.g,1900)
  const r=await a.compra('mascote','cachorro');assert.equal(r.ok,true,r.erro);assert.deepEqual([a.g,a.tem('mascote','cachorro'),a.tem('mascote','gato')],[1000,true,false])
  assert.equal((await a.compra('mascote','dragao')).erro,'pedido');await a.compra('mascote','cachorro');assert.equal(a.g,1000,'bought once')
})
