// Noah and Jeremy (src/cosmos/cadetes.js): they are met at Porto Estrela, and only then can they be played. The game of
// hide and seek can be won by whoever looks, the capsule gets home, and all there is to them in the rest of the game is there.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import * as T from 'three'
import {CADETES as QUEM,livre,presos,liberta} from '../src/game/libertos.js'
import {CADETES,CANTOS,CLUBE,PERTO,QUANTOS,calor,esconde} from '../src/cosmos/clube.js'
import {ENTREGA,PEGA,PUXA,VAGA,capsula} from '../src/cosmos/resgate.js'
import {MODOS} from '../src/game/brawl/estilos.js'
import {CORES as TINTAS} from '../src/cosmos/frota.js'

const raiz=new URL('../',import.meta.url),tem=p=>existsSync(new URL(p,raiz)),le=p=>readFileSync(new URL(p,raiz),'utf8')
await import('../src/cosmos/conteudo.js');await import('../src/cosmos/porto.js');const {MUNDOS}=await import('../src/cosmos/mundos.js'),{CONVES}=await import('../src/cosmos/porto.js')

test('os cadetes começam trancados, e não é na cidade que se solta eles',()=>{
  assert.deepEqual(QUEM,Object.keys(CADETES))
  for(const id of QUEM){assert.equal(livre(id),false,id);assert.ok(!presos().includes(id),id+' não é preso da cidade')}
  assert.ok(livre('jose'));assert.equal(liberta('noah'),true);assert.equal(livre('noah'),true);assert.equal(liberta('noah'),false,'uma vez só');assert.equal(livre('jeremy'),false)
})

test('cada um entra no time por uma missão do porto, pedida por quem está lá',()=>{
  const m=MUNDOS.porto.missoes,gente=le('src/cosmos/porto.js')
  assert.deepEqual(m.filter(x=>x.libera).map(x=>x.libera).sort(),[...QUEM].sort())
  for(const x of m.filter(x=>x.libera))for(const q of [x.com,x.ou].filter(Boolean))assert.ok(q in CADETES||gente.includes(`quem:'${q}'`),`${x.id}: falta ${q}`)
  // Nobody is asked to fetch himself: whoever plays Jeremy still hears of Noah.
  const r=m.find(x=>x.libera==='noah');assert.ok(r.com!=='noah'&&r.ou&&!(r.ou in CADETES))
  const p=r.passos.find(p=>p.tipo==='reboca');assert.ok(Math.hypot(...p.em)>ENTREGA*2,'longe do porto');assert.ok(Math.hypot(...p.em)<4000,'mas não tanto')
})

test('os esconderijos ficam no convés, longe do clube, e cada um tem uma dica',()=>{
  assert.ok(CANTOS.length>=QUANTOS*2);assert.equal(new Set(CANTOS.map(c=>c.id)).size,CANTOS.length)
  for(const c of CANTOS){assert.ok(Math.hypot(c.x,c.z)<CONVES-3,c.id+' no convés');assert.ok(Math.hypot(c.x-CLUBE.x,c.z-CLUBE.z)>12,c.id+' longe do clube');assert.ok(c.dica.length>10&&c.dica.length<70,c.id)}
  for(let i=0;i<CANTOS.length;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(CANTOS[i].x-CANTOS[j].x,CANTOS[i].z-CANTOS[j].z)>10,CANTOS[i].id+' e '+CANTOS[j].id)
})

test('quente e frio: quanto mais perto, mais quente',()=>{
  let antes=2;for(const d of [1,7,9,16,20,31,40,54,60,400]){const [,texto,k]=calor(d);assert.ok(k<=antes,texto);antes=k}
  assert.equal(calor(1)[2],1);assert.ok(calor(500)[2]>0)
})

test('quem procura acha: quatro vezes, em quatro lugares, e acabou',()=>{
  for(let v=0;v<12;v++){
    const s=esconde(),eu={x:CLUBE.x,y:0,z:CLUBE.z},onde=c=>({x:c.x,y:c.em??0,z:c.z}),vistos=[],disse=[];let t=0
    while(s.fase!=='fim'&&t<400){
      const c=onde(s.canto),d=Math.hypot(c.x-eu.x,c.z-eu.z);if(s.fase==='procura'&&d>.5){const k=Math.min(1,8/60/d);eu.x+=(c.x-eu.x)*k;eu.z+=(c.z-eu.z)*k}
      const r=s.passo(1/60,eu,c);if(r){disse.push(r);if(r==='achou'){vistos.push(s.canto.id);assert.ok(d<PERTO+.3)}}t+=1/60
    }
    assert.equal(s.fase,'fim',`em ${t.toFixed(0)} s`);assert.equal(new Set(vistos).size,QUANTOS);assert.equal(disse[0],'esconde');assert.equal(disse.at(-1),'fim');assert.notEqual(vistos[0],'capivara')
  }
})

