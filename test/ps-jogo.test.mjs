import test from 'node:test'
import assert from 'node:assert/strict'
import {le} from './ps-mapas.test.mjs'
import {partida,TEMPO,GANHO,nada} from '../src/ps/jogo.js'
import {bots} from '../src/ps/bots.js'
import {doTime,GENTE,TIMES} from '../src/ps/elenco.js'
import {ARMAS,fere} from '../src/ps/armas.js'
import {mundo,ALTO,LARGO} from '../src/ps/fisica.js'

const mapas=['poeira','reparticao','rodoviaria','camelodromo','obra'],prontos=new Map(),mapa=id=>{if(!prontos.has(id))prontos.set(id,le(id));return prontos.get(id)}
const sorte=(s=1234)=>()=>(s=s*16807%2147483647)/2147483647
function mesa(op={}){const acaso=sorte(op.semente),G=partida({map:mapa(op.mapa??'poeira'),nivel:'boas',acaso,...op}),L=[];G.ouve('*',(d,q)=>L.push([q,d]));return {G,L,acaso}}
const par=(op={})=>{const o=mesa(op),{G}=o,a=G.entra({id:'a',nome:'A',time:0,heroi:'molusco'}),b=G.entra({id:'b',nome:'B',time:1,heroi:'taok'});return {...o,a,b}}
const anda=(G,s,pensa)=>{for(let i=0;i<s*60;i++)G.passo(1/60,pensa)}
const poe=(c,q)=>Object.assign(c,{vx:0,vy:0,vz:0,...q})

