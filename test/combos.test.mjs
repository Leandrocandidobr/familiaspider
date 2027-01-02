// The schools of the family (brawl/estilos.js): every blow they name is one the
// fight knows and one that can be drawn; and what a blow leaves on the air
// (brawl/efeitos.js) comes and goes without a broken number in it.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {MODOS,PODERES,GOLPES_NOVOS,ARREMATE,MEMBROS,modoDe} from '../src/game/brawl/estilos.js'
import {GOLPES} from '../src/heroi/golpes.js'
import {efeitos} from '../src/game/brawl/efeitos.js'

const texto=p=>readFileSync(new URL('../src/'+p,import.meta.url),'utf8')
const luta=texto('game/brawl/index.js'),lista=luta.slice(luta.indexOf('const BLOWS={'),luta.indexOf('Object.assign(BLOWS'))
const BLOWS=new Set([...lista.matchAll(/\b([a-z]+):\{span/g)].map(m=>m[1]).concat(Object.keys(GOLPES_NOVOS)))
const SOBE=new Set(['upper','mortal']),SEM_DESENHO=new Set(['flurry','metralha','cyclone'])

test('cada escola usa golpes que a luta conhece e que dá pra desenhar',()=>{
  for(const [quem,m] of Object.entries({...MODOS,...PODERES}))for(const k of [...m.ground,...m.air,...m.wall??[],m.pausa]){
    assert.ok(BLOWS.has(k),`${quem}: a luta não tem ${k}`)
    assert.ok(GOLPES[k]||SEM_DESENHO.has(k),`${quem}: ninguém desenha ${k}`)
    assert.ok(MEMBROS[k]||k==='cyclone'||k==='burst',`${quem}: ${k} não deixa rastro`)
  }
})

test('os nove da família: uma escola pra cada, que sobe no meio e termina no golpão',()=>{
  assert.deepEqual(Object.keys(MODOS).sort(),['bruna','hicaro','jeremy','jose','juan','kira','leandro','miguel','noah','rafael','valdeir'])
  const nomes=new Set(),cores=new Set()
  for(const [quem,m] of Object.entries(MODOS)){
    nomes.add(m.nome);cores.add(m.cor)
    const sobe=m.ground.map((k,i)=>SOBE.has(k)?i:-1).filter(i=>i>=0)
    assert.equal(sobe.length,1,`${quem}: um golpe que sobe, e só um`)
    assert.ok(sobe[0]>=3&&sobe[0]<m.ground.length-3,`${quem}: sobe no meio`)
    assert.ok(ARREMATE.has(m.ground.at(-1)),`${quem}: termina em ${m.ground.at(-1)}`)
    assert.ok(ARREMATE.has(m.pausa),`${quem}: na pausa vem ${m.pausa}`)
    assert.equal(m.air.at(-1),'slam',`${quem}: do alto pro chão`)
    assert.ok(m.grito.length>=2)
  }
  assert.equal(nomes.size,11);assert.equal(cores.size,11)
  assert.equal(modoDe('miguel','corda').nome,'JUDÔ')
  assert.equal(modoDe('miguel','forte'),PODERES.forte)
  assert.equal(modoDe(undefined,'corda'),MODOS.jose)
})

test('golpes de várias batidas acabam numa forte',()=>{
  for(const [k,g] of Object.entries(GOLPES_NOVOS)){
    assert.ok(g.span>.3&&g.span<1.4&&g.hurt>0,k)
    if(g.times)assert.ok(g.fim>g.hurt,`${k}: a última é a mais forte`)
  }
})

test('o rastro, os raios e as estrelas aparecem, somem e não deixam número quebrado',()=>{
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1.7,.1,100);cam.position.set(0,2,6)
  for(const pouco of [false,true]){
    const fx=efeitos({scene},{pouco}),[fita,raios,estrelas,arcos]=scene.children.slice(-4),pos=fita.geometry.attributes.position.array,onde=fita.geometry.attributes.onde.array
    fx.desenha(1/60,cam);assert.equal(fita.visible,false)
    // A foot that goes round, at thirty frames a second.
    for(let i=0;i<12;i++){const w=i*.5;for(const k of [2,3])fx.corta(k,new T.Vector3(Math.cos(w),1,Math.sin(w)),new T.Vector3(.4*Math.cos(w),1,.4*Math.sin(w)),0xff4a3a,0xffe08a);fx.desenha(1/30,cam)}
    assert.equal(fita.visible,true);assert.ok(pos.every(Number.isFinite)&&onde.every(v=>v>=0&&v<=1))
    // Rounded between frames: the tip stays on its circle.
    const n=pos.length/3/4,base=2*n;for(let i=1;i<n;i+=2){const x=pos[3*(base+i)],z=pos[3*(base+i)+2];assert.ok(Math.abs(Math.hypot(x,z)-1)<.03,`ponta a ${Math.hypot(x,z)}`)}
    const at=new T.Vector3(0,1,0);fx.raia(at,0xff4a3a,2.3,.42);fx.solta(at,new T.Vector3(0,0,1),0xffe08a,18,1.5);fx.desenha(1/60,cam)
    assert.equal(raios.visible,true);assert.ok(estrelas.count===(pouco?9:18),`${estrelas.count} estrelas`)
    // Asked for by the dozen, there is a limit.
    for(let i=0;i<40;i++){fx.solta(at,null,0xffffff,18,1);fx.raia(at,0xffffff)}fx.desenha(1/60,cam);assert.ok(estrelas.count<=44&&raios.count<=5)
    // The sweep of a foe's arm: one now, one a moment later.
    fx.arco(at,0,1.2,{cor:0xff5a3a});fx.arco(at,1,1.2,{lado:-1,espera:.1});fx.desenha(1/60,cam);assert.equal(arcos.count,1);for(let i=0;i<8;i++)fx.desenha(1/60,cam);assert.equal(arcos.count,2)
    for(let i=0;i<30;i++)fx.arco(at,i,1);fx.desenha(1/60,cam);assert.ok(arcos.count<=8)
    for(let i=0;i<90;i++)fx.desenha(1/60,cam)
    assert.deepEqual([fita.visible,raios.visible,estrelas.visible,arcos.visible],[false,false,false,false])
    fx.fora();assert.equal(scene.children.length,0)
  }
})
