// War among the ships. Pirates of Doutor Sucata come at whoever flies, at the
// port, at those who carry its goods; and there is his fortress to be brought
// down, and his great ship. All of it goes on in the place they are in: on the
// sheet of a station (estacao.js), or out among the worlds, where the middle
// of the picture is the ship itself (`origem`, tiros.js).
import * as T from 'three'
import {GERADORES,TORRES,ESCUDO} from './forte.js'
import {geoEncouracado,PARTES} from './encouracado.js'
import {capsula,PEGA,ENTREGA} from './resgate.js'
import {guardado,guarda} from './guardado.js'
import {forma,tora,caixa,bola,argola,em,junta} from './feitio.js'
import {conta as bolso} from '../mundo/conta.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,min,max,abs,hypot,atan2,exp,random,PI,floor,round,sqrt}=Math,clamp=(x,a,b)=>max(a,min(b,x)),Y=V(0,1,0),ZERO=V()
// Those who come: their hull (frota.js), how hard they are, how fast they go and turn, how near
// they come and how far they go before they turn back; how much larger than the ships of honest people (`k`); what they shoot: so many, `cada` so often.
export const MAUS={
  ferrao:{nome:'Ferrão',casco:'garra',k:2.3,hp:12,v:92,vira:1.35,perto:62,longe:280,r:12,tiro:{n:2,ritmo:.17,v:205,dano:4,erra:.04,cada:[1.7,3]}},
  cacador:{nome:'Caçador',casco:'caca',k:2.8,hp:21,v:84,vira:1.15,perto:75,longe:300,r:13,tiro:{n:3,ritmo:.15,v:215,dano:4,erra:.035,cada:[1.8,3]}},
  martelao:{nome:'Martelão',casco:'martelo',k:2.4,hp:50,v:64,vira:.72,perto:105,longe:300,r:19,tiro:{n:6,ritmo:.13,v:195,dano:4,erra:.05,cada:[2.4,3.8]}},
  barril:{nome:'Barrilzão',casco:'cargueiro',k:1.6,hp:100,v:32,vira:.30,perto:190,longe:460,r:25,bomba:true,tiro:{n:1,ritmo:.2,v:95,dano:12,erra:.02,cada:[2.6,3.6]}}
}
const TINTA=[0x8a3fd0,0xd8d0e6,0xff4a6a],BRABO=[0xe0452a,0xe8dcd0,0xffb52e],PALAVRAS=['KABUM!','CATAPLOFT!','POU!','CRÁS!','BUUUM!']

