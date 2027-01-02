// The suits of the Esquadrão Dino (game/esquadrao): one colour and one
// dinosaur each, with a helmet that has something of it, plates, and a weapon
// that also shoots; and, for every day, a jacket of that colour.
//
// It stands beside what the heroes already wear (visuais.js, trajes.js) and
// changes nothing of it: it only steps in when one of these is put on, and
// takes itself off before anything else goes on.
import * as T from 'three'
import {aplicarVisual} from './visuais.js'
import {CORES} from './trajes.js'
import {placa,tubo,chifre,bola,recorte,dois,junta,METAL,CHUMBO,ESCURO} from '../game/esquadrao/forma.js'

const Q=Math.PI/2,{abs}=Math
// a: the colour; b: what is under it; c: the trims; d: what shines.
export const TINTAS={
  vermelho:{a:0xe0262c,b:0x23202c,c:0xffc22e,d:0xfff2d0},azul:{a:0x2266ea,b:0x1a2136,c:0xd3dbe8,d:0x66f2ff},preto:{a:0x343a4c,b:0x15171f,c:0xffb52e,d:0xff6a3c},
  verde:{a:0x17a552,b:0x17261f,c:0xffc22e,d:0xd8ff6a},rosa:{a:0xf0479c,b:0x2c1b2b,c:0xfff4fa,d:0xffd23c},amarelo:{a:0xffc21c,b:0x26242c,c:0xd3dbe8,d:0x49ffd0}
}
// The newcomers' colours in the suits that are won (trajes.js has the others').
const TONS={
  juan:{noite:{a:0x0f1f44,b:0x09132b,c:0x58d8ff,d:0xe6f6ff},natal:{a:0x146a3a,b:0xf6f2ea,c:0xc4161e,d:0xf4c33c},ouro:{a:0xe2a21c,b:0x182b52,c:0xfff0b8,d:0xffffff},mar:{a:0x1b63d8,b:0x35f0d0,c:0x0a2440,d:0xffd23c},resgate:{a:0xd8231f,b:0x1b63d8,c:0xf4d53a,d:0xf4f1e8},nacao:{a:0x231d33,b:0xb5182a,c:0xf2c53d,d:0xfff3dc},vida:{a:0x12a06c,b:0xfbfcf6,c:0xf2c53d,d:0x0c3b30}},
  kira:{noite:{a:0x2a2440,b:0xf0b52c,c:0x120f20,d:0xfff0b8},natal:{a:0xf6f2ea,b:0xc4161e,c:0x146a3a,d:0xf4c33c},ouro:{a:0xfff4d6,b:0xe0a128,c:0x3a2c18,d:0xffd76a},mar:{a:0xe6fbf6,b:0x18a7a4,c:0xffc23c,d:0x0f5f78},resgate:{a:0xf4d53a,b:0x23252e,c:0xd8231f,d:0xf4f1e8},nacao:{a:0xfff6e6,b:0xb5182a,c:0xf2c53d,d:0x231d33},vida:{a:0xfbfcf6,b:0x12a06c,c:0xf2c53d,d:0x0c4a39}}
}
for(const [nome,f] of Object.entries(CORES))CORES[nome]=quem=>TONS[quem]?.[nome]??f(quem)

