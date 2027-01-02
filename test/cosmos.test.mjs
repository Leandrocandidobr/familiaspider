import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {carta} from '../src/cosmos/carta.js'
import {MUNDOS,ORDEM,RT,mundo,sorteado,naQuadra,quadraDe,QUADRA,ALEM,DA_QUADRA} from '../src/cosmos/mundos.js'
import {pilotagem,rasgo} from '../src/cosmos/nave.js'
import {assa,alturaDo} from '../src/cosmos/mapa.js'
import {dado,semente,sorte} from '../src/cosmos/ruido.js'
import {CIDADES} from '../src/cosmos/cidades.js'
import {CADETES} from '../src/cosmos/clube.js'
import {DONOS} from '../src/cosmos/donos.js'

const perto=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m??''} ${a} ~ ${b}`),mundos=()=>ORDEM.map(id=>MUNDOS[id])
await import('../src/cosmos/conteudo.js');await import('../src/cosmos/bichos-do-mar.js');const {fundo,RECIFE,FOSSA}=await import('../src/cosmos/oceano.js'),{chaoDoDeserto}=await import('../src/cosmos/deserto.js'),{TIPOS_DO_SERTAO}=await import('../src/cosmos/bando-do-sertao.js')
const {recheia}=await import('../src/cosmos/sorteio.js'),{bicho,BICHARIO}=await import('../src/cosmos/bichario.js')
const sorteados=Array.from({length:40},(_,i)=>recheia(sorteado(i)))

test('what is on the sheet is where it is in space, and back',()=>{
  const c=carta(),meio=new T.Vector3(3e6,-2e6,1e6),R=160e3;c.poe(meio,R,new T.Vector3(.3,.5,-.8),12)
  for(const [x,y,z] of [[0,12,0],[900,40,-300],[-22000,5200,14000]]){
    const s=c.sai(new T.Vector3(x,y,z)),e=c.entra(s);perto(e.x,x,.02,'x');perto(e.y,y,.02,'y');perto(e.z,z,.02,'z')
    perto(s.distanceTo(meio),R+y-12,.02,'height over the ground')
  }
  // Turned to look some way on the sheet, and out in space, and back.
  const q=new T.Quaternion().setFromEuler(new T.Euler(.3,1.2,-.1)),a=c.giroSai(900,-300).multiply(q),b=c.giroEntra(900,-300).multiply(a);assert.ok(Math.abs(b.dot(q))>.99999)
  // North is up the sheet: z grows to the south.
  const n=c.sai(new T.Vector3(0,12,-1000)),s=c.sai(new T.Vector3(0,12,1000));assert.ok(n.y>s.y)
})
test('the worlds are apart from one another, and out of the Earth',()=>{
  const l=[{id:'terra',pos:[0,0,0],R:RT},...mundos(),...Array.from({length:12},(_,i)=>sorteado(i))]
  for(let i=0;i<l.length;i++)for(let j=0;j<i;j++){const a=l[i],b=l[j],d=Math.hypot(...a.pos.map((x,k)=>x-b.pos[k])),f=o=>o.R*(o.anel?o.anel.ate:1.3);assert.ok(d>f(a)+f(b),`${a.id} and ${b.id}`)}
})
test('a world met by chance is the same for everyone',()=>{
  for(const n of [0,3,17,64]){assert.deepEqual(sorteado(n),sorteado(n));assert.deepEqual(mundo('n'+n),sorteado(n))}
  assert.equal(mundo('nada'),null);const r=dado(semente('lua')),s=dado(semente('lua'));assert.deepEqual([r(),r(),r()],[s(),s(),s()]);assert.equal(sorte(4,-7,3),sorte(4,-7,3))
})
test('the map of a world is whole, joins round its back, and has land and sea where it says',()=>{
  for(const m of mundos()){
    const W=128,g=assa(m,W);let r=g.next();while(!r.done)r=g.next();const mapa=r.value,H=alturaDo(mapa);let agua=0,n=0
    for(let i=0;i<600;i++){const y=1-2*(i+.5)/600,a=i*2.39996,s=Math.sqrt(1-y*y),v=H(Math.cos(a)*s,y,Math.sin(a)*s);assert.ok(v>-.4&&v<1.5,m.id+' '+v);n++;if(m.mar&&v<m.mar)agua++}
    if(m.mar)assert.ok(agua/n>.12&&agua/n<.96,m.id+' water '+agua/n)
    const h=w=>{const v=new T.Vector3(Math.cos(w),.1,Math.sin(w)).normalize();return H(v.x,v.y,v.z)};for(const w of [Math.PI,-Math.PI/2,0,Math.PI/2])perto(h(w-.002),h(w+.002),.06,m.id+' seam')
  }
})
test('near the ground a ship is slow, and among the worlds it is not',()=>{
  const voa=(alt,i={},s=6)=>{const n=pilotagem();for(let t=0;t<s*60;t++)n.passo(1/60,{x:0,y:0,...i},{alt});return n}
  assert.ok(voa(20).rapido<120);assert.ok(voa(20,{freio:true}).rapido<20,'held back it all but stands');assert.ok(voa(3e6,{pulso:true}).rapido>2e5)
  // It turns the way it is told, and gets level again by itself.
  const n=voa(5000,{x:1},1);assert.ok(n.frente.x>.3);for(let i=0;i<300;i++)n.passo(1/60,{x:0,y:0},{alt:5000});perto(new T.Vector3(1,0,0).applyQuaternion(n.q).y,0,.02,'level')
  // At a world it comes to no harm: what is left of the way is always more than a frame's worth.
  const q=pilotagem();let alt=2e5;q.rapido=4e5;for(let i=0;i<60*20;i++){q.passo(1/60,{x:0,y:0,turbo:true},{alt,fora:new T.Vector3(0,0,1)});assert.ok(q.rapido/60<alt+80);alt=Math.max(0,alt+q.v.z/60)}
})
test('the air shakes who tears through it, and only them',()=>{
  assert.equal(rasgo(.01,.03,9000,0),0,'no air');assert.equal(rasgo(.01,.03,300),0,'slow');assert.equal(rasgo(0,.03,9000),0,'on the ground');assert.ok(rasgo(.01,.03,9000)>.6);assert.ok(rasgo(.2,.03,9000)<.01,'out of it')
})
test('every mission can be done: its places, its people and its foes are there',()=>{
  const le=n=>readFileSync(new URL('../src/cosmos/'+n,import.meta.url),'utf8'),TIPOS={...Function('return '+le('bando.js').match(/export const TIPOS=(\{[\s\S]*?\n\})/)[1])(),...TIPOS_DO_SERTAO},PASSOS=['junta','quebra','limpa','chefe','volta','corre','leva'],bando=le('conteudo.js')+le('povoados.js')+le('oceano.js')+le('deserto.js')
  for(const m of [...mundos(),MUNDOS.atlantida,MUNDOS.deserto,...sorteados]){
    assert.ok(m.lugares?.length>=(m.n==null?3:2),m.id+' places');assert.ok(m.missoes?.length>=3,m.id+' missions');const L=new Map(m.lugares.map(l=>[l.id,l]));assert.equal(new Set(m.missoes.map(x=>x.id)).size,m.missoes.length)
    // Places do not stand on one another.
    for(const a of m.lugares)for(const b of m.lugares)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>a.r+b.r,`${m.id}: ${a.id} on ${b.id}`)
    for(const x of m.missoes){
      assert.ok(x.nome&&x.conta&&x.falas?.length&&x.fim?.length,m.id+' '+x.id);assert.ok(bando.includes(`'${x.com}'`),'somebody asks for it: '+x.com)
      for(const p of x.passos){assert.ok(PASSOS.includes(p.tipo),p.tipo);if(p.de)assert.ok(L.has(p.de),p.de);if(p.onde)assert.ok(L.has(p.onde),p.onde);if(p.tipo==='quebra')assert.ok(['ninho','fossa','ninhoAreia'].includes(L.get(p.onde).tipo));for(const k of p.tipo==='limpa'?Object.keys(p.quem):p.tipo==='chefe'?[p.quem]:[])assert.ok(k in TIPOS,'foe '+k);if(p.tipo==='corre')assert.ok(p.argolas.length>=8&&p.tempo>=60);if(p.tipo==='junta')assert.ok(p.itens.length>=1);if(p.ajuda)assert.ok(p.ajuda in TIPOS,p.ajuda);if(p.tipo==='leva'){assert.ok(p.itens.length>=2&&BICHARIO.includes(p.bicho));assert.ok(bando.includes(`ponto('${p.ate}'`),'where they are taken')}}
    }
  }
})
test('the ship comes down at the cities there are',()=>{
  assert.deepEqual(CIDADES.filter(c=>!c.mundo).map(c=>c.id).sort(),['goiania','manhattan','shibuya','sunset']);for(const c of CIDADES)assert.ok(Math.abs(c.lat)<90&&Math.abs(c.lon)<=180&&c.nome)
  // And at a place that is no city, but has a sheet of its own.
  for(const c of CIDADES.filter(c=>c.mundo))assert.ok(MUNDOS[c.mundo].naTerra&&!ORDEM.includes(c.mundo),c.id);assert.ok(CIDADES.some(c=>c.mundo==='deserto'))
})
test('nothing of the ship is loaded before it is called',()=>{
  const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');for(const m of main.matchAll(/^import .*from '(.*)'/gm))assert.ok(!/cosmos\/(?!cidades)/.test(m[1]),m[1])
})
test('a world met by chance is furnished the same way for everyone, and with what there is',()=>{
  const limpo=m=>JSON.stringify(m);for(const n of [0,5,33])assert.equal(limpo(recheia(sorteado(n))),limpo(recheia(sorteado(n))))
  const le=n=>readFileSync(new URL('../src/cosmos/'+n,import.meta.url),'utf8'),lista=readFileSync(new URL('../scripts/cosmos/lista.mjs',import.meta.url),'utf8'),feitos=le('feitos.js')+le('marinhos.js')+le('sertao.js')
  for(const m of [...mundos(),MUNDOS.atlantida,MUNDOS.deserto,...sorteados]){
    assert.ok(m.mato?.length>=3&&m.frase&&m.poCor!=null,m.id);for(const l of m.mato)for(const n of l.n)assert.ok(new RegExp('\\b'+n+'\\b').test(feitos+lista),m.id+' grows '+n)
    assert.ok(m.fauna?.length>=(m.id==='lua'?1:2),m.id+' animals');assert.equal(new Set(m.fauna.map(f=>f.b)).size,m.fauna.length,'one herd list to a kind')
    for(const f of m.fauna){assert.ok(BICHARIO.includes(f.b),f.b);assert.ok(new RegExp('\\n  '+f.b+':\\{nome:').test(le('fauna.js')),f.b+' knows how to behave');if(['baleia','peixe','siri','peixinho','tartaruga','golfinho','aguaviva','cavalinho','bandeira'].includes(f.b)&&!f.areia)assert.ok(m.mar,m.id+' has no sea for '+f.b)}
    const s=m.lugares.find(l=>l.x===0&&l.z===0);assert.ok(s,'where one lands');assert.ok(!s.mal)
  }
})
const NADAM=['peixinho','bandeira','tartaruga','golfinho','aguaviva','cavalinho','piranha','baiacu','tubalata','polvao']
test('every animal has a skin that holds together',()=>{
  for(const n of BICHARIO){
    const {geo,tam}=bicho(n),a=geo.attributes,k=a.position.count;assert.ok(k>150&&geo.index.count/3<({tubalata:5400,polvao:7400,farao:6000}[n]??4200),n+' '+geo.index.count/3);for(const o of ['normal','cor','osso'])assert.equal(a[o].count,k,n+' '+o);for(const v of a.position.array)assert.ok(Number.isFinite(v),n)
    for(let i=0;i<k;i++){const o=a.osso.getX(i);assert.ok(Number.isInteger(o)&&o>=0&&o<=10,n+' hangs from '+o)}assert.ok(tam.y>.1&&tam.y<20,n);if(!['arraia','arara','urubu','borboleta','baleia','peixe',...NADAM].includes(n))assert.ok(Math.abs(geo.boundingBox.min.y)<.12,n+' stands on the ground '+geo.boundingBox.min.y)
  }
})
test('a car that gets up has a place for each piece of it, both ways',async()=>{
  const {planta,MAQUINAS}=await import('../src/cosmos/maquinas.js');assert.deepEqual(MAQUINAS.sort(),['boto','brasa','calango','canarinho','lambari','pirarucu']);const SO=['lambari','boto','calango']
  for(const id of MAQUINAS){
    const D=planta(id),ids=D.partes.map(p=>p.id);assert.equal(new Set(ids).size,ids.length);assert.ok(D.partes.length<256,'a bone to a piece');let n=0;for(const p of D.partes){n+=p.n;assert.ok(p.carro.p.y>(id==='pirarucu'?-1:-.1)&&Math.abs(p.carro.p.x)<1.6&&Math.abs(p.carro.p.z)<3.2,p.id);if(SO.includes(id))continue;assert.ok(D.ossos[p.osso],p.id+' on '+p.osso);assert.ok(p.robo&&p.t[0]<p.t[1]&&p.t[1]<=1.001,p.id)}assert.ok(n<36000,id+' '+n)
    for(const [k,[pai]] of Object.entries(D.ossos))assert.ok(pai===null||D.ossos[pai],k)
    if(!SO.includes(id))assert.equal(D.partes.filter(p=>p.roda).length,{brasa:6,canarinho:4,pirarucu:0}[id])
  }
})
test('the bottom of the sea goes down from the reef to the city, and further down to the trench',()=>{
  const m=MUNDOS.atlantida;assert.ok(m.fundo&&m.molda===fundo&&!ORDEM.includes('atlantida'),'one swims there, one does not fly there')
  const h=(x,z)=>fundo(x,z);assert.ok(h(RECIFE.x,RECIFE.z)>-24&&h(RECIFE.x,RECIFE.z)<-6,'the reef is in the light');assert.ok(h(0,0)<-95,'the city is deep');assert.ok(h(FOSSA.x,FOSSA.z)<h(0,0)-20,'and the trench deeper')
  // No step in it that nobody could follow, and nowhere is it out of the water near the places.
  for(const l of m.lugares)for(let i=0;i<24;i++){const w=i/24*Math.PI*2,x=l.x+Math.cos(w)*l.r,z=l.z+Math.sin(w)*l.r;assert.ok(h(x,z)<-3,l.id+' under water');assert.ok(Math.abs(h(x,z)-h(x+1,z))<6,l.id+' steep')}
  assert.ok(m.missoes.length>=6);assert.ok(m.fauna.length>=8)
})
test('who dives has something to wear, and breathes in it',async()=>{
  const {TRAJES}=await import('../src/cosmos/traje.js'),l=TRAJES.filter(t=>t.mar);assert.ok(l.length>=5);assert.ok(l.filter(t=>!t.trava).length>=4,'most of them from the start');assert.equal(new Set(TRAJES.map(t=>t.id)).size,TRAJES.length)
  for(const t of l)if(t.trava){const [mundo_,missao]=t.trava;assert.ok(MUNDOS[mundo_].missoes.some(x=>x.id===missao),'what opens '+t.id)}
})
test('there are hills a walk from where people live, mountains to be seen beyond, and level ground at home',async()=>{
  const {FINO,ALTURA}=await import('../src/cosmos/relevo.js'),{terraDe}={terraDe:m=>{const g=assa(m,256);let r=g.next();while(!r.done)r=g.next();const H=alturaDo(r.value),C=carta(),d=new T.Vector3();C.poe(new T.Vector3(),m.R,new T.Vector3(...m.centro),0);const h0=H(...m.centro.map(x=>x/Math.hypot(...m.centro)));return (x,z)=>{C.dir(x,z,d);const h=H(d.x,d.y,d.z);return (h-(m.mar??h0))*ALTURA[m.cara]+FINO[m.cara](x,z,h,0,m.sem,m.mar??-1)}}}
  for(const id of ['fuzue','mil','poeirao','picole']){
    const y=terraDe(MUNDOS[id]),faixa=(a,b,n=900)=>{let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const w=i*2.39996,r=a+(b-a)*Math.sqrt(i/n),h=y(Math.cos(w)*r,Math.sin(w)*r);lo=Math.min(lo,h);hi=Math.max(hi,h)}return [lo,hi]}
    const casa=faixa(0,45),perto_=faixa(120,520),longe=faixa(600,3200,3000);assert.ok(casa[1]-casa[0]<40,id+' home '+casa);assert.ok(perto_[1]-Math.max(perto_[0],MUNDOS[id].mar?0:-1e9)>42,id+' hills '+perto_);assert.ok(longe[1]>240,id+' mountains '+longe)
  }
})
test('a wood is the same for the game and for the card, and is made of trees there are',async()=>{
  const {SORTE}=await import('../src/cosmos/ruido.js'),{mataEm}=await import('../src/cosmos/relevo.js');for(const k of [374761393,668265263,1274126177,-2048144789])assert.ok(SORTE.includes((k>>>0)+'u'),'the same number '+k)
  await import('../src/cosmos/arvores.js');await import('../src/cosmos/feitos.js');const {abre}=await import('../src/cosmos/coisas.js'),M={arvores:await abre('arvores'),feitos:await abre('feitos')},lista=readFileSync(new URL('../scripts/cosmos/lista.mjs',import.meta.url),'utf8')
  for(const [n,{geo,tam}] of Object.entries(M.arvores)){const t=geo.index.count/3;assert.ok(t>90&&t<1000,n+' '+t);assert.ok(tam.y>5&&tam.y<17,n+' '+tam.y);assert.ok(geo.boundingBox.min.y<-.4&&geo.boundingBox.min.y>-1.2,n+' has a root');for(const v of geo.attributes.position.array)assert.ok(Number.isFinite(v),n)}
  let com=0;for(const m of [...mundos(),...sorteados]){const f=m.floresta;if(!f)continue;com++
    assert.ok(f.tipos.length>=2&&f.tipos.length<=10,m.id);assert.ok(f.denso<=1&&f.ralo<f.denso&&f.alto[0]<f.alto[1]);for(const o of f.tipos){assert.ok(o.peso>0&&o.k[0]<=o.k[1],o.n);if(o.de==='mato')assert.ok(new RegExp('\\b'+o.n+'\\b').test(lista),o.n);else assert.ok(M[o.de??'arvores'][o.n],m.id+' '+o.n)}
    let n=0;for(let i=0;i<900;i++)n+=mataEm((i%30)*70,(i/30|0)*70,m.sem%997,f.onda,f.q);n/=900;assert.ok(n>.12&&n<.96,m.id+' how much of it is wood '+n)
  }
  assert.ok(com>=4+sorteados.length*.7,'most worlds have woods: '+com)
})
// --- What hangs between the worlds, and the war round it -------------------------------------------
await import('../src/cosmos/porto.js');await import('../src/cosmos/forte.js')
const {estacoes}=await import('../src/cosmos/estacao.js'),{guerra,MAUS}=await import('../src/cosmos/guerra.js'),{tiros}=await import('../src/cosmos/tiros.js')
const ESTACOES=[MUNDOS.porto,MUNDOS.forte],V=(...a)=>new T.Vector3(...a)
test('what was built hangs clear of the worlds, with the sun on its deck, and a rail round it',()=>{
  const sol=V(-.45,.35,.82).normalize()
  for(const m of ESTACOES){
    const p=V(...m.onde),cima=V(...m.centro);assert.ok(p.length()>RT*1.3,m.id+' over the Earth');for(const o of [...mundos(),...Array.from({length:12},(_,i)=>sorteado(i))])assert.ok(p.distanceTo(V(...o.pos))>o.R*(o.anel?o.anel.ate:1.3)+2e4,m.id+' and '+o.id)
    assert.ok(cima.dot(sol)>.3,m.id+' has the sun over it');assert.ok(V(...m.pos).addScaledVector(cima,m.R).distanceTo(p)<1,'its sheet starts at its deck');assert.equal(m.molda(0,0),0);assert.equal(m.molda(m.raio-3,0),0);assert.ok(m.molda(m.raio+40,0)<-1000)
    const g=m.casco();assert.ok(g.index.count/3<30000&&g.attributes.position.count<65536*4);g.computeBoundingBox();assert.ok(g.boundingBox.max.y>40&&g.boundingBox.min.y<-60)
  }
  assert.ok(V(...MUNDOS.porto.onde).distanceTo(V(...MUNDOS.forte.onde))>1e6)
})
test('nobody flies through its walls, and everybody can come down on it',()=>{
  const e=estacoes({cena:{add(){}},tinta:{comum:()=>({})}}),n=V()
  for(const m of ESTACOES){
    // Whoever is put anywhere about it, and pushed out as often as need be, is out of it.
    const r=dado(7);for(let i=0;i<400;i++){const p=V((r()-.5)*460,-1.5-r()*170,(r()-.5)*460);for(let k=0;k<40&&e.barra(m,p,5,n);k++);assert.equal(e.barra(m,p.clone(),4.9,n),0,m.id+' '+p.toArray().map(Math.round))}
    for(let i=0;i<60;i++){const w=i/60*6.283;assert.equal(e.barra(m,V(Math.sin(w)*60,14,Math.cos(w)*60),5,n)>0&&m.id==='porto',false,'the air over the deck is free')}
    assert.equal(e.raio(m,V(0,300,300),V(40,2,40)),1);assert.ok(e.raio(m,V(0,-300,0),V(0,40,0))<1)
  }
})
test('every mission of the port can be done, and every fight can be won',()=>{
  const m=MUNDOS.porto,PASSOS=['voa','vai','ondas','escolta','geradores','pousa','explode','chefao','corre','junta','volta','reboca','esconde'],texto=readFileSync(new URL('../src/cosmos/porto.js',import.meta.url),'utf8')
  assert.equal(new Set(m.missoes.map(x=>x.id)).size,m.missoes.length);for(const x of m.missoes){assert.ok(x.nome&&x.conta&&x.falas?.length&&x.fim?.length,x.id);assert.ok(texto.includes(`quem:'${x.com}'`)||x.com in CADETES||x.com in DONOS,x.com);assert.equal(!!x.espaco,x.passos.some(p=>p.tipo==='voa'));for(const p of x.passos){assert.ok(PASSOS.includes(p.tipo),p.tipo);for(const o of p.ondas??[])for(const k of Object.keys(Array.isArray(o)?o[1]:o))assert.ok(k in MAUS,k)}}
  // Played by a pilot that is not much good at it, with nothing drawn.
  const fake=()=>new Proxy(()=>{},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?1:fake(),apply:()=>fake(),set:()=>true});globalThis.document??={createElement:()=>({getContext:()=>fake(),style:{}})}
  const jogo=(missao,{onde='porto',seg=420}={})=>{
    const cena=new T.Scene(),nave=pilotagem(),som=[],material=()=>({uniforms:{claro:{value:0},tom:{value:V()}},dispose(){}}),frota={faz:(casco,cores)=>({g:new T.Group(),mat:material(),forca:{value:0},corFogo:{value:V()},L:12,solta(){}})}
    const bolas=tiros(cena),po={solta(){},roda(){},origem:null},est=estacoes({cena,tinta:{comum:material}}),eu={modo:'perto',fase:'voo',dono:{id:onde,m:MUNDOS[onde],estacao:true},minha:{L:10.5},acima:V(0,1,0),calado:false,abala(){},reboca(){reboques++;g.conserta();g.recomeca();nave.p.set(0,60,300)},aPe(x,fim){fim()},clarao(){},sumiu(id){est.acha(id).sumiu=true}};let reboques=0,titulo=''
    const painel={letreiro(){},diz(){},objetivo(a,b){titulo=b}},g=guerra({cena,tinta:{comum:material},u:{time:{value:0}},nave,painel,som:n=>som.push(n),po,bolas,leve:false,low:true,sente(){},estac:est,eu});g.pronta(frota)
    nave.p.set(0,60,300);g.comeca(MUNDOS.porto.missoes.find(x=>x.id===missao),{mundo:'teste',pula:onde==='forte'?2:0});let t=0;const r=dado(5),i={x:0,y:0},n=V();const era=Math.random;Math.random=r
    try{for(;t<seg&&g.atual;t+=1/30){
      const A=g.mira??[...g.maus.flatMap(f=>f.partes?f.partes.filter(o=>o.hp>0&&!o.presa&&o.tipo!=='canhao'):[f]),...g.coisas.filter(o=>o.hp>0&&o.tipo==='gerador')].sort((a,b)=>a.p.distanceTo(nave.p)-b.p.distanceTo(nave.p))[0];eu.modo=g.atual?.p.tipo==='pousa'?'pe':'perto'
      if(A){const d=A.p.clone().sub(nave.p).normalize().applyQuaternion(nave.q.clone().invert()),y=Math.atan2(d.x,-d.z),q=Math.asin(Math.max(-1,Math.min(1,d.y)));i.x+=(Math.max(-1,Math.min(1,y*1.3))-i.x)*.08+(r()-.5)*.1;i.y+=(Math.max(-1,Math.min(1,q*1.3))-i.y)*.08+(r()-.5)*.1;if(Math.abs(y)+Math.abs(q)<.5&&Math.round(t*30)%4===0)g.atira(nave.p.clone(),nave.frente.clone())}
      else if(g.amigo?.passo){const d=(g.amigo.fase==='solta'?g.amigo.p:V(0,60,0)).clone().sub(nave.p).normalize().applyQuaternion(nave.q.clone().invert());i.x+=(Math.max(-1,Math.min(1,Math.atan2(d.x,-d.z)*1.3))-i.x)*.08+(r()-.5)*.1;i.y+=(Math.max(-1,Math.min(1,Math.asin(Math.max(-1,Math.min(1,d.y)))*1.3))-i.y)*.08+(r()-.5)*.1}
      nave.passo(1/30,i,{liga:1,alt:0,minimo:78,manobra:1.25});est.barra(MUNDOS[onde],nave.p,4,n);if(nave.p.y>-5&&nave.p.y<5&&Math.hypot(nave.p.x,nave.p.z)<130)nave.p.y=5;g.passo(1/30);bolas.passo(1/30,(o,a,b)=>g.acerta(o,a,b))
      assert.ok(Number.isFinite(nave.p.x+nave.p.y+nave.p.z)&&g.maus.every(f=>Number.isFinite(f.p.x+f.p.y+f.p.z)))
    }}finally{Math.random=era}
    return {t,fim:!g.atual,reboques,titulo,som,sobra:g.maus.length+g.coisas.length*0}
  }
  for(const [x,o] of [['defesa'],['escolta'],['encouracado'],['entrega'],['calote'],['capsula'],['forte',{onde:'forte'}]]){const j=jogo(x,o);assert.ok(j.fim,`${x}: ${j.t.toFixed(0)} s, ${j.titulo}`);assert.ok(j.t>14,x+' is a fight: '+j.t);assert.ok(j.reboques<4,x+' is not too hard: '+j.reboques);assert.ok(j.som.includes('venceu'));assert.equal(j.sobra,0)}
})
test('a ship that goes on for ever does not go faster for ever',()=>{const n=pilotagem();n.p.set(0,3e6,0);for(let i=0;i<60*600;i++)n.passo(1/60,{x:0,y:0,turbo:true,pulso:true},{alt:n.p.length()-RT,liga:0});assert.ok(n.p.length()<1e11&&Number.isFinite(n.p.y),n.p.length())})
test('aboard the great ship there is a way to every seat and to all there is to do, and its missions make sense',async()=>{
  const fake=()=>new Proxy(()=>{},{get:(o,k)=>k===Symbol.toPrimitive?()=>0:k==='width'?1:fake(),apply:()=>fake(),set:()=>true});globalThis.document??={createElement:()=>({getContext:()=>fake(),style:{}})}
  const {LUGARES,PONTOS,CANHOES,CRUZEIRO,geoDentro}=await import('../src/cosmos/capivara.js'),{MONTA}=await import('../src/cosmos/conteudo.js'),S=[],gente=[],o3=()=>({position:V(),rotation:new T.Euler(),scale:V(1,1,1),userData:{}})
  MONTA.capivara({forma(){},malha(){},peca(){},halo(){},luz(){},anima(){},solto:o3,teleporte(){},rgb:()=>[1,1,1],onde:(x,z)=>[x,z],tinta:{comum:()=>({})},u:{sol:{value:V(0,1,0)},time:{value:0}},gente:(tipo,x,z,g,o)=>gente.push([o.quem,x,z,o]),solido:(x,z,o)=>S.push({x,z,...o})})
  assert.ok(geoDentro().index.count/3<9000);assert.ok(S.length>30)
  // Whoever walks (.38 to each side, up on what is no higher than a step) from where they come in.
  const livre=(x,z)=>!S.some(s=>(s.y??0)<1.7&&(s.y??0)+s.h>.45&&(s.r?Math.hypot(x-s.x,z-s.z)<s.r+.38:Math.abs(x-s.x)<s.w/2+.38&&Math.abs(z-s.z)<s.d/2+.38)),k=(i,j)=>i*1000+j,Q=.3,fila=[[5,Math.round(11/Q)]],vi=new Set([k(...fila[0])]);assert.ok(livre(1.5,11),'where they come in')
  for(const [i,j] of fila)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[i+a,j+b],q=k(...n);if(!vi.has(q)&&Math.abs(n[0]*Q)<9&&n[1]*Q>-27&&n[1]*Q<23&&livre(n[0]*Q,n[1]*Q)){vi.add(q);fila.push(n)}}
  const chega=(x,z,r)=>fila.some(([i,j])=>Math.hypot(i*Q-x,j*Q-z)<r-.1);for(const [id,L] of [...Object.entries(LUGARES),...Object.entries(PONTOS)])assert.ok(chega(L.em[0],L.em[2],L.r),id);for(const [q,x,z,o] of gente){assert.ok(chega(x,z,2.1),q);assert.ok(o.falas?.length>=2,q)}
  assert.deepEqual(Object.keys(CANHOES),Object.keys(LUGARES).filter(x=>x!=='piloto'));for(const m of CRUZEIRO){assert.ok(m.nome&&m.conta&&m.fim?.length&&m.icone,m.id);assert.equal(m.passos[0].tipo,'voa');for(const p of m.passos)assert.ok(['voa','vai','cerco','geradores','torres','explode'].includes(p.tipo),p.tipo)}
})
test('in the desert there are white dunes with pools, a gorge one drives into, and a way to every place',async()=>{
  const {areias,veia,LAGOA,TOCA,ALTO,FUNDO}=await import('../src/cosmos/areias.js'),m=MUNDOS.deserto,h=(x,z)=>areias(x,z,null);assert.ok(m.molda===chaoDoDeserto&&m.naTerra&&!m.fundo&&!ORDEM.includes('deserto'),'it is of the Earth')
  let agua=0,seco=0;for(let x=-320;x<=280;x+=12)for(let z=-660;z<=-300;z+=12)h(x,z)<0?agua++:seco++;assert.ok(agua/(agua+seco)>.12&&agua/(agua+seco)<.6,'pools '+agua/(agua+seco));assert.ok(h(LAGOA.x,LAGOA.z)<-2,'and one by the village')
  // From the sand into the gorge, and along it to the hall at its end: no step in it; and walls on both sides.
  let y=h(110,-34);for(let i=0;i<=560;i++){const x=110+i,z=x<150?-34+(veia(150)+34)*(x-110)/40:veia(x),q=h(x,z);assert.ok(Math.abs(q-y)<2.2,`a step of ${(q-y).toFixed(1)} at ${x}`);assert.ok(q<9,'the bottom of it, at '+x);y=q;if(x>=FUNDO.x)break}
  for(const x of [280,360,440,520])for(const s of [-1,1])assert.ok(h(x,veia(x)+s*62)>ALTO*.7,'the wall at '+x);assert.ok(h(TOCA.x,TOCA.z)<h(TOCA.x+70,TOCA.z)-6,'she lives in a hollow')
  // The rally: on ground that a car can take, all the way.
  const p=m.missoes.find(x=>x.id==='rali').passos[0];assert.ok(p.carro&&p.argolas.length===16);for(let i=1;i<p.argolas.length;i++){const [a,b]=p.argolas[i-1],[c,d]=p.argolas[i],l=Math.hypot(c-a,d-b),n=Math.ceil(l/2);let q=h(a,b);for(let k=1;k<=n;k++){const r=h(a+(c-a)*k/n,b+(d-b)*k/n);assert.ok(Math.abs(r-q)/(l/n)<1.4,`ring ${i}: ${(Math.abs(r-q)/(l/n)).toFixed(2)}`);q=r}}
})
test('donkeys come along with whoever goes and gets them, and go into the pen by its gate',async()=>{
  const {tropa}=await import('../src/cosmos/tropa.js'),p=MUNDOS.deserto.missoes.find(x=>x.id==='jegues').passos[0],diz=[],cena=new T.Scene(),v={x:0,z:0,pontos:{curral:{x:35,z:24}}},tinta={comum:o=>Object.assign(new T.Material(),{uniforms:{tom:{value:new T.Vector3()},...o.extra}})}
  const r=tropa({cena,tinta,som(){},painel:{diz:t=>diz.push(t)},po:null});assert.equal(r.passo(1/60,null),0);r.comeca(p,v,()=>0);assert.equal(r.lista.length,4);assert.ok(v.fugidos)
  // Fetched one after another at a run, and home.
  const eu={x:0,y:0,z:0};let casa=0,t=0;const vai=(x,z,pare)=>{for(let i=0;i<60*90&&!pare();i++){const dx=x()-eu.x,dz=z()-eu.z,l=Math.hypot(dx,dz)||1,k=Math.min(l,8/60);eu.x+=dx/l*k;eu.z+=dz/l*k;casa=r.passo(1/60,eu,2);t+=1/60}}
  for(const b of r.lista)vai(()=>b.x,()=>b.z,()=>b.modo!=='solto');assert.ok(r.lista.every(b=>b.modo!=='solto'),'all of them follow');vai(()=>25,()=>24,()=>Math.hypot(eu.x-25,eu.z-24)<.3);const porta=new Set();for(let i=0;i<60*30&&casa<4;i++){casa=r.passo(1/60,eu,2);for(const b of r.lista)if(Math.hypot(b.x-35,b.z-24)<8.2&&Math.hypot(b.x-35,b.z-24)>7.4)porta.add(b.x<35)}
  assert.equal(casa,4,'all home');assert.deepEqual([...porta],[true],'by the gate');assert.ok(t<220,'in good time '+t);r.larga();assert.ok(!v.fugidos&&!cena.children.length)
  // Left far behind, one stays where it is and says so.
  r.comeca(p,v,()=>0);const b=r.lista[0];eu.x=b.x;eu.z=b.z;r.passo(1/60,eu,2);assert.equal(b.modo,'vem');eu.x+=200;r.passo(1/60,eu,2);assert.equal(b.modo,'solto');assert.ok(diz.at(-1).includes('pra trás'))
})
test('for the desert there are hats to put on over one\'s clothes, and a suit to be won',async()=>{
  const {TRAJES}=await import('../src/cosmos/traje.js'),{CHAPEUS}=await import('../src/cosmos/chapeus.js'),l=TRAJES.filter(t=>t.areia);assert.ok(l.filter(t=>t.chapeu).length>=4&&l.some(t=>t.trava?.[0]==='deserto'));for(const t of l){assert.ok(!t.mar);if(t.chapeu)assert.ok(t.so&&CHAPEUS[t.chapeu],t.id);if(t.trava)assert.ok(MUNDOS[t.trava[0]].missoes.some(x=>x.id===t.trava[1]),t.id)}
  for(const k in CHAPEUS){let n=0;CHAPEUS[k]((g,...m)=>{n+=(g.index?.count??g.attributes.position.count)/3;for(const x of g.attributes.position.array)assert.ok(Number.isFinite(x),k);assert.ok(m.every(x=>Array.isArray(x)||Number.isFinite(x)),k)});assert.ok(n>200&&n<6500,k+' '+n)}
})
test('the wind gets up, blows itself out, and lets nobody be surprised by it in a fight',async()=>{
  const {ventos}=await import('../src/cosmos/tempestade.js'),cena=new T.Scene(),letras=[],u={time:{value:0},luzSol:{value:new T.Vector3()},luzCeu:{value:new T.Vector3()},olho:{value:new T.Vector3()}},w=ventos({cena,tinta:{comum:()=>new T.Material()},u,po:{solta(){}},som(){},painel:{letreiro:t=>letras.push(t),diz(){}},leve:false}),olho=new T.Vector3(0,3,0)
  const anda=(s,o={})=>{let m=0;for(let i=0;i<s*30;i++){w.passo(1/30,{olho,eu:null,alt:2,...o});m=Math.max(m,w.forca)}return m}
  w.poe({},()=>5);assert.equal(anda(500),0,'not on every world');w.poe(MUNDOS.deserto,()=>5);assert.equal(anda(60),0,'nor at once');assert.equal(anda(900,{calmo:false}),0,'nor in the middle of a fight');assert.ok(anda(210)>.9,'but it comes');assert.ok(letras.some(t=>/areia/i.test(t)));anda(45);assert.ok(w.forca<.02,'and goes')
  // Whoever walks into a column of dust is thrown up, once.
  let voou=0;const c=w.colunas[0];Object.assign(c,{x:0,z:0,y:5,t:9,T:10,cala:0});for(let i=0;i<20;i++)w.passo(1/60,{olho,eu:{x:c.x,y:5.2,z:c.z},alt:2,joga(){voou++}});assert.equal(voou,1);w.limpa();assert.equal(w.forca,0)
})

test('far out there is always another world near, the same for everyone, and none of them near home',()=>{
  // Near home the squares of the sky are empty: the worlds there are the ones that have always been.
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)assert.equal(naQuadra(i,j),null,i+','+j)
  assert.equal(naQuadra(600,0),null,'and off the edge of the sky there is nothing')
  let n=0,cheias=0
  for(let i=-40;i<=40;i+=3)for(let j=-40;j<=40;j+=3){
    if(Math.hypot(i,j)*QUADRA<ALEM+QUADRA*2)continue
    // Wherever a ship stops, a world of one of the squares round it is near enough to be seen and made for.
    const x=(i+.31)*QUADRA,z=(j-.27)*QUADRA,[a,b]=quadraDe(x,z);let perto=1e18
    for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const k=naQuadra(a+di,b+dj);if(k==null)continue;const m=sorteado(k);perto=Math.min(perto,Math.hypot(m.pos[0]-x,m.pos[2]-z))}
    n++;if(perto<5.4e7)cheias++
  }
  assert.ok(n>300&&cheias===n,cheias+' of '+n+' places far out have a world near')
  // The world of a square: in it, with a number that says which square, and always the same.
  const k=naQuadra(20,-9)??naQuadra(21,-9)??naQuadra(22,-9),m=sorteado(k),de=[Math.floor((k-DA_QUADRA)/1000)-500,(k-DA_QUADRA)%1000-500]
  assert.ok(k>=DA_QUADRA);assert.deepEqual(quadraDe(m.pos[0],m.pos[2]),de);assert.deepEqual(sorteado(k),m);assert.equal(mundo(m.id).nome,m.nome);assert.match(m.nome,/^\S+ (Alfa|Beta|Gama|Delta|Zeta|Sigma|Ômega) [1-9]$/)
  // And those that were there before all this are where they were.
  assert.deepEqual(sorteado(3).pos.map(Math.round),[13670314,4040079,807969]);assert.equal(sorteado(3).nome,"Canjica")
})


test('a sheet laid close to where they land is never more than a walk away, whichever side of the world it is',()=>{
  const s=readFileSync(new URL('../src/cosmos/index.js',import.meta.url),'utf8')
  // The spot handed in and the spot given back are two: once they were one, and every sheet began at the village.
  assert.ok(/ancoraDe\(m,V\(\)\.copy\(nave\.p\)/.test(s));assert.ok(/pousa\(\)\{[^\n]*LONGE[^\n]*reancora\(\)/.test(s))
  const R=170e3,S=R/8e3;let longe=0
  for(let i=0;i<4000;i++){const y=1-2*(i+.5)/4000,r=Math.sqrt(1-y*y),d=[r*Math.cos(i*2.4),y,r*Math.sin(i*2.4)],k=Math.max(...d.map(Math.abs)),q=d.map(v=>Math.abs(v)===k?Math.sign(v):Math.round(v/k*S)/S),l=Math.hypot(...q);longe=Math.max(longe,Math.acos(Math.min(1,q.reduce((a,v,j)=>a+v/l*d[j],0)))*R)}
  assert.ok(longe<7e3,longe+' m')
})
