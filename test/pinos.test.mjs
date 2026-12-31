import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
// The screen part alone: the rest of the module draws on a page.
const src=readFileSync(new URL('../src/game/ui/pinos.js',import.meta.url),'utf8')
const pega=nome=>src.slice(src.indexOf(nome))
const corpo=src.match(/const BEIRA=[^\n]+/)[0]+'\n'+pega('export const metros').split('\n')[0].replace('export ','')+'\n'+['lugarNaTela','foraDosDedos'].map(f=>src.match(new RegExp('export function '+f+'[\\s\\S]*?\\n}\\n'))[0].replace('export ','')).join('')
const {lugarNaTela,foraDosDedos,metros}=new Function(corpo+';return {lugarNaTela,foraDosDedos,metros}')()
const W=412,H=892

test('a pin in the view stands on its place',()=>{
  const s=lugarNaTela({x:0,y:0},false,W,H)
  assert.deepEqual([s.x,s.y,s.fora],[W/2,H/2,false])
})
test('a pin out of the view waits inside the edge and points there',()=>{
  for(const [x,y,lado] of [[3,0,1],[-3,.1,-1],[2,1.5,1]]){
    const s=lugarNaTela({x,y},false,W,H)
    assert.ok(s.fora)
    assert.ok(s.x>=44&&s.x<=W-44&&s.y>=167&&s.y<=H*.74,JSON.stringify(s))
    assert.equal(Math.sign(Math.sin(s.rumo)),lado)
  }
})
test('on a phone on its side the pins keep a third of the height, not more',()=>{
  const s=lugarNaTela({x:.2,y:4},false,844,390)
  assert.ok(s.fora&&Math.abs(s.y-117)<1,JSON.stringify(s))
})
test('one behind the hero is brought to the foot of the view, on its own side',()=>{
  // Behind the camera the projection comes out mirrored.
  const s=lugarNaTela({x:-.4,y:.1},true,W,H)
  assert.ok(s.fora&&s.x>W/2&&s.y>H/2)
})
test('a pin waiting at the edge keeps out of the corners under the thumbs',()=>{
  const cantos=[{x0:26,y0:246,x1:130,y1:350},{x0:658,y0:160,x1:824,y1:378}]
  for(const [x,y] of [[3,0],[3,-.2],[-3,-.3],[.9,-1.4],[-.9,-1.6],[1.2,.8]]){
    const s=foraDosDedos(lugarNaTela({x,y},false,844,390),cantos,844)
    assert.ok(s.fora&&s.x>=22&&s.x<=822&&s.y>=80&&s.y<=390*.74,JSON.stringify(s))
    for(const c of cantos)assert.ok(s.x+22<=c.x0||s.x-22>=c.x1||s.y+44<=c.y0||s.y-22>=c.y1,JSON.stringify([x,y,s]))
  }
  const dentro=foraDosDedos({x:700,y:250,fora:false,rumo:0},cantos,844)
  assert.deepEqual([dentro.x,dentro.y],[700,250])
})
test('how far is said in metres, then in kilometres',()=>{
  assert.equal(metros(124.4),'124 m')
  assert.equal(metros(1530),'1,5 km')
})
test('the compass no longer says how far, and every mission mark is pinned',()=>{
  const b=readFileSync(new URL('../src/game/ui/bussola.js',import.meta.url),'utf8')
  assert.doesNotMatch(b,/' m'/)
  // The place chosen on the map, the alliances' mission, a call, a mission; and the ship that was called.
  assert.equal(b.match(/pino:/g).length,5)
})
test('while somebody calls for help, only that is pinned; a mission under way keeps its own',async()=>{
  // The marks alone: the rest of the module draws on a page.
  const b=readFileSync(new URL('../src/game/ui/bussola.js',import.meta.url),'utf8')
  const kinds=b.match(/const kinds=[^\n]+/)[0],corpo=b.slice(b.indexOf('const spots=')).replace('export function marks','function marks')
  const {marks}=new Function(kinds+'\nconst cores={missao:"m",portal:"p",arena:"a",chefe:"c",casa:"k",amigo:"o"};\n'+corpo.slice(0,corpo.indexOf('\n}\n',corpo.indexOf('function marks'))+3)+'return {marks}')()
  const longe={x:2000,z:0},fogo={x:30,z:-90,icon:'fogo',cor:'#f80'},pinados=o=>marks({foes:[],...o}).filter(m=>m.pino).map(m=>[m.x,!!m.principal])
  assert.deepEqual(pinados({mission:longe}),[[2000,true]])
  assert.deepEqual(pinados({mission:longe,chamados:[fogo]}),[[30,true]])
  assert.deepEqual(pinados({mission:{x:5,z:5},so:[{x:5,z:5},{x:9,z:9}],chamados:[fogo]}),[[9,false],[5,true]])
  assert.deepEqual(pinados({mission:longe,chamados:[fogo],marca:{x:1,z:1,icon:'pino',cor:'#fff'}}),[[1,true]])
})
test('the compass is clean: headquarters and friends, and only what was asked for beside them',async()=>{
  const b=readFileSync(new URL('../src/game/ui/bussola.js',import.meta.url),'utf8')
  const kinds=b.match(/const kinds=[^\n]+/)[0],corpo=b.slice(b.indexOf('const spots=')).replace('export function marks','function marks')
  const {marks}=new Function(kinds+'\nconst cores={missao:"m",portal:"p",arena:"a",chefe:"c",casa:"k",amigo:"o"};\n'+corpo.slice(0,corpo.indexOf('\n}\n',corpo.indexOf('function marks'))+3)+'return {marks}')()
  const cheio={limpa:true,eu:{x:0,z:0},foes:[{mode:'stand',kind:'sucata',p:{x:3,z:3}}],portals:[{isOpen:true,label:'Portal para a ARENA',at:[9,0,9]}],casas:[{casa:'familia',feixe:true,x:1,z:1}],chefes:[{at:[4,0,4]}],
    qgs:[{id:'nacao',x:50,z:0}],friend:{x:7,z:7},online:{spots(o){o[0]=8;o[1]=8;return 1}}}
  const quais=o=>marks({...cheio,...o}).map(m=>m.icon).sort().join()
  assert.equal(quais({}),'amigo,amigo,qg')
  // Said yes to, a call or a mission is there; a place chosen on the map too.
  assert.equal(quais({chamados:[{x:1,z:1,icon:'fogo',cor:'#f80'}]}),'amigo,amigo,fogo,qg')
  assert.equal(quais({mission:{x:2,z:2}}),'amigo,amigo,missao,qg')
  assert.equal(quais({marca:{x:9,z:9,icon:'portal',cor:'#fff'}}),'amigo,amigo,portal,qg')
  // The big map still has all of it to choose from.
  assert.ok(marks({...cheio,limpa:false}).length>6)
})
