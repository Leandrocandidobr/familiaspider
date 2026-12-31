// The four who came to town last, put together as those of bichos.js are, and
// what they throw about. Capitão Rojão, for whom it is the feast of São João
// all the year round; Dona Enchente, who brings the rain with her; Tatu-Tanque,
// an armadillo that went to the army surplus; and Zé Carrapicho, a cactus with
// a leather hat and no manners.
import * as T from 'three'
import {tint,all,ball,block,rod,ring,limb,both,chapa,cano,avesso,U,F,TH,SH} from './moldes.js'
const {sin,cos,abs,PI,sqrt,max,min}=Math,TAU=2*PI,R90=PI/2
const vezes=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/n))
// Eyes that look down at you: the white, the dark, a spark in it, and the brow.
const olhos=(y,z,{x=.050,r=.034,cor=0x1c1512,luz=0,aba=0x2a1a12,bravo=.42}={})=>both(s=>[tint(ball(r,r*.92,r*.42,s*x,y,z,14),0xfffaf0,.12),tint(ball(r*.52,r*.60,r*.30,s*(x-.006),y-.003,z+r*.30,10),cor,luz),tint(ball(r*.16,r*.16,r*.14,s*(x-.006)+.007,y+.010,z+r*.52,6),0xffffff,.6),
  tint(chapa([[0,0],[r*2.3,r*bravo*2.4],[r*2.4,r*bravo*2.4-.016],[.002,-.020]],.016).scale(s,1,1).rotateY(s*.26).translate(s*(x-r*1.05),y+r*.86,z+.004),aba)])

