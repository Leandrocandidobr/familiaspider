// The great event of the big city. A door opens in the river, the sky winds
// up over it, and out comes Maremoto, taller than two of the buildings on the
// shore, one on top of the other. His eyes cut them open, his hand comes down
// on them, and the river goes where he sends it. Four crystals hold him here:
// at the knee, on the hand, in the chest and on the brow. With the last one
// gone he staggers back to the door, and one more blow, from anyone, puts him
// through it. As everywhere here, nobody is hurt and nobody can lose.
//
// Friends on other phones fight the same giant: one phone keeps him, and says
// what he does (pack); the others have theirs do the same (ouve).
import * as T from 'three'
import {corpo,pecas,PISO,AGUA} from './corpo.js'
import {efeitos} from './efeitos.js'
import {sounds} from '../brawl/sounds.js'
import {fala} from '../ui/fala.js'
import {feitas,anota,marcada} from '../missao/index.js'
import {premiar} from '../roupas.js'
import {tela as janela} from '../../tela.js'
import './maremoto.css'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),suave=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},liso=x=>1-(1-clamp(x,0,1))**3
// Where he stands, in the river off the houses by the bend; which way he
// looks; how far behind him the door is; and the roof the heroes start from.
const PE=V(-905,PISO,1668),FRENTE=V(-.6,0,-.8),LADO=V(-.8,0,.6),RUMO=Math.atan2(-.6,-.8),LONGE=300,TELHADO=[-1021,1591.5],FAROL=[-1012,1672]
const CRISTAIS=['joelho','mao','peito','testa'],VIDA=[62,56,88,104],NOMES={joelho:'do joelho',mao:'da mão',peito:'do peito',testa:'da testa'}
const DICA={joelho:'Quebre o cristal do JOELHO!',mao:'Agora o cristal da MÃO! Espere ele bater',peito:'Agora o cristal do PEITO!',testa:'Falta um! O cristal da TESTA!'}
const CICLO=[['laser','onda','tapa'],['tapa','laser','tapa','onda'],['laser','tapa','laser','onda'],['laser','sopro','laser']]
const MODOS=['sirene','abre','anda','urra','livre','mira','laser','ergue','tapa','preso','recua','empurra','sacode','dor','puxa','sopro','cai','beira','tomba','fecha','festa','arrasa']
const r1=x=>Math.round(x*10)/10

