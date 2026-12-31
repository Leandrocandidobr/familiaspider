import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DESAFIOS,desafio,NOEIS,DIZ_NOEL,ROBOS,DIZ_ROBOS,CHEFES,NOVATOS,RODA,CORACOES,PRECO,cofre,onda,anota,recordes,relogio,mostraRecorde,embrulha,abre} from '../src/game/arena/desafios.js'

const raiz=new URL('../',import.meta.url),texto=f=>readFileSync(new URL(f,raiz),'utf8')
const falas=JSON.parse(texto('art/vozes/indice.json')),dita=(q,t)=>falas.some(([de,,x,mostra])=>de===q&&(x===t||mostra===t))
// The store of a browser, for as long as a test.
const guarda=()=>{const m=new Map();globalThis.localStorage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))};return m}
// Always the same luck.
const sorte=(x=7)=>()=>(x=(x*16807)%2147483647)/2147483647

test('the four challenges: each with its poster, its words and, but for the first, a voice',()=>{
  assert.deepEqual(DESAFIOS.map(d=>d.id),['noel','robos','chefes','vivo','novos'])
  for(const d of DESAFIOS){assert.ok(d.nome&&d.texto&&d.icon&&d.fim,d.id);if(d.diz)assert.ok(dita('arena',d.diz),d.diz)}
  assert.equal(NOEIS.length,DIZ_NOEL.length);assert.equal(ROBOS.length,DIZ_ROBOS.length)
  const icones=texto('src/game/ui/icones.js');for(const d of DESAFIOS)assert.match(icones,new RegExp('\\n  '+d.icon+':'))
})
test('what is said in the arena was recorded, and so were the king\'s own words',()=>{
  const arena=texto('src/game/brawl/arena.js'),vilao=texto('src/game/brawl/invasores.js')
  for(const t of ['A arena é de vocês!','Último chefe!','Chefe derrotado! O próximo já vem!','Fim de jogo! Vocês foram gigantes!','Cuidado! Último coração!','NOVO RECORDE!']){assert.ok(arena.includes(t),t);assert.ok(dita('arena',t),t)}
  for(const t of ['Eu sou o REI SUCATA! Quem ousa entrar na minha arena?','Robôs! Defendam o rei!','Minha coroa! Amassaram a minha coroa!']){assert.ok(vilao.includes(t),t);assert.ok(dita('rei',t),t)}
})
test('the four who came last say what they say in a voice of their own',()=>{
  const src=texto('src/game/brawl/invasores.js')
  for(const k of NOVATOS){const m=new RegExp("\\n  "+k+":\\{nome:'[^']+',.*?diz:'([^']+)',cai:'([^']+)'").exec(src);assert.ok(m,k);for(const t of m.slice(1))assert.ok(dita(k,t),k+': '+t)}
})
test('everyone who may come to the arena has a body, and each villain its rules and its poses',()=>{
  const corpos=texto('src/game/brawl/index.js'),regras=texto('src/game/brawl/invasores.js')+texto('src/game/brawl/novatos-luta.js')
  for(const k of new Set([...NOEIS.flat(),...ROBOS.flat(),...RODA,...NOVATOS,...Object.keys(PRECO)]))assert.match(corpos,new RegExp('[,{ ]'+k+':\\(\\)=>'),k)
  assert.deepEqual([...new Set([...CHEFES,...NOVATOS])].sort(),[...RODA].sort());assert.equal(CHEFES.at(-1),'rei');assert.equal(RODA.at(-1),'rei')
  for(const k of RODA){assert.match(regras.slice(0,regras.indexOf('// How they are heard')),new RegExp('\\n  '+k+':\\{nome:'),k);assert.equal(regras.match(new RegExp('\\n    '+k+'\\(f,dt,','g'))?.length,2,k)}
})
test('waves without end: they grow, keep to what each number may bring, and never flood the square',()=>{
  let antes=0
  for(let n=1;n<=80;n++){
    const o=onda(n,sorte(n)),custo=o.quem.reduce((s,k)=>s+PRECO[k][0],0)
    assert.ok(o.quem.length>=2&&o.quem.length<=18,n+': '+o.quem.length)
    for(const k of o.quem)assert.ok(PRECO[k][1]<=n,n+': '+k+' antes da hora')
    assert.equal(!!o.chefe,n%5===0,n);assert.equal(!!o.diz,n%5!==0,n)
    if(o.chefe){assert.equal(o.chefe,RODA[(n/5-1)%RODA.length]);assert.ok(o.quem.length<=5)}
    else{assert.ok(custo<=cofre(n)+1e-9);assert.ok(cofre(n)>=antes);antes=cofre(n)}
    assert.ok(o.forca>=1&&o.forca<6);assert.ok(o.forcaChefe>.5)
  }
  assert.ok(onda(1).quem.every(k=>k==='sucata'));assert.ok(onda(9,sorte()).forca>onda(6,sorte()).forca);assert.ok(onda(35).forcaChefe>onda(5).forcaChefe)
})
test('the best is kept: the shortest time of a victory, the farthest wave; and the first is no record',()=>{
  guarda();assert.deepEqual(recordes(),{})
  assert.deepEqual(anota('robos',{venceu:true,tempo:120.04}),{novo:false,melhor:120,vezes:1})
  assert.equal(anota('robos',{venceu:true,tempo:140}).novo,false);const r=anota('robos',{venceu:true,tempo:99.96});assert.ok(r.novo);assert.equal(r.melhor,100);assert.equal(r.vezes,3)
  assert.equal(anota('chefes',{venceu:false,tempo:3}).melhor,0)
  assert.equal(anota('vivo',{ondas:6}).novo,false);assert.ok(anota('vivo',{ondas:9}).novo);assert.equal(anota('vivo',{ondas:4}).melhor,9)
  const tudo=recordes();assert.equal(mostraRecorde('robos',tudo.robos),'Recorde: 1:40');assert.equal(mostraRecorde('vivo',tudo.vivo),'Recorde: onda 9');assert.equal(mostraRecorde('chefes',tudo.chefes),'')
  assert.equal(relogio(0),'0:00');assert.equal(relogio(65.9),'1:05');assert.equal(relogio(3600),'60:00')
  globalThis.localStorage={getItem(){throw Error('fechado')},setItem(){throw Error('fechado')}};assert.deepEqual(recordes(),{});assert.equal(anota('vivo',{ondas:3}).melhor,3);delete globalThis.localStorage
})
test('what one telephone tells another of a challenge comes back whole, and nonsense is not listened to',()=>{
  const l=embrulha({round:3,modo:'vivo',estado:0,vidas:4,tempo:71.6});assert.ok(l.every(Number.isFinite))
  assert.deepEqual(abre(l),{round:3,modo:'vivo',estado:0,vidas:4,tempo:72})
  for(const x of [null,'oi',[],[1,2],[1,9,0,5,0],[1,-1,0,5,0],[NaN,1,0,5,0],[1,1,0,'5',0]])assert.equal(abre(x),null)
  const doido=abre([1e9,1,7,99,-4]);assert.equal(doido.estado,0);assert.equal(doido.vidas,CORACOES);assert.equal(doido.tempo,0);assert.ok(doido.round<1e4)
  assert.equal(desafio('nada'),undefined)
})
