import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {carta} from '../src/cosmos/carta.js'
import {MUNDOS,ORDEM,RT,mundo,sorteado} from '../src/cosmos/mundos.js'
import {pilotagem,rasgo} from '../src/cosmos/nave.js'
import {assa,alturaDo} from '../src/cosmos/mapa.js'
import {dado,semente,sorte} from '../src/cosmos/ruido.js'
import {CIDADES} from '../src/cosmos/cidades.js'

const perto=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m??''} ${a} ~ ${b}`),mundos=()=>ORDEM.map(id=>MUNDOS[id])
await import('../src/cosmos/conteudo.js')

test('what is on the sheet is where it is in space, and back',()=>{
  const c=carta(),meio=new T.Vector3(3e6,-2e6,1e6),R=160e3;c.poe(meio,R,new T.Vector3(.3,.5,-.8),12)
  for(const [x,y,z] of [[0,12,0],[900,40,-300],[-22000,5200,14000]]){
    const s=c.sai(new T.Vector3(x,y,z)),e=c.entra(s);perto(e.x,x,.02,'x');perto(e.y,y,.02,'y');perto(e.z,z,.02,'z')
    perto(s.distanceTo(meio),R+y-12,.02,'height over the ground')
  }
  // Turned to look some way on the sheet, and out in space, and back.
  const q=new T.Quaternion().setFromEuler(new T.Euler(.3,1.2,-.1)),a=c.giroSai(900,-300).multiply(q),b=c.giroEntra(900,-300).multiply(a);assert.ok(Math.abs(b.dot(q))>.99999)
  // North is up the sheet: z grows to the south.
  const n=c.sai(new T.Vector3(0,12,-1000)),s=c.sai(new T.Vector3(0,12,1000));assert.ok(n.y>s.y)
})
test('the worlds are apart from one another, and out of the Earth',()=>{
  const l=[{id:'terra',pos:[0,0,0],R:RT},...mundos(),...Array.from({length:12},(_,i)=>sorteado(i))]
  for(let i=0;i<l.length;i++)for(let j=0;j<i;j++){const a=l[i],b=l[j],d=Math.hypot(...a.pos.map((x,k)=>x-b.pos[k])),f=o=>o.R*(o.anel?o.anel.ate:1.3);assert.ok(d>f(a)+f(b),`${a.id} and ${b.id}`)}
})
test('a world met by chance is the same for everyone',()=>{
  for(const n of [0,3,17,64]){assert.deepEqual(sorteado(n),sorteado(n));assert.deepEqual(mundo('n'+n),sorteado(n))}
  assert.equal(mundo('nada'),null);const r=dado(semente('lua')),s=dado(semente('lua'));assert.deepEqual([r(),r(),r()],[s(),s(),s()]);assert.equal(sorte(4,-7,3),sorte(4,-7,3))
})
test('the map of a world is whole, joins round its back, and has land and sea where it says',()=>{
  for(const m of mundos()){
    const W=128,g=assa(m,W);let r=g.next();while(!r.done)r=g.next();const mapa=r.value,H=alturaDo(mapa);let agua=0,n=0
    for(let i=0;i<600;i++){const y=1-2*(i+.5)/600,a=i*2.39996,s=Math.sqrt(1-y*y),v=H(Math.cos(a)*s,y,Math.sin(a)*s);assert.ok(v>-.4&&v<1.5,m.id+' '+v);n++;if(m.mar&&v<m.mar)agua++}
    if(m.mar)assert.ok(agua/n>.12&&agua/n<.96,m.id+' water '+agua/n)
    const h=w=>{const v=new T.Vector3(Math.cos(w),.1,Math.sin(w)).normalize();return H(v.x,v.y,v.z)};for(const w of [Math.PI,-Math.PI/2,0,Math.PI/2])perto(h(w-.002),h(w+.002),.06,m.id+' seam')
  }
})
test('near the ground a ship is slow, and among the worlds it is not',()=>{
  const voa=(alt,i={},s=6)=>{const n=pilotagem();for(let t=0;t<s*60;t++)n.passo(1/60,{x:0,y:0,...i},{alt});return n}
  assert.ok(voa(20).rapido<120);assert.ok(voa(20,{freio:true}).rapido<20,'held back it all but stands');assert.ok(voa(3e6,{pulso:true}).rapido>2e5)
  // It turns the way it is told, and gets level again by itself.
  const n=voa(5000,{x:1},1);assert.ok(n.frente.x>.3);for(let i=0;i<300;i++)n.passo(1/60,{x:0,y:0},{alt:5000});perto(new T.Vector3(1,0,0).applyQuaternion(n.q).y,0,.02,'level')
  // At a world it comes to no harm: what is left of the way is always more than a frame's worth.
  const q=pilotagem();let alt=2e5;q.rapido=4e5;for(let i=0;i<60*20;i++){q.passo(1/60,{x:0,y:0,turbo:true},{alt,fora:new T.Vector3(0,0,1)});assert.ok(q.rapido/60<alt+80);alt=Math.max(0,alt+q.v.z/60)}
})
test('the air shakes who tears through it, and only them',()=>{
  assert.equal(rasgo(.01,.03,9000,0),0,'no air');assert.equal(rasgo(.01,.03,300),0,'slow');assert.equal(rasgo(0,.03,9000),0,'on the ground');assert.ok(rasgo(.01,.03,9000)>.6);assert.ok(rasgo(.2,.03,9000)<.01,'out of it')
})
test('every mission can be done: its places, its people and its foes are there',()=>{
  const le=n=>readFileSync(new URL('../src/cosmos/'+n,import.meta.url),'utf8'),TIPOS=Function('return '+le('bando.js').match(/export const TIPOS=(\{[\s\S]*?\n\})/)[1])(),PASSOS=['junta','quebra','limpa','chefe','volta','corre'],bando=le('conteudo.js')+le('povoados.js')
  for(const m of mundos()){
    assert.ok(m.lugares?.length>=3,m.id+' places');assert.ok(m.missoes?.length>=3,m.id+' missions');const L=new Map(m.lugares.map(l=>[l.id,l]));assert.equal(new Set(m.missoes.map(x=>x.id)).size,m.missoes.length)
    // Places do not stand on one another.
    for(const a of m.lugares)for(const b of m.lugares)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>a.r+b.r,`${m.id}: ${a.id} on ${b.id}`)
    for(const x of m.missoes){
      assert.ok(x.nome&&x.conta&&x.falas?.length&&x.fim?.length,m.id+' '+x.id);assert.ok(bando.includes(`'${x.com}'`),'somebody asks for it: '+x.com)
      for(const p of x.passos){assert.ok(PASSOS.includes(p.tipo),p.tipo);if(p.de)assert.ok(L.has(p.de),p.de);if(p.onde)assert.ok(L.has(p.onde),p.onde);if(p.tipo==='quebra')assert.equal(L.get(p.onde).tipo,'ninho');for(const k of p.tipo==='limpa'?Object.keys(p.quem):p.tipo==='chefe'?[p.quem]:[])assert.ok(k in TIPOS,'foe '+k);if(p.tipo==='corre')assert.ok(p.argolas.length>=8&&p.tempo>=60);if(p.tipo==='junta')assert.ok(p.itens.length>=1)}
    }
  }
})
test('the ship comes down at the cities there are',()=>{
  assert.deepEqual(CIDADES.map(c=>c.id).sort(),['goiania','manhattan','shibuya']);for(const c of CIDADES)assert.ok(Math.abs(c.lat)<90&&Math.abs(c.lon)<=180&&c.nome)
})
test('nothing of the ship is loaded before it is called',()=>{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');for(const m of main.matchAll(/^import .*from '(.*)'/gm))assert.ok(!/cosmos\/(?!cidades)/.test(m[1]),m[1])
})