test('ten people, five to a side, each with a weapon of their own side',()=>{
  assert.equal(GENTE.length,10);for(const t of [0,1]){assert.equal(doTime(t).length,5);assert.equal(ARMAS[TIMES[t].rifle].time,t)}
  assert.equal(new Set(GENTE.map(g=>g.id)).size,10)
})
test('a round: time to buy, then to play; standing still until it begins',()=>{
  const {G,a}=par();G.comeca();assert.equal(G.fase,'compra');assert.equal(G.rodada,1);assert.equal(a.dinheiro,GANHO.comeco)
  const x=a.c.x,z=a.c.z;a.e={...nada(),z:-1};anda(G,1);assert.ok(Math.hypot(a.c.x-x,a.c.z-z)<.05);anda(G,TEMPO.compra);assert.equal(G.fase,'joga');anda(G,1);assert.ok(Math.hypot(a.c.x-x,a.c.z-z)>1)
})
test('before the first round the number of the round is a number',()=>{const {G}=par();assert.equal(G.rodada,0)})
test('a shot to the head hurts more than one to the body, and a coat takes some of it',()=>{
  const c=fere('aca',10,'cabeca',0).dano,d=fere('aca',10,'corpo',0).dano;assert.ok(c>d*2);assert.ok(fere('aca',10,'corpo',100).dano<d)
})
test('whoever aims at somebody in the open paints them, and is paid for it',()=>{
  const {G,a,b,L}=par();G.comeca();anda(G,TEMPO.compra+.1);const [x,z]=G.map.nasce.ataque[0];poe(a.c,{x,z,y:a.c.y});poe(b.c,{x:x+3,z,y:a.c.y});a.yaw=-Math.PI/2;a.pitch=0;const din=a.dinheiro
  for(let i=0;i<600&&b.vivo;i++){a.e={...nada(),atira:i%2===0};a.pitch=Math.atan2(b.c.y+1.1-a.c.y-a.olho,3)-a.recuo[0];a.yaw=-Math.PI/2-a.recuo[1];poe(a.c,{x,z});poe(b.c,{x:x+3,z});G.passo(1/60)}
  assert.equal(b.vivo,false);assert.equal(a.k,1);assert.ok(a.dinheiro>=din+GANHO.pinta);assert.ok(L.some(([q,d])=>q==='pintou'&&d.o===b&&d.por===a));assert.equal(G.fase,'fim');assert.deepEqual(G.placar,[1,0])
})
test('the knife from behind is enough, at once, and pays more',()=>{
  const {G,a,b}=par();G.comeca();anda(G,TEMPO.compra+.1);const [x,z]=G.map.nasce.ataque[0];poe(a.c,{x,z,y:a.c.y});poe(b.c,{x:x+1,z,y:a.c.y});a.yaw=b.yaw=-Math.PI/2;a.pitch=-.25;G.troca(a,0);anda(G,.6);poe(a.c,{x,z});poe(b.c,{x:x+1,z});a.yaw=b.yaw=-Math.PI/2;const din=a.dinheiro
  assert.equal(a.mao,'faquinha');a.e={...nada(),mira:true};G.passo(1/60);assert.equal(b.vivo,false);assert.equal(a.dinheiro,Math.min(GANHO.teto,din+GANHO.faca)+GANHO.vence)
})
test('the bomb is planted where it may be, and cleaned by the others',()=>{
  const {G,a,b,L}=par();G.comeca();anda(G,TEMPO.compra+.1);const q=G.map.bombas.A;Object.assign(G.bomba,{onde:'mao',quem:'a'});poe(a.c,{x:(q.x0+q.x1)/2,z:(q.z0+q.z1)/2,y:q.y+.01,solo:true})
  a.e={...nada(),usa:true};anda(G,TEMPO.planta+.3);assert.equal(G.bomba.onde,'plantada');assert.equal(G.bomba.sitio,'A');a.e=nada();poe(b.c,{x:G.bomba.x+.5,z:G.bomba.z,y:G.bomba.y+.01,solo:true});b.e={...nada(),usa:true};anda(G,TEMPO.limpa+.4)
  assert.equal(G.bomba.onde,'limpa');assert.deepEqual(G.placar,[0,1]);assert.ok(L.some(([q])=>q==='limpou'))
})
test('nobody is pushed into a wall by who stands by them, and who is in one gets out',()=>{
  const {G,a,b,acaso}=par({mapa:'reparticao'});G.comeca();anda(G,TEMPO.compra+.1);const M=G.M
  for(let k=0;k<120;k++){const s=G.K.sorte(1,1,43,41,acaso);poe(a.c,{x:s.x,z:s.z,y:s.y+.01});if(!M.cabe(a.c.x,a.c.y,a.c.z,ALTO,LARGO))continue;poe(b.c,{x:s.x+.3*(acaso()-.5),z:s.z+.3*(acaso()-.5),y:s.y+.01});a.vivo=b.vivo=true;for(let i=0;i<30;i++)G.passo(1/60);assert.ok(M.cabe(a.c.x,a.c.y+.02,a.c.z,ALTO,LARGO),`${a.c.x},${a.c.z}`)}
  const N=mundo({solidos:new Float32Array([2,0,2,4,3,4,0,1]),x:10,z:10}),c={x:3.9,y:0,z:3,vx:0,vy:0,vz:0,solo:true};N.anda(c,1/60);assert.ok(N.cabe(c.x,c.y,c.z,ALTO,LARGO));assert.ok(c.x>4.3)
})
for(const id of mapas)for(const [nivel,modo] of [['cafe','bomba'],['madeirada','bomba'],['boas','mata']])test(`${id}: bots alone play a match to its end (${nivel}, ${modo})`,()=>{
  const {G,L,acaso}=mesa({mapa:id,nivel,modo,vence:2,alvo:12}),B=bots(G,{acaso});for(const t of [0,1])for(const g of doTime(t))G.entra({id:g.id,nome:g.nome,time:t,heroi:g.id,bot:true});G.comeca()
  let preso=0;const era=new Map();for(let i=0;i<60*60*12&&G.fase!=='acabou';i++){G.passo(1/60,B.pensa);if(i%60===0)for(const p of G.jogadores)if(p.vivo){assert.ok(Number.isFinite(p.c.x+p.c.y+p.c.z+p.yaw+p.dinheiro),p.id);if(!G.M.cabe(p.c.x,p.c.y+.02,p.c.z,p.c.h-.04,LARGO))preso++}}
  void era;assert.equal(G.fase,'acabou');assert.equal(preso,0);assert.ok(L.filter(([q])=>q==='pintou').length>5);if(modo==='bomba')assert.ok(Math.max(...G.placar)===2)
})

