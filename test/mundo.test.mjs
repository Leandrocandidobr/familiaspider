// The saved world: the rules of the server (mundo/regras.js) on a database in
// memory, with the very table the game is published with.
import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mundo,ESQUEMA,prepara,resumo,dia,MEMBROS} from '../mundo/regras.js'
import {TABELA} from '../src/mundo/tabela.js'

const DIA=864e5
function novo(tabela=TABELA){
  const db=new DatabaseSync(':memory:')
  const w={t:Date.UTC(2026,11,31,15),tabela}
  const sql=(q,...a)=>db.prepare(q).all(...a).map(r=>({...r}))
  const junto=f=>{db.exec('BEGIN');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
  prepara(sql,junto)
  const m=mundo({sql,junto,agora:()=>w.t,tabela:()=>w.tabela})
  let n=0
  return Object.assign(w,{db,sql,m,async gente(nick,mais={}){
    const ficha=await resumo('f'+ ++n),codigo=await resumo('c'+n);m.abre({ficha,codigo,nick,porta:true,...mais})
    // `era`: which beginning of the world this phone speaks of; it goes with all it asks.
    const eu={ficha,codigo,era:0,faz:(faz,p={})=>m.faz({ficha,faz,era:eu.era,...p}),get ver(){return m.faz({ficha,faz:'eu'})}}
    return eu
  }})
}
const nega=(f,erro)=>assert.throws(f,e=>e.erro===erro,erro)
const da=(w,eu,o)=>w.sql(`UPDATE conta SET ${Object.keys(o).map(k=>k+'='+o[k]).join(',')} WHERE id=?`,eu.ver.id)

test('an account opens at the door, or with an invitation, and only once for each phone',async()=>{
  const w=novo(),a=await w.gente('Zé')
  assert.deepEqual([a.ver.nick,a.ver.g,a.ver.m,a.ver.escolheu,a.ver.cla,a.ver.dono],['Zé',300,0,false,null,false])
  const de=a.ver.id;assert.equal(w.m.abre({ficha:a.ficha,codigo:await resumo('outro'),nick:'Outro',porta:true}).id,de)
  assert.equal(w.sql('SELECT count(*) n FROM conta')[0].n,1)
  const f=await resumo('fx'),c=await resumo('cx')
  nega(()=>w.m.abre({ficha:f,codigo:c,nick:'Xereta'}),'porta')
  nega(()=>w.m.abre({ficha:f,codigo:c,nick:'Xereta',convite:'nadanada'}),'convite')
  nega(()=>w.m.abre({ficha:f,codigo:c,nick:'  <>  ',porta:true}),'nome')
  nega(()=>w.m.abre({ficha:f,codigo:a.codigo,nick:'Igual',porta:true}),'codigo')
  nega(()=>w.m.faz({ficha:f,faz:'eu'}),'ficha')
  nega(()=>a.faz('constructor'),'pedido')
  w.tabela=null;nega(()=>w.m.abre({ficha:f,codigo:c,nick:'Cedo demais',porta:true}),'tabela')
})

test('the code opens the same account on another phone; a new code shuts the old one out',async()=>{
  const w=novo(),a=await w.gente('Bru'),f=await resumo('celular novo')
  a.faz('escolhe',{heroi:['jose','bruna'],poder:['forte']})
  const la=w.m.volta({ficha:f,codigo:a.codigo});assert.equal(la.id,a.ver.id);assert.deepEqual(la.itens.heroi,{jose:[1],bruna:[1]})
  const novoCod=await resumo('novo');a.faz('codigo',{codigo:novoCod})
  nega(()=>w.m.volta({ficha:f,codigo:a.codigo}),'codigo');assert.equal(w.m.volta({ficha:f,codigo:novoCod}).id,la.id)
  a.faz('esquece',{outros:true});nega(()=>w.m.faz({ficha:f,faz:'eu'}),'ficha');assert.equal(a.ver.nick,'Bru')
  assert.deepEqual(a.faz('esquece'),{saiu:true});nega(()=>a.ver,'ficha')
  // Never more phones than so many: the oldest goes.
  for(let i=0;i<12;i++){w.t+=1000;w.m.volta({ficha:await resumo('cel'+i),codigo:novoCod})}
  assert.equal(w.sql('SELECT count(*) n FROM aparelho')[0].n,8)
})

test('two of the family and one power to begin with, chosen once, and never the Captain',async()=>{
  const w=novo(),a=await w.gente('Leo')
  for(const p of [{heroi:['jose'],poder:['corda']},{heroi:['jose','jose'],poder:['corda']},{heroi:['jose','noah'],poder:['corda']},{heroi:['jose','bruna'],poder:['voador']},{heroi:['jose','bruna'],poder:['corda','forte']},{}])nega(()=>a.faz('escolhe',p),'escolha')
  assert.equal(a.ver.escolheu,false);assert.deepEqual(a.ver.itens,{})
  a.faz('escolhe',{heroi:['miguel','bruna'],poder:['veloz']});const v=a.faz('escolhe',{heroi:['jose','hicaro'],poder:['corda']})
  assert.deepEqual(v.itens,{heroi:{bruna:[1],miguel:[1]},poder:{veloz:[1]}})
})

test('a deed pays once, by its own line or by its kind, and so many times in a day',async()=>{
  const w=novo(),a=await w.gente('Duda'),fez=(...l)=>a.faz('feitos',{lista:l})
  let v=fez({id:'r1',ev:'chamado:gato'},{id:'r2',ev:'cosmos:6:porto:forte'},{id:'r3',ev:'cosmos:3:lua:celulas'},{id:'r4',ev:'nada:disso'})
  const P=TABELA.premios,g=300+P.chamado.g+P['cosmos:6'].g+P.cosmos.g,m=P.chamado.m+P['cosmos:6'].m+P.cosmos.m
  assert.deepEqual([v.g,v.m,v.deu],[g,m,['r1','r2','r3']])
  v=fez({id:'r1',ev:'chamado:gato'},{id:'r2',ev:'chamado:gato'});assert.deepEqual([v.g,v.m,v.deu],[g,m,[]],'told twice, paid once')
  v=fez({id:'r5',ev:'rua',n:9999},{id:'r6',ev:'rua',n:3},{id:'',ev:'rua'},{ev:'rua'},null,{id:'r7',ev:'rua',n:'x'});assert.equal(v.g,g+(P.rua.n+3+1)*P.rua.g,'no more than so many together, and nonsense is left out')
  const antes=v.g;for(let i=0;i<100;i++)v=fez({id:'c'+i,ev:'missao:presentes'});assert.equal(v.g,antes+P.missao.dia*P.missao.g)
  w.t+=DIA;v=fez({id:'d1',ev:'missao:presentes'});assert.equal(v.g,antes+(P.missao.dia+1)*P.missao.g)
  // Set free once, and in the team.
  v=fez({id:'s1',ev:'salvou:noah'},{id:'s2',ev:'salvou:noah'});assert.deepEqual(v.itens.heroi,{noah:[1]});assert.deepEqual(v.deu,['s1'])
  assert.equal(dia(Date.UTC(2027,0,1,2,59)),dia(Date.UTC(2026,11,31,12)),'the day turns at midnight in Brasília');assert.notEqual(dia(Date.UTC(2027,0,1,3)),dia(Date.UTC(2027,0,1,2,59)))
})

test('buying: each thing with its own money, only once, and the Captain last of all',async()=>{
  const w=novo(),a=await w.gente('Tito');a.faz('escolhe',{heroi:['miguel','bruna'],poder:['corda']})
  const L=TABELA.loja
  nega(()=>a.faz('compra',{tipo:'heroi',id:'jose'}),'semGrana');nega(()=>a.faz('compra',{tipo:'poder',id:'forte'}),'semMedalha');nega(()=>a.faz('compra',{tipo:'heroi',id:'noah'}),'pedido');nega(()=>a.faz('compra',{tipo:'lua',id:'x'}),'pedido');nega(()=>a.faz('compra',{tipo:'roupa',id:'miguel'}),'pedido')
  let v=a.faz('compra',{tipo:'roupa',id:'miguel:skin1'});assert.deepEqual([v.g,v.itens.roupa],[0,{'miguel:skin1':[1]}])
  v=a.faz('compra',{tipo:'roupa',id:'miguel:skin1'});assert.equal(v.g,0,'already theirs')
  da(w,a,{g:L.heroi.preco.g+50,m:L.poder.preco.m*4+3})
  v=a.faz('compra',{tipo:'heroi',id:'jose'});assert.deepEqual([v.g,v.itens.heroi.jose],[50,[1]])
  nega(()=>a.faz('compra',{tipo:'poder',id:'voador'}),'falta')
  for(const id of ['forte','veloz','covid'])a.faz('compra',{tipo:'poder',id})
  v=a.faz('compra',{tipo:'poder',id:'voador'});assert.deepEqual([v.m,Object.keys(v.itens.poder).length],[3,5])
})

test('a power goes from 1 to 10, a step for each payment, however often it is asked',async()=>{
  const w=novo(),a=await w.gente('Nina');a.faz('escolhe',{heroi:['miguel','bruna'],poder:['corda']});da(w,a,{m:1000})
  const N=TABELA.loja.poder.nivel;let v=a.faz('compra',{tipo:'poder',id:'corda',de:1});assert.deepEqual([v.itens.poder.corda[0],v.m],[2,1000-N.preco.m])
  v=a.faz('compra',{tipo:'poder',id:'corda',de:1});assert.deepEqual([v.itens.poder.corda[0],v.m],[2,1000-N.preco.m],'the same press, told again')
  for(let i=2;i<=20;i++)v=a.faz('compra',{tipo:'poder',id:'corda',de:i});assert.deepEqual([v.itens.poder.corda[0],v.m],[N.max,1000-(N.max-1)*N.preco.m])
  v=a.faz('compra',{tipo:'poder',id:'forte',de:3});assert.equal(v.itens.poder.forte,undefined,'a level of what is not theirs')
})

test('the owner of the game has everything, and pays for nothing',async()=>{
  const w=novo(),a=await w.gente('Dono'),b=await w.gente('Outro');let v=w.m.dono({ficha:a.ficha});assert.equal(v.dono,true);assert.equal(v.escolheu,true)
  v=a.faz('compra',{tipo:'heroi',id:'jose'});assert.equal(v.g,300);v=a.faz('compra',{tipo:'poder',id:'voador'});assert.equal(v.itens.poder.voador[0],1)
  v=a.faz('presente',{quem:b.ver.id,g:500,m:7});assert.deepEqual([b.ver.g,b.ver.m],[800,7]);assert.equal(a.faz('turma').turma.length,2)
  for(const [f,p] of [['turma',{}],['presente',{quem:a.ver.id,g:1}],['expulsa',{quem:a.ver.id}]])nega(()=>b.faz(f,p),'naoPode')
  nega(()=>a.faz('presente',{quem:b.ver.id,g:-5}),'pedido')
  a.faz('expulsa',{quem:b.ver.id});nega(()=>b.ver,'ficha');assert.equal(a.ver.nick,'Dono')
})

test('ships have so many places, and so many of each class',async()=>{
  const T={...TABELA,loja:{...TABELA.loja,vaga:{itens:{nave:{preco:{g:10},nivel:{max:2,preco:{g:10}}}}},nave:{vagas:2,vende:.5,classes:{capital:1,quatro:1,um:2},preco:{g:100},itens:{a:{classe:'um'},b:{classe:'um'},c:{classe:'um'},q:{classe:'quatro'},k:{classe:'capital',preco:{g:900}}}}}}
  const w=novo(T),a=await w.gente('Piloto');da(w,a,{g:5000});const compra=(tipo,id,de)=>a.faz('compra',{tipo,id,de})
  compra('nave','a');compra('nave','b');nega(()=>compra('nave','q'),'semVaga');compra('vaga','nave');nega(()=>compra('nave','c'),'semVagaClasse');compra('nave','q');nega(()=>compra('nave','k'),'semVaga');compra('vaga','nave',1)
  let v=compra('nave','k');assert.deepEqual(Object.keys(v.itens.nave),['a','b','k','q']);const g=v.g
  v=a.faz('arruma',{tipo:'nave',id:'k',dados:{cor:'#ff0000',arma:'laser'}});assert.deepEqual(v.itens.nave.k,[1,{cor:'#ff0000',arma:'laser'}]);nega(()=>a.faz('arruma',{tipo:'nave',id:'c',dados:{}}),'falta');nega(()=>a.faz('arruma',{tipo:'nave',id:'k',dados:{x:'y'.repeat(2000)}}),'grande')
  v=a.faz('vende',{tipo:'nave',id:'k'});assert.deepEqual([v.g,v.itens.nave.k],[g+450,undefined]);v=a.faz('vende',{tipo:'nave',id:'k'});assert.equal(v.g,g+450)
})

test('what gets used up is counted, bought and spent once for each asking, and cristal turns into grana',async()=>{
  const T={...TABELA,troca:{c:{g:6}},loja:{...TABELA.loja,combustivel:{conta:20,preco:{c:4},itens:{tanque:{n:10}}}}},w=novo(T),a=await w.gente('Tanque');da(w,a,{c:20})
  const compra=r=>a.faz('compra',{tipo:'combustivel',id:'tanque',r});nega(()=>compra(),'pedido');let v=compra('p1');v=compra('p1');assert.deepEqual([v.c,v.itens.combustivel.tanque[0]],[16,10]);v=compra('p2');nega(()=>compra('p3'),'cheio');assert.equal(a.ver.c,12)
  v=a.faz('usa',{tipo:'combustivel',id:'tanque',n:3,r:'u1'});v=a.faz('usa',{tipo:'combustivel',id:'tanque',n:3,r:'u1'});assert.equal(v.itens.combustivel.tanque[0],17);nega(()=>a.faz('usa',{tipo:'combustivel',id:'tanque',n:18,r:'u2'}),'falta');nega(()=>a.faz('usa',{tipo:'heroi',id:'jose',r:'u3'}),'pedido')
  v=a.faz('troca',{de:'c',n:12,r:'t1'});v=a.faz('troca',{de:'c',n:12,r:'t1'});assert.deepEqual([v.c,v.g],[0,300+72]);nega(()=>a.faz('troca',{de:'c',n:1,r:'t2'}),'semCristal');nega(()=>a.faz('troca',{de:'g',n:1,r:'t3'}),'pedido')
})

test('how far they have got goes into the bag, and comes back to a phone that has nothing',async()=>{
  const w=novo(),a=await w.gente('Sofia');a.faz('mochila',{poe:{'familia-libertos':'{"noah":1}','swing-quality':'"alta"','familia-cosmos':'x'.repeat(30000),'familia-premios':5}})
  const v=a.faz('mochila',{traz:true});assert.deepEqual(v.mochila,{'familia-libertos':'{"noah":1}'})
  a.faz('mochila',{poe:{'familia-libertos':'{"noah":1,"jeremy":1}'}});assert.equal(a.faz('mochila',{traz:true}).mochila['familia-libertos'],'{"noah":1,"jeremy":1}')
})

test('a clan: founded under one alliance, joined by invitation, and never left without a chief',async()=>{
  const w=novo(),a=await w.gente('Chefe'),b=await w.gente('Vice'),c=await w.gente('Novata'),flag={f:2,s:5,a:'#c21a2c',b:'#f2c53d',c:'#ffffff'}
  nega(()=>a.faz('convida'),'semCla');nega(()=>a.faz('funda',{nome:'Os Calangos',alianca:'outra',bandeira:flag}),'pedido');nega(()=>a.faz('funda',{nome:'ab',alianca:'vida',bandeira:flag}),'nome');nega(()=>a.faz('funda',{nome:'Os Calangos',alianca:'vida',bandeira:{...flag,a:'red;'}}),'pedido')
  let v=a.faz('funda',{nome:'Os Calangos',alianca:'vida',bandeira:flag});assert.deepEqual([v.cla.nome,v.cla.alianca,v.cla.bandeira,v.cla.chefe,v.cla.gente.length],['Os Calangos','vida',flag,v.id,1])
  nega(()=>a.faz('funda',{nome:'Outro',alianca:'vida',bandeira:flag}),'jaTemCla');nega(()=>b.faz('funda',{nome:'os  calángos',alianca:'nacao',bandeira:flag}),'nomeUsado')
  const {convite}=a.faz('convida');assert.equal(a.faz('convida').convite,convite,'the same one, while it is good');assert.deepEqual(w.m.espia(convite).cla,{nome:'Os Calangos',alianca:'vida',bandeira:flag})
  w.t+=1000;b.faz('aceita',{convite:convite.toUpperCase()});w.t+=1000;c.faz('aceita',{convite});assert.deepEqual(a.ver.cla.gente.map(o=>o.nick),['Chefe','Vice','Novata'])
  // Orders.
  nega(()=>b.faz('tira',{quem:c.ver.id}),'naoPode');a.faz('vice',{quem:b.ver.id});nega(()=>b.faz('tira',{quem:a.ver.id}),'naoPode');nega(()=>b.faz('vice',{quem:c.ver.id}),'naoPode');b.faz('bandeira',{bandeira:{...flag,s:9}});assert.equal(a.ver.cla.bandeira.s,9)
  // The chest.
  c.faz('doa',{g:120});assert.deepEqual([a.ver.cla.g,c.ver.g],[120,180]);nega(()=>c.faz('doa',{g:1e6}),'semGrana');nega(()=>c.faz('doa',{g:-10}),'pedido')
  // Somebody lost their code.
  const cod=await resumo('codigo novo');b.faz('socorre',{quem:c.ver.id,codigo:cod});assert.equal(w.m.volta({ficha:await resumo('x'),codigo:cod}).nick,'Novata');b.faz('socorre',{quem:a.ver.id,codigo:await resumo('do chefe')});nega(()=>c.faz('socorre',{quem:a.ver.id,codigo:cod}),'naoPode')
  // The chief goes: the second is chief; the last one out closes it.
  a.faz('sai');v=b.ver;assert.deepEqual([v.cla.chefe,v.cla.vice,v.cla.gente.length],[v.id,null,2]);assert.equal(a.ver.cla,null)
  b.faz('tira',{quem:c.ver.id});assert.equal(c.ver.cla,null);b.faz('sai');assert.equal(w.sql('SELECT count(*) n FROM cla')[0].n,0);assert.equal(w.sql('SELECT count(*) n FROM convite')[0].n,0);assert.equal(w.sql('SELECT count(*) n FROM diario')[0].n,0)
  nega(()=>a.faz('aceita',{convite}),'convite')
})

test('an invitation runs out, a clan fills up, and an invited friend comes in without the word',async()=>{
  const w=novo(),a=await w.gente('Chefe');a.faz('funda',{nome:'Lotado',alianca:'nacao',bandeira:{}});const {convite}=a.faz('convida')
  const g=await w.gente('Amiga',{porta:false,convite});assert.equal(g.ver.cla.nome,'Lotado')
  for(let i=2;i<MEMBROS;i++)await w.gente('Gente '+i,{porta:false,convite});await assert.rejects(w.gente('Demais',{porta:false,convite}),e=>e.erro==='claCheio');assert.equal(w.sql('SELECT count(*) n FROM conta')[0].n,MEMBROS,'nothing is left of the one who did not get in')
  // With the family's word, an invitation that is no good does not keep anybody out.
  assert.equal((await w.gente('Primo',{convite})).ver.cla,null);assert.equal((await w.gente('Prima',{convite:'nadanada'})).ver.cla,null)
  g.faz('sai');w.t+=8*DIA;await assert.rejects(w.gente('Tarde',{porta:false,convite}),e=>e.erro==='convite');assert.notEqual(a.faz('convida').convite,convite)
})

test('whoever wants out is wiped out',async()=>{
  const w=novo(),a=await w.gente('Chefe'),b=await w.gente('Fica');a.faz('funda',{nome:'Um clã',alianca:'vida',bandeira:{}});b.faz('aceita',{convite:a.faz('convida').convite});a.faz('feitos',{lista:[{id:'z',ev:'rua'}]});a.faz('mochila',{poe:{'familia-libertos':'{}'}});const id=a.ver.id
  assert.deepEqual(a.faz('apaga'),{saiu:true});for(const t of ['aparelho','item','feito','recibo','mochila'])assert.equal(w.sql(`SELECT count(*) n FROM ${t} WHERE conta=?`,id)[0].n,0,t);assert.equal(b.ver.cla.chefe,b.ver.id)
})

test('the clan knows when it was last looked after',async()=>{
  const w=novo(),a=await w.gente('Só');a.faz('funda',{nome:'Sozinho',alianca:'vida',bandeira:{}});const visto=()=>w.sql('SELECT visto FROM cla')[0].visto,t=visto();w.t+=5*60e3;a.ver;assert.equal(visto(),t);w.t+=20*DIA;a.ver;assert.equal(visto(),w.t)
})

test('a database made before a change gets it once, with all that was in it',()=>{
  const db=new DatabaseSync(':memory:'),sql=(q,...a)=>db.prepare(q).all(...a).map(r=>({...r}))
  const junto=f=>{db.exec('BEGIN');try{const r=f();db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}
  // As the first server left it: the tables, and somebody in them.
  for(const q of ESQUEMA)db.exec(q)
  sql("INSERT INTO conta(id,nick,codigo,g,criada,vista) VALUES('a','Zé','c',42,1,1)")
  assert.equal(sql('PRAGMA table_info(conta)').some(c=>c.name==='tudo'),false)
  prepara(sql,junto);assert.deepEqual(sql('SELECT nick,g,tudo FROM conta'),[{nick:'Zé',g:42,tudo:0}])
  // Again and again it changes nothing, even if the count of what was done got lost.
  prepara(sql,junto);sql("DELETE FROM meta WHERE k='esquema'");prepara(sql,junto)
  assert.deepEqual(sql('SELECT nick,g,tudo FROM conta'),[{nick:'Zé',g:42,tudo:0}]);assert.equal(sql("SELECT v FROM meta WHERE k='esquema'")[0].v,'1')
})

test('the owner opens everything for somebody, who pays for nothing and has none of the owner\'s tools',async()=>{
  const w=novo(),a=await w.gente('Dono'),b=await w.gente('Filho'),c=await w.gente('Primo');w.m.dono({ficha:a.ficha})
  b.faz('escolhe',{heroi:['jose','bruna'],poder:['corda']});nega(()=>b.faz('compra',{tipo:'heroi',id:'leandro'}),'semGrana')
  for(const q of [b,c])nega(()=>q.faz('libera',{quem:b.ver.id,sim:true}),'naoPode')
  nega(()=>a.faz('libera',{quem:'ninguem',sim:true}),'naoPode')
  a.faz('libera',{quem:b.ver.id,sim:true});let v=b.ver;assert.deepEqual([v.tudo,v.dono,v.escolheu,v.g],[true,false,true,300])
  // Bought for nothing, the Captain too; and what is earned is still earned.
  v=b.faz('compra',{tipo:'heroi',id:'leandro'});assert.equal(v.g,300);assert.ok(v.itens.heroi.leandro)
  v=b.faz('compra',{tipo:'poder',id:'voador'});assert.ok(v.itens.poder.voador);assert.equal(b.faz('feitos',{lista:[{id:'r1',ev:'missao:x'}]}).g,700)
  for(const [f,p] of [['turma',{}],['presente',{quem:c.ver.id,g:1}],['expulsa',{quem:c.ver.id}],['recomeca',{certeza:'recomecar'}]])nega(()=>b.faz(f,p),'naoPode')
  assert.deepEqual(a.faz('turma').turma.map(o=>[o.nick,o.tudo]).sort(),[['Dono',0],['Filho',1],['Primo',0]])
  // One who had not chosen yet skips the choice while everything is open, and makes it when it no longer is.
  a.faz('libera',{quem:c.ver.id,sim:true});assert.equal(c.ver.escolheu,true);a.faz('libera',{quem:c.ver.id,sim:false});assert.deepEqual([c.ver.tudo,c.ver.escolheu],[false,false])
  // Taken back, what was theirs stays theirs, and things cost again.
  a.faz('libera',{quem:b.ver.id,sim:false});v=b.ver;assert.deepEqual([v.tudo,v.escolheu,!!v.itens.heroi.leandro],[false,true,true])
  nega(()=>b.faz('compra',{tipo:'heroi',id:'miguel'}),'semGrana')
})

test('the world begins again for everybody: all that was won goes, and who they are stays',async()=>{
  const w=novo(),a=await w.gente('Dono'),b=await w.gente('Filho'),c=await w.gente('Primo');w.m.dono({ficha:a.ficha});a.faz('libera',{quem:b.ver.id,sim:true})
  c.faz('escolhe',{heroi:['jose','bruna'],poder:['corda']});c.faz('feitos',{lista:[{id:'r1',ev:'missao:x'},{id:'r2',ev:'salvou:rafael'}]})
  c.faz('mochila',{poe:{'familia-missoes':'{"x":1}'}});c.faz('funda',{nome:'Os Primos',alianca:'vida',bandeira:{f:1}});c.faz('doa',{g:100})
  let v=c.ver;assert.deepEqual([v.g,v.m,!!v.itens.heroi.rafael,v.cla.g,v.era],[800,6,true,100,0])
  // Only the owner, and only when it is meant.
  nega(()=>c.faz('recomeca',{certeza:'recomecar'}),'naoPode');nega(()=>a.faz('recomeca',{}),'pedido');nega(()=>a.faz('recomeca',{certeza:'sim'}),'pedido')
  v=a.faz('recomeca',{certeza:'recomecar'});assert.deepEqual([v.recomecou,v.era,v.dono,v.escolheu],[true,1,true,true])
  // A phone that has not heard is told, and nothing of before is taken from it.
  assert.throws(()=>c.faz('feitos',{lista:[{id:'r3',ev:'missao:y'}]}),e=>e.erro==='era'&&e.mais.era===1)
  assert.throws(()=>c.faz('mochila',{poe:{'familia-missoes':'{"x":1,"y":1}'}}),e=>e.erro==='era')
  v=c.ver;assert.deepEqual([v.era,v.nick,v.g,v.m,v.escolheu,Object.keys(v.itens).length],[1,'Primo',300,0,false,0])
  assert.deepEqual([v.cla.nome,v.cla.g,v.cla.chefe,v.cla.diario[0].oque],['Os Primos',0,v.id,'recomecou'])
  // From the top: the choice again, and the same deeds pay again.
  c.era=1;c.faz('escolhe',{heroi:['leandro','miguel'],poder:['forte']});v=c.faz('feitos',{lista:[{id:'r1',ev:'missao:x'},{id:'r2',ev:'salvou:rafael'}]})
  assert.deepEqual([v.g,v.m,Object.keys(v.itens.heroi).sort().join()],[900,6,'leandro,miguel,rafael']);assert.deepEqual(c.faz('mochila',{traz:true}).mochila,{})
  // Who has everything open still has, and the code still opens the account.
  b.era=1;v=b.ver;assert.deepEqual([v.tudo,v.escolheu,v.g],[true,true,300]);assert.equal(w.m.volta({ficha:await resumo('outro'),codigo:c.codigo}).nick,'Primo')
  a.era=1;assert.equal(a.faz('recomeca',{certeza:'recomecar'}).era,2)
})

test('a phone can tell whether the code it keeps is still the one',async()=>{
  const w=novo(),a=await w.gente('Zé');assert.equal(a.ver.cod,a.codigo.slice(0,8))
  const novoC=await resumo('novo');assert.equal(a.faz('codigo',{codigo:novoC}).cod,novoC.slice(0,8))
})

test('ships: one more small one and one capital, sold for half to change; parts by the step',async()=>{
  const w=novo(),a=await w.gente('Nave'),b=(tipo,id,de=0)=>a.faz('compra',{tipo,id,de});a.faz('escolhe',{heroi:['jose','bruna'],poder:['corda']});da(w,a,{g:20000,c:500})
  assert.deepEqual(b('nave','besouro').itens.nave,{besouro:[1]});nega(()=>b('nave','marimbondo'),'semVagaClasse');b('nave','sucuri');nega(()=>b('nave','jabuticaba'),'pedido')
  const g=a.ver.g;a.faz('vende',{tipo:'nave',id:'besouro'});assert.equal(a.ver.g,g+600);b('nave','marimbondo');assert.deepEqual(Object.keys(a.ver.itens.nave).sort(),['marimbondo','sucuri'])
  b('peca','motor');for(let i=1;i<5;i++)b('peca','motor',i);assert.deepEqual(a.ver.itens.peca.motor,[5]);assert.equal(a.ver.c,500-15-25-40-60-90);b('peca','motor',5);assert.deepEqual(a.ver.itens.peca.motor,[5])
})
