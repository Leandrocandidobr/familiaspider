// The ship going by itself (src/cosmos/rota.js): the two presses that are the
// great drive, what is in the way of a straight line, and the stick held for it.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {doisToques,contorna,manche} from '../src/cosmos/rota.js'
import {pilotagem} from '../src/cosmos/nave.js'

const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0)
// How near a straight way from a to b comes to c.
const rente=(a,b,c)=>{const d=b.clone().sub(a),l=d.length(),s=Math.max(0,Math.min(l,c.clone().sub(a).dot(d)/l));return a.clone().addScaledVector(d,s/l).distanceTo(c)}

test('Turbo held only makes it go faster; pressed twice and held, it is the great drive',()=>{
  const de=doisToques();let t=0;const vai=(aperta,s)=>{let v=false;for(let i=0;i<Math.round(s*60);i++){t+=1/60;v=de(aperta,t)}return v}
  assert.equal(vai(true,2),false,'one press held is Turbo and no more')
  assert.equal(vai(false,.5),false)
  vai(true,.1);vai(false,.12);assert.equal(vai(true,.05),true,'the second press, soon after the first');assert.equal(vai(true,3),true,'and for as long as it is held')
  assert.equal(vai(false,.05),false,'let go, it is over');assert.equal(vai(true,1),false,'pressed again after having held it long, it is Turbo: the first of two is a short one')
  vai(false,1);vai(true,.1);vai(false,.7);assert.equal(vai(true,1),false,'two slow presses are two presses of Turbo')
})

test('a straight way through a world is taken round it, and a clear one is left alone',()=>{
  const de=V(0,0,0),bola={centro:V(0,2e5,-2e6),R:5e5,fora:9e5},cada=f=>f(bola.centro,bola.R,bola.fora)
  let para=V(0,0,-4e6);assert.equal(contorna(de,para,cada),true);assert.ok(Math.abs(para.distanceTo(bola.centro)-bola.fora)<1,'out to where it was told')
  assert.ok(rente(de,para,bola.centro)>bola.R,'and the way there is clear of it');assert.ok(para.y<0,'on the side the way already leaned to')
  // Straight through its middle, any side will do; behind, beyond or beside the way, it is nothing.
  para=V(0,0,-4e6);assert.equal(contorna(de,para,f=>f(V(0,0,-2e6),5e5,9e5)),true);assert.ok(rente(de,para,V(0,0,-2e6))>5e5)
  for(const c of [V(0,0,2e6),V(0,0,-6e6),V(9e5,0,-2e6)]){para=V(0,0,-4e6);assert.equal(contorna(de,para,f=>f(c,5e5,9e5)),false);assert.deepEqual(para.toArray(),[0,0,-4e6])}
  // Of two in the way, the first one met.
  para=V(0,0,-9e6);const a=V(1e5,0,-2e6),b=V(-1e5,0,-5e6);contorna(de,para,f=>{f(b,5e5,9e5);f(a,5e5,9e5)});assert.ok(Math.abs(para.distanceTo(a)-9e5)<1)
})

test('the stick is held to the side the way is, and let be when the nose is on it',()=>{
  const q=new T.Quaternion()
  let m=manche(V(0,0,-1),q);assert.deepEqual([m.x,m.y,m.erro],[0,0,0])
  m=manche(V(1,0,-1),q);assert.ok(m.x>0&&m.y===0);m=manche(V(-1,0,-1),q);assert.ok(m.x<0)
  m=manche(V(0,1,-1),q);assert.ok(m.y>0&&Math.abs(m.x)<1e-9);m=manche(V(0,0,1),q);assert.ok(Math.abs(m.x)===1&&m.erro>3,'right behind: hard over')
  // Whichever way the ship is turned, it is told by its own right and its own up.
  q.setFromAxisAngle(Y,Math.PI/2);m=manche(V(-1,0,0),q);assert.ok(Math.abs(m.x)<1e-9&&m.erro<1e-9,'turned to the left, what is on the left is straight ahead')
})

test('held so, a ship gets where it is going and never through the world in its way',()=>{
  const nave=pilotagem(),alvo=V(3e5,0,-5e6),bola={centro:V(0,0,-2.4e6),R:5e5},cada=f=>f(bola.centro,bola.R*1.3,bola.R*1.8),mira=V(),rumo=V()
  nave.p.set(0,0,0);let perto=1e18,chegou=-1
  for(let i=0;i<60*240&&chegou<0;i++){
    mira.copy(alvo);contorna(nave.p,mira,cada);const m=manche(rumo.subVectors(mira,nave.p),nave.q),d=nave.p.distanceTo(bola.centro)-bola.R,falta=nave.p.distanceTo(alvo)
    nave.passo(1/60,{x:m.x,y:m.y,turbo:m.erro<.8,freio:m.erro>1.8},{acima:Y,liga:.4,alt:Math.min(d,falta),minimo:78,manobra:1.25})
    perto=Math.min(perto,d);if(falta<3e4)chegou=i
  }
  assert.ok(chegou>0,'it gets there');assert.ok(perto>bola.R*.2,'and passes the world well outside it: '+Math.round(perto))
})
