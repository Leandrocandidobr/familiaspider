// The little friend that goes along (src/game/bicho): beside a hero who
// walks, on the back of one who flies, and at whoever comes near.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bicho,FORCA} from '../src/game/bicho/index.js'
import {MODELOS} from '../src/game/bicho/modelos.js'
import {BICHOS} from '../src/game/bicho/lista.js'
import {SONS} from '../src/game/bicho/sons.js'
import {TABELA} from '../src/mundo/tabela.js'

const V=(...a)=>new T.Vector3(...a)
function cena(id,{foes=null,chao=()=>0,livre}={}){
  const scene=new T.Scene(),ossos=[['pelvis',.95],['neck_01',1.45],['upperarm_l',1.38]].map(([name,y])=>{const b=new T.Object3D();b.name=name;b.position.y=y;return b}),root=new T.Group();root.add(...ossos);scene.add(root)
  const h={p:V(),yaw:0,noAr:false,corre:0,some:false,actor:{rig:ossos,root,tall:1}},golpes=[]
  const luta=foes&&{foes,alive:f=>f.mode!=='gone',deFora(f,q,at){golpes.push(at);f.hp-=at.k;if(f.hp<=0)f.mode='gone'},mundo:{pop(){}}}
  const b=bicho({scene,material:()=>new T.MeshBasicMaterial()},{id,dono:()=>h,luta,chao:(x,y,z)=>chao(x,z)<=y?chao(x,z):null,livre,acaso:()=>.5})
  const passa=(s,f)=>{for(let i=0;i<s*60;i++){f?.(i/60);root.position.copy(h.p);root.rotation.y=h.yaw;scene.updateMatrixWorld(true);b.passo(1/60);assert.ok(Number.isFinite(b.p.x+b.p.y+b.p.z),'somewhere')}}
  return {scene,h,b,passa,golpes}
}

test('each one in the shop has a body, a voice and a price, and none is dear',()=>{
  const ids=BICHOS.map(b=>b.id).sort();assert.deepEqual(Object.keys(MODELOS).sort(),ids);assert.deepEqual(Object.keys(SONS).sort(),ids);assert.deepEqual(Object.keys(TABELA.loja.mascote.itens).sort(),ids)
  assert.ok(TABELA.loja.mascote.preco.g<TABELA.loja.heroi.preco.g/4);assert.ok(TABELA.mochila.includes('familia-bicho'))
  for(const f of Object.values(MODELOS)){let n=0;for(const q of Object.values(f()))n+=q.g.attributes.position.count/3;assert.ok(n<7500,'light: '+n)}
})
for(const id of ['cachorro','gato','tartaruga','coelho'])test(id+': trots beside, holds on in the air, and comes down again',()=>{
  const {h,b,passa}=cena(id);passa(2);assert.equal(b.modo,'anda');assert.ok(b.p.distanceTo(h.p)<2.2);assert.ok(Math.abs(b.p.y)<.05)
  passa(5,()=>{h.p.z+=7/60;h.corre=7});assert.ok(b.p.distanceTo(h.p)<5,'keeps up: '+b.p.distanceTo(h.p));h.corre=0;passa(2);assert.ok(b.p.distanceTo(h.p)<2.2);assert.ok(b.p.distanceTo(h.p)>.5,'not underfoot')
  h.noAr=true;passa(4,()=>{h.p.y+=30/60;h.p.x+=30/60});assert.equal(b.modo,'colo');assert.ok(b.p.distanceTo(h.p)<1.9)
  h.p.y=0;h.noAr=false;passa(1.5);assert.equal(b.modo,'anda')
  h.p.set(500,0,500);passa(1.5);assert.ok(b.p.distanceTo(h.p)<2.5,'wherever its hero is put')
  h.some=true;passa(.1);assert.equal(b.grupo.visible,false);h.some=false;passa(1.5);assert.equal(b.grupo.visible,true)
})
test('the cockatiel stays on the shoulder',()=>{
  const {h,b,passa}=cena('calopsita');passa(3,()=>{h.p.z+=.1});assert.equal(b.modo,'colo');assert.ok(b.p.y>1.2&&b.p.y<1.8)
})
test('they bite a little, one bite at a time, and come back',()=>{
  for(const {id} of BICHOS){
    const f={p:V(3,0,3),hp:4,mode:'stand',size:1},{h,b,passa,golpes}=cena(id,{foes:[f]});passa(12)
    assert.ok(golpes.length>=3&&golpes.length<=6,id+': '+golpes.length);assert.ok(golpes.every(g=>g.k===FORCA&&g.kind==='jab'));assert.ok(f.hp>1,'little');assert.ok(b.p.distanceTo(h.p)<6)
    f.mode='gone';passa(2);const n=golpes.length;passa(4);assert.equal(golpes.length,n)
  }
})
test('a drop or a wall between them: it jumps onto the back instead of walking off',()=>{
  const {h,b,passa}=cena('cachorro',{chao:x=>x>4?-30:0});passa(2);h.p.x=5.2;h.p.y=-30;passa(.3);passa(3);assert.ok(b.p.distanceTo(h.p)<2.5)
  const m=cena('gato',{livre:x=>Math.abs(x-6)>.6});m.passa(2);m.passa(2,()=>{m.h.p.x+=6/60;m.h.corre=6});m.h.corre=0;m.passa(3);assert.ok(m.b.p.distanceTo(m.h.p)<2.5)
})