// --- Capitão Rojão -----------------------------------------------------------------
const PALHA=0xe9c069,PALHA2=0xb98a35,XAD=0x2c9a7a,XAD2=0xf2b632,PELE=0xa86c45,OURO=0xffc93a,JEANS=0x9a7448,COURO=0x5b3a22,ESTOPIM=0xf0e0b4,FESTA=[0xffd23f,0x35c0e8,0xff5fae,0x5fd36a,0xff8a2a,0xf4f0ff]
// A rocket on its stick, nose up, its foot at the origin.
const rojaozinho=(cor,k=1,vara=true)=>[tint(rod(.034*k,.034*k,.17*k,12).translate(0,.085*k,0),cor),tint(new T.ConeGeometry(.044*k,.080*k,12).translate(0,.21*k,0),OURO,.15),tint(ring(.035*k,.007*k,12,6).rotateX(R90).translate(0,.055*k,0),0xfffbef),tint(ring(.035*k,.007*k,12,6).rotateX(R90).translate(0,.125*k,0),0xfffbef),...vara?[tint(rod(.006*k,.006*k,.30*k,5).translate(.030*k,-.10*k,0),PALHA2)]:[],tint(rod(.010*k,.018*k,.03*k,8).translate(0,-.012*k,0),COURO)]
const gira=(l,x,y,z,rx=0,ry=0,rz=0)=>l.flat(9).map(g=>g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z))
const rojao=()=>{
  const aba=new T.CylinderGeometry(.300,.300,.020,40,2),p=aba.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>.2){const a=Math.atan2(x,z),k=1+.035*sin(a*17)+.03*sin(a*29+1);p.setX(i,x*k);p.setZ(i,z*k)}p.setY(i,p.getY(i)+(r/.3)**2*(.030+.042*abs(sin(Math.atan2(x,z)))))}aba.computeVertexNormals()
  const xad=(r,y,sz=.76)=>tint(ring(r,.010,26,6).rotateX(R90).scale(1,1,sz).translate(0,y,0),XAD2)
  return {
    head:all([tint(ball(.140,.142,.134,0,.155,0,22),PELE),tint(ball(.105,.060,.085,0,.070,.035,16),0x8f5836),tint(rod(.075,.085,.08).translate(0,.02,0),PELE),tint(ball(.030,.030,.036,0,.140,.140,12),0xbd6a48),both(s=>[tint(ball(.036,.022,.018,s*.088,.118,.105,10),0xc8704c),tint(ball(.026,.038,.026,s*.142,.150,.0,10),PELE)]),olhos(.190,.112,{x:.056,r:.036}),
      // A grin with a tooth gone, a beard to a point, and for a moustache two fuses, lit.
      tint(ball(.056,.024,.020,0,.064,.112,14),0x5c1a14),tint(block(.028,.018,.010,-.018,.074,.130),0xfffaf0),tint(block(.018,.018,.010,.028,.074,.129),0xfffaf0),
      tint(new T.ConeGeometry(.044,.110,10).rotateX(PI).scale(1,1,.70).translate(0,-.002,.098),0x1d1512),tint(ball(.052,.026,.030,0,.044,.094,12),0x1d1512),
      both(s=>[tint(cano([[s*.004,.104,.150],[s*.060,.090,.152],[s*.130,.098,.122],[s*.200,.142,.078],[s*.205,.205,.066],[s*.150,.206,.070]],u=>.0135-.004*u,26,8),ESTOPIM),vezes(5,i=>tint(ring(.0135,.003,8,4).rotateY(R90).translate(s*(.030+.036*i),.094+.004*i*i*.5,.151-.013*i),0x8a5a2c)),tint(ball(.020,.020,.020,s*.150,.206,.070,10),0xffe27a,1.6),vezes(4,i=>tint(new T.ConeGeometry(.007,.050,4).translate(0,.032,0).rotateZ(i*R90+.5).translate(s*.150,.206,.074),0xffb030,1.4))])]),
    hair:all([tint(aba.translate(0,.268,-.010),PALHA),tint(rod(.118,.152,.120,24).translate(0,.330,-.010),PALHA),tint(ball(.119,.038,.119,0,.388,-.010,20),PALHA),tint(ring(.150,.017,28).rotateX(R90).translate(0,.292,-.010),XAD),[.312,.334,.356].map(y=>tint(ring(.150-.40*(y-.270),.004,24,5).rotateX(R90).translate(0,y,-.010),PALHA2)),
      vezes(9,i=>{const a=i*2.3;return tint(new T.ConeGeometry(.006,.09,4).rotateX(1.25).rotateY(a).translate(sin(a)*.300,.300,cos(a)*.300-.010),PALHA2)}),
      // Little flags all round the brim.
      vezes(12,i=>{const a=(i+.5)/12*TAU;if(abs(a-TAU)<.5||a<.5)return [];return tint(chapa([[-.030,0],[.030,0],[.030,-.070],[0,-.046],[-.030,-.070]],.006).rotateY(a).translate(sin(a)*.272,.272,cos(a)*.272-.010),FESTA[i%5])}),
      gira(rojaozinho(0xff5fae,1.15),.070,.360,-.030,.10,0,-.62),tint(block(.070,.050,.012).rotateZ(.3).translate(-.055,.342,.122),0x35c0e8)]),
    torso:all([tint(ball(.232,.160,.170,0,.360,0,22),XAD),tint(new T.CylinderGeometry(.222,.200,.34,24).scale(1,1,.80).translate(0,.175,.006),XAD),tint(ball(.180,.150,.150,0,.140,.045,20),XAD),xad(.226,.075,.86),xad(.231,.170,.84),xad(.236,.265,.80),both(s=>[tint(block(.014,.36,.012).translate(s*.092,.215,.178),XAD2),tint(ball(.098,.082,.092,s*.205,.415,0,14),XAD),tint(ring(.080,.009,18,6).rotateZ(R90).translate(s*.225,.410,0),XAD2)]),
      vezes(4,i=>tint(ball(.013,.013,.009,0,.075+.095*i,.196-.004*i,8),0xfffbef)),tint(chapa([[-.085,.0],[0,-.075],[.085,0],[.060,.030],[0,-.030],[-.060,.030]],.030).translate(0,.468,.125),OURO),
      // A belt of crackers over one shoulder, and a battery of rockets on his back.
      tint(ring(.258,.026,30,8).scale(1,1,.76).rotateX(R90).rotateZ(.80).translate(0,.255,.008),COURO),vezes(7,i=>{const a=(i-3)*.27,c=cos(a);return tint(rod(.017,.017,.085,8).rotateZ(.80).translate(-sin(a)*.182,.255+sin(-a)*.186,.170+.045*c),FESTA[i%6],.05)}),
      tint(block(.38,.20,.09,0,.330,-.205),COURO),tint(block(.40,.028,.105,0,.405,-.205),OURO,.1),[-.125,0,.125].map((x,i)=>[tint(rod(.054,.054,.26,14).translate(x,.360,-.235),0x39404f),tint(ring(.055,.010,16,6).rotateX(R90).translate(x,.488,-.235),OURO,.15),gira(rojaozinho([0x35c0e8,0xffd23f,0x5fd36a][i],1.25,false),x,.500,-.235)])]),
    hips:all([tint(ball(.200,.130,.165,0,.0,.008,18),JEANS),tint(ring(.196,.020,24).rotateX(R90).scale(1,1,.86).translate(0,.066,.004),COURO),tint(ball(.040,.032,.016,0,.066,.176,12),OURO,.25),tint(block(.080,.070,.014).rotateZ(.2).translate(.085,-.045,.150),0xd9382c),tint(block(.056,.048,.018).rotateZ(-.1).translate(.085,-.045,.152),OURO)]),
    upper:all([tint(limb(.080,.070,U,14),XAD),[.08,.17].map(y=>tint(ring(.078-.03*y,.008,16,6).rotateX(R90).translate(0,-y,0),XAD2))]),fore:all([tint(limb(.064,.056,F,12),PELE),tint(ring(.068,.018,16).rotateX(R90).translate(0,-.030,0),XAD),tint(ring(.058,.013,14).rotateX(R90).translate(0,-F+.02,0),COURO)]),
    // In each fist a tube, and something in it.
    hand:all([tint(ball(.060,.060,.056,0,-.040,0,14),PELE),both(s=>tint(ball(.018,.030,.020,s*.030,-.058,.046,8),PELE)),tint(rod(.042,.040,.190,14).translate(0,-.135,.0),0x35c0e8),[.070,.140,.205].map((y,i)=>tint(ring(.043,.007,14,6).rotateX(R90).translate(0,-y,0),i%2?0xfffbef:OURO)),tint(ball(.032,.018,.032,0,-.232,0,12),0xffb030,1.5)]),
    thigh:all([tint(limb(.106,.086,TH,14),JEANS),tint(block(.074,.084,.014).rotateZ(.12).translate(0,-.300,.084),0x35c0e8),tint(block(.030,.034,.016).rotateZ(-.2).translate(.012,-.292,.086),OURO)]),shin:all([tint(limb(.084,.074,SH,14),JEANS),tint(rod(.090,.082,.170,16).translate(0,-.330,0),COURO),tint(ring(.090,.010,16,6).rotateX(R90).translate(0,-.250,0),0x8d5c36)]),shoe:all([tint(ball(.084,.064,.142,0,.004,.042,14),COURO),tint(block(.120,.026,.240,0,-.044,.038),0x2a1a12),tint(ball(.050,.030,.040,0,.016,.150,10),0x8d5c36)])
  }
}

