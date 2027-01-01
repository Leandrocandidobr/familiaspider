// Porto Estrela: a deck as wide as a town square that hangs between the Earth
// and its moon, where ships come and go all day long. It is a world like the
// others, with a sheet of its own (carta.js), but there is no ball to it and no
// land: only what was built. From afar it is drawn by itself (estacao.js).
import * as T from 'three'
import {MUNDOS} from './mundos.js'
import {MONTA} from './conteudo.js'
import {dado,semente} from './ruido.js'
import {caixa,tora,bola,argola,cristal,forma,em,junta} from './feitio.js'
import {CADETES,CLUBE,clube} from './clube.js'
import {lojaDosReis,MISSOES} from './donos.js'

const {sin,cos,PI,hypot,atan2,round}=Math,G=180/PI,V=(...a)=>new T.Vector3(...a),CIMA=V(-.0151,-.2628,.9648).normalize(),ONDE=V(1.696e6,1.652e6,1.761e6),R=190e3
// How wide the deck is, to the rail; and the ring that goes round it.
export const CONVES=112,ANEL=186

// --- What it is built of ---------------------------------------------------------------------
const BRANCO=0xe8ecf4,CLARO=0xc2cad8,CINZA=0x8a94a8,ACO=0x5a6478,ESCURO=0x2c3448,LARANJA=0xff9a3a,CIANO=0x6ff0ff,OURO=0xffd23f,VERMELHO=0xe2483a
// A flat ring, or part of one, seen from above.
const faixa=(r0,r1,cor,b=0,{de=0,ate=PI*2,l=48}={})=>forma(new T.RingGeometry(r0,r1,l,1,de,ate-de).rotateX(-PI/2),cor,b)
const viga=(a,b,r,cor,l=6,brilho=30)=>{const d=V(...b).sub(V(...a)),h=d.length();return [forma(new T.CylinderGeometry(r,r,h,l,1).translate(0,h/2,0),cor,brilho),new T.Matrix4().compose(V(...a),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1))]}
let feito=null
export function geoPorto(){
  if(feito)return feito;const l=[],E=CONVES
  // The deck: plate by plate, with the dark of what is under them showing between; strips of light, and the painted ways to the pads.
  const r=dado(semente('conves')),tons=[0x76819a,0x818da6,0x6c778f,0x8c98b0,0x7b869e],R=[0,6,13,20.5,29,38,48,59,70,81,92,102,E+1.6];l.push([faixa(0,E+1.6,0x353e55,0,{l:72}),em(0,-.03,0)])
  for(let i=0;i<R.length-1;i++){const r0=R[i]+(i?.10:0),r1=R[i+1]-.10,n=i?Math.round(PI*2*r1/(7.5+i*.55)):1;for(let j=0;j<n;j++){const f=n>1?.10/r1:0,w=j/n*PI*2,t=(w/(PI*2)*8)%1,via=i>2&&i<8&&t>.40&&t<.60;l.push([faixa(r0,r1,via?0xb4bfd2:i===11?0x5a6478:tons[Math.floor(r()*tons.length)],0,{de:w+f,ate:(j+1)/n*PI*2-f,l:n>1?3:28}),em()])}}
  l.push([faixa(20.3,20.7,CIANO,255,{l:64}),em(0,.02,0)],[faixa(101.8,102.2,CIANO,255,{l:96}),em(0,.02,0)],[faixa(58.7,59.3,OURO,0,{l:72}),em(0,.02,0)],[faixa(12.7,13.0,LARANJA,255,{l:48}),em(0,.02,0)]);for(let i=0;i<8;i++){const w=(i+.5)/8*PI*2;for(let k=0;k<5;k++)l.push([forma(new T.ShapeGeometry(new T.Shape([[-1.6,-.9],[0,.9],[1.6,-.9],[1.6,-.1],[0,1.7],[-1.6,-.1]].map(p=>new T.Vector2(...p)))).rotateX(-PI/2),k%2?0xffe6a8:LARANJA,k%2?0:255),em(sin(w)*(32+k*6),.03,cos(w)*(32+k*6),w+PI)])
    // Yellow and black, round where they come down.
    for(let k=0;k<20;k++)l.push([faixa(12.4,13.5,k%2?0x23293a:OURO,0,{de:k/20*PI*2,ate:(k+1)/20*PI*2,l:3}),em(sin(w)*80,.025,cos(w)*80)])}
  // Its edge, and all that is under it.
  l.push([forma(new T.CylinderGeometry(E+1.5,E+.5,5,64,1,true),BRANCO,24),em(0,-2.5,0)],[forma(new T.CylinderGeometry(E+1.7,E+1.7,.7,64,1,true),LARANJA,255),em(0,-2.4,0)],[forma(new T.CylinderGeometry(E+.5,84,9,48,1,true),CINZA,20),em(0,-9.5,0)],[forma(new T.CylinderGeometry(84,80,12,40,1,true),ACO,24),em(0,-20,0)],[forma(new T.CylinderGeometry(80,34,22,40,1),ESCURO,24),em(0,-37,0)],[forma(new T.CylinderGeometry(24,16,34,28,1),CLARO,30),em(0,-65,0)],[forma(new T.SphereGeometry(13,24,16),CIANO,255),em(0,-88,0)]);for(let i=0;i<3;i++)l.push([forma(new T.TorusGeometry(17+i*2.6,1.1,8,40).rotateX(PI/2),i%2?LARANJA:BRANCO,60),em(0,-82-i*5,0)])
  for(let i=0;i<40;i++){const w=i/40*PI*2;l.push([caixa(5.6,2.0,.5,i%5?0xffe6a8:CIANO,255),em(sin(w)*82.6,-20.6,cos(w)*82.6,w)]);if(i%2)l.push([caixa(3.4,1.4,.5,0xffe6a8,255),em(sin(w)*81.6,-25,cos(w)*81.6,w)])}
  // The rail, with a lamp on every other post.
  for(let i=0;i<64;i++){const w=i/64*PI*2;l.push([tora(.13,.11,1.5,ACO,60,5),em(sin(w)*E,0,cos(w)*E)]);if(i%2)l.push([bola(.24,CIANO,255,6),em(sin(w)*E,1.6,cos(w)*E)])}for(const y of [.75,1.4])l.push([forma(new T.TorusGeometry(E,.07,5,96).rotateX(PI/2),BRANCO,60),em(0,y,0)])
  // The ring, on four arms, with its rooms and their windows.
  l.push([forma(new T.TorusGeometry(ANEL,5.2,8,96).rotateX(PI/2),BRANCO,24),em(0,-12,0,0,[1,1.15,1])],[forma(new T.TorusGeometry(ANEL,5.5,4,96).rotateX(PI/2),LARANJA),em(0,-12,0,0,[1,.18,1])]);for(let i=0;i<72;i++){const w=i/72*PI*2;for(const s of [-1,1])l.push([caixa(3.2,1.1,.5,i%7===3?CIANO:0xffe6a8,255),em(sin(w)*(ANEL+s*5.1),-9.8,cos(w)*(ANEL+s*5.1),w)])}
  for(let i=0;i<4;i++){const w=i*PI/2+PI/4,x=sin(w),z=cos(w);for(const s of [-1,1])for(const y of [-8,-15])l.push(viga([x*(E-6)+z*s*3,y,z*(E-6)-x*s*3],[x*ANEL+z*s*3,y,z*ANEL-x*s*3],.8,CINZA));for(let k=0;k<6;k++){const a=E-4+k*12.6,b=a+12.6;l.push(viga([x*a-z*3,-8,z*a+x*3],[x*b+z*3,-15,z*b-x*3],.34,LARANJA,5))}l.push([forma(new T.CapsuleGeometry(9,18,8,18).rotateZ(PI/2),BRANCO,24),em(x*ANEL,-12,z*ANEL,w)],[forma(new T.CapsuleGeometry(9.2,5,4,18).rotateZ(PI/2),VERMELHO,24),em(x*ANEL,-12,z*ANEL,w,[1,1.004,1.004])],[caixa(22,2.4,.6,0xffe6a8,255),em(x*(ANEL+9),-12.4,z*(ANEL+9),w)],[tora(.5,.3,16,ACO,60,6),em(x*ANEL,-4,z*ANEL)],[bola(1.1,0xff5a4a,255,8),em(x*ANEL,12.6,z*ANEL)])}
  // The tower in the middle: legs, a lift, and a saucer full of windows.
  for(let i=0;i<4;i++){const w=i*PI/2+PI/4;l.push(viga([sin(w)*11,0,cos(w)*11],[sin(w)*3.4,30,cos(w)*3.4],1.0,BRANCO,8,24),viga([sin(w)*7.6,14,cos(w)*7.6],[sin(w+PI/2)*7.6,14,cos(w+PI/2)*7.6],.4,CINZA));}l.push([tora(2.6,2.6,44,0xb8e8f4,170,14),em()],[forma(new T.CylinderGeometry(15,7,5,28),BRANCO,24),em(0,41,0)],[forma(new T.CylinderGeometry(15.2,15.2,2.6,28,1,true),0xffe6a8,255),em(0,44.8,0)],[forma(new T.CylinderGeometry(12.5,15.8,1.8,28),LARANJA,24),em(0,47,0)],[forma(new T.CylinderGeometry(4,8,3.4,20),BRANCO,24),em(0,49.6,0)],[tora(.7,.25,24,ACO,70,8),em(0,51,0)],[bola(.9,0xff5a4a,255,10),em(0,75.6,0)]);for(const [y,r] of [[56,3.2],[61,2.3],[66,1.5]])l.push([argola(r,.16,CLARO,80,20),em(0,y,0,0,1,PI/2)])
  return feito=junta(l)
}
// Its name in lights, twice, and what turns round over the square.
export function letreiroPorto(){
  const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d'),t=new T.CanvasTexture(c),pinta=()=>{x.clearRect(0,0,1024,160);x.font='italic 900 132px "Barlow Condensed",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='rgba(20,60,110,.95)';x.lineWidth=22;x.strokeText('PORTO ESTRELA',512,84);x.fillStyle='#fff3dc';x.fillText('PORTO ESTRELA',512,84);t.needsUpdate=true};pinta();document.fonts?.load?.('italic 900 132px "Barlow Condensed"').then(pinta).catch(()=>{});t.colorSpace=T.NoColorSpace;t.anisotropy=4
  const g=new T.Group(),m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}),q=new T.CylinderGeometry(21,21,6.4,24,1,true,-.97,1.94);for(const w of [0,PI*2/3,PI*4/3]){const o=new T.Mesh(q,m);o.position.y=55;o.rotation.y=w;o.renderOrder=22;g.add(o)}return g
}