const cabeca=`
uniform float dinoD;uniform vec4 medeD;uniform vec3 aD,bD,cD,dD;
float riscoD(float x,float r){float w=max(fwidth(x)*.62,.001);return 1.-smoothstep(r-w,r+w,abs(x));}
// A footprint with three toes.
float pegadaD(vec2 p){
  float d=length(p*vec2(1.,1.15)-vec2(0.,-.16))-.15;
  for(int i=-1;i<=1;i++){float a=float(i)*.62;vec2 v=vec2(sin(a),cos(a)),q=p-vec2(0.,-.14);float t=clamp(dot(q,v),.08,.50-.07*abs(float(i)));d=min(d,length(q-v*t)-(.115-.15*(t-.08)));}
  float w=max(fwidth(d)*.7,.002);return 1.-smoothstep(-w,w,d);
}
`
// vR: the point, at rest, in metres. x across, in shoulders; y up, in heads' heights; h from the chest, in shoulders.
const corpo=`
if(dinoD>.5){
  bool casa=dinoD>1.5;
  float x=abs(vR.x)/medeD.y,y=vR.y/medeD.x,z=vR.z/medeD.y,h=(vR.y-medeD.z)/medeD.y,luva=abs(vR.x)/medeD.w;bool braco=x>.94&&y>.64;
  if(tipo==6&&!(casa&&y>.95)){c0=aD;fio=0.;vidro=0.;brilho=.2;}
  // (A painted head, as the robot's, stays as it is over a jacket.)
  if((tipo==0||tipo==5||tipo==8||tipo==9)&&!(casa&&!braco&&y>.95)){
    vec3 m=bD;
    if(!casa){
      // Scales, on what is under the plates.
      vec2 e=vec2(braco?vR.x/medeD.y*6.:x*7.,(braco?z*6.:h*6.5));float f=step(.5,fract(e.y*.5))*.5;vec2 g=fract(vec2(e.x+f,e.y))-.5;m=mix(bD*1.55,bD,smoothstep(.34,.44,length(g*vec2(1.,1.2))));
      float v=h+.52-abs(x)*.78;                       // the plate of the chest comes down to a point
      if(!braco&&y>.60){if(v>0.)m=aD;m=mix(m,cD,riscoD(v,.035));if(z<0.&&v>0.)m=mix(aD*.82,cD,riscoD(x,.05));}
      if(!braco&&y>.60&&z>.05)m=mix(m,cD,pegadaD(vec2(vR.x/medeD.y,h+.02)*1.0));
      if(!braco&&y>.60&&abs(x-.80)<.10&&v<0.)m=aD;
      // One sleeve is whole, the other only from the elbow.
      if(braco){float s=vR.x<0.?.30:.60;if(luva>s)m=aD;m=mix(m,cD,riscoD(luva-s,.016));if(luva>.90)m=bD*1.3;if(vR.x<0.&&luva<.56)m=mix(m,cD,riscoD(fract(luva*14.)-.5,.10)*step(.36,luva));}
      if(y<.60&&y>.30&&abs(x-.56)>.24+.5*(y-.30))m=aD;
      if(y<.285){m=aD;m=mix(m,cD,riscoD(y-.278,.007));if(y<.03)m=bD;}
      if(!braco&&abs(y-.60)<.020)m=cD;
      brilho=.34;
    }else if(y>=.585||braco){
      bool aberta_=!braco&&z>.02&&x<.235&&y<.91;
      if(aberta_){m=vec3(.95,.94,.90);m=mix(m,aD,pegadaD(vec2(vR.x/medeD.y,h+.10)*2.1));}
      else{m=aD*(.93+.05*sin(x*28.+y*18.));if(!braco&&z>.01&&abs(x-.255)<.022&&y<.91)m=cD;if(!braco&&y<.612)m=aD*.55;
        if(!braco&&z<0.)m=mix(m,cD,pegadaD(vec2(vR.x/medeD.y,h+.02)*.92));if(braco&&abs(luva-.50)<.05)m=abs(luva-.50)<.018?dD:cD;if(braco&&luva>.88)m=aD*.55;}
    }else if(y>.135){m=mix(bD*1.9,vec3(.10,.13,.20),.5)*(.92+.07*sin(y*52.+x*19.));if(x>.60&&x<.645)m=aD;if(y<.162)m=m*1.35;}
    else{m=y<.034?vec3(.93):aD;if(y>.034&&y<.046)m=cD;}
    fio=0.;
    c0=m;
  }
}
`
const MATERIAL=()=>new T.ShaderMaterial({name:'Peças do esquadrão',side:T.DoubleSide,
  vertexShader:'attribute vec3 color,surface;varying vec3 n,c;varying float g;void main(){n=normalMatrix*normal;c=color;g=surface.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 n,c;varying float g;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float l=dot(N,normalize(vec3(.48,.74,.66)));
    vec3 k=c*(.36+.66*smoothstep(-.18,.36,l))+.12*pow(1.-abs(N.z),3.)+.34*pow(max(0.,dot(N,normalize(vec3(.24,.43,.85)))),38.);gl_FragColor=vec4(mix(k,c*1.5+.08,min(1.,g)),1.);}`})
let material=null

// --- The helmets --------------------------------------------------------------------------------
// In head's widths: 0 is the middle of the eyes.
const casco=(C,mais)=>junta([
  bola(1.0,1.20,1.16,C.a,0,.06,-.02,{n:18}),placa(1.50,.62,.74,CHUMBO,0,-.60,.62,{tx:1.14,c:.18}),placa(.84,.44,.34,C.a,0,-.66,1.02,{tx:1.3,c:.12}),...[-1,0,1].map(i=>placa(.10,.26,.10,ESCURO,i*.20,-.64,1.20,{c:.02})),
  // One broad eye from ear to ear.
  recorte([[-1.0,.16],[-.9,.34],[0,.20],[.9,.34],[1.0,.16],[.72,-.22],[.16,-.30],[0,-.20],[-.16,-.30],[-.72,-.22]],.30,0x0d1220,0,.02,.98),recorte([[-.84,.20],[-.1,.08],[-.1,-.02],[-.72,.06]],.34,C.d,0,.02,.99,{brilho:1.2}),recorte([[.84,.20],[.1,.08],[.1,-.02],[.72,.06]],.34,C.d,0,.02,.99,{brilho:1.2}),
  ...dois(s=>[tubo(.34,.30,.22,C.c,s*1.0,-.06,.02,{rz:Q,n:8}),tubo(.17,.17,.26,C.d,s*1.02,-.06,.02,{rz:Q,n:8,brilho:1})]),mais(C)])
const CASCOS={
  vermelho:C=>[[-.5,.55],[-.3,.85],[-.05,1.05],[.22,1.0],[.5,.72]].map(([t,h],i)=>recorte([[-.16,0],[.16,0],[.10,h],[-.06,h+.12]],.13,i%2?0xff8a1f:C.c,0,1.14-.9*t*t,-t*1.5+.1,{ry:-Q,rz:0,rx:-t*1.1})),
  azul:C=>[placa(.34,.24,1.7,C.c,0,1.20,-.10,{rx:-.10,c:.08}),placa(.20,.30,1.2,C.d,0,1.27,-.05,{rx:-.10,c:.06,brilho:.7}),...dois(s=>placa(.16,.20,1.3,C.c,s*.56,1.02,-.12,{rz:s*-.5,c:.06})),...[0,1].map(i=>placa(1.5-.2*i,.20,.5,i?C.c:C.a,0,-.5-.3*i,-.92,{c:.07}))],
  preto:C=>dois(s=>[chifre(.24,1.25,C.c,s*.78,1.10,.34,{rz:-s*.72,rx:.30,n:6}),tubo(.29,.29,.20,CHUMBO,s*.60,.84,.28,{rz:-s*.72,n:8}),placa(.70,.18,.34,C.c,s*.46,.56,1.0,{rz:s*.26,c:.06})]),
  verde:C=>[placa(1.3,.24,1.5,0x0b5f33,0,1.06,-.14,{tx:.7,c:.1}),...[-.38,.08,.54].flatMap(z=>[-.34,.34].map(x=>chifre(.17,.42,C.c,x,1.28-.22*Math.abs(z),-z+.02,{n:4}))),...dois(s=>[.34,-.10,-.54].map((z,i)=>chifre(.15,.52,C.c,s*(1.08-.06*i),.40,z,{rz:-s*1.25,n:4})))],
  rosa:C=>[recorte([[.95,.55],[.55,1.35],[-.6,2.55],[-2.05,2.85],[-1.62,1.65],[-1.55,.70],[-.6,.9]],.16,C.d,0,0,0,{ry:-Q}),recorte([[.50,.98],[.2,1.30],[-.66,2.16],[-1.52,2.38],[-1.22,1.45],[-1.1,1.05],[-.5,1.1]],.22,C.a,0,0,0,{ry:-Q}),recorte([[1.05,.55],[.62,1.42],[-.5,2.5],[-.72,2.34],[.42,1.2],[.78,.5]],.24,C.c,0,0,0,{ry:-Q}),...dois(s=>recorte([[0,0],[.5,.1],[1.15,.75],[.3,.42]].map(([a,b])=>[-a,b]),.10,C.c,s*1.02,.1,-.1,{ry:-Q}))],
  amarelo:C=>[...[-1,0,1].map(i=>recorte([[0,0],[.34,.06],[-.9,.95],[-1.5,1.0],[-.6,.45]],.12,i?C.c:C.d,i*.36,.98-.1*Math.abs(i),.2,{ry:-Q-i*.24,brilho:i?0:.9})),...dois(s=>[recorte([[0,0],[.22,.2],[-.6,.62],[-1.1,.55]],.10,C.d,s*1.02,.2,-.02,{ry:-Q-s*.3,brilho:.6}),placa(.14,.14,.9,ESCURO,s*.42,1.02,.42,{rx:.5,c:.04})])]
}
// --- The weapons: each cuts or strikes, and each has a muzzle ----------------------------------------
// From the fist, forward is z.
const cabo=(l,cor,z=0)=>tubo(.075,.075,l,cor,0,0,z,{rx:Q,n:8}),boca=(x,y,z,C,r=.10)=>[tubo(r*1.25,r,.34,CHUMBO,x,y,z,{rx:Q,n:8}),tubo(r*.72,r*.72,.36,C.d,x,y,z+.01,{rx:Q,n:8,brilho:1.5})]
const ARMAS={
  vermelho:C=>({d:junta([cabo(.6,ESCURO),placa(.20,.84,.22,C.c,0,0,.40,{c:.05}),recorte([[0,-.24],[1.9,-.20],[2.45,.14],[1.95,.30],[1.6,.20],[1.3,.38],[.95,.22],[.65,.40],[.3,.24],[0,.24]],.09,METAL,0,0,.50,{ry:-Q}),recorte([[0,-.28],[1.9,-.24],[2.5,.12],[2.2,.14],[1.8,-.10],[0,-.14]],.12,C.a,0,0,.50,{ry:-Q}),...boca(0,-.32,.62,C)])}),
  azul:C=>({d:junta([cabo(2.0,ESCURO,.35),placa(.62,.74,1.1,C.a,0,0,1.42,{c:.14}),...[-1,1].map(s=>placa(.74,.34,1.22,CHUMBO,0,s*.48,1.42,{c:.08})),...[-1,1].map(s=>tubo(.30,.30,.16,C.c,0,s*.72,1.42,{n:10})),placa(.68,.24,.5,C.d,0,0,1.42,{brilho:1,c:.05}),...boca(0,0,2.05,C,.14)])}),
  preto:C=>({d:junta([placa(.58,.62,1.5,C.a,0,.02,.55,{c:.14}),placa(.66,.26,1.0,C.c,0,.28,.50,{c:.08}),tubo(.25,.29,1.0,CHUMBO,0,0,1.5,{rx:Q,n:10}),tubo(.31,.31,.18,C.c,0,0,1.86,{rx:Q,n:10}),tubo(.18,.18,.24,C.d,0,0,1.92,{rx:Q,n:8,brilho:1.7}),...dois(s=>chifre(.13,.85,C.c,s*.42,.24,1.55,{rx:1.25,rz:-s*.35,n:5}))])}),
  verde:C=>({d:junta([cabo(1.9,ESCURO,.35),recorte([[0,-.1],[.5,-.16],[.95,-.62],[1.02,0],[.95,.52],[.5,.1],[0,.1]].map(([a,b])=>[b,a]),.12,METAL,0,.10,1.28,{rx:0,ry:-Q,rz:0}),placa(.34,.46,.52,C.a,0,0,1.28,{c:.1}),...[-.3,0,.3].map(z=>chifre(.11,.36,C.c,0,-.36,1.28+z,{rx:Math.PI,n:4})),...boca(0,0,1.66,C,.12)])}),
  rosa:C=>{const f=()=>junta([cabo(.44,ESCURO),placa(.34,.14,.16,C.d,0,0,.28,{c:.04}),recorte([[0,-.12],[.9,-.16],[1.28,.12],[.7,.16],[0,.12]],.07,METAL,0,0,.34,{ry:-Q}),recorte([[0,-.15],[.9,-.19],[1.32,.11],[.9,-.06],[0,-.04]],.10,C.a,0,0,.34,{ry:-Q}),...boca(0,.18,.44,C,.07)]);return {d:f(),e:f()}},
  amarelo:C=>({d:junta([recorte([[-.10,0],[.16,.2],[1.35,.62],[1.55,.50],[.34,-.20],[.16,-.34]],.12,C.a,0,0,.1,{rx:Q}),recorte([[.10,0],[-.16,.2],[-1.35,.62],[-1.55,.50],[-.34,-.20],[-.16,-.34]],.12,C.a,0,0,.1,{rx:Q}),recorte([[.2,.24],[1.35,.66],[1.58,.50],[1.3,.52],[.2,.14]],.16,C.d,0,0,.1,{rx:Q,brilho:1}),recorte([[-.2,.24],[-1.35,.66],[-1.58,.50],[-1.3,.52],[-.2,.14]],.16,C.d,0,0,.1,{rx:Q,brilho:1}),bola(.24,.16,.24,CHUMBO,0,0,.1,{n:8}),...boca(0,.06,.36,C,.09)])})
}

// What goes on each bone: [bone, shape, scale, place].
function pecas(C,cor,J,cara,fem){
  const L=J[21],D=J[13]-J[10],F=abs(J[27]-J[24]),W=(cara?.larg??.075)*1.52,HY=(cara?cara.olho[1]:J[16]+.11)-J[16],HZ=(cara?cara.meio:-.01)-J[17],G=abs(J[136]-J[139]),l=[]
  const poe=(osso,g,e,x=0,y=0,z=0)=>{const q=Array.isArray(e)?e:[e,e,e];g.scale(...q).translate(x,y,z);l.push([osso,g])}
  poe(5,casco(C,CASCOS[cor]),W,0,HY,HZ)
  // Neck, shoulders, belt.
  poe(3,junta([tubo(.56,.66,.30,C.b,0,0,0,{n:10}),...dois(s=>placa(.52,.20,.50,C.c,s*.40,-.10,.36,{rz:-s*.35,rx:.3,c:.05}))]),L,0,D*.86,-L*.06)
  for(const s of [-1,1]){
    const ombro=s>0?7:26,ante=s>0?8:27,canela=s>0?45:49,pe=s>0?47:51
    poe(ombro,junta([placa(.62,.24,.70,C.a,s*.06,.20,0,{rz:-s*.28,c:.08}),placa(.50,.20,.78,C.c,s*.22,.06,0,{rz:-s*.5,c:.06}),chifre(.13,.42,C.c,s*.16,.42,0,{rz:-s*.5,n:4})]),L,s*L*.14,0,0)
    poe(ante,junta([tubo(.27,.23,.50,C.a,0,0,0,{rz:Q,n:8}),tubo(.285,.285,.10,C.c,-s*.22,0,0,{rz:Q,n:8}),...[-.12,.10].map(x=>chifre(.07,.26,C.c,s*x,.10,-.24,{rx:-1.9,n:4}))]),F,s*F*.62,0,0)
    poe(canela,junta([tubo(.24,.30,.70,C.a,0,-.1,0,{n:8}),placa(.30,.56,.16,C.c,0,-.02,.24,{tx:.7,c:.05}),placa(.34,.22,.20,C.a,0,.40,.20,{c:.05})]),[L*.92,G*.62,L*.92],0,-G*.52,0)
    poe(pe,junta([-1,0,1].map(i=>chifre(.075,.30,C.c,i*.15,.05,.16,{rx:Q,n:5}))),L*.86,0,0,L*.12)
  }
  poe(0,junta([tubo(.80,.80,.22,C.b,0,0,0,{n:12}),placa(.52,.36,.20,C.c,0,0,.70,{c:.06}),bola(.13,.10,.06,C.d,0,-.04,.82,{brilho:1.4,n:8}),...[-1,0,1].map(i=>bola(.05,.07,.04,C.d,i*.12,.09-.03*abs(i),.82,{brilho:1.4,n:6})),...dois(s=>placa(.30,.62,.16,C.a,s*.50,-.38,.50,{ry:s*.55,tx:1.2,c:.05})),...(fem?dois(s=>placa(.34,.60,.14,C.a,s*.50,-.36,-.50,{ry:-s*.55,tx:1.2,c:.05})):[])]),[L,L,L*(.78)],0,.03*L,0)
  l.push([8,relogio(C,F)]);const S=L*1.05,w=ARMAS[cor](C);poe(28,w.d,S,-.14*S,0,.06*S);if(w.e)poe(9,w.e,S,.14*S,0,.06*S)
  return l
}
// The watch that calls for the suit: a broad strap, a round face with a footprint on it, two buttons.
function relogio(C,F){
  const g=junta([tubo(.25,.25,.24,ESCURO,0,0,0,{rz:Q,n:12}),tubo(.262,.262,.07,C.a,-.07,0,0,{rz:Q,n:12}),tubo(.262,.262,.07,C.a,.07,0,0,{rz:Q,n:12}),tubo(.21,.23,.11,C.c,0,.28,0,{n:14}),tubo(.165,.165,.13,0x10162a,0,.285,0,{n:14}),bola(.062,.03,.055,C.d,0,.345,.035,{brilho:1.8,n:8}),...[-1,0,1].map(i=>bola(.026,.02,.044,C.d,i*.058,.345,-.055+.018*abs(i),{brilho:1.8,n:6})),...dois(s=>tubo(.035,.035,.06,C.c,s*.23,.28,0,{rz:Q,n:6}))])
  g.scale(F*1.12,F*1.12,F*1.12).translate(F*.86,0,0);return g
}
function avulsas(C,J){
  const F=abs(J[27]-J[24]),L=J[21],D=J[13]-J[10],l=[]
  l.push([8,relogio(C,F)])
  // A collar.
  const c=junta([tubo(.50,.60,.24,C.a,0,0,0,{n:10})]);c.scale(L,L,L*.9).translate(0,D*.80,-L*.08);l.push([3,c])
  return l
}

function tira(body){
  const d=body.esquadrao;if(!d)return;for(const m of d)(m.removeFromParent(),m.geometry.dispose());body.esquadrao=null;body.mat.uniforms.dinoD.value=0;body.mat.uniforms.temMapa.value=body.d.mapas.cor?1:0
}
// As aplicarVisual (visuais.js), and these besides.
export function aplicar(body,forma,roupa,mascara){
  const casa=body.id.endsWith('-casual'),usa=roupa.dino&&roupa.poder===forma&&casa===(roupa.corpo==='casual')
  const tinha=!!body.esquadrao;tira(body);aplicarVisual(body,forma,roupa,mascara)
  if(!usa){if(tinha&&!body.solAtivo)body.mascara?.poe(mascara.on,true);return}
  const {mat,b}=body,J=b.corpo.J,U=mat.uniforms,C=TINTAS[roupa.dino]
  if(!U.dinoD){
    Object.assign(U,{dinoD:{value:0},medeD:{value:new T.Vector4(J[16],J[21],J[10]+.23*J[21],J[27])}});for(const k of 'abcd')U[k+'D']={value:new T.Color()}
    mat.fragmentShader=cabeca+mat.fragmentShader.replace('float nl=dot(N,sun),nv',corpo+'float nl=dot(N,sun),nv');mat.needsUpdate=true
  }
  U.dinoD.value=casa?2:1;for(const k of 'abcd')U[k+'D'].value.setHex(C[k]);if(!casa)U.temMapa.value=0;U.tomA.value.setHex(C.a)
  // (The hair goes under the helmet as it does under the mask.)
  body.mascara&&(body.mascara.sincroniza=null);body.mascara?.poe(!casa,true)
  material??=MATERIAL();body.esquadrao=(casa?avulsas(C,J):pecas(C,roupa.dino,J,body.d.dados.mascara,body.id==='bruna'||body.id==='kira')).map(([osso,g])=>{const m=new T.Mesh(g,material);m.userData.dynamic=true;b.ossos[osso].add(m);return m})
}