test('all begin with the same little money, and the long one is dear',()=>{
  const {G,a}=par();G.comeca();for(const p of G.jogadores)assert.equal(p.dinheiro,800)
  assert.equal(ARMAS.awpincel.preco,4750);assert.equal(G.compra(a,'awpincel'),'Falta dinheiro');assert.ok(ARMAS.matapombo.preco<2000&&ARMAS.matapombo.zoom)
})
test('whoever is ready begins at once, unless somebody else is still at the shop',()=>{
  const {G,a,b}=par();G.comeca();anda(G,1);G.pronto(a);anda(G,2);assert.equal(G.fase,'compra','the other one is still buying');G.pronto(b);anda(G,1);assert.equal(G.fase,'joga')
  const o=mesa(),c=o.G.entra({id:'a',nome:'A',time:0,heroi:'molusco'});o.G.entra({id:'taok',nome:'B',time:1,heroi:'taok',bot:true});o.G.comeca();o.G.pronto(c);anda(o.G,1);assert.equal(o.G.fase,'joga','bots keep nobody waiting')
})
test('the shop opens again for as long as one is where one began, and nowhere else',()=>{
  const {G,a}=par();G.comeca();anda(G,TEMPO.compra+.1);assert.equal(G.fase,'joga');assert.equal(G.livreDeComprar(a),true);G.passou=80;assert.equal(G.livreDeComprar(a),true)
  const b=G.map.bombas.A;poe(a.c,{x:(b.x0+b.x1)/2,z:(b.z0+b.z1)/2,y:b.y});assert.equal(G.livreDeComprar(a),false);assert.equal(G.compra(a,'capa'),'Agora não dá')
})
test('a jump: over a crate, while buying, and asked for a moment too soon',()=>{
  const {G,a}=par();G.comeca();anda(G,.5);const y=a.c.y;let alto=0;a.e.pula=true;G.passo(1/60);a.e.pula=false;for(let i=0;i<60;i++){G.passo(1/60);alto=Math.max(alto,a.c.y-y)}assert.ok(alto>1.3&&alto<1.6,'as high as '+alto)
  anda(G,1);a.e.pula=true;G.passo(1/60);a.e.pula=false;let n=0;for(;n<80&&(a.c.vy>=0||a.c.y-y>.35);n++)G.passo(1/60);a.e.pula=true;G.passo(1/60);a.e.pula=false;let outra=0;for(let i=0;i<50;i++){G.passo(1/60);outra=Math.max(outra,a.c.y-y)}assert.ok(outra>1.2,'the wish of just before landing is kept')
})
test('flour blinds whoever looks at it, less whoever does not, and nobody through a wall',()=>{
  const {G,a,b}=par();G.comeca();anda(G,TEMPO.compra+.1);const [x,z]=G.map.nasce.ataque[0],y=a.c.y;poe(a.c,{x,z,y});poe(b.c,{x:x+3,z,y});a.yaw=-Math.PI/2;b.yaw=-Math.PI/2
  G.clareia({x:x+1.5,y:y+1.2,z,por:'a',q:'farinha'});assert.ok(a.cego>2.5,'looks at it: '+a.cego);assert.ok(b.cego<a.cego*.5,'has it behind: '+b.cego);anda(G,4);assert.equal(a.cego,0)
  const s=G.map.bombas.A;G.clareia({x:(s.x0+s.x1)/2,y:s.y+1,z:(s.z0+s.z1)/2,por:'a',q:'farinha'});assert.equal(a.cego,0)
})
test('the vest is for the chest; for the head there is the helmet, at the difference in price',()=>{
  assert.equal(fere('aca',10,'cabeca',100).dano,fere('aca',10,'cabeca',0).dano);assert.ok(fere('aca',10,'cabeca',100,false,true).dano<fere('aca',10,'cabeca',0).dano)
  const {G,a}=par();G.comeca();a.dinheiro=1000;assert.equal(G.preco('capacete',a),1000);assert.equal(G.compra(a,'capa'),'');assert.equal(a.dinheiro,350);assert.equal(G.preco('capacete',a),350);assert.equal(G.compra(a,'capacete'),'');assert.equal(a.dinheiro,0);assert.equal(a.capacete,true);assert.equal(G.naoPode(a,'capacete'),'Já tem')
})
test('what is thrown comes to the hand one after another',()=>{
  const {G,a}=par();G.comeca();a.dinheiro=9000;for(const q of ['bexiga','farinha','fumace'])assert.equal(G.compra(a,q),'');const L=[];for(let i=0;i<4;i++){G.troca(a,3);L.push(a.mao)}assert.deepEqual(L,['bexiga','farinha','fumace','bexiga'])
})
test('every weapon on sale has a model, an icon and a voice of its own or of another',async()=>{
  const {LOJA,ORDEM,EXTRAS}=await import('../src/ps/armas.js'),fs=await import('node:fs'),b=fs.readFileSync(new URL('../art/ps/armas.bin',import.meta.url)),J=JSON.parse(b.subarray(4,4+b.readInt32LE(0)))
  for(const s of LOJA)for(const q of s.itens){if(EXTRAS[q])continue;assert.ok(J[q],q+' has no model');assert.ok(ORDEM.includes(q),q+' has no icon')}assert.equal(new Set(ORDEM).size,ORDEM.length)
})