// What is written over a door, or on the ground: kept, for when they come back.
const placas=new Map()
export function placa(texto,{cor='#fff3dc',brilho='#ff5ad0',larg=9,alto=larg*.2,luz=true}={}){
  const chave=texto+cor+brilho;let m=placas.get(chave);if(!m){
    const c=document.createElement('canvas');c.width=768;c.height=154;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4
    const pinta=()=>{x.clearRect(0,0,768,154);let k=112;const f=()=>x.font='italic 900 '+k+'px "Barlow Condensed",Impact,sans-serif';f();while(x.measureText(texto).width>690&&k>40){k-=4;f()}x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';if(luz){x.shadowColor=brilho;x.shadowBlur=26;x.strokeStyle=brilho;x.lineWidth=11;x.strokeText(texto,384,82);x.strokeText(texto,384,82);x.shadowBlur=0}x.fillStyle=cor;x.fillText(texto,384,82);t.needsUpdate=true}
    pinta();document.fonts?.load?.('italic 900 112px "Barlow Condensed"').then(pinta).catch(()=>{});placas.set(chave,m=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false}))}
  const o=new T.Mesh(new T.PlaneGeometry(larg,alto),m);o.renderOrder=22;o.userData.solto=true;return o
}
// A world made of light, that turns.
export const luzDeMapa=u=>new T.ShaderMaterial({name:'Holograma',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:u.time},
  vertexShader:'varying vec3 n,v,o;void main(){o=position;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float time;varying vec3 n,v,o;void main(){vec3 p=normalize(o);float f=1.-abs(dot(normalize(n),v)),a=atan(p.z,p.x)*12./6.2832,b=asin(clamp(p.y,-1.,1.))*12./3.1416,l=max(smoothstep(.07,.0,abs(fract(a)-.5)/max(.15,cos(b*.2618))),smoothstep(.06,.0,abs(fract(b)-.5))),t=smoothstep(.02,.10,sin(p.x*4.+sin(p.z*5.)*1.3)*sin(p.y*5.+p.x*2.)*.6);vec3 c=vec3(.25,.85,1.)*(l*.55+f*f*.8+.05)+vec3(.35,1.,.55)*t*.42;gl_FragColor=vec4(c*(.82+.12*sin(o.y*26.-time*7.)),1.);}'})

