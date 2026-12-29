import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {placaFraca,fraco,sufoco,escolhas,nomes,escolhida,leve,pequeno,LENTO} from '../src/leve.js'
import {alcance,vista} from '../src/vista.js'
import {createQuality,budgets,modes,levels} from '../src/quality.js'
import {SETTINGS} from '../src/game/input/menu.js'

test('the choices are what quality.js knows, each with its name',()=>{
  assert.deepEqual([...escolhas].sort(),[...modes].sort());for(const id of escolhas)assert.ok(nomes[id],id)
  const show=SETTINGS.find(s=>s.do==='quality').show;assert.deepEqual(escolhas.map(id=>show({quality:id}).value),['Auto','Baixa','Média','Alta'])
})
test('Auto takes for weak a phone with two gigabytes or a small card, and nothing else',()=>{
  const g=(coarse,memory,placa='',sofre=false)=>fraco({coarse,memory,placa,sofre})
  assert.ok(g(true,2),'a Moto E7');assert.ok(g(true,4,'PowerVR Rogue GE8320'));assert.ok(g(true,4,'',true),'one that showed it')
  assert.equal(g(true,8,'ANGLE (Samsung, Xclipse 920)'),false,'an S23 FE');assert.equal(g(true,4,'Adreno (TM) 618'),false);assert.equal(g(false,2),false,'a computer');assert.equal(g(true,undefined),false,'an iPhone')
})
test('the cards that are weak, by the names they give themselves',()=>{
  for(const n of ['PowerVR Rogue GE8320','PowerVR Rogue GE8300','PowerVR Rogue GX6250','PowerVR SGX 544','Mali-T720','Mali-G31','Mali-G51','Mali-G52 MC1','Adreno (TM) 308','Adreno (TM) 505','ANGLE (Qualcomm, Adreno (TM) 506, OpenGL ES 3.2)'])assert.ok(placaFraca(n),n)
  for(const n of ['Adreno (TM) 740','Adreno (TM) 730','Adreno (TM) 610','Adreno (TM) 640','Mali-G52 MC2','Mali-G57 MC2','Mali-G78','Mali-G710','ANGLE (Samsung Xclipse 920) on Vulkan 1.1.179','Xclipse 920','Apple GPU','',null])assert.equal(placaFraca(n),false,String(n))
})
test('outside a page nothing is drawn in Baixa, and the choice is Auto',()=>{assert.equal(leve,false);assert.equal(pequeno,false);assert.equal(escolhida(''),'auto');assert.equal(escolhida('?quality=leve'),'leve');assert.equal(escolhida('?quality=x'),'auto')})
test('Baixa is a level of its own: nobody comes down to it, and it goes nowhere else',()=>{
  const q=createQuality({tier:'leve'});assert.equal(q.name,'leve');assert.equal(q.budget,budgets.leve);assert.deepEqual(q.range,[4,4]);q.setMode('high');assert.equal(q.name,'leve')
  for(const tier of ['low','high'])for(const mode of ['auto','low','high']){const o=createQuality({tier,mode});o.setLevel(9);assert.notEqual(o.name,'leve',tier+' '+mode)}
  assert.equal(levels.at(-1).name,'leve');assert.ok(budgets.leve.most<budgets.low.least)
})
test('a phone that cannot keep up says so once, after half a minute of it',()=>{
  const f=sufoco();let n=0,t=0;while(t<29){t+=1/15;if(f(1/15,true))n++}assert.equal(n,0);while(t<60){t+=1/15;if(f(1/15,true))n++}assert.equal(n,1)
  const bom=sufoco();for(let i=0;i<4000;i++)assert.equal(bom(1/(LENTO+9),true),false);const sobra=sufoco();for(let i=0;i<4000;i++)assert.equal(sobra(1/12,false),false,'with something left to shed it is not judged')
  const vai=sufoco();for(let k=0;k<12;k++){for(let i=0;i<150;i++)assert.equal(vai(1/10,true),false);for(let i=0;i<1200;i++)assert.equal(vai(1/40,true),false)}
})
test('the city ends farther off the higher one stands',()=>{assert.ok(vista.fim>300);assert.ok(alcance(-19.2)===vista.fim);let era=0;for(const y of [-19,0,40,120,400,900]){assert.ok(alcance(y)>era);era=alcance(y)}})
// What is drawn on any other choice must stay as it is: all that Baixa changes
// asks for it first.
test('the shaders only change behind LEVE',()=>{
  const t=readFileSync(new URL('../src/render/wash.frag',import.meta.url),'utf8');assert.ok(/#ifdef LEVE\nuniform vec4 pisa/.test(t));let dentro=0
  for(const l of t.split('\n')){if(/^\s*#if/.test(l))dentro++;if(/pisa/.test(l))assert.ok(dentro>0,l);if(/^\s*#endif/.test(l))dentro--}
})
test('the page of the choice opens again only into Baixa and out of it',async()=>{
  const {reabre}=await import('../src/game/ui/grafico.js');for(const [id,agora,fraco,vai] of [['leve',false,false,true],['leve',true,true,false],['auto',true,true,false],['auto',true,false,true],['auto',false,true,true],['low',true,true,true],['high',false,false,false],['low',false,false,false]])assert.equal(reabre(id,{agora,fraco}),vai,[id,agora,fraco].join())
})