export function guerra({cena,tinta,u,nave,painel:papel,som:soa,po,bolas,leve,low,sente,estac,eu}){
  // --- For those who follow it from another phone (tripulacao.js) -----------------------------------------
  // What is said, heard and shot, kept until it is told; and what of it all is only an image of another's (`espelho`).
  let espelho=false,conta_=0,lido=-1,dito=['','',null];const diario=[],novas=[],LONGE={alerta:1,missao:1,venceu:1,carga:1,quebra:1,pulso:1,radio:1}
  const anota=(...x)=>{if(!eu.gente||eu.gente<2||espelho)return;diario.push([++conta_,...x]);if(diario.length>26)diario.shift()}
  const painel={letreiro(a,b,s){anota('l',a,b??'',s??3);papel.letreiro(a,b,s)},diz(a,s){anota('d',a,s??2.6);papel.diz(a,s)},objetivo(a,b,k=null){dito=[a,b,k==null?null:round(k*100)/100];papel.objetivo(a,b,k)}},som=(n,...x)=>{if(LONGE[n])anota('s',n);soa(n,...x)}
  const lanca=(t,p,v,o,de=-1)=>{if(eu.gente>1&&!espelho&&novas.length<60)novas.push([t,p.x,p.y,p.z,v.x,v.y,v.z,de].map((x,i)=>i&&i<7?round(x*10)/10:x));return bolas.solta(p,v,o)}
  const clareia=v=>{anota('w',v);eu.clarao?.(v)}
  // How each kind of bolt is drawn: of the guns, of the robots at them, theirs, and the great slow ones.
  const BALAS=[{t:1.7,cor:0x7fe8ff,larg:.5,longo:12,de:'nave',raio:2.4},{t:1.7,cor:0xffe08a,larg:.5,longo:12,de:'nave',raio:2.4},{t:3.6,cor:0xff5a78,larg:.5,longo:8,de:'mau',raio:1.2},{t:7,cor:0xffa030,larg:2.3,longo:3.5,de:'mau',raio:2.8}]
  const a=V(),b=V(),c=V(),d=V(),n=V(),m4=new T.Matrix4(),q1=new T.Quaternion(),grupo=new T.Group();grupo.name='Guerra';cena.add(grupo)
  let maus=[],coisas=[],mi=null,frota=null,t=0,escudo=100,semDano=99,caiu=false,conta=0,mira=null,oferta=null,calmo=40,pele=null,cima=V(0,1,0),avisouEscudo=-99,amigo=null,chefao=null,tremeu=0,tombo=0,olhar=null
  const EU={get p(){return nave.p},get v(){return nave.v},get r(){return eu.minha?.qual==='capivara'?24:(eu.minha?.L??10)*.36},eu:true}
  const livres=new Map(),origem=()=>eu.modo==='espaco'?nave.p:ZERO,sorte=(x,y)=>x+(y-x)*random()

  // --- Words, as in the comics, where something has burst -------------------------------------------
  const pops=[],folhas=new Map()
  function pop(p,texto,k=1){
    let m=folhas.get(texto);if(!m){const e=document.createElement('canvas');e.width=512;e.height=192;const x=e.getContext('2d'),g=new T.CanvasTexture(e);g.colorSpace=T.NoColorSpace;const pinta=()=>{x.clearRect(0,0,512,192);x.save();x.translate(256,100);x.rotate(-.07);x.font='italic 900 112px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#1d1730';x.lineWidth=30;x.strokeText(texto,0,0);x.strokeStyle='#ff5a3a';x.lineWidth=14;x.strokeText(texto,0,0);x.fillStyle='#ffe066';x.fillText(texto,0,0);x.restore();g.needsUpdate=true};pinta();document.fonts?.load?.('italic 900 112px "Barlow Condensed"').then(pinta).catch(()=>{});folhas.set(texto,m=g)}
    const s=pops.find(o=>o.t>=1)??(pops.length<(leve?3:7)?(()=>{const s={g:new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false})),p:V(),t:1};s.g.renderOrder=40;grupo.add(s.g);pops.push(s);return s})():pops.reduce((x,y)=>y.t>x.t?y:x));s.g.material.map=m;s.g.material.needsUpdate=true;s.p.copy(p);s.t=0;s.k=k
  }
  // --- What it looks like when it goes ------------------------------------------------------------------
  function estoura(p,k=1,{palavra=true,cor=0xff8a3a}={}){
    anota('x',round(p.x*10)/10,round(p.y*10)/10,round(p.z*10)/10,round(k*10)/10,palavra?1:0);
    const N=round((leve?4:11)*min(2.4,.6+k*.5));for(let i=0;i<N;i++){a.set(random()-.5,random()-.5,random()-.5).normalize();b.copy(a).multiplyScalar(sorte(8,26)*k);po.solta(c.copy(p).addScaledVector(a,2*k),b,sorte(4,8)*k,sorte(.6,1.3),i%3?0x6a5f74:0xffb060,{segura:2.6})}
    for(let i=0;i<(leve?5:16);i++){a.set(random()-.5,random()-.5,random()-.5).normalize().multiplyScalar(sorte(30,95)*sqrt(k));po.solta(p,a,sorte(.7,1.7)*k,sorte(.4,1),i%2?cor:0xffe9a0,{brasa:true,segura:1.4})}
    po.solta(p,ZERO,16*k,.20,0xfff0c0,{brasa:true,de:.8});som('estouro');const L=p.distanceTo(nave.p);if(L<420*k)eu.abala(clamp(.9*k*(1-L/(420*k)),0,1.1));if(palavra&&L<900)pop(c.copy(p).addScaledVector(cima,5*k),PALAVRAS[floor(random()*PALAVRAS.length)],min(5,(.6+L/170))*sqrt(k))
  }
  const faisca=(p,cor=0xffe0a0,k=1)=>{po.solta(p,ZERO,2.4*k,.12,cor,{brasa:true});if(!leve)for(let i=0;i<3;i++)po.solta(p,a.set(random()-.5,random()-.5,random()-.5).multiplyScalar(40),.6*k,.35,cor,{brasa:true})}

  // --- Making them ------------------------------------------------------------------------------------------
  function nasce(tipo,p,{alvo=EU,brabo=false,olha=null}={}){
    const D=MAUS[tipo],l=livres.get(tipo)??livres.set(tipo,[]).get(tipo);let s=l.find(o=>o.brabo===brabo);if(s)l.splice(l.indexOf(s),1);else{s=frota.faz(D.casco,brabo?BRABO:TINTA,{propria:true});s.brabo=brabo;s.corFogo.value.set(1.3,.35,.55);s.g.scale.setScalar(D.k)}
    const f={D,tipo,id:'f'+(++conta),s,p:p.clone(),v:V(),q:new T.Quaternion(),frente:V(0,0,-1),hp:D.hp*(brabo?1.5:1),ato:'vem',t:0,alvo,fogo:{n:0,t:sorte(1,2.4)},claro:0,rola:0,desvio:V(),fuga:V(),dura:4,lado:1,alto:40,brabo,size:1,mode:'voa'};f.hpMax=f.hp;d.copy(olha??alvo.p).sub(p).normalize();aponta(f,d);f.v.copy(f.frente).multiplyScalar(D.v);desvia(f);s.g.visible=true;s.mat.uniforms.claro.value=0;grupo.add(s.g);maus.push(f);return f
  }
  function some(f){if(f.partes){for(const x of f.malhas)x.removeFromParent();chefao=null}else{f.s.g.removeFromParent();(livres.get(f.tipo)??livres.set(f.tipo,[]).get(f.tipo)).push(f.s)}maus.splice(maus.indexOf(f),1);if(mira===f)mira=null}
  const aponta=(f,to)=>{m4.lookAt(ZERO,to,cima);f.q.setFromRotationMatrix(m4);f.frente.set(0,0,-1).applyQuaternion(f.q)}
  function vira(f,to,dt,k=1){m4.lookAt(ZERO,to,cima);q1.setFromRotationMatrix(m4);a.set(1,0,0).applyQuaternion(f.q);const lado=a.dot(to);f.q.rotateTowards(q1,f.D.vira*k*dt);f.frente.set(0,0,-1).applyQuaternion(f.q);f.rola+=(clamp(-lado*1.5,-1.1,1.1)-f.rola)*(1-exp(-dt*3))}
  const desvia=f=>{f.desvio.set(random()-.5,(random()-.5)*.7,random()-.5).normalize().multiplyScalar(sorte(12,46)+f.D.r)}
  // By them, and away for a while.
  const passa=f=>{f.ato='passa';f.t=0;f.dura=sorte(2.6,4.4);f.lado=random()<.5?-1:1;f.alto=sorte(-50,120);desvia(f)}
  // Where they come from: before the nose of whoever they come for, some way off.
  function longe(alvo,de=620,ate=860){const g=alvo.eu?nave.frente:alvo.frente??nave.frente;a.copy(g);b.crossVectors(a,cima).normalize();const w=sorte(-.75,.75);return V().copy(alvo.p??ZERO).addScaledVector(a,cos(w)*sorte(de,ate)).addScaledVector(b,sin(w)*sorte(de,ate)).addScaledVector(cima,sorte(-60,170))}

  // --- How each goes about it -----------------------------------------------------------------------------------
  // The station that asked for it: theirs is the alarm, and what is to be kept from the bombs.
  const daqui=()=>estac.acha(mi?.mundo??'porto')??estac.acha('porto')
  const est=()=>eu.modo!=='espaco'&&eu.dono?.m?.estacao?eu.dono.m:null
  function age(f,dt){
    const D=f.D,A=f.alvo,E=est();f.t+=dt;f.claro=max(0,f.claro-dt*7);d.subVectors(A.p,f.p);const L=d.length()||1;let v=D.v
    if(f.ato==='entra'){v=D.v*2.6;if(L<400||f.t>5){f.ato='vem';f.t=0}vira(f,d.divideScalar(L),dt)}
    else if(f.ato==='vem'){
      b.copy(d).addScaledVector(A.v,clamp(L/260,0,1.6)*.7).addScaledVector(f.desvio,min(1,L/260));vira(f,b.normalize(),dt);const perto=D.perto+(A.r??0)
      if(L<perto||f.t>13){passa(f)}
      // Aligned and near enough: a burst, meant for where they will be.
      const F=f.fogo;F.t-=dt;if(!eu.calado&&!caiu&&F.t<=0&&L<(D.bomba?420:480)&&f.frente.dot(c.copy(d).divideScalar(L))>(D.bomba?.90:.975)){if(F.n<=0)F.n=D.tiro.n;atiraMau(f,A,D.tiro,L);F.n--;F.t=F.n>0?D.tiro.ritmo:sorte(...D.tiro.cada)*(f.brabo?.7:1)}
    }else{
      // By them, and round to come at them from ahead again, where they can be seen.
      v=D.v*(D.bomba?1.2:1.7);const g=A.eu?nave.frente:A.frente??nave.frente;b.crossVectors(g,cima).normalize();c.copy(A.p).addScaledVector(A.v,1.2).addScaledVector(g,D.longe).addScaledVector(b,f.lado*D.longe*.42).addScaledVector(cima,f.alto);c.sub(f.p);const l=c.length();vira(f,c.divideScalar(l||1),dt,1.35);if(l<120||f.t>f.dura+2.4){f.ato='vem';f.t=0;desvia(f)}
    }
    // Not into each other, nor into what stands there.
    for(const o of maus)if(o!==f){a.subVectors(f.p,o.p);const g=a.length(),r=f.D.r+o.D.r+6;if(g<r&&g>.01)f.v.addScaledVector(a,(r-g)*3*dt/g)}
    // (The last one or two hold back a little: a great ship is slow to turn after them.)
    if(EU.r>12&&maus.length<3&&!f.partes)v*=.76
    // Whoever they are after is never simply outrun: the further behind, the harder they push, and close by they keep pace.
    if(A.eu&&!f.partes&&!D.bomba){const r=A.v.length(),k=clamp((L-90)/420,0,1);v=max(v,f.ato==='passa'?r*1.25+D.v*.5:r*(.92+.45*k)+D.v*(.25+1.5*k))}
    b.copy(f.frente).multiplyScalar(v);f.v.lerp(b,1-exp(-dt*(2.6+2*clamp((L-200)/400,0,1))));f.p.addScaledVector(f.v,dt)
    if(A.eu&&L>2600){f.p.copy(longe(A,520,760));f.v.copy(A.v)}
    if(E){if(estac.barra(E,f.p,f.D.r+2,n))f.v.addScaledVector(n,-1.4*min(0,f.v.dot(n)));if(hypot(f.p.x,f.p.z)<E.raio+20&&f.p.y>-6&&f.p.y<26)f.v.y+=60*dt}
    // They ram; it does neither any good.
    if(!A.eu)return;const g=f.p.distanceTo(nave.p);if(g<f.D.r+EU.r&&!eu.calado){a.subVectors(nave.p,f.p).normalize();nave.v.addScaledVector(a,30);f.v.addScaledVector(a,-60);passa(f);fere(f,12,f.p);apanha(9)}
  }
  function atiraMau(f,A,D,L,de=null){
    const V0=max(D.v,A.eu?A.v.length()*1.15+D.v*.55:0),s=L/V0;b.copy(A.p).addScaledVector(A.v,s*.85);c.copy(de??f.p);if(!de)c.addScaledVector(f.frente,f.s.L*.5*f.D.k);b.sub(c).normalize();b.x+=(random()-.5)*2*D.erra;b.y+=(random()-.5)*2*D.erra;b.z+=(random()-.5)*2*D.erra;b.normalize();const bomba=f.D?.bomba
    lanca(bomba?3:2,c,b.multiplyScalar(bomba?D.v:V0),{t:bomba?7:3.6,cor:bomba?0xffa030:0xff5a78,larg:bomba?2.2:.5,longo:bomba?3.4:8,dano:D.dano,de:'mau',raio:bomba?3:1.2});if(f.p.distanceTo(nave.p)<700)som('laserMau')
  }

  // --- Those that do not move: the lamps and the guns of the fortress -----------------------------------------------
  let geoG=null,geoT=null
  const luzG=new T.ShaderMaterial({name:'Gerador',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:u.time},vertexShader:'varying vec3 n,v,o;void main(){o=position;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'uniform float time;varying vec3 n,v,o;void main(){float f=max(0.,dot(normalize(n),v)),s=.5+.5*sin(o.y*2.4-time*9.+sin(o.x*1.7+time*4.)*1.5);gl_FragColor=vec4(mix(vec3(.75,.15,1.),vec3(1.,.75,1.),f*f)*(.35+.9*f*f+.35*s*f),1.);}'})
  function monta(){
    desmonta();geoG??=junta([[bola(4.2,0xe08aff,255,18),em()],[argola(5.6,.34,0xffd0ff,255,30),em(0,0,0,0,1,PI/2)]]);geoT??=junta([[tora(3.6,3.0,2.2,0x4a4456,40,12),em(0,-1.6,0)],[bola(2.7,0x8a3fd0,40,14),em(0,1.2,0)],[caixa(3.4,1.4,1.2,0xff4a3a,255),em(0,1.1,-2.2)],...[-1,1].flatMap(s=>[[forma(new T.CylinderGeometry(.42,.52,7,8).rotateX(PI/2),0x8d8799,60),em(s*1.25,1.5,-4.4)],[forma(new T.CylinderGeometry(.7,.7,1.2,8).rotateX(PI/2),0x2b2734,60),em(s*1.25,1.5,-8)]])])
    for(const p of GERADORES){const o=new T.Mesh(geoG,tinta.comum({nome:'Gerador'})),l=new T.Mesh(new T.SphereGeometry(6.6,18,12),luzG),g=new T.Group();g.add(o,l);g.position.set(...p);grupo.add(g);coisas.push({tipo:'gerador',nome:'Gerador',p:V(...p),v:ZERO,r:8,hp:34,hpMax:34,g,gira:o,claro:0,mat:o.material,D:{r:8}})}
    for(const p of TORRES){const o=new T.Mesh(geoT,tinta.comum({nome:'Torre'}));o.position.set(...p);grupo.add(o);coisas.push({tipo:'torre',nome:'Canhão',p:V(p[0],p[1]+1,p[2]),v:ZERO,r:5.5,hp:20,hpMax:20,g:o,claro:0,mat:o.material,fogo:{n:0,t:sorte(1,4)},D:{r:5.5}})}
    // The skin: seen where it is looked along, and where something met it.
    pele=new T.Mesh(new T.IcosahedronGeometry(ESCUDO,leve?6:12),new T.ShaderMaterial({name:'Escudo',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:u.time,forca:{value:1},bate:{value:new T.Vector4(0,0,0,9)}},
      vertexShader:'varying vec3 n,w,o;void main(){o=normalize(position);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=o;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:'uniform float time,forca;uniform vec4 bate;varying vec3 n,w,o;void main(){vec3 v=normalize(cameraPosition-w);float f=1.-abs(dot(normalize(n),v)),l=sin(o.x*46.)*sin(o.y*46.)*sin(o.z*46.),h=smoothstep(.0,.10,abs(l)),d=distance(o,bate.xyz),r=smoothstep(.10,.0,abs(d-bate.w*.9))*exp(-bate.w*3.4),p=.5+.5*sin(o.y*9.-time*1.6);vec3 c=mix(vec3(.55,.12,1.),vec3(1.,.45,.75),f);gl_FragColor=vec4(c*(f*f*f*f*.30+.012+(1.-h)*(.045+.12*f)*(.5+.6*p)+r*.55+exp(-d*d*420.)*exp(-bate.w*5.)*.8)*min(forca,1.4),1.);}'}));pele.position.set(0,-10,0);pele.renderOrder=20;pele.frustumCulled=false;pele.name='Escudo';pele.forca=1;grupo.add(pele)
  }
  function desmonta(){for(const o of coisas){o.g.removeFromParent();o.mat.dispose()}coisas=[];if(pele){pele.removeFromParent();pele.geometry.dispose();pele.material.dispose();pele=null}}
  const geradores=()=>coisas.filter(o=>o.tipo==='gerador'&&o.hp>0)
  function parados(dt){
    for(const o of coisas){
      o.claro=max(0,o.claro-dt*7);o.mat.uniforms.claro.value=o.claro*.8;if(o.hp<=0)continue;if(o.tipo==='gerador'){o.gira.rotation.set(t*.7,t*1.3,0);continue}
      d.subVectors(nave.p,o.p);const L=d.length(),w=atan2(-d.x,-d.z);o.g.rotation.y+=clamp(atan2(sin(w-o.g.rotation.y),cos(w-o.g.rotation.y)),-1.4*dt,1.4*dt);const F=o.fogo;F.t-=dt;if(espelho||eu.calado||eu.modo==='pe'||L>560||F.t>0||nave.p.y<-4||caiu)continue
      if(F.n<=0)F.n=3;a.set(0,1.5,-8.6).applyAxisAngle(Y,o.g.rotation.y).add(o.p);atiraMau(o,EU,{v:195,dano:3.6,erra:.05},L,a.clone());F.n--;F.t=F.n>0?.2:sorte(3.2,5.6)
    }
    if(pele){const k=pele.material.uniforms,g=geradores().length;k.bate.value.w+=dt;pele.forca+=((g?.45+.14*g:0)-pele.forca)*(1-exp(-dt*3));k.forca.value=pele.forca*(g&&g<4&&sin(t*31)*sin(t*7.3)>.86?.3:1);pele.visible=pele.forca>.02}
  }
  // Whether the skin stands between `p` and `q`: where, in `out`.
  function naPele(p,q,out){
    if(!pele||!geradores().length)return false;a.copy(p).sub(pele.position);b.copy(q).sub(pele.position);const A=a.length(),B=b.length();if(A<ESCUDO||B>=ESCUDO){if(A>=ESCUDO||B<ESCUDO)return false;return false}const k=(A-ESCUDO)/max(.001,A-B);out.copy(p).lerp(q,k);return true
  }
  const bateu=p=>{const k=pele.material.uniforms.bate.value;a.copy(p).sub(pele.position).normalize();k.set(a.x,a.y,a.z,0)}

  // --- The great ship ---------------------------------------------------------------------------------------------------
  let geoE=null,geoL=null
  function grande(){
    geoE??=geoEncouracado();geoL??=bola(1,0xff8a3a,255,14);const g=new T.Group(),casco=new T.Mesh(geoE,tinta.comum({nome:'Encouraçado'}));g.add(casco);grupo.add(g)
    const f={D:{r:26,v:26,vira:.16,nome:'Encouraçado Sucata',tiro:{}},tipo:'encouracado',id:'f'+(++conta),p:V(-1500,90,-900),v:V(),q:new T.Quaternion(),frente:V(0,0,-1),hp:1e9,hpMax:1e9,ato:'ronda',t:0,claro:0,rola:0,w:atan2(-1500,-900),malhas:[g],g,casco,alvo:EU,brabo:false,size:1,mode:'voa',solta:9}
    f.partes=PARTES.map(o=>{const l=new T.Mesh(geoL,tinta.comum({nome:'Parte'}));l.position.set(...o.em);l.scale.setScalar(o.r*(o.tipo==='motor'?.8:.42));l.material.uniforms.tom?.value.set(1,1,1);g.add(l);return {...o,f,off:V(...o.em),p:V(),v:f.v,hpMax:o.hp,hp:o.hp,g:l,mat:l.material,claro:0,fogo:{n:0,t:sorte(2,5)},D:{r:o.r},presa:o.tipo==='boca'}});chefao=f;maus.push(f);return f
  }
  const resta=(f,x)=>f.partes.filter(o=>o.tipo===x&&o.hp>0)
  function ageGrande(f,dt){
    f.t+=dt;const motores=resta(f,'motor').length;f.claro=max(0,f.claro-dt*7);f.casco.material.uniforms.claro.value=f.claro*.5
    if(f.morre!=null){f.morre+=dt;f.v.multiplyScalar(exp(-dt));f.p.addScaledVector(f.v,dt);f.q.multiply(q1.setFromAxisAngle(a.set(.2,.1,1).normalize(),dt*.10));if((f.proximo=(f.proximo??0)-dt)<=0&&f.morre<4.4){f.proximo=leve?.4:.2;c.set((random()-.5)*40,(random()-.5)*26,(random()-.5)*150).applyQuaternion(f.q).add(f.p);estoura(c.clone(),1.1+random(),{palavra:random()<.3})}
      if(f.morre>4.6){for(let i=0;i<(leve?2:5);i++){c.set((random()-.5)*50,(random()-.5)*30,(random()-.5)*120).applyQuaternion(f.q).add(f.p);estoura(c.clone(),3+2*random(),{palavra:!i})}clareia(.8);some(f);if(mi)mi.venceu=true}return}
    // Round the port, slowly, as long as it has anything to go by; then it can only turn to face them.
    if(motores){f.w+=dt*f.D.v*(motores/3*.6+.4)/680;a.set(sin(f.w)*680,70+30*sin(f.w*2),cos(f.w)*680);d.subVectors(a,f.p);const l=d.length();vira(f,d.divideScalar(l||1),dt);f.v.lerp(b.copy(f.frente).multiplyScalar(f.D.v*(l>400?3:1)),1-exp(-dt*.8))}
    else{d.subVectors(nave.p,f.p).normalize();vira(f,d,dt,1.5);f.v.multiplyScalar(exp(-dt*.7))}
    f.p.addScaledVector(f.v,dt);for(const o of f.partes){o.p.copy(o.off).applyQuaternion(f.q).add(f.p);o.claro=max(0,o.claro-dt*7);o.mat.uniforms.claro.value=max(o.claro*.8,0);if(o.tipo==='boca')o.presa=motores>0;o.g.visible=o.hp>0&&!o.presa;if(o.hp<=0&&random()<dt*(leve?2:7))po.solta(o.p,a.set(random()-.5,random(),random()-.5).multiplyScalar(9),4,1.4,0x5a5060)
      if(o.hp<=0||o.tipo==='motor'||eu.calado||eu.modo==='pe')continue;const L=o.p.distanceTo(nave.p),F=o.fogo;F.t-=dt;if(L>640||F.t>0||o.presa)continue
      if(o.tipo==='canhao'){d.copy(o.off).setZ(0).normalize().applyQuaternion(f.q);if(d.dot(c.subVectors(nave.p,o.p).normalize())<-.1){F.t=.5;continue}if(F.n<=0)F.n=3;atiraMau(o,EU,{v:195,dano:4,erra:.05},L,o.p.clone());F.n--;F.t=F.n>0?.24:sorte(2.8,4.8)}
      else{for(let i=-2;i<=2;i++){b.subVectors(nave.p,o.p).normalize();c.set(1,0,0).applyQuaternion(f.q);b.addScaledVector(c,i*.09).normalize();lanca(3,o.p,b.multiplyScalar(120),{t:7,cor:0xffa030,larg:2.4,longo:3.6,dano:9,de:'mau',raio:2.6})}som('laserMau');F.t=sorte(2.4,3.4)}
    }
    f.solta-=dt;if(f.solta<=0){f.solta=motores?15:11;const vivos=maus.length-1;if(vivos<(leve?2:3)){c.set(0,-14,10).applyQuaternion(f.q).add(f.p);const o=nasce('ferrao',c);o.ato='entra'}}
  }

  // --- What meets what ----------------------------------------------------------------------------------------------------
  function fere(o,dano,p){
    if(o.hp<=0||o.presa)return;if(espelho){o.claro=1;if(p)faisca(p,0xffe9b0,1.1);soa('acerto');return}o.hp-=dano;o.claro=1;semNada=0;if(p)faisca(p,0xffe9b0,1.1);som('acerto');if(o.hp>0)return
    if(o.f){estoura(o.p,1.7);if(o.tipo==='boca'){o.f.morre=0;painel.diz('Afasta! Ele vai explodir!',2.4);for(const x of [...maus])if(!x.partes)x.foge=true}else if(o.tipo==='motor'&&!resta(o.f,'motor').length){painel.letreiro('Parou!','A boca abriu: atira lá dentro!',2.8);som('alerta')}return}
    if(o.tipo==='gerador'){estoura(o.p,2.2);o.g.visible=false;bateu(o.p);const g=geradores().length;if(g)painel.diz(g>1?'Faltam '+g+' geradores!':'Falta um!',2);else{som('quebra');som('teleporte');clareia(.35);pele.forca=2.2;painel.letreiro('O escudo caiu!','Agora dá pra pousar',3)}return}
    if(o.tipo==='torre'){estoura(o.p,1.3);o.g.visible=false;return}
    estoura(o.p,o.D.r/9);if(!caiu)escudo=min(100,escudo+12);guardado.naves=(guardado.naves??0)+1;if(mi)mi.caiu=(mi.caiu??0)+1;some(o)
  }
  let semNada=0
  // `o` goes from `p` to `q`: whether it met anything.
  function acerta(o,p,q){
    if(o.de==='nave'){
      if(naPele(p,q,c)){const at=c.clone();bateu(at);faisca(at,0xe08aff,1.6);if(!espelho&&t-avisouEscudo>9){avisouEscudo=t;painel.diz('O escudo segura tudo! Derrube os geradores nas pontas.',3)}return true}
      const lista=[...maus.flatMap(f=>f.partes?f.morre!=null?[]:[...f.partes.filter(x=>x.hp>0&&!x.presa),f]:[f]),...coisas.filter(x=>x.hp>0)];const L=a.subVectors(q,p).lengthSq()||1
      for(const f of lista){const k=clamp(b.subVectors(f.p,p).dot(a)/L,0,1);c.copy(p).addScaledVector(a,k);const g=c.distanceTo(f.p);if(f.partes){
          // (The hull of the great one: it takes no notice.)
          d.copy(c).sub(f.p).applyQuaternion(q1.copy(f.q).invert());if(abs(d.x)<15&&abs(d.y)<15&&abs(d.z)<78){f.claro=.35;faisca(c.clone(),0xd0d0ff,1.1);return true}continue}
        if(g<(f.D.r??6)+o.raio){fere(f,o.dano,c.clone());return true}}
    }else if(o.de==='mau'){
      a.subVectors(q,p);const L=a.lengthSq()||1,k=clamp(b.subVectors(nave.p,p).dot(a)/L,0,1);c.copy(p).addScaledVector(a,k);if(eu.modo!=='pe'&&c.distanceTo(nave.p)<EU.r+o.raio){apanha(o.dano);faisca(c.clone(),0xff9ab0,1.3);return true}
      if(amigo){const k2=clamp(b.subVectors(amigo.p,p).dot(a)/L,0,1);c.copy(p).addScaledVector(a,k2);if(c.distanceTo(amigo.p)<amigo.r+o.raio){amigo.hp-=o.dano*(grandona()?.42:.7);amigo.claro=1;faisca(c.clone(),0xff9ab0,1.3);return true}}
    }
    const E=est();if(E&&min(p.length(),q.length())<460){const k=estac.raio(E,p,q);if(k<1){c.copy(p).lerp(q,k);if(o.dano>=12&&mi?.porto!=null&&o.de==='mau'){mi.porto=max(0,mi.porto-o.dano*.55);estoura(c.clone(),1.5,{palavra:false})}else faisca(c.clone(),o.cor,1.2);return true}}
    return false
  }
  // Theirs has a skin of its own, that comes back when it is left alone. Nobody is lost: it is towed home.
  function apanha(k){
    if(caiu||eu.calado||espelho)return;if(eu.minha?.qual==='capivara')k/=max(1.1,2.6-(mi?.p?.tipo==='cerco'?max(0,mi.onda-4)*.12:0));else k/=eu.casca??1;semDano=0;escudo=max(0,escudo-k);eu.abala(.35+k*.05);som('dano');sente(k>8);eu.machuca?.();if(escudo<=0){caiu=true;estoura(nave.p.clone(),1.4,{palavra:false});tombo=0;painel.letreiro('Nave avariada!','O guincho do porto já vem',2.4)}else if(escudo<30&&t-tremeu>6){tremeu=t;painel.diz('Escudo no fim! Fuja um pouco que ele volta.',2.4);som('alerta')}
  }

  // --- Their aim ----------------------------------------------------------------------------------------------------------
  // Whoever is nearest to where the nose points: his is where the bolts are sent, a little ahead of him.
  const alvosTodos=()=>[...maus.flatMap(f=>f.partes?f.morre!=null?[]:f.partes.filter(o=>o.hp>0&&!o.presa):[f]),...coisas.filter(o=>o.hp>0&&(o.tipo==='gerador'||!geradores().length))]
  function procura(de=nave.p,frente=nave.frente,ate=1100){
    let m=null,best=.935;for(const f of alvosTodos()){d.subVectors(f.p,de);const L=d.length();if(L>ate)continue;const k=d.dot(frente)/L-L*1.6e-5+(f===mira?.006:0)+(f.tipo==='torre'?-.006:0);if(k>best){best=k;m=f}}return m
  }
  function atira(de,frente,{dano=3,v=640,cor=0x7fe8ff,larg=.34,longo=9,alvo=undefined,tipo=0,de:vem=-1}={}){
    const f=alvo===undefined?mira:alvo,solto=eu.modo==='espaco';b.copy(frente);if(f&&f.hp>0){
      // Where he will be when it gets there: the bolt goes along with whoever shot it, out in the open.
      d.subVectors(f.p,de);n.copy(f.v);if(solto)n.sub(nave.v);const qa=n.lengthSq()-v*v,qb=2*d.dot(n),qc=d.lengthSq(),D_=qb*qb-4*qa*qc,s=qa<0&&D_>0?clamp((-qb-sqrt(D_))/(2*qa),0,1.7):d.length()/v;d.addScaledVector(n,s).normalize();if(d.dot(frente)>.90)b.copy(d)}
    lanca(tipo,de,b.multiplyScalar(v).addScaledVector(eu.modo==='espaco'?nave.v:ZERO,1),{t:1.7,cor,larg,longo,dano,de:'nave',raio:f&&f.hp>0?7:2.4,vai:eu.modo==='espaco'?nave.v.clone():null},vem)
  }

  // --- Missions, and what comes by chance ---------------------------------------------------------------------------------------
  const brigando=()=>maus.length>0||!!(mi&&mi.p&&/ondas|escolta|geradores|chefao|cerco|torres/.test(mi.p.tipo)&&mi.solto)
  // (`pula`: so many of its steps are done already.)
  function comeca(m,{nome=null,mundo='porto',pula=0}={}){larga();mi={m,n:pula-1,t:0,nome,mundo};painel.letreiro('Missão',m.nome,2.6);som('missao');segue()}
  function segue(){if(!mi)return;mi.n++;const p=mi.m.passos[mi.n];if(!p)return termina();Object.assign(mi,{p,t:0,onda:-1,espera:0,solto:false,total:0,caiu:0,venceu:false,porto:p.protege?100:null});if(mi.n)som('passo')}
  function termina(){
    const x=mi;solta();mi=null;if(x.m.libera)eu.libera?.(x.m.libera);painel.objetivo('','');anota('f',x.mundo,x.m.id,x.m.vale??4);ganha(x.mundo,x.m.id,x.m.vale??4);if(x.m.fim)setTimeout(()=>eu.fala?.(x.nome??'Rádio',x.m.fim),2200)
  }
  // What it is worth, to whoever was there: each of a crew keeps their own count (tripulacao.js).
  function ganha(mundo,id,vale){const f=guardado.feitas[mundo]??={},k=f[id]?1:vale;f[id]=(f[id]??0)+1;guardado.estrelas+=k;guarda();bolso.fez(`cosmos:${vale}:${mundo}:${id}`);soa('venceu');papel.letreiro('Missão cumprida!','+'+k+(k>1?' estrelas':' estrela')+' · total '+guardado.estrelas,4)}
  function aguentou(n){guardado.cerco=max(guardado.cerco??0,n-1);guardado.estrelas+=min(10,n);guarda();if(n>1)bolso.fez('onda',n-1);soa('venceu');papel.letreiro('Fim do cerco!','Vocês chegaram na onda '+n+' · +'+min(10,n)+' estrelas',4.4)}
  function solta(){for(const f of [...maus])some(f);if(amigo){if(amigo.passo)eu.cadetes?.desembarca();amigo.s.g.removeFromParent();amigo.s.solta();amigo=null}for(let i=bolas.lista.length-1;i>=0;i--)if(bolas.lista[i].de==='mau')bolas.lista.splice(i,1);const E=daqui();if(E)E.alarme=false}
  function larga(){if(!mi)return;solta();mi=null;painel.objetivo('','')}
  function recomeca(){if(!mi)return;if(mi.p?.tipo==='cerco'){const n=mi.onda;solta();mi=null;painel.objetivo('','');anota('c',n);aguentou(n);return}solta();mi.n=-1;segue()}
  // So many at once, and the rest when there is room for them.
  // (The great ship has guns enough for more of them.)
  const grandona=()=>eu.minha?.qual==='capivara',limite=()=>(leve?3:5)+(grandona()?leve?1:2:0),soma=o=>Object.values(o).reduce((x,y)=>x+y,0),turma=(o,k0=1.5)=>grandona()?Object.fromEntries(Object.entries(o).map(([k,q])=>[k,k==='barril'?q:Math.ceil(q*(k0+.35*max(0,(mi?mi.gente??=eu.gente??1:1)-1)))])):o,enfila=o=>Object.entries(o).flatMap(([k,q])=>Array(q).fill(k))
  function manda(fila,alvos,braveza=0,mais=0){while(fila.length&&maus.filter(f=>!f.partes).length<limite()+mais){const k=fila.shift(),A=alvos[floor(random()*alvos.length)],f=nasce(k,longe(MAUS[k].bomba?EU:A,MAUS[k].bomba?900:620,MAUS[k].bomba?1100:860),{alvo:A,brabo:random()<braveza});f.ato=MAUS[k].bomba?'vem':'entra'}}
  const PORTO={p:V(0,6,0),v:ZERO,r:70,frente:null}
  function passoMissao(dt){
    if(!mi||espelho)return;const p=mi.p,voa=eu.modo!=='pe'&&eu.fase==='voo',m=mi.m;mi.t+=dt
    if(p.tipo==='voa'){painel.objetivo(m.nome,grandona()?'Alguém no leme! Solte as amarras':p.texto??'Entre na nave e decole');if(voa)segue();return}
    if(p.tipo==='vai'){
      // To a station, wherever they are now.
      const E=estac.acha(p.onde);E.sumiu=false;painel.objetivo(m.nome,p.texto);if(est()?.id===p.onde&&eu.modo!=='pe')segue();return}
    if(p.tipo==='ondas'){
      const total=mi.total||p.ondas.reduce((s,o)=>s+soma(turma(o)),0);if(!mi.solto){if(!voa){painel.objetivo(m.nome,grandona()?'Alguém no leme! Solte as amarras':'Entre na nave e decole');return}mi.solto=true;mi.total=total;mi.fila=[];mi.espera=1.6;mi.caiu=0;const E=daqui();if(E&&p.protege)E.alarme=true}
      if(!mi.fila.length&&!maus.length&&mi.onda<p.ondas.length){if((mi.espera-=dt)<=0){mi.onda++;const o=p.ondas[mi.onda];if(!o)return segue();mi.fila=enfila(turma(o));mi.espera=2.2;som('alerta');painel.letreiro(p.ondas.length>1?'Onda '+(mi.onda+1)+' de '+p.ondas.length:'Piratas!',o.barril?'Olha o Barrilzão: é ele que joga bomba!':'Eles vêm pela frente!',2.2)}}
      if(p.protege){for(const f of maus)if(f.D.bomba&&f.alvo!==PORTO){f.alvo=PORTO}}manda(mi.fila,p.protege&&!leve?[EU,EU,EU]:[EU])
      painel.objetivo(m.nome,p.nome+' '+mi.caiu+'/'+total+(mi.porto!=null?(mi.mundo==='ninho'?' · Base ':' · Porto ')+round(mi.porto)+'%':''),mi.caiu/total);if(mi.porto<=0&&mi.porto!=null){som('dano');painel.diz(mi.mundo==='ninho'?'A base levou muita bomba! Vamos de novo.':'O porto levou muita bomba! Vamos de novo.',3);solta();mi.n--;segue()}return
    }
    if(p.tipo==='escolta'){
      if(!mi.solto){if(!voa){painel.objetivo(m.nome,grandona()?'Alguém no leme! Solte as amarras':'Entre na nave e decole');return}mi.solto=true;const s=frota.faz(p.casco??'cargueiro',p.cores??'feira',{propria:true});amigo={s,p:V(-30,26,-232),v:V(),q:new T.Quaternion(),frente:V(),r:17,hp:100,claro:0,nome:p.nomeNave,D:{vira:.25,r:17},rola:0};a.set(...p.rumo).normalize();aponta(amigo,a);amigo.rumo=a.clone();s.forca.value=.9;grupo.add(s.g);mi.fila=[];mi.onda=0;mi.andou=0;painel.diz(p.nomeNave+' saiu. Fica pertinho!',3);const E=daqui();if(E)E.alarme=true}
      const A=amigo,f=mi.andou/p.longe;A.v.lerp(b.copy(A.rumo).multiplyScalar(p.v??44),1-exp(-dt*.5));A.p.addScaledVector(A.v,dt);mi.andou+=A.v.length()*dt;A.claro=max(0,A.claro-dt*7)
      while(mi.onda<p.ondas.length&&f>p.ondas[mi.onda][0]){const o=p.ondas[mi.onda++][1];mi.fila.push(...enfila(turma(o,1.1)));som('alerta');painel.letreiro('Piratas!','Protege o '+p.nomeNave+'!',2)}
      manda(mi.fila,[A,A,EU]);painel.objetivo(m.nome,p.nomeNave+' '+max(0,round(A.hp))+'%'+(maus.length?' · Piratas '+(maus.length+mi.fila.length):''),min(1,f))
      if(A.hp<=0){estoura(A.p,2.6);painel.diz('Perdemos a carga! Vamos de novo.',3);solta();mi.n--;segue();return}
      if(f>=1&&!mi.fila.length&&!maus.length){mi.some=(mi.some??0)+dt;A.v.addScaledVector(A.rumo,dt*900*mi.some);A.s.forca.value=2.4;if(mi.some>1.3){mi.some=0;som('carga');pop(A.p,'VUUUSH!',3);solta();segue()}}else if(f>=1)A.v.multiplyScalar(exp(-dt*3));return
    }
    // Somebody adrift: found, held by the beam of the ship, and brought home (resgate.js).
    if(p.tipo==='reboca'){
      if(est()?.id!=='porto'){if(amigo){solta();mi.solto=false}painel.objetivo(m.nome,'Volte pro Porto Estrela');return}
      if(!mi.solto){mi.solto=true;amigo=capsula({tinta,u,em:p.em});amigo.nome=p.nomeNave;grupo.add(amigo.s.g,amigo.raio);som('radio');painel.letreiro(p.nomeNave,'Siga a marca verde e chegue bem pertinho!',3);eu.cadetes?.embarca(amigo)}
      const A=amigo,r=A.passo(dt,voa?nave:null),d=A.fase==='solta'?A.d-PEGA:A.d
      if(r==='pegou'){som('carga');som('descobre');eu.abala(.5);pop(A.p,'ENGANCHOU!',1.5);painel.diz('Noah: “Achou! Achou! Eu sabia que vinha alguém!”',3.6);mi.disse=0}
      else if(r==='porto'){som('teleporte');painel.diz('O raio do porto pegou a cápsula!',2.8)}
      else if(r==='chegou'){som('pousou');return segue()}
      if(A.fase==='presa'){const k=1-(A.d-ENTREGA)/max(1,A.longe-ENTREGA);if(!mi.disse&&k>.35){mi.disse=1;painel.diz('Noah: “Uhuuu! Parece montanha-russa!”',2.8)}else if(mi.disse===1&&k>.74){mi.disse=2;painel.diz('Noah: “Tô vendo o Jeremy daqui! Ele tá pulando!”',3)}}
      painel.objetivo(m.nome,!voa&&A.fase!=='entrega'?'Entre na nave e decole':A.fase==='solta'?'Chegue pertinho da cápsula · '+max(0,round(d/10)*10)+' m':A.fase==='presa'?'Leve o Noah pro porto · '+max(0,round((d-ENTREGA)/10)*10)+' m':'Quase em casa!',A.fase==='solta'?.45*max(0,1-d/1500):A.fase==='presa'?.45+.45*max(0,1-(d-ENTREGA)/max(1,A.longe-ENTREGA)):.95);return
    }
    // Wave upon wave, until they have had enough.
    if(p.tipo==='cerco'){
      if(!mi.solto){if(!voa){painel.objetivo(m.nome,grandona()?'Alguém no leme! Solte as amarras':'Entre na nave e decole');return}mi.solto=true;mi.fila=[];mi.onda=0;mi.espera=1.8;const E=daqui();if(E)E.alarme=true}
      if(!mi.fila.length&&!maus.length&&(mi.espera-=dt)<=0){const n=++mi.onda;mi.espera=2.6;mi.fila=enfila({ferrao:1+n,cacador:floor(n/2),martelao:floor(n/3)}).sort(()=>random()-.5);escudo=min(100,escudo+20);som('alerta');painel.letreiro('Onda '+n,n%5===0?'Essa vai ser braba!':n===1?'Lá vem eles!':'Mais gente chegando!',2);if(n>1){guardado.cerco=max(guardado.cerco??0,n-1);guarda()}}
      manda(mi.fila,[EU],mi.onda>5?mi.onda*.08:0,min(leve?2:6,floor(mi.onda/3)));painel.objetivo(m.nome,'Onda '+mi.onda+' · Piratas '+(maus.length+mi.fila.length)+' · Recorde '+(guardado.cerco??0));return
    }
    if(p.tipo==='torres'){
      const l=coisas.filter(o=>o.tipo==='torre'),v=l.filter(o=>o.hp>0).length;if(est()?.id!=='forte'||!l.length){painel.objetivo(m.nome,'Voe até a Fortaleza');return}mi.solto=true;painel.objetivo(m.nome,p.nome+' '+(l.length-v)+'/'+l.length,(l.length-v)/l.length);if(!v){painel.diz('Afasta! Vai explodir!',2.4);return segue()}return
    }
    if(p.tipo==='geradores'){
      if(est()?.id!=='forte'||eu.modo==='pe'){painel.objetivo(m.nome,'Voe até a Fortaleza');return}if(!coisas.length)monta();mi.solto=true;const g=geradores().length;painel.objetivo(m.nome,'Geradores do escudo '+(4-g)+'/4',(4-g)/4)
      if(!g){for(const f of maus)f.foge=true;return segue()}mi.espera-=dt;if(mi.espera<=0&&maus.length<(leve?2:3)){mi.espera=maus.length?7:5;const f=nasce(random()<.7?'ferrao':'cacador',c.set((random()-.5)*60,30,-20).clone());f.ato='entra'}return
    }
    if(p.tipo==='pousa'){painel.objetivo(m.nome,eu.modo==='pe'?p.texto:'O escudo caiu: pouse na Fortaleza!');if(eu.modo==='pe'&&est()?.id===p.onde){const x=mi;mi.p={tipo:'dentro'};eu.aPe(p.missao,()=>{if(mi===x)segue();else{mi=x;segue()}})}return}
    // (Left by the way they came, before it was done: it is all still to do.)
    if(p.tipo==='dentro'){if(!eu.missaoAPe&&eu.modo!=='pe'){mi.n--;segue()}return}
    if(p.tipo==='explode'){
      const E=estac.acha(p.onde),k=mi.t;painel.objetivo(m.nome,'Olha pra trás!');if((mi.espera-=dt)<=0&&k<3.4){mi.espera=leve?.34:.17;a.set((random()-.5)*190,(random()-.7)*150,(random()-.5)*190);if(est()?.id!==p.onde)a.applyQuaternion(E.q).add(E.onde);estoura(a.clone(),2+2.6*random(),{palavra:random()<.35})}
      if(k>3.5){clareia(1);som('pulso');for(let i=0;i<(leve?3:8);i++){a.set((random()-.5)*150,(random()-.6)*120,(random()-.5)*150);if(est()?.id!==p.onde)a.applyQuaternion(E.q).add(E.onde);estoura(a.clone(),5+4*random(),{palavra:!i})}eu.sumiu(p.onde);segue()}return
    }
    if(p.tipo==='chefao'){
      if(!mi.solto){if(!voa){painel.objetivo(m.nome,grandona()?'Alguém no leme! Solte as amarras':'Entre na nave e decole');return}mi.solto=true;grande();som('alerta');painel.letreiro('Encouraçado Sucata','Quebre os três motores!',3.2);const E=daqui();if(E)E.alarme=true}
      if(mi.venceu)return segue();const f=chefao;if(!f)return;const M=resta(f,'motor').length,B=f.partes.find(o=>o.tipo==='boca');painel.objetivo(m.nome,f.morre!=null?'Afasta!':M?'Motores '+(3-M)+'/3':'Atire dentro da boca!',f.morre!=null?1:M?(3-M)/3:1-max(0,B.hp/B.hpMax))
    }
  }
  // Out among the worlds, once in a while: somebody asks for help, or somebody means no good. Nobody has to.
  function acaso(dt){
    if(espelho)return
    // Who dawdles out here is found. Most times they come whether asked or not (`vem`), unless run from
    // in time; now and then it is only the radio, and may be let be.
    if(oferta){oferta.t-=dt;if(oferta.t<=0){const o=oferta;oferta=null;calmo=o.vem?150:60;if(o.vem)embosca();else painel.diz('Foram embora.',1.6)}return}
    if(mi||maus.length||eu.modo!=='espaco'||eu.calado||!eu.podeAcaso?.())return;if((calmo-=dt)>0)return;calmo=22;if(random()<.4)return
    oferta=random()<.75?{t:10,vem:true,titulo:'Piratas!',texto:'A turma do Doutor Sucata achou você. Eles atacam já, já!',vai(){oferta=null;calmo=150;embosca()},nao(){oferta=null;calmo=110;painel.diz('Ufa! Despistou os piratas.',1.8)}}
      :{t:10,titulo:'Rádio',texto:random()<.5?'Piratas do Doutor Sucata na frente!':'Socorro! Os piratas tão atrás de mim!',vai(){oferta=null;calmo=150;embosca()},nao(){oferta=null;calmo=90;painel.diz('Beleza, segue o voo.',1.6)}};som('radio');som('alerta')
  }
  function embosca(){
    cima.copy(eu.acima??Y);nave.rapido=min(nave.rapido,90);nave.v.setLength(min(nave.v.length(),90));comeca({id:'emboscada',nome:'Emboscada',vale:2,passos:[{tipo:'ondas',nome:'Piratas',ondas:leve?[{ferrao:2},{cacador:2}]:[{ferrao:3},{ferrao:1,cacador:2}]}]},{mundo:'espaco'})
  }

  // --- As it is on another phone ------------------------------------------------------------------------------------------
  const TIPOS_=Object.keys(MAUS),d1=x=>round(x*10)/10,d3=x=>round(x*1000)/1000,quat=q=>[d3(q.x),d3(q.y),d3(q.z),d3(q.w)],lugar=p=>[d1(p.x),d1(p.y),d1(p.z)]
  // All of it there is to tell, in little.
  const foto=()=>({e:round(escudo),c:caiu?1:0,g:brigando()?1:0,j:mi||dito[1]?dito:0,i:mi?mi.m.nome:0,u:mi?.p?.onde??0,z:estac.lista.filter(E=>E.sumiu).map(E=>E.id),m:maus.filter(f=>!f.partes).map(f=>[+f.id.slice(1),TIPOS_.indexOf(f.tipo),...lugar(f.p),...quat(f.q),round(100*f.hp/f.hpMax),f.ato==='vem'?0:1,f.brabo?1:0]),
    k:chefao?[...lugar(chefao.p),...quat(chefao.q),chefao.morre==null?-1:d1(chefao.morre),...chefao.partes.map(o=>max(0,round(100*o.hp/o.hpMax)))]:0,o:coisas.length?coisas.map(o=>max(0,round(100*o.hp/o.hpMax))):0,
    a:amigo?[...lugar(amigo.p),...quat(amigo.q),round(amigo.hp),amigo.nome]:0,b:novas.splice(0),d:diario.slice(-14)})
  // Where it was told to be, and how it goes from there, until there is news.
  function acompanha(f,dt){const r=f.rem;r.t+=dt;f.p.addScaledVector(r.v,dt);a.copy(r.p).addScaledVector(r.v,min(.5,r.t));const L=a.distanceTo(f.p);if(L>160)f.p.copy(a);else f.p.lerp(a,1-exp(-dt*11));f.v.copy(r.v);f.q.slerp(r.q,1-exp(-dt*11));f.frente?.set(0,0,-1).applyQuaternion(f.q);f.claro=max(0,f.claro-dt*7);if(f.partes)partesDe(f)}
  const novaDe=(f,x,y,z,qx,qy,qz,qw)=>{const r=f.rem;if(!r)f.rem={p:V(x,y,z),v:V(),q:new T.Quaternion(qx,qy,qz,qw),t:0};else{const dt=max(.03,min(.6,r.t));a.set(x,y,z);b.subVectors(a,r.p).divideScalar(dt);if(b.length()<900)r.v.lerp(b,.6);else r.v.set(0,0,0);r.p.copy(a);r.q.set(qx,qy,qz,qw);r.t=0}}
  function partesDe(f){for(const o of f.partes){o.p.copy(o.off).applyQuaternion(f.q).add(f.p);o.claro=max(0,o.claro-.1);o.mat.uniforms.claro.value=o.claro*.8;o.g.visible=o.hp>0&&!o.presa}}
  // `meu`: which of the seats is their own, whose bolts are here already.
  function espelha(s,meu=-1){
    if(!espelho){solta();mi=null;espelho=true;lido=-1}if(s.e<escudo-.6){semDano=0;eu.abala(.3+(escudo-s.e)*.05);soa('dano');eu.machuca?.();sente(false)}escudo=s.e;caiu=!!s.c;ativo=!!s.g
    if(s.j){dito=s.j;papel.objetivo(...s.j)}else if(dito[1]){dito=['','',null];papel.objetivo('','')}nomeDela=s.i||'';ondeDela=s.u||null
    // What was blown up there is gone here too.
    for(const E of estac.lista){const foi=!!s.z?.includes?.(E.id);if(foi!==!!E.sumiu){E.sumiu=foi;if(foi)E.volta=420}}
    const la=new Set();for(const [n,t_,x,y,z,qx,qy,qz,qw,h,p,br] of s.m??[]){const id='r'+n;la.add(id);let f=maus.find(o=>o.id===id);if(!f){f=nasce(TIPOS_[t_]??'ferrao',c.set(x,y,z).clone(),{brabo:!!br});f.id=id;f.q.set(qx,qy,qz,qw);f.rem=null}if(h<f.hp*100/f.hpMax-1)f.claro=1;f.hp=max(.01,h/100*f.hpMax);f.ato=p?'passa':'vem';novaDe(f,x,y,z,qx,qy,qz,qw)}
    for(const f of [...maus])if(!f.partes&&!la.has(f.id))some(f)
    if(s.k){const f=chefao??grande(),[x,y,z,qx,qy,qz,qw,mo,...h]=s.k;if(!f.rem){f.p.set(x,y,z);f.q.set(qx,qy,qz,qw)}novaDe(f,x,y,z,qx,qy,qz,qw);f.morre=mo<0?null:mo;f.partes.forEach((o,i)=>{if(h[i]<100*o.hp/o.hpMax-.5)o.claro=1;o.hp=h[i]/100*o.hpMax});const M=resta(f,'motor').length;for(const o of f.partes)if(o.tipo==='boca')o.presa=M>0}else if(chefao)some(chefao)
    if(s.o){if(coisas.length!==s.o.length)monta();coisas.forEach((o,i)=>{const h=s.o[i]/100*o.hpMax;if(h<o.hp-.4)o.claro=1;if(h<=0&&o.hp>0){o.g.visible=false;if(o.tipo==='gerador')bateu(o.p)}o.hp=h})}else if(coisas.length)desmonta()
    if(s.a){const [x,y,z,qx,qy,qz,qw,h,nome]=s.a;if(!amigo){const f=frota.faz('cargueiro','feira',{propria:true});amigo={s:f,p:V(x,y,z),v:V(),q:new T.Quaternion(qx,qy,qz,qw),frente:V(),rumo:V(0,0,-1),r:17,hp:h,claro:0,nome,D:{r:17},rola:0};grupo.add(f.g)}if(h<amigo.hp-.4)amigo.claro=1;amigo.hp=h;novaDe(amigo,x,y,z,qx,qy,qz,qw)}else if(amigo){amigo.s.g.removeFromParent();amigo.s.solta();amigo=null}
    for(const [t_,x,y,z,vx,vy,vz,de] of s.b??[])if((de!==meu||de<0)&&BALAS[t_]){bolas.solta(a.set(x,y,z),b.set(vx,vy,vz),{...BALAS[t_],dano:0,vai:eu.modo==='espaco'?nave.v.clone():null});if(t_>1&&a.distanceTo(nave.p)<700)soa('laserMau')}
    // What was said since: the first time, only from here on.
    const D=s.d??[],primeira=lido<0;for(const [n,q,...x] of D){if(n<=lido)continue;if(primeira&&q!=='l')continue;if(q==='l')papel.letreiro(...x);else if(q==='d')papel.diz(...x);else if(q==='s')soa(x[0]);else if(q==='f'){if(x.length===3&&x.every(o=>['string','number'].includes(typeof o)))ganha(String(x[0]).slice(0,16),String(x[1]).slice(0,16),clamp(+x[2]||1,1,10))}else if(q==='w')eu.clarao?.(clamp(+x[0]||0,0,1));else if(q==='c')aguentou(clamp(round(+x[0]||1),1,999));else if(q==='x'){estoura(c.set(x[0],x[1],x[2]).clone(),x[3],{palavra:!!x[4]})}}if(D.length)lido=max(lido,D.at(-1)[0]);else lido=max(lido,0)
  }
  let ativo=false,nomeDela='',ondeDela=null
  function reflete(v){if(v===espelho)return;solta();desmonta();mi=null;espelho=v;lido=-1;ativo=false;nomeDela='';if(!v)papel.objetivo('','')}

  // --- Every frame ---------------------------------------------------------------------------------------------------------------------
  function passo(dt){
    t+=dt;const O=origem();bolas.origem=po.origem=eu.modo==='espaco'?nave.p:null;if(eu.modo!=='espaco')cima.copy(Y)
    semDano+=dt;if(!espelho&&semDano>3&&escudo<100&&!caiu)escudo=min(100,escudo+24*dt)
    if(caiu&&dt>0){const era=tombo;tombo+=dt;if(random()<dt*(leve?9:26))po.solta(a.set(random()-.5,random()-.5,random()-.5).multiplyScalar(5).add(nave.p).clone(),b.set(random()-.5,random(),random()-.5).multiplyScalar(6),sorte(2,4),1.1,random()<.3?0xffa040:0x4a4456);if(tombo>1.7&&era<=1.7&&!espelho)eu.reboca()}else tombo=0
    if(dt>0){
      if(!espelho&&est()?.id!=='forte'&&coisas.length)desmonta();if(espelho&&amigo?.rem)acompanha(amigo,dt);parados(dt);if(espelho)for(const f of maus)acompanha(f,dt);else for(const f of [...maus]){if(f.foge){if(f.ato!=='passa')passa(f);f.p.addScaledVector(f.frente,dt*180);f.alvo=EU;if((f.vai=(f.vai??0)+dt)>5){some(f);continue}}f.partes?ageGrande(f,dt):age(f,dt)}
      // The skin keeps them out as well.
      if(pele&&geradores().length&&eu.modo==='perto'){a.copy(nave.p).sub(pele.position);const L=a.length(),r=ESCUDO+EU.r;if(L<r&&L>1){a.divideScalar(L);nave.p.addScaledVector(a,r-L);const k=nave.v.dot(a);if(k<0){nave.v.addScaledVector(a,-1.7*k);bateu(nave.p);if(k<-20){som('choque');eu.abala(.6)}}}}
      // Nor does anybody fly through the great one.
      if(chefao&&eu.modo!=='pe'){const f=chefao,r=EU.r;a.subVectors(nave.p,f.p).applyQuaternion(q1.copy(f.q).invert());const x=16+r-abs(a.x),y=17+r-abs(a.y),z=86+r-abs(a.z);if(x>0&&y>0&&z>0){n.set(0,0,0);if(x<=y&&x<=z)n.x=a.x<0?-1:1;else if(y<=z)n.y=a.y<0?-1:1;else n.z=a.z<0?-1:1;n.applyQuaternion(f.q);nave.p.addScaledVector(n,min(x,y,z));const k=nave.v.dot(n);if(k<0){nave.v.addScaledVector(n,-1.5*k);if(k<-24){som('tranco');eu.abala(.8)}}}}
      acaso(dt);passoMissao(dt);mira=maus.length||coisas.length?olhar?procura(olhar.p,olhar.f,1300):procura():null
    }
    // Drawn about the middle of the picture.
    for(const f of maus){if(f.partes){f.g.position.subVectors(f.p,O);f.g.quaternion.copy(f.q);continue}const s=f.s;s.g.position.subVectors(f.p,O);s.g.quaternion.copy(f.q).multiply(q1.setFromAxisAngle(a.set(0,0,1),f.rola));s.mat.uniforms.claro.value=f.claro*.85;s.forca.value=f.ato==='vem'?.8:1.3}
    if(amigo){amigo.desenha?.(O,eu.fase==='voo'&&eu.modo!=='pe'?nave:null,eu.minha?.L??10);amigo.s.g.position.subVectors(amigo.p,O);amigo.s.g.quaternion.copy(amigo.q);amigo.s.mat.uniforms.claro.value=amigo.claro*.7}
    for(const s of pops){s.t+=dt/.95;const k=s.t;s.g.visible=k<1;if(k>=1)continue;s.g.position.subVectors(s.p,O);const e=s.k*(k<.16?.5+k/.16*.75:1.25-.25*min(1,(k-.16)/.14))*7;s.g.scale.set(e*2.67,e,1);s.g.material.opacity=k<.7?1:(1-k)/.3}
  }
  return {calma(s=130){calmo=max(calmo,s);oferta=null},olha(p,f){olhar=p?{p,f}:null},get alvos(){return maus.length||coisas.length?alvosTodos():[]},passo,atira,acerta,comeca,larga,recomeca,procura,apanha,get mira(){return mira},get atual(){return espelho?nomeDela?{m:{nome:nomeDela},p:{onde:ondeDela}}:null:mi},get brigando(){return espelho?ativo:brigando()},foto,espelha,reflete,get espelho(){return espelho},get nome(){return espelho?nomeDela:mi?.m.nome??''},get perigo(){return maus.length>0},get escudo(){return escudo},get oferta(){return oferta},get maus(){return maus},get coisas(){return coisas},get amigo(){return amigo},get chefao(){return chefao},get pele(){return pele},MAUS,nasce,estoura,embosca,desmonta,
    // Whether they may come down here: not onto a fortress with its skin on, nor in the middle of a fight.
    get podePousar(){return !(pele&&geradores().length)&&!((brigando()||maus.some(f=>!f.foge))&&est()?.id!=='forte')},
    get frase(){return pele&&geradores().length?'Derrube os geradores primeiro!':'Agora não: tem pirata na área!'},
    pronta(f){frota=f},
    // Towed home, whole again.
    conserta(){escudo=100;caiu=false;semDano=99;tombo=0},get caiu(){return caiu},
    // From one way of telling where things are to the other (index.js): `muda(p)` moves a place, `gira` what goes with it.
    converte(muda,gira){for(const f of maus){muda(f.p);f.v.applyQuaternion(gira);f.q.premultiply(gira);f.frente.set(0,0,-1).applyQuaternion(f.q)}if(amigo){muda(amigo.p);amigo.v.applyQuaternion(gira);amigo.rumo.applyQuaternion(gira);amigo.q.premultiply(gira)}bolas.lista.length=0},
    // For the marks over the picture (painel.js).
    marcas(poe){
      const O=origem(),l=maus.flatMap(f=>f.partes?[]:[[f.p.distanceTo(nave.p),f]]).sort((x,y)=>x[0]-y[0]).slice(0,6);for(const [L,f] of l)poe(f.id,f===mira?f.D.nome:'','nave','#ff5a4a',a.subVectors(f.p,O).addScaledVector(cima,f.D.r*.8),L,{mal:true,sobre:true,alvo:f===mira,vida:f===mira?f.hp/f.hpMax:null})
      if(chefao&&chefao.morre==null)for(const [i,o] of chefao.partes.entries())if(o.hp>0&&!o.presa&&(o.tipo!=='canhao'||o===mira))poe('p'+i,o===mira||o.tipo==='boca'?o.nome:'',o.tipo==='canhao'?'raio':'chefe','#ffb52e',a.subVectors(o.p,O).addScaledVector(cima,o.r*.9),o.p.distanceTo(nave.p),{mal:true,sobre:true,alvo:o===mira,vida:o===mira?o.hp/o.hpMax:null})
      for(const [i,o] of coisas.entries())if(o.hp>0&&(o.tipo==='gerador'||o===mira))poe('k'+i,o===mira?o.nome:'',o.tipo==='gerador'?'escudo':'raio','#e08aff',a.subVectors(o.p,O).addScaledVector(cima,8),o.p.distanceTo(nave.p),{sobre:true,mal:o.tipo!=='gerador',alvo:o===mira||o.tipo==='gerador',vida:o===mira?o.hp/o.hpMax:null})
      if(amigo&&(!amigo.inteira||amigo.fase==='solta'))poe('amigo',amigo.nome,'nave','#7dffb0',a.subVectors(amigo.p,O).addScaledVector(cima,amigo.inteira?5:16),amigo.p.distanceTo(nave.p),{alvo:true,vida:amigo.inteira?null:amigo.hp/100})
      if(amigo?.fase==='presa')poe('casa','Porto Estrela','casa','#7dffb0',a.set(0,30,0).sub(O),nave.p.length(),{alvo:true})
    },
    limpa(){solta();desmonta();mi=null;oferta=null;mira=null;painel.objetivo('','')}}
}