// --- The world that it is -------------------------------------------------------------------------
MUNDOS.porto={id:'porto',nome:'Porto Estrela',cara:'lua',sem:71,R,pos:ONDE.clone().addScaledVector(CIMA,-R).toArray(),centro:CIMA.toArray(),onde:ONDE.toArray(),estacao:true,g:.88,relevo:1,ar:null,pedra:0xc2cad8,poCor:0xe4ecf6,frase:'Nave chegando e saindo o dia inteiro',chao:'convés',
  pal:[0x8a94a8,0x9aa4b8,0xc2cad8,0x8a94a8,0xaab4c6,0xe8ecf4,0x5a6478,0xffffff],lim:[.30,.52,.55,.78],molda:(x,z)=>hypot(x,z)<CONVES+2.4?0:-2600,mato:[],fauna:[],bicho:[[1,1,1],[1,1,1],[1,1,1]],
  lugares:[{id:'porto',tipo:'porto',nome:'Porto Estrela',icone:'nave',cor:'#ffd23f',x:0,z:0,r:CONVES-2,plano:CONVES-4,borda:CONVES-3,casa:true,de:['base','arvores']}],missoes:[
    {id:'defesa',nome:'Defenda o porto',com:'flamingo',icone:'escudo',espaco:true,vale:4,conta:'Quatro ondas de piratas. Não deixe bombardearem o porto!',falas:['Alerta! Os piratas do Doutor Sucata tão vindo pra cá!','Decola e segura eles. O Barrilzão é o mais perigoso: é ele que joga as bombas.'],passos:[{tipo:'voa'},{tipo:'ondas',nome:'Piratas',protege:true,ondas:[{ferrao:3},{ferrao:2,martelao:1},{cacador:3},{barril:1,ferrao:3,martelao:1}]}],fim:['Que pilotagem! Hoje a cantina é por minha conta.']},
    {id:'forte',nome:'A Fortaleza do Sucata',com:'flamingo',icone:'chefe',espaco:true,vale:6,conta:'Derrube os quatro geradores, pouse lá e pegue o núcleo.',falas:['O Doutor Sucata montou uma fortaleza perto da Lua. Tem escudo, canhão e um robozão tomando conta.','Quebra os geradores nas pontas, pousa, vence o Sucatão e traz o núcleo. E corre, porque aquilo vai explodir!'],passos:[{tipo:'voa'},{tipo:'vai',onde:'forte',texto:'Voe até a Fortaleza, pertinho da Lua'},{tipo:'geradores'},{tipo:'pousa',onde:'forte',texto:'Vença os robôs e pegue o núcleo',get missao(){return MUNDOS.forte.missoes[0]}},{tipo:'explode',onde:'forte'}],fim:['Eu vi o clarão daqui! Ele vai montar outra, tu sabe. Mas hoje, a gente comemora.']},
    {id:'escolta',nome:'Escolta do queijo',com:'abelha',icone:'nave',espaco:true,vale:4,conta:'Fique do lado do cargueiro até ele dar o salto.',falas:['O Jumento Sideral tá carregado de queijo da Lua, e pirata adora queijo!','Vai do lado dele até o ponto de salto. Sem queijo não tem pastel.'],passos:[{tipo:'voa'},{tipo:'escolta',nomeNave:'Jumento Sideral',casco:'cargueiro',cores:'feira',rumo:[.42,.05,-.9],longe:3500,v:42,ondas:[[.10,{ferrao:3}],[.42,{cacador:2,ferrao:1}],[.74,{ferrao:3,martelao:1}]]}],fim:['Chegou inteirinho! Guardei um pastel pra ti. De queijo, claro.']},
    {id:'encouracado',nome:'O Encouraçado',com:'panda',icone:'chefe',espaco:true,vale:6,conta:'Quebre os três motores e depois atire dentro da boca dele.',falas:['Tem um troço enorme no radar. Achei que era sujeira na tela. Não era.','É o Encouraçado Sucata! Quebra os motores atrás. Quando ele parar, ele abre a boca: atira lá dentro!'],passos:[{tipo:'voa'},{tipo:'chefao'}],fim:['Limpei a tela do radar e agora não tem mais nada. Obrigado!']},
    {id:'slalom',nome:'Slalom do porto',com:'panda',icone:'ir',conta:'Doze argolas em volta do porto, contra o relógio.',falas:['Todo piloto daqui já tentou a volta do porto. Tem até recorde.','Doze argolas, por cima e por baixo. O tempo começa na primeira.'],passos:[{tipo:'corre',de:'porto',raio:17,tempo:48,fora:'Entre na nave e decole',argolas:[[0,-190,40],[150,-150,20],[236,-40,-12],[200,110,-46],[80,160,-62],[-46,140,-70],[-158,104,-44],[-236,8,0],[-150,-90,44],[-58,-58,92],[40,34,108],[20,160,60]]}],fim:['Anotei teu tempo no vidro. Agora não dá pra ver a Terra, mas ficou lindo.']},
    {id:'caixas',nome:'Caixas fujonas',com:'sapo',icone:'bolsa',conta:'Pegue as oito caixas que saíram flutuando.',falas:['Abri a porta do depósito sem olhar e as caixas saíram voando. Acontece.','Usa a mochila a jato e pega pra mim? São oito. Acho.'],passos:[{tipo:'junta',de:'porto',nome:'Caixas',peca:'caixa',itens:[[0,-56,8],[-70,-22,11],[62,-52,9],[88,8,12],[30,62,10],[-38,62,12],[8,16,16],[-42,8,13.6]]},{tipo:'volta',a:'sapo',texto:'Volte pro Zé Parafuso'}],fim:['Oito! Tinha uma que era minha marmita. Nem conto qual.']},
    // The cadets (cadetes.js): who has done these can play as them (`libera`). The Panda of the radar asks for the first one too, for when Jeremy is not there to.
    {id:'capsula',nome:'O resgate do Noah',com:'jeremy',ou:'panda',icone:'nave',espaco:true,vale:4,libera:'noah',conta:'Espante os piratas e puxe a cápsula do Noah até o porto.',falas:['O Noah tá lá fora, dentro da cápsula, sem um pingo de combustível! E os piratas ouviram o rádio dele também.','Vai de nave, espanta os piratas e chega pertinho da cápsula: o raio da nave engancha sozinho. Aí é só voltar pra cá!'],passos:[{tipo:'voa'},{tipo:'ondas',nome:'Piratas',ondas:[{ferrao:2},{ferrao:3}]},{tipo:'reboca',quem:'noah',nomeNave:'Cápsula do Noah',em:[1420,190,-200]}],fim:['O Noah voltou! Eu falei que ia dar certo. Falei ou não falei?','Ele já quer sair voando de novo. Leva ele com você!']},
    {id:'esconde',nome:'Esconde-esconde do Jeremy',com:'jeremy',icone:'crianca',vale:4,libera:'jeremy',conta:'Ache o Jeremy quatro vezes. Fique de olho no quente e frio!',falas:['Quer brincar de esconde-esconde? Ninguém nunca me achou. Quer dizer, o Noah achou, mas ele roubou.','Eu me escondo e você procura. Quando tiver perto, fica quente. Quando tiver longe, fica frio. Me acha quatro vezes que eu entro pro seu time!'],passos:[{tipo:'esconde'}],fim:['Tá bom, você é bom nisso! Combinado é combinado: tô no time!']},
    // João Reis and Magna, whose port it is (donos.js).
    ...MISSOES
  ],
  // What stops a ship (estacao.js): the body by its height, the ring, the rooms on it, the tower.
  casco:geoPorto,raio:CONVES+2,passam:4,perfil:[[0,CONVES+2],[-5,CONVES+2],[-14,85],[-26,85],[-48,36],[-52,25],[-104,22]],aneis:[[ANEL,-12,6]],bolas:[0,1,2,3].flatMap(i=>{const w=i*PI/2+PI/4;return [[sin(w)*ANEL,-12,cos(w)*ANEL,17]]}),torres:[[0,0,16,-1,54]],
  enfeita(g,{frota}){
    const l=letreiroPorto();g.add(l);g.userData.letreiro=l
    // Two of the great ones, tied up to the ring.
    if(frota)for(const [i,n,c] of [[0,'cargueiro','outra'],[2,'cargueiro','feira']]){const w=i*PI/2+PI/4,o=frota.faz(n,c);o.g.position.set(sin(w)*(ANEL+27),-11,cos(w)*(ANEL+27));o.g.rotation.y=w+PI/2;o.fogo.visible=false;g.add(o.g)}
  },
  move(E,dt){E.g.userData.letreiro.rotation.y+=dt*.10}}