// --- Dona Enchente --------------------------------------------------------------------
const AGUA=0x8fdcf7,AGUA2=0x2f8fe0,FUNDA=0x1c5fb4,ESPUMA=0xf2fcff,CAPA=0xffd02a,CAPA2=0xd99a12,BOTA=0xe5402f,FREVO=[0xe5402f,0xffd02a,0x2fae5a,0x2f7fe0]
const enchente=()=>{
  // Eight slices of an umbrella, each its own colour, sagging between the ribs.
  const gomo=i=>{const g=new T.SphereGeometry(.46,7,9,i/8*TAU,TAU/8,0,PI*.355),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),r=Math.hypot(x,z),a=((Math.atan2(z,-x)+TAU)%TAU)/TAU*8,f=a-Math.floor(a+1e-6),b=sin(PI*max(0,min(1,f)));const q=r/.413;p.setY(k,y+.045*b*q*q)}g.computeVertexNormals();return g}
  const mecha=(x,y,z,l,w,cor,k=1)=>tint(cano([[x,y,z],[x*1.35,y-.10*l,z-.09],[x*1.10+.05*w,y-.30*l,z-.10],[x*1.5-.04*w,y-.52*l,z-.05],[x*1.9+.05*w,y-.72*l,z-.14]],u=>.052*k*(1-u)**.6*(1+.24*sin(u*13+w*3))+.004,20,8),cor,.12)
  const saia=(()=>{const g=new T.CylinderGeometry(.140,.335,.44,36,5,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=(.22-y)/.44,a=Math.atan2(x,z),q=1+.055*k*sin(a*7);p.setXYZ(i,x*q,y-.22,z*q*.92)}g.computeVertexNormals();return g})()
  return {
    head:all([tint(ball(.124,.146,.126,0,.160,.004,22),AGUA,.10),tint(rod(.042,.054,.08).translate(0,.03,0),AGUA,.1),olhos(.186,.108,{x:.050,r:.036,cor:FUNDA,luz:.5,aba:FUNDA,bravo:.5}),both(s=>[vezes(3,i=>tint(new T.ConeGeometry(.005,.034,4).rotateZ(-s*(.5+.45*i)).translate(s*(.080+.008*i),.216-.012*i,.108-.006*i),FUNDA)),tint(ball(.030,.018,.010,s*.076,.124,.102,10),0xff9ab8),tint(ball(.017,.024,.017,s*.124,.082,.012,10),0xffffff,.7),tint(new T.ConeGeometry(.012,.030,8).translate(s*.124,.112,.012),0xffffff,.7)]),
      tint(ball(.036,.016,.016,0,.082,.116,12),0xd32f6a,.12),tint(ball(.036,.007,.018,0,.084,.120,12),0x7c1640),tint(ball(.015,.017,.020,0,.136,.128,8),0xb8ecff,.1)]),
    hair:all([tint(ball(.138,.112,.134,0,.236,-.020,20),AGUA2,.12),
      // It runs down her back and never gets there.
      [[-.125,.250,-.020,.72,1,AGUA2,1],[.125,.250,-.020,.76,-1,AGUA2,1],[-.070,.260,-.090,.98,-1,FUNDA,1.2],[.075,.260,-.090,1.04,1,FUNDA,1.2],[0,.270,-.110,1.12,.4,AGUA2,1.35],[-.110,.262,.045,.48,-1,0x66c8f5,.72],[.110,.262,.045,.44,1,0x66c8f5,.72]].map(m=>mecha(...m)),
      vezes(6,i=>tint(ball(.017,.022,.017,-.24+.10*i+.02*(i%2),-.22-.07*((i*3)%4)*.6,-.16-.03*(i%2),8),ESPUMA,.4)),
      // The only dry place in town.
      vezes(8,i=>tint(gomo(i).translate(0,.0,-.010),FREVO[i%4])),tint(new T.SphereGeometry(.452,30,8,0,TAU,0,PI*.35).scale(-1,1,1).translate(0,-.006,-.010),0x8d2a22),vezes(8,i=>{const a=i/8*TAU;return [tint(ball(.011,.011,.011,sin(a)*.413,.205,cos(a)*.413-.010,8),0xffffff,.3)]}),tint(rod(.010,.012,.28,8).translate(0,.400,-.010),0xe8ecf2),tint(ball(.020,.028,.020,0,.542,-.010,10),OURO,.3)]),
    torso:all([tint(ball(.172,.132,.126,0,.388,0,20),CAPA),tint(new T.CylinderGeometry(.160,.122,.32,22).scale(1,1,.80).translate(0,.215,0),CAPA),tint(ring(.106,.038,22,8).rotateX(R90).scale(1.1,1,.95).translate(0,.482,-.004),CAPA2),tint(chapa([[-.010,.0],[.010,0],[.012,-.36],[-.012,-.36]],.010).translate(0,.450,.126),CAPA2),[.36,.27,.18].map((y,i)=>tint(ball(.021,.021,.012,.036,y,.128-.012*i,10),FUNDA,.2)),both(s=>[tint(ball(.080,.070,.076,s*.180,.420,0,14),CAPA),tint(chapa([[0,0],[.075,-.012],[.050,-.070],[-.004,-.052]],.012).scale(s,1,1).translate(s*.040,.470,.112),CAPA2)]),tint(rod(.130,.135,.030,22).scale(1,1,.82).translate(0,.080,0),FUNDA)]),
    hips:all([tint(ball(.134,.090,.112,0,.030,0,16),CAPA),tint(saia.clone().translate(0,.080,0),CAPA),tint(avesso(saia).translate(0,.080,0),CAPA2),tint(ring(.334,.013,36,6).rotateX(R90).scale(1,1,.92).translate(0,-.360,0),CAPA2),both(s=>tint(block(.105,.060,.014).rotateX(-.42).rotateY(s*.55).translate(s*.150,-.105,.160),CAPA2)),vezes(9,i=>{const a=i*2.4;return tint(ball(.013,.020,.013,sin(a)*(.24+.01*(i%4)),-.180-.02*(i%5)*2,cos(a)*(.225+.008*(i%3)),7),ESPUMA,.5)})]),
    upper:all([tint(limb(.060,.056,U,14),CAPA)]),fore:all([tint(limb(.056,.056,.10,12),CAPA),tint(new T.CylinderGeometry(.056,.094,F-.05,18,1,true).translate(0,-F/2+.005,0),CAPA),tint(avesso(new T.CylinderGeometry(.056,.094,F-.05,18,1,true)).translate(0,-F/2+.005,0),CAPA2),tint(ring(.094,.010,18,6).rotateX(R90).translate(0,-F+.030,0),CAPA2)]),
    hand:all([tint(limb(.038,.036,.07,10),AGUA,.12),tint(ball(.044,.056,.034,0,-.075,0,12),AGUA,.12),[-.026,0,.026].map((x,i)=>tint(ball(.012,.036,.012,x,-.128+.006*abs(i-1),.004,8),AGUA,.12)),tint(ball(.013,.028,.013,.044,-.082,.014,8),AGUA,.12)]),
    thigh:tint(limb(.074,.060,TH,14),AGUA2,.10),shin:all([tint(limb(.056,.052,.20,12),AGUA2,.1),tint(rod(.084,.070,.290,18).translate(0,-.275,0),BOTA),tint(ring(.084,.013,18,8).rotateX(R90).translate(0,-.130,0),0xffffff)]),shoe:all([tint(ball(.074,.066,.132,0,.006,.040,14),BOTA),tint(block(.118,.028,.236,0,-.046,.040),0xffffff)])
  }
}

