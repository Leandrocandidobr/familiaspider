// The great ship on several phones: the room (game/junto/sala.js), who sits
// where and how the ship is followed (cosmos/tripulacao.js), and the war as it
// is seen by those who only follow it (cosmos/guerra.js).
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
globalThis.window??=globalThis;globalThis.addEventListener??=()=>{};globalThis.location??={hostname:'localhost',search:'',href:'http://localhost/'}
const fake=()=>new Proxy(()=>{},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?1:fake(),apply:()=>fake(),set:()=>true});globalThis.document??={createElement:()=>({getContext:()=>fake(),style:{}})}
const {sala,eCodigo}=await import('../src/game/junto/sala.js'),{tripulacao}=await import('../src/cosmos/tripulacao.js'),{MUNDOS}=await import('../src/cosmos/mundos.js')
await import('../src/cosmos/porto.js');await import('../src/cosmos/forte.js')
const {estacoes}=await import('../src/cosmos/estacao.js'),{guerra}=await import('../src/cosmos/guerra.js'),{tiros}=await import('../src/cosmos/tiros.js'),{pilotagem}=await import('../src/cosmos/nave.js')
const V=(...a)=>new T.Vector3(...a),espera=ms=>new Promise(f=>setTimeout(f,ms)),ate=async(f,ms=6000)=>{const t=performance.now();while(!f()&&performance.now()-t<ms)await espera(25);return !!f()}
function dado(a){return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// A line that is slow, loses some of what it is given and mixes the order.
function relé(perda=.08,vezes=6){
  const canais=new Map()
  return async({channels,hear})=>{const eu={hear};for(const c of channels){if(!canais.has(c))canais.set(c,new Set());canais.get(c).add(eu)}
    return {ligada:true,async send(c,m){const t=JSON.stringify(m);for(const o of canais.get(c)??[])if(o!==eu&&Math.random()>=perda)setTimeout(()=>o.hear(c,JSON.parse(t)),(50+90*Math.random())/vezes)},close(){for(const s of canais.values())s.delete(eu)}}}
}
const quarto=(nome,linha,o={})=>{const a={nome,log:[],ouviu:[]};a.S=sala({palavra:'x',casa:'nave',vagas:4,nome:()=>nome,sobre:()=>({h:nome}),linha,faz:()=>null,...o,ao:{caiu:t=>a.log.push(t),aviso:t=>a.log.push(t),chega:(m,id)=>a.ouviu.push([m.q,m.k,id])}});return a}

test('a room for four: heard of, entered, full, and closed',{timeout:60000},async t=>{
  const linha=relé(),l=['Pai','Filho','Mãe','Prima','Vizinho'].map(n=>quarto(n,linha)),[A,B,C,D,E]=l;t.after(()=>{for(const a of l)a.S.fim()});for(const a of l)a.S.ouveSalas()
  const id=await A.S.abre();assert.ok(eCodigo(id));assert.ok(await ate(()=>B.S.salas.size));assert.equal(B.S.salas.get(id).nome,'Pai')
  for(const a of [B,C,D])assert.equal(await a.S.bate(id),true,a.nome);assert.equal(await E.S.bate(id),'cheia');assert.equal(E.S.on,false);assert.ok(await ate(()=>[A,B,C,D].every(a=>a.S.gente.size===4)));assert.equal(D.S.gente.get(B.S.eu).sobre.h,'Filho')
  // What must arrive does, once each, to whoever it is for; and from who came in, only to the one who opened it.
  for(let k=0;k<30;k++)A.S.manda({q:'x',k});B.S.manda({q:'y',k:1});A.S.pra(C.S.eu,{q:'so',k:2});await espera(1600)
  for(const a of [B,C,D])assert.deepEqual(a.ouviu.filter(o=>o[0]==='x').map(o=>o[1]).sort((x,y)=>x-y),Array.from({length:30},(_,k)=>k),a.nome);assert.equal(A.ouviu.filter(o=>o[0]==='y').length,1);assert.equal(C.ouviu.filter(o=>o[0]==='so').length,1);assert.equal(D.ouviu.some(o=>o[0]==='y'||o[0]==='so'),false)
  // One goes, and there is room; the one who opened it goes, and all know.
  D.S.larga();assert.ok(await ate(()=>A.S.gente.size===3));assert.equal(await E.S.bate(id),true);A.S.larga();assert.ok(await ate(()=>[B,C,E].every(a=>!a.S.on)));for(const a of [B,C,E])assert.ok(a.log.includes('Quem chamou saiu.'),a.nome);assert.equal(await D.S.bate(id),'ninguem')
})
test('a phone that was away for a while comes in again by itself',{timeout:40000},async t=>{
  const linha=relé(0),A=quarto('Pai',linha,{perde:1300}),B=quarto('Filho',async o=>{const l=await linha({...o,hear:(c,m)=>{if(!longe)o.hear(c,m)}});return {ligada:true,async send(c,m){if(!longe)return l.send(c,m)},close(){l.close()}}});let longe=false;t.after(()=>{A.S.fim();B.S.fim()})
  const id=await A.S.abre();assert.equal(await B.S.bate(id),true);longe=true;assert.ok(await ate(()=>A.S.gente.size===1,5000));assert.ok(A.log.includes('Filho caiu'));longe=false;assert.ok(await ate(()=>A.S.gente.size===2,9000));await espera(300);assert.equal(B.S.on,true);assert.equal(B.S.gente.size,2);assert.equal(B.log.some(x=>/caiu/.test(x)),false)
})
test('two that speak differently do not mix',{timeout:30000},async t=>{const linha=relé(0),A=quarto('A',linha,{fala:1}),B=quarto('B',linha,{fala:2});t.after(()=>{A.S.fim();B.S.fim()});const id=await A.S.abre();assert.equal(await B.S.bate(id),'versao')})

// Somebody aboard, with nothing drawn.
function aBordo(nome,linha){
  const a={nome,log:[],assento:null,onde:'porto',fase:'voo',nave:pilotagem(),miras:Object.fromEntries(['esquerda','cima','direita'].map(k=>[k,{yaw:0,pitch:0}])),tiros:[],pediu:[]}
  a.gue={atual:null,caiu:false,foto:()=>({m:[],d:[]}),espelha(){a.espelhou=true},reflete(v){a.reflexo=v}}
  a.R=tripulacao({palavra:'x',nome:()=>nome,sobre:()=>({h:nome}),nave:a.nave,gue:a.gue,painel:{diz:t=>a.log.push(t)},som(){},linha,faz:()=>null,eu:{get assento(){return a.assento},levanta(){a.senta(null)},miras:a.miras,pessoa:()=>[1,0,2,3,0],estado:()=>({d:a.onde,f:a.fase}),fase_(f){a.fase=f},decola(){a.fase='sobe'},atraca(){a.fase='chao'},buzina(){a.log.push('fom')},missao(i,q){a.pediu.push([i,q])},dispara(k,m){a.tiros.push([k,...m])},
    async vaiPara(d,p){await espera(30);a.onde=d;a.nave.p.copy(p)},preve(dt,i){a.nave.passo(dt,{x:i.x||0,y:i.y||0,turbo:i.grip,freio:i.dive},{acima:V(0,1,0),liga:1,alt:0,minimo:46,manobra:.62})},async entraNela(){await espera(40);a.dentro=true},saiDela(t){a.dentro=false;a.log.push(t)}}})
  a.senta=k=>{a.assento=k;a.R.senta(k)};return a
}
test('four aboard: each has a seat, one flies, the guns of the others are shot where the ship is',{timeout:90000},async t=>{
  const linha=relé(),l=['Pai','Filho','Mãe','Prima'].map(n=>aBordo(n,linha)),[A,B,C,D]=l,relogio=setInterval(()=>{for(const a of l){if(a===A&&a.R.dono)a.nave.passo(1/30,a.R.piloto()??{x:.4,y:0},{acima:V(0,1,0),liga:1,alt:0,minimo:46,manobra:.62});else if(a.R.visita)a.R.segue(1/30,a.assento==='piloto'?a.pau:null);a.R.passo(1/30)}},1000/30);t.after(()=>{clearInterval(relogio);for(const a of l)a.R.fim()})
  const id=await A.R.abre();assert.ok(eCodigo(id));for(const a of [B,C,D]){assert.equal(await a.R.entra(id),true);assert.ok(a.dentro&&a.reflexo&&a.R.visita)}
  B.senta('piloto');await espera(400);assert.equal(A.R.quem('piloto'),'Filho');assert.ok(await ate(()=>C.R.quem('piloto')==='Filho'));
  // Two of them for one gun: one has it.
  C.senta('cima');D.senta('cima');await espera(900);const dono=[C,D].find(a=>A.R.assentoDe(a.R.sala.eu)==='cima'),outro=dono===C?D:C;assert.ok(dono);assert.equal(A.R.assentoDe(outro.R.sala.eu),null);assert.equal(outro.R.quem('cima'),dono.nome);assert.equal(outro.assento,null,'and gets up from there');assert.equal(dono.assento,'cima');outro.senta('direita');await espera(500);assert.equal(A.R.assentoDe(outro.R.sala.eu),'direita')
  // The one at the wheel turns, and it is turned; the gun is shot where it points.
  B.pau={x:1,y:0,grip:true};const giro=()=>{B.R.stick(B.pau);dono.miras.cima.yaw=.7;dono.R.fogo(true)};for(let i=0;i<30;i++){giro();await espera(50)}const f0=A.nave.frente.clone();for(let i=0;i<20;i++){giro();await espera(50)}assert.ok(A.nave.frente.angleTo(f0)>.15,'it turns');assert.ok(A.nave.v.length()>60);assert.ok(A.tiros.length>4&&A.tiros.every(o=>o[0]==='cima')&&Math.abs(A.tiros.at(-1)[1]-.7)<.01)
  // Everybody is where it is, near enough.
  for(const a of [B,C,D]){assert.ok(a.nave.p.distanceTo(A.nave.p)<A.nave.v.length()*.75+4,a.nome+' '+a.nave.p.distanceTo(A.nave.p).toFixed(1));assert.ok(a.nave.q.angleTo(A.nave.q)<.6,a.nome+' '+a.nave.q.angleTo(A.nave.q))}
  // To another world, with all of them.
  A.onde='lua';A.nave.p.set(5000,900,-300);assert.ok(await ate(()=>[B,C,D].every(a=>a.onde==='lua'&&a.nave.p.distanceTo(A.nave.p)<200)));
  // What is asked for from another seat.
  C.R.pede('defesa');C.R.avisa('buzina');C.R.avisa('atraca');B.R.avisa('atraca');await espera(1300);assert.deepEqual(A.pediu,[['defesa','Mãe']]);for(const [a,n] of [[A,1],[B,1],[C,0],[D,1]])assert.equal(a.log.filter(x=>x==='fom').length,n,a.nome);assert.equal(A.fase,'chao')
  // Somebody's phone falls asleep: nobody holds the stick. And the captain goes.
  dono.R.passo=()=>{};B.pau={x:0,y:0};B.R.passo=()=>{};await espera(1500);assert.deepEqual([A.R.piloto().x,A.R.piloto().turbo],[0,false]);const n=A.tiros.length;await espera(500);assert.equal(A.tiros.length,n);await espera(2600);assert.equal(A.R.piloto(),null,'and then it flies by itself');A.R.larga();assert.ok(await ate(()=>[B,C,D].every(a=>a.dentro===false&&a.reflexo===false)));assert.equal(A.R.gente,1)
})

const {CRUZEIRO,CANHOES}=await import('../src/cosmos/capivara.js')
// One phone's war, with nothing drawn. `gente`: how many are aboard.
function guerraDe(onde,gente=3){
  const cena=new T.Scene(),nave=pilotagem(),material=()=>({uniforms:{claro:{value:0},tom:{value:V()}},dispose(){}}),frota={faz:()=>({g:new T.Group(),mat:material(),forca:{value:0},corFogo:{value:V()},L:12,solta(){}})},bolas=tiros(cena),est=estacoes({cena,tinta:{comum:material}}),o={nave,bolas,ditos:[],sons:[],reboques:0,titulo:''}
  const eu={modo:'perto',fase:'voo',dono:{id:onde,m:MUNDOS[onde],estacao:true},minha:{L:46,qual:'capivara'},acima:V(0,1,0),calado:false,gente,abala(){},reboca(){o.reboques++;o.g.conserta();if(o.g.atual)o.g.recomeca();nave.p.set(0,90,420)},aPe(x,fim){fim()},clarao(){},sumiu(id){est.acha(id).sumiu=true}}
  o.eu=eu;o.g=guerra({cena,tinta:{comum:material},u:{time:{value:0}},nave,painel:{letreiro(a){o.ditos.push(a)},diz(a){o.ditos.push(a)},objetivo(a,b){o.titulo=b}},som:n=>o.sons.push(n),po:{solta(){},roda(){},origem:null},bolas,leve:false,low:true,sente(){},estac:est,eu});o.g.pronta(frota);o.est=est;nave.p.set(0,90,420);return o
}
test('who only follows the war sees the same war, and none of it of their own making',()=>{
  const era=Math.random;let maior=0
  for(const [id,onde,pula] of [['defesa','porto'],['escolta','porto'],['encouracado','porto'],['cerco','porto'],['assalto','forte',2]]){
    const r=dado(11),missao=[...CRUZEIRO,...MUNDOS.porto.missoes].find(m=>m.id===id),A=guerraDe(onde),B=guerraDe(onde),n=V(),i={x:0,y:0};Math.random=r;B.g.reflete(true);B.g.espelha(JSON.parse(JSON.stringify(A.g.foto())),1);A.g.comeca(missao,{mundo:'teste',pula:pula??0});let t=0,vez=0,longe=0,quantos=0,igual=0,vistos=0,maxB=0
    try{for(;t<(id==='cerco'?90:420)&&A.g.atual;t+=1/30){
      const L=[...A.g.alvos].sort((a,b)=>a.p.distanceTo(A.nave.p)-b.p.distanceTo(A.nave.p)),am=A.g.amigo,alvo=am&&am.p.distanceTo(A.nave.p)>260?am:L[0]??am
      if(alvo){
        // (Round the fortress, not into it.)
        const reto=onde==='porto'||A.est.raio(MUNDOS[onde],A.nave.p,alvo.p)>.97,para=reto?alvo.p.clone():alvo.p.clone().multiply(V(2.2,0,2.2)).setY(150),d=para.sub(A.nave.p).normalize(),q=d.clone().applyQuaternion(A.nave.q.clone().invert());i.x+=(Math.max(-1,Math.min(1,Math.atan2(q.x,-q.z)*1.3))-i.x)*.1;i.y+=(Math.max(-1,Math.min(1,Math.asin(Math.max(-1,Math.min(1,q.y)))*1.3))-i.y)*.1;i.turbo=reto&&alvo.p.distanceTo(A.nave.p)>450
        // Three guns, each at one of them.
        if(Math.round(t*30)%4===0)for(const [k,o] of L.slice(0,3).entries())if(o.p.distanceTo(A.nave.p)<700)A.g.atira(A.nave.p.clone(),o.p.clone().sub(A.nave.p).normalize(),{alvo:o,de:k})}
      A.nave.passo(1/30,i,{liga:1,alt:0,minimo:46,manobra:.62});A.est.barra(MUNDOS[onde],A.nave.p,14,n);if(A.nave.p.y>-5&&A.nave.p.y<16&&Math.hypot(A.nave.p.x,A.nave.p.z)<130)A.nave.p.y=16;A.g.passo(1/30);A.bolas.passo(1/30,(o,a,b)=>A.g.acerta(o,a,b))
      // Every so often, all there is to tell, as it goes over the line.
      if(++vez%4===0){const x=JSON.stringify(A.g.foto());maior=Math.max(maior,x.length);B.nave.p.copy(A.nave.p);B.nave.q.copy(A.nave.q);B.nave.v.copy(A.nave.v);B.g.espelha(JSON.parse(x),1)}
      B.g.passo(1/30);B.bolas.passo(1/30,(o,a,b)=>B.g.acerta(o,a,b));maxB=Math.max(maxB,B.bolas.lista.length)
      if(vez%4===0&&vez>8){for(const f of A.g.maus){const g=f.partes?B.g.maus.find(o=>o.partes):B.g.maus.find(o=>o.id==='r'+f.id.slice(1));quantos++;if(!g)continue;vistos++;longe+=g.p.distanceTo(f.p)}igual+=A.g.coisas.length===B.g.coisas.length&&A.g.coisas.every((o,k)=>Math.abs(o.hp-B.g.coisas[k].hp)<o.hpMax*.02)?1:0;assert.ok(B.g.maus.every(f=>Number.isFinite(f.p.x+f.p.y+f.p.z+f.q.w)),id)}
    }
    // And the last of it.
    for(let k=0;k<3;k++){B.g.espelha(JSON.parse(JSON.stringify(A.g.foto())),1);B.g.passo(1/30)}}finally{Math.random=era}
    if(id!=='cerco')assert.ok(!A.g.atual,`${id}: ${t.toFixed(0)} s, ${A.titulo}`);assert.ok(quantos>50&&vistos>=quantos*.97,`${id}: ${vistos} of ${quantos}`);assert.ok(longe/vistos<14,`${id}: off by ${(longe/vistos).toFixed(1)} m`)
    assert.equal(B.g.maus.length,A.g.maus.length,id);assert.equal(!!B.g.chefao,!!A.g.chefao,id);assert.equal(B.g.coisas.length,A.g.coisas.length,id);assert.equal(B.titulo,A.titulo,id);assert.ok(maxB>0,id);assert.equal(B.reboques,0,id)
    // What was said there is said here, once.
    const falou=A.ditos.filter(x=>x&&x!=='Missão');for(const x of new Set(falou.slice(-6)))assert.ok(B.ditos.includes(x),`${id}: "${x}" was not heard`);assert.ok(B.ditos.length<=A.ditos.length+1,id);if(id!=='cerco')assert.equal(B.sons.filter(x=>x==='venceu').length,1,id);else assert.ok(A.g.maus.length>0||t>=89)
    B.g.reflete(false);assert.equal(B.g.maus.length+B.g.coisas.length,0,id);assert.equal(B.g.brigando,false)
  }
  assert.ok(maior<5200,'what is told at a time is little: '+maior)
})
