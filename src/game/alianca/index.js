// The two alliances: who leads each, where they are found, what they ask over
// the radio, and who has joined. In Manhattan, Nação Profética, whose
// headquarters is on a roof across from the tower where the heroes start; in
// Shibuya, Vida Nova, in a garden over the great crossing (places/qg). From
// both one leaves for President Strike (src/ps), a game on a page of its own.
import * as T from 'three'
import {svg,ALIANCAS} from './logos.js'
import {DADOS,FALANTES,folhaUrl} from './falantes.js'
import {membro,entra,visto,viu} from './membro.js'
import {ferramentas,V} from './ferramentas.js'
import {pessoa} from './gente.js'
import {radio as fazRadio} from './radio.js'
import {voz} from './voz.js'
import {convite} from './convite.js'
import {painel,telaUrl,abre as abreComputador} from './computador.js'
import {feitas,anota,marcada} from '../missao/index.js'
import {premiar} from '../roupas.js'
import {livre as solto,presos} from '../libertos.js'
import {parceiro as fazParceiro} from '../chamados/parceiro.js'
import {baloes} from '../chamados/balao.js'
import {sounds} from '../brawl/sounds.js'

const {sin,cos,PI,min,max,hypot,abs,random}=Math
const GENTE={nacao:['therezinha','bruna'],vida:['higinex','rafael']},MISSAO={nacao:'apagao',vida:'sementes'}
export {membro}
export function aliancas({ctx,game,map,herois,hold,viajar,comSom=()=>true,entrou=()=>{}}){
  const motor=game.motor,fight=game.fight,qg=ctx.qg??null,id=qg?.id??null,A=id&&ALIANCAS[id]
  const som=(n,...a)=>ctx.brawlSound?.(sounds[n]?.(...a)??(()=>{}))
  const radio=fazRadio({som,comSom}),balao=baloes(ctx),F=ferramentas({ctx,game})
  const nome=()=>herois.lista.find(p=>p.id===game.playing)?.name??'herói'
  let t=0,missao=null,conversa=false,espera=map==='goiania'?16:7,toques=0,calmo=0,vindo=false,saudou=-99

  // --- What is alive in the headquarters ----------------------------------------
  const vivos=[]
  if(qg){
    ctx.qgs=[{id,x:qg.x,z:qg.z,y:qg.y,nome:'QG '+A.curto}]
    // Over the table: the world, turning, with a light on each of their cities.
    const cor=new T.Color(id==='nacao'?0x59d6ff:0x7ff0a0),globo=new T.Mesh(new T.SphereGeometry(.86,36,22),new T.ShaderMaterial({name:'Holograma',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},cor:{value:cor}},vertexShader:'varying vec3 n,v,l;void main(){l=position/.86;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=p.xyz;gl_Position=projectionMatrix*p;}',
      fragmentShader:'uniform float t;uniform vec3 cor;varying vec3 n,v,l;float H(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}void main(){float la=asin(clamp(l.y,-1.,1.)),lo=atan(l.x,l.z);float g=smoothstep(.06,.0,abs(fract(lo*12./6.28318)-.5)*0.+abs(sin(lo*6.))*.35)+smoothstep(.06,.0,abs(sin(la*6.))*.35);vec2 q=vec2(lo*1.9,la*2.6);float terra=smoothstep(.50,.58,N(q*1.7+3.)*.62+N(q*3.9)*.38);float beira=pow(1.-abs(normalize(n).z),2.);float var=.8+.2*sin(l.y*60.-t*5.);gl_FragColor=vec4(cor*(terra*.62+g*.22+beira*.85)*var*smoothstep(1.3,3.,length(v)),1.);}'}))
    globo.position.set(qg.mesa.x,qg.mesa.y+1.05,qg.mesa.z);globo.renderOrder=5;globo.name='Holograma';ctx.scene.add(globo);vivos.push([globo,34])
    if(qg.lago)peixes()
  }
  // Fish going round the pond.
  function peixes(){
    const forma=new T.BufferGeometry(),P=[],I=[],n=7,m=6;for(let i=0;i<=n;i++)for(let j=0;j<m;j++){const u=i/n,r=.085*Math.sqrt(max(0,1-(2*u-.8)**2/1.45))*(u>.86?.4:1),a=j/m*2*PI;P.push(r*sin(a)*.8,r*cos(a)*.7,.26-.52*u)}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,b+m,a,b+m,a+m)}const k=P.length/3;P.push(0,.01,-.22,-.10,.01,-.38,.10,.01,-.38);I.push(k,k+1,k+2,k,k+2,k+1)
    forma.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));forma.setIndex(I);forma.computeVertexNormals();const N=forma.attributes.position.count,c=new Float32Array(3*N).fill(1),s=new Float32Array(3*N);for(let i=0;i<N;i++){s[3*i]=3;s[3*i+1]=.25;s[3*i+2]=1}forma.setAttribute('color',new T.BufferAttribute(c,3));forma.setAttribute('surface',new T.BufferAttribute(s,3))
    const g=new T.Group(),mats=[0xff7a2a,0xfff2e0,0xffb02a,0xf4502a,0xffffff].map(h=>{const q=forma.clone(),co=new T.Color(h).convertLinearToSRGB(),a=q.attributes.color.array;for(let i=0;i<N;i++)a.set([co.r,co.g,co.b],3*i);return q}),pele=ctx.material({name:'Peixes',side:T.DoubleSide,dynamic:true})
    mats.forEach((q,i)=>{const o=new T.Mesh(q,pele);o.userData.i=i;g.add(o)});g.name='Peixes';ctx.scene.add(g);vivos.push([g,45]);qg.peixes=g
  }
  const pc=qg?.lugares.computador?painel(qg.lugares.computador):null;if(pc){ctx.scene.add(pc.malha);vivos.push([pc.malha,60])}
  const lider=qg&&pessoa({ctx,game},GENTE[id][0]),vice=qg&&pessoa({ctx,game},GENTE[id][1])
  let fora=false,comVice=true
  if(qg){lider.poe(qg.lugares.lider);vice.poe(qg.lugares.vice,'pe');lider.visivel=true}
  const jogando=q=>game.playing===q||game.second?.id===q,temVice=()=>comVice&&!jogando(GENTE[id][1])&&solto(GENTE[id][1])
  const lideres={
    // Whoever may speak for them now: not somebody who is being played.
    fala:q=>jogando(q)||!solto(q)?GENTE[id][0]:q,vice(on){comVice=on},get falando(){return radio.aberto},
    fora(on){if(on===fora)return;fora=on;const l=qg.lugares;if(on){lider.poe(l.liderFora);vice.poe(l.viceFora,'pe')}else{lider.poe(l.lider);vice.poe(l.vice,'pe')}}
  }
  // At the hero's side in the last fight: the other who leads, or one of the family.
  const parceiro={
    chama(){const l=herois.lista.filter(p=>p.look&&solto(p.id)&&!jogando(p.id)&&!(ctx.familia?.gente??[]).some(g=>g.hero===p.id)),q=l.find(p=>p.id===GENTE[id][1])??l[Math.floor(random()*l.length)];return q?fazParceiro({ctx,game,herois,som,diz(){}},q.id):null},
    diz(o,texto,tempo){if(o)balao.diz(o,texto,o.topo,{tempo,longe:70})}
  }

  // --- The missions -----------------------------------------------------------------
  const emMissao=()=>!!missao&&!missao.acabou
  const pronto=()=>!ctx.arena&&!ctx.evento?.on&&!motor.trilho&&!motor.passeio&&!ctx.chefaoLigado&&!document.querySelector('.fala,dialog[open]')
  let vem=null
  async function begin(qual=MISSAO[id]){
    if(!qg||vindo)return
    if(emMissao())stop()
    vindo=true;conversa=true;voz.prepara(id==='nacao'?['therezinha','apagao']:['higinex','rafael','vespa'])
    try{
      ctx.chamados?.larga();if(ctx.missao?.state&&ctx.missao.state!=='livre')ctx.missao.stop?.()
      vem??=id==='nacao'?import('./apagao.js').then(m=>m.apagao):import('./sementes.js').then(m=>m.sementes)
      const faz=await vem;missao=faz(F,{radio,qg,parceiro,lideres,vence});const m=missao,ruim=m.comeca(),de=nome(),primeira=!feitas(m.id),aqui=perto()
      if(id==='nacao')await radio.fala('therezinha',[...primeira&&!visto('nacao')?['Aqui é a TherezinhaX, líder da Aliança Nação Profética!']:[],`${de}, a cidade precisa de você! Tenho uma missão...`,['apagao','HAHAHA! Que missão? Eu sou o Apagão! Vou apagar a cidade TODA!',ruim],['therezinha','Ele desligou tudo! Mas a nossa chama não apagou. A luz vence a escuridão!'],'São 3 antenas nos telhados. Quebre as 3 e a luz volta!'],{botoes:[{nome:'Deixa comigo!',icon:'ir'}],presenca:!!aqui})
      else{const raf=lideres.fala('rafael');await radio.fala('higinex',[...primeira&&!visto('vida')?['Oi! Aqui é a Higinex, da Aliança Vida Nova!']:[],raf==='rafael'?['rafael',`E aí, ${de}! A gente cuida das sementes de luz. Elas fazem a cidade florescer.`]:`${de}, a gente cuida das sementes de luz. Elas fazem a cidade florescer.`,['vespa','BZZZ! Cuidavam! Agora as 4 sementes são MINHAS!',ruim],['higinex','Ah, não! Ache as 4 sementes de luz e traga pro jardim!']],{botoes:[{nome:'Deixa comigo!',icon:'ir'}],presenca:!!aqui})}
      viu(id);if(missao!==m)return
      m.vai();som('sentido');fight.tell(id==='nacao'?'Quebre as 3 antenas!':'Ache as 4 sementes!',3)
    }catch(e){console.warn('Aliança',e);missao=null}finally{vindo=false;conversa=false}
  }
  // Whoever leads comes to where the hero stands, and they are face to face,
  // both of them in the picture.
  function chega(){
    const p=motor.position,l=qg.lugares.liderFora,base=hypot(p.x-l.x,p.z-l.z)<45?Math.atan2(l.x-p.x,l.z-p.z):motor.yaw,cor=id==='nacao'?[2,1.5,.4]:[.7,2,.8]
    const piso=(a,d)=>{const x=p.x+d*sin(a),z=p.z+d*cos(a),u=motor.below(x,p.y+1.2,z,3);if(!u||abs(u.y-p.y)>.6||!motor.clear(x,u.y+.02,z))return null;const de=V(p.x+.5*sin(a),p.y+1,p.z+.5*cos(a)),ate=V(x,p.y+1,z),s=de.distanceTo(ate);return motor.geo.cast(de,ate,.25,false)>=s-.02?{x,y:u.y,z,yaw:a+PI}:null}
    // Best where the view has floor under it too, and is not beyond a rail.
    const o=.40*vira()
    const livre=[0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.6,-2.6,PI].map(w=>base+w).filter(a=>piso(a,2.7)),a=livre.find(a=>piso(a-o+PI,2.2)&&piso(a-o+PI,4.4))??livre.find(a=>piso(a-o+PI,2.2))??livre[0];if(a===undefined)return false
    const ali=piso(a,2.7);lider.poe(piso(a,6)??piso(a,4.6)??ali);F.anel(lider.p,cor,1.9);som('sentido');lider.anda(ali,2.6)
    if(motor.action.mode==='ground')motor.yaw=a;ctx.olha?.(p.x+9*sin(a-o),p.z+9*cos(a-o),.10,4.9);return true
  }
  // It is done: whoever leads comes to meet them, and asks.
  async function vence(m){
    conversa=true;const primeira=!feitas(m.id);anota(m.id);calmo=10
    // The other who leads, if they fought in it, is here already.
    lideres.vice(!m.amigo);lideres.fora(true);lider.alegre=1;const l=qg.lugares.liderFora;if(!chega()&&hypot(motor.position.x-l.x,motor.position.z-l.z)<60)ctx.olha?.(l.x,l.z,.06,5.6);lider.faz('viva',2.4)
    const vice_=lideres.fala(GENTE[id][1])
    if(id==='nacao')await radio.fala('therezinha',[`Vocês conseguiram! A luz voltou pra cidade inteira!`,[vice_,'Foi lindo de ver!'],...membro(id)?[['therezinha','Obrigada por estar sempre com a gente!']]:[['therezinha',`${nome()}, eu tenho orgulho de você. Quero te fazer uma pergunta...`]]],{presenca:true,alegre:true})
    else await radio.fala('higinex',['Olha que lindo! Tudo pode florescer de novo!',[vice_,'E foi você que plantou!'],...membro(id)?[['higinex','Volte sempre pra ver as árvores crescerem!']]:[['higinex',`${nome()}, posso te fazer uma pergunta?`]]],{presenca:true,alegre:true})
    if(!membro(id))await convida()
    void primeira;m.fim();conversa=false
  }
  async function convida(){
    conversa=true;const h=herois.lista.find(p=>p.id===game.playing)??{id:game.playing,name:nome(),picture:''}
    const r=await convite({id,heroi:{id:h.id,name:h.name,picture:h.picture},hold,som,entra(){entra(id);premiar(id);entrou(id)}})
    if(r.entrou){if(r.vestir)ctx.vestir?.(id);lider.faz('viva',2.4);await radio.fala(GENTE[id][0],[id==='nacao'?'Agora você é da Nação Profética! Seja sempre luz por onde passar!':'Agora você é da Vida Nova! Vamos fazer tudo florescer!'],{presenca:true,alegre:true})}
    else await radio.fala(GENTE[id][0],['Tudo bem! A porta está sempre aberta pra você.'],{presenca:true,alegre:true})
    conversa=false;return r.entrou
  }
  function stop(){if(!missao)return;const m=missao;missao=null;m.larga();radio.cala();lideres.vice(true);lideres.fora(false);lider.alegre=0;calmo=6;nota()}

  // --- President Strike: there and back --------------------------------------------------
  const FOI='familia-ps'
  function vaiPS(){
    try{sessionStorage.setItem(FOI,JSON.stringify({map,em:Date.now()}));sessionStorage.setItem('abertura','pula')}catch{/* They come back to where the city begins. */}
    location.href=new URL('ps.html'+location.search,location.href).href
  }
  // Back from it, they are where they left from: before whoever leads.
  let volta=false;if(qg)try{const v=JSON.parse(sessionStorage.getItem(FOI)??'null');sessionStorage.removeItem(FOI);volta=v?.map===map&&Date.now()-v.em<6*36e5}catch{/* The city's own beginning. */}
  let tentou=0
  function chegando(){
    const l=qg.lugares.salao,p=motor.position;if(++tentou>240)return true
    if(hypot(p.x-l.x,p.z-l.z)>240&&ctx.viaja){if(tentou===1)ctx.viaja(l.x,l.z,l.yaw);return false}
    const u=motor.below(l.x,l.y+1.2,l.z,3);if(!u||!motor.clear(l.x,u.y+.02,l.z))return false
    game.reset({position:[l.x,u.y+.05,l.z],heading:l.yaw,start:game.t,view:{yaw:l.yaw+PI,pitch:.12,zoom:5}});calmo=20;saudou=t;return true
  }
  async function presidentes(){
    const r=await radio.fala(GENTE[id][0],['Os presidentes do mundo estão brigando de novo. Só que agora, com tinta!','Escolha o seu lado, pegue a sua arma de tinta e resolva essa bagunça!'],{presenca:true,alegre:true,botoes:[{nome:'Bora!',icon:'ir'},{nome:'Depois',fraco:true}]});if(r===0)vaiPS()
  }
  // What else there is to do, for whoever asks at the hall.
  function missoes(){
    const feita=feitas(MISSAO[id])>0,b=[{nome:id==='nacao'?feita?'Apagão de novo':'Começar a missão':feita?'Sementes de luz':'Começar a missão',titulo:id==='nacao'?'Apagão':'Sementes de luz',icon:'missao',faz:()=>begin()}]
    if(feita){if(id==='nacao')b.push({nome:'Maremoto',icon:'chefe',faz(){ctx.missao?.begin?.()}});else if(ctx.chefes?.[0])b.push({nome:'Lagartão',icon:'chefe',faz(){const c=ctx.chefes[0].at;ctx.marcador?.poe({x:c[0],z:c[2],y:c[1],nome:'Lagartão',icon:'chefe'});fight.tell('Marquei no mapa! Vai lá!',2.4)}});b.push({nome:'Ajudar a cidade',icon:'socorro',faz(){const l=['fogo','andaime','ladrao','crianca','gato','pipa'];ctx.chamados?.pede(l[Math.floor(random()*l.length)]);fight.tell('Procurando quem precisa...',2.4)}})}
    return b
  }
  const noComputador=(raio=2.8)=>{const l=pc&&qg.lugares.computador,p=motor.position;return !!l&&hypot(p.x-l.x,p.z-l.z)<raio&&abs(p.y-l.y)<1.8}
  async function computador(){
    if(conversa||radio.aberto)return;conversa=true;const L=missoes()
    try{const r=await abreComputador({id,outras:L,hold,som});conversa=false;if(r==='ps')vaiPS();else if(r!=null)await L[r]?.faz()}finally{conversa=false}
  }

  // --- Somebody to talk to -------------------------------------------------------------
  const botao=document.createElement('button');botao.type='button';botao.className='alianca-falar';botao.hidden=true;botao.innerHTML='<i></i><span></span>';document.body.append(botao)
  for(const type of ['pointerdown','touchstart','mousedown'])botao.addEventListener(type,e=>{e.stopPropagation();if(type==='pointerdown'){e.preventDefault();fala()}},{passive:false})
  botao.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)fala()})
  addEventListener('keydown',e=>{if(e.code==='Enter'&&!botao.hidden&&!e.repeat&&!(e.target instanceof HTMLInputElement)&&!document.querySelector('dialog[open],.casa-botao:not([hidden])')){e.preventDefault();fala()}})
  if(A){botao.style.setProperty('--a',A.cor);botao.style.setProperty('--b',A.cor2)}
  // Whoever leads, if they are right there: within reach of a word.
  function perto(raio=3.4){
    if(!qg)return null;let m=null,d=raio
    for(const o of [lider,vice])if(o.visivel&&o.pronto){const l=hypot(o.p.x-motor.position.x,o.p.z-motor.position.z);if(l<d&&abs(o.p.y-motor.position.y)<1.8){d=l;m=o}}return m
  }
  let vez=0
  // Lying down, the radio is at the left: whoever speaks is seen at the right.
  const vira=()=>innerWidth>innerHeight?-1:1
  async function fala(){
    const o=perto(3.8);if(!o&&noComputador(3.2))return computador()
    if(!o||conversa||radio.aberto)return
    conversa=true;som('mao')
    // Face to face, and the view from a little to one side: both are in it.
    {const p=motor.position,a=Math.atan2(o.p.x-p.x,o.p.z-p.z);if(motor.action.mode==='ground')motor.yaw=a;const lado=(o===vice?.62:-.62)*vira();ctx.olha?.(p.x+9*sin(a+lado),p.z+9*cos(a+lado),-.02,game.lens.zoom)}
    try{
      if(o===vice){vez++;await radio.fala(o.id,[(id==='nacao'?['Oi! Senta um pouco, toma um suco. Depois a gente treina!','Viu a chama lá fora? Ela nunca apaga!','Aquele jato é meu. Tá bom... pode sentar nele!']:['Fala! Já deitou na rede? É a melhor da cidade!','Fui eu que plantei aquela árvore. Era uma sementinha!','Se a Rainha Vespa voltar, me chama!'])[vez%3]],{presenca:true,alegre:true});return}
      const m=MISSAO[id],feita=feitas(m)>0,socio=membro(id),b=[],linhas=[]
      if(id==='vida'&&!solto('rafael')){linhas.push('Que bom que você veio! O Rafael, nosso outro líder, foi preso. Ajuda ele?');b.push({nome:'Salvar o Rafael',icon:'heroi',faz(){ctx.chamados?.pede('heroi','rafael')}})}
      else linhas.push(!feita?(id==='nacao'?`Que bom que você veio, ${nome()}! Eu sou a TherezinhaX. A cidade precisa de você!`:`Bem-vindo ao jardim, ${nome()}! Eu sou a Higinex.`).replace('Bem-vindo',game.playing==='bruna'?'Bem-vinda':'Bem-vindo'):socio?`Que bom te ver, ${nome()}! O que vamos fazer hoje?`:'E aí, já pensou no meu convite?')
      if(feita&&!socio)b.push({nome:'Quero entrar na aliança!',icon:'coracao',faz:convida})
      b.push({nome:'President Strike',icon:'soco',faz:presidentes},...missoes())
      b.push({nome:'Tchau!',fraco:true})
      const r=await radio.fala(o.id,linhas,{presenca:true,alegre:true,botoes:b});conversa=false;await b[r]?.faz?.()
    }finally{conversa=false}
  }
  // It rings by itself: the first time in their city, and from Goiânia.
  async function toca(){
    toques++;conversa=true;voz.prepara([id?GENTE[id][0]:'therezinha'])
    const quem=id?GENTE[id][0]:'therezinha',atendeu=await radio.chama(quem,{texto:id==='vida'?'Oi! Tem alguém aí?':'Atenda, herói!'});conversa=false
    if(!atendeu){espera=toques<2?150:1e9;return}
    if(id)return begin()
    conversa=true;const r=await radio.fala('therezinha',['Aqui é a TherezinhaX, líder da Aliança Nação Profética!',`${nome()}, o nosso QG fica em Manhattan. Preciso da sua ajuda lá!`],{botoes:[{nome:'Ir pra Manhattan',icon:'portal'},{nome:'Depois',fraco:true}]});conversa=false;viu('goiania');if(r===0)viajar('manhattan')
  }

  // --- What is written at the top ----------------------------------------------------------
  const faixa=document.createElement('div');faixa.className='alianca-faixa';faixa.hidden=true;faixa.setAttribute('role','status');document.body.append(faixa);if(A)faixa.style.setProperty('--b',A.cor2)
  let mostrada=''
  function nota(){
    const f=missao?.faixa?.()??null,chave=(missao?'·':'')+(f?[f.texto,f.de,f.sim].join():'');if(chave===mostrada)return;mostrada=chave;faixa.hidden=!f;document.body.classList.toggle('em-alianca',!!missao);if(!f)return
    faixa.innerHTML=svg(id)+'<span></span>'+(f.de?`<b>${Array.from({length:f.de},(_,i)=>`<i class="${i<f.sim?'sim':''}"></i>`).join('')}</b>`:'');faixa.querySelector('span').textContent=f.texto
  }
  function tick(time,dt){
    const parado=!(dt>0);dt=min(dt||0,.05)
    // The screens go on even while the game is held.
    if(qg){const u=qg.tela.u,g=radio.agora,mostra=g.quem&&(DADOS[g.quem]?.alianca===id||DADOS[g.quem]?.alianca===null);u.t.value+=dt||1/60;u.fala.value=mostra?1:0;if(mostra)u.rosto.value.set(g.col,g.lin);u.ruido.value=mostra?max(.05,g.ruido*.8):.03;const e=ctx.camera?.position;if(e)for(const [m,r] of qg.tela.lista)m.visible=m.position.distanceToSquared(e)<r*r;for(const [m,r] of vivos){m.visible=e&&m.getWorldPosition(p0).distanceToSquared(e)<r*r||m===qg.peixes&&e&&hypot(qg.lago.x-e.x,qg.lago.z-e.z)<r}
      if(qg.facho)qg.facho.material.uniforms.t.value+=dt;qg.flama?.passo(u.t.value)
      if(pc?.malha.visible)pc.passo(dt)
      const h=vivos[0]?.[0];if(h?.visible){h.rotation.y+=dt*.5;h.material.uniforms.t.value+=dt}
      if(qg.peixes?.visible)for(const o of qg.peixes.children){const i=o.userData.i,a=u.t.value*(.34+.05*i)*(i%2?1:-1)+i*1.9,k=.45+.11*i,l=qg.lago,X=l.a*k*sin(a),Z=l.b*k*cos(a),co=cos(l.yaw),si=sin(l.yaw),dx=l.a*k*cos(a)*(i%2?1:-1),dz=-l.b*k*sin(a)*(i%2?1:-1);o.position.set(l.x+X*co+Z*si,l.y+.012,l.z-X*si+Z*co);o.rotation.y=Math.atan2(dx,dz)+l.yaw+.18*sin(u.t.value*7+i)}}
    if(parado)return
    t+=dt;F.passo(dt);balao.passo(dt,ctx.camera);if(volta&&t>.3&&chegando())volta=false
    if(qg){
      vice.visivel=temVice();lider.falando=radio.agora.quem===lider.id&&radio.agora.falando;vice.falando=radio.agora.quem===vice.id&&radio.agora.falando
      lider.passo(dt);vice.passo(dt)
      const da=!conversa&&!radio.aberto&&!emMissao()&&!fight.fighting&&!ctx.casa?.sentado,o=da?perto():null,maq=da&&!o&&noComputador();botao.hidden=!o&&!maq
      if(maq&&botao.quem!=='pc'){botao.quem='pc';botao.querySelector('i').style.cssText=`background-image:url(${telaUrl});background-size:cover;background-position:78% 30%`;botao.querySelector('span').textContent='Computador de missões'}
      if(o&&botao.quem!==o.id){botao.quem=o.id;botao.querySelector('i').style.cssText=`background-image:url(${folhaUrl});background-position:75% ${FALANTES.indexOf(o.id)*20}%`;botao.querySelector('span').textContent=`Falar com ${o.id==='rafael'?'o':'a'} ${o.nome}`}
      // A word to whoever comes in.
      const d=lider.visivel&&lider.pronto?hypot(lider.p.x-motor.position.x,lider.p.z-motor.position.z):99;if(d<11&&d>3.6&&abs(lider.p.y-motor.position.y)<2&&t-saudou>45&&!radio.aberto&&!emMissao()){saudou=t;balao.diz(lider,`Oi, ${nome()}! Chega mais!`,lider.topo,{tempo:3.4,longe:26})}
      // Nothing comes into the house.
      const casa=!!ctx.casa?.dentro?.qg||longeQG()<26;if(map!=='goiania')fight.state.paz=casa&&missao?.fase!=='chefe'&&missao?.fase!=='corre'
    }
    if(missao){
      missao.passo(dt)
      if(missao?.acabou){const m=missao;missao=null;if(fora&&lider.pronto)F.anel(lider.p,id==='nacao'?[2,1.5,.4]:[.7,2,.8],1.6);m.larga();lideres.fora(false);lider.alegre=0;calmo=14}
      nota()
    }else if(mostrada)nota()
    calmo-=dt
    // Asked for from another city: it begins on arrival.
    if(id&&t>2.2&&!conversa&&!missao&&!vindo&&pedida===null){pedida=marcada(MISSAO[id]);if(pedida&&pronto())return void begin()}
    if(!conversa&&!missao&&!vindo&&!radio.aberto&&calmo<0&&pronto()&&!fight.fighting&&!ctx.chamados?.atual&&!ctx.casa?.dentro){
      const quer=id?!feitas(MISSAO[id]):!visto('goiania')&&!visto('nacao')&&!feitas('apagao');if(quer){if((espera-=dt)<9)ctx.chamados?.adia?.(14);if(espera<0){espera=1e9;toca()}}
    }
  }
  let pedida=null;const p0=new T.Vector3()
  const longeQG=()=>hypot(motor.position.x-qg.x,motor.position.z-qg.z)+(motor.position.y<qg.y-6?90:0)
  void V;void presos
  return {tick,begin,stop,fala,computador,presidentes,convida,toca,radio,membro,F,id,qg,lider:()=>lider,vice:()=>vice,get missao(){return missao},get state(){return emMissao()?missao.fase||'aviso':'livre'},get ocupado(){return emMissao()||conversa},
    // Whoever leads is right there: a blow is a word instead (game/casa).
    get falavel(){return !botao.hidden},
    // Words, a boss or a feast: not the time to be offered a seat (game/casa).
    get cena(){return radio.aberto||conversa||!!missao&&!['antenas','busca','corre'].includes(missao.fase)},
    pose:()=>missao?.pose?.()??null,alvo:()=>missao?.alvo?.()??null,outros:()=>missao?.outros?.()??[]}
}