test('quem não acha ganha uma dica, e depois a marca no mapa',()=>{
  const s=esconde(),disse=[];for(let t=0;t<70*30;t++){const r=s.passo(1/30,{x:500,y:0,z:500},{x:0,y:0,z:0});if(r&&r!=='risada')disse.push(r)}
  assert.deepEqual(disse,['esconde','dica','mostra']);assert.equal(s.mostra,true);assert.equal(s.fase,'procura','e segue valendo')
})

test('a cápsula é achada, vem na frente da nave e chega em casa',()=>{
  const um=v=>({value:v}),tinta={comum:()=>new T.MeshBasicMaterial()},u={time:um(0),sol:um(new T.Vector3(0,1,0))}
  const c=capsula({tinta,u}),onde=c.p.clone(),n={p:new T.Vector3(30,20,-74),q:new T.Quaternion(),v:new T.Vector3(),rapido:400,vira:0,sobe:0,empurra:0},frente=new T.Vector3(),alvo=new T.Vector3(),m=new T.Matrix4(),q=new T.Quaternion(),disse=[]
  let t=0,maior=0;for(;t<120&&c.fase!=='casa';t+=1/60){
    // Somebody who flies straight at it, with the stick held to full speed all the way, and then straight home.
    alvo.copy(c.fase==='solta'?c.p:new T.Vector3(0,40,0)).sub(n.p).normalize();m.lookAt(new T.Vector3(),alvo,new T.Vector3(0,1,0));n.q.slerp(q.setFromRotationMatrix(m),.06);frente.set(0,0,-1).applyQuaternion(n.q);n.rapido+=(400-n.rapido)*(1/60);n.v.copy(frente).multiplyScalar(n.rapido);n.p.addScaledVector(n.v,1/60)
    const r=c.passo(1/60,n);if(r)disse.push(r);if(c.fase==='presa'&&c.t>4){maior=Math.max(maior,n.rapido);assert.ok(c.p.distanceTo(n.p)<30,'na frente da nave: '+c.p.distanceTo(n.p));assert.ok(alvo.subVectors(c.p,n.p).dot(frente)>0,'e não atrás')}
    assert.ok([...c.p,...c.q,...c.v].every(Number.isFinite));c.desenha(new T.Vector3(),n,10.5)
  }
  assert.deepEqual(disse,['pegou','porto','chegou'],`em ${t.toFixed(0)} s`);assert.ok(c.p.distanceTo(VAGA)<.5);assert.ok(maior<PUXA*1.15,'puxando, vai devagar: '+maior);assert.ok(onde.length()>PEGA);c.s.solta()
  // Left alone, with nobody on the way to it, it stays there.
  const o=capsula({tinta,u});for(let i=0;i<600;i++)assert.equal(o.passo(1/60,null),null);assert.ok(o.p.distanceTo(onde)<8)
})

test('no resto do jogo não falta nada deles',async()=>{
  const {TONS}=await import('../src/heroi/cadetes.js'),{people}=await import('../src/player/people/index.js')
  for(const id of QUEM){
    for(const f of [id,id+'-casual'])for(const e of ['.bin','-cor.webp','-relevo.webp','-pele.webp'])assert.ok(tem('art/herois/'+f+e),f+e)
    assert.ok(tem(`art/people/${id}.webp`));for(const r of ['segunda','original','noite','natal','ouro','mar','resgate','nacao','vida',...[1,2,3,4,5,9,10,11].map(n=>'skin'+n)])assert.ok(tem(`art/roupas/${id}-${r}.webp`),id+' '+r)
    assert.ok(people.find(p=>p.id===id)?.name);assert.ok(MODOS[id],'como luta');assert.ok(TINTAS[id],'a pintura da nave')
    for(const [r,t] of Object.entries(TONS[id]))assert.deepEqual(Object.keys(t),['a','b','c','d'],id+' '+r);assert.equal(Object.keys(TONS[id]).length,7)
  }
})