// --- Tatu-Tanque -------------------------------------------------------------------------
const CASCO=0x7f8c49,CASCO2=0x59652f,CASCO3=0xa3b063,TATU=0xd1a87e,TATU2=0xa97f58,BARRIGA=0xeccfa6,ACO=0xc4ccd6,FERRO=0x343a40
const estrelinha=(r,cor,l=.1)=>tint(chapa(vezes(10,i=>{const a=i/10*TAU,q=i%2?r*.44:r;return [sin(a)*q,cos(a)*q]}),.012),cor,l)
const garras=(n,l,cor=0xf6ecd2)=>vezes(n,i=>{const x=(i-(n-1)/2)*.044;return tint(new T.ConeGeometry(.016,l,8).rotateX(PI).translate(x,-l/2,0),cor)})
const tatu=()=>{
  // The plates: hoops over the back, wider in the middle, the front of them open.
  const placa=(y,i)=>{const k=(y-.20)/.34,r=.338*sqrt(max(.06,1-k*k)),g=new T.TorusGeometry(r,.046,8,26,PI*1.36);return [tint(g.rotateZ(-PI*.18).rotateX(R90).rotateY(PI).scale(1,1.15,.96).translate(0,y,-.060),i%2?CASCO:CASCO3),vezes(7,j=>{const a=PI+(j-3)*.42;return tint(ball(.016,.016,.012,sin(a)*(r+.044),y,cos(a)*(r+.042)*.96-.060,7),CASCO2)})]}
  return {
    head:all([tint(ball(.128,.120,.128,0,.130,.012,20),TATU),tint(new T.CylinderGeometry(.040,.096,.200,16).rotateX(R90).translate(0,.098,.170),TATU),tint(ball(.040,.036,.034,0,.100,.274,12),0x3a2620),both(s=>[tint(ball(.008,.008,.008,s*.014,.108,.304,6),0x120a08),tint(ball(.024,.020,.050,s*.044,.078,.196,10),BARRIGA),tint(ball(.034,.100,.022,0,.09,0,12).rotateZ(-s*.34).translate(s*.088,.205,-.045),TATU2),tint(ball(.020,.070,.014,0,.09,.014,10).rotateZ(-s*.34).translate(s*.088,.205,-.043),0xe9a59a)]),
      olhos(.160,.112,{x:.058,r:.032,aba:CASCO2,bravo:.55}),tint(ball(.040,.010,.030,0,.052,.215,12),0x5c1a14),both(s=>tint(new T.ConeGeometry(.010,.030,6).translate(s*.022,.066,.236),0xfffaf0)),tint(rod(.078,.095,.10,14).translate(0,.015,-.01),TATU2)]),
    // A helmet, its strap, and a lamp on it.
    hair:all([tint(new T.SphereGeometry(.156,24,10,0,TAU,0,R90*1.05).scale(1,.92,1.04).translate(0,.168,-.006),CASCO),tint(ring(.158,.015,28,8).rotateX(R90).scale(1,1,1.04).translate(0,.166,-.006),CASCO2),both(s=>tint(rod(.007,.007,.17,6).rotateZ(s*.16).translate(s*.142,.080,.030),COURO)),tint(rod(.040,.044,.040,16).rotateX(R90).translate(0,.262,.128),FERRO),tint(ball(.034,.034,.018,0,.262,.150,12),0xfff2b0,1.5),estrelinha(.034,OURO,.2).rotateY(.75).translate(.104,.230,.094),estrelinha(.034,OURO,.2).rotateY(-.75).translate(-.104,.230,.094)]),
    torso:all([tint(ball(.250,.262,.205,0,.215,.052,24),BARRIGA),tint(ball(.318,.345,.265,0,.210,-.075,26),CASCO2),[-.045,.050,.145,.240,.335,.425].map(placa),[.10,.17,.24].map(y=>tint(ring(.196,.007,22,5).rotateX(R90).scale(1,1,.60).translate(0,y,.128),0xd3b083)),
      both(s=>[tint(ball(.120,.104,.120,s*.262,.410,-.010,16),CASCO),tint(ring(.106,.014,18,6).rotateZ(R90).translate(s*.300,.408,-.010),CASCO3),tint(new T.ConeGeometry(.030,.085,10).rotateZ(-s*1.05).translate(s*.372,.455,-.010),ACO,.1)]),
      // The gun of it, over the right shoulder.
      tint(rod(.088,.100,.090,20).translate(-.150,.560,-.120),FERRO),tint(ball(.086,.062,.086,-.150,.606,-.120,16),CASCO),tint(rod(.034,.040,.400,16).rotateX(R90-.06).translate(-.150,.630,.110),FERRO),tint(rod(.050,.050,.070,16).rotateX(R90-.06).translate(-.150,.642,.300),CASCO3),tint(rod(.030,.030,.012,14).rotateX(R90-.06).translate(-.150,.644,.338),0x0c0d10),
      tint(ring(.235,.020,28,8).scale(1,1,.8).rotateX(R90).rotateZ(-.72).translate(.0,.225,.070),COURO),estrelinha(.052,OURO,.25).translate(.062,.300,.262)]),
    hips:all([tint(ball(.226,.150,.196,0,.0,.0,20),CASCO2),tint(ring(.216,.028,26,8).rotateX(R90).scale(1,1,.88).translate(0,.066,0),COURO),tint(block(.085,.062,.024).translate(0,.066,.196),OURO,.2),both(s=>tint(ball(.050,.058,.050,s*.165,-.030,.120,12),CASCO3)),tint(cano([[0,-.010,-.170],[0,-.085,-.300],[.02,-.080,-.420],[.0,-.020,-.520]],u=>.064*(1-u)+.012,14,10),TATU2),[.24,.46,.68].map((u,i)=>tint(ring(.064*(1-u)+.024,.010,14,6).rotateX(.5-i*.5).translate(.01*i,-.055-.018*i+.02*i*i,-.262-.085*i),CASCO3))]),
    upper:all([tint(limb(.092,.080,U,14),TATU),tint(ball(.104,.086,.104,0,-.02,0,16),CASCO)]),fore:all([tint(limb(.084,.096,F,14),TATU2),[.045,.110,.175].map((y,i)=>tint(ring(.092+.006*i,.018,18,8).rotateX(R90).translate(0,-y,0),i%2?CASCO3:CASCO))]),
    hand:all([tint(ball(.094,.082,.086,0,-.050,0,16),TATU),garras(3,.110).map(g=>g.rotateX(-.25).translate(0,-.108,.030))]),
    thigh:all([tint(limb(.122,.100,TH,14),TATU2)]),shin:all([tint(limb(.100,.100,SH,14),TATU),[.10,.19,.28].map((y,i)=>tint(ring(.106,.019,18,8).rotateX(R90).translate(0,-y,0),i%2?CASCO3:CASCO)),tint(ball(.092,.080,.060,0,-.02,.070,14),CASCO)]),shoe:all([tint(ball(.104,.068,.155,0,-.002,.040,14),TATU2),[-1,0,1].map(i=>tint(new T.ConeGeometry(.018,.085,8).rotateX(R90).translate(i*.050,-.030,.205),0xf6ecd2))])
  }
}
// Shut up in itself: what rolls.
export const bola=()=>all([tint(ball(.60,.60,.60,0,0,0,26),CASCO2),[-.42,-.28,-.14,0,.14,.28,.42].map((x,i)=>tint(ring(sqrt(.36-x*x)+.012,.062,30,8).rotateY(R90).translate(x,0,0),i%2?CASCO:CASCO3)),both(s=>[tint(ball(.10,.24,.24,s*.52,0,0,16),TATU2),tint(ball(.05,.10,.10,s*.60,0,0,12),TATU)]),vezes(8,i=>{const a=i/8*TAU;return both(s=>tint(ball(.026,.026,.026,s*.07,sin(a)*.655,cos(a)*.655,7),OURO,.1))})])

