import test from 'node:test'
import assert from 'node:assert/strict'
import {cadencia,TETO} from '../src/cadencia.js'

// A screen of `hz`, and a phone that takes custo(t) ms for a frame: the
// times at which it draws, for `s` seconds.
function joga(c,{hz=60,custo=()=>8,cpu=custo,minimo=()=>true,s=60,de=0}={}){
  const beat=1000/hz,feitos=[];let t=de,livre=de,ultimo=null
  while(t<de+s*1000){
    t+=beat
    if(t<livre||!c.pode(t))continue
    const ms=custo(t);livre=t+ms
    if(ultimo!==null)c.fez(t,(t-ultimo)/1000,cpu(t),minimo())
    else c.fez(t,0,cpu(t),minimo())
    ultimo=t;feitos.push(t)
  }
  return feitos
}
const vaos=l=>l.slice(1).map((t,i)=>t-l[i])
const fim=(l,s,ate)=>l.filter(t=>t>ate-s*1000)

test('a phone that keeps up is left alone, on any screen',()=>{
  for(const hz of [60,90,120]){
    const c=cadencia(),l=joga(c,{hz,custo:()=>6,s:60})
    assert.equal(c.presa,false)
    assert.ok(l.length>58*60)
  }
})
test('a very fast screen is drawn at every other beat, a ninety or a sixty one at each',()=>{
  for(const [hz,quer] of [[60,60],[90,90],[120,60],[144,72]]){
    const c=cadencia(),l=fim(joga(c,{hz,custo:()=>5,s:20}),10,20000),v=vaos(l)
    assert.ok(Math.abs(l.length/10-quer)<1.5,hz+' Hz: '+l.length/10)
    assert.ok(Math.max(...v)-Math.min(...v)<1,'even')
  }
  // A mouse and a fast screen: as it comes.
  assert.ok(joga(cadencia({ligado:false}),{hz:144,custo:()=>3,s:10}).length>1400)
  // One that only reaches ninety or so on it is not cut to less.
  let k=0
  const l=fim(joga(cadencia(),{hz:120,custo:()=>[7,10][k++%2],s:20}),10,20000)
  assert.ok(l.length/10>=59,String(l.length/10))
})
test('one that falls short by turns is held to an even beat',()=>{
  let k=0
  const c=cadencia(),l=joga(c,{custo:()=>[14,24,30][k++%3],cpu:()=>18,s:40})
  assert.equal(c.presa,true)
  const v=vaos(fim(l,10,40000)),media=v.reduce((a,b)=>a+b)/v.length
  assert.ok(Math.abs(media-1000/TETO)<1.5,String(media))
  assert.ok(Math.max(...v)-Math.min(...v)<1,'every frame as long as the last')
})
test('an even beat on a fast screen too',()=>{
  for(const hz of [90,120]){
    let k=0
    const c=cadencia(),l=joga(c,{hz,custo:()=>[16,28][k++%2],cpu:()=>18,s:40})
    assert.equal(c.presa,true)
    const v=vaos(fim(l,10,40000))
    assert.ok(Math.max(...v)-Math.min(...v)<1&&Math.abs(v[0]-1000/TETO)<2,String(v[0]))
  }
})
test('it is not held while the picture still has something to shed',()=>{
  const c=cadencia();joga(c,{custo:()=>24,minimo:()=>false,s:60})
  assert.equal(c.presa,false)
})
test('one that can do better by now is let go again',()=>{
  const c=cadencia();joga(c,{custo:()=>24,cpu:()=>18,s:30})
  assert.equal(c.presa,true)
  joga(c,{custo:()=>7,s:120,de:30000})
  assert.equal(c.presa,false)
})
test('one that still cannot is tried less and less often',()=>{
  const c=cadencia();let solta=0,antes=false
  let k=0,t=0
  for(let i=0;i<60;i++){joga(c,{custo:()=>[15,26][k++%2],cpu:()=>10,s:10,de:t});t+=10000;if(antes&&!c.presa)solta++;antes=c.presa}
  assert.ok(solta<=6,String(solta))
  assert.equal(c.presa||solta>0,true)
})
test('turned off it never holds',()=>{
  const c=cadencia({ligado:false});joga(c,{custo:()=>30,s:60})
  assert.equal(c.presa,false)
})
test('for a phone known to be weak the beat is held from the first frame, and let go only once there is room',()=>{
  const c=cadencia({presa:true});assert.equal(c.presa,true);assert.equal(c.pode(0),true);c.fez(0,1/30,30,true);assert.equal(c.pode(16.7),false);assert.equal(c.pode(33.4),true)
  let now=0;for(let i=0;i<30*400;i++){now+=1000/30;c.pode(now);c.fez(now,1/30,28,true)}assert.equal(c.presa,true,'a thread that is busy most of the beat stays held')
  const d=cadencia({presa:true});now=0;let solta=false;for(let i=0;i<30*60&&!solta;i++){now+=1000/30;d.pode(now);d.fez(now,1/30,5,true);solta=!d.presa}assert.ok(solta,'an idle one is given a try')
  assert.equal(cadencia({ligado:false,presa:true}).presa,false)
})
