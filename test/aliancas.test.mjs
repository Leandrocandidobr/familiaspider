import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ROTEIROS,DELAS,nova,regressa,forca} from '../src/game/alianca/roteiros.js'
import {FALANTES,DADOS,LINHAS,cara} from '../src/game/alianca/falantes.js'
import {icons} from '../src/game/ui/icones.js'
import {bichos,cubo,ponta} from '../src/game/brawl/bichos.js'
const le=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8')

test('every mission of a headquarters has its words, its picture and its place',()=>{
  assert.deepEqual(Object.values(DELAS).flat().sort(),Object.keys(ROTEIROS).sort())
  for(const [id,R] of Object.entries(ROTEIROS)){
    assert.ok(DELAS[R.alianca].includes(id));assert.ok(icons[R.icon],id+' '+R.icon);for(const k of ['nome','curto','vilao','grito','guia','sumiu'])assert.ok(R[k]?.length>3,id+' '+k)
    let tremeu=0;const ruim=()=>tremeu++
    for(const qual of ['abre','volta','fecha'])for(const novo of [true,false]){
      const L=R[qual]({de:'José',novo,ruim,vice:'bruna'});assert.ok(L.length>=2)
      for(const x of L){const [quem,texto,faz]=Array.isArray(x)?x:[null,x];if(quem)assert.ok(DADOS[quem],quem);assert.ok(typeof texto==='string'&&texto.length>5&&!/undefined|\$\{/.test(texto));faz?.()}
    }
    assert.ok(tremeu>=4,id+': the villain does something when he breaks in')
  }
})
test('the missions come in order, and the next is the first that was never done',()=>{
  const f=o=>m=>o[m]??0
  assert.equal(nova('nacao',f({})),'apagao');assert.equal(nova('nacao',f({apagao:1})),'magnetao');assert.equal(nova('nacao',f({apagao:3,magnetao:1})),null);assert.equal(nova('vida',f({sementes:1})),'nevasca')
})
test('only a villain who was beaten comes back, and mostly not the last one met',()=>{
  const f=o=>m=>o[m]??0;assert.equal(regressa('vida',f({})),null);for(let i=0;i<30;i++)assert.equal(regressa('nacao',f({apagao:1})),'apagao')
  let outro=0;for(let i=0;i<400;i++){const m=regressa('nacao',f({apagao:2,magnetao:1}),'apagao');assert.ok(['apagao','magnetao'].includes(m));outro+=m==='magnetao'}
  assert.ok(outro>300,String(outro))
})
test('they are a little stronger each time, and never more than half as much again',()=>{
  assert.equal(forca(0),1);let a=1;for(let n=1;n<20;n++){const b=forca(n);assert.ok(b>=a&&b<=1.5);a=b}assert.equal(a,1.5)
})
test('each who speaks on the radio has a row of the sheet of faces',()=>{
  assert.equal(LINHAS,FALANTES.length);for(const q of FALANTES)assert.ok(DADOS[q],q)
  assert.equal(cara(FALANTES[0],0),'0% 0.000%');assert.equal(cara(FALANTES.at(-1),4),'100% 100.000%')
  for(const f of ['game/alianca/alianca.css'])assert.equal((le(f).match(/background-size:500% (\d+)%/g)??[]).every(s=>s.endsWith(`${100*LINHAS}%`)),true)
})
test('every villain has a body, a way to fight and a way to stand',()=>{
  const src=le('game/brawl/invasores.js'),V=[...src.slice(src.indexOf('export const VILOES={'),src.indexOf('// How they are heard')).matchAll(/^ {2}([a-z]+):\{nome/gm)].map(m=>m[1]);assert.equal(V.length,10);const casa=le('game/brawl/novatos-luta.js')
  const regras=src.slice(src.indexOf('const regras={'),src.indexOf('const fecha='))+casa.slice(casa.indexOf('const regras={'),casa.indexOf('const posa={')),posa=src.slice(src.indexOf('const posa={'),src.indexOf('// --- Coming to town'))+casa.slice(casa.indexOf('const posa={'))
  for(const v of V){assert.ok(regras.includes(`    ${v}(f,dt,hunted,q){`),v);assert.ok(posa.includes(`    ${v}(f,dt,s,ease,lean){`),v)
    const c=bichos[v]();for(const parte of ['head','hair','torso','hips','upper','fore','hand','thigh','shin','shoe']){const g=c[parte];assert.ok(g?.attributes.position.count>0,v+' '+parte);for(const k of ['position','color','surface'])assert.ok(!g.attributes[k].array.some(Number.isNaN),v+' '+parte+' '+k)}}
  for(const g of [cubo(),ponta()])assert.ok(g.attributes.position.count>100)
})
test('the styles of the computer of missions stay in the computer',()=>{
  assert.doesNotMatch(le('game/alianca/alianca.css'),/(^|[},])\s*\.missoes\b/)
})
