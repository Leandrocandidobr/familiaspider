// What is worn out there: a whole suit, with its helmet and a pack with two
// jets (armadura.js), and what is held to shoot with. Nothing of the clothes is
// touched: these are things of their own, on the bones of whoever plays, made
// to their measure, and what they had on is there again when it comes off.
import * as T from 'three'
import {em,junta,forma,tora,bola,argola,caixa} from './feitio.js'
import {armadura,medidas,visor,soCabeca} from './armadura.js'
import {base} from './chapeus.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),um=v=>({value:v}),{sin,cos,PI,max,exp}=Math,CHAVE='familia-traje'
// t: the cloth, a and d: the shells, b: the trims, c: what is lit; visor: how the
// window is cut; vidro: its colours, above and below, and how much of it is glass alone.
const abs=Math.abs
export const TRAJES=[
  {id:'viajante',nome:'Viajante',frase:'Feito pra cruzar a galáxia',t:0x2b3350,a:0xf4efe4,d:0xff8a2a,b:0xff8a2a,c:0x62e8ff,visor:'panorama',vidro:[0xffb03a,0xff5a22,.97],crista:'placas',emblema:'hexa'},
  {id:'cometa',nome:'Cometa',frase:'Azul que corta o espaço',t:0x18213f,a:0x2f62d8,d:0xf2f5fb,b:0xf2f5fb,c:0x5ff2ff,visor:'gota',vidro:[0x2fa8ff,0x0a1636,.97],fio:true,crista:'trilho',emblema:'barra'},
  {id:'nebulosa',nome:'Nebulosa',frase:'Pintado com poeira de estrela',t:0x2c1a44,a:0x8a3fd8,d:0xff5fb0,b:0xffc46a,c:0xff8af0,visor:'asa',vidro:[0xff7ac8,0x4a1aa0,.97],crista:'barbatana',emblema:'triplo'},
  {id:'cerrado',nome:'Cerrado',frase:'Verde e amarelo até em Marte',t:0x20382c,a:0xf2c22e,d:0x2f9a5a,b:0x2f9a5a,c:0xc8ff6a,visor:'bolha',vidro:[0x7fe8c0,0x0f5f6a,.95],crista:'antena',emblema:''},
  {id:'titanio',nome:'Titânio',frase:'Casca grossa pra lugar bravo',t:0x1c1f2a,a:0x8e97aa,d:0x3a4154,b:0xe23a34,c:0xff6a3a,brilho:85,visor:'hexa',vidro:[0xff5a2a,0x2a0c14,.97],fio:true,crista:'placas',emblema:'barra'},
  {id:'solar',nome:'Solar',frase:'Dourado que nem o amanhecer',t:0x4a3a2c,a:0xfbf6ea,d:0xe8b23a,b:0xe8b23a,c:0xfff0a0,brilho:50,visor:'panorama',vidro:[0xffd65a,0xe8821a,.97],crista:'aro',emblema:'triplo'},
  {id:'bolha',nome:'Clássico',frase:'Visor de bolha, dá pra ver a cara',t:0xd9dce6,t2:0xb9bece,a:0xffffff,d:0xe23a34,b:0xe23a34,c:0x6fe3ff,visor:'bolha',vidro:[0xbfe6ff,0x9fd0f0,.12],crista:'antena',par:true,emblema:'triplo'},
  {id:'neon',nome:'Neon',frase:'Pra ser visto de outro planeta',t:0x14151f,a:0x23263a,d:0x2f3350,b:0xff4fd8,c:0x3ff0ff,visor:'gota',vidro:[0x7a2ad0,0x0a0a18,.97],fio:true,crista:'trilho',emblema:'hexa'},
  {id:'capivara',nome:'Capivara Espacial',frase:'Calma até no meio do nada',t:0x4a3222,a:0xa8703f,d:0x7c5232,b:0xffb52e,c:0xffe066,visor:'bolha',vidro:[0xffe0b0,0xc89a5a,.16],emblema:'',
    mais({O,M,r,o,casco,seg}){const [x,y,z]=M.cab;for(const s of [-1,1]){O.peca(tora(r*.24,r*.17,r*.30,casco[0],20,12),em(x+s*r*.60,y+r*.80,z-r*.10,0,1,-.1,-s*.35),o);O.peca(bola(r*.13,seg[0],0,10),em(x+s*r*.66,y+r*1.04,z-r*.03,0,[1,1,.5]),o)}}},
  {id:'dino',nome:'Dino do Espaço',frase:'Rugido não faz som no vácuo',t:0x25402c,a:0x4fae5a,d:0xffd23f,b:0xffd23f,c:0xff7a3a,visor:'bolha',vidro:[0xffd08a,0xc87a3a,.30],emblema:'',
    mais({O,M,r,o,vivo,luz}){const [x,y,z]=M.cab;for(let i=0;i<6;i++){const w=.55+i*.40,k=1-.09*abs(i-2);O.peca(forma(new T.ConeGeometry(r*.17*k,r*.44*k,5),i%2?vivo[0]:luz[0],20),em(x,y+cos(w-.55)*r*1.16,z-sin(w-.55)*r*1.16,0,1,-(w-.55)),o)}}},
  {id:'tubarao',nome:'Tubarão',frase:'Bom de espaço, melhor de mar',t:0x2f3f54,a:0x5f86a8,d:0xf6f8fa,b:0xf6f8fa,c:0x7ff0ff,visor:'bolha',vidro:[0xbfeaff,0x5fa0c0,.20],emblema:'barra',
    mais({O,M,r,o,casco}){const [x,y,z]=M.cab,f=new T.ConeGeometry(r*.42,r*.95,4);f.scale(.22,1,1);O.peca(forma(f,casco[0],20),em(x,y+r*1.22,z-r*.28,0,1,-.42),o);for(let i=0;i<9;i++){const w=-1.05+i*.2625;O.peca(forma(new T.ConeGeometry(r*.07,r*.17,4),0xffffff,20),em(x+sin(w)*r*.86,y+r*.44+cos(w)*r*.34,z+r*.80*cos(w*.8),0,1,PI),o)}}},
  {id:'nada',nome:'Minha roupa',frase:'Só o capacete e a mochila, por cima da sua',t:0x2b3350,a:0xf4efe4,d:0xff8a2a,b:0xff8a2a,c:0x62e8ff,visor:'bolha',vidro:[0xbfe6ff,0x9fd0f0,.12],crista:'antena',emblema:'',so:true},
  // For the sand of the desert of the Earth: a hat over one's own clothes (chapeus.js), or a whole suit.
  {id:'couro',areia:true,so:true,chapeu:'couro',nome:'Chapéu de couro',frase:'Do sertão, com três estrelas na testa',t:0x5a3a22,a:0xa8642f,d:0x74401e,b:0xf2c24a,c:0xffd98a,vidro:[0,0,0],emblema:''},
  {id:'palha',areia:true,so:true,chapeu:'palha',nome:'Chapéu de palha',frase:'Sombra portátil, com flor',t:0x6a5a3a,a:0xf2d283,d:0xe8483a,b:0xffd23f,c:0xfff0a0,vidro:[0,0,0],emblema:''},
  {id:'safari',areia:true,so:true,chapeu:'safari',nome:'Explorador',frase:'Com óculos contra areia no olho',t:0x5a4632,a:0xe6d3a4,d:0x8a6238,b:0x5fe0f0,c:0x8ff4ff,vidro:[0,0,0],emblema:''},
  {id:'turbante',areia:true,so:true,chapeu:'turbante',baixo:.20,nome:'Turbante azul',frase:'Dez metros de pano e muito estilo',t:0x1c2c60,a:0x2f55c8,d:0x2442a0,b:0xf2c24a,c:0x5ff0c8,vidro:[0,0,0],emblema:''},
  {id:'nomade',areia:true,nome:'Nômade',frase:'Feito pra areia que não acaba',t:0x5a4634,a:0xead2a4,d:0xb8683a,b:0x2f8ab0,c:0x8ff0ff,visor:'panorama',vidro:[0xffc46a,0x7a3a1a,.96],fio:true,crista:'barbatana',emblema:'barra'},
  {id:'escaravelho',areia:true,nome:'Guardião do Deserto',frase:'Presente do Prefeito Calango',t:0x33244a,a:0xf0bc3a,d:0x2a9a9c,b:0x2a9a9c,c:0xc8a0ff,brilho:70,visor:'asa',vidro:[0xb07aff,0x2a1040,.95],emblema:'triplo',trava:['deserto','rainha','Vença a Rainha Escaravelho pra ganhar'],
    mais({O,M,r,o,casco,seg}){const [x,y,z]=M.cab;O.peca(bola(r*.20,seg[0],85,14),em(x,y+r*.98,z+r*.56,0,[1,1.35,.62],-.55),o);O.peca(bola(r*.13,0x6a3ac0,85,12),em(x,y+r*.70,z+r*.80,0,[1,.9,.8],-.55),o);for(const s of [-1,1]){for(let i=0;i<4;i++){const w=.34+i*.30;O.peca(forma(new T.SphereGeometry(1,12,8).scale(r*.40,r*(.085-.008*i),r*.05),i%2?seg[0]:casco[0],85),em(x+s*r*(.34+.40*cos(w*.8)),y+r*(.86+.30*i*.62+.10),z+r*(.60-.17*i),0,1,-.5,s*(.28+w*.42)),o)}O.peca(forma(new T.ConeGeometry(r*.055,r*.34,6),casco[0],85),em(x+s*r*.12,y+r*.58,z+r*.98,0,1,2.2,s*.5),o)}O.peca(forma(new T.ConeGeometry(r*.10,r*.66,8),casco[0],85),em(x,y+r*1.36,z+r*.40,0,1,.30),o)}},
  // For the bottom of the sea, with fins.
  {id:'mergulhador',mar:true,nome:'Mergulhador',frase:'Preto e amarelo, clássico do fundo',t:0x191c27,a:0xffc52e,d:0x2a3040,b:0xffc52e,c:0x7ff0ff,visor:'bolha',vidro:[0xc8f0ff,0x7fb8d8,.12],emblema:'barra',pe:'nadadeira',
    mais({O,M,r,o,vivo}){const [x,y,z]=M.cab;for(const s of [-1,1])O.peca(argola(r*.30,r*.075,vivo[0],40,22),em(x+s*r*1.04,y-r*.05,z,PI/2),o)}},
  {id:'coralino',mar:true,nome:'Coralino',frase:'Listrado pra sumir no recife',t:0x33202a,a:0xff7426,d:0xfff6ea,b:0xfff6ea,c:0x8ff4ff,visor:'panorama',vidro:[0x9fecff,0x2f86b0,.30],crista:'barbatana',emblema:'triplo',pe:'nadadeira'},
  {id:'escafandro',mar:true,nome:'Escafandro',frase:'De bronze, do tempo do bisavô',t:0x6a5a44,t2:0x574936,g:0x7a5a3a,a:0xc78a3c,d:0x96622a,b:0xe8c478,c:0xffd98a,brilho:85,visor:'bolha',vidro:[0xcfeeff,0x9fd0f0,.10],emblema:'',
    mais({O,M,r,o,casco,seg}){const [x,y,z]=M.cab;for(const s of [-1,1]){O.peca(argola(r*.34,r*.10,seg[0],85,22),em(x+s*r*1.02,y+r*.08,z-r*.05,PI/2),o);O.peca(tora(r*.30,r*.30,r*.05,0x9fe4ff,120,20),em(x+s*r*1.0,y+r*.08,z-r*.05,0,1,0,PI/2),o)}O.peca(argola(r*.30,r*.09,seg[0],85,22),em(x,y+r*.86,z+r*.52,0,1,-1.0),o);O.peca(tora(r*.27,r*.27,r*.05,0x9fe4ff,120,20),em(x,y+r*.84,z+r*.50,0,1,.57),o);for(const k of [-.36,0,.36])O.peca(tora(r*.038,r*.038,r*1.10,casco[0],85,8),em(x+k*r,y-r*.50,z+r*(1.035-k*k*.55),0,1,-.10),o);for(let i=0;i<14;i++){const w=i/14*PI*2;O.peca(bola(r*.055,casco[0],85,6),em(x+sin(w)*r*.92,y-r*.93,z+cos(w)*r*.96),o)}}},
  {id:'abissal',mar:true,nome:'Abissal',frase:'Traz a própria lanterna na testa',t:0x0f1329,a:0x26306a,d:0x161c3e,b:0x37e8c8,c:0x7ffff0,visor:'gota',vidro:[0x39e0cc,0x060b1c,.97],fio:true,emblema:'hexa',pe:'nadadeira',
    mais({O,M,r,o,luz}){const [x,y,z]=M.cab,p=[];for(let i=0;i<=9;i++){const t=i/9;p.push([0,.94+.62*sin(t*2.2),-.10+1.55*t*t+.12*t])}for(let i=0;i<9;i++){const a=p[i],b=p[i+1],d=[0,b[1]-a[1],b[2]-a[2]],l=Math.hypot(d[1],d[2]);O.peca(tora(r*.055*(1-i*.05),r*.05*(1-i*.05),r*l*1.08,0x26306a,40,8),em(x,y+a[1]*r,z+a[2]*r,0,1,Math.atan2(d[2],d[1])),o)}const f=p[9];O.peca(bola(r*.17,luz[0],255,12),em(x,y+f[1]*r-r*.10,z+f[2]*r),o)}},
  {id:'guardiao',mar:true,nome:'Guardião de Atlântida',frase:'Presente do Rei Girinão',t:0x123c48,a:0x1eb2a8,d:0xf0c050,b:0xf0c050,c:0xa8fff2,brilho:70,visor:'asa',vidro:[0x8ff4e4,0x0f4a60,.92],crista:'aro',emblema:'triplo',pe:'nadadeira',trava:['atlantida','polvao','Vença o Polvão pra ganhar'],
    mais({O,M,r,o,vivo}){const [x,y,z]=M.cab;for(let i=0;i<5;i++){const w=(i-2)*.42,k=1-abs(i-2)*.22;O.peca(forma(new T.ConeGeometry(r*.13,r*.62*k,5).scale(1,1,.5),vivo[0],85),em(x+sin(w)*r*1.0,y+r*(.72+cos(w)*.50),z+r*.42,0,1,-.15,-w*.7),o)}}}
]
export const ARMAS=[
  {id:'laser',nome:'Laser',frase:'Rápido e certeiro',cor:0x5fe8ff,ritmo:.17,v:70,dano:1,raio:.35,larg:.075,longo:1.5},
  {id:'bolhao',nome:'Bolhão',frase:'Devagar, mas explode em volta',cor:0xff8ad8,ritmo:.62,v:24,dano:3.2,raio:1.1,larg:.42,longo:.46,estoura:3.6},
  {id:'gelo',nome:'Raio de Gelo',frase:'Congela o bicho no lugar',cor:0xc8f4ff,ritmo:.34,v:52,dano:.6,raio:.6,larg:.13,longo:.9,gela:2.6}
]
// The glass: two colours that run into each other, the sky and the ground of
// where they are bent over it, stars that slide along, and the sun in it.
const vidroMat=(u,[alto,baixo,op])=>new T.ShaderMaterial({name:'Visor',transparent:op<.9,depthWrite:op>=.9,uniforms:{sol:u.sol,luzSol:u.luzSol,luzCeu:u.luzCeu,luzChao:u.luzChao,alto:um(new T.Color().setHex(alto,T.LinearSRGBColorSpace)),baixo:um(new T.Color().setHex(baixo,T.LinearSRGBColorSpace)),op:um(op)},
  vertexShader:'varying vec3 n,p;varying vec2 q;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;q=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform vec3 sol,luzSol,luzCeu,luzChao,alto,baixo;uniform float op;varying vec3 n,p;varying vec2 q;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec3 N=normalize(n),V=normalize(cameraPosition-p),R=reflect(-V,N);float f=pow(1.-max(0.,dot(N,V)),2.4),a=op+(1.-op)*f*.72;
      float k=smoothstep(.06,.94,q.y+.10*sin(q.x*7.));vec3 c=mix(baixo,alto,k)*(.52+.42*max(0.,dot(N,sol)));
      // A horizon in it: the ground dark, a bright line, the sky.
      float y=R.y+.045*sin(R.x*2.6+1.)+.02*sin(R.z*5.);c=mix(c*mix(vec3(.42),luzChao*.9+.2,.4),c+luzCeu*.20,smoothstep(-.03,.03,y));c+=alto*.55*smoothstep(.05,.0,abs(y-.035));
      vec2 g=floor(R.xz*24.+R.y*9.);float e=step(.965,h(g))*smoothstep(.10,.4,y);c+=e*.45*smoothstep(.5,.1,length(fract(R.xz*24.+R.y*9.)-.5));
      float s=max(0.,dot(R,sol)),b=smoothstep(.950,.972,s)+.40*smoothstep(.78,.82,s)*(1.-smoothstep(.86,.90,s));c+=luzSol*b;c+=mix(vec3(.5),alto,.6)*f*.55;a=max(a,b*.9);
      gl_FragColor=vec4(c,a);}`})
const jatoMat=(time,forca)=>new T.ShaderMaterial({name:'Jato',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time,forca},vertexShader:'varying vec2 q;uniform float time,forca;void main(){q=uv;vec3 p=position;p.y*=forca*(1.+.18*sin(time*53.+position.x*90.)+.1*sin(time*91.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
  fragmentShader:'varying vec2 q;uniform float forca;void main(){float t=q.y;vec3 c=mix(vec3(.35,.75,1.6),vec3(1.5,1.4,1.2),smoothstep(.45,1.,t));gl_FragColor=vec4(c*smoothstep(0.,.7,t)*min(1.,forca*2.),1.);}'})

// What is shot with, its barrel along -x, as a right hand points it.
function arma(id,k){
  const l=[];const p=(g,...m)=>l.push([g,em(...m)])
  if(id==='laser'){p(caixa(.16,.045,.040,0xf6f3ec,30),-.115,.018,0);p(caixa(.075,.030,.048,0xff8a2f,40),-.075,.052,0);p(tora(.017,.013,.10,0x3a4058,85,12),-.19,.041,0,0,1,0,PI/2);p(argola(.021,.0075,0x5fe8ff,255,16),-.262,.041,0,PI/2);p(argola(.021,.0075,0x5fe8ff,255,16),-.232,.041,0,PI/2);p(caixa(.030,.075,.030,0x3a4058,40),-.052,-.052,0,0,1,0,.22);p(bola(.013,0x5fe8ff,255,8),-.06,.088,0)}
  else if(id==='bolhao'){p(bola(.062,0xff8ad8,170,16),-.11,.045,0);p(argola(.062,.009,0xfff3dc,40,22),-.11,.045,0);p(tora(.026,.052,.10,0x8a4fd0,60,16),-.155,.045,0,0,1,0,PI/2);p(argola(.052,.010,0xffd23f,60,20),-.258,.045,0,PI/2);p(caixa(.032,.08,.032,0x4a2f7a,40),-.05,-.05,0,0,1,0,.22)}
  else{p(caixa(.13,.040,.036,0x2f5f9a,60),-.10,.020,0);for(let i=0;i<4;i++){const w=i*PI/2;p(forma(new T.ConeGeometry(.014,.115,4),0xc8f4ff,200),-.20,.040+sin(w)*.018,cos(w)*.018,0,1,0,PI/2)}p(argola(.030,.009,0xfff3dc,60,18),-.155,.040,0,PI/2);p(bola(.022,0x7fe8ff,255,10),-.09,.066,0);p(caixa(.030,.078,.030,0x24405f,40),-.05,-.05,0,0,1,0,.22)}
  const g=junta(l);g.scale(k,k,k);return g
}

// Until they choose one, each has one of their own: aboard a ship together (bordo.js) nobody is taken for another.
const DE_AREIA={jose:'couro',bruna:'palha',leandro:'safari',miguel:'turbante',hicaro:'palha',rafael:'turbante',valdeir:'couro',noah:'safari',jeremy:'palha'}
const DE_CADA={jose:'cometa',bruna:'nebulosa',leandro:'titanio',miguel:'cerrado',hicaro:'neon',rafael:'solar',valdeir:'viajante',noah:'nada',jeremy:'nada'}
// `fixo`: what somebody else has on, that is not for this phone to keep; `de`: who it is that wears it.
export function traje({tinta,u,leve=false,fixo=null,de=null}){
  // One suit for up there, one for the sea, one for the sand; `onde` ('', 'mar', 'areia'): which of them it is now.
  let salvo={traje:'viajante',mar:'mergulhador',arma:'laser',capacete:true},onde='';if(fixo)salvo={...salvo,...fixo};else try{salvo={...salvo,...JSON.parse(localStorage.getItem(CHAVE)??'{}')}}catch{/* The first of each. */}
  salvo.areia??=DE_AREIA[de]??'couro';if(!fixo){salvo.quis??=salvo.traje!=='viajante';if(!salvo.quis)salvo.traje=DE_CADA[de]??'viajante'}
  const guarda=()=>{if(!fixo)try{localStorage.setItem(CHAVE,JSON.stringify(salvo))}catch{/* Not kept. */}}
  let corpo=null,posto=[],id='',M=null,jatos=null,mao=null,naMao='',ligado=false,armado=false,k=1,coberto=null;const mat=tinta.comum({nome:'Traje',lado:T.DoubleSide}),forca=um(0),boca=V()
  // What is on now can be put away, and what was under it is seen again.
  function tira(){for(const m of posto){m.removeFromParent();m.geometry.dispose()}posto=[];jatos=null;mao=null;naMao='';if(coberto){coberto.m.geometry=coberto.g;coberto=null}}
  const qual=()=>onde==='mar'?salvo.mar:onde==='areia'?salvo.areia:salvo.traje,estilo=()=>TRAJES.find(t=>t.id===qual())??TRAJES[0],marcaDe=()=>qual()+(salvo.capacete?'':'-')
  function veste(c){
    tira();corpo=c;id=marcaDe();if(!c)return;const E=estilo(),osso=n=>c.b.ossos.find(o=>o.name===n);M=medidas(c);const A=armadura(M,E,{capacete:salvo.capacete,leve,so:E.so}),pai=c.b.malha.parent;k=M.box('spine_03').w/.12
    const s=new T.SkinnedMesh(A.geo,mat);s.name='Traje';s.bind(c.b.malha.skeleton,new T.Matrix4());s.customDepthMaterial=DE_LONGE;s.frustumCulled=false;s.userData.dynamic=true;marca(s);pai.add(s);posto.push(s)
    const m=c.b.malha,elmo=salvo.capacete&&!E.chapeu,chapeu=salvo.capacete&&E.chapeu?base(M).y-(.05+(E.baixo??0))*base(M).r:null;if(!E.so||salvo.capacete){coberto={m,g:m.geometry};m.geometry=soCabeca(M,{so:!E.so,elmo,chapeu,nada:!E.so&&elmo&&E.vidro[2]>=.9})}
    if(elmo){const v=new T.Mesh(visor(M,E),vidroMat(u,E.vidro));v.frustumCulled=false;v.renderOrder=22;osso('head')?.add(v);posto.push(v)}
    const e=M.j('spine_03'),r=.030*M.E;jatos=new T.Group();for(const [x,y,z] of A.jatos){const g=new T.ConeGeometry(r,1,12,1,true).translate(0,-.5,0).scale(1,-1,1).rotateX(PI).toNonIndexed(),m=new T.Mesh(g,jatoMat(u.time,forca));m.position.set(x-e[0],y-e[1],z-e[2]);m.scale.y=.36*M.E;m.frustumCulled=false;m.renderOrder=25;jatos.add(m);posto.push(m)}jatos.visible=false;osso('spine_03')?.add(jatos)
    mao=osso('hand_r')
  }
  function empunha(){
    if(naMao===salvo.arma)return;const velha=posto.findIndex(m=>m.name==='Arma');if(velha>=0){posto[velha].removeFromParent();posto[velha].geometry.dispose();posto.splice(velha,1)}naMao=salvo.arma;const m=new T.Mesh(arma(salvo.arma,k*1.12),mat);m.name='Arma';m.customDepthMaterial=DE_LONGE;m.frustumCulled=false;marca(m);m.position.set(-.028*k,-.012*k,0);mao?.add(m);posto.push(m)
  }
  return {get salvo(){return salvo},
    // In their own clothes: then what they mixed over them is seen too (game/extras).
    get limpo(){return estilo().id==='nada'},
    // Somebody else wears it from now on.
    de(q){if(!fixo&&!salvo.quis)salvo.traje=DE_CADA[q]??'viajante';corpo=null},get ligado(){return ligado},set ligado(v){ligado=v;if(!v){tira();corpo=null}},get armado(){return armado},set armado(v){armado=v},
    escolhe(o){Object.assign(salvo,o);guarda();corpo=null},get arma(){return ARMAS.find(a=>a.id===salvo.arma)??ARMAS[0]},get estilo(){return estilo()},get noMar(){return onde==='mar'},set noMar(v){onde=v?'mar':''},get onde(){return onde},set onde(v){onde=v||''},
    // Those there are to choose from here.
    get lista(){const l=TRAJES.filter(t=>t.id==='nada'||(onde==='mar'?t.mar:!t.mar&&(onde==='areia'||!t.areia)));return onde==='areia'?l.sort((a,b)=>!!b.areia-!!a.areia):l},veste(id){Object.assign(salvo,onde?{[onde]:id}:{traje:id,quis:true});guarda();corpo=null},
    // `jato`: how hard the pack pushes, 0 to 1.
    passo(dt,actor,jato=0){
      if(!ligado)return;const c=actor?.corpo;if(c&&(c!==corpo||id!==marcaDe()))veste(c);if(!corpo)return
      forca.value+=(jato-forca.value)*(1-exp(-dt*(jato>forca.value?18:9)));jatos.visible=forca.value>.03;if(armado)empunha();const m=posto.find(m=>m.name==='Arma');if(m)m.visible=armado
    },
    // Where the shot comes out, and where the two jets are.
    bocal(out=boca){if(!mao)return null;return out.set(-.30*k*1.12,.034*k,0).applyMatrix4(mao.matrixWorld)},
    tubos(){if(!jatos)return [];jatos.updateWorldMatrix(true,false);return jatos.children.map(m=>m.position.clone().applyMatrix4(jatos.matrixWorld))},solta:tira}
}