// Tables of the canteen, things on a counter, a plant in a tub.
const mesinha=cor=>junta([[tora(.10,.10,.9,ACO,60,8),em()],[tora(.85,.85,.10,cor,20,18),em(0,.9,0)],[tora(.5,.4,.08,ACO,60,12),em()],[tora(.16,.12,.26,0xfff3dc,20,10),em(.3,1,.1)],[tora(.14,.10,.30,0xff7ad0,170,10),em(-.28,1,-.18)]])
const banco=cor=>junta([[tora(.09,.09,.55,ACO,60,8),em()],[tora(.36,.32,.14,cor,0,14),em(0,.55,0)]])
Object.assign(MONTA,{
  porto(k){
    const {peca:p,forma:f}=k,C=[0xff5a7a,0xffb52e,0x3fc7b0,0x8f6bff,0x4fa8ff,0xff8a3a]
    // Eight pads round it, the family's the widest.
    for(let i=0;i<8;i++){const w=(i+.5)/8*PI*2,x=round(sin(w)*80),z=round(cos(w)*80),t=i===3?2.1:1.8;p('pouso',x,z,w*G,t,-1.55*t);k.pouso(x,z,{r:5*t,y:t*.53,meu:i===3,g:w*G,sai:w});for(const s of [-1,1]){const a=w+s*.135;f(tora(.10,.08,1.4,ACO,60,6),sin(a)*80,cos(a)*80);f(bola(.26,i===3?0xffd23f:0x8affc0,255,8),sin(a)*80,cos(a)*80,1.5)}}
    // The rail holds; nobody falls off by walking.
    for(let i=0;i<40;i++){const w=i/40*PI*2;if(i!==20)k.solido(sin(w)*CONVES,cos(w)*CONVES,{w:18,d:.5,h:1.55,g:w*G})}for(const s of [-1,1])k.solido(s*5.9,-CONVES,{w:6.6,d:.5,h:1.55})
    // The gangway to the great ship, that lies beyond the rail (bordo.js).
    f(junta([[caixa(5.2,.3,16.5,ACO),em(0,-.28,0)],[caixa(4.6,.08,16.4,0x8c98b0),em(0,0,0)],...[-1,1].flatMap(s=>[[caixa(.14,.10,16.4,LARANJA,255),em(s*2.45,.06,0)],[caixa(.12,.12,16.4,BRANCO,60),em(s*2.5,1.3,0)],...[-7.6,-3.8,0,3.8,7.6].map(z=>[tora(.09,.08,1.35,ACO,60,6),em(s*2.5,0,z)])]),[caixa(4.2,.05,.5,OURO),em(0,.08,-7.4)]]),0,-120.4,0,{nivel:0});k.solido(0,-120.4,{w:5.2,d:17,h:1,y:-1,nivel:0});for(const s of [-1,1])k.solido(s*2.6,-120.4,{w:.3,d:17,h:1.4,nivel:0});k.solido(0,-128.6,{w:5.4,d:.4,h:3.4,nivel:0})
    for(const s of [-1,1]){f(tora(.7,.55,6.6,0xb87a45,20,12),s*4.6,-106);k.solido(s*4.6,-106,{w:1.3,d:1.3,r:.65,h:6.6})}f(forma(new T.TorusGeometry(4.6,.5,10,26,PI),0xffb52e),0,-106,6.5);f(junta([[bola(1.0,0xb87a45,0,16),em()],[bola(.62,0x8a5a34,0,14),em(0,-.2,.78,0,[1,.8,.9])],[bola(.3,0x8a5a34,0,10),em(.68,.82,-.1)],[bola(.3,0x8a5a34,0,10),em(-.68,.82,-.1)],[bola(.13,0x201410,0,8),em(.36,.28,.88)],[bola(.13,0x201410,0,8),em(-.36,.28,.88)]]),0,-106,12.2);{const o=placa('CAPIVARA',{larg:8.4,brilho:'#ffb52e'}),[a,b]=k.onde(0,-105.3);o.position.set(a,8.4,b);k.malha(o)}
    // (And she herself, for whoever walks up to her side.)
    k.solido(0,-147.4,{w:62,d:34,h:16,y:-4,nivel:0})
    k.solido(0,0,{w:5.4,d:5.4,r:2.7,h:42});k.solido(0,0,{w:30,d:30,r:15,h:9,y:40});for(let i=0;i<4;i++){const w=i*PI/2+PI/4;for(let j=0;j<4;j++){const q=10.2-j*1.9;k.solido(sin(w)*q,cos(w)*q,{w:2.2,d:2.2,r:1.1,h:8,y:j*7.4})}}
    k.teleporte(13,-15,0x6fe3ff);const letra=(t,x,z,y,g,larg,cor)=>{const o=placa(t,{larg,brilho:cor}),[a,b]=k.onde(x,z);o.position.set(a,k.altura(x,z)+y,b);o.rotation.y=g*PI/180;k.malha(o)}
    // The map of all there is to go to, turning over the square.
    f(junta([[tora(3.2,2.8,.8,ACO,50,18),em()],[argola(2.5,.10,CIANO,255,36),em(0,.86,0,0,1,PI/2)],[tora(1.2,.8,.5,ESCURO,60,14),em(0,.8,0)]]),0,-31);k.solido(0,-31,{w:6,d:6,r:3,h:.85});{const o=new T.Mesh(new T.SphereGeometry(2.7,32,22),luzDeMapa(k.u)),[a,b]=k.onde(0,-31);o.position.set(a,k.altura(0,-31)+4.6,b);o.renderOrder=23;o.userData.solto=true;k.malha(o);k.anima(dt=>{o.rotation.y+=dt*.35})}
    // --- The canteen: a bar in the round, under a glass roof ---
    {const X=-42,Z=8;f(tora(13,13,.22,0x7a4a9a,0,28),X,Z);f(argola(13,.16,0xff7ad0,255,48),X,Z,.24,{tomba:90});for(let i=0;i<8;i++){const w=i/8*PI*2;f(tora(.22,.18,5.4,BRANCO,40,8),X+sin(w)*12.6,Z+cos(w)*12.6);k.solido(X+sin(w)*12.6,Z+cos(w)*12.6,{w:.6,d:.6,r:.3,h:5.4})}
      f(forma(new T.SphereGeometry(13.4,28,8,0,PI*2,0,PI*.32),0x9fe6ff,170),X,Z,-1.9);f(argola(13.0,.34,LARANJA,20,48),X,Z,5.4,{tomba:90});k.solido(X,Z,{w:25,d:25,r:12.5,h:.4,y:5.3})
      f(junta([[tora(3.4,3.2,1.15,0x5a3a7a,0,24),em()],[tora(3.7,3.7,.16,0xffd23f,24,24),em(0,1.15,0)],[tora(.9,.9,4.2,BRANCO,30,14),em()],[argola(2.2,.14,CIANO,255,28),em(0,3.6,0,0,1,PI/2)],...Array.from({length:14},(_,i)=>{const w=i/14*PI*2;return [tora(.13,.10,.42+.2*(i%3),C[i%6],170,8),em(sin(w)*1.4,1.31,cos(w)*1.4)]})]),X,Z);k.solido(X,Z,{w:7,d:7,r:3.5,h:1.3});for(let i=0;i<9;i++){const w=i/9*PI*2;f(banco(C[i%6]),X+sin(w)*4.8,Z+cos(w)*4.8)}
      for(const [x,z,c] of [[-8,4,0],[-7,-6,1],[8.4,-4,2],[6.8,6.6,3],[0,-9.4,4]]){f(mesinha(C[c]),X+x,Z+z);k.solido(X+x,Z+z,{w:1.7,d:1.7,r:.85,h:1});for(const s of [0,2.1,4.2])f(banco(C[(c+2)%6]),X+x+sin(s)*1.6,Z+z+cos(s)*1.6)}
      letra('CANTINA DA ÓRBITA',X+13.6,Z,7.1,90,12.5,'#ff5ad0');letra('CANTINA DA ÓRBITA',X,Z-13.6,7.1,180,12.5,'#ff5ad0')
      k.gente('abelha',X+4.6,Z+3.2,60,{quem:'abelha',nome:'Dona Órbita',falas:['Senta que o pastel de queijo da Lua sai agorinha!','Aqui passa gente do universo inteiro. E todo mundo pede desconto.'],nivel:0,y:.22})
      k.gente('sapo',X-6.4,Z+5.2,120,{quem:'freguesA',nome:'Viajante Cansado',falas:['Doze horas de voo. Doze! E ainda esqueceram minha mala em Fuzuê.','Já fui do Picolé ao Poeirão no mesmo dia. Resfriei.'],nivel:0,y:.22});k.gente('panda',X-5.2,Z-7.6,40,{quem:'freguesB',nome:'Turista do Espaço',falas:['Tira uma foto minha com a Terra atrás?','Tudo aqui flutua, até o preço.'],nivel:0,y:.22})}
    // --- The workshop, where the ships are seen to ---
    p('garagem',44,10,268,1.35);letra('OFICINA DO ZÉ',36.6,9.7,7.0,268,10.5,'#ff9a3a');p('moduloB',52,-8,250,1.1);p('torreBaixa',40,26,20,1.0);p('caixas',33,2,14,.6);p('caixaB',35.4,4.6,40,.7);p('tambores',34,14,10,.9);p('tamboresB',36.2,16,70,.9);p('tamboresC',34,18,0,.9);p('caminhao',30,22,130)
    k.gente('sapo',31.5,8.6,285,{quem:'sapo',nome:'Zé Parafuso',falas:['Tua nave tá com um barulhinho. Já apertei. Agora são dois barulhinhos.','O João Reis é o dono da oficina lá da praça. Eu cuido das que já desistiram.','Peça original eu não tenho. Tenho original de outra nave, serve?']})
    // --- The command, by the tower ---
    p('modulo',0,38,180,1.2);letra('COMANDO',0,32.4,6.3,180,8,'#4fd8ff');p('moduloC',-15,40,160);p('modulolunar',15,41,200);p('painel',9,30,200,1.0);p('painel',-9,30,160,1.0);p('depositoB',-30,46,140,.8)
    k.gente('flamingo',2.8,27.6,180,{quem:'flamingo',nome:'Comandante Garoa',falas:['Bem-vindo ao Porto Estrela! Daqui saem as naves pra todo canto.','O Doutor Sucata botou uma fortaleza perto da Lua. Daqui dá pra ver as luzes dela.'],ato:'parado'})
    k.gente('panda',-18,-24,40,{quem:'panda',nome:'Panda Satélite',falas:['Controle de voo! Se três naves pedem pra pousar juntas, eu tampo os olhos.','Aquela bolona azul ali é a Terra. Dá um tchau!'],ato:'acena'})
    // --- The corner of the cadets, who have bodies of their own (cadetes.js) ---
    lojaDosReis(k,placa);clube(k,placa);for(const [id,c] of Object.entries(CADETES))k.gente('cadete',CLUBE.x+c.em[0],CLUBE.z+c.em[1],c.em[2],{quem:id,nome:c.nome,falas:c.falas,nivel:0})
    // A small garden in tubs, that people sit by; benches that look at the Earth.
    for(let i=0;i<6;i++){const w=i/6*PI*2+.26,x=sin(w)*27,z=cos(w)*27;if(i===0||i===5)continue;f(tora(2.4,2.1,.9,BRANCO,20,14),x,z);f(tora(2.1,2.1,.1,0x5a3a2a,0,14),x,z,.86);k.solido(x,z,{w:4.6,d:4.6,r:2.3,h:.95});k.peca(['copa','chorao','copaB','alta'][i%4],x,z,i*50,.62,.95,{solido:false,tom:k.rgb([0xff8cc6,0xc08aff,0x7ac86a,0x5fe0c8][i%4])})}
    for(const [x,z,g] of [[45.5,-28.5,316],[-12,-46,10],[12,-46,350]]){f(junta([[caixa(3.4,.14,.9,0xb07a4a),em(0,.55,0)],[caixa(3.4,.7,.12,0xb07a4a),em(0,.7,.42)],[caixa(.14,.55,.8,ACO,50),em(-1.4,0,0)],[caixa(.14,.55,.8,ACO,50),em(1.4,0,0)]]),x,z,0,{g});k.solido(x,z,{w:3.4,d:.9,h:.7,g})}
    for(const [x,z,g] of [[-10,-34,0],[14,-30,90],[-26,28,30],[26,34,80],[-58,-10,0],[58,2,0]])p('poste',x,z,g,1.2)
    for(const [x,z] of [[-60,30],[60,-26],[-56,-32],[-64,-6],[62,28]]){k.peca('caixas',x,z,x*3,.7);k.peca('caixa',x+3.4,z+1,40,.8)}
    k.halo(0,0,46,26,0xffe0a0);k.halo(0,0,-88,60,0x6ff0ff);k.halo(-42,8,3.6,7,0x8a4a7a);k.luz(-42,8,3.6,16,[1,.7,.9]);k.luz(0,28,6,16,[1,.86,.6]);k.luz(38,10,5,15,[1,.8,.5])
    k.gente('panda',3.4,-101.6,0,{quem:'bolotaP',nome:'Imediato Bolota',falas:['Essa é a Capivara, a nave grande da família. Cabem quatro na tripulação!','Um pilota e os outros vão nos canhões. Se faltar gente, os robôs ajudam.','Lá dentro tem cozinha. Só isso já vale a viagem.'],ato:'acena'});k.ponto('praca',0,24)
  }
})