// --- Zé Carrapicho ---------------------------------------------------------------------------
const CACTO=0x4fa04c,CACTO2=0x2f7440,CACTO3=0x86c662,ESPINHO=0xfaf0cf,CHAPEU=0x8f5b32,CHAPEU2=0x5e3a1f,LENCO=0xd9382c
// A bush of thorns: from a point out along the way it faces.
const tufo=(x,y,z,nx,ny,nz,l=.055)=>{const n=new T.Vector3(nx,ny,nz).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n);return [0,1,2].map(i=>{const g=new T.ConeGeometry(.0055,l,4).translate(0,l*.45,0);if(i)g.rotateZ(i===1?.62:-.62).rotateY(i);return tint(g.applyQuaternion(q).translate(x,y,z),ESPINHO,.08)})}
// A trunk with ribs down it: `n` of them.
const gomos=(r0,r1,l,n=9,sz=1)=>{const g=new T.CylinderGeometry(r0,r1,l,n*4,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<1e-4)continue;const a=Math.atan2(x,z),k=1+.10*(abs(cos(a*n/2))-.55);p.setX(i,x*k);p.setZ(i,z*k*sz)}g.computeVertexNormals();return g}
const flor=(x,y,z,k=1)=>[vezes(7,i=>{const a=i/7*TAU;return tint(ball(.020*k,.036*k,.009*k,0,.036*k,0,8).rotateX(.55).rotateY(0).rotateZ(a).translate(x,y,z),i%2?0xff7ab8:0xffa3cf,.12)}),tint(ball(.018*k,.018*k,.018*k,x,y,z+.012*k,8),OURO,.4)]
const carrapicho=()=>{
  // The brim turned up before and behind, a half moon with stars on it.
  const lua=(k)=>{const pts=[];for(let i=0;i<=18;i++){const a=-1.18+2.36*i/18;pts.push([sin(a)*.315*k,cos(a)*.250*k-.055])}for(let i=0;i<=10;i++){const a=.95-1.9*i/10;pts.push([sin(a)*.250*k,cos(a)*.030*k-.062])}return chapa(pts,.022)}
  return {
    head:all([tint(gomos(.128,.132,.200,9).translate(0,.140,0),CACTO),tint(ball(.128,.075,.128,0,.238,0,22),CACTO),tint(rod(.080,.098,.08,14).translate(0,.020,0),CACTO2),olhos(.176,.116,{x:.052,r:.037,aba:0x241509,bravo:.62}),tint(ball(.034,.046,.040,0,.132,.140,12),CACTO3),tufo(0,.150,.176,0,.3,1,.04),
      // A moustache to be proud of, and one tooth of gold.
      both(s=>tint(cano([[s*.004,.100,.150],[s*.060,.098,.156],[s*.120,.072,.128],[s*.176,.084,.092],[s*.206,.128,.074]],u=>.030*sin(PI*(.18+.80*u))+.004,18,8),0x241509)),tint(ball(.048,.014,.016,0,.062,.124,12),0x3c0f0c),tint(block(.018,.016,.010,.014,.066,.138),OURO,.45),
      [[-.13,.21,.02,-1,.2,.1],[.13,.12,.03,1,0,.2],[-.12,.10,-.05,-1,0,-.4],[.11,.22,-.07,.9,.3,-.6],[0,.16,-.135,0,.1,-1]].map(t=>tufo(...t))]),
    hair:all([tint(ball(.150,.092,.150,0,.262,-.006,22),CHAPEU),tint(ring(.150,.020,26,8).rotateX(R90).translate(0,.248,-.006),CHAPEU2),tint(lua(1).rotateX(-.10).translate(0,.300,.140),CHAPEU),tint(lua(.94).rotateX(.10).rotateY(PI).translate(0,.292,-.150),CHAPEU2),tint(cano([[-.292,.330,.156],[-.180,.440,.142],[0,.488,.136],[.180,.440,.142],[.292,.330,.156]],.011,24,6),0xe9c27a),
      [[0,.405,.062],[-.150,.365,.046],[.150,.365,.046]].map(([x,y,r])=>estrelinha(r,OURO,.35).rotateX(-.10).translate(x,y,.152)),[-.078,.078].map(x=>tint(rod(.018,.018,.012,12).rotateX(R90).translate(x,.330,.156),ACO,.3)),vezes(5,i=>tint(ball(.012,.012,.008,(i-2)*.046,.290,.158,8),OURO,.4)),both(s=>tint(rod(.008,.008,.20,6).rotateZ(s*.20).translate(s*.138,.160,.040),CHAPEU2)),flor(.120,.440,.170,1.05)]),
    torso:all([tint(ball(.205,.130,.165,0,.385,0,24),CACTO),tint(gomos(.205,.180,.36,12,.86).translate(0,.205,0),CACTO),
      // Two belts of thorns across it, and the scarf.
      both(s=>[tint(ring(.262,.024,30,8).scale(1,1,.80).rotateX(R90).rotateZ(s*.86).translate(0,.230,.004),CHAPEU),vezes(8,i=>{const a=(i-3.5)*.235;return tint(new T.ConeGeometry(.011,.060,6).rotateZ(s*.86).translate(-s*sin(a)*.170,.230-sin(a)*.196,.172+.034*cos(a)),OURO,.3)})]),
      tint(ring(.108,.036,24,8).rotateX(R90).scale(1.1,1,1).translate(0,.482,0),LENCO),tint(chapa([[-.090,.014],[.090,.014],[.016,-.140],[-.030,-.120]],.022).rotateX(-.12).translate(0,.472,.128),LENCO),vezes(4,i=>tint(ball(.010,.010,.008,-.030+.020*i,.440-.018*i,.152,6),0xfff4e0)),
      both(s=>[tint(ball(.092,.084,.092,s*.205,.420,0,16),CACTO),tufo(s*.245,.470,.02,s*.8,.7,.1),tufo(s*.200,.20,.03,s,0,.3)]),tufo(.10,.10,.165,.2,0,1),tufo(-.13,.33,-.14,-.3,.1,-1),tufo(.10,.22,-.165,.1,0,-1)]),
    hips:all([tint(ball(.186,.120,.158,0,.0,0,18),CHAPEU),tint(ring(.184,.026,26,8).rotateX(R90).scale(1,1,.86).translate(0,.062,0),CHAPEU2),tint(rod(.044,.044,.018,20).rotateX(R90).translate(0,.062,.172),OURO,.35),estrelinha(.026,LENCO,.2).translate(0,.062,.184),
      // The skirt of his leather coat.
      vezes(9,i=>{const a=(i-4)*.62+PI;return tint(chapa([[-.062,.05],[.062,.05],[.078,-.165],[.040,-.185],[0,-.160],[-.040,-.185],[-.078,-.165]],.014).rotateX(-.20).translate(0,-.010,.168).rotateY(a),i%2?CHAPEU:0xa56c3e)})]),
    upper:all([tint(gomos(.076,.072,U,7).translate(0,-U/2,0),CACTO),tint(ball(.078,.066,.078,0,0,0,14),CACTO),tint(ball(.072,.062,.072,0,-U,0,14),CACTO),tufo(.070,-.13,0,1,0,.2,.05),tufo(-.05,-.16,.05,-.6,0,.7,.05)]),
    fore:all([tint(gomos(.074,.092,F,8).translate(0,-F/2,0),CACTO),tint(ball(.074,.060,.074,0,0,0,14),CACTO),tint(ring(.090,.020,18,8).rotateX(R90).translate(0,-F+.040,0),CHAPEU),tufo(.080,-.10,.02,1,0,.2,.06),tufo(-.076,-.12,.02,-1,0,.2,.06),tufo(0,-.13,-.082,0,0,-1,.06)]),
    hand:all([tint(ball(.092,.090,.084,0,-.055,0,16),CACTO3),tint(ball(.030,.050,.030,.082,-.045,.026,10),CACTO3),[-1,0,1].map(i=>tint(new T.ConeGeometry(.013,.090,6).rotateX(PI).translate(i*.042,-.160,.010),ESPINHO,.1))]),
    thigh:tint(limb(.100,.084,TH,14),CHAPEU),shin:all([tint(limb(.084,.076,SH,14),CHAPEU),tint(rod(.092,.080,.150,16).translate(0,-.325,0),CHAPEU2),[.07,.15,.23].map(y=>tint(ball(.013,.013,.009,0,-y,.086-.014*y*4,8),OURO,.3))]),shoe:all([tint(ball(.076,.056,.134,0,.004,.042,14),CHAPEU2),tint(block(.124,.024,.240,0,-.044,.040),0x3b2412),tint(block(.128,.022,.034,0,-.004,.095),0xe9c27a)])
  }
}
export const novatos={rojao,enchente,tatu,carrapicho}