export function maremoto({ctx,game}){
  const motor=game.motor,fight=game.fight,suit=game.suit,sky=game.sky,low=ctx.low
  const play=(n,...a)=>ctx.brawlSound?.(sounds[n](...a)),tell=(s,t)=>fight.tell(s,t)
  const herois=()=>fight.ganchos.heroes(),daqui=()=>[fight.self,...fight.guests.map(g=>g.self)]
  let C=null,E=null,on=false,preparando=false,modo='',age=0,t=0,fase=0,vez=0,vida=[...VIDA],golpe='',dono=null,mudo=false,abalo=0,giro=0,sacudiu=false,avisos=new Set(),auto=0,longeT=0,festejou=false
  const a=V(),b=V(),c=V(),d=V(),mira={de:V(),ate:V(),meio:V(),tem:false,agora:V(),hit:V(),corte:null,saida:null,sai:V(),fim:V(),P:null,ultimo:null,k:0,vitima:null},alvo=V(),onda={on:false,s:0,alto:17,pegou:new Set()},porta={k:0,quer:0,p:V()}
  const pes=[{s:0,de:0,ate:0},{s:0,de:0,ate:0}],passeio={on:false,de:V(),para:V(),n:0,T:1,t:0,j:-1}
  const base=V().copy(PE)
  porta.p.copy(PE).addScaledVector(FRENTE,-LONGE).setY(AGUA+58)

  // --- What he brings down --------------------------------------------------------------
  // The towers by the water that stand on ground of their own, the nearest
  // first. They come back by themselves (quebra/index.js).
  let vitimas=[],esmaga=null,esmagaY=0
  const topo=P=>P.alto-19.2,dePe=()=>vitimas.filter(v=>!v.P.queda)
  function procura(){
    const Q=ctx.quebra,g=motor.geo,vistos=new Set();vitimas=[];if(!Q)return
    for(const o of g.query(PE.x-250,PE.z-250,PE.x+250,PE.z+250,[],-10,90)){
      if(!o.lote||o.tag!=='building'||o.dynamic||vistos.has(o.lote))continue
      vistos.add(o.lote)
      const P=Q.predio(o,g),x=P.x-PE.x,z=P.z-PE.z,l=Math.hypot(x,z)
      if(!P.corte||P.alto<26||P.alto>130||Math.max(P.w,P.d)>66||l>235||(x*FRENTE.x+z*FRENTE.z)/l<.3||Q.guardado(P.x,P.z))continue
      const R=Math.hypot(P.w,P.d)/2;let so=true
      for(const s of g.query(P.x-R,P.z-R,P.x+R,P.z+R,[],-12,90))if(s.lote&&s.lote!==o.lote&&Q.noPredio(P,s.x,s.z,-.5)){so=false;break}
      if(so){P.firme=false;vitimas.push({P,l})}
    }
    vitimas.sort((x,y)=>x.l-y.l)
  }
  // The beam goes over one from side to side, falling as it goes: `de` is
  // where it is lit, `meio` this side of the tower, `ate` the other.
  function risca(P,s,de=null){
    a.set(P.x-PE.x,0,P.z-PE.z).normalize();b.set(a.z,0,-a.x)
    const co=Math.abs(Math.cos(P.yaw)*b.x-Math.sin(P.yaw)*b.z),si=Math.abs(Math.sin(P.yaw)*b.x+Math.cos(P.yaw)*b.z),meia=(co*P.w+si*P.d)/2+3,y=topo(P)
    mira.meio.set(P.x,y-Math.min(10,P.alto*.16),P.z).addScaledVector(b,-s*meia);mira.ate.set(P.x,y-Math.min(40,P.alto*.52),P.z).addScaledVector(b,s*meia);mira.de.copy(de??mira.meio);mira.tem=true
    mira.vitima=P;mira.P=null;mira.corte=null;mira.ultimo=null
  }
  const mirando=(u,out)=>!mira.tem?out.lerpVectors(mira.de,mira.ate,u):u<.27?out.lerpVectors(mira.de,mira.meio,suave(u/.27)):out.lerpVectors(mira.meio,mira.ate,(u-.27)/.73)
  // On another's phone: the one that the beam is meant for.
  function achaVitima(){const Q=ctx.quebra;if(!mira.tem||!Q)return mira.vitima=null;if(!vitimas.length)procura();a.lerpVectors(mira.meio,mira.ate,.5);mira.vitima=dePe().find(v=>Q.noPredio(v.P,a.x,a.z,4))?.P??null}
  // From where to see one fall with him behind it: over the roofs beyond.
  const palco={P:null,de:V(),para:V()}
  function armaPalco(so=null){
    const Q=ctx.quebra;palco.P=null;if(!Q)return
    if(!vitimas.length)procura()
    let best=-1e9;const em=janela.w<janela.h,cara=V().copy(PE).setY(AGUA+112),de=V(),meio=V()
    for(const v of dePe()){
      const P=v.P;if(so?P!==so:P.alto<44||Q.noPredio(P,TELHADO[0],TELHADO[1],8))continue
      a.set(P.x-PE.x,0,P.z-PE.z).normalize();b.set(a.z,0,-a.x)
      for(const s of [1,-1])for(const L of em?[118,142,98]:[92,116,76])for(const k of [.42,.26,.6])for(const h of [20,38]){
        de.set(P.x,topo(P)+h,P.z).addScaledVector(a,L).addScaledVector(b,s*L*k)
        meio.set(P.x,topo(P)-4,P.z).addScaledVector(a,Math.min(P.w,P.d)/2+3)
        const livre=(q,folga)=>{const l=de.distanceTo(q);return motor.geo.cast(de,q,1.2,false)>l-folga}
        if(motor.below(de.x,de.y+1,de.z,14)||!livre(meio,3))continue
        const nota=(livre(cara,75)?40:0)+(livre(meio.setY(topo(P)-34),4)?26:0)+(livre(meio.setY(topo(P)-60),4)?14:0)-v.l*.10-Math.abs(L-118)*.05-Math.abs(k-.42)*14
        if(nota>best){best=nota;palco.P=P;palco.s=s;palco.de.copy(de);c.set(P.x,topo(P)-22,P.z);d.subVectors(c,de).normalize();b.subVectors(cara,de).normalize();palco.para.copy(de).addScaledVector(d.multiplyScalar(.62).addScaledVector(b,.38).normalize(),100);b.set(a.z,0,-a.x)}
      }
    }
  }

  // --- The place where he is asked for ------------------------------------------------
  // A lamp on the promenade, and the star on the compass over it.
  const posto=(()=>{const m=new T.ShaderMaterial({name:'Farol do Maremoto',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying vec2 q;void main(){float a=(1.-q.y)*(1.-q.y);a*=.6+.3*sin(q.y*18.-t*5.);a+=smoothstep(.92,1.,1.-q.y);gl_FragColor=vec4(vec3(.15,1.3,1.5)*a*.8,1.);}'})
    const g=new T.Group();for(const [r0,r1_,h] of [[2.4,2.4,1.8],[.8,1.3,90]]){const k=new T.Mesh(new T.CylinderGeometry(r0,r1_,h,36,1,true).translate(0,h/2,0),m);k.frustumCulled=false;k.renderOrder=4;g.add(k)}g.position.set(FAROL[0],-19.1,FAROL[1]);g.visible=false;g.name='Farol do Maremoto';ctx.scene.add(g);return {g,m,y:null,disse:false}})()

  // --- What the heroes can strike --------------------------------------------------------
  const parte=(nome,folga)=>({giant:nome,boss:true,kind:'maremoto',p:V(0,-900,0),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size:1.5,big:true,mode:'gone',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,hits:0,pose:null,folga,alcance:128,chefe:null,fora:V(0,0,1),de:V()})
  const partes={joelho:parte('joelho',3.1),mao:parte('mao',4.6),peito:parte('peito',4.4),testa:parte('testa',3),final:parte('final',11)}
  partes.final.alcance=460
  const ativo=()=>fase<4&&!['sirene','abre','anda'].includes(modo)?partes[CRISTAIS[fase]]:modo==='beira'?partes.final:null
  function marcaPartes(){
    const q=ativo();for(const [n,f] of Object.entries(partes)){
      const k=f===q&&!(modo==='dor'&&age<1.6);f.mode=k?'stand':'gone'
      if(n==='final'){C.tronco.localToWorld(f.p.set(0,34,24));f.p.y-=1.4}else{
        // Which way it points: they come at it from there.
        if(n==='mao')f.fora.copy(FRENTE).addScaledVector(LADO,-.9).normalize();else f.fora.set(0,0,1).transformDirection(C.cristais[n].m.matrixWorld).setY(0).normalize()
        f.de.copy(f.p);f.p.copy(C.cristais[n].ponta);f.p.y-=1.4
        // Whoever is at it goes where it goes, unless it is torn away.
        if(k){d.subVectors(f.p,f.de);const v=d.length();if(v>1e-4&&v<.9)for(const s of daqui()){const m=s.motor;if((m.action?.mode==='air')&&m.position.distanceTo(f.de)<11)m.position.add(d)}}
      }
      if(k&&!fight.foes.includes(f))fight.foes.push(f)
      if(n!=='final'){const u=C.cristais[n].m.material.uniforms,i=CRISTAIS.indexOf(n);u.ativo.value+=((k?1:.12)-u.ativo.value)*.12;u.dor.value*=.86;u.vida.value=Math.max(.02,vida[i]/VIDA[i]);C.cristais[n].m.visible=vida[i]>0}
    }
    if(!['mira','laser','arrasa'].includes(modo))for(const o of C.olhos)o.visible=false
    C.brilho.visible=!!q&&modo!=='beira';if(C.brilho.visible){C.brilho.position.copy(C.dentro(C.cristais[CRISTAIS[fase]].ponta,a));const l=q.p.distanceTo(ctx.camera.position);C.brilho.scale.setScalar(24);C.brilho.material.uniforms.k.value=(.40+.16*Math.sin(t*5))*suave((l-22)/70)}
  }
  const VOZES=['POW!','TUM!','CRÁC!','BLAM!','PÁ!'];let nota=0
  const api={struck(f,hurt,heavy){
    if(!on||f.mode==='gone')return
    a.copy(f.p).y+=1.4;{const q=motor.position;b.copy(q).y+=1.15;if(b.distanceTo(a)<15){d.subVectors(a,b);const l=d.length();a.copy(b).addScaledVector(d,Math.min(1,1.25/(l||1)))}}if(nota<=0||heavy){nota=.12;fight.ganchos.flash(a,heavy?1.1:.7);fight.ganchos.pop(a,VOZES[Math.floor(Math.random()*5)]);play('cristal',heavy?1.2:.8);play(heavy?'heavy':'hit',1);ctx.brawlFeel?.(heavy)}
    if(dono){fight.rede.maremoto?.(f.giant,hurt,heavy);if(f.giant!=='final')C.cristais[f.giant].m.material.uniforms.dor.value=.8;return}
    apanha(f.giant,hurt)
  }}
  for(const f of Object.values(partes))f.chefe=api
  function apanha(nome,hurt){
    if(!on||dono)return
    if(nome==='final'){if(modo==='beira')poe('tomba');return}
    const i=CRISTAIS.indexOf(nome);if(i!==fase||vida[i]<=0)return
    const muitos=Math.max(1,herois().length);vida[i]=Math.max(0,vida[i]-hurt/(1+.55*(muitos-1)));C.cristais[nome].m.material.uniforms.dor.value=1
    if(vida[i]<=0)return quebrou(i)
    if(!sacudiu&&vida[i]<VIDA[i]*.5&&['livre','preso','mira','recua'].includes(modo)){sacudiu=true;poe('sacode')}
  }
  function quebrou(i){
    vida[i]=0;sacudiu=false;const nome=CRISTAIS[i];estilhaca(nome);fase=i+1;poe(fase<4?'dor':'puxa')
  }
  function estilhaca(nome){
    const p=C.cristais[nome].ponta.clone();fight.devagar(1.15);play('quebracristal');play('boom',1.1);fight.ganchos.flash(p,2.4);fight.ganchos.pop(p,'QUEBROU!');ctx.flourish?.('impact',p,1.4);ctx.brawlFeel?.(true);treme(1.5)
    for(let k=0;k<4;k++)suit.ring(p.clone(),7+6*k,.55+.13*k,[2.2,.5,1.5],k>1,k%2?FRENTE.clone():undefined);suit.shatter(p.clone(),low?26:44,17,-1e3)
    for(let k=0;k<9;k++)E.gota(a.copy(p).add(b.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9)),5+4*Math.random(),1.3+.8*Math.random(),b.multiplyScalar(2.6).clone(),{forte:.7,fundo:.1})
    C.cristais[nome].m.visible=false
  }
  const treme=k=>{abalo=Math.max(abalo,k)}

  // --- The screen -------------------------------------------------------------------------
  const hud=document.createElement('div');hud.className='maremoto';hud.hidden=true;hud.innerHTML='<div class="nome"><b>MAREMOTO</b><span class="joias">'+CRISTAIS.map(()=>'<i><s></s></i>').join('')+'</span></div><div class="mira" hidden><i></i><b></b></div><div class="cartaz" hidden><b>MAREMOTO</b><span>o gigante do mar</span></div><button type="button" class="pula" hidden>Pular</button>';document.body.append(hud)
  const joias=[...hud.querySelectorAll('.joias i')],miraEl=hud.querySelector('.mira'),cartaz=hud.querySelector('.cartaz')
  let visto='',filmando=false
  const pula=hud.querySelector('.pula');pula.addEventListener('click',e=>{e.preventDefault();if(cena&&cena.nome!=='queda'&&(jaViu||dono)){pulou();cena=null}})
  // While it is a film there is nothing to press.
  function cinema(k){if(k===filmando)return;filmando=k;document.body.classList.toggle('cinema',k);hud.classList.toggle('filme',k);pula.hidden=!k||!jaViu&&!dono||cena?.nome==='queda'}
  function mostra(){
    cinema(!!cena&&cena.nome!=='teste')
    const s=vida.map((v,i)=>Math.round(100*v/VIDA[i])).join()+fase+modo;if(s===visto)return;visto=s
    joias.forEach((e,i)=>{e.classList.toggle('agora',i===fase&&!['sirene','abre','anda'].includes(modo));e.classList.toggle('foi',vida[i]<=0);e.firstChild.style.height=(100*vida[i]/VIDA[i]).toFixed(0)+'%'})
    hud.querySelector('.nome').hidden=['sirene','abre','anda','urra','arrasa','fecha','festa'].includes(modo);cartaz.hidden=modo!=='urra'
  }
  const tela=V()
  function aponta(camera){
    const f=ativo(),q=motor.position;if(!f||cena||mudo||f.mode==='gone'){miraEl.hidden=true;return}
    tela.copy(f.p).setY(f.p.y+1.4);const longe=tela.distanceTo(q);if(longe<11&&f.giant!=='final'){miraEl.hidden=true;return}tela.project(camera);const w=janela.w,h=janela.h,tras=tela.z>1;let x=tela.x*(tras?-1:1),y=tela.y*(tras?-1:1);const fora=tras||Math.max(Math.abs(x)/.86,Math.abs(y)/.74)>1;if(fora){const m=Math.max(Math.abs(x)/.86,y>0?y/.74:-y/(h>w?.32:.5))||1;x/=m;y/=m}
    miraEl.hidden=false;miraEl.classList.toggle('fora',fora);miraEl.classList.toggle('perto',!fora&&longe<f.alcance+20);miraEl.style.transform=`translate(${((x*.5+.5)*w).toFixed(1)}px,${((.5-y*.5)*h).toFixed(1)}px)`;miraEl.firstChild.style.transform=fora?`rotate(${Math.atan2(x*w,y*h).toFixed(2)}rad)`:'';miraEl.lastChild.textContent=fora?'':longe<f.alcance+20?'BATE!':Math.round(longe)+' m'
  }

  // --- Coming and going -------------------------------------------------------------------
  const alto=(x,z,de=140)=>motor.below(x,de,z,220)?.y??-19.2
  function poeNoTelhado(){
    const [x,z]=TELHADO,y=alto(x,z),h=Math.atan2(PE.x-x,PE.z-z);let i=0
    for(const s of daqui()){const m=s.motor,ox=(i%2?1:-1)*1.4*Math.ceil(i/2);const p=[x+LADO.x*ox,y+.05,z+LADO.z*ox],view={yaw:h+Math.PI,pitch:.04,zoom:6.2};if(i&&game.second)game.second.place(p,h,[view.yaw,view.pitch],game.t);else game.leva({position:p,heading:h,view});i++}
  }
  const espera=(quando,ms=15000)=>new Promise(ok=>{const t0=performance.now();const v=()=>{if(quando())return ok(true);if(performance.now()-t0>ms)return ok(false);setTimeout(v,120)};v()})
  async function prepara(){if(C)return;const G=await pecas(low);C??=corpo(ctx,G);E??=efeitos(ctx)}
  async function begin(ir=true){
    if(on||preparando)return;preparando=true
    try{
      const longe=()=>Math.hypot(motor.position.x-TELHADO[0],motor.position.z-TELHADO[1])
      const viagem=ir&&longe()>240;if(viagem){ctx.viaja?.(TELHADO[0],TELHADO[1],RUMO+Math.PI*2);tell('Alerta no rio! Corre pra lá!',2.6)}else tell('Alerta no rio!',2)
      await prepara();if(viagem)await espera(()=>longe()<90)
      if(on)return
      if(ir)poeNoTelhado();comeca()
    }catch(e){console.warn('Maremoto',e);tell('Não deu pra começar agora. Tenta de novo!',2.6)}finally{preparando=false}
  }
  function comeca(){
    on=true;dono=null;t=0;fase=0;vez=0;vida=[...VIDA];festejou=false;sacudiu=false;giro=0;longeT=0;avisos.clear();ligado();poe('sirene')
  }
  function ligado(){
    ctx.evento=eu;ctx.chefaoLigado=fight.state.chefao=true;document.body.classList.add('com-gigante');posto.g.visible=false;hud.hidden=false;fight.inva?.reset?.();for(const f of fight.foes)if(!f.giant&&fight.alive(f)){f.mode='gone';f.age=1}
    C.root.position.copy(porta.p).setY(PISO);C.root.rotation.set(0,RUMO,0,'YXZ');C.root.visible=false;C.root.scale.setScalar(1);base.copy(PE)
    E.porta.position.copy(porta.p);E.porta.rotation.y=RUMO;E.nuvens.position.set(porta.p.x,620,porta.p.z);E.nuvens.scale.setScalar(1500);porta.k=porta.quer=0
    if(!ctx.movers?.maremoto){const antes=ctx.movers,m=(q,p)=>{const l=antes?antes(q,p):[];return on&&solido.length?l.concat(solido):l};m.maremoto=true;ctx.movers=m}
    if(sky)sky.forca={night:.50,day:.06,rain:.5}
  }
  let solido=[]
  function acaba(){
    on=false;modo='';mudo=false;cena=null;cinema(false);document.body.classList.remove('com-gigante');solido=[];C.some();E.limpa();hud.hidden=true;miraEl.hidden=true;if(sky)sky.forca=null;ctx.evento=null;ctx.chefaoLigado=fight.state.chefao=false
    for(const f of Object.values(partes)){f.mode='gone';const i=fight.foes.indexOf(f);if(i>=0)fight.foes.splice(i,1)}auto=0;dono=null
  }
  // On to the next thing he does.
  function poe(m){
    modo=m;age=0;feito.clear();const q=C.quer
    if(m==='abre'){porta.quer=1;cena=filme('porta',5.2)}
    if(m==='anda'){C.root.visible=true;caminha(V().copy(porta.p).setY(PISO).addScaledVector(FRENTE,-34),PE,6,1.55);cena=filme('chegada',9.3);procura()}
    if(m==='urra'){porta.quer=0;cena=filme('cara',3.4)}
    if(m==='arrasa'&&palco.P&&!dono)cena=filme('arrasa',ARRASA)
    if(m==='livre'){mudo=false;if(!jaViu&&!dono){jaViu=true;try{localStorage.setItem('familia-maremoto-visto','1')}catch{/* Again next time. */}}if(fase<4&&!avisos.has(fase)){avisos.add(fase);tell(DICA[CRISTAIS[fase]],3.4)}}
    if(m==='puxa'){porta.quer=1;play('portalzao');tell('ELE ESTÁ FRACO! O portal abriu!',3)}
    if(m==='cai'){caminha(C.root.position.clone(),V().copy(porta.p).setY(PISO).addScaledVector(FRENTE,30),5,1.25)}
    if(m==='beira'){tell('TODOS JUNTOS! APERTA BATER!',6);play('alert')}
    if(m==='tomba'){fight.devagar(1.7);C.tronco.localToWorld(a.set(0,38,20));fight.ganchos.flash(a.clone(),4);ctx.flourish?.('impact',a.clone(),1.9);play('boom',1.4);play('quebracristal');play('rugidao',.8);treme(2.4);for(let i=0;i<5;i++)suit.ring(a.clone(),12+12*i,.6+.14*i,[2.4,1.8,.6],i>1,FRENTE.clone());cena=filme('queda',4.6)
      for(const s of daqui()){const m=s.motor;if(m.position.distanceTo(a)<60)m.fling(FRENTE.x*30,22,FRENTE.z*30)}}
    if(m==='fecha'){C.root.visible=false;solido=[];porta.quer=0;play('fechaportal');treme(1.2);if(sky)sky.forca={night:0,day:1,rain:0}}
    if(m==='festa')festa()
    void q
  }
  const ARRASA=7.3
  const feito=new Set(),uma=(k,quando=0)=>age>=quando&&!feito.has(k)&&!!feito.add(k)

  // --- Walking ------------------------------------------------------------------------------
  function caminha(de,para,n,T_){Object.assign(passeio,{on:true,n,T:T_,t:0,j:-1});passeio.de.copy(de);passeio.para.copy(para);for(const p of pes)p.s=p.de=p.ate=0}
  function anda(dt){
    const w=passeio;w.t+=dt;const k=clamp(w.t/(w.n*w.T),0,1),j=Math.min(w.n-1,Math.floor(w.t/w.T)),u=clamp(w.t/w.T-j,0,1),tras=w.para.clone().sub(w.de).dot(FRENTE)<0
    C.root.position.lerpVectors(w.de,w.para,k)
    if(j!==w.j){if(w.j>=0)pisa(w.j%2);w.j=j;const p=pes[j%2];p.de=p.s;p.ate=j===w.n-1?1:Math.min(1,(j+1.5)/w.n)}
    const p=pes[j%2];p.s=p.de+(p.ate-p.de)*suave(u*1.12)
    C.pernas.forEach((l,i)=>{a.lerpVectors(w.de,w.para,pes[i].s).addScaledVector(LADO,l.s*21);C.dentro(a,l.to);l.to.y=i===j%2?Math.sin(Math.PI*Math.min(1,u*1.12))*(tras?20:33):0;l.at.copy(l.to)})
    const m=C.quer,s=j%2?1:-1;m.qy=-9-6*Math.cos(u*6.283);m.qx=s*5;m.qr=s*.045;m.tr=-s*.07;m.ty=s*.13*Math.sin(u*3.14);m.tp=tras?-.12:.20;m.rate=5
    if(k>=1){pisa(j%2);w.on=false;C.pernas.forEach(l=>l.to.set(l.s*21,0,0));Object.assign(m,{qx:0,qr:0,tr:0,ty:0})}
    return !w.on
  }
  function pisa(i){
    const l=C.pernas[i];C.mundo(l.at,b);E.coluna(b,1.55);play('passada');const q=motor.position.distanceTo(b);treme(clamp(1.5-q/420,.25,1.5));ctx.brawlFeel?.(true)
    for(const s of daqui()){const m=s.motor;if(m.action?.mode==='ground'&&m.position.distanceTo(b)<190)m.fling?.(0,3.2,0)}
  }

  // --- How he holds himself --------------------------------------------------------------------
  const braco=(i,x,y,z,F,D,rate=4)=>{const m=C.bracos[i];m.to.set(x,y,z);m.Fto.set(...F).normalize();m.Dto.set(...D).normalize();m.rate=rate}
  const solto=(i,rate=3)=>{const s=C.bracos[i].s;braco(i,s*(58+2*Math.sin(t*.9)),76+3*Math.sin(t*1.1+s),40,[-s*.18,-.80,.55],[s*.85,.12,.45],rate)}
  function pose(o){Object.assign(C.quer,{qx:0,qy:-10+1.3*Math.sin(t*1.1),qz:0,qp:.03,qr:0,tp:.17+.022*Math.sin(t*1.1),ty:0,tr:.02*Math.sin(t*.7),hy:0,hp:0,hr:0,boca:.05+.03*Math.sin(t*1.3),rate:3},o)}
  // The head comes round to a point in the world.
  function encara(p,max=1.0){
    C.pesco.getWorldPosition(c);d.subVectors(p,c);const g=Math.atan2(d.x,d.z)-C.root.rotation.y-C.tem.ty,e=Math.atan2(Math.sin(g),Math.cos(g));C.quer.hy=clamp(e,-max,max);C.quer.hp=clamp(Math.atan2(-d.y-14,Math.hypot(d.x,d.z))-C.tem.tp-C.tem.qp,-1.15,.75)
  }
  const perto=()=>herois().reduce((m,h)=>{const q=h.motor.position.distanceTo(PE);return !m||q<m.q?{h,q}:m},null)?.h
  const presa=V()   // whom he is after, a moment behind

  // --- The beams ---------------------------------------------------------------------------------
  const olho0=V(),olho1=V(),near=[]
  function parede(p,dir){
    c.copy(p).addScaledVector(dir,.7);for(const o of motor.geo.query(c.x-.3,c.z-.3,c.x+.3,c.z+.3,near,c.y-.5,c.y+.5))if(o.player&&!o.dynamic&&['building','casa','parapet','trim','platform'].includes(o.tag)&&motor.geo.overlap(o,c.x,c.z,.35))return o
    return null
  }
  let brasa=0,quebraT=0
  function dispara(dt,u){
    // A line drawn past the heroes, falling as it goes.
    const lado=vez%2?1:-1;mirando(u,mira.agora);C.olho(0,olho0);C.olho(1,olho1);a.copy(olho0).add(olho1).multiplyScalar(.5)
    d.subVectors(mira.agora,a).normalize();b.copy(a).addScaledVector(d,460);motor.geo.semVivos=true;const len=motor.geo.cast(a,b,.25,false);motor.geo.semVivos=false
    mira.hit.copy(a).addScaledVector(d,Math.min(460,len));if(mira.hit.y<AGUA){const k=(a.y-AGUA)/(a.y-mira.hit.y);mira.hit.lerpVectors(a,mira.hit,k)}
    // The one it is meant for it goes right through, and on to the street.
    const s=len<459?parede(mira.hit,d):null,Q=ctx.quebra,V_=mira.vitima;mira.fim.copy(mira.hit);let passou=false
    if(s&&V_&&Q&&!V_.queda&&Q.predio(s,motor.geo)===V_){
      const co=Math.cos(V_.yaw),si=Math.sin(V_.yaw),X=mira.hit.x-V_.x,Z=mira.hit.z-V_.z,px=X*co-Z*si,pz=X*si+Z*co,dx=d.x*co-d.z*si,dz=d.x*si+d.z*co,L=Math.min(Math.abs(dx)>1e-3?((dx>0?1:-1)*(V_.w/2+1.5)-px)/dx:1e3,Math.abs(dz)>1e-3?((dz>0?1:-1)*(V_.d/2+1.5)-pz)/dz:1e3)
      if(L>1&&L<90){
        motor.geo.semVivos=true;b.copy(mira.hit).addScaledVector(d,L);c.copy(mira.hit).addScaledVector(d,.5);const volta=motor.geo.cast(b,c,.12,false);mira.sai.copy(b).addScaledVector(d,-volta);c.copy(b).addScaledVector(d,300);mira.fim.copy(b).addScaledVector(d,Math.min(300,motor.geo.cast(b,c,.2,false)));motor.geo.semVivos=false
        if(mira.sai.y>-16){passou=true;c.copy(d).negate();const s2=parede(mira.sai,c);mira.saida=Q.corta(mira.sai,1.6,s2,V_,mira.saida);if(Math.random()<dt*22){Q.estoura(mira.sai.clone(),d.clone(),low?3:6,14);E.gota(mira.sai,3+2*Math.random(),.6,b.copy(d).multiplyScalar(9).clone(),{forte:.7,fundo:.8})}}
        else mira.fim.copy(mira.hit)
      }
    }
    if(!passou)mira.saida=null
    E.laser(true,olho0,olho1,mira.fim,1,1.35);mira.k=1
    if((brasa-=dt)<=0){brasa=.085;E.gota(mira.hit,3+2*Math.random(),.7,b.set((Math.random()-.5)*7,5+5*Math.random(),(Math.random()-.5)*7),{forte:.6,fundo:.85});play('laserzao')}
    if(passou&&Math.random()<dt*14)E.gota(mira.fim,4+2*Math.random(),.8,b.set((Math.random()-.5)*7,6+5*Math.random(),(Math.random()-.5)*7),{forte:.6,fundo:.85})
    if(s&&Q&&!Q.guardado(mira.hit.x,mira.hit.z)){
      const P=Q.predio(s,motor.geo),novo=P!==mira.P||!mira.ultimo||mira.ultimo.distanceTo(mira.hit)>16
      if(novo){mira.corte=null;mira.P=P}
      if(!P.queda)mira.corte=Q.corta(mira.hit,1.5,s,P,mira.corte);(mira.ultimo??=V()).copy(mira.hit)
      if((quebraT-=dt)<=0){quebraT=.16;Q.estoura(mira.hit.clone(),d.clone().negate(),low?3:6,9);if(!P.queda&&P!==mira.vitima)Q.fere(P,.85,d);if(Math.random()<.45&&!P.queda)Q.golpe(mira.hit.clone(),d.clone(),s,{r:1.6+1.5*Math.random(),n:.1,cacos:7,som:.4})}
    }else{mira.corte=null;mira.ultimo=null;if(mira.hit.y<AGUA+.5&&Math.random()<.35)E.coluna(mira.hit,.38)}
    if(u>.86&&mira.vitima)desaba()
    // Whoever stands in it is thrown aside.
    for(const h of herois()){const p=h.motor.position;c.copy(p).y+=1;b.subVectors(c,a);const k=clamp(b.dot(d),0,Math.min(460,len));b.copy(a).addScaledVector(d,k);if(b.distanceTo(c)<2.6||c.distanceTo(mira.hit)<4)h.harm(9,b.subVectors(c,mira.hit).setY(0).normalize().lengthSq()?b.clone():LADO.clone().multiplyScalar(lado))}
  }

  // Cut through, it goes.
  function desaba(){const P=mira.vitima;mira.vitima=null;if(!P||P.queda)return;d.set(P.x-PE.x,0,P.z-PE.z).normalize();if(ctx.quebra.derruba(P,d.clone())){P.queda.age=.35;P.queda.v=7;if(motor.position.distanceTo(PE)<520)treme(.9)}}
  function apaga(){E.laser(false);for(const o of C.olhos)o.visible=false;mira.corte=null;mira.ultimo=null}

  // --- The hand, and the wave --------------------------------------------------------------------
  let qualMao=1
  function onde(){
    // Within his reach, as near to them as that allows; on a roof, on the roof.
    if(esmaga){alvo.copy(esmaga.at);return}
    C.dentro(presa,a);const l=Math.hypot(a.x,a.z)||1,w=clamp(Math.atan2(a.x,a.z),-.72,.72),R=clamp(l,66,106);a.set(Math.sin(w)*R,0,Math.cos(w)*R);C.mundo(a,alvo);const y=motor.below(alvo.x,62,alvo.z,110)?.y??AGUA;alvo.y=Math.max(AGUA+.2,Math.min(y,58))
  }
  function bate(){
    treme(2);play('quake',1.5);play('boom',1.2);play('passada');ctx.brawlFeel?.(true);suit.ring(alvo.clone().setY(alvo.y+.3),26,.7,[2.4,1.2,.4]);suit.ring(alvo.clone().setY(alvo.y+.5),15,.5,[2.4,2,1]);ctx.flourish?.('impact',alvo.clone(),1.4)
    const Q=ctx.quebra;if(alvo.y<AGUA+1)E.coluna(alvo,1.4)
    else if(Q){
      for(let i=0;i<(low?6:12);i++){const w=Math.random()*6.28;Q.nuvem(a.set(alvo.x+Math.sin(w)*9,alvo.y+1,alvo.z+Math.cos(w)*9).clone(),3.5+3*Math.random(),1.8+Math.random(),b.set(Math.sin(w)*12,2.5+3*Math.random(),Math.cos(w)*12),.85)}
      suit.racha?.(alvo.clone(),6.5,up,14);suit.shatter(alvo.clone(),low?18:32,13,alvo.y)
      for(const o of motor.geo.query(alvo.x-7,alvo.z-7,alvo.x+7,alvo.z+7,[],alvo.y-8,alvo.y+3))if(o.tag==='building'&&!o.dynamic&&o.maxY>-8){const P=Q.predio(o,motor.geo);d.subVectors(alvo,PE).setY(0).normalize();if(P.firme)Q.golpe(alvo.clone(),d.clone(),o,{r:5,n:1,cacos:16});else if(!P.queda&&Q.derruba(P,d.clone())){P.queda.age=.78;P.queda.v=9;esmaga={P,at:alvo.clone()}}break}
    }
    for(const h of herois()){const p=h.motor.position;b.subVectors(p,alvo);const l=Math.hypot(b.x,b.z);if(l<15&&Math.abs(b.y)<9)h.harm(13,b.setY(0).normalize().clone())}
  }
  const dirOnda=V()
  function soltaOnda(){onda.on=true;onda.s=0;onda.pegou.clear();dirOnda.copy(FRENTE).applyAxisAngle(up,giro);play('ondona');C.mundo(a.set(0,0,46),E.onda.position);E.onda.position.y=AGUA-1;E.onda.rotation.y=Math.atan2(dirOnda.x,dirOnda.z);onda.de??=V();onda.de.copy(E.onda.position)}
  function correOnda(dt){
    if(!onda.on)return
    onda.s+=dt;const s=onda.s,k=suave(s/1.1)*(1-suave((s-4.6)/1.6)),h=19*k,dist=s*33;if(s>6.3){onda.on=false;E.onda.visible=false;return}
    E.onda.visible=true;E.onda.position.copy(onda.de).addScaledVector(dirOnda,dist);E.onda.scale.set(118+dist*.25,Math.max(.1,h),15+h*.5);E.onda.material.uniforms.k.value=Math.min(1,k*1.4)
    a.copy(E.onda.position).setY(0);b.set(dirOnda.z,0,-dirOnda.x)
    if(Math.random()<(low?.5:.9)){const x=(Math.random()-.5)*2*(100+dist*.2);c.copy(E.onda.position).addScaledVector(b,x).addScaledVector(dirOnda,6);c.y=AGUA+h*.95;E.gota(c,4+5*Math.random(),1.1+.7*Math.random(),d.copy(dirOnda).multiplyScalar(24+12*Math.random()).setY(6+7*Math.random()),{peso:14,fundo:.1})}
    for(const q of herois()){const p=q.motor.position;c.subVectors(p,E.onda.position);const f=c.dot(dirOnda),l=Math.abs(c.dot(b));if(l<118&&f<13&&f>-14&&p.y<AGUA+h+1&&!onda.pegou.has(q)){onda.pegou.add(q);q.harm(8,dirOnda.clone());q.motor.fling?.(dirOnda.x*26,13,dirOnda.z*26);E.coluna(p,.4);tell('SPLASH!',1);play('ondona',.5)}}
  }

  // --- Every tick -------------------------------------------------------------------------------------
  function passo(dt,input){
    if(!on)return
    t+=dt;age+=dt;nota-=dt;abalo*=Math.exp(-2.6*dt)
    if(cena){cena.t+=dt;if(cena.t>=cena.T||cena.t>.8&&jaViu&&(input?.hit||input?.jump)&&!['queda'].includes(cena.nome)&&(pulou(),true))cena=null}
    mudo=!!cena&&modo!=='tomba'
    const h=perto(),hp=h?.motor.position??motor.position;presa.lerp(hp,Math.min(1,2.2*dt))
    if(presa.distanceTo(hp)>200)presa.copy(hp)
    // Everyone gone for good: he goes home.
    longeT=herois().some(q=>q.motor.position.distanceTo(PE)<900)?0:longeT+dt;if(longeT>25&&!dono){acaba();return}
    porta.k+=clamp(porta.quer-porta.k,-dt/1.1,dt/2.4);const pk=porta.quer?liso(porta.k):suave(porta.k);E.porta.visible=porta.k>.002;E.porta.scale.setScalar(Math.max(.01,E.PORTA*pk*(1+.012*Math.sin(t*5))));E.porta.material.uniforms.k.value=pk
    const nk=['fecha','festa'].includes(modo)?0:1,nu=E.nuvens.material.uniforms;nu.k.value+=clamp(nk-nu.k.value,-dt/2.5,dt/3.5);E.nuvens.visible=nu.k.value>.01;nu.clarao.value*=Math.exp(-7*dt);if(E.nuvens.visible&&Math.random()<dt*.32*nk){nu.clarao.value=1.2;if(Math.random()<.6)play('trovao')}
    if(C.root.visible)age_[modo]?.(dt,hp)
    else if(modo==='sirene'){if(uma('s'))play('sirene');if(uma('s2',2.5))play('sirene');if(uma('t',.3))tell('ALERTA! TEM ALGO SAINDO DO RIO!',3.4);if(age>2.6)poe('abre')}
    else if(modo==='abre'){if(uma('p'))play('portalzao');if(uma('q',1.4)){play('quake',1.2);treme(1);E.coluna(a.copy(porta.p),2.4)}if(age>4.0){play('rugidao',.7);poe('anda')}}
    else if(modo==='fecha'){if(uma('b',.95)){a.copy(porta.p).setY(AGUA+40);suit.ring(a.clone(),70,.9,[1,2.2,2.2],false,FRENTE.clone());suit.ring(a.clone(),40,.7,[2,2.4,2.4],false,FRENTE.clone());play('boom',1.3);fight.ganchos.flash(a.clone(),5);E.coluna(porta.p,2.2)}if(age>2.4)poe('festa')}
    else if(modo==='festa'){festejo(dt)}
    if(!on)return
    correOnda(dt)
    if(C.root.visible){
      C.root.rotation.y=RUMO+giro
      const T0=performance.now();C.posa(dt);if(modo!=='tomba'&&motor.position.distanceTo(PE)<520)solido=C.solidos().slice();else solido=[];marcaPartes();cola(dt);void T0
    }
    E.step(dt)
  }
  const quer=()=>C.quer
  function gira(alvoP,dt,max=.45,v=.22){d.subVectors(alvoP,C.root.position);const e=Math.atan2(d.x,d.z)-RUMO,g=clamp(Math.atan2(Math.sin(e),Math.cos(e)),-max,max);giro+=clamp(g-giro,-v*dt,v*dt)}
  const age_={
    sirene(){},abre(){},fecha(){},festa(){},
    anda(dt){
      pose({hp:-.05});const s=passeio.j%2?1:-1,u=(passeio.t/passeio.T)%1;for(const i of [0,1]){const l=C.bracos[i].s,k=l*s*Math.sin(u*3.14);braco(i,l*56,80+6*k,28+30*k,[-l*.15,-.86,.45+.3*k],[l*.9,.1,.35],4)}
      if(anda(dt)){poe('urra')}
    },
    urra(dt,hp){
      const k=suave(age/.7)*(1-suave((age-2.7)/.6));pose({qy:-14+6*k,tp:.10-.20*k,hp:-.22*k,boca:.05+.62*k,rate:4});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*(60+22*k),82+58*k,28+8*k,[s*.45,.3+.4*k,.7],[0,.5,-.6],4)}
      if(uma('r',.35)){play('rugidao');treme(2);for(const h of herois())if(h.motor.position.distanceTo(PE)<300)h.motor.fling?.(FRENTE.x*4,3,FRENTE.z*4);for(let i=0;i<3;i++){C.pesco.getWorldPosition(a);suit.ring(a.clone().addScaledVector(FRENTE,20+22*i),16+16*i,.7+.12*i,[1,1.8,1.9],false,FRENTE.clone())}}
      if(uma('p',1.2)&&!dono)armaPalco()
      if(age>3.4)poe(palco.P||dono?'arrasa':'livre')
    },
    // To show what he can do: a tower of the shore, cut through and gone.
    arrasa(dt){
      const T0=1.0,T1=2.3,P=palco.P
      if(uma('c')){if(!dono&&P)risca(P,palco.s);play('carga');mirando(0,mira.agora)}
      // On a friend's phone: which one it is comes with the news.
      if(dono&&uma('c2',.45)){achaVitima();mirando(0,mira.agora);if(mira.vitima){armaPalco(mira.vitima);if(palco.P){cena=filme('arrasa',ARRASA);if(cena)cena.t=age}}}
      if(age<T0){const u=age/T0;pose({tp:.20,qy:-13});solto(0);solto(1);encara(mira.agora,1.1);C.quer.rate=6;for(const [i,o] of C.olhos.entries()){o.visible=true;o.scale.setScalar(7+11*u+1.4*Math.sin(t*40+i));o.material.uniforms.k.value=.25+.5*u}}
      else if(age<T0+T1){const u=(age-T0)/T1;pose({tp:.22,qy:-13,boca:.24});solto(0);solto(1);dispara(dt,.27+.73*u);encara(mira.agora,1.15);C.quer.rate=9;treme(.32);for(const o of C.olhos){o.visible=true;o.scale.setScalar(17+3*Math.random());o.material.uniforms.k.value=.72}}
      else{if(uma('f')){desaba();apaga()}if(uma('r',T0+T1+.5)){play('rugidao',.9);play('boom',.8);treme(1.5)}const k=suave((age-T0-T1-.3)/.6);pose({qy:-14+6*k,tp:.10-.18*k,hp:-.18*k,boca:.05+.55*k,rate:4});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*(60+20*k),82+50*k,28+8*k,[s*.45,.3+.4*k,.7],[0,.5,-.6],4)}}
      if(age>ARRASA){mira.tem=false;poe('livre')}
    },
    livre(dt,hp){
      pose();solto(0);solto(1);encara(hp);gira(presa,dt)
      if(fase===3){apoia();encara(hp,.8)}
      if(!dono&&age>(vez?1.5:2.2)+.5*Math.sin(vez*2.3)){golpe=CICLO[fase][vez++%CICLO[fase].length];prepara_[golpe]();poe({laser:'mira',onda:'recua',tapa:'ergue',sopro:'sopro'}[golpe])}
    },
    mira(dt){
      if(fase===3)apoia();else{pose({tp:.20,qy:-13});solto(0);solto(1)}
      const u=age/1.5;if(uma('v')&&dono)achaVitima();mirando(0,mira.agora);encara(mira.agora,1.1);C.quer.rate=6;gira(presa,dt,.3)
      if(uma('c')){play('carga');tell(vez<4?'CUIDADO COM O LASER!':'LASER!',1.5)}
      mira.k=u;for(const [i,o] of C.olhos.entries()){o.visible=true;o.scale.setScalar(7+11*u+1.4*Math.sin(t*40+i));o.material.uniforms.k.value=.25+.5*u}
      if(age>1.5)poe('laser')
    },
    laser(dt){
      if(fase===3)apoia();else{pose({tp:.22,qy:-13,boca:.24});solto(0);solto(1)}
      const T1=3.1,u=clamp(age/T1,0,1);dispara(dt,suave(u)*.55+u*.45);encara(mira.agora,1.15);C.quer.rate=9;treme(.32)
      for(const o of C.olhos){o.scale.setScalar(17+3*Math.random());o.material.uniforms.k.value=.72}
      if(age>T1){desaba();apaga();mira.tem=false;poe('livre')}
    },
    ergue(dt){
      const s=C.bracos[qualMao].s;if(age<.95){onde();gira(alvo,dt,.4,.5)}
      const k=suave(age/.8);pose({qy:-6-6*k,tp:.05-.10*k,ty:s*-.22*k,rate:4});encara(alvo);solto(1-qualMao);C.dentro(alvo,a);braco(qualMao,a.x*.35+s*26,222,20,[0,.35,.9],[0,.8,-.5],5)
      E.alvo.visible=true;E.alvo.position.copy(alvo).y+=.35;E.alvo.scale.setScalar(17);E.alvo.material.uniforms.k.value=Math.min(1,age/1.75);if(uma('a',.1)){play('rugidao',.55);tell('SAI DE BAIXO!',1.5)}
      if(age>1.75){play('swish',.35);poe('tapa')}
    },
    tapa(){desce();E.alvo.visible=true;E.alvo.material.uniforms.k.value=1;C.bracos[qualMao].rate=17;C.quer.rate=13;if(uma('b',.24)){E.alvo.visible=false;bate()}if(age>.34)poe('preso')},
    preso(){
      // Stuck there a while: up his arm, or at the crystal on the hand.
      // On a tower that gives way it goes down with it.
      E.alvo.visible=false;if(esmaga?.P.queda){const q=esmaga.P.queda;alvo.y=q.fase==='treme'?esmaga.at.y:Math.max(-16,Math.min(alvo.y,esmaga.at.y-q.drop+1))}desce();C.quer.rate=esmaga?.P.queda&&alvo.y>-15?16:6;if(uma('t',.3)&&fase===1)tell('A MÃO TÁ PRESA! BATE NO CRISTAL!',2.2);if(uma('t2',.3)&&fase>1&&!avisos.has('braco')){avisos.add('braco');tell('Dá pra subir correndo pelo braço!',2.6)}
      if(age>(fase===1?6.2:4.2)){esmaga=null;poe('livre')}
    },
    recua(dt){
      const k=suave(age/1.1);pose({qy:-18*k-6,tp:.12-.22*k,ty:.0,rate:4});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*82,86-20*k,-40*k+16,[s*.3,-.5,-.6],[s*.8,.1,.5],4)}gira(presa,dt)
      if(uma('t',.05))tell('LÁ VEM ONDA! SOBE NO PRÉDIO!',2.2);if(uma('w',.7)){play('ondona',.6);for(const i of [0,1]){C.mundo(b.copy(C.bracos[i].at),b);E.coluna(b,1.1)}}
      if(age>1.35){poe('empurra')}
    },
    empurra(){
      const k=suave(age/.35);pose({qy:-32*k,qz:9*k,tp:.18+.42*k,hp:-.3*k,boca:.35,rate:8});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*30,44,86,[-s*.2,-.1,1],[s*.2,.2,-1],10)}
      if(uma('o',.22)){soltaOnda();treme(1.4);C.mundo(a.set(0,0,70),b);E.coluna(b,1.7)}if(age>2.1)poe('livre')
    },
    sacode(){
      const w=Math.sin(age*26)*Math.exp(-age*1.6);pose({qy:-8,tp:.05+.05*w,ty:.16*w,tr:.10*w,hr:.16*w,boca:.5,rate:14});solto(0,7);solto(1,7);if(uma('s')){play('rugidao',.8);treme(1.6);joga(70,24,15);tell('ELE TÁ BRAVO! SEGURA!',1.6)}if(age>1.5)poe('livre')
    },
    dor(dt){
      // A step back, a hand to where it hurt.
      if(uma('d')){play('rugidao',1);caminha(C.root.position.clone(),C.root.position.clone().addScaledVector(FRENTE,-9),1,1.1);joga(60,20,14)}
      const w=Math.sin(age*21)*Math.exp(-age*1.7),k=suave(age/.35)*(1-suave((age-2.2)/.9));if(passeio.on)anda(dt)
      pose({qy:-16*k-6,tp:-.26*k+.12,tr:.08*w,ty:.2*w,hp:-.35*k,hr:.2*w,boca:.6*k,rate:7});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*(74-26*k),120+34*k+8*w,20+10*k,[-s*.5,.4,.5],[s*.5,.3,-.6],6)}
      if(age>3.1)poe('livre')
    },
    puxa(dt){
      const w=Math.sin(age*19)*.6;pose({qy:-14,tp:-.10+.05*w,tr:.10*w,ty:.18*w,hp:-.4,hr:.18*w,boca:.6,rate:7});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*66,130+14*w*s,16,[s*.4,.6,.4],[0,.3,-.8],6)}
      if(uma('d')){joga(70,24,16);play('rugidao',1.1)}estala(dt,.30);if(age>2.6)poe('cai')
    },
    cai(dt){
      const fim=anda(dt),w=Math.sin(t*9);estala(dt,.22);C.quer.tp=-.14;C.quer.hp=-.25;C.quer.boca=.5;for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*78,118+22*Math.sin(t*5+s),10+12*w*s,[s*.7,.2,.5],[0,.6,-.6],6)}if(fim)poe('beira')
    },
    beira(){
      const w=Math.sin(age*3.1);pose({qy:-12+3*w,qz:-6+5*w,qp:-.05,tp:-.16+.12*w,tr:.09*Math.sin(age*4.3),hp:-.2,hr:.12*w,boca:.4,rate:7});for(const i of [0,1]){const s=C.bracos[i].s,q=age*6.5;braco(i,s*76,120+34*Math.sin(q),14+34*Math.cos(q)*s,[s*.8,.3*Math.cos(q),.4],[0,.8,-.4],9)}
      if(uma('x',6))tell('APERTA BATER PRA EMPURRAR ELE!',5);if(!dono&&age>13)poe('tomba')
    },
    tomba(dt){
      const k=clamp((age-.25)/3.0,0,1),q=k*k;pose({qy:-10,tp:-.2,hp:-.45,boca:.62,rate:5});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*62,176,30,[s*.3,.8,.5],[0,.4,-.8],5)}
      C.root.rotation.x=-1.25*q;C.root.position.copy(porta.p).setY(PISO).addScaledVector(FRENTE,30-150*q);C.root.position.y=PISO-26*q;estala(dt,.16);if(uma('m',2.1)){play('portalzao');E.coluna(porta.p,2.6);treme(1.6)}
      if(age>3.35){C.root.rotation.x=0;poe('fecha')}
    },
    sopro(dt,hp){
      const k=suave(age/1.2),v=age>1.3&&age<3.1;apoia();encara(hp,.8);C.quer.boca=v?.7:.1+.2*k;C.quer.tp-=v?-.05:.10*k;C.quer.rate=7
      if(uma('t',.1))tell('ELE VAI GRITAR! SEGURA!',1.6);if(uma('g',1.3)){play('rugidao',1.2);treme(1.8)}
      if(v&&(quebraT-=dt)<=0){quebraT=.22;C.pesco.getWorldPosition(a);d.subVectors(presa,a).normalize();suit.ring(a.clone().addScaledVector(d,18),12,.5,[1.2,1.9,2],false,d.clone());suit.ring(a.clone().addScaledVector(d,46),24,.6,[1.2,1.9,2],false,d.clone());for(const h of herois()){const p=h.motor.position;if(p.distanceTo(a)<150){b.subVectors(p,a).setY(0).normalize();h.motor.fling?.(b.x*24,9,b.z*24)}}}
      if(age>3.7)poe('livre')
    }
  }
  function apoia(){pose({qy:-40,qz:4,qp:.10,tp:.70,rate:3});for(const i of [0,1]){const s=C.bracos[i].s;braco(i,s*46,34,88,[s*.05,-.10,1],[0,1,.1],4)}}
  function desce(){
    const m=C.bracos[qualMao],s=m.s;C.dentro(alvo,a);const l=Math.hypot(a.x,a.z)||1,ux=a.x/l,uz=a.z/l,baixo=clamp((86-a.y)/60,0,1)
    pose({qy:-12-26*baixo,qz:3,qp:.06+.06*baixo,tp:.28+.40*baixo,ty:clamp(Math.atan2(a.x,a.z)-s*.32,-.7,.7),rate:6});encara(presa,.9);solto(1-qualMao);braco(qualMao,a.x-ux*13,a.y+6.6,a.z-uz*13,[ux,-.12,uz],[ux*.12,1,uz*.12],7)
  }
  function joga(raio,forca,sobe){const f=ativo();C.tronco.getWorldPosition(c);for(const h of herois()){const p=h.motor.position;if(p.distanceTo(c)<raio+40||f&&p.distanceTo(f.p)<26)h.motor.fling?.(FRENTE.x*forca,sobe,FRENTE.z*forca)}}
  // What is left of the crystals goes off all over him.
  let estalo=0
  function estala(dt,cada){if((estalo-=dt)>0)return;estalo=cada;C.tronco.localToWorld(a.set((Math.random()-.5)*62,Math.random()*62,16+8*Math.random()));fight.ganchos.flash(a.clone(),1.9);suit.ring(a.clone(),9,.45,[2.4,.8,1.6],false,FRENTE.clone());suit.shatter(a.clone(),6,10,-1e3);play('boom',.6);treme(.6)}
  const prepara_={
    laser(){
      // From beside the heroes on to a tower, and across it: one in their view
      // if there is one. With none left, over the roofs by them.
      const s=vez%2?1:-1,h=presa,Q=ctx.quebra;a.subVectors(h,PE).setY(0);const l=Math.max(70,Math.min(260,a.length()));a.normalize();b.set(a.z,0,-a.x);const y=clamp(h.y,-15,70)
      mira.de.copy(PE).setY(0).addScaledVector(a,l+14).addScaledVector(b,-s*64).setY(Math.min(64,y+4));mira.ate.copy(PE).setY(0).addScaledVector(a,l+14).addScaledVector(b,s*64).setY(Math.max(-13,y-30));mira.tem=false;mira.vitima=null;mira.P=null;mira.corte=null;mira.ultimo=null
      if(!vitimas.length)procura()
      let P=null,best=-1e9;ctx.camera.getWorldDirection(c)
      for(const v of dePe()){if(Q.noPredio(v.P,h.x,h.z,3)&&vez<4)continue;d.set(v.P.x,30,v.P.z).sub(ctx.camera.position);const q=d.length(),n=d.dot(c)/q*1.3-q*.0035-(v.P.ultimo?t-v.P.ultimo<60?.6:0:0);if(n>best){best=n;P=v.P}}
      if(P){P.ultimo=t;const de=V().copy(PE).setY(0).addScaledVector(a,l+6).addScaledVector(b,(b.x*(P.x-h.x)+b.z*(P.z-h.z)>0?-1:1)*16).setY(y+2);d.set(P.x-h.x,0,P.z-h.z);risca(P,d.dot(V(a.z,0,-a.x))>0?1:-1,de)}
    },
    onda(){},sopro(){},
    tapa(){
      qualMao=fase===1?1:vez%2?1:0;esmaga=null
      // A tower that he can reach, now and then; if not, whoever is about.
      if(!vitimas.length)procura()
      if(motor.position.y>-12||fase===1)for(const v of dePe()){
        const P=v.P,k=Math.max(P.w,P.d)/2-9,x=P.w>P.d?Math.cos(P.yaw):Math.sin(P.yaw),z=P.w>P.d?-Math.sin(P.yaw):Math.cos(P.yaw),s=(PE.x-P.x)*x+(PE.z-P.z)*z>0?1:-1
        a.set(P.x+x*s*k,topo(P)+.4,P.z+z*s*k);C.dentro(a,b);if(Math.hypot(b.x,b.z)<128&&Math.abs(Math.atan2(b.x,b.z))<.8){esmaga={P,at:a.clone()};break}
      }
      onde()
    }
  }

  // --- The party, and the camera ------------------------------------------------------------------------
  function festa(){
    if(festejou)return;festejou=true;const nova=premiar('mar');anota('maremoto')
    // What fell stands again, and the heroes on their roof over it all.
    ctx.quebra?.limpa();poeNoTelhado()
    play('cheer');play('viva',0,1);play('sinos');ctx.jukebox?.festa?.();tell('VOCÊS SALVARAM MANHATTAN!',5)
    const p=motor.position;for(let i=0;i<3;i++)suit.ring(p.clone().setY(p.y+.3+i),4+3*i,.7+.15*i,[1.2,2,2.2])
    if(document.body.classList.contains('duo'))return
    setTimeout(()=>fala('Rádio da cidade',['O gigante foi embora! A cidade toda está gritando o nome de vocês!','Os prédios já estão sendo consertados. Obrigado, família!'],{colour:'#0f6f86',then:Object.assign([{label:'Vestir agora',act:()=>ctx.vestir?.('mar')},{label:'Depois'}],{text:nova?'Vocês ganharam a Roupa do Mar!':'A Roupa do Mar já é sua. Quer vestir?'})}),1800)
  }
  let fogo=0
  function festejo(dt){
    if((fogo-=dt)<=0&&age<11){fogo=.34;const p=motor.position,w=RUMO+Math.PI+(Math.random()-.5)*1.5,r=60+70*Math.random();a.set(p.x+Math.sin(w)*r,p.y+26+34*Math.random(),p.z+Math.cos(w)*r);const cor=[[2.4,.6,.4],[.5,2.2,.8],[.6,1.2,2.6],[2.4,2,.5],[2.2,.6,2]][Math.floor(Math.random()*5)];suit.ring(a.clone(),13,.8,cor,true);suit.ring(a.clone(),8,.6,cor,false,FRENTE.clone());fight.ganchos.flash(a.clone(),2.6);suit.shatter(a.clone(),8,9,-1e3);play('boom',.35)}
    if(age>12&&!dono||age>15){acaba()}
  }
  // The first time the coming is seen whole; after that a press skips it.
  let cena=null,jaViu=false;try{jaViu=localStorage.getItem('familia-maremoto-visto')==='1'}catch{/* Seen whole, then. */}
  // With two at the screen there is none, nor for a friend who is far off.
  const filme=(nome,T_)=>document.body.classList.contains('duo')||game.second||dono&&motor.position.distanceTo(PE)>420?null:{nome,t:0,T:T_}
  // Skipped by a press: straight to where it was leading.
  function pulou(){
    if(dono||!['abre','anda','urra','arrasa'].includes(modo))return
    if(modo==='abre'||modo==='anda'){passeio.on=false;C.root.visible=true;C.root.position.copy(PE);for(const l of C.pernas){l.to.set(l.s*21,0,0);l.at.copy(l.to)}C.posa(1,true);procura()}
    apaga();if(modo==='arrasa')desaba();mira.tem=false;porta.quer=0;poe('livre')
  }
  const P0=V(),Q0=new T.Quaternion(),Pc=V(),Pl=V(),Q1=new T.Quaternion(),fora=V(),forafinal=V(0,0,1);let colado=0
  // Close to a crystal, blow after blow: seen from outside, the hero and what
  // he strikes both in the picture, and the giant behind them.
  function cola(dt){
    const f=ativo(),q=motor.position,l=f&&f.mode!=='gone'&&modo!=='beira'?Math.hypot(f.p.x-q.x,f.p.y-q.y,f.p.z-q.z):99
    colado+=((l<19&&motor.action.mode!=='swim'&&motor.action.mode!=='swing'?1:0)-colado)*Math.min(1,(l<19?3.6:2.6)*dt)
    if(cena)colado=0;if(colado<.02||!C.root.visible)return
    if(l<40){
      const n=f.giant,m=C.cristais[n].m;fora.copy(f.fora);void m;void n;fora.x+=-f.fora.z*.42;fora.z+=f.fora.x*.42;fora.normalize();forafinal.lerp(fora,Math.min(1,(colado<.1?30:3)*dt)).normalize()
    }
    c.copy(q).y+=1.1;if(l<40)Pl_.copy(f.p).setY(f.p.y+2.2).lerp(c,.42);else Pl_.copy(c);Pj.lerp(Pl_,colado<.1?1:Math.min(1,9*dt))
  }
  const Pj=V(),Pl_=V()
  function deFora(){
    if(colado<.02)return false
    c.copy(motor.position).y+=1.1;Pl.copy(Pj);Pc.copy(c).addScaledVector(forafinal,janela.w<janela.h?7.6:6.8);Pc.y+=.9
    motor.geo.semVivos=true;const L=c.distanceTo(Pc),k=motor.geo.cast(c,Pc,.5,false);motor.geo.semVivos=false;if(k<L)Pc.lerpVectors(c,Pc,Math.max(.25,k/L))
    if(ctx.waterAt?.(Pc.x,Pc.z))Pc.y=Math.max(Pc.y,AGUA+1.6)
    return true
  }
  function filma(camera,dt){const volta=on&&C?enquadra(camera,dt):null;if(!game.second&&on&&C)aponta(camera);return volta}
  function enquadra(camera,dt){
    const forte=abalo,junto=!cena&&deFora();if(!cena&&!junto&&forte<.02)return null
    P0.copy(camera.position);Q0.copy(camera.quaternion);const fov=camera.fov
    if(cena){
      const {nome,t:s,T:T_}=cena,u=clamp(s/T_,0,1),h=motor.position
      if(nome==='porta'){Pc.copy(h).addScaledVector(FRENTE,15-4*u).addScaledVector(LADO,janela.w<janela.h?2.2:5).setY(h.y+5.2+1.2*u);Pl.copy(porta.p).setY(AGUA+62);camera.fov=52-8*suave(u)}
      else if(nome==='chegada'){const r=C.root.position;if(s<5.2){const k=s/5.2;Pc.copy(PE).addScaledVector(FRENTE,-52+40*k).addScaledVector(LADO,-126).setY(AGUA+7+5*k);Pl.copy(r).setY(AGUA+92);camera.fov=62}else{const k=(s-5.2)/(T_-5.2);b.subVectors(r,h).setY(0).normalize();c.set(-b.z,0,b.x);Pc.copy(h).addScaledVector(b,-6.4+1.2*k).addScaledVector(c,janela.w<janela.h?-.9:-1.7).setY(h.y+1.1);Pl.copy(r).setY(AGUA+104);camera.fov=68}}
      else if(nome==='cara'){C.pesco.localToWorld(Pl.set(0,13,8));const k=suave(u);Pc.copy(Pl).addScaledVector(FRENTE,94-26*k).addScaledVector(LADO,-20+8*k).setY(Pl.y-20+6*k);camera.fov=50}
      else if(nome==='arrasa'){const k=suave(u);Pc.copy(palco.de);Pl.copy(palco.para);Pc.lerp(Pl,.10*k);if(s>3.3)Pl.y-=9*suave((s-3.3)/2.6);camera.fov=janela.w<janela.h?60:46}
      else if(nome==='queda'){Pl.copy(porta.p).setY(AGUA+66);Pc.copy(porta.p).addScaledVector(FRENTE,214+16*u).addScaledVector(LADO,86).setY(AGUA+30+8*u);camera.fov=62}
      else if(nome==='teste'){Pc.fromArray(cena.de);Pl.fromArray(cena.para);camera.fov=cena.fov??50}
      if(ctx.waterAt?.(Pc.x,Pc.z))Pc.y=Math.max(Pc.y,AGUA+2.5)
      camera.position.copy(Pc);camera.lookAt(Pl)
    }else if(junto){const k=suave(colado);camera.position.lerp(Pc,k);camera.lookAt(Pl);Q1.copy(camera.quaternion);camera.quaternion.copy(Q0).slerp(Q1,k);camera.fov=fov+(62-fov)*k}
    if(forte>.02){const q=t*34;camera.position.x+=Math.sin(q*1.1)*.16*forte;camera.position.y+=Math.sin(q*1.7+1)*.20*forte;camera.position.z+=Math.sin(q*1.3+2)*.16*forte;camera.rotateZ(Math.sin(q*.9)*.006*forte)}
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    return ()=>{camera.position.copy(P0);camera.quaternion.copy(Q0);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true)}
  }
  const fios=[]
  function draw(dt,camera){
    posto.m.uniforms.t.value=game.t
    if(!on)return
    if(C.root.visible){
      // Water runs off him: in sheets as he comes up, then in threads.
      const k=modo==='anda'?1:Math.max(.30,.95-t*.018);fios.length=0
      const poeFio=(no,x,y,z,l,comp,q)=>{no.localToWorld(b.set(x,y,z));fios.push([b.clone(),l,comp,q])}
      for(const i of [0,1]){const s=i?-1:1,m=C.bracos[i];poeFio(C.tronco,s*62,52,6,13,120,k);poeFio(C.tronco,s*46,50,24,9,110,k*.8);C.mundo(m.cotovelo,b);fios.push([b.clone().setY(b.y-9),10,90,k*.9]);C.mundo(m.punho,b);fios.push([b.clone().setY(b.y-7),8,70,k*.7])}
      poeFio(C.queixo,0,-10,16,8,90,k*.8);poeFio(C.quadril,16,-14,16,11,80,k*.8);poeFio(C.quadril,-16,-14,16,11,80,k*.8);poeFio(C.tronco,0,12,17,7,60,modo==='anda'?1:.2);if(!low)for(const s of [-1,1]){poeFio(C.tronco,s*58,50,-14,12,120,k);poeFio(C.pesco,s*14,18,4,4,60,k*.6);poeFio(C.quadril,s*20,-12,-10,10,80,k*.6)}
      E.escorre(fios)
      if(Math.random()<.35){const l=C.pernas[Math.random()<.5?0:1];C.mundo(l.joelho,b).lerp(C.mundo(l.tornozelo,c),clamp((b.y-AGUA)/Math.max(1,b.y-c.y),0,1));if(Math.random()<.18)E.anel(b,13,30+20*Math.random(),2.2,.75,.5)}
    }else E.escorre([])
    if(!raiosLigados())E.laser(false);E.draw();mostra()
  }
  const raiosLigados=()=>modo==='laser'||modo==='arrasa'&&age>1&&age<3.4

  // --- With friends -----------------------------------------------------------------------------------------
  const pack=()=>on&&!dono?[MODOS.indexOf(modo),+age.toFixed(2),fase,vida.map(r1),+giro.toFixed(2),vez,[r1(C.root.position.x),r1(C.root.position.z)],qualMao,[mira.de,mira.ate,alvo,...mira.tem?[mira.meio]:[]].map(v=>[r1(v.x),r1(v.y),r1(v.z)])]:0
  let vindo=false
  async function ouve(id,m,meu,dele){
    if(!Array.isArray(m)||m.length<9||!MODOS[m[0]]){return}
    if(on&&!dono){// Two of him: the one that is farther on stays.
      const eles=m[2]*1e3-m[3].reduce((x,y)=>x+y,0),nos=fase*1e3-vida.reduce((x,y)=>x+y,0);if(eles<nos||eles===nos&&!(dele<meu))return
    }
    if(!on){
      if(vindo||MODOS[m[0]]==='festa'||MODOS[m[0]]==='fecha')return
      vindo=true;try{await prepara()}finally{vindo=false}
      if(on)return;on=true;t=30;festejou=false;avisos.clear();ligado();E.porta.visible=false
      if(Math.hypot(motor.position.x-PE.x,motor.position.z-PE.z)>420){play('sirene');tell('UM GIGANTE NO RIO! Siga a estrela!',4)}
    }
    if(dono&&dono!==id)return
    dono=id;const novo=MODOS[m[0]],mudou=novo!==modo;fase=clamp(m[2]|0,0,4)
    m[3].forEach((v,i)=>{if(i<4&&Number.isFinite(v)){if(vida[i]>0&&v<=0&&C.cristais[CRISTAIS[i]].m.visible)estilhaca(CRISTAIS[i]);vida[i]=v}})
    vez=m[5]|0;qualMao=m[7]?1:0;[mira.de,mira.ate,alvo].forEach((v,i)=>{if(m[8]?.[i]?.every?.(Number.isFinite))v.fromArray(m[8][i])});mira.tem=!!m[8]?.[3]?.every?.(Number.isFinite);if(mira.tem)mira.meio.fromArray(m[8][3])
    if(mudou){
      if(!['sirene','abre'].includes(novo)&&!['fecha','festa'].includes(novo))C.root.visible=true
      if(Number.isFinite(m[6]?.[0])&&!['anda','cai','tomba'].includes(novo)){if(passeio.on){passeio.on=false;for(const l of C.pernas){l.to.set(l.s*21,0,0);l.at.copy(l.to)}}C.root.position.set(m[6][0],PISO,m[6][1])}
      if(novo!=='laser')E.laser(false);cena=null;poe(novo);if(cena)cena.t=clamp(+m[1]||0,0,30)
    }
    if(Math.abs(age-m[1])>.6)age=m[1];if(passeio.on&&(novo==='anda'||novo==='cai')&&Math.abs(passeio.t-m[1])>.8)passeio.t=m[1]
    if(Number.isFinite(m[4]))giro+=(m[4]-giro)*.3
  }
  // Whoever kept him is gone: one of those who are left goes on.
  function herda(){if(on&&dono)dono=null}

  const eu={
    get on(){return on},get mudo(){return mudo},get modo(){return modo},get fase(){return fase},get dono(){return dono},
    // The view: from farther off; turned his way; and with the crystal in it.
    get longe(){return on&&motor.position.distanceTo(PE)<330?1.0:0},
    get aberto(){return on&&motor.position.distanceTo(PE)<330?(janela.w<janela.h?11:7):0},get ergue(){return on&&!cena&&C?.root.visible&&motor.position.distanceTo(PE)<330?.05:null},
    // How far up past the hero to look, for his face to be in the picture; not from close by.
    get alto(){if(!on||cena||!C?.root.visible)return 0;const q=motor.position,l=Math.hypot(q.x-C.root.position.x,q.z-C.root.position.z);return l<330?clamp(Math.atan2(AGUA+150-q.y,l)-.30,0,.27)*suave((l-46)/40):0},
    olhar(){if(!on||cena||motor.position.distanceTo(PE)>330)return null;const f=ativo();return f&&f.mode!=='gone'?f.p:C.root.visible?C.root.position:porta.p},
    get marca(){if(!on||cena||motor.position.distanceTo(PE)>330)return null;const f=ativo();return f&&f.mode!=='gone'?marcaV.copy(f.p):C.root.visible?marcaV.copy(C.root.position).setY(AGUA+118):null},
    passo,filma,draw,pack,ouve,herda,golpeDeFora:(n,h)=>apanha(n,clamp(+h||0,0,14))
  }
  const marcaV=V()

  // --- As a mission ---------------------------------------------------------------------------------------------
  let jaPediu=false,tempo=0,convidou=false;try{convidou=sessionStorage.getItem('familia-maremoto')==='1'}catch{/* Once a page, then. */}
  auto=marcada('maremoto')?1:0
  function tick(time,dt){
    if(!(dt>0))return
    if(on||preparando)return
    tempo+=dt
    if(auto){auto+=dt;if(auto>3.5){auto=0;begin()}return}
    const q=motor.position,l=Math.hypot(q.x-FAROL[0],q.z-FAROL[1]);posto.g.visible=l<1500
    if(l<400&&posto.y===null){const y=motor.below(FAROL[0],10,FAROL[1],60)?.y;if(y!=null){posto.y=y;posto.g.position.y=y}}
    if(l<30&&Math.abs(q.y-posto.g.position.y)<9){if(!posto.disse){posto.disse=true;tell('MAREMOTO: entre no círculo pra chamar o gigante!',3.4)}}else if(l>50)posto.disse=false
    if(l<2.6&&Math.abs(q.y-posto.g.position.y)<2.6&&motor.action.mode!=='air')return void begin()
    // Now and then he comes without being asked: told once, and only told.
    if(!convidou&&!jaPediu&&tempo>210&&!fight.fighting&&!ctx.casa?.dentro&&!game.second&&motor.action.mode==='ground'&&!document.querySelector('.fala')){
      jaPediu=convidou=true;try{sessionStorage.setItem('familia-maremoto','1')}catch{/* This page only. */}
      play('sirene');fala('Rádio da cidade',['ALERTA! Tem uma coisa ENORME saindo do rio!'],{colour:'#0f6f86',then:Object.assign([{label:'Bora lá!',act:()=>begin()},{label:'Agora não'}],{text:'Vocês vão lá salvar Manhattan?'})})
    }
  }
  const missao={get state(){return on?'gigante':'livre'},alvo(){if(on){const f=ativo();return f&&f.mode!=='gone'?f.p:C.root.visible?C.root.position:porta.p}return {x:FAROL[0],z:FAROL[1]}},tick,begin:()=>begin(),stop(){if(on)acaba()},evento:eu,get pronto(){return !!C},get feita(){return feitas('maremoto')}}
  if(new URLSearchParams(location.search).has('debug'))globalThis.MAREMOTO={eu,poe,missao,palco,armaPalco,procura,get vitimas(){return vitimas},get C(){return C},get E(){return E},comeca,prepara,poeNoTelhado,PE,FRENTE,LADO,porta,get modo(){return modo},get age(){return age},set age(x){age=x},set fase(x){fase=x},get vida(){return vida},apanha,quebrou,get cena(){return cena},set cena(x){cena=x},mira,alvo,giroDe:x=>giro=x,prepara_,set vez(x){vez=x}}
  return missao
}
