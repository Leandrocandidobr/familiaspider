// The Esquadrão Dino (src/game/esquadrao): who is in it, what they wear and fire, the six that make one, and the songs of each moment.
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import * as T from 'three'
import {roupasDe,aberta,premiar} from '../src/game/roupas.js'
const antes=Object.fromEntries(['jose','leandro','bruna','miguel','rafael'].map(id=>[id,JSON.stringify(roupasDe(id))]))
const {ESQUADRAO,membro,corDe,traje,jaqueta,emprestimo}=await import('../src/game/esquadrao/quem.js')
const {DINOS,dinotita,ALTO}=await import('../src/game/esquadrao/dinos.js')
const {POSES_DINO}=await import('../src/heroi/poses-esquadrao.js')
const {NOVATOS,livre,liberta,empresta}=await import('../src/game/libertos.js')
const {TABELA}=await import('../src/mundo/tabela.js')
const raiz=new URL('../',import.meta.url),tem=p=>existsSync(new URL(p,raiz)),le=p=>readFileSync(new URL(p,raiz),'utf8')
const TODOS=['jose','leandro','miguel','hicaro','rafael','valdeir','noah','jeremy','juan','bruna','kira']

test('seis, cada um com a sua cor, a sua arma que atira, a sua pose e o seu dino',()=>{
  assert.equal(ESQUADRAO.length,6)
  for(const k of ['id','cor','arma','grito','dino','pose','vira'])assert.equal(new Set(ESQUADRAO.map(m=>m[k])).size,6,k)
  for(const m of ESQUADRAO){
    assert.ok(m.tiro.vel>0&&m.tiro.k>0,m.id);assert.ok(m.cor in DINOS);assert.equal(DINOS[m.cor].nome,m.dino)
    assert.ok(POSES_DINO[m.pose]&&POSES_DINO[m.vira],m.id)
  }
  assert.ok(Object.values(DINOS).some(d=>d.voa),'um deles voa')
  for(const id of TODOS)assert.ok(corDe(id),id)
})
test('as roupas que já existiam continuam iguais, na mesma ordem; as novas vêm depois',()=>{
  for(const [id,l] of Object.entries(antes)){const agora=roupasDe(id),era=JSON.parse(l);assert.deepEqual(JSON.parse(JSON.stringify(agora.slice(0,era.length))),era,id);assert.ok(agora.length>era.length)}
})
test('cada traje e cada jaqueta tem foto na loja, e o traje se ganha na missão',()=>{
  for(const id of TODOS){
    const l=roupasDe(id).filter(r=>r.dino);assert.equal(l.length,['bruna','kira'].includes(id)?4:8,id)
    for(const r of l){assert.match(`${id}:${r.id}`,/^[a-z]+:[a-z0-9]+$/);assert.ok(tem(`art/roupas/${id}-${r.id}.webp`),id+'-'+r.id)}
  }
  const r=roupasDe('jose').find(r=>r.id==='dinovermelho');assert.equal(aberta(r),false);premiar('dino');assert.equal(aberta(r),true)
  for(const m of ESQUADRAO)for(const r of [traje(m),jaqueta(m)])assert.ok(roupasDe(m.id).some(x=>x.id===r),m.id+' '+r)
})
test('na missão são emprestados, e devolvidos depois',()=>{
  const de=()=>roupasDe('jose').find(r=>r.id==='jaquetavermelho')
  assert.ok(!de().empresta);emprestimo.on=true;assert.ok(de().empresta);emprestimo.on=false;assert.ok(!de().empresta)
  for(const id of NOVATOS)assert.equal(livre(id),false,id)
  empresta(ESQUADRAO.map(m=>m.id));for(const id of NOVATOS)assert.ok(livre(id));empresta([]);for(const id of NOVATOS)assert.equal(livre(id),false)
  for(const id of NOVATOS){assert.ok(liberta(id));assert.ok(livre(id));assert.deepEqual(TABELA.premios['salvou:'+id].da,[['heroi',id]]);for(const p of [`art/people/${id}.webp`,`art/herois/${id}.bin`])assert.ok(tem(p),p)}
})
test('os seis dinos chegam, se juntam e viram um gigante',()=>{
  const t=dinotita(new T.MeshBasicMaterial(),{sombra:false}),alto=()=>{const b=new T.Box3(),c=new T.Box3();for(const m of t.grupo.children)if(m.visible){m.geometry.computeBoundingBox();b.union(c.copy(m.geometry.boundingBox).applyMatrix4(m.matrix))}return b.max.y-b.min.y}
  assert.equal(Object.keys(t.dinos).length,6);for(const d of Object.values(t.dinos))assert.ok(d.peca.length,d.nome)
  t.poe('une');t.une(1.4);t.passo(1/60);const junto=alto();t.poe('tita');t.passo(1/60);const um=alto()
  assert.ok(Math.abs(um-junto)<2.5,`juntos ${junto}, um só ${um}`);assert.ok(um>ALTO*.8&&um<ALTO*1.5,String(um))
  t.some();assert.equal(t.modo,'nada')
})
test('cada momento tem a sua música, e as da cidade não se repetem numa volta',()=>{
  const s=le('src/game/tema.js');for(const [,p] of s.matchAll(/from '\.\.\/\.\.\/(art\/music\/[^?']+)/g))assert.ok(tem(p),p)
  for(const k of ['noite','robos','transforma','espaco'])assert.match(s,new RegExp(k+':\\['))
})
test('o dia é a maior parte da volta do relógio',async()=>{
  const {hour,ROUND}=await import('../src/game/weather.js');let dia=0,noite=0;for(let t=0;t<ROUND;t++){const h=hour(t);if(h.day>.5)dia++;if(h.night>.5)noite++}
  assert.ok(dia/ROUND>.55,String(dia/ROUND));assert.ok(noite/ROUND<.2,String(noite/ROUND))
})