// --- What they throw about ----------------------------------------------------------------------
// A rocket coming down, nose first; an iron ball; a bush that rolls; a column of water; and a wave.
export const foguete=()=>all(gira([...rojaozinho(XAD,3.2),...vezes(3,i=>tint(chapa([[0,0],[.13,-.06],[.13,-.20],[0,-.10]],.014).translate(.10,.20,0).rotateY(i*TAU/3),0x35c0e8))],0,.86,0,PI))
export const bala=()=>all([tint(ball(.30,.30,.30,0,.30,0,20),0x2b3038),tint(ring(.302,.022,28,8).rotateX(R90).translate(0,.30,0),0x59626e),tint(ball(.07,.07,.04,-.11,.42,.235,8),0xaeb8c4,.25)])
export const moita=()=>all([vezes(9,i=>{const r=.40+.06*((i*7)%5)/5;return tint(ring(r,.020,20,5).scale(1,1+.12*sin(i*3),1).rotateX(i*1.13).rotateY(i*.71).rotateZ(i*.37),i%3?0xb98a4a:0x8d6330)}),vezes(16,i=>{const v=new T.Vector3(sin(i*2.4)*sqrt(1-((i/8)-1)**2),i/8-1,cos(i*2.4)*sqrt(1-((i/8)-1)**2)),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v);return tint(new T.ConeGeometry(.014,.20,4).translate(0,.50,0).applyQuaternion(q),i%2?0xd9b06a:0x8d6330)})])
export const jorro=()=>{const g=new T.CylinderGeometry(.42,.62,3,18,8,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),k=1+.13*sin(a*4+y*2.4)+.10*sin(a*7-y*3);p.setXYZ(i,x*k,y+1.5,z*k)}g.computeVertexNormals();return all([tint(g,0x86d6f7,.42),vezes(9,i=>{const a=i/9*TAU;return tint(ball(.20+.05*(i%3),.15,.20,sin(a)*.40,2.98+.09*(i%2),cos(a)*.40,9),ESPUMA,.35)}),tint(ball(.40,.22,.40,0,3.06,0,12),ESPUMA,.35),vezes(10,i=>{const a=i/10*TAU+.2;return tint(ball(.17,.11,.17,sin(a)*.72,.07,cos(a)*.72,8),ESPUMA,.3)})])}
export const onda=()=>{
  // Seen from the side, a claw; four metres of it, lower at the ends.
  const perfil=[[-1.15,0],[-.70,.26],[-.34,.74],[-.10,1.22],[.20,1.52],[.52,1.56],[.74,1.38],[.72,1.20],[.52,1.30],[.32,1.18],[.22,.86],[.26,.42],[.40,0]],C=new T.CatmullRomCurve3(perfil.map(([z,y])=>new T.Vector3(0,y,z))),M=26,L=22,pos=[],ix=[]
  for(let i=0;i<=L;i++){const u=i/L*2-1,k=.34+.66*cos(u*1.25)**.8;for(let j=0;j<=M;j++){const q=C.getPoint(j/M);pos.push(u*2.05,q.y*k*(1+.05*sin(i*2.1)),q.z*(.6+.4*k)-.30*u*u)}}
  for(let i=0;i<L;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,a+1,b+1,b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));g.setIndex(ix);g.computeVertexNormals()
  return all([tint(g,0x86d6f7,.42),vezes(15,i=>{const u=(i/14*2-1),k=.34+.66*cos(u*1.25)**.8;return [tint(ball(.17+.05*(i%3),.13,.16,u*1.95,1.42*k,.66*(.6+.4*k)-.30*u*u,9),ESPUMA,.35),tint(ball(.15,.09,.14,u*2.0,.05,.42-.30*u*u,8),ESPUMA,.3)]})])
}
