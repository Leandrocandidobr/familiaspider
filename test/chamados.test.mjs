import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const guardado=new Map();globalThis.localStorage={getItem:k=>guardado.get(k)??null,setItem:(k,v)=>guardado.set(k,String(v))}
const {alisa,trilha,pelaRede}=await import('../src/game/chamados/pista.js')
const {prazo,relogio,ENTREGAS}=await import('../src/game/chamados/pizza.js')
const {agarra,RODAS}=await import('../src/game/chamados/desgovernado.js')
const {LISTA,recorde,soma,salvas}=await import('../src/game/chamados/lista.js')
const {icons}=await import('../src/game/ui/icones.js')

// A town of n by n crossings, `lado` metres apart, one lane each way.
function cidade(n,lado=60){
  const F=[],de=new Map(),faixa=(x0,z0,x1,z1,a,b)=>{const len=Math.hypot(x1-x0,z1-z0),f={i:F.length,p:[x0,z0,(x0+x1)/2,(z0+z1)/2,x1,z1],c:[0,len/2,len],len,prox:[],peso:1,v:8,a,b};F.push(f);if(!de.has(a))de.set(a,[]);de.get(a).push(f)}
  const no=(i,j)=>i*n+j;for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=i+di,l=j+dj;if(k<0||l<0||k>=n||l>=n)continue;faixa(i*lado,j*lado,k*lado,l*lado,no(i,j),no(k,l))}
  for(const f of F)f.prox=de.get(f.b).filter(g=>g.b!==f.a).map(g=>g.i)
  return {F}
}

test('a line is walked at an even pace and its corners are rounded',()=>{
  const P=alisa([[0,0],[30,0],[30,30]],1.5,4);assert.deepEqual([P[0],P.at(-1)].map(p=>p.map(Math.round)),[[0,0],[30,30]])
  for(let i=1;i<P.length;i++)assert.ok(Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])<1.7)
  assert.ok(P.every(p=>Math.hypot(p[0]-30,p[1])>.3),'the corner itself is cut')
})
test('a ring goes on for ever, and an open line stops at its end',()=>{
  const r=trilha([[0,0],[20,0],[20,20],[0,20],[0,0]],true);assert.equal(Math.round(r.len),80)
  for(const s of [3,41,79])for(const k of [-1,1,5]){const a=r.lugar(s),b=r.lugar(s+k*r.len);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-3)}
  const a=trilha([[0,0],[10,0]]).lugar(99);assert.deepEqual([a.x,a.z],[10,0]);assert.ok(Math.abs(a.yaw-Math.PI/2)<1e-6)
})
test('the way with no brakes closes on itself, lane after lane, wherever it begins',()=>{
  const rede=cidade(5);for(const [x,z] of [[30,0],[120,90],[240,200]]){
    const t=pelaRede(rede,{x,z},460);assert.ok(t,'a way from '+x+','+z);assert.ok(t.volta&&t.len>250&&t.len<1600,String(t.len))
    const a=t.lugar(0),b=t.lugar(t.len-.01);assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.2)
    const c=t.lugar(t.comeco);assert.ok(Math.hypot(c.x-x,c.z-z)<14,'it begins near the place')
  }
})
test('it keeps out of where nothing may go, and gives up where there is no way round',()=>{
  const rede=cidade(5),t=pelaRede(rede,{x:30,z:0},460,(x,z)=>x>130);assert.ok(t);for(let s=0;s<t.len;s+=2)assert.ok(t.lugar(s).x<=130)
  assert.equal(pelaRede(cidade(2),{x:900,z:900},460),null)
  const beco={F:[{i:0,p:[0,0,50,0,100,0],c:[0,50,100],len:100,prox:[],peso:1}]};assert.equal(pelaRede(beco,{x:20,z:0},460),null)
})
test('what was held of a runaway by thirds is not lost, and two hold it sooner than one',()=>{
  const {segura}=RODAS.carro;let f=0,t=0;while(f<1&&t<30){f=agarra(f,1/60,1,segura);t+=1/60}assert.ok(Math.abs(t-segura)<.1)
  let d=0,q=0;while(d<1){d=agarra(d,1/60,2,segura);q+=1/60}assert.ok(q<t*.7)
  f=.5;for(let i=0;i<3000;i++)f=agarra(f,1/60,0,segura);assert.ok(Math.abs(f-1/3)<1e-6)
  assert.ok(RODAS.onibus.segura>RODAS.carro.segura&&RODAS.onibus.povo.length>=3)
})
test('the pizza clock gives small legs time enough, more of it the farther and the higher',()=>{
  assert.equal(ENTREGAS,3);for(const d of [30,60,100,180]){const s=prazo(d);assert.equal(s%5,0);assert.ok(d/s<4.6,`${d} m em ${s} s`)}
  assert.ok(prazo(100)>prazo(40)&&prazo(60,40)>prazo(60));assert.deepEqual([0,5,59.9,60,125].map(relogio),['0:00','0:05','0:59','1:00','2:05'])
})
test('the best time is kept, and people helped are counted beside it',()=>{
  assert.equal(recorde('pizza'),0);recorde('pizza',92);soma(3);assert.equal(recorde('pizza'),92);assert.equal(salvas(),3);recorde('pizza',71);assert.equal(recorde('pizza'),71)
  assert.match(LISTA.find(c=>c.id==='pizza').text,/recorde: 1:11/)
})
test('every call in the guide is one the city can make, with a picture of its own',()=>{
  const src=readFileSync(new URL('../src/game/chamados/index.js',import.meta.url),'utf8'),tipos=src.slice(src.indexOf('const TIPOS={'),src.indexOf('export const tipos')),ids=[...tipos.matchAll(/^ {2}([a-z]+):\{icon:'([a-z]+)'/gm)]
  assert.deepEqual(ids.map(m=>m[1]).sort(),LISTA.map(c=>c.id).sort());assert.equal(LISTA.length,11)
  for(const [,id,icon] of ids){assert.ok(icons[icon],icon);assert.equal(LISTA.find(c=>c.id===id).icon,icon)}
  for(const c of LISTA)assert.ok(c.name&&c.com&&c.text.length>20,c.id)
})
test('a call that comes by itself asks first, and is gone if it is let pass',()=>{
  const src=readFileSync(new URL('../src/game/chamados/index.js',import.meta.url),'utf8'),tipos=src.slice(src.indexOf('const TIPOS={'),src.indexOf('export const tipos'))
  // Each has its question, a yes and a no, and none is on the map before the yes.
  assert.equal((tipos.match(/convite:/g)??[]).length,LISTA.length)
  assert.match(src,/Vou lá!/);assert.match(src,/Recusar/);assert.match(src,/alvos:\(\)=>atual&&aceito\?atual\.alvos\(\):\[\]/)
  const [,t]=src.match(/const CONVITE=(\d+)/);assert.ok(t>=10&&t<=20)
})
