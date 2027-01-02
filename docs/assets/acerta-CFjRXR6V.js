const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./loja-BrtvTCNW.js","./valdeir-vida-D6aqqum3.js","./icones-adD1gwGd.js","./conta-ADyASLoQ.js","./libertos-Dd9pdFE8.js","./lojas-XJ5ykqrr.js","./folha-C5Cz3SE_.js","./mundo-CuI9zCbN.js","./mundo-Cj_JtY-5.css","./lista-q8Pgt_YH.js","./lista-BL2P85BF.js","./hangar-BXuGfDi9.js","./catalogo-iSg5UVFf.js","./minha-D7K4KSwV.js","./comeco-SPKlcl1B.js","./cla-BfuNQ6vE.js","./logos-Bwig-v5x.js","./bandeira-CqTX1b2d.js"])))=>i.map(i=>d[i]);
import{W as Cn}from"./three-module-sOxdJb09.js";import{s as $n}from"./offset-DsyHaw5u.js";import{a as qn,c as Pn,r as jn,b as Fn}from"./record-Cond5Lef.js";import{s as zt,m as _n,i as On}from"./shadows-BT6UOili.js";import{r as In}from"./batch-yG-qbYGn.js";import{b as yn,c as ut,d as Nn,R as qt,V as ce,C as Zt,e as ye,S as ke,D as Bn,P as Mt,f as Ue,I as mt,g as at,h as Wn,i as bn,N as Un,B as Pt,M as je,j as jt,W as De,k as Zn,Q as Kn,l as Ze,F as Gn,U as Hn,m as Kt,H as Vn,n as Xn,o as $e,O as Yn,G as Jn,p as Qn,q as eo,r as to,s as vt,t as no,u as oo,v as ao,w as so,x as ro,y as io,z as lo,E as Gt,J as co}from"./three-core-fV8fQKlE.js";import{f as fo}from"./frame-B6e5GL8o.js";import{l as ue}from"./leve-ESt3-hX6.js";import{m as kn}from"./map-D-RbhJgg.js";import{a as uo,p as Fe}from"./budget-CVf-ADTY.js";import{a as ho}from"./index-Bcx_D_tl.js";import{i as Me,s as po,r as St}from"./tema-CuHq8Zs9.js";import{n as Ge,a as mo,c as Ht}from"./play-D0A0Psv5.js";import{o as st,a as Vt,d as vo}from"./wardrobe-Hop1wkZY.js";import{a as At,p as go,w as wo}from"./webs-B-p1KBi9.js";import{p as Et,h as Xt,a as xo}from"./index-SEmubBO6.js";import{l as Tt,a as yo}from"./libertos-Dd9pdFE8.js";import{i as pe,p as Yt}from"./icones-adD1gwGd.js";import{a as bo,n as it,c as zn,C as ko,o as zo}from"./nick-w3mTlFdt.js";import"./cidades-DQRNfkAj.js";import{_ as _e}from"./preload-helper-PPVm8Dsz.js";import{c as Dt}from"./conta-ADyASLoQ.js";import{g as Jt}from"./senha-CmJWPOgv.js";import{l as Qt,c as Mo}from"./mundo-CuI9zCbN.js";const Ae=globalThis.Casa,Re=typeof Ae?.estado=="function",Rt=new Set;function Ft(){if(!Re)return null;const[e=0,t,o,n,a=0,d=0]=String(Ae.estado()).split(" ").map(Number);return{numero:e,pronta:!!t,app:!!o,vindo:!!n,parte:d>0?Math.min(1,a/d):0}}const Bs=e=>(Rt.add(e),()=>Rt.delete(e));Re&&(globalThis.casaAviso=()=>{const e=Ft();for(const t of Rt)t(e)});let Mn=0;const So=()=>Re?Ft().numero:Mn,He=e=>String(e).padStart(2,"0");function Ws(e=So()){if(!(e>0))return"";const t=new Date(e*1e3);return`${He(t.getDate())}/${He(t.getMonth()+1)} · ${He(t.getHours())}:${He(t.getMinutes())}`}!Re&&typeof document<"u"&&/^https?:$/.test(globalThis.location?.protocol??"")&&fetch(new URL("versao.txt",document.baseURI)).then(e=>e.ok?e.text():"").then(e=>{Mn=Number(/^numero (\d+)$/m.exec(e)?.[1])||0}).catch(()=>{});Re&&Ae.comecou?.();const Us=()=>{Re&&Ae.roda?.()},Zs=()=>{Re&&Ae.falhou?.()};let gt=0;function Ks(e=Date.now()){const t=Ft();return t?t.vindo?{texto:t.parte?`Baixando ${Math.round(100*t.parte)}%`:"Baixando…",vai(){}}:t.pronta?{texto:"Atualizar agora",vivo:!0,vai:()=>Ae.troca?.()}:t.app?{texto:"Baixar app novo",vivo:!0,vai:()=>Ae.baixaApp?.()}:e-gt<2600?{texto:"Procurando…",vai(){}}:{texto:gt?"Já é a última":"Atualizar",vai(){gt=Date.now(),Ae.procura?.(),setTimeout(()=>globalThis.casaAviso?.(),2700)}}:null}function Ao(){const t=In(76128),o=document.createElement("canvas");o.width=o.height=512;const n=o.getContext("2d",{willReadFrequently:!0}),a=new Uint8Array(512*512*4);for(let h=0;h<4;h++){n.fillStyle="#808080",n.fillRect(0,0,512,512);const i=[2048,4360,5200,3900][h],r=[-.26,1.45,-.88,.065][h];for(let c=0;c<i;c++){const l=t()*512,s=t()*512,f=(1+t()**2*43)*[1.3,.72,.68,1][h],u=1+t()**1.8*f*[.43,.23,.095,.18][h],p=r+(t()-.5)*.39,x=(t()-.5)*219+127;n.fillStyle="rgba("+x+","+x+","+x+","+(.22+t()*.66)+")";for(let y=s-f<0?1:0;y>=(s+f>512?-1:0);y--)for(let m=l-f<0?1:0;m>=(l+f>512?-1:0);m--)n.setTransform(Math.cos(p),Math.sin(p),-Math.sin(p),Math.cos(p),l+512*m,s+512*y),n.beginPath(),n.moveTo(-f*.76,u*.18),n.lineTo(-f*.48,-u*.43),n.lineTo(f*.64,-u*.52),n.lineTo(f*.47,u*.09),n.lineTo(f*.83,u*.1),n.lineTo(f*.2,u*.45),n.lineTo(-f*.49,u*.63),n.fill()}n.resetTransform();const g=n.getImageData(0,0,512,512).data;for(let c=0;c<a.length;c+=4)a[c+h]=g[c]}const d=new yn(a,512,512);return d.generateMipmaps=!0,d.magFilter=ut,d.minFilter=Nn,d.wrapT=d.wrapS=qt,d.anisotropy=4,d.needsUpdate=!0,d}const Eo=`uniform vec3 sun;
uniform float time,wind,paint,night;
uniform vec4 cai[8];
uniform int quedas;
#ifdef PIGMENT_TABLE
uniform highp usampler2D pigmentTable;
uniform highp int pigmentOffset;
attribute float pigmentKey;
#elif defined(USE_COLOR_ALPHA)
// A colour of four numbers (render/pad.js, folded): the surface's kind is
// its fourth byte, and glow and shade are shine. With FOLDED_CELL (the far
// tier), that byte and the normal's fourth (bearing) are kind + 16 * cell.
attribute vec2 shine;
#ifdef FOLDED_CELL
attribute vec4 bearing;
#endif
#else
attribute vec3 surface;
#endif
varying vec3 vPoint, vForm, vTint, vSurface, vBoard;
varying vec2 vCard;
#ifdef RECORDS
uniform highp usampler2D records;
#endif
#ifdef CRESCE
// A prop grows from its foot over the last metres of its reach, so that none
// comes into the street whole from one frame to the next. alcance: how far
// its kind is drawn from the player, said for each draw (porDesenho.js); 0
// where it has no end. olheiro: the player's x and z.
layout(location = 15) in float alcance;
uniform vec2 olheiro;
#endif
/* bend declarations */
void main(){
  mat4 m = modelMatrix;
#ifdef RECORDS
  // A face told once (render/record.js): this corner's texel, the one the
  // four share, and the material's own (more), in place of the vertex's
  // fields of the same names.
  int face=gl_VertexID>>2;
  ivec2 told=ivec2(6*(face&127),face>>7);
  uvec4 own=texelFetch(records,told+ivec2(gl_VertexID&3,0),0),look=texelFetch(records,told+ivec2(4,0),0),more=texelFetch(records,told+ivec2(5,0),0);
  vec3 position=uintBitsToFloat(own.xyz);
  vec2 uv=unpackHalf2x16(own.w);
  vec3 normal=max(vec3(ivec3(look.xxx<<uvec3(24u,16u,8u))>>24)/127.,-1.);
  vec3 color=vec3(look.yyy>>uvec3(0u,8u,16u)&255u)/255.;
  vec3 surface=vec3(float(look.y>>24),unpackHalf2x16(look.z));
  float cell=float(look.w);
#endif
#if defined(USE_COLOR_ALPHA) && !defined(PIGMENT_TABLE)
#ifdef FOLDED_CELL
  int folded=int(color.a*255.+.5)+256*int(bearing.w*127.+.5);
  vec3 surface=vec3(float(folded&15),shine);
  float cell=float(folded>>4);
#else
  vec3 surface=vec3(floor(color.a*255.+.5),shine);
#endif
#endif
#ifdef PIGMENT_TABLE
  int ink=pigmentOffset+int(pigmentKey);
  uvec4 row=texelFetch(pigmentTable,ivec2(ink&511,ink>>9),0);
  vec3 form=vec3(unpackSnorm2x16(row.x),unpackSnorm2x16(row.y).x);
  vec3 pigment=vec3(uvec3(row.w,row.w>>8,row.w>>16)&255u)*(1./255.);
  vec3 surface=vec3(unpackHalf2x16(row.y).y,unpackHalf2x16(row.z));
#else
  vec3 form=normal;
  vec3 pigment=color.rgb;
#endif
#ifdef USE_INSTANCING
  m *= instanceMatrix;
#endif
#ifdef USE_INSTANCING_COLOR
  pigment *= instanceColor;
#endif
#ifdef CRESCE
  float cresce=1.;
  if(alcance>0.){
    cresce=clamp((alcance-distance(instanceMatrix[3].xz,olheiro))/min(30.,.3*alcance),0.,1.);
    cresce*=cresce*(3.-2.*cresce);
  }
  vec4 world = m*vec4(position*cresce,1.);
#else
  vec4 world = m*vec4(position,1.);
#endif
  vec3 wp = world.xyz;
  mat3 basis = mat3(m);
  vec3 norm = normalize(basis*(form/max(vec3(.0000001),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])))));
  vec2 vUv=uv;
  /* bend */
  vPoint=wp;
#ifdef IN_MOTION
  vBoard=position;
#else
  vBoard=world.xyz;
#endif
  vCard=vUv;
  vForm=norm;
  vTint=pigment;
  vSurface=surface;
#if !defined(IN_MOTION) && !defined(INTEIRA)
  // A building coming down goes into its own dust, all of it at one rate.
  for(int i=0;i<4;i++){
    if(i>=quedas)break;
    vec4 onde=cai[2*i],como=cai[2*i+1];
    if(como.z<-15.)continue;
    vec2 o=wp.xz-onde.xy;float cy=cos(como.x),sy=sin(como.x);
    vec2 q=vec2(o.x*cy-o.y*sy,o.x*sy+o.y*cy);
    // Awnings and signs stand farther out, where there is room for them.
    bool toldo=como.z>5.;float rumo=toldo?como.z-10.:como.z,fora=toldo&&wp.y<-13.5?1.9:0.;
    if(abs(q.x)<onde.z+fora&&abs(q.y)<onde.w+fora&&!(norm.y>.7&&wp.y<-18.5)){
      float alto=max(0.,wp.y+19.2);
      wp.xz+=vec2(sin(rumo),cos(rumo))*alto*como.w+.10*step(.01,como.y)*vec2(sin(time*41.+wp.y*.3),cos(time*37.+wp.y*.2))*step(como.y,900.);
      wp.y-=como.y;
    }
  }
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`,en=`uniform float time, wind, paint, night, coverage, cutoff;
const float CLARO=0.;
uniform vec3 sun;
uniform vec4 tone, grade;
uniform sampler2D strokeSheet;
#ifdef MEMBRANE
uniform sampler2D feltWeather;
#endif
#ifdef CARD
uniform sampler2D card;
#endif
#ifdef SURFACES
uniform highp sampler2DArray weave;
#endif
uniform vec4 lantern[6], flare[6];
uniform int lightCount;
uniform vec4 furo[12];
uniform int furos,quedas,cortes;
uniform vec4 corte[6];
uniform vec4 cai[8];
#ifdef LEVE
uniform vec4 pisa[2];
#endif
varying vec3 vPoint, vForm, vTint, vSurface, vBoard;
varying vec2 vCard;
/* aerial */
/* shadows */

const float tileSize[16]=float[16](2.,2.4,2.,1.6,1.5,1.5,1.5,2.,3.,.6,1.,1.,3.,2.,1.,1.);
const float finish[16]=float[16](.11,.04,.098,.24,.36,.65,.135,.16,.69,.055,.152,.069,.105,.048,.43,0.);

vec3 lamplight(vec3 p,vec3 n,vec3 eye,vec3 base,float rough){
  vec3 lit=vec3(0.);
#ifdef LEVE
  for (int i=0;i<2;i++){
#else
  for (int i=0;i<6;i++){
#endif
    if(i>=lightCount)break;
    vec3 d=lantern[i].xyz-p;
    float rad2=dot(d,d);
    float fang=max(0.,1.-rad2*lantern[i].w);
    vec3 l=d*inversesqrt(.001+rad2);
    float hot=max(dot(n,normalize(eye+l)),0.);
    hot*=hot; hot*=hot; hot*=hot;
    vec3 pool=flare[i].rgb*fang*fang*flare[i].w;
    lit+=pool*((.18+.82*max(0.,dot(n,l)))*(.10+.67*base)+rough*hot*hot*.75);
  }
  return lit;
}

// A printer's screen fixed to the surface. The grid doubles its spacing
// each time the distance doubles, so a dot keeps its size in the picture
// and never slides across the wall. Every second dot and line thins out
// on the way to the next octave. Returns the distance to the nearest dot
// and line in units of their full size, and the width of one pixel.
// w is the change of q across one pixel.
vec3 halftone(vec2 q,vec2 w,float dist){
  float octave=log2(max(dist,1.5)*tone.z);
  float fine=floor(octave),between=octave-fine;
  float cell=exp2(fine),grow=exp2(between);
  vec2 g=mat2(.7071,.7071,-.7071,.7071)*q/cell;
  vec2 id=floor(g+.5);
  vec2 odd=step(.25,fract(id*.5));
  float spot=length(g-id)/(grow*(1.-between*max(odd.x,odd.y))+.0001);
  float line=abs(g.x-id.x)/(grow*(1.-between*odd.x)+.0001);
  return vec3(spot,line,.6*(w.x+w.y)/(cell*grow));
}
float gray(vec3 c){return dot(c,vec3(.265,.61,.125));}

void main(){
  float beira=1.,brasa=0.;
#if !defined(IN_MOTION) && !defined(INTEIRA)
  // One coming down where walls are shared: it goes from the top, along a
  // broken line, and its neighbours' walls stay.
  for(int i=0;i<4;i++){
    if(i>=quedas)break;
    vec4 onde=cai[2*i],como=cai[2*i+1];
    if(como.z>-15.)continue;
    vec2 o=vPoint.xz-onde.xy;float cy=cos(como.x),sy=sin(como.x);
    vec2 q=vec2(o.x*cy-o.y*sy,o.x*sy+o.y*cy),lado=vec2(vForm.x*cy-vForm.z*sy,vForm.x*sy+vForm.z*cy);
    if(abs(q.x)<onde.z+.06&&abs(q.y)<onde.w+.06&&!(vForm.y>.7&&vPoint.y<-18.4)){
      if(abs(q.x)>onde.z-.35&&lado.x*sign(q.x)<-.4||abs(q.y)>onde.w-.35&&lado.y*sign(q.y)<-.4)continue;
      vec3 b=floor(vPoint*vec3(.9,1.4,.9));
      float quina=como.w+1.7*fract(sin(dot(b.xz,vec2(12.99,37.72)))*43758.55)+.9*sin(vPoint.x*.7+vPoint.z*.9);
      if(vPoint.y>quina&&como.y>.01)discard;
      if(como.y>.01)beira=min(beira,smoothstep(0.,1.6,quina-vPoint.y));
    }
  }
  // What has been knocked through (game/quebra): the wall is not there, and
  // is broken and dark round the edge.
  for(int i=0;i<12;i++){
    if(i>=furos)break;
    vec3 h=vPoint-furo[i].xyz;float r=furo[i].w,l=dot(h,h);
    if(l<r*r*2.6&&!(vForm.y>.7&&vPoint.y<-18.4)){
      vec3 b=floor(vPoint*2.3+vForm*.31);
      float dente=.80+.30*fract(sin(dot(b,vec3(12.99,78.23,37.72)))*43758.55)+.10*sin(vPoint.y*3.1+vPoint.x*2.3+vPoint.z*2.7);
      float e=sqrt(l)/(r*dente);
      if(e<1.)discard;
      beira=min(beira,smoothstep(.86,1.5,e));
    }
  }
  // Where the giant's eyes went along it (game/maremoto): cut right through,
  // and the edge still glowing.
  for(int i=0;i<3;i++){
    if(i>=cortes)break;
    vec4 A=corte[2*i],B=corte[2*i+1];vec3 ab=B.xyz-A.xyz,ap=vPoint-A.xyz;
    float l=length(ap-ab*clamp(dot(ap,ab)/max(dot(ab,ab),.0001),0.,1.));
    if(l<A.w*4.&&!(vForm.y>.7&&vPoint.y<-18.4)){
      vec3 b=floor(vPoint*1.7+vForm*.31);
      float e=l/(A.w*(.74+.38*fract(sin(dot(b,vec3(12.99,78.23,37.72)))*43758.55)));
      if(e<1.)discard;
      brasa=max(brasa,B.w*smoothstep(2.9,1.,e));beira=min(beira,smoothstep(.9,1.7,e));
    }
  }
#endif

  vec3 p = vPoint;
  vec3 N = normalize(vForm);
  if(!gl_FrontFacing)N=-N;
  int k=clamp(int(vSurface.x+.5),0,15);
  vec3 base=vTint;
  float alpha=coverage;
#ifdef CARD
  vec4 mark=texture2D(card,vCard);
  if(mark.a<cutoff)discard;
#ifdef CARD_TRANSPARENT
  alpha*=mark.a;
#endif
  base*=mark.rgb;
#endif
  // Triplanar selection is based on the underlying surface. Vertically
  // brushed chalk on walls, long passes along the roof membrane on top.
  vec3 an=abs(N);
  vec2 page=(an.y>max(an.x,an.z))? vBoard.xz : (an.z>an.x?vBoard.xy:vBoard.zy);
  vec3 toCamera=cameraPosition-p;
  float dist=length(toCamera);
  vec3 eye=toCamera/max(.0001,dist);
  vec4 w=vec4(.5);
#ifdef SURFACES
  w=texture(weave,vec3(page/tileSize[k],float(k)));
#endif
#ifdef LEVE
  // One sheet to a surface and no strokes over it (leve.js).
  vec4 b=vec4(.49,.49,.5,.5),s=vec4(.5,.49,.5,.5);
#else
  vec4 b=texture2D(strokeSheet,page*vec2(.203,.174));
  vec4 s=texture2D(strokeSheet,page*vec2(.051,.067)+.52);
#endif
  float wash = ((b.r-.49)*.39+(s.g-.49)*.35+(b.g-.49)*.135);
  float chisel=b.b-.5;
#ifdef LEVE
  vec3 n=N;
#else
  vec3 dx=dFdx(p), dy=dFdy(p);
  float height=(w.b-.5)*.006+(b.g-.5)*.005;
  vec3 u1=cross(dy,N),u2=cross(N,dx);
  float det=dot(dx,u1);
  vec3 scratch=(dFdx(height)*u1+dFdy(height)*u2)*sign(det)/max(.000001,abs(det));
  float relief = (k==8||k==9||k==11)?.04:(k==5?.39:1.);
  vec3 n=normalize(N-scratch*relief*(1.-smoothstep(8.,36.,dist)));
#endif
  float grip=vSurface.z;
  float glow=vSurface.y;
  if(k==15&&glow==0.)glow=1.;
  if(glow<0.)glow=-glow*mix(.35,1.,night);
  float spec=finish[k]*(w.a*1.58+.21);
  float glass=k==8?1.:0.;
#ifdef CARD
  if(k==8&&glow>.3&&tone.w>.001){
    // The same few rooms repeat along a block. Give each its own lamp:
    // most amber, some paper white, a television, a neon sign next door.
    float room=fract(dot(floor(vTint*255.+.5),vec3(.1031,.11369,.13787))+glow*7.31);
    float second=fract(room*17.37+.31);
    vec3 lamp=room<.6?mix(vec3(1.12,.74,.42),vec3(1.1,.9,.6),second):
      room<.73?vec3(.9,.97,1.1):room<.83?vec3(.5,.95,1.06):
      room<.91?vec3(1.14,.56,.84):room<.95?vec3(.78,1.06,.56):vec3(1.2,.52,.3);
    float watching=room>=.73&&room<.83?.78+.22*step(.42,fract(time*(.7+2.6*second)+room*9.)):1.;
    base=mix(base,gray(base)*lamp*1.18,tone.w*.66);
    glow*=mix(1.,(.52+.95*second)*watching,tone.w);
  }
#endif
  float strength=mix(1.,.45,glass);
  float silk= k==10 ? .52:0.;
  base*=1.+strength*((w.r-.5)*.88+wash*paint);
  base+=strength*(w.g-.5)*vec3(.135,.016,-.10)*(.38+.62*base);
  // (And the lamps in the rooms are hardly seen.)
  if(CLARO>0.&&k==8)glow*=1.-.72*mist.z;
  float subtle=1.-smoothstep(.35,1.,glow);
  float sunDot=dot(n,sun);
  float face=dot(N,sun);
  float openSky = clamp(n.y*.51+.49,0.,1.);
  float above = smoothstep(-19.,7.,p.y);
  float pen = (b.a-.5)*.11*paint;
  float solid=smoothstep(-.03,.12,face+pen);
  float peak=max(0.,dot(eye,sun));
  float shadow=1.;
  if(subtle>.001&&night<.999)shadow=sunlit(p,N);
  float bright=(1.-night)*mix(shadow,1.,.18*mist.z)*(1.-.86*mist.w);
  float edge=1.-clamp(dot(eye,n),0.,1.);
  float rim=edge*edge;
  float facing=max(0.,sunDot);
  float exposure=mix(facing,solid*(.42+.65*facing),paint);
  exposure+=silk*.78*smoothstep(.05,.5,-sunDot);
  float brightness=bright*exposure;
  // Blue skylight, red brick bounce, the reflected blue of the street.
  vec3 irradiance=mix(vec3(.478,.343,.452),vec3(.54,.713,.876),openSky);
  irradiance=mix(irradiance,vec3(.212,.246,.505)+vec3(.086,.106,.19)*openSky,night);
  // Full day: a high white sky fills the shade and the sun loses its gold.
  irradiance=mix(irradiance,mix(vec3(.60,.62,.66),vec3(.80,.90,1.02),openSky),mist.z);
  irradiance*=1.-.24*mist.w;
  // Between tall buildings there is hardly any sun to see: there the shade itself is lighter, by day most of all (CLARO, light.js).
  irradiance*=1.+CLARO*mix(.8*(1.-night),1.,mist.z)*(1.-.4*mist.w)*(1.-clamp(brightness*1.5,0.,1.))*(1.-smoothstep(.25,.85,dot(base,vec3(.3,.59,.11))));
  irradiance*=mix(vec3(.768,.779,.897),vec3(1.),above);
  float bounced=clamp(-sunDot*.35+.38,0.,1.);
  vec3 bounce=mix(vec3(.046,.019,.042),vec3(.013,.098,.158),smoothstep(-6.,7.,p.y)*bounced);
  vec3 ambient=base*irradiance+bounce*(.48+base*.7);
  ambient+=vec3(.064,.009,.026)*max(0.,n.x)*(.52+.48*above)*(1.-night);
  vec3 sunColor=mix(vec3(.902,.617,.39),vec3(.917,.52,.221),paint);
  sunColor=mix(sunColor,vec3(.80,.74,.62),mist.z);
  vec3 direct=brightness*(base+.067)*sunColor;
#ifdef LEVE
  float specular=0.,tap=0.;
  vec3 skyglaze=vec3(.163,.277,.431)*spec*(.125+openSky+.24*night)*(.38+rim);
  vec3 solar=mix(vec3(1.56,.767,.34),vec3(1.05,.98,.84),mist.z)*bright*max(solid,silk*.82);
  vec3 glints=solar*rim*rim*(.062+spec*.45),fresnel=skyglaze*.64;
#else
  float geometric=max(0.,dot(N,normalize(eye+sun)));
  float radial=dot(n,normalize(eye+sun));
  float specular=pow(max(0.,radial),mix(23.,90.,glass));
  float ribbon=smoothstep(.14,.37,specular+chisel*.29+b.b*.04);
  float kiss=smoothstep(.935,.995,geometric+chisel*.035);
  float tap=spec*mix(specular,mix(ribbon*.72,specular,.52)+kiss*.18,paint);
  vec3 skyglaze=vec3(.163,.277,.431)*spec*(.125+openSky+.24*night)*(.38+rim);
  float rose=pow(peak,6.);
  vec3 solar=mix(vec3(1.56,.767,.34),vec3(1.05,.98,.84),mist.z)*bright*max(solid,silk*.82);
  vec3 glints=solar*(1.545*tap+rim*rim*(.062+spec*.45+rose*.29));
#if defined(CARD) && !defined(CARD_TRANSPARENT)
  if(k==8)glints*=smoothstep(.62,1.,mark.a);
#endif
  // Flint on the turned metal, the blue violet of the city in window panes.
  vec3 fresnel=skyglaze*(.64+paint*(b.r-.5)*.98);
#endif
  vec3 lit=(ambient+direct+glints+fresnel)*mix(.30,1.,beira);
#if defined(MEMBRANE) && !defined(LEVE)
  // Dark matte bitumen, repaired with a much glossier tar. The water
  // sheen follows the light vector, broken into brush-length reflections.
  vec2 roof=(p.xz+vec2(18.,31.))/60.;
  vec4 stain=texture2D(feltWeather,roof+vec2(b.g-.5,s.r-.5)*.003);
  vec4 dash=texture2D(strokeSheet,page*vec2(.193,.973)+.147);
  float grit=(s.b-.5)*.31+(w.r-.5)*.48+(b.a-.5)*.42;
  float pool=stain.r+grit+(dash.a-.5)*.35;
  float wet=smoothstep(.24,.47,pool);
  float slick=smoothstep(.61,.69,pool);
  float repair=clamp(stain.g*1.17,0.,1.);
  vec2 boundary=p.x>18.?vec2(min(p.x-22.,40.-p.x),min(p.z+29.,25.-p.z)):
    vec2(16.-abs(p.x),p.z>0.?min(25.-p.z,p.z-2.):min(-9.-p.z,p.z+29.));
  float cove=smoothstep(.13,1.15,min(boundary.x,boundary.y)+.28*grit);
  vec3 felt=ambient*(.92-.16*repair)+direct*.48+fresnel*.49;
  float soft=specular*(.62+.52*grit+.48*chisel);
  float gleam=smoothstep(.855,.994,peak+.075*grit+.048*chisel);
  float metallic=pow(max(0.,dot(n,normalize(eye+sun))),8.);
  felt+=solar*(.065*soft+.062*gleam*(.38+rim)+.026*metallic+
    .06*repair*soft+.009+smoothstep(.72,.94,w.a)*.17);
  felt+=vec3(.12,.08,.101)*grit;
  felt*=.69+.31*cove;
  vec3 ray=reflect(-eye,vec3(0.,1.,0.));
  float halfSky=clamp(.28+rim*.77,0.,1.);
  float west=pow(max(0.,dot(ray,sun)),5.);
  vec3 cooled=vec3(.187,.265,.46)+vec3(.42,.163,.028)*west;
  cooled=mix(cooled,vec3(.089,.135,.308),night);
  vec3 reflection=cooled*(.25+halfSky)+solar*(.195*gleam+.22*soft+.06*metallic);
  reflection+=vec3(.2,.15,.068)*(dash.b-.5);
  felt=mix(felt,felt*.72+reflection*.16,wet);
  felt=mix(felt,felt*.43+reflection*.49,slick);
  felt+=solar*slick*step(.564,dash.a+grit)*pow(max(0.,dot(ray,sun)),215.)*.72;
  vec3 flakes=mix(vec3(.98,.365,.21),vec3(.29,.74,.73),step(.04,b.g-.5));
  lit=mix(felt,flakes*(.46+bright*.53),smoothstep(.32,.49,stain.b+grit*.35));
#endif
  // Rain darkens what faces the sky and leaves a skin of water that takes
  // the light of it, broken by the drops.
  float soaked=mist.w*smoothstep(.5,.93,N.y)*(1.-glass);
#ifdef LEVE
  if(soaked>.002)lit=mix(lit,lit*.52+mix(vec3(.50,.56,.66),vec3(.10,.13,.24),night)*(.05+.43*rim),soaked);
#else
  if(soaked>.002&&dist<260.){
    // Each cell of the floor takes a drop now and then: a small ring opens
    // where it fell.
    vec2 cell=p.xz*3.1,id=floor(cell);
    float seed=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453),beat=time*(1.1+.9*seed)+seed*17.;
    vec2 spot=vec2(fract(seed*91.7+floor(beat)*.381),fract(seed*47.3+floor(beat)*.713))*.6+.2;
    float age=fract(beat),ripple=abs(length(cell-id-spot)-.05-.24*age);
    float drops=smoothstep(.045,.012,ripple)*(1.-age)*step(.35,fract(seed*7.7+floor(beat)*.57));
    float film=smoothstep(.38,.62,s.b*.6+b.g*.4)*.7+.3;
    vec3 above1=mix(vec3(.50,.56,.66),vec3(.10,.13,.24),night);
    lit=mix(lit,lit*.52+above1*(.07+.62*rim)*film+vec3(.26,.29,.33)*drops*(1.-smoothstep(9.,24.,dist))*(1.-.6*night),soaked);
  }
#endif
  lit*=1.-.13*mist.w*(1.-soaked);
  float sunny=solid*bright;
#ifdef LEVE
  // None of the print's marks: the lamps' pools, and the sky in the panes.
  if(lightCount>0&&dist<50.)lit+=lamplight(p,n,eye,base,0.)*(.49+.69*night)*(1.-smoothstep(30.,50.,dist));
  if(glass>.5&&glow<.3){
    float alto=reflect(-eye,N).y;
    lit=mix(lit,mix(mix(vec3(.62,.50,.66),vec3(.15,.19,.46),night),mix(vec3(.20,.24,.58),vec3(.05,.07,.21),night),smoothstep(.02,.62,alto)),.45);
  }
  lit*=grip;
#ifndef IN_MOTION
  // The shade under whoever is played: on what they stand on, or on what they
  // would come down on, wider and paler the higher they are over it.
  if(N.y>.5&&dist<90.)for(int i=0;i<2;i++){
    vec3 s=pisa[i].xyz-p;
    float raio=.62+.035*max(0.,s.y),q=dot(s.xz,s.xz)/(raio*raio);
    if(q<1.&&s.y>-.5&&s.y<46.)lit*=1.-pisa[i].w*(1.-q)*(1.-q)*(1.-smoothstep(4.,46.,s.y)*.7);
  }
#endif
#else
  // Work out where the screens can print before paying for them: the
  // turn of a round form, a cast shadow and the rim of a lamp's pool.
  // Most of a picture is none of these.
  // Where no screen is printed at all (tone, the same for the whole picture)
  // none of it is worked out.
  vec3 mesh=vec3(1.,1.,.01);
  bool screens=tone.x+tone.y>0.;
  float printed=0.,graze=0.,hatching=0.;
  vec2 pageStep=vec2(0.);
  if(screens){
    printed=(tone.x+tone.y)*(1.-smoothstep(260.,520.,dist))*smoothstep(.07,.3,abs(dot(N,eye)));
    pageStep=fwidth(page);
    vec3 turnOfForm=fwidth(N);
    float curved=smoothstep(.0008,.006,turnOfForm.x+turnOfForm.y+turnOfForm.z);
    graze=curved*shadow*smoothstep(-.12,.02,sunDot)*(1.-smoothstep(.0,.6,sunDot));
    graze*=(1.-night)*(1.-.8*glass)*subtle;
    float fallen=solid*(1.-shadow)*(1.-night);
    hatching=fallen*subtle*(1.-.7*glass)*(1.-smoothstep(70.,190.,dist));
  }
  vec3 lampPool=vec3(0.);
  float poolRim=0.;
  if(lightCount>0 && dist<50.){
    lampPool=lamplight(p,n,eye,base,spec)*(.49+.69*night)*(1.-smoothstep(30.,50.,dist));
    if(screens){
      float pool=gray(lampPool);
      poolRim=smoothstep(.003,.02,pool)*(1.-smoothstep(.04,.26,pool));
    }
  }
  if(printed*(tone.x*(graze+poolRim)+tone.y*hatching)>.004)mesh=halftone(page,pageStep,dist);
  if(grade.x>.001){
    // Group the tones. Shade leans to one family of violet and blue
    // whatever the wall is made of, and sunlight to one of peach.
    float shade=(1.-clamp(brightness*1.7,0.,1.))*(1.-night)*grade.x*strength;
    vec3 cool=mix(vec3(.50,.30,.80),vec3(.34,.34,.88),openSky*openSky);
    cool=mix(cool,vec3(.72,.24,.62),.4*bounced*(1.-above));
    float body=gray(lit);
    // Shade is never grey or black: the darkest tones are lifted into
    // the same violet.
    lit=mix(lit,cool*body*2.05+lit*.22,.50*shade)+cool*.045*shade*(1.-.6*glass);
    // Down between towers the shade is high in key: the road is a pale
    // lavender under the open sky and the walls a lighter violet.
    float canyonShade=clamp((night-mist.y)*5.,0.,1.)*shade;
    lit+=mix(vec3(.05,.035,.09),vec3(.18,.15,.29),openSky*openSky)*canyonShade*(1.-.7*glass);
    vec3 peach=vec3(1.22,.80,.56)*gray(lit);
    lit=mix(lit,peach,.24*clamp(brightness,0.,1.)*grade.x*strength*(1.-.6*glass));
  }
  if(grade.y>.001){
    // The edge of a cast shadow burns red before it turns violet.
    float ember=sunny*4.*shadow*(1.-shadow)*smoothstep(.02,.2,face);
    lit+=grade.y*ember*(base*.55+.2)*vec3(1.35,.22,.06);
  }
  if(glass>.5&&grade.z>.001&&glow<.3){
    // Dark panes mirror the evening: a hot band toward the sun, blue
    // overhead and the stepped shadow of the block across the street.
    vec3 ray=reflect(-eye,N);
    ray.xy+=(w.rg-.5)*.07;
    vec2 az=ray.xz*inversesqrt(dot(ray.xz,ray.xz)+.0001);
    float west=dot(az,normalize(sun.xz))*.5+.5;
    west*=west;
    vec3 low=mix(mix(vec3(.46,.47,.90),vec3(1.42,.60,.34),west),vec3(.15,.19,.46)+vec3(.34,.10,.05)*west,night);
    vec3 high=mix(vec3(.20,.24,.58),vec3(.05,.07,.21),night);
    float steps=floor(atan(ray.x,ray.z)*7.+floor(p.y*.035)*1.7);
    float skyline=-.1+.2*fract(sin(steps*12.9898)*43758.5453);
    vec3 mirror=mix(low,high,smoothstep(.02,.62,ray.y));
    float blocks=1.-smoothstep(skyline-.012,skyline+.012,ray.y);
    mirror=mix(mirror,mix(vec3(.14,.11,.34),vec3(.035,.045,.12),night)+.3*bounce,blocks*.8);
    // Two broad bars of shine cross the wall and slide as we pass.
    float bars=sin((page.x+.55*page.y)*.21+dot(eye.xz,vec2(N.z,-N.x))*5.+eye.y*3.);
    mirror+=(.5*low+.1)*(.22*smoothstep(.72,.8,bars)+.12*smoothstep(-.96,-.9,-bars)*step(bars,-.9));
    float glance=1.-clamp(dot(eye,N),0.,1.);
    float amount=grade.z*(.5+.4*glance*glance)*mix(1.,.55,smoothstep(160.,520.,dist));
    lit=mix(lit,mirror*(.74+.52*w.a),amount)+glints*.35*amount;
  }
  if(tone.x>.001&&mesh.z<.5){
    // Dots where the light is glancing, growing toward the shade.
    // A flat wall is one tone and stays clean. Dots belong to the
    // turn of a tank, a pipe or a dome, where the light falls away.
    float r=.5*sqrt(graze)*(1.-smoothstep(.22,.5,mesh.z));
    float ink=tone.x*printed*(1.-smoothstep(r-mesh.z,r+mesh.z,mesh.x))*smoothstep(.01,.08,graze);
    lit*=mix(vec3(1.),vec3(.66,.46,.62),.6*ink);
  }
  if(tone.y>.001&&mesh.z<.5){
    // Lines across a cast shadow.
    float weight=hatching;
    float r=(.04+.1*weight)*(1.-smoothstep(.2,.5,mesh.z));
    float ink=tone.y*printed*(1.-smoothstep(r-mesh.z,r+mesh.z,mesh.y))*smoothstep(.02,.2,weight);
    lit*=mix(vec3(1.),vec3(.56,.5,.84),.3*ink);
  }
  if(tone.x>.001&&mesh.z<.5&&poolRim>.01){
    // A pool of lamplight breaks into dots at its rim.
    float r=.52*sqrt(poolRim)*(1.-smoothstep(.22,.5,mesh.z));
    lampPool*=1.-.8*tone.x*printed*(1.-smoothstep(r-mesh.z,r+mesh.z,mesh.x));
  }
  lit+=lampPool;
  vec3 raw = base*(vec3(.52,.51,.53)*(.6+.64*openSky)+bright*facing*vec3(.85,.76,.65))+.012+glints*.57;
  lit=mix(raw,lit,paint);
  lit*=grip;
#endif
  lit=mix(lit,base*max(1.,glow),clamp(glow,0.,1.));
  if(brasa>.004)lit=mix(lit,mix(vec3(1.3,.22,.03),vec3(1.7,1.05,.42),brasa*brasa),min(1.,brasa*1.15));
  /* finish */
  // A cool shadow on the masonry picks up the same copper as the
  // high windows on the opposite side of the avenue.
  vec3 rooftops=air(max(lit,vec3(.002)),p);
#ifdef LEVE
  vec3 result=rooftops;
#else
  float neighborhood=paint*smoothstep(112.,313.,cameraPosition.y)*smoothstep(286.,732.,dist);
  // Only from high up, and far off.
  vec3 result=rooftops;
  if(neighborhood>0.){
    float shadeLift=1.-smoothstep(86.,206.,p.y);
    float blueShift=neighborhood*shadeLift*(smoothstep(-292.,-138.,p.z));
    float warmth=smoothstep(.26,.79,.38+(vTint.r-vTint.b)*1.41+dot(n,sun)*.28);
    vec3 burnt=mix(vec3(.062,.039,.082),vec3(.321,.066,.024),warmth);
    vec3 tone=rooftops*mix(vec3(.82,.645,.71),vec3(.79,.574,.664),warmth);
    tone+=burnt*(1.-night)*(.06+.29*max(0.,n.y)+.27*warmth);
    result=mix(rooftops,tone,.15*blueShift*(1.-night));
    float story=smoothstep(54.,161.,p.y);
    float rake=smoothstep(.216,.927,dot(n,sun));
    result+=neighborhood*(1.-night)*rake*story*vec3(.125,.027,.014);
    result+=neighborhood*night*vec3(.003,.004,.014);
  }
#endif
  gl_FragColor=vec4(result,alpha);
}
`,tn=/^(manhattan|sunset)$/.test(kn)?en.replace("CLARO=0.","CLARO=.85"):en;function To(e){const t=e.u;t.strokeSheet??={value:Ao()};const o=()=>Array.from({length:6},()=>new ce);t.lightCount={value:0},t.furo={value:Array.from({length:12},()=>new ce(0,-1e4,0,0))},t.cai={value:Array.from({length:8},()=>new ce)},t.furos={value:0},t.quedas={value:0},t.corte={value:Array.from({length:6},()=>new ce(0,-1e4,0,0))},t.cortes={value:0},t.luzes={value:Array.from({length:4},()=>new ce)},t.apagao={value:0},t.gelo={value:0},t.lantern={value:o()},ue&&(t.pisa={value:Array.from({length:2},()=>new ce(0,-1e4,0,0))}),t.flare={value:o()};const n=[];e.light=(l,s,f,u,p,x=1)=>{const y=new Zt(p).convertLinearToSRGB();n.push({p:new ye(l,s,f),radius:u,c:y,intensity:x,rank:0}),e.glow(l,s,f,Math.max(6.1,u*1.78),p,x*.57)},e.lamp=(l,s,f,u=1)=>{const p={p:l.clone(),radius:s,c:new Zt(f).convertLinearToSRGB(),intensity:u,rank:0,off(){const x=n.indexOf(p);x>=0&&n.splice(x,1)}};return n.push(p),p};const a=[],d=ue?2:6,h=(l,s)=>{const f=t.apagao.value;if(!f)return 1;let u=0;for(const p of t.luzes.value)p.z>0&&(u=Math.max(u,1-Math.min(1,Math.max(0,(Math.hypot(l-p.x,s-p.y)-p.z+14)/14))));return 1-f*(1-u)};e.tick((l,s,f,u)=>{if(ue){const[x,y]=t.pisa.value,m=e.actor?.root,v=e.segundo?.();m&&x.set(m.position.x,m.position.y,m.position.z,m.visible?.72:0),y.set(v?.x??0,v?.y??-1e4,v?.z??0,v?.72:0)}a.length=0;for(const x of n){const y=x.rank=x.p.distanceToSquared(u)/(x.radius+.2);if(a.length===d&&y>=a[d-1].rank)continue;let m=Math.min(a.length,d-1);for(;m>0&&a[m-1].rank>y;)a[m]=a[m-1],m--;a[m]=x}const p=t.lightCount.value=a.length;for(let x=0;x<p;x++){const{c:y,intensity:m,p:v,radius:A}=a[x];t.lantern.value[x].set(v.x,v.y,v.z,1/(A*A)),t.flare.value[x].set(y.r,y.g,y.b,m*h(v.x,v.z))}});const i=e.frame=fo(e);e.look&&(e.look.shared=i?i.units?2:1:0);const r=tn.replace("/* aerial */",qn).replace("/* shadows */",zt),g=new Set;let c=!1;e.inteira=(l,s=!1)=>(!l?.isShaderMaterial||l.defines.IN_MOTION||(l.defines.INTEIRA=1,s||g.add(l)),l),e.racha=l=>{if(l===c)return!1;c=l;for(const s of g)l?delete s.defines.INTEIRA:s.defines.INTEIRA=1,s.needsUpdate=!0;return!0},e.material=({side:l=Bn,map:s,transparent:f=!1,depthWrite:u=!f,aerial:p,alphaTest:x=.42,opacity:y=1,bendDecl:m="",bend:v="",finish:A="",dynamic:z=!1,uniforms:R={},name:C=""}={})=>{const b={FACETS:1};z&&(b.IN_MOTION=1),ue&&(b.LEVE=1),s&&(b.CARD=1,f&&(b.CARD_TRANSPARENT=1),s.anisotropy===1&&(s.anisotropy=e.low?2:4)),t.weave&&(b.SURFACES=1);const k=new ke({name:C,defines:b,side:l,depthWrite:u,transparent:f,vertexColors:!0,uniforms:{...t,card:{value:s},cutoff:{value:x},coverage:{value:y},...R},vertexShader:Eo.replace("/* bend declarations */",m).replace("/* bend */",v),fragmentShader:(p?tn.replace("/* aerial */",p).replace("/* shadows */",zt):r).replace("/* finish */",()=>A)});return i&&!Object.keys(R).some(E=>i.names.has(E))&&(k.onBeforeCompile=i.compile,k.onBeforeRender=i.before),k.userData.cutoutMap=s,k.userData.cutoff=x,k}}function Do(e){const t=[],o=new Mt(2,2).rotateX(-Math.PI*.5),n=new ke({depthWrite:!1,transparent:!0,...$n(e),vertexShader:`
      varying vec2 disc;varying float density;
      attribute float weight;
      void main(){
        density=weight;
        disc=uv*2.-1.;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,fragmentShader:`
      varying vec2 disc; varying float density;
      void main(){
        float a=1.-smoothstep(.03,1.,dot(disc,disc));
        gl_FragColor=vec4(.043,.025,.102,density*a*a);
      }`});e.contact=(i,r,g,c,l,s=.45,f=0)=>{t.push({x:i,y:r,z:g,w:c,d:l,alpha:s,yaw:f})};const a=new Ue,d=new ye;function h(i,r,g,c,l,s,f,u){a.makeRotationY(u).scale(d.set(s,1,f)).setPosition(g,c+.007,l),i.setMatrixAt(r,a)}return e.restingShade=i=>{const r=i.length/7,g=new Mt(2,2).rotateX(-Math.PI*.5),c=new mt(g,n,r),l=new Float32Array(r);for(let s=0;s<r;s++){const[f,u,p,x,y,m,v]=i.subarray(7*s,7*s+7);h(c,s,f,u,p,x,y,v),l[s]=m}return g.setAttribute("weight",new at(l,1)),c.renderOrder=-1,c.computeBoundingSphere(),c},()=>{const i=o.clone(),r=new mt(o,n,t.length);r.name="Resting shade";const g=new Float32Array(t.length);t.forEach(({x:s,y:f,z:u,w:p,d:x,alpha:y,yaw:m},v)=>{h(r,v,s,f,u,p,x,m),g[v]=y}),o.setAttribute("weight",new at(g,1)),r.renderOrder=-1,t.length&&e.scene.add(r),t.length=0;const c=new mt(i,n,3);c.name="Foot contacts";const l=new at(new Float32Array(3),1);return i.setAttribute("weight",l),c.frustumCulled=!1,e.scene.add(c),s=>{if(c.visible=!!s&&s.root.visible&&(s.action==null||["land","ground"].includes(s.action.mode)),!c.visible)return;const f=s.root.position,u=s.root.rotation.y;h(c,0,f.x,f.y,f.z,.6,.42,u),l.setX(0,.37);for(let p=0;p<2;p++){const{x,y,z:m}=s.feet[p];h(c,1+p,x,f.y,m,.128,.26,u),l.setX(1+p,.84*Math.max(.07,1-Math.abs(y-f.y)*7))}l.needsUpdate=c.instanceMatrix.needsUpdate=!0}}}const K=512,lt=K-1,Oe=(e,t)=>(e&lt)+(t&lt)*K;function Ie(e,t,o){const n=new Float32Array(t*o),a=new Float32Array(K*K);for(let d=0;d<n.length;d++)n[d]=e()*2-1;for(let d=0;d<K;d++){const h=d*o/K,i=Math.floor(h),r=i*t,g=(i+1)%o*t,c=h-i,l=c*c*(3-2*c);for(let s=0;s<K;s++){const f=s*t/K,u=Math.floor(f),p=(u+1)%t,x=n[r+u]*(1-l)+n[g+u]*l,y=n[r+p]*(1-l)+n[g+p]*l;a[d*K+s]=x+(y-x)*(f-u)}}return a}function Sn(e){return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/4294967296)}function Ro(){const e=Sn(171308);return{pool:Ie(e,7,9),bloom:Ie(e,21,24),fleck:Ie(e,87,97),silk:Ie(e,171,12),grit:Ie(e,K,K)}}function Lo(e,t,o){const{pool:n,bloom:a,fleck:d,silk:h,grit:i}=t,r=Sn(Math.imul(o+1,2654435769)),g=()=>r()*2-1,c=o*143&lt,l=o*269&lt;function s(y,m,v,A,z=0){for(let R=0;R<n.length;R++){const C=Oe(R+c,Math.floor(R/K)+l),b=n[C]*.76+a[C]*.54+d[C]*.38,k=i[C]*z,E=R*4;e[E]=128+y*b+k,e[E+1]=128+m*(n[C]*.64-a[C]*.95+h[C]*.16),e[E+2]=128+v*(b*.34+d[C])+k*.83,e[E+3]=128+A*(b+h[C]*.36)-k}}function f(y,m,v,A,z,R,C,b,k,E,$=.55){const I=R?m:y,O=R?y:m,j=g()*.68,q=g()*.75,S=r()<.5?-1:1,M=g()*.018*v;let T=1,D=0,P=0;const N=Math.max(1,Math.round(A))*.5;for(let F=-N+.5;F<N;F++){const ne=(F/N)**2;(F===.5-N||r()<.46)&&(T=1+g()*$*.58,D=r()*$*.09,P=r()*$*.32);const U=Math.floor((D+ne*.09+r()*$*.045)*v+F*j),oe=Math.ceil(v*(1-P-ne*.17-r()*$*.14)+F*q),fe=(T-ne*.42)*(.92+g()*.12);for(let G=U;G<oe;G++){const te=G/v,H=S*(G-v*.5),le=Math.floor(I+H),J=Math.floor(O+F+z*H+M*(1-4*(te-.5)*(te-.5))),X=R?Oe(J,le):Oe(le,J),ae=fe-$*(te*te*.7+i[X]*.3+d[X]*.34);if(ae<.18)continue;const se=4*X;e[se]+=C*ae,e[se+1]+=b*ae,e[se+2]+=k*ae,e[se+3]+=E*ae}}}function u(y,m,v,A,z,R,C,b,k,E,$){for(let I=0;I<y;I++){const O=g(),j=g();f(r()*K,r()*K,m*(.4+r()),v*(.35+r()),A+g()*z,R,O*C,(.52*O+j*.68)*b,(.8*O-.2*j)*k,j*E,$)}}function p(y,m,v,A,z,R,C,b=.3){m=Math.floor(m);const k=v*(.35+.62*r()),E=g()*.55;for(let $=-Math.floor(k);$<=k;$++){const I=v*(1.05-.55*Math.abs($/k)),O=Math.floor(y+E*$-I*(.57+.62*r())),j=y+E*$+I*(.5+.51*r());for(let q=O;q<j;q++){const S=Oe(q,m+$),M=.85+.2*i[S]+.18*d[S],T=S*4;if(e[T]+=A*M,e[T+1]+=z*M,e[T+2]+=R*M,e[T+3]+=C*M,$===-Math.floor(k)){const D=4*Oe(q,m+$-1);e[D]-=A*b,e[D+2]-=R*b}}}}function x(y,m,v,A,z,R,C,b){for(let k=0;k<y;k++){const E=Math.floor(r()*K),$=Math.floor(r()*K),I=2+Math.floor(r()*r()*18),O=.35+r()*.7;for(let j=0;j<I;j++){const q=j>0?v*r():0,S=.3+m*r()**2*(j>0?.55:1),M=O*(r()<.23?-.48:1);p(E+Math.round(g()*q),$+Math.round(g()*q*.65),S,M*A,M*z,M*R,M*C,b)}}}return{data:e,...t,random:r,signed:g,ground:s,pull:f,strokes:u,chip:p,crumble:x}}function Co({data:e,pool:t,bloom:o,fleck:n,silk:a,grit:d,random:h,signed:i,strokes:r,crumble:g}){const s=K/30,f=K/10,u=[];for(let p=0;p<30;p++){let x=i();const y=(p&1)*f*.5+i()*1.3,m=[];for(let v=0;v<10;v++){h()<.44&&(x=i());const A=i(),z=h()**3;m.push({edge:i()*1.25,lean:i()*.4,tone:6+x*10+A*22+(h()<.096?i()*27:0),heat:x*36+i()*62+A*24,wear:h()*.5,tooth:h()**2,proud:z})}u.push({shift:y,course:m})}for(let p=0;p<K;p++)for(let x=0;x<K;x++){const y=p*K+x,m=4*y,v=d[y],A=n[y]*.51+v*.29,z=p+.5+A+.58*o[y]+.51*t[y],R=Math.floor(z/s),{shift:C,course:b}=u[(30+R)%30],k=z-R*s,E=x+.5+C+.57*a[y]+A*.64,$=Math.floor(E/f);let I=E-$*f,O=($+10)%10;I<b[O].edge?(O=(O+10-1)%10,I+=f):I>=f+b[(O+1)%10].edge&&(O=(O+1)%10,I-=f);const j=b[O],q=b[(O+1)%10],S=Math.min(I-j.edge,f-I+q.edge),M=k+j.lean*(I/f-.5),T=s-M,D=Math.min(T,M),P=Math.max(0,n[y]*1.28+v*.36+j.wear-1.11),N=Math.min(D,S,(S+D)*.68-.64)-P*2.7,F=Math.min(1,Math.max(0,(N-j.wear-.15)*1.45)),U=T<M&&T<1.7+j.wear+P&&S>1?(12+j.proud*54)*(1+n[y]*.54):0,oe=M<1.85+j.wear?16+j.proud*34:0,fe=j.tooth*(a[y]*14+v*5),G=j.tone+fe+U-oe-P*27,te=-39-oe*.85+o[y]*23+n[y]*13;e[m]=128+te+(G-te)*F+t[y]*11+n[y]*8+v*4,e[m+1]=128+j.heat*F-(1-F)*38+o[y]*17,e[m+2]=68+F*(64+j.proud*26-P*38)+n[y]*9+v*5,e[m+3]=96+F*(35+j.heat*.23)-P*34-a[y]*11}r(160,51,6,.02,.07,!1,24,40,13,17,.78),r(85,73,11,-.08,.16,!0,17,36,8,19,.64),g(143,2.1,14,-54,-34,-43,-22),g(59,2.6,11,60,-48,22,-36,.09)}function $o({ground:e,strokes:t}){e(5,13,3,12,1.6),t(93,98,26,.04,.32,!1,8,21,5,7,.52)}function qo({ground:e,strokes:t,crumble:o}){e(19,38,15,21,5),t(126,107,32,-.055,.31,!1,22,31,24,19,.51),t(155,64,10,-.28,.11,!0,19,32,16,16,.83),t(80,49,2.4,.24,.45,!1,28,21,23,11,.32),o(309,3.4,17,-68,42,-57,-33),o(359,1.3,15,52,-39,29,43)}function Po({ground:e,strokes:t,crumble:o}){e(11,28,6,33,2),t(108,152,36,.03,.17,!0,17,35,13,33,.59),t(70,103,16,.04,.03,!0,13,26,9,21,.83),t(75,57,8,-.04,.41,!1,19,30,13,36,.75),o(59,3.1,11,-48,75,-52,-67,.64),o(35,1.41,11,56,-43,8,29)}function jo({ground:e,strokes:t,crumble:o,random:n,signed:a,pull:d,chip:h}){e(18,42,9,43,3),t(80,133,21,.025,.08,!0,18,44,12,66,.46),t(210,71,6,-.08,.28,!1,17,37,15,45,.77);for(let i=0;i<21;i++){const r=n()*K,g=n()*K,c=15+n()**2*83,l=1.4+n()*3.6;d(r,g-c*.31,c,l*3,a()*.085,!0,-8,58,-6,-46,.84);for(let s=0;s<c;s++){const f=(1-s/c)*(.16+n()*.46);f<.07||h(r+.8*a(),g-s,.43+f*l,-21*f,53*f,-12*f,-39*f,.04)}h(r,g,l,-58,109,-64,-97,.56);for(let s=0;s<8;s++)h(r+a()*l*1.8,g+a()*l*1.12,l*n()*.45,-39,81,-32,-66,.45);n()<.46&&d(r-1,g-l,4+n()*8,1,a()*.51,!1,51,-36,25,77,.68)}t(72,46,1.1,.42,.65,!1,53,-45,32,76,.5),o(145,2.1,13,-57,85,-45,-84,.54),o(39,1.47,10,73,-54,7,72,.14)}function Fo({ground:e,strokes:t,crumble:o}){e(13,31,7,28,3),t(186,137,11,-.015,.048,!0,16,25,6,39,.45),t(790,29,13,-.28,.81,!1,21,42,13,42,.17),t(166,31,4,-.62,.32,!0,21,36,12,44,.34),t(56,99,1,.35,.67,!0,39,-56,19,53,.26),o(91,1.6,8,-43,59,-33,-58,.62)}function _o({data:e,pool:t,bloom:o,silk:n,random:a,signed:d,ground:h,strokes:i,crumble:r}){h(13,27,6,22,3);const g=new Float32Array(t.length);for(let c=0;c<14;c++){const l=Math.floor(K*a()),s=Math.floor(K*a()),f=15+a()*23,u=f*(1.65+a()),p=d()*.18;for(let x=-Math.floor(u);x<u;x++)for(let y=-Math.floor(f);y<f;y++){const m=(l+y&K-1)+K*(s+x&K-1),v=y/f-p*x/u*(1-(y/f)**2),A=Math.sqrt(v*v+(x/u)**2);if(!(A>=1)&&(g[m]-=f*v*1.76*(1-A)**2,A<.34)){const z=((A<.13?-44:0)+Math.cos(A*42+n[m])*28)*(1-A/.34);e[4*m]+=z,e[4*m+1]+=z*.7,e[4*m+2]+=z*.56}}}for(let c=0;c<t.length;c++){const l=c%K,s=l+7*t[c]+o[c]*1.9+g[c],f=Math.floor(s),u=n[c-l+(f&K-1)],p=n[c-l+(f+1&K-1)],x=u+(s-f)*(p-u),y=.5+.5*Math.cos(s*(Math.PI*2*33/K)+n[c]*.54),m=x*17+(.31-y**3)*22;e[4*c]+=m,e[4*c+1]-=m*1.5,e[4*c+2]+=m*1.1,e[4*c+3]+=m}i(170,160,7,0,.025,!0,24,47,15,38,.67),i(424,93,1.35,0,.043,!0,46,36,36,26,.32),r(62,1.35,9,-55,-37,-42,-19)}function Oo({ground:e,strokes:t,crumble:o}){e(17,39,14,56,6),t(123,110,31,.11,.42,!1,23,42,24,57,.61),t(142,61,13,-.3,.18,!0,19,27,14,43,.68),t(133,46,2.7,-.28,.6,!1,27,41,23,41,.78),o(492,1.4,22,58,25,55,42,.31),o(185,2.6,13,-56,-25,-47,-43,.63)}function Io({ground:e,strokes:t,crumble:o}){e(5,21,2,21,1.5),t(38,224,29,.51,.015,!0,17,-47,4,34,.25),t(59,129,2,.51,.01,!0,23,-34,3,41,.6),t(89,107,8,-.01,.035,!0,9,19,1,36,.76),o(49,1.1,19,-27,21,3,-63)}function No({data:e,ground:t,strokes:o}){t(8,22,7,18,4);for(let n=0;n<K;n++)for(let a=0;a<K;a++){const d=4*(a+n*K),h=a-n&4?a&3:n&3,i=h===0?-16:h===2?12:2;e[d]+=i,e[d+2]+=i*1.5,e[d+3]+=i}o(94,133,14,-.14,.08,!0,13,29,14,12,.42)}function Bo({ground:e,strokes:t,crumble:o}){e(14,51,5,34,3),t(233,57,14,.48,.28,!0,24,54,15,49,.36),t(326,26,2,-.43,.23,!1,23,41,17,42,.37),o(109,1.66,11,36,42,13,35)}function Wo({ground:e,strokes:t,crumble:o}){e(6,14,4,14,5),t(57,169,23,-.03,.45,!1,8,17,4,14,.56),t(360,14,1,0,.86,!1,33,27,21,26,.38),o(99,1.3,13,-29,36,9,17)}function Uo({ground:e,strokes:t,crumble:o}){e(16,35,17,51,12),t(171,118,23,-.025,.13,!0,26,42,24,58,.72),t(156,57,8,-.23,.48,!1,18,32,22,37,.62),o(1160,2.3,24,54,43,53,44),o(786,1.51,19,-49,-38,-51,-38)}function Zo({ground:e,strokes:t,crumble:o}){e(12,38,16,22,9),t(164,74,24,.23,.66,!1,21,42,18,31,.67),t(109,92,21,-.02,.26,!0,17,34,23,31,.72),o(542,2.1,18,-43,37,-56,-34,.72),o(390,1.34,15,43,-32,41,19)}function Ko({ground:e,strokes:t,crumble:o}){e(6,22,4,26,2.4),t(91,131,23,-.065,.12,!1,9,24,4,14,.38),o(51,1.42,18,-39,51,-31,-21,.65)}function Go({data:e}){e.fill(128)}const Ve=[$o,Co,qo,Po,jo,Fo,_o,Oo,Io,No,Bo,Wo,Uo,Zo,Ko,Go];function Ho(e=1){const t=K*K*4,o=new Uint8Array(t*Ve.length),n=Ro();Ve.forEach((r,g)=>{const c=new Uint8ClampedArray(o.buffer,g*t,t);r(Lo(c,n,g))});const{data:a,width:d,height:h}=uo({data:o,width:K,height:K,depth:Ve.length},e),i=new Wn(a,d,h,Ve.length);return i.wrapS=i.wrapT=qt,i.magFilter=ut,i.minFilter=bn,i.generateMipmaps=!0,i.anisotropy=4,i.colorSpace=Un,i.needsUpdate=!0,i}const _t=`
float estrelinha(vec3 p){p=fract(p*vec3(.1142,.1031,.1227));p+=dot(p,p.yzx+29.17);return fract((p.x+p.y)*p.z);}
vec3 alturas(vec3 air,vec3 ray,vec3 sol,float night,float day,float t){
  float m=cameraPosition.y+19.2,k=smoothstep(620.,1350.,m);
  if(k<=0.)return air;
  float f=smoothstep(1250.,2650.,m),h=ray.y,b=smoothstep(.02,.85-.2*f,h),dusk=(1.-day)*(1.-night),lado=clamp(dot(ray.xz,sol.xz)/max(1e-4,length(ray.xz)*length(sol.xz))*.5+.5,0.,1.);
  vec3 claro=mix(vec3(.72,.86,.96),mix(vec3(.27,.56,.93),vec3(.07,.20,.58),f),smoothstep(-.02,mix(.42,.22,f),h));
  claro=mix(claro,mix(vec3(.08,.29,.73),vec3(.012,.026,.13),f),b);
  vec3 tarde=mix(mix(vec3(.62,.44,.60),vec3(1.12,.58,.27),pow(lado,1.6)),mix(vec3(.30,.24,.52),vec3(.10,.09,.32),f),smoothstep(-.02,.34,h));tarde=mix(tarde,mix(vec3(.12,.13,.38),vec3(.015,.016,.08),f),b);
  vec3 escura=mix(vec3(.07,.09,.21),vec3(.008,.012,.045),smoothstep(0.,.42,h));
  vec3 c=claro*day+tarde*dusk+escura*night;
  float s=dot(ray,sol);c+=(1.-night)*(smoothstep(.99905,.99945,s)*vec3(1.7,1.5,1.2)+mix(vec3(.62,.30,.12),vec3(.40,.36,.26),day)*pow(max(0.,s),46.));
  float e=max(night,f*smoothstep(.10,.62,h));
  if(e>.02&&h>0.){vec3 q=ray*150.,i=floor(q);float n=estrelinha(i),p=1.-smoothstep(.03,.13,length(fract(q)-.5));c+=e*vec3(.82,.90,1.)*p*smoothstep(.93,.998,n)*1.5*(.75+.25*sin(t*(2.+4.*fract(n*37.))+n*90.))*smoothstep(.02,.25,h);}
  return mix(air,c,k*smoothstep(-.05,.03,h));
}
`,Vo=`
varying vec3 direction;
void main(){
  direction=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  gl_Position.z=0.;
  #endif
}`,Xo=`
uniform float time,night;
uniform vec3 sun;
uniform vec4 mist;
varying vec3 direction;
${_t}
${Pn}
vec3 estrelas(vec3 ray,float h){
  vec3 q=ray*120.,i=floor(q);
  float n=estrelinha(i);
  return vec3(.80,.88,1.)*(1.-smoothstep(.05,.20,length(fract(q)-.5)))*smoothstep(.955,.998,n)*1.4*smoothstep(.04,.3,h);
}
// The foot of the sky, and the sky from high up.
vec3 remate(vec3 air,vec3 ray,float day){
  air=mix(air,corDoAr(ray,night),1.-smoothstep(-.01,.15,ray.y));
  return cameraPosition.y>560.?alturas(air,ray,normalize(vec3(sun.x,mix(.156,.62,mist.z),sun.z)),night*(1.-day),day,time):air;
}
`,Yo=`
uniform sampler2D dye,leeward;
void main(){
  vec3 ray=normalize(direction);
  vec2 rumo=ray.xz*inversesqrt(dot(ray.xz,ray.xz)+1e-6);
  float h=asin(clamp(ray.y,-1.,1.)),dia=mist.z,oeste=smoothstep(-.29,.66,dot(rumo,normalize(sun.xz)));
  vec3 longe=texture2D(leeward,vec2(.445+.224*atan(-rumo.x,rumo.y),clamp(.014+1.32*h,.015,.997))).rgb;
  vec3 perto=texture2D(dye,vec2(.414+.229*atan(rumo.x,-rumo.y),clamp(.136+.90*(1.-exp(-3.76*max(-.08,h))),.015,.996))).rgb;
  vec3 zenite=vec3(.117,.167,.406);
  perto=mix(perto,zenite,smoothstep(.382,.88,h));
  vec3 frio=mix(mix(vec3(.96,.674,.68),vec3(.239,.292,.585),smoothstep(-.02,.83,h)),longe*vec3(.92,.934,1.03)+vec3(.07,-.021,.028),.78);
  vec3 air=mix(mix(frio,perto,oeste),zenite,smoothstep(.817,1.445,h));
  float nuvem=dot(mix(longe,perto,oeste),vec3(.31,.56,.13))-.45;
  vec3 escuro=mix(vec3(.214,.314,.572),vec3(.025,.071,.203),smoothstep(-.055,.413,h))+vec3(.222,.166,.287)*nuvem*(1.-smoothstep(.54,1.05,h));
  if(night>.02)escuro+=estrelas(ray,ray.y);
  air=mix(air,escuro,night);
  vec3 sol=normalize(vec3(sun.x,.156,sun.z));
  float s=dot(ray,sol),disco=1.-smoothstep(.00012,.00026,1.-s);
  air+=(pow(max(0.,s),22.)*vec3(.223,.117,.068)+pow(max(0.,s),180.)*vec3(.55,.34,.12)+disco*vec3(1.88,1.70,1.27))*(1.-night);
  if(mist.z+mist.w>.001){
    float corpo=smoothstep(-.02,.30,nuvem*(1.-smoothstep(.54,1.05,h))),alto=smoothstep(-.02,.95,h);
    vec3 claro=mix(mix(vec3(.70,.85,.97),vec3(.15,.40,.80),alto),mix(vec3(.80,.86,.95),vec3(1.04,1.03,1.),corpo),.85*corpo*(1.-smoothstep(.55,1.1,h)));
    air=mix(air,claro+disco*vec3(1.1,1.04,.9),dia);
    air=mix(air,mix(vec3(.42,.45,.52),vec3(.27,.30,.38),alto)*(.86+.5*(longe.g-.4))*(1.-.66*night*(1.-dia)),.93*mist.w);
  }
  gl_FragColor=vec4(remate(air,ray,dia),1.);
}`,Jo=`
uniform sampler2D vapour;
void main(){
  vec3 ray=normalize(direction);
  float h=ray.y,up=max(h,0.),day=mist.z,dusk=(1.-day)*(1.-night),rain=mist.w;
  vec3 sol=normalize(vec3(sun.x,mix(.10,.62,day),sun.z));
  float side=clamp(dot(ray.xz,sol.xz)/max(1e-4,length(ray.xz)*length(sol.xz))*.5+.5,0.,1.),s=dot(ray,sol);
  float a=1.-exp(-up*5.2),b=smoothstep(.18,.95,up);
  vec3 noon=mix(mix(vec3(.72,.87,.98),vec3(.28,.58,.93),a),vec3(.07,.27,.70),b);
  vec3 eve=mix(mix(mix(vec3(.62,.44,.60),vec3(1.04,.52,.22),side*side),mix(vec3(.42,.34,.62),vec3(.80,.38,.42),side),smoothstep(0.,.24,up)),vec3(.13,.15,.40),smoothstep(.16,.72,up));
  vec3 dark=mix(vec3(.055,.075,.17),vec3(.010,.018,.065),smoothstep(0.,.5,up))+vec3(.24,.13,.07)*exp(-up*11.);
  vec3 air=noon*day+eve*dusk+dark*night;
  if(night>.02&&h>0.)air+=night*estrelas(ray,h);
  air+=(1.-night)*(vec3(1.2,1.05,.8)*smoothstep(.99905,.99945,s)*1.6+mix(vec3(.80,.32,.10),vec3(.42,.38,.28),day)*pow(max(0.,s),38.));
  if(h>.012){
    float n=texture2D(vapour,ray.xz/(h+.10)*.105+vec2(time*.0011,time*.0004)).r,cover=mix(.56+.10*night,.26,rain),d=smoothstep(cover,cover+.17,n)*smoothstep(.02,.18,h);
    vec3 lit=vec3(1.12,1.10,1.06)*day+mix(vec3(.86,.44,.46),vec3(1.30,.70,.36),side)*dusk+vec3(.16,.18,.28)*night;
    vec3 shade=vec3(.60,.70,.84)*day+vec3(.40,.25,.42)*dusk+vec3(.035,.045,.10)*night;
    air=mix(air,mix(lit,shade,smoothstep(cover+.10,cover+.42,n)*.62),d*.92);
  }
  air=mix(air,mix(vec3(.50,.54,.60),vec3(.30,.34,.42),a)*(1.-.74*night),.90*rain);
  gl_FragColor=vec4(remate(air,ray,day),1.);
}`;function An(e,{sky:t,art:o,vapour:n}){const a=new ke({name:"Céu leve",side:Pt,depthWrite:!1,vertexShader:Vo,fragmentShader:Xo+(n?Jo:Yo),uniforms:{...e.u,night:e.u.dusk,...n?{vapour:{value:n}}:{dye:{value:t},leeward:{value:o?.east??t}}}}),d=new je(new jt(10,20,12),a);d.name="Evening sky",d.frustumCulled=!1,d.renderOrder=1e3,e.scene.add(d)}function nn(e=256){const t=new Uint8Array(e*e*4),o=(()=>{let i=917;return()=>(i=i*16807%2147483647)/2147483647})(),n=i=>{const r=new Float32Array(e*e);for(let l=0,s=i,f=.5;l<6&&s<=e;l++,s*=2,f*=.52){const u=Float32Array.from({length:s*s},o);for(let p=0;p<e;p++){const x=p/e*s,y=Math.floor(x),m=x-y,v=m*m*(3-2*m),A=y%s*s,z=(y+1)%s*s;for(let R=0;R<e;R++){const C=R/e*s,b=Math.floor(C),k=C-b,E=k*k*(3-2*k),$=b%s,I=(b+1)%s;r[p*e+R]+=f*((u[A+$]*(1-E)+u[A+I]*E)*(1-v)+(u[z+$]*(1-E)+u[z+I]*E)*v)}}}let g=1e9,c=-1e9;for(const l of r)g=Math.min(g,l),c=Math.max(c,l);return r.map(l=>(l-g)/(c-g))},a=n(4),d=n(8);for(let i=0;i<a.length;i++)t[4*i]=a[i]*255,t[4*i+1]=d[i]*255,t[4*i+3]=255;const h=new yn(t,e,e);return h.wrapS=h.wrapT=qt,h.magFilter=ut,h.minFilter=bn,h.generateMipmaps=!0,h.needsUpdate=!0,h}function Qo(e){if(ue)return An(e,{vapour:nn()});const t=new ke({name:"Céu do Cerrado",uniforms:{...e.u,night:e.u.dusk,mist:e.u.mist,vapour:{value:nn()}},side:Pt,depthWrite:!1,vertexShader:`varying vec3 direction;
      void main(){
        direction=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
        #ifdef USE_REVERSED_DEPTH_BUFFER
        gl_Position.z=0.;
        #endif
      }`,fragmentShader:`uniform float time,night;uniform vec3 sun;uniform vec4 mist;uniform sampler2D vapour;varying vec3 direction;
      float seed(vec3 p){p=fract(p*vec3(.1142,.1031,.1227));p+=dot(p,p.yzx+29.17);return fract((p.x+p.y)*p.z);}
      // How much cloud there is overhead at a point of the high plane.
      ${_t}
      float bank(vec2 q){return texture2D(vapour,q).r*.62+texture2D(vapour,q*2.7+.31).g*.38;}
      void main(){
        vec3 ray=normalize(direction);
        float h=ray.y,up=max(h,0.),day=mist.z,dusk=(1.-day)*(1.-night),rain=mist.w;
        vec3 sol=normalize(vec3(sun.x,mix(.10,.62,day),sun.z));
        float near=max(0.,dot(ray,sol)),side=clamp(dot(ray.xz,sol.xz)/max(1e-4,length(ray.xz)*length(sol.xz))*.5+.5,0.,1.);
        // The bare air, from the horizon up.
        float a=1.-exp(-up*5.2),b=smoothstep(.18,.95,up);
        vec3 noon=mix(mix(vec3(.72,.87,.98),vec3(.28,.58,.93),a),vec3(.07,.27,.70),b);
        vec3 low=mix(vec3(.62,.44,.60),vec3(1.04,.52,.22),pow(side,1.6));
        vec3 eve=mix(mix(low,mix(vec3(.42,.34,.62),vec3(.80,.38,.42),side),smoothstep(0.,.24,up)),vec3(.13,.15,.40),smoothstep(.16,.72,up));
        vec3 dark=mix(vec3(.055,.075,.17),vec3(.010,.018,.065),smoothstep(0.,.5,up))+vec3(.24,.13,.07)*exp(-up*11.);
        vec3 air=noon*day+eve*dusk+dark*night;
        // Stars, and the moon across from where the sun went down.
        if(night>.01&&h>0.){
          vec3 f=ray*150.,c=floor(f);float s=seed(c),pin=1.-smoothstep(.03,.13,length(fract(f)-.5));
          float twinkle=.75+.25*sin(time*(2.+4.*fract(s*37.))+s*90.);
          float river=smoothstep(.30,.0,abs(dot(ray,normalize(vec3(.55,.35,-.75)))))*texture2D(vapour,ray.xz*1.3).g;
          air+=night*(vec3(.80,.88,1.)*pin*smoothstep(.93-.05*river,.998,s)*1.5*twinkle*smoothstep(.02,.25,h)+vec3(.05,.06,.11)*river);
          vec3 lua=normalize(vec3(-sun.x,.55,-sun.z)),dl=ray-lua;float r=length(dl);
          float craters=texture2D(vapour,dl.xy*9.+.4).r;
          air+=night*(vec3(.95,.93,.86)*(1.-smoothstep(.040,.0425,r))*(.72+.45*craters)+vec3(.16,.20,.34)*exp(-r*7.));
        }
        // The sun and its glare.
        float disc=smoothstep(.99915,.99945,dot(ray,sol));
        air+=(1.-night)*(vec3(1.2,1.05,.8)*disc*1.6+mix(vec3(.80,.32,.10),vec3(.42,.38,.28),day)*pow(near,38.)+mix(vec3(.46,.20,.08),vec3(.10,.10,.09),day)*pow(near,6.));
        // Clouds on the high plane, lit from the sun's side.
        if(h>.012){
          vec2 q=ray.xz/(h+.10)*.105+vec2(time*.0011,time*.0004),to=normalize(sol.xz)*.017;
          float n=bank(q),cover=mix(.60+.10*night,.30,rain),d=smoothstep(cover,cover+.17,n)*smoothstep(.012,.14,h);
          float edge=clamp((n-bank(q+to))*7.+.55,0.,1.),thick=smoothstep(cover+.02,cover+.34,n);
          vec3 lit=vec3(1.12,1.10,1.06)*day+mix(vec3(.86,.44,.46),vec3(1.30,.70,.36),side)*dusk+vec3(.16,.18,.28)*night;
          vec3 shade=vec3(.60,.70,.84)*day+vec3(.40,.25,.42)*dusk+vec3(.035,.045,.10)*night;
          vec3 cloud=mix(lit,shade,clamp(thick*.62+.52*(1.-edge)-.10,0.,1.));
          cloud+=(1.-night)*vec3(.9,.7,.4)*pow(near,14.)*(1.-thick)*.55;
          air=mix(air,cloud,d*.94);
        }
        // The great heaps along the horizon: round tops, flat feet.
        {
          float az=atan(ray.x,ray.z)*.159155,lift=(h-.018)/.17;
          vec2 q=vec2(az,h*.1592);
          float n0=texture2D(vapour,q*11.+time*.0004,1.6).r,n1=texture2D(vapour,q*31.+time*.0007,1.7).g,n2=texture2D(vapour,q*83.,2.).r,body=n0*.46+n1*.36+n2*.10;
          float heap=texture2D(vapour,vec2(az*4.+time*.0003,.37)).r;
          float top=smoothstep(.34,.90,heap+.16*(n0-.5)),d=smoothstep(.0,.17,body-.45+(top*1.15-lift)*.62)*smoothstep(-.08,.12,lift)*smoothstep(.0,.35,top);
          float relief=clamp((n1-texture2D(vapour,q*31.+time*.0007+vec2(.030,-.040),1.7).g)*3.4+(n2-.5)*.5+.46+.40*(lift-.3),0.,1.);
          vec3 lit=vec3(1.10,1.09,1.07)*day+mix(vec3(.80,.46,.52),vec3(1.24,.66,.38),side)*dusk+vec3(.13,.15,.24)*night;
          vec3 shade=vec3(.62,.74,.88)*day+vec3(.46,.29,.44)*dusk+vec3(.045,.05,.11)*night;
          air=mix(air,mix(shade,lit,relief),d*(.90-.35*rain));
        }
        // Rain: a low grey ceiling.
        vec3 roof=mix(vec3(.50,.54,.60),vec3(.30,.34,.42),a)*(.80+.40*texture2D(vapour,ray.xz/(abs(h)+.16)*.16+time*.002).r)*(1.-.74*night);
        air=mix(air,roof,.90*rain);
        // Below the horizon, the haze that the city stands in.
        vec3 haze=vec3(.68,.81,.92)*day+mix(vec3(.55,.42,.56),vec3(.88,.50,.30),side)*dusk+vec3(.10,.09,.15)*night;
        air=mix(air,mix(haze,roof,.8*rain),1.-smoothstep(-.10,.012,h));
        air=alturas(air,ray,sol,night,day,time);
        gl_FragColor=vec4(air,1.);
      }`}),o=new je(new jt(10,40,22),t);o.name="Evening sky",o.frustumCulled=!1,o.renderOrder=1e3,e.scene.add(o)}function ea(e,t){if(kn==="goiania")return Qo(e);if(ue)return An(e,{sky:t,art:e.art});const o=new ke({name:"Hour of the swifts",uniforms:{...e.u,night:e.u.dusk,mist:e.u.mist,dye:{value:t},leeward:{value:e.art.east??t}},vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
        #ifdef USE_REVERSED_DEPTH_BUFFER
        gl_Position.z=0.;
        #endif
      }`,fragmentShader:`
      uniform float time,night,paint;
      uniform sampler2D dye,leeward;
      uniform vec3 sun;
      uniform vec4 mist;
      varying vec3 direction;
      ${_t}
      float skySeed(vec3 p) {
        p=fract(p*vec3(.1142,.1031,.1227));
        p+=dot(p,p.yzx+29.17);
        return fract((p.x+p.y)*p.z);
      }
      vec3 twilight(vec3 d,float h) {
        if(h<.074)return vec3(0.);
        vec3 field=d*148.;
        vec3 cell=floor(field);
        float spark=skySeed(cell);
        vec3 b=fract(field)-.5;
        float pin=1.-smoothstep(.032,.122,length(b));
        float light=pin*smoothstep(.9,.996,spark)*smoothstep(.076,.345,h);
        vec3 lunar=normalize(vec3(.692,.246,.761));
        vec3 dl=d-lunar;
        float dist=length(dl);
        float glow=.165*exp(-dist*10.)+.29*exp(-dist*47.);
        vec3 sphere=dl/.0179;
        sphere-=lunar*sqrt(max(0.,1.-dot(sphere,sphere)));
        float lit=smoothstep(-.09,.12,dot(sphere,sun));
        float bands=sin(1620.*dl.x+3070.*dl.y)*.023+cos(892.*dl.z-1051.*dl.y)*.037;
        float face=(1.-smoothstep(.017,.0187,dist))*(.115+(.89+bands)*lit);
        return vec3(.449,.638,.96)*(glow+light*.72)+vec3(1.18,1.12,1.04)*face;
      }
      void main(){
        vec3 ray=normalize(direction);
        vec2 east=ray.xz/max(length(ray.xz),.001);
        float arc=atan(east.x,-east.y);
        float height=asin(clamp(ray.y,-1.,1.));
        float glowDir=dot(east,normalize(sun.xz));
        float west=smoothstep(-.29,.66,glowDir);
        float starward=dot(ray,normalize(vec3(sun.x,.156,sun.z)));
        float h=smoothstep(-.12,.94,height);
        // The two paintings meet along a soft crescent that follows the sun.
        // Let the highest cirrus slide just a little faster than the cloud bank.
        float u0=.414+arc*.229+.016*sin(.025*time)*(1.+h);
        float v0=.136+.90*(1.-exp(-3.76*max(-.08,height)))+.017*sin(4.*arc+.022*time);
        vec2 unroll=vec2(u0,clamp(v0,.015,.996));
        float skyway=atan(-east.x,east.y);
        vec2 u2=vec2(.445+.224*skyway+.027*sin(.018*time),clamp(.014+1.32*height,.015,.997));
        vec3 back=texture2D(leeward,u2).rgb;
        float cloud=dot(back,vec3(.31,.56,.13));
        vec3 direct=texture2D(dye,unroll).rgb;
        vec3 celadon=mix(vec3(.96,.674,.68),vec3(.239,.292,.585),smoothstep(-.02,.83,height));
        vec3 cool=mix(celadon,back*vec3(.92,.934,1.03)+vec3(.07,-.021,.028),.78);
        vec3 zenith=vec3(.117,.167,.406);
        direct=mix(direct,zenith,smoothstep(.382,.88,height));
        vec3 air=mix(cool,direct,west);
        air=mix(air,zenith,smoothstep(.817,1.445,height));
        float clouds=(mix(cloud,dot(direct,vec3(.31,.56,.13)),west)-.45)*(1.-smoothstep(.54,1.05,height));
        float nightPhase=max(0.,glowDir);
        vec3 evening=mix(vec3(.214,.314,.572)+vec3(.279,.103,.052)*pow(nightPhase,4.),vec3(.025,.071,.203),smoothstep(-.055,.413,height));
        evening+=vec3(.222,.166,.287)*clouds*(1.-.71*h);
        evening+=vec3(.116,.049,.101)*back.r*back.r*(1.-h)*(1.-west);
        evening+=vec3(.068,.005,.082)*smoothstep(-.8,.87,east.x)*(1.-h);
        evening-=vec3(.064,.043,0.)*smoothstep(.045,.23,height)*(1.-h);
        if(night>.001)evening+=twilight(ray,height);

        // A narrow peach wash still catches the underside of the cloud bank.
        float horizonLight=smoothstep(-.08,.038,height)*(1.-smoothstep(.066,.558,height));
        float key=smoothstep(.06,.24,height);
        float rose=(1.-.83*west)*horizonLight;
        float warmth=clamp(.51+2.1*(back.r-back.b),.0,1.);
        vec3 blush=(mix(vec3(.135,-.068,-.067),vec3(.183,-.115,-.126),warmth)*rose+
          (.35+.45*west)*vec3(.089,-.043,-.054)*horizonLight);
        air+=.83*blush*(.94-.34*key);
        air=mix(air,evening,night);
        float disc=1.-smoothstep(.000115,.000148,1.-starward);
        vec3 sunset=exp((starward-1.)*19.)*vec3(.223,.117,.068)
          +exp((starward-1.)*85.)*vec3(.406,.195,.055)
          +exp((starward-1.)*570.)*vec3(.531,.34,.116);
        air+=(sunset+disc*vec3(1.88,1.70,1.27))*(1.-night);
        vec3 real=mix(vec3(.982,.716,.572),vec3(.29,.47,.73),smoothstep(-.04,.65,height));
        real+=vec3(.9,.65,.37)*(pow(max(0.,starward),70.)+disc);
        air=mix(real*(1.-.66*night),air,paint);
        // Day: clean blue with the same painted clouds in white. Rain: a low
        // grey ceiling with only the shapes of the clouds left in it.
        if(mist.z+mist.w>.001){
          float body=smoothstep(-.02,.30,clouds+.05*sin(ray.x*9.+time*.02));
          float lift=smoothstep(-.02,.95,height);
          vec3 noon=mix(vec3(.70,.85,.97),vec3(.15,.40,.80),lift);
          noon=mix(noon,mix(vec3(.80,.86,.95),vec3(1.04,1.03,1.),body),.85*body*(1.-smoothstep(.55,1.1,height)));
          noon+=(exp((starward-1.)*60.)*.35+disc)*vec3(1.1,1.04,.9);
          air=mix(air,noon,mist.z);
          vec3 cover=mix(vec3(.42,.45,.52),vec3(.27,.30,.38),lift)*(.86+.5*(back.g-.4))*(1.-.66*night*(1.-mist.z));
          air=mix(air,cover,.93*mist.w);
        }
        air=mix(air,mix(vec3(.26,.227,.446)*(1.-.68*night),vec3(.62,.72,.82),mist.z*(1.-mist.w)),1.-smoothstep(-.16,.012,height));
        air=alturas(air,ray,normalize(vec3(sun.x,mix(.156,.62,mist.z),sun.z)),night*(1.-mist.z),mist.z,time);
        gl_FragColor=vec4(air,1.);
      }`,side:Pt,depthWrite:!1}),n=new je(new jt(10,40,22),o);n.name="Evening sky",n.frustumCulled=!1,n.renderOrder=1e3,e.scene.add(n)}const Xe=`uniform sampler2D film, depths, aura1, aura2, aura3, aura4;
uniform sampler2D shafts;
uniform sampler2D reflected;
uniform mat4 invProj;
uniform vec2 shaftPx;
uniform vec2 stepSize;
uniform float nearZ,farZ,focus,paint,night,vision,inkLoad;
uniform vec3 sunRay;
uniform vec4 press,extra,burst,dash,panel;
uniform vec4 mist;
uniform float apagao,gelo;
uniform vec4 luzes[4];
varying vec2 point;
vec4 filmDepths;
float actorMask;
// How much of this pixel is a shaft of light laid over the scenery.
float beamMask;
// How far the city's lights are out, just here.
float fora;

float meters(vec2 p){
  float d=texture2D(depths,p).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  return nearZ*farZ/(farZ*d+nearZ*(1.-d));
  #else
  return nearZ*farZ/(farZ*(1.-d)+nearZ*d);
  #endif
}
float gray(vec3 c){return dot(c,vec3(.265,.61,.125));}
vec4 litAir(vec2 uv, float d) {
  vec4 v=texture2D(shafts,uv);
  float ratio=1./(1.+820.*(v.z-d)*(v.z-d));
  return vec4(v.rg,1.,v.a)*ratio;
}
vec3 scatterLight(vec3 color, vec2 uv, float z) {
  if(z>3200. || paint<.001)return color;
  vec3 ray=normalize((invProj*vec4(uv*2.-1.,0.,1.)).xyz);
  float incidence=max(0.,dot(ray,sunRay));
  float glow=pow(incidence,7.);
  vec2 w=shaftPx*.691;
  float d=z/(z+66.);
  vec4 s=litAir(uv+w,d)+litAir(uv-w,d)
    +litAir(uv+vec2(w.x,-w.y),d)+litAir(uv+vec2(-w.x,w.y),d);
  vec3 spans=s.xyw/max(1.05,s.z);
  float scatter=(.058+.28*glow+.062*pow(incidence,55.))*(1.-.76*smoothstep(110.,765.,z));
  vec3 tint=vec3(1.,.701,.364)*spans.x-vec3(.198,.103,.017)*spans.y;
  vec3 light=scatter*tint*(1.-.867*clamp(color,0.,1.));
  vec3 occluded=color*max(vec3(.63),1.-vec3(.52,.59,.472)*spans.z*(1.-actorMask*.79));
  vec3 glowMap=texture2D(reflected,uv).rgb*(1.-.94*fora);
  vec3 inkLight=glowMap*(.243+.84*night)*(.34+.89*color);
  // Keep strong areas of dark blue between pools of light, including
  // the near faces of towers. A few lit floors should carry the drawing.
  float above=smoothstep(94.,628.,z)*night*(1.-actorMask);
  vec3 plate=occluded*(1.-vec3(.26,.165,.057)*above);
  return plate+light*(1.-night)*(1.-actorMask)*smoothstep(1.6,6.,z)+
    inkLight*(1.-.64*actorMask)*(1.-clamp(color*.72,0.,1.));
}
float hash(vec2 p){
  vec3 q  = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q+=dot(q,q.yzx + 33.33);
  return fract((q.x+q.y)*q.z);
}
/* water */
/* gesture */
/* contact */
vec3 filmic(vec3 col){
  vec3 x = max(vec3(0.),col-.729);
  return min(col,vec3(.729))+x/(1.+x*3.44);
}
vec3 scan(vec2 p, float z) {
  vec2 px=stepSize;
  float wide=length(p-.5)*1.31;
  float outOf= smoothstep(max(9.,focus*2.3),min(280.,max(80.,focus*26.)),z);
  float tooNear = 1.-smoothstep(focus*.14,focus*.62,z);
  float d = min(1.,outOf+tooNear);
  // Nothing goes soft away from the focal plane. Its colour plates slip
  // out of register instead: red one way, blue the other, the drawing
  // doubled where it is nearest the lens.
  float slip=(.07+1.31*d+1.9*tooNear*tooNear+wide*wide*.53)*press.y;
  float gap=clamp(slip*paint,0.,4.4);
  vec2 offset=vec2(gap*min(1.3,1./(stepSize.y*930.)),.17*gap)*px;
  vec4 center=texture2D(film,p);
  // Zero is the runner, one is scenery. Light spills add only RGB so
  // their transparent margins cannot cut holes in a moving drawing.
  actorMask=clamp(1.-center.a,0.,1.);
  beamMask=clamp(center.a-1.,0.,1.);
  vec3 c=center.rgb;
  vec4 l=texture2D(film,p-offset), r=texture2D(film,p+offset);
  // A plate of the street never prints over the figure in front of it.
  float keep=step(.5,center.a);
  l.rgb=mix(l.rgb,c,max(beamMask,keep*(1.-step(.5,l.a))));
  r.rgb=mix(r.rgb,c,max(beamMask,keep*(1.-step(.5,r.a))));
  vec3 printed=mix(c,vec3(l.r,.64*c.g+.18*(l.g+r.g),r.b),.76);
  // However much light a shaft adds it stays its own colour, never
  // burnt out to white: the brightest plate is held and the others follow.
  if(beamMask>.001)printed*=1./max(1.,mix(1.,max(max(printed.r,printed.g),printed.b)*.88,beamMask));
  return printed;
}
// Drawn accents for the big moments, redrawn twelve times a second.
// Each is a few lines of ink around a point of the picture.
vec3 flourishes(vec3 col,vec2 p,float grain){
  float aspect=stepSize.y/stepSize.x;
  float open=1.-actorMask;
  if(burst.w>.001){
    // A catch: a jagged star thrown out from the anchor, hollow and thinning.
    vec2 d=(p-burst.xy)*vec2(aspect,1.);
    float r=length(d),a=atan(d.y,d.x)*(13./6.2832);
    float frame=floor(burst.z*4.);
    float ray=floor(a+frame*.37),tip=abs(fract(a+frame*.37)-.5)*2.;
    float jag=hash(vec2(ray,frame+3.));
    float reach=(.035+.085*sqrt(burst.z))*(.6+.55*burst.w);
    float star=reach*(.42+tip*(.5+.9*jag));
    float fade=(1.-burst.z)*(1.-burst.z)*min(1.,burst.w);
    float pen=.0026+.004*(1.-burst.z);
    float line=1.-smoothstep(pen,pen*1.8,abs(r-star));
    float red=1.-smoothstep(pen,pen*1.8,abs(r-star-.0052));
    float blue=1.-smoothstep(pen,pen*1.8,abs(r-star+.0052));
    float flecks=step(.58,jag)*(1.-smoothstep(.1,.22,1.-tip))*step(star*1.25,r)*step(r,star*(1.5+.6*jag));
    col=mix(col,vec3(1.25,.16,.42),.8*red*fade*open);
    col=mix(col,vec3(.1,.86,1.2),.8*blue*fade*open);
    col=mix(col,vec3(1.5,1.42,1.2),max(line,flecks)*fade*open);
  }
  if(dash.w>.001){
    // A rush: short strokes thrown out in threes and fours from the
    // point we are heading for, each bunch one colour of the press.
    // The middle of the view, where the next mark is read, stays clear.
    vec2 d=(p-dash.xy)*vec2(aspect,1.);
    float r=length(d),a=atan(d.y,d.x)*(72./6.2832);
    float frame=floor(time*12.);
    float ray=floor(a),across=abs(fract(a)-.5);
    float bunch=floor(ray*.25);
    float h=hash(vec2(ray,frame)),g=hash(vec2(ray+31.,frame));
    float c=hash(vec2(bunch+19.,frame));
    float from=.44+.32*hash(vec2(bunch+7.,frame))+.05*g;
    float along=(r-from)/(.06+.15*h);
    float body=smoothstep(0.,.3,along)*(1.-smoothstep(.5,1.,along));
    float width=(.0011+.003*g)*body;
    float line=step(.58,hash(vec2(bunch,frame)))*step(.22,h)*step(0.,along)*step(along,1.)*
      (1.-smoothstep(width,width+.0014,across*r*(6.2832/72.)));
    vec3 tint=c<.34?vec3(1.42,1.3,1.08):c<.6?vec3(.3,1.08,1.45):c<.84?vec3(1.45,.28,.6):vec3(.07,.04,.2);
    float clear=smoothstep(.2,.36,length((p-.5)*vec2(aspect,1.)));
    col=mix(col,tint,.82*line*min(1.,dash.w)*open*clear);
  }
  if(panel.w>.001){
    // A hard landing: wedges of light spring from the feet and a flat
    // ring runs out along the ground.
    vec2 d=(p-panel.xy)*vec2(aspect,1.);
    float r=length(d),a=atan(d.y,d.x)*(30./6.2832);
    float frame=floor(panel.z*3.);
    float ray=floor(a+frame*.41),across=abs(fract(a+frame*.41)-.5);
    float h=hash(vec2(ray,frame+11.));
    float fade=(1.-panel.z)*(1.-panel.z)*min(1.,panel.w);
    float inner=.06+.2*panel.z+.07*h;
    float body=smoothstep(inner,inner+.1,r)*(1.-smoothstep(inner+.1,inner+.2+.2*h,r));
    float wedge=step(.55,h)*smoothstep(0.,.08,body)*(1.-smoothstep(.0,.0045*body+.0005,across*r*(6.2832/30.)))*
      step(inner,r)*step(-.02,d.y+.3*abs(d.x));
    float ring=length(d*vec2(1.,2.9));
    float wave=.07+.45*panel.z;
    float shock=(1.-smoothstep(.004,.011,abs(ring-wave)))*step(.35,hash(vec2(floor(a*.5),frame)));
    float plain=step(panel.z,.34)*min(1.,panel.w);
    col=mix(col,mix(vec3(.16,.07,.38),vec3(1.3,.5,.36),smoothstep(.2,.5,gray(col))),.26*plain*open);
    col=mix(col,vec3(1.5,1.36,1.02),max(wedge*.9,shock)*fade*open);
  }
  return col;
}
/* actor */
// The lights of the city are out (game/alianca), but for round the places
// where they have come back: all that shines of itself goes dark, near and
// far, and from each of those places a wave of light runs over the streets.
vec3 apaga(vec3 col,vec2 p,float z){
  vec3 w=(world*vec4((invProj*vec4(p*2.-1.,0.,1.)).xyz*z,1.)).xyz;
  float acesa=0.,onda=0.;
  for(int i=0;i<4;i++){
    float R=luzes[i].z,l=distance(w.xz,luzes[i].xy);
    // What drinks the light has it all about itself.
    if(R<.5){acesa=max(acesa,luzes[i].w*(1.-smoothstep(5.,11.,l)));continue;}
    acesa=max(acesa,1.-smoothstep(R-14.,R,l));
    if(i<3)onda=max(onda,(1.-smoothstep(0.,8.,abs(l-R)))*(1.-smoothstep(170.,228.,R)));
  }
  float aqui=apagao*smoothstep(.3,.85,night)*(1.-smoothstep(2600.,3200.,z))*(1.-actorMask);
  fora=aqui*(1.-acesa);
  float l=gray(col),n=l<.14?l:.14+(l-.14)*mix(.10,1.,smoothstep(1.4,2.,l));
  col=mix(col,mix(vec3(n),col*(n/max(l,.001)),.5)*vec3(.82,.93,1.20),fora);
  return col+onda*aqui*vec3(1.,.78,.36)*(.16+.75*min(1.,l*1.6));
}
// The city under snow (game/alianca/nevasca.js): it lies on all that looks up,
// first in patches and then whole, and goes from round each place where
// somebody has been thawed; what stands upright turns a colder colour.
float flocos(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec3 neva(vec3 col,vec2 p,float z){
  vec3 w=(world*vec4((invProj*vec4(p*2.-1.,0.,1.)).xyz*z,1.)).xyz,n=normalize(cross(dFdx(w),dFdy(w))+vec3(0.,1e-7,0.));
  if(dot(n,w-world[3].xyz)>0.)n=-n;
  float seco=0.,borda=0.;
  for(int i=0;i<4;i++){float R=luzes[i].z,l=distance(w.xz,luzes[i].xy);if(R<.5)continue;seco=max(seco,1.-smoothstep(R-7.,R,l));borda=max(borda,(1.-smoothstep(0.,3.5,abs(l-R)))*(1.-smoothstep(120.,200.,R)));}
  float aqui=gelo*(1.-seco)*(1.-actorMask)*(1.-smoothstep(1500.,2400.,z)),k=flocos(w.xz*.31)*.55+flocos(w.xz*1.7+7.)*.30+flocos(w.xz*6.1)*.15;
  float cobre=smoothstep(1.02-aqui*1.12,1.24-aqui*1.12,k)*smoothstep(.55,.86,n.y),l=gray(col);
  vec3 frio=mix(vec3(l),col,.62)*vec3(.86,.96,1.17)+vec3(.010,.020,.036)*(1.-.6*night);
  col=mix(col,frio,.75*aqui);
  vec3 neve=vec3(.80,.90,1.06)*(.12+1.25*sqrt(max(l,0.)))*mix(1.,.58,night);
  col=mix(col,neve*(.93+.14*flocos(w.xz*2.7)),.93*cobre);
  return col+borda*gelo*(1.-actorMask)*vec3(1.,.78,.36)*(.10+.4*min(1.,l));
}
void main(){
  vec2 p=point;
  float z=meters(p);
  vec3 col=scan(p,z);
  fora=0.;
  if(apagao>.001)col=apaga(col,p,z);
  if(gelo>.001)col=neva(col,p,z);
  if(loadOnWall>.001)col=palmShadows(col,p,z);
  if(rainy && z<36. && paint>.001)col=wetPaper(col,p,z);
  vec3 veil=texture2D(aura1,p).rgb*.13+texture2D(aura2,p).rgb*.24+
     texture2D(aura3,p).rgb*.32+texture2D(aura4,p).rgb*.35;
  veil*=1.-.9*fora;
  float y=gray(col);
  vec2 px=stepSize;
  vec2 coord=gl_FragCoord.xy;
  float grain=hash(coord);
  if(paint>.001)col=rush(col,p,z,grain);
  // Edge registration. Keep line weight on the foreground of a depth step.
  // One pen for every screen: its width is a share of the picture's
  // height, never less than a pixel.
  float nib=clamp(stepSize.x>stepSize.y?.00091/stepSize.x:.00091/stepSize.y,.95,2.2);
  vec2 ix=px*vec2(1.04,1.15)*nib;
  vec2 ex=vec2(ix.x,0.),ey=vec2(0.,ix.y);
  vec4 Z=vec4(meters(p-ex),meters(p+ex),meters(p-ey),meters(p+ey));
  filmDepths=Z;
  float edges=max(max(Z.x,Z.y),max(Z.z,Z.w))/max(.05,z)-1.;
  // A flat wall is a straight line in reciprocal depth, so the second
  // difference is zero across it and jumps where two faces meet.
  // The corner that points at us catches light. The one that turns
  // away, and every outline, takes ink.
  vec4 R=1./max(Z,vec4(.05));
  float fold=(R.x+R.y+R.z+R.w-4./max(.05,z))*z/(stepSize.y*1.1*nib);
  float behind=step(min(min(Z.x,Z.y),min(Z.z,Z.w)),z*.985);
  float reach=1.-smoothstep(26.,92.,z);
  // The contour is heaviest on the side away from the sun.
  vec2 away=-sunRay.xy*inversesqrt(dot(sunRay.xy,sunRay.xy)+.0001);
  vec4 step4=smoothstep(vec4(.07),vec4(.3),Z/max(.05,z)-1.);
  float lee=dot(step4,.4+.6*max(vec4(0.),vec4(-away.x,away.x,-away.y,away.y)));
  float outline=min(1.,lee)*(1.-smoothstep(38.,120.,z));
  float crease=smoothstep(.34,.8,fold)*(1.-behind)*reach*step(edges,.07);
  float arris=smoothstep(.3,.75,-fold)*(1.-behind)*reach*step(edges,.07);
  float figure=actorMask*(1.-smoothstep(2.,26.,z));
  crease=mix(crease,smoothstep(1.3,3.2,fold)*(1.-behind),figure);
  arris*=1.-figure;
  if(figure>.01){
    // The runner is drawn with a finer rule than the street. A step of
    // a few centimetres is a line, so an arm reads against the body, a
    // hand against the leg and the jaw against the collar.
    float grainSize=z*2.*invProj[1].y*stepSize.y*nib;
    float least=max(.032,5.*grainSize);
    vec4 gap=smoothstep(vec4(least),vec4(least*2.4),Z-z);
    float limb=dot(gap,.45+.55*max(vec4(0.),vec4(-away.x,away.x,-away.y,away.y)));
    outline=max(outline,min(1.,limb)*figure);
  }
  // Press harder in shade and lift the pen in full light.
  float pen=mix(1.,.34,smoothstep(.3,.72,y))*(.82+.18*grain);
  float inking=press.x*clamp(outline*(.5+.5*reach)+.7*crease,0.,1.)*mix(pen,1.22,.7*figure);
  float glint=press.x*arris*smoothstep(.16,.5,y)*(1.-night)*(1.-actorMask);
  vec2 q=coord*clamp(1100.*px.y,.68,1.4);
  mat2 tilt=mat2(.765,.644,-.644,.765);
  vec2 page=tilt*q;
  float screen=length(fract(page*.199)-.5);
  float dots=(1.-smoothstep(.192,.34,screen))-.205;
  float mid=.15+.85*smoothstep(.025,.27,y);
  vec3 ink = mix(vec3(.022,.021,.078),col*.36,.43);
  vec3 work=scatterLight(mix(col,ink,inking*.74)+glint*col*vec3(.62,.34,.2),p,z);
  work+=vec3(.95,.81,1.)*(grain-.5)*(.016+.010*mid);
  vec2 vignette=p*(1.-p)*4.;
  float corner=1.-pow(max(.0,vignette.x*vignette.y),.36);
  work*=1.-.19*corner;
  work+=vec3(.014,.003,.021)*corner;
  // The halo of a lamp is printed through a screen: solid at the lamp,
  // breaking into dots as it fades.
  float halo=gray(veil);
  float raster=mix(1.,.5+1.3*smoothstep(-.12,.2,dots+.4*halo),press.w*smoothstep(.02,.1,halo)*(1.-smoothstep(.2,.6,halo))*step(z,3000.));
  veil=mix(vec3(halo),veil,1.+.5*press.w)*raster;
  work+=veil*(.39+.12*night)*(1.-.36*clamp(work,0.,1.));
  work=(work-.42)*vec3(1.047,1.049,1.06)+vec3(.429,.431,.429);
  work=mix(vec3(gray(work)),work,1.011);
  // Cool the shadow side as the warm window lights stretch into strokes.
  // Leave the paper whites, sky and figure out of this pass.
  float press=(.21+.79*inkLoad)*(1.-actorMask)*smoothstep(2.,12.,z)*(1.-smoothstep(150.,720.,z));
  float shadow=1.-smoothstep(.28,.67,gray(work));
  work=mix(work,work*vec3(1.12,1.12,1.12)-vec3(.068,.058,.042)*shadow,press);

  // Preserve the hue of every practical and the cool cast of shadow.
  float tint=gray(work);
  float clip=1.-smoothstep(.43,.88,tint);
  float element=(1.-.68*actorMask)*(1.-smoothstep(580.,2710.,z));
  float band=.585*element*(1.-.14*night);
  work=mix(vec3(tint),work,1.+.097*band);
  work+=band*(work-vec3(.412,.407,.325))*vec3(.13,.12,.127)*(.63+.37*clip);

  float hold=inkLoad*smoothstep(.055,.81,night);
  if(hold>.01){
    float light=gray(work);
    // Cyan reflections and pools of ultramarine between them.
    float dusk=.842*hold*(1.-actorMask)*(1.-smoothstep(285.,710.,z));
    float lamp=smoothstep(.253,.781,light);
    float opal=smoothstep(.025,.19,work.b-work.r);
    vec3 stroke=vec3(.018,.064,.117)*opal*(.38+.62*smoothstep(.34,.72,work.b));
    vec3 indigo=work*vec3(.689,.765,.864)+vec3(-.013,-.004,-.012);
    vec3 cyan=vec3(.027,.213,.303)*opal*(1.-.52*smoothstep(.65,1.05,light));
    indigo+=stroke*(.34+.88*lamp);
    vec3 back=mix(indigo,work+cyan,lamp);
    work=mix(work,back,dusk);
    float edge=smoothstep(.101,.412,work.b-work.r)*smoothstep(.463,.866,work.b);
    work+=vec3(-.095,.106,.072)*dusk*edge;
    // Preserve the warm collar but darken the planes behind it.
    float figure=actorMask*hold*.986;
    float orange=smoothstep(.02,.33,work.r-work.g);
    float pen=1.-smoothstep(.16,.6,light);
    work*=1.-figure*pen*(1.-orange*.69)*vec3(.26,.3,.32);
    work+=figure*orange*vec3(.064,.012,.0);
  }
  work=edgeActor(work,p,z);
  work=impressionInk(work,p,q,dots,grain);
  if(extra.x>.001)work=flourishes(work,p,grain);
  // The sunset's rose lies in the paint of every wall. By day it is taken
  // back toward stone and brick, and in the rain toward slate.
  if(mist.z+mist.w>.001){
    float far=smoothstep(60.,900.,z)*(1.-actorMask);
    float magenta=clamp((min(work.r,work.b)-work.g)*3.2,0.,1.);
    float g=gray(work);
    vec3 stone=mix(vec3(g),vec3(work.r*.93,max(work.g,mix(work.g,(work.r+work.b)*.5,.62)),work.b*.93),.86);
    work=mix(work,stone*1.05,mist.z*(1.-actorMask)*(.35+.65*magenta));
    work=mix(work,mix(work,vec3(.60,.74,.92)*(.55+.6*g),.42*far),mist.z*(1.-mist.w));
    vec3 slate=mix(vec3(g),work,.42)*vec3(.94,1.,1.08);
    work=mix(work,slate,.78*mist.w*(1.-.55*actorMask));
    work=mix(work,vec3(.42,.46,.53)*mix(1.,.34,night*(1.-mist.z)),.45*far*mist.w);
  }
  col=mix(col,work,paint);
  gl_FragColor=vec4(filmic(max(col,vec3(0.))),1.);
}
`,ta=`// The picture of "Baixa" (leve.js): the drawing as it came, its contour in
// ink near the eye, and the tones of the full print (finish.frag) in short.
// One look at the picture and five at the depth, where the full one takes
// twenty-odd over two buffers more; none of the marks, no halos, no shafts.
uniform sampler2D film,depths;
uniform mat4 invProj,world;
uniform vec2 stepSize;
uniform float nearZ,farZ,night,apagao,gelo;
uniform vec4 press,mist,luzes[4];
varying vec2 point;
float actorMask,fora;

float meters(vec2 p){
  float d=texture2D(depths,p).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  return nearZ*farZ/(farZ*d+nearZ*(1.-d));
  #else
  return nearZ*farZ/(farZ*(1.-d)+nearZ*d);
  #endif
}
float gray(vec3 c){return dot(c,vec3(.265,.61,.125));}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec3 filmic(vec3 col){
  vec3 x=max(vec3(0.),col-.729);
  return min(col,vec3(.729))+x/(1.+x*3.44);
}
/* cidade */
void main(){
  vec4 tinta=texture2D(film,point);
  vec3 col=tinta.rgb;
  // Zero is the runner, one is scenery, and more a light laid over it.
  actorMask=clamp(1.-tinta.a,0.,1.);
  float z=meters(point);
  fora=0.;
  if(apagao>.001)col=apaga(col,point,z);
  if(gelo>.001)col=neva(col,point,z);
  if(z<80.){
    vec2 ex=vec2(stepSize.x,0.),ey=vec2(0.,stepSize.y);
    vec4 Z=vec4(meters(point-ex),meters(point+ex),meters(point-ey),meters(point+ey));
    float traco=min(1.,dot(smoothstep(vec4(.07),vec4(.3),Z/max(.05,z)-1.),vec4(.62)))*(1.-smoothstep(26.,80.,z));
    if(actorMask>.5&&z<26.)traco=max(traco,min(1.,dot(smoothstep(vec4(.05),vec4(.13),Z-z),vec4(.7)))*(1.-smoothstep(2.,26.,z)));
    col=mix(col,mix(vec3(.022,.021,.078),col*.36,.43),press.x*traco*mix(1.,.42,smoothstep(.3,.72,gray(col)))*.8);
  }
  float claro=gray(col);
  vec3 work=(col-.42)*1.09+vec3(.437,.438,.434);
  float cena=1.-actorMask;
  work-=vec3(.022,.018,.010)*(1.-smoothstep(.28,.67,claro))*cena;
  if(night>.02){
    float k=night*cena*(1.-smoothstep(285.,710.,z)),lamp=smoothstep(.253,.781,claro);
    work=mix(work,mix(work*vec3(.72,.80,.92),work,lamp),.7*k);
  }
  if(mist.z+mist.w>.001){
    float magenta=clamp((min(work.r,work.b)-work.g)*3.2,0.,1.),g=gray(work);
    vec3 stone=mix(vec3(g),vec3(work.r*.93,max(work.g,mix(work.g,(work.r+work.b)*.5,.62)),work.b*.93),.86);
    work=mix(work,stone*1.05,mist.z*cena*(.35+.65*magenta));
    work=mix(work,mix(vec3(g),work,.42)*vec3(.94,1.,1.08),.78*mist.w*(1.-.55*actorMask));
  }
  gl_FragColor=vec4(filmic(max(work,vec3(0.))),1.);
}
`,na=`// Integrate warm and cool air along the actual light path. Blue stores
// distance in the same units as the falloff, for a depth-aware resolve.
varying vec2 point;
uniform sampler2D depths;
uniform mat4 invProj,world;
uniform float nearZ,farZ;
uniform float night;
uniform sampler2D streetLight;
uniform highp sampler3D boroughLight;
#ifdef MOVING_LIGHT
uniform vec2 lightOrigin;
#endif
#ifdef OWN_PLAN
uniform vec2 planCentre,planScale;
#endif
layout(location=1) out vec4 lamp;
/* shadows */
vec3 bounce(vec3 p){
  vec2 a=p.xz-LIGHT_ORIGIN;
  vec2 pos=.5+(.1*a+.2125*clamp(a,-224.,224.))/vec2(304.,384.);
  float y=log(1.+max(0.,p.y+27.)/17.)*(8.25/29.);
  return texture(boroughLight,vec3(pos,y)).rgb;
}
float meters(vec2 p){
  float depth=texture2D(depths,p).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  return nearZ*farZ/(farZ*depth+nearZ*(1.-depth));
  #else
  return nearZ*farZ/(farZ*(1.-depth)+nearZ*depth);
  #endif
}
float horizon(vec2 p,float z,float r){
  float dz=z-meters(p);
  // Angle in the image plane. Don't let anything much more remote
  // than our search radius contribute at a silhouette.
  return dz*inversesqrt(r*r+dz*dz)*(1.-smoothstep(r*1.44,r*4.5,abs(dz)));
}
float dip(vec2 o,float z,float r) {
  return max(0.,horizon(point-o,z,r)+horizon(point+o,z,r)-.087);
}
float occlusion(float z,float j){
  if(z>161.)return 0.;
  vec2 aspect=vec2(1.)/vec2(invProj[0].x,invProj[1].y);
  float r=(.058+.019*z)*(.74+1.72*j);
  vec2 base=aspect*r*(.5/z);
  float strength=dip(base*vec2(.969,-.246),z,r)+dip(base*vec2(.246,.969),z,r);
  strength+=dip(base*vec2(1.35,.799),z,r*1.568)+dip(base*vec2(.799,-1.35),z,r*1.568);
  return min(1.,strength*.325)*(1.-smoothstep(73.,161.,z));
}
vec3 uplight(vec3 origin,vec3 v,float distanceM,float jitter){
  if(distanceM<19. || night<.002)return vec3(0.);
  // Track the coloured air just above the street and the deep pockets
  // above intersections. Never add light from behind the first surface.
  float stepM=min(distanceM,1760.)/float(LIGHT_SAMPLES);
  vec3 o=origin;
  vec3 light=vec3(0.);
  for(int i=0;i<LIGHT_SAMPLES;i++){
    float r=(float(i)+.31+.38*jitter)*stepM;
    vec3 p=o+v*r;
    float height=max(0.,p.y-17.);
    float fog=1./(1.+height*height*.000083);
    vec3 lum=texture2D(streetLight,PLAN(p.xz)).rgb;
    light+=lum*fog/(1.+.002*r);
  }
  return light*stepM*.00157*night*smoothstep(19.,100.,distanceM);
}
void main(){
  float z=meters(point);
  vec3 ray=(invProj*vec4(point*2.-1.,0.,1.)).xyz;
  float reach=min(216.,z*length(ray));
  float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float density=1.-exp(-reach*.0142);
  float day=solar_shafts(world[3].xyz,mat3(world)*normalize(ray),reach,jitter);
  gl_FragColor=vec4(density*day,density*(1.-day),z/(z+66.),occlusion(z,jitter));
  // Light on the surface and the portion visible as it scatters along
  // the ray to it. The depth buffer stops both at the first opaque face.
  vec3 origin=world[3].xyz;
  vec3 v=mat3(world)*normalize(ray);
  float d=z*length(ray);
  vec3 reflected=vec3(0.);
  if(d<385.){
    reflected=bounce(origin+v*d)*(1.-smoothstep(165.,385.,d));
  }
  float stride=min(d,122.)/float(LIGHT_SAMPLES);
  vec3 walk=v*stride;
  vec3 q=origin+walk*jitter;
  vec3 vapor=vec3(0.);
  for(int i=0;i<LIGHT_SAMPLES;i++){
    vapor+=bounce(q);
    q+=walk;
  }
  lamp=vec4(min(vec3(1.),reflected+vapor*(stride*.017)+uplight(origin,v,d,jitter)),1.);
}
`,oa=`uniform mat4 world;
uniform sampler2D rain,strokeSheet;
uniform float time;
uniform bool rainy;
uniform vec4 footprints[2];

// Reflect only the two roof levels that still have standing water. Grow
// the steps with distance, then fold the reflected image up into small
// directional strokes. Where the ray escapes the screen use the sky.
vec2 projectDrop(vec3 q,vec2 scale){
  return vec2(.5)-q.xy*scale/q.z;
}
vec3 poolRay(vec3 q,vec3 dir,vec3 env,float jitter){
  vec2 scale=.5/vec2(invProj[0].x,invProj[1].y);
  float before=.023;
  float travel=.167+jitter*.082;
  #ifdef SHORT_TRACE
    for(int i=0;i<9;++i){
  #else
    for(int i=0;i<18;++i){
  #endif
      vec3 w=q+dir*travel;
      vec2 p=projectDrop(w,scale);
      vec2 away=abs(p-.5);
      if(w.z>=-.1||max(away.x,away.y)>.498)break;
      float gap=-w.z-meters(p);
      if(gap>.041){
        float lo=before,hi=travel;
        for(int l=0;l<4;l++){
          float span=(hi+lo)*.5;
          vec3 candidate=q+dir*span;
          float above=-candidate.z-meters(projectDrop(candidate,scale));
          if(above>.014)hi=span;
          else lo=span;
        }
        w=q+dir*hi;
        p=projectDrop(w,scale);
        float error=-w.z-meters(p);
        float edge=1.-smoothstep(.39,.48,max(away.x,away.y));
        float distance=1.-smoothstep(.05+.027*hi,.275+.18*hi,error);
        if(distance>.01)return mix(env,texture2D(film,p).rgb,min(1.,edge*distance));
      }
      before=travel;
      #ifdef SHORT_TRACE
        travel=travel*1.88+.096;
      #else
        travel=travel*1.385+.064;
      #endif
    }
  return env;
}
vec3 wetPaper(vec3 color,vec2 p,float z){
  vec3 q=(invProj*vec4(p*2.-1.,0.,1.)).xyz*z;
  vec3 wp=(world*vec4(q,1.)).xyz;
  bool annex=(wp.x>22. && wp.x<40.);
  bool studio=(abs(wp.x)<16.&&(wp.z>2.||wp.z< -9.));
  if(abs(wp.y+(annex?2.55:0.))>.024||(!annex&&!studio)||wp.z< -29.||wp.z>25.||actorMask>.03)return color;
  vec2 site=wp.xz;
  vec4 bristle=textureLod(strokeSheet,site*vec2(.234,1.088),.81);
  vec4 wet=textureLod(rain,(site+vec2(18.,31.))/60.+(bristle.rg-.5)*.0031,.21);
  vec4 rag=textureLod(strokeSheet,site*vec2(.1091,.1882),.53);
  float deposit=smoothstep(.446,.886,wet.x+(bristle.b-.5)*.63+(rag.g-.5)*.85);
  if(deposit<.014)return color;
  vec3 up=vec3(world[0].y,world[1].y,world[2].y);
  vec4 comb=textureLod(strokeSheet,site*vec2(.066,.976)+vec2(time*.013,-time*.034),.6);
  vec3 ray=reflect(normalize(q),up);
  float ripple=0.;
  for(int i=0;i<2;i++){
    vec4 step=footprints[i];
    float age=time-step.z;
    if(age>=0. && age<.77){
      float r=length(step.xy-site);
      float front=r-age*1.06;
      float ring=1.-smoothstep(.03,.188,abs(front));
      ripple+=ring*sin(front*58.+bristle.g)*step.w*(1.-smoothstep(.12,.77,age));
    }
  }
  ray.y+=.086*ripple;
  ray.y+=(comb.b-.5)*.041+(bristle.r-.5)*.026;
  ray.x+=(comb.r-.5)*.011;
  float grazing=1.-max(.018,-dot(normalize(q),up));
  float sun=pow(max(0.,dot(normalize(ray),sunRay)),7.);
  vec3 painted=mix(vec3(.321,.432,.64),vec3(1.,.687,.553),sun);
  vec3 fallback=mix(painted,vec3(.096,.144,.292),night);
  vec3 sampleColor=poolRay(q,ray,fallback,bristle.r);
  float edge=smoothstep(.445,.65,wet.r)*(1.-smoothstep(.65,.811,wet.r));
  float weight=deposit*(.167+.409*grazing)*(1.-smoothstep(19.,35.,z));
  vec3 glint=sampleColor*vec3(.94,1.003,1.088)+.048*edge+.187*ripple;
  return mix(color,glint,weight);
}
`,aa=`uniform mat4 previous;
uniform sampler2D impression;
uniform float orbit;
uniform vec4 speed,slip,echo;

// A shaft of light is not a wall going by. Where a stroke would reach
// into one it takes the colour it started from.
vec3 passing(vec2 at,vec3 col){
  vec4 s=texture2D(film,at);
  return mix(s.rgb,col,clamp(s.a-1.,0.,1.));
}
// Derive the stroke for each wall, lamp, brick and passing window from
// its position in the previous view. A moving body has its own drawing.
vec3 rush(vec3 col,vec2 p,float z,float grain) {
  if(speed.x<=.001||actorMask>.5||((speed.y<.022||z>1650.)&&orbit<=.01))return col;
  vec3 v=(invProj*vec4(p*2.-1.,0.,1.)).xyz*z;
  vec4 last=previous*vec4(v,1.);
  if(last.w<=.01)return col;
  vec2 span=(.5+.5*(last.xy/last.w)-p)*speed.x;
  float m=length(span);
  // Keep the ribbing on the skyline from strobing under a quick pan.
  // Feather just the wall, symmetrically about the drawn instant. A
  // sample from the figure should never bleed into the background.
  if(orbit>.01){
    vec2 stepper=span*(min(.014/max(m,.00001),1.)*.134/3.);
    float limit=min(1.,m*540.);
    float phase=orbit*limit*smoothstep(9.,56.,z)*(1.-actorMask)*(1.-beamMask);
    if(phase>.01){
      // Two more impressions of the wall, one each side of the drawn
      // instant: a doubled drawing with its red and blue plates apart.
      vec4 left=texture2D(film,p-stepper*2.2);
      vec4 right=texture2D(film,p+stepper*2.2);
      float a=step(.976,left.a)*step(left.a,1.02),b=step(.976,right.a)*step(right.a,1.02);
      vec3 doubled=vec3(mix(col.r,left.r,a),col.g+.5*(a*(left.g-col.g)+b*(right.g-col.g)),mix(col.b,right.b,b));
      vec3 blurred=(col+a*left.rgb+b*right.rgb)/(1.+a+b);
      col=mix(col,mix(blurred,doubled,press.z),phase);
    }
    if(speed.y<.022||z>1650.)return col;
  }

  float turn=.76*speed.y*smoothstep(.0017,.028,m);
  float weight=smoothstep(.0012,.018,m)*speed.y;
  if(weight<.01)return col;
  vec2 axis=span/max(.0001,m);
  vec2 nib=span*min(1.,.027/m)*(.295+.241*speed.z+.254*turn)*(1.-.4*press.z);
  vec3 tail=passing(p+nib,col);
  vec3 tip=passing(p-nib*.69,col);
  vec3 halfTone=passing(p+nib*.335,col);
  float stroke=dot(gl_FragCoord.xy,vec2(axis.y,-axis.x));
  float cut=smoothstep(.71,.94,sin(.51*stroke+grain*.48));
  // No smear: the street stays drawn and its plates pull apart.
  vec3 smear=mix(.37*col+.21*tail+.26*halfTone+.16*tip,col,press.z);
  vec3 offset=vec3(tip.r,halfTone.g,tail.b);
  float accent=speed.z*.334+.38*cut+.096+.08*press.z;
  vec3 paint=mix(smear,offset,accent);
  paint+=max(vec3(0.),tail-col)*cut*.48;
  // Streaks of wet gouache from windows. Each travels along the wall.
  vec2 end=nib*1.32;
  vec3 grainCol=passing(p+end,col);
  float side=smoothstep(.52,.94,sin(.38*stroke+grain*.52));
  vec3 light=clamp(max(max(halfTone,tail),grainCol)-.48,vec3(0.),vec3(.85));
  float thin=smoothstep(.68,.93,side)*.39+.09;
  paint=mix(paint,(tip+tail+halfTone+grainCol)*.25,.29*turn*(1.-press.z));
  paint+=light*turn*thin*vec3(.97,.82,1.24);
  return mix(col,paint,min(1.,weight*1.4)*(1.-actorMask)*(1.-beamMask));
}

vec3 impressionInk(vec3 col,vec2 p,vec2 q,float dots,float grain){
  if(echo.w<.025||actorMask>.95||distance(slip.zw,p)>.51)return col;
  float beat=floor(time*20.);
  vec2 brush=vec2(p.x+sin(q.y*.26)*.015,p.y+q.x*.00029);
  float breakage=hash(vec2(floor(brush.y*116.),beat));
  float sliver=step(.84,breakage);
  float side=speed.w>0.?1.:-1.;
  vec2 j=vec2((.006+.005*speed.z+sliver*.010)*side,(grain-.5)*.0023);
  vec2 line=slip.xy;
  vec2 k=stepSize*vec2(1.6,1.8);
  float a=texture2D(impression,p-line+j).r;
  float b=texture2D(impression,p-line+j+k).r;
  float c=texture2D(impression,p-echo.xy-j*1.23).g*echo.z;
  float d=texture2D(impression,p-echo.xy-j*1.23-k).g*echo.z;
  float area=clamp(.213+.68*(dots+.21)+.154*grain+.237*sliver,0.,1.);
  float near=area*a+.81*abs(a-b);
  float far=(area*.83*c+.89*abs(c-d));
  float opacity=echo.w*(1.-actorMask);
  vec3 blue=vec3(.086,.811,1.083),red=vec3(1.16,.12,.226);
  vec3 work=mix(col,red,clamp(far*opacity*.73,0.,.87));
  return mix(work,blue,clamp(near*opacity,0.,.95));
}
`,we=e=>({value:e}),{smoothstep:Te,clamp:on}=Ze,sa=`
uniform sampler2D now,old;
uniform bool valid;
varying vec2 point;
void main(){
  float figure=smoothstep(.13,.88,1.-texture2D(now,point).a);
  gl_FragColor=vec4(figure,valid?texture2D(old,point).x:0.,0.,1.);
}
`;function ra(e,t,o){const{u:n,camera:a,renderer:d}=e,h=[0,1].map(()=>new De(1,1,{depthBuffer:!1,format:Zn})),i=new ke({vertexShader:o,fragmentShader:sa,depthTest:!1,depthWrite:!1,uniforms:{now:we(t.texture),old:we(null),valid:we(!1)}}),r={orbit:we(0),impression:we(null),previous:we(new Ue),speed:we(new ce),inkLoad:we(0),slip:we(new ce),echo:we(new ce),footprints:we([new ce,new ce])},g=new Ue,c=new ye,l=new ye,s=new Kn;let f=0;const u=[0,1].map(()=>new ye);let p=0,x=-1,y=-1,m=0,v=0,A=0;function z(){y=x=-1,v=0;for(const k of r.footprints.value)k.set(0,0,-100,0)}function R(k,E){for(const $ of h)$.setSize(Math.ceil(k/2),Math.ceil(E/2));z()}function C(k,E,$){if(!k.contact)return;const I=k[0].y<k[1].y?k[0]:k[1];r.footprints.value[m].set(I.x,I.z,$,E),m=1-m}e.footfall=C,e.cut=z;function b(k,E){const $=e.action,I=n.time.value,O=I-y,j=O>1e-4&&O<.132&&y>=0,q=r.speed.value,S=r.slip.value,M=r.echo.value;if(O===0&&y>=0)return;j||(v=0);const T=j?a.quaternion.angleTo(s)/O:0,D=j?Te(T,.092,.48):0;f=j?f+(D-f)*(1-Math.exp(-O*38)):0,s.copy(a.quaternion),r.orbit.value=e.low?0:.55*f*(1-Te(n.vision.value,.03,.47));const P=e.actor?.root.position,N=$&&($.mode==="air"||$.mode==="jump"||$.mode==="swing"),F=$?.mode==="land"&&$.impact>9,ne=$?.velocity.length()??0,U=N?Te(ne,5,35):0,oe=r.inkLoad.value,fe=j?Math.exp(-O*(U>oe?8:4.7)):0;r.inkLoad.value=U+(oe-U)*fe;let G=0;if($&&(N||F)){const H=$.mode==="jump",le=$.mode==="swing",J=F?.042:H?.092:le?.141:.051,X=F?.127:H?.136:le?.151:.133,ae=($.age-J)/X,se=F?Te($.impact,9,31):H?.57:le?.94:.76;G=(1-Te(Math.abs(ae),.19,1))*se}if(j&&r.previous.value.multiplyMatrices(g,a.matrixWorld),g.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),y=I,q.set(j?Math.min(1,.01666667/O):0,U,G,$?.hand||1),r.impression.value=h[p].texture,S.set(0,0,0,0),M.set(0,0,0,0),!$||!P||e.low||e.brawling||n.paint.value<.01){v=0;return}if((N||F)&&(A=I),I-A>.25&&!N&&!F){v=0;return}const te=Math.floor(I*20+1e-4);if(c.copy(P),c.y+=1,l.copy(c).project(a),v&&j){for(let H=0;H<v;H++){const le=u[(p+H)%2],J=c.copy(le).applyMatrix4(a.matrixWorldInverse),X=Math.max(.82,-J.z),ae=a.projectionMatrix.elements;J.x=J.x*ae[0]/X,J.y=J.y*ae[5]/X;const se=.117+.027*H,Le=Te(-J.z,.08,1.37),Ee=on((J.x-l.x)*se,-.131,.131)*Le,me=on((J.y-l.y)*se,-.179,.179)*Le;H===0?S.set(Ee,me,l.x*.5+.5,l.y*.5+.5):M.set(Ee,me,1,0)}M.w=Te(n.focus.value,2.3,5)*(.073*U*U+.808*G)}te===x&&v||(i.uniforms.valid.value=v>0,i.uniforms.old.value=h[p].texture,p=1-p,u[p].copy(P),u[p].y+=1,x=te,v=Math.min(2,v+1),k.material=i,d.setRenderTarget(h[p]),d.render(k,E))}return{draw:b,resize:R,uniforms:r,pigment:aa,exposure:i}}const ia=`
uniform float loadOnWall;
uniform mat4 eyeToWall;
uniform vec3 grips[4];
vec3 palmShadows(vec3 image,vec2 uv,float z){
  if(actorMask>.97||z>14.)return image;
  vec2 sensor=(uv*2.-1.)*vec2(invProj[0].x,invProj[1].y);
  vec3 q=(eyeToWall*vec4(vec3(sensor,-1.)*z,1.)).xyz;
  if(abs(q.z)>.46||abs(q.x)>1.08||abs(q.y-1.)>1.83)return image;
  // The diffuse oval sits below the trunk. The innermost marks at
  // a fingertip or toe sharpen as the weight comes onto that joint.
  vec2 trunk=(q.xy-vec2(.027,.912))*vec2(1.76,.961);
  float ink=.24*max(0.,1.-dot(trunk,trunk));
  float face=1.-smoothstep(.16,.45,abs(q.z));
  for(int j=0;j<4;j++){
    vec3 pad=grips[j];
    float air=max(0.,pad.z-q.z);
    vec2 v=q.xy-pad.xy;
    v.y+=.019+air*.167;
    v.x+=.051*air;
    v*=j<2?vec2(1.08,.83):vec2(1.19,.89);
    float r=dot(v,v);
    float core=.097+air*.325;
    float wash=1.-smoothstep(.001,.056+.104*air,r);
    float fine=1.-smoothstep(.0,core*core,r);
    ink+=(.273*wash+.486*fine)*(1.-smoothstep(.0,.322,air));
  }
  float coverage=loadOnWall*face*(1.-actorMask)*min(ink,.856);
  return image*(1.-coverage*vec3(.864,.844,.555));
}
`;function la(){const e=new Ue,t=Array.from({length:4},()=>new ye),o={loadOnWall:{value:0},eyeToWall:{value:new Ue},grips:{value:t}};function n(a,d){const h=a?.action,i=h?.wall||h?.ascent,r=o.loadOnWall;if(!i||!a.root.visible||!a.wallContacts){r.value=0;return}const g=a.root.position,c=h.wall?.3501:h.holdDist;if(r.value=h.mode==="vault"?1-Ze.smoothstep(h.age,.025,.165):Ze.smoothstep(h.hoist??h.age,0,.087),!r.value)return;e.set(i.z,0,-i.x,g.z*i.x-g.x*i.z,0,1,0,-g.y,i.x,0,i.z,c-i.dot(g),0,0,0,1);const l=a.wallContacts();for(let s=0;s<4;s++)t[s].copy(l[s]).applyMatrix4(e);o.eyeToWall.value.multiplyMatrices(e,d.matrixWorld)}return{uniforms:o,update:n}}const ca=`
vec3 edgeActor(vec3 work,vec2 p,float z){
  if(actorMask<.15 || z<1.95 || z>23.) return work;
  // Gather a fast-moving pose into an ink mass. Preserve the vivid red
  // hood and the brightest pulls of the screen print across the back.
  float air=inkLoad*smoothstep(1.95,3.2,z)*actorMask;
  float mark=max(work.r-work.g,gray(work)-.13);
  work*=1.-air*(1.-smoothstep(.11,.48,mark))*vec3(.53,.54,.48);
  work+=air*.12*vec3(1.17,.28,.24)*smoothstep(.14,.44,work.r-work.g);
  float next=max(max(filmDepths.x,filmDepths.y),max(filmDepths.z,filmDepths.w));
  float contour=smoothstep(.09,.38,next-z);
  // Downstroke of pink on the trailing side and a sharper
  // turquoise lip against shadow. Only print inside the figure.
  if(air>.015){
    vec2 nib=stepSize*max(1.19,2.51*clamp(1./(stepSize.y*934.),.59,3.2));
    vec2 turn=vec2(.92,.42);
    vec2 lift=vec2(.13,.97);
    float right=texture2D(film,p+nib*turn).a;
    float left=texture2D(film,p-nib*turn).a;
    float up=texture2D(film,p+nib*lift).a;
    float down=texture2D(film,p-nib*lift).a;
    float hot=smoothstep(.31,.95,max(left,.74*down));
    float cold=smoothstep(.21,.92,max(right,.83*up));
    vec3 flux=vec3(.21,.78,1.21)*cold+vec3(1.15,.103,.245)*hot;
    float width=1.-smoothstep(.17,.92,gray(work));
    float pressure=(.68+.32*contour)*(1.-.39*smoothstep(.001,.008,stepSize.y*z));
    float rim=pow(clamp(max(hot,cold),0.,1.),.69);
    float shift=air*width*pressure*rim;
    work+=.556*shift*flux;
  }
  if(contour<.005) return work;
  float farShot=max(smoothstep(3.5,10.,z),.64*smoothstep(.004,.018,z*stepSize.y));
  float coverage=smoothstep(.12,.93,actorMask);
  vec2 source=normalize(vec2(.085+sunRay.x,.63+.42*sunRay.y));
  vec2 offset=source*stepSize*mix(1.16,1.49,farShot);
  float key=smoothstep(.26,.99,texture2D(film,p+offset).a);
  float cool=smoothstep(.41,.96,texture2D(film,p-offset).a);
  vec3 gold=mix(vec3(1.,.53,.25),vec3(.31,.59,1.),night);
  vec3 blue=mix(vec3(.128,.31,.76),vec3(.62,.18,.61),night);
  float power=.12*smoothstep(1.95,4.,z)+.54*farShot+.22*air;
  power*=1.-.25*smoothstep(.015,.033,z*stepSize.y);
  power*=contour*coverage*(1.-smoothstep(.38,.88,gray(work)));

  float chill=smoothstep(.15,.82,night)*inkLoad*.986;
  float side=smoothstep(.0,.81,key);
  vec3 foil=mix(vec3(.718,.035,.175),vec3(.09,.66,1.32),side);
  power*=1.+.34*chill;
  return work+power*(gold*key*.84+blue*cool*.43+foil*.54*chill);
}
`,Ye=`
varying vec2 point;
void main(){
  point=uv;
  gl_Position=vec4(position.xy,0.,1.);
}
`,fa=`
uniform sampler2D source;
uniform vec2 footprint;
uniform bool seed;
varying vec2 point;
vec3 fetchLight(vec2 p){
  vec4 lit=texture2D(source,p);
  // One spoilt dot would blacken a whole square of the picture from here on.
  if(!(lit.r+lit.g+lit.b<1e4))lit=vec4(vec3(.4),1.);
  vec3 x=min(vec3(3.75),lit.rgb);
  if(!seed)return x;
  // A shaft of light keeps its colour and throws half the halo of a lamp.
  float shaft=clamp(lit.a-1.,0.,1.);
  x*=(1.-.5*shaft)/max(1.,mix(1.,max(max(x.x,x.y),x.z)*.9,shaft));
  float br=dot(x,vec3(.27,.55,.18));
  float a=max(max(x.x,x.y),x.z);
  return x*(.39*smoothstep(.66,1.24,a)+.61*smoothstep(.60,1.18,br));
}
void main(){
  vec2 d=footprint;
  vec3 light=fetchLight(point)*.36;
  light+=.16*(fetchLight(point+d)+fetchLight(point-d)+fetchLight(point+vec2(d.x,-d.y))+fetchLight(point+vec2(-d.x,d.y)));
  gl_FragColor=vec4(light,1.);
}
`,re=e=>({value:e});function ua(e){const{renderer:t,scene:o,camera:n,u:a,low:d}=e,i=t.extensions.has("EXT_color_buffer_float")?Vn:Xn,g=d||!1?0:Math.min(4,t.capabilities.maxSamples),c=t.capabilities.reversedDepthBuffer?Gn:Hn,l=new De(1,1,{type:i,depthTexture:new Kt(1,1,c),samples:g}),s=ue?[]:[2,4,8,16,32,64].map(()=>new De(1,1,{type:i,depthBuffer:!1})),f=ue?null:new De(1,1,{depthBuffer:!1,count:2}),u={...a,depths:re(l.depthTexture),nearZ:re(n.near),farZ:re(n.far),invProj:re(n.projectionMatrixInverse),world:re(n.matrixWorld)},p=new ke({vertexShader:Ye,defines:{SOLAR_SHAFT_TAPS:d?7:14,LIGHT_SAMPLES:d?5:10,LIGHT_ORIGIN:"vec2(12.,84.)","PLAN(q)":".5+(q)*(1./5600.)"},fragmentShader:na.replace("/* shadows */",()=>zt),depthTest:!1,depthWrite:!1,uniforms:{...u,streetLight:ho()}}),x=new ke({vertexShader:Ye,fragmentShader:fa,depthTest:!1,depthWrite:!1,uniforms:{source:re(null),footprint:re(new $e),seed:re(!1)}});e.rain=re(null),e.lightOrigin=T=>{p.uniforms.lightOrigin=T,Object.assign(p.defines,{MOVING_LIGHT:1,LIGHT_ORIGIN:"lightOrigin"}),p.needsUpdate=!0},e.lightPlan=(T,D,P)=>{p.uniforms.streetLight={value:T},p.uniforms.planCentre={value:new $e(D[0],D[1])},p.uniforms.planScale={value:new $e(1/P[0],1/P[1])},Object.assign(p.defines,{OWN_PLAN:1,"PLAN(q)":".5+((q)-planCentre)*planScale"}),p.needsUpdate=!0},ue&&(e.footfall=()=>{},e.cut=()=>{});const y=ue?null:ra(e,l,Ye),m=ue?null:la(),v=ue?ta.replace("/* cidade */",()=>Xe.slice(Xe.indexOf("vec3 apaga("),Xe.indexOf("void main(){"))):Xe.replace("/* actor */",()=>ca).replace("/* water */",()=>oa).replace("/* gesture */",()=>y.pigment).replace("/* contact */",()=>ia),A=new ke({vertexShader:Ye,fragmentShader:v,depthTest:!1,depthWrite:!1,defines:d?{SHORT_TRACE:1}:{},uniforms:ue?{...u,film:re(l.texture),stepSize:re(new $e)}:{...u,...y.uniforms,...m.uniforms,film:re(l.texture),stepSize:re(new $e),rain:e.rain,rainy:re(!1),shafts:re(f.texture),reflected:re(f.textures[1]),shaftPx:re(new $e),aura1:re(s[1].texture),aura2:re(s[2].texture),aura3:re(s[3].texture),aura4:re(s[5].texture)}}),z=new je(new Mt(2,2),x);z.frustumCulled=!1;const R=new Yn(-1,1,1,-1,0,1),C=new Jn,b=new WeakSet;let k=!1;function E(T){const D=Array.isArray(T.material)?T.material:[T.material];for(const P of D)!P?.isShaderMaterial||P.uniforms.mist||P.onBeforeCompile===e.frame?.compile||!P.fragmentShader.includes("uniform vec4 mist")||(P.uniforms.mist=a.mist,P.vertexShader.includes("uniform vec4 mist")||(P.defines.FACETS=1,P.needsUpdate=!0))}function $(T){if(!k){if(z.material=A,t.setRenderTarget(null),t.compile(z,R,o),t.setRenderTarget(T),!ue)for(const D of[p,x,y.exposure])z.material=D,t.compile(z,R,o);k=!0}}e.warm=async()=>{await e.step("programs");const T=t.getRenderTarget(),D=new De(1,1,{type:i});$(D),o.traverse(E),t.setRenderTarget(D),t.compile(o,n),t.getContext().flush(),t.setRenderTarget(T),D.dispose(),await e.step("made")},e.stand=()=>new De(1,1,{type:i,depthTexture:new Kt(1,1,c),samples:l.samples}),e.prime=()=>{const T=t.getRenderTarget();$(l);for(const D of o.children)b.has(D)||(D.traverse(E),C.children.push(D),b.add(D));C.children.length&&(t.setRenderTarget(l),t.compile(C,n,o),C.children.length=0,t.getContext().flush()),t.setRenderTarget(T)};let I=d?5:3,O=1,j=1;function q({samples:T=l.samples,shaftDivisor:D=I}){T=Math.min(T,t.capabilities.maxSamples),l.samples!==T&&(l.samples=T,l.dispose()),I!==D&&(I=D,S(O,j))}function S(T,D){if(O=T,j=D,l.setSize(T,D),A.uniforms.stepSize.value.set(1/T,1/D),ue)return;y.resize(T,D),s.forEach((N,F)=>{N.setSize(Math.max(1,T>>F+1),Math.max(1,D>>F+1))});const P=I;f.setSize(Math.ceil(T/P),Math.ceil(D/P)),A.uniforms.shaftPx.value.set(1/f.width,1/f.height)}function M(T){if(t.setRenderTarget(l),t.render(o,n),ue){u.nearZ.value=n.near,u.farZ.value=n.far,z.material=A,t.setRenderTarget(null),t.render(z,R);return}let D=l;z.material=x;for(const P of s){x.uniforms.source.value=D.texture;const F=(x.uniforms.seed.value=D===l)?.86:1.14;x.uniforms.footprint.value.set(F/D.width,F/D.height),t.setRenderTarget(P),t.render(z,R),D=P}u.nearZ.value=n.near,u.farZ.value=n.far,a.paint.value>.001&&(z.material=p,t.setRenderTarget(f),t.render(z,R)),y.draw(z,R),m.update(T,n),z.material=A,A.uniforms.rainy.value=!!e.rain.value&&Math.abs(n.position.x-12)<66&&Math.abs(n.position.z)<64&&n.position.y>-2.51&&n.position.y<29,t.setRenderTarget(null),t.render(z,R)}return{expose:M,resize:S,tune:q}}function Je(e,t,o){const n=a=>o+Math.sign(a)*(Math.abs(a)<70?Math.abs(a)*3.2:224+(Math.abs(a)-70)*10);return Float32Array.from({length:e},(a,d)=>n(((d+.5)/e-.5)*t))}function qe(e,t){let o=0,n=e.length;for(;o<n;){const a=o+n>>1;e[a]<t?o=a+1:n=a}return o}function da(e){const t=e.renderer.getContext(),o=t.getParameter(t.MAX_3D_TEXTURE_SIZE),n=Math.min(o,e.low?192:304),a=Math.min(o,e.low?240:384),d=e.low?20:29,h=new Qn(new Uint8Array(4*n*a*d),n,a,d);h.name="Shop light",h.magFilter=h.minFilter=ut,h.needsUpdate=!0,e.u.boroughLight={value:h};let i=Je(n,304,12),r=Je(a,384,84);const g=Float32Array.from({length:d},(l,s)=>17*Math.expm1((s+.5)*29/(8.25*d))-27),c=l=>l*l;e.glow=(l,s,f,u,p,x=1)=>{const y=h.image.data;if(!y||!Number.isFinite(l+s+f+u+x)||u<=0||x<=0)return;const m=1/(u*u),v=(p>>16&255)/255,A=(p>>8&255)/255,z=(p&255)/255,R=v*v,C=A*A,b=z*z,k=qe(i,l-u),E=qe(i,l+u),$=qe(g,s-u),I=qe(g,s+u),O=qe(r,f-u),j=qe(r,f+u);for(let q=$;q<I;q++)for(let S=O;S<j;S++){const M=m*(c(s-g[q])+c(f-r[S]));if(M>=1)continue;let T=(q*a+S)*n+k<<2;for(let D=k;D<E;D++,T+=4){const P=M+m*c(l-i[D]);if(P>=1)continue;const N=x*126*c(1-P)/(1+5.4*P);y[T]=Math.min(255,y[T]+Math.round(R*N)),y[T+1]=Math.min(255,y[T+1]+Math.round(C*N)),y[T+2]=Math.min(255,y[T+2]+Math.round(b*N))}}},e.glowCentre=(l,s)=>{i=Je(n,304,l),r=Je(a,384,s),h.image.data?.fill(0)}}const ha=`
attribute vec4 seed;
uniform float time,night,paint,pressure;
uniform vec3 current,sun;
varying vec4 ink;
varying vec2 across;
varying float burst;
void main() {
  // A deep fall stretches each fleck into two or three strands.
  // Grow the wind gradually and retain its direction through the catch.
  burst=smoothstep(.25,.94,pressure);
  vec3 drift=vec3(.58,.087,.19)*time*(.69+.52*seed.w);
  vec3 cell=seed.xyz*48.+drift-cameraPosition;
  vec3 offset=mod(cell+24.,48.)-24.;
  float z=length(offset);
  float h=fract(dot(seed.xyz,vec3(48.742,9.17,85.09))+.37);
  float turn=seed.w*19.+dot(floor((cell+24.)/48.),vec3(.73,2.11,4.884));
  float light=.5+.5*sin(turn+.73*time);
  float u=position.y;
  vec3 air=mat3(viewMatrix)*current;
  vec3 origin=mat3(viewMatrix)*offset;
  float exposure=(.006+.038*seed.w)*(.44+.56*pressure)*(1.+.32*burst);
  vec3 v=origin+air*(u-.62)*exposure;
  vec2 tangent=origin.xy*air.z-air.xy*origin.z;
  vec2 side=vec2(-tangent.y,tangent.x)*inversesqrt(max(dot(tangent,tangent),.00001));
  float spread=clamp(length(tangent)*exposure/max(1.,origin.z*origin.z),0.,.36);
  float coverage=smoothstep(.014,.073,spread)*(1.-smoothstep(.17,.36,spread));
  float radius=(.00086+.00116*h*h)*(1.+.48*burst);
  // Flake the pointed end into a couple of short separate bristles.
  v.xy+=side*radius*max(.01,-origin.z)*(position.x+.23*sin(9.*u+turn));
  gl_Position=projectionMatrix*vec4(v,1.);
  float warm=smoothstep(-.4,.86,dot(sun,offset)/max(.01,z));
  vec3 day=mix(vec3(.61,.813,1.18),vec3(1.64,.998,.714),warm);
  vec3 color=mix(day,vec3(.437,.76,1.31),night);
  if(h<.158)color=vec3(1.32,.36,.39);
  vec3 accent=h<.26?vec3(1.69,.093,.61):h<.66?vec3(1.92,1.14,.95):vec3(.47,1.09,1.89);
  color=mix(color,accent,.82*burst);
  float fade=smoothstep(2.,6.,-origin.z)*(1.-smoothstep(16.,23.9,z));
  fade*=smoothstep(.28,.84,light)*smoothstep(.085,.31,length(origin.xy)/max(.001,-origin.z));
  if(gl_InstanceID>=620)fade*=burst;
  ink=vec4(color,paint*pressure*coverage*fade*(.24+.54*h)*(1.+.91*burst));
  across=vec2(position.x,u);
}`,pa=`
varying vec2 across;
varying vec4 ink;
varying float burst;
void main(){
  float u=across.y;
  float taper=smoothstep(0.,.35,u)*(1.-smoothstep(.38,1.,u));
  float w=taper*.6;
  float alpha=1.-smoothstep(w*.38,w+.24,abs(across.x));
  float bristle=1.-smoothstep(.037,.16,abs(across.x+.78));
  float hair=(1.-smoothstep(.04,.12,abs(across.x-.71)))*
    smoothstep(.21,.25,u)*(1.-smoothstep(.76,.85,u));
  vec3 color=mix(ink.rgb,vec3(1.92,.088,.48),burst*.81*bristle);
  gl_FragColor=vec4(color,min(.98,ink.a*taper*(alpha+(.45+.48*burst)*bristle+.56*hair*burst)));
}`;function ma(e){const t=new eo,o=[],n=[];for(let c=0;c<=6;c++){o.push(-1,c/6,0,1,c/6,0);const l=c*2;c&&n.push(l-2,l,l-1,l,l+1,l-1)}t.setAttribute("position",new to(o,3)),t.setIndex(n),t.instanceCount=1632;let a=71773;const d=Float32Array.from({length:t.instanceCount*4},()=>((a=Math.imul(a,1664525)+1013904223)>>>0)/4294967296);t.setAttribute("seed",new at(d,4));const h={value:0},i={value:new ye},r=new ke({uniforms:{...e.u,pressure:h,current:i},transparent:!0,depthWrite:!1,vertexShader:ha,fragmentShader:pa}),g=new je(t,r);g.userData.dynamic=!0,g.name="Flecks of air",g.frustumCulled=!1,g.visible=!1,e.scene.add(g),e.tick(()=>{const c=e.action,s=c&&(c.mode==="air"||c.mode==="swing"||c.mode==="jump")?c.velocity.length():0;g.visible=s>37&&e.u.paint.value>.001,g.visible&&(i.value.copy(c.velocity),h.value=Ze.smoothstep(s,37,99),t.instanceCount=h.value>.25?1632:620)})}const{smoothstep:Qe,clamp:va}=Ze,et=[{screen:0,hatch:0,ink:.6,plates:.7,ghost:0,group:0,rim:.6,glass:1,rooms:1,layers:0,glow:0,flourish:0},{screen:.8,hatch:.8,ink:1,plates:1,ghost:.7,group:0,rim:1,glass:1,rooms:1,layers:0,glow:.7,flourish:1},{screen:1,hatch:1,ink:1,plates:1,ghost:1,group:0,rim:1,glass:1,rooms:1,layers:0,glow:1,flourish:1}],ga=1/96,wa={burst:0,lines:1,impact:2},xa=.8;function ya(e){const{u:t,camera:o}=e,n={...et[2]},a=t.tone={value:new ce},d=t.grade={value:new ce},h=t.press={value:new ce},i=t.extra={value:new ce},r=t.mist={value:new ce},g=t.burst={value:new ce(.5,.5,1,0)},c=t.dash={value:new ce(.5,.5,0,0)},l=t.panel={value:new ce(.5,.5,1,0)},s=[g,c,l].map((q,S)=>({uniform:q,at:new ye,start:-10,life:[.3,.2,.34][S],power:0})),f=new ye;let u=2,p=0,x=!1,y=!1,m="ground",v=0,A=0,z=!0,R=2,C=2;function b(q){return R=va(Math.round(q),0,et.length-1),u=Math.min(R,C),Object.assign(n,et[u]),u}function k(q){const S=q<.7?0:q<.8?Math.min(C,1):q<.88?1:q<.96?Math.max(C,1):2;S!==C&&(C=S,b(R))}function E(q){f.copy(q.at).project(o);const S=f.z>1;q.uniform.value.x=S?.5:f.x*.5+.5,q.uniform.value.y=S?.5:f.y*.5+.5}function $(q,S,M=1){const T=s[wa[q]];!T||!(M>0)||n.flourish<=0||(S?T.at.copy(S):o.getWorldDirection(T.at).multiplyScalar(30).add(o.position),T.start=t.time.value,T.power=Math.min(1.5,M),q==="impact"&&M>.6&&(p=M>1?.05:.034,x=!0))}function I(q){const S=e.action;if(!z||!S||!e.actor)return;const M=e.actor.root.position,T=S.velocity.length();S.mode==="swing"&&m!=="swing"&&v>26&&$("burst",S.anchor||M,Qe(v,26,58)*.75+.35),S.mode==="land"&&m!=="land"&&S.impact>19&&$("impact",M,Qe(S.impact,19,44)*.9+.3);const D=S.mode==="air"||S.mode==="jump",P=S.dive&&D&&S.velocity.y<-24,N=D||S.mode==="swing",F=P?Qe(T,34,70):N?.55*Qe(T,50,76):0,ne=Math.max(F,N&&T>12?xa*(e.actor.pace?.peak??0):0);if(A+=(ne-A)*(1-Math.exp(-q*(ne>A?5:9))),A>.02){const U=s[1];U.at.copy(S.velocity).normalize().multiplyScalar(60).add(o.position),U.start=t.time.value,U.power=A}m=S.mode,v=S.mode==="swing"?0:Math.max(0,-S.velocity.y)*.6+T*.4}e.tick((q,S)=>{const M=t.paint.value;if(y=S>0&&p>S*.6&&!x,y){p-=S;for(const D of s)D.start+=S;return}x||(p=0),x=!1,S>0&&I(S);const T=2*Math.tan(o.fov*Math.PI/360);a.value.set(n.screen*M,n.hatch*M,T*ga,n.rooms*M),d.value.set(n.group*M,n.rim*M,n.glass*M,n.layers*M),h.value.set(n.ink,n.plates,n.ghost,n.glow),i.value.set(n.flourish*M,0,0,0),r.value.x=n.layers*M,r.value.y=t.dusk?.value??0;for(const D of s){const P=(q-D.start)/D.life,N=P>=0&&P<1;D.uniform.value.z=N?P:1,D.uniform.value.w=N?D.power*n.flourish*M:0,N&&E(D)}});function O(q){return Object.assign(q,{transparent:!0,depthWrite:!1,blending:ao,blendEquation:oo,blendSrc:vt,blendDst:vt,blendSrcAlpha:no,blendDstAlpha:vt})}function j(q){return Object.assign(O(q),{blendSrc:ro,blendDst:so})}return b(e.low?1:2),e.flourish=$,e.beam=O,e.mark=j,e.look={gain:n,levels:et,quality:b,fit:k,flourish:$,get level(){return u},set(q,S){q in n&&(n[q]=+S)},auto(q){z=!!q},held:()=>y,cut(){p=0,y=x=!1,m="ground",v=A=0;for(const q of s)q.start=-10}},e.look}const ze=[{name:"full",samples:4,softShadows:!0,shaftDivisor:3,detail:1,crowd:1,floor:.4},{name:"trim",samples:2,softShadows:!0,shaftDivisor:3,detail:.85,crowd:1,floor:.7},{name:"lean",samples:0,softShadows:!1,shaftDivisor:5,detail:.7,crowd:.8,floor:1},{name:"bare",samples:0,softShadows:!1,shaftDivisor:6,detail:.5,crowd:.6,floor:1.18},{name:"leve",samples:0,softShadows:!1,shaftDivisor:6,detail:.4,crowd:.5,floor:1}],ba=["auto","high","low","leve"],rt=[1,.8,.62],ka={high:{most:3110400,least:695e3},low:{most:11e5,least:43e4},leve:{most:25e4,least:128e3}},ct=(e,t,o)=>Math.max(t,Math.min(o,e));function za({tier:e="high",mode:t="auto",pin:o,hold:n,limit:a}={}){const d=new Set,h=()=>o>=0&&o<ze.length?[o,o]:e==="leve"?[4,4]:t==="high"?[0,0]:t==="low"?[3,3]:e==="low"?[2,3]:[0,3],i=n>=0&&n<rt.length,r=()=>i?n:o>=0&&o<ze.length||t==="high"?0:rt.length-1,g=s=>a?.samples>=0?{...ze[s],samples:Math.min(ze[s].samples,a.samples)}:ze[s],c={tier:e,mode:t,level:h()[0],scale:1,effort:0,...g(h()[0]),on(s){return d.add(s),()=>d.delete(s)},get range(){return h()},get budget(){const s=ka[e==="leve"||t==="auto"?e:t];return a?.most<s.most?{most:a.most,least:Math.min(s.least,a.most)}:s},setLevel(s){const[f,u]=h();return s=ct(s,f,u),s===c.level&&c.name===ze[s].name?!1:(l(s,c.effort),!0)},setEffort(s){return s=ct(s,i?n:0,r()),s===c.effort?!1:(l(c.level,s),!0)},setMode(s){if(!ba.includes(s))return!1;t=c.mode=s;const f=c.setLevel(c.level);return!c.setEffort(Math.min(c.effort,r()))&&!f&&d.forEach(u=>u(c)),!0}};function l(s,f){const u=rt[f];Object.assign(c,g(s),{level:s,effort:f,detail:ze[s].detail*u,crowd:ze[s].crowd*u});for(const p of d)p(c)}return i&&l(c.level,n),c}function Gs(e,t,o,n=1){const{most:a,least:d}=e.budget,h=Math.min(n,Math.sqrt(a/(t*o))),i=Math.max(.54,Math.min(1,Math.sqrt(d/(t*o))/h));return{nominal:h,lowest:i}}const an={quiet:1.5,most:10};function Hs(e,{goal:t=50,now:o=()=>performance.now(),arriving:n=null,waits:a=!0,climbs:d=!1}={}){let h=60,i=.54,r=20,g=0,c=null,l=null,s=0,f=0,u=0,p=8,x=null,y=0,m=!1,v=-1/0,A=null;const z=[],R=[],C=[],b=M=>Math.max(i*.8,1-(1-i)*ze[M].floor),k=()=>({level:e.level,scale:e.scale,effort:e.effort});function E(M,T,D=e.effort){const P=e.setLevel(M),N=e.setEffort(D);T=ct(T,b(e.level),1);const F=Math.abs(T-e.scale)>.004;return F&&(e.scale=T),(P||N||F)&&(r=3),F}function $(M,T){const{level:D,scale:P,effort:N}=e,F=b(D),[,ne]=e.range;return T?e.setEffort(N+1)?(r=3,!1):null:P>F+.004?E(D,Math.max(F,P*ct(Math.sqrt(M/(t+4)),.8,.94))):D<ne?E(D+1,P):null}function I(){const{level:M,scale:T,effort:D}=e,[P]=e.range;return D>0?E(M,T,D-1):M>P&&T>=b(M-1)-.004?E(M-1,T):T<.996?E(M,Math.min(1,T+.075)):null}function O(){z.length=R.length=0}const j=()=>l.start*1.04**Math.min(3,l.steps);function q(M,T){const D=T?l.from:l.at,P=T?l.start:l.best;return D.effort===e.effort&&f>.4&&(y=M+30),h=Math.max(24,P),l=c=null,g=0,E(D.level,D.scale,D.effort)}function S(M,T=0){if(n?.()&&(v=o()/1e3),r>0)return r--,!1;z.push(Math.min(.28,M)),R.push(T);let D=0;for(const X of z)D+=X;if(z.length<9||D<1.05)return!1;C.length=0;for(const X of z)C.push(X);C.sort((X,ae)=>X-ae);const P=2.5*C[C.length>>1];let N=0,F=0,ne=0;for(let X=0;X<z.length;X++)z[X]<=P&&(N++,F+=z[X],ne+=R[X]);O();const U=N/F;f=ne/N/1e3*U;const oe=s||U,fe=(U+oe)/2;s=U,Math.min(U,oe)>h&&(h=Math.min(U,oe));const G=Math.min(t,.88*h),te=Math.min(57,.96*h),H=o()/1e3;let le=!1;const J=H-v<an.quiet;if(l&&!J&&l.steps>=3&&fe<j())return q(H,!0);if(c&&!J){if(U>=c.fps*1.04)l.best=U,l.at=k(),l.misses=0;else if(++l.misses>=2)return q(H,fe<l.start*1.04);c=null}if(U<G||m&&f>.8&&e.effort<rt.length-1){g=0,x&&H-x.since<6&&(u=H+p,p=Math.min(120,p*2),x=null);const X=f>.5||H<y;if(J&&a&&!X){if(A??=H,H-A<an.most)return!1;A=H}else A=null;if(!l&&oe>=G)return!1;const ae=k(),se=$(U,X);if(se===null&&J)return!1;if(se===null&&l&&l.misses)return q(H,fe<l.start*1.04);se===null?(h=Math.max(24,h-(h-U)*.3),l=null):(l??={at:ae,best:U,from:ae,start:fe,misses:0,steps:0},l.steps++,l.calm=0,c={fps:fe},le=se)}else{if(l&&!c&&!J&&++l.calm>=3){if(fe<j())return q(H,!0);l=null}if(U>=te&&(m?f<.55:f<.5||e.effort>0)){if(A=null,++g>3&&H>=u){if(J&&!e.effort&&!(d&&g>5))return!1;g=0;const X=I();X!==null&&(x={since:H},le=X)}x&&H-x.since>p&&(x=null,p=8)}else g=0,A=null}return le}return{frame:S,reset:O,fit(M){return i=M,E(e.level,e.scale)},beat(M){m=!!M,h=M||60,s=0,g=0,c=l=null,O()},get peak(){return h}}}const wt={33321:1,33323:2,32856:4,35907:4,34842:8,34836:16,36208:16,33189:2,33190:4,36012:4},Ma={34962:34964,34963:34965,35345:35368,35051:35053,35052:35055,36662:36662,36663:36663,35982:35983,3553:32873,34067:34068,32879:32874,35866:35869,36161:36007},sn=34067,Sa=32879,Aa=36161,xt=new WeakMap;function Ea(e){if(xt.has(e))return xt.get(e);const t={buffers:0,textures:0,renderbuffers:0,unknown:0};let o=new WeakMap,n=new WeakMap,a=0;const d=()=>{o=new WeakMap,n=new WeakMap,t.buffers=t.textures=t.renderbuffers=t.unknown=0},h=u=>{const p=Ma[u>=34069&&u<=34074?sn:u];return p?e.getParameter(p):null},i=(u,p,x)=>{p&&(t[u]+=x-(o.get(p)??0),o.set(p,x))},r=(u,p)=>{const x=e[u];typeof x=="function"&&(e[u]=function(...y){a++;try{p(...y)}catch{}return x.apply(e,y)})},g=()=>{t.unknown++};r("bufferData",(u,p,x,y=0,m=0)=>{const v=p?.BYTES_PER_ELEMENT??1;i("buffers",h(u),typeof p=="number"?p:p?m?m*v:p.byteLength-y*v:0)});const c=(u,p,x,y,m,v=1)=>{const A=wt[x];if(!A)return g();let z=0;for(let R=0;R<p;R++)z+=Math.max(1,y>>R)*Math.max(1,m>>R)*(u===Sa?Math.max(1,v>>R):v);i("textures",h(u),z*A*(u===sn?6:1))};r("texStorage2D",c),r("texStorage3D",c);const l=(u,p,x,y,m,v)=>{const A=wt[x],z=h(u);if(!A)return g();if(!z)return;const R=n.get(z)??n.set(z,new Map).get(z),C=u*32+p,b=y*m*v*A;i("textures",z,(o.get(z)??0)+b-(R.get(C)??0)),R.set(C,b)};r("texImage2D",(...u)=>u.length<9?g():l(u[0],u[1],u[2],u[3],u[4],1)),r("texImage3D",l);for(const u of["compressedTexImage2D","compressedTexImage3D","copyTexImage2D"])r(u,g);const s=(u,p,x,y)=>{const m=wt[p];if(!m)return g();i("renderbuffers",h(Aa),x*y*m*Math.max(1,u))};r("renderbufferStorage",(u,p,x,y)=>s(1,p,x,y)),r("renderbufferStorageMultisample",(u,p,x,y,m)=>s(p,x,y,m));for(const[u,p]of[["deleteBuffer","buffers"],["deleteTexture","textures"],["deleteRenderbuffer","renderbuffers"]])r(u,x=>{!x||!o.has(x)||(t[p]-=o.get(x),o.delete(x))});e.canvas?.addEventListener?.("webglcontextlost",d);const f=()=>(e.isContextLost?.()&&d(),{...t,total:t.buffers+t.textures+t.renderbuffers,calls:a});return xt.set(e,f),f}const rn=[{power:"high-performance",wait:0},{power:"default",wait:0},{power:"high-performance",wait:1e3},{power:"default",wait:2e3}],Ta=8e3,En=e=>new Promise(t=>setTimeout(t,e));function Da(e){try{return!!e.getContext("webgl2")?.isContextLost()}catch{return!1}}async function Ra(e,t=En){const o=e.getContext("webgl2"),{width:n}=e,a=new Uint8Array(4);for(const d of[n+1,n])if(o.clear(o.COLOR_BUFFER_BIT),o.readPixels(0,0,1,1,o.RGBA,o.UNSIGNED_BYTE,a),e.width=d,await t(50),o.isContextLost())return!1;return!0}function La(e){const t=e.getExtension("WEBGL_provoking_vertex");return t?.provokingVertexWEBGL(t.FIRST_VERTEX_CONVENTION_WEBGL),!!t}async function Vs(e,t,o,{now:n=()=>performance.now(),sleep:a=En,test:d=Ra}={}){const h=n();for(let i=0;;i++)try{const r=t(e,rn[i].power);if(i&&!await d(e,a))throw new Error("A graphics context lost at its first work");return{renderer:r,tried:i+1}}catch(r){const g=rn[i+1];if(!g||!Da(e)||n()-h+g.wait>Ta)throw r;e=o(e),g.wait&&await a(g.wait)}}function Ca(e=io.prototype){e.updateMatrixWorld.poda||(e.updateMatrixWorld=function(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const o=this.children;for(let n=0;n<o.length;n++){const a=o[n];if(a.visible===!1){t&&(a.matrixWorldNeedsUpdate=!0);continue}!t&&a.matrixAutoUpdate===!1&&a.matrixWorldNeedsUpdate===!1&&a.children.length===0||a.updateMatrixWorld(t)}},e.updateMatrixWorld.poda=!0)}const $a=9e3,qa={share:.36,error:.005};function Pa(e){const t=new WeakSet,o=new Map;let n=null,a=0,d=!1,h=-1/0;function i(r){const g=r.index,c=r.getAttribute("position");if(t.add(r),!g?.array?.length||!c?.array?.length||c.isInterleavedBufferAttribute||c.itemSize!==3)return;try{n??=new Worker(new URL(""+new URL("shade-worker-OCrXWlPD.js",import.meta.url).href,import.meta.url),{type:"module"})}catch{d=!0;return}n.onmessage??=({data:x})=>{o.get(x.id)?.(x.index),o.delete(x.id),o.size||(n.terminate(),n=null)};const l=a++,s=g.constructor,f=g.array.constructor;o.set(l,x=>{r.index!==g||!(x?.length>300)||x.length>.9*g.count||r.setIndex(new s(f.from(x),1))});const u=Uint32Array.from(g.array),p=Float32Array.from(c.array);n.postMessage({id:l,index:u,position:p,options:qa},[u.buffer,p.buffer])}e.tick(r=>{if(d||r-h<.7&&r>=h)return;h=r;let g=1;e.scene.traverse(c=>{if(!g||!c.isSkinnedMesh||!c.visible)return;const l=c.geometry;l?.index&&!l.groups.length&&l.index.count/3>$a&&!t.has(l)&&(g--,i(l))})})}const xe=e=>({value:e});function Xs(e,t="high-performance"){const o=new Cn({canvas:e,alpha:!1,antialias:!1,depth:!1,powerPreference:t,reversedDepthBuffer:!0});return La(o.getContext()),o}function Ys(e,{sky:t,art:o={},low:n=!1,portions:a=!1,sheets:d=null,quality:h=za({tier:n?"low":"high"})}){const i=e.domElement;e.info.autoReset=!1,Ca();const r=new lo(44,1,.097,7800),g=e.capabilities.reversedDepthBuffer;function c(S,M){if(!g)return S(M);const T=e.state.buffers.depth;T.setReversed(!1),T.setClear(1);try{return S(M)}finally{T.setReversed(!0)}}const l=new Gt,s=[],f=[],u={time:xe(0),night:xe(0),sun:xe(new ye(.26,.225,-.94).normalize()),focus:xe(4.65),wind:xe(.55),lit:xe(1),paint:xe(1),sunRay:xe(new ye),dusk:xe(0),vision:xe(0),weave:xe(Ho(d?.shares.weave))},p={canvas:i,renderer:e,scene:l,camera:r,low:n,portions:a,sheets:d,u,art:o,quality:h,shapes:f,ticks:s,tick(S){s.push(S)},untick(S){const M=s.indexOf(S);M>=0&&(s[M]=null)},async step(S,M){M?.()},held:Ea(e.getContext()),solid(S,M,T,D,P,N,{yaw:F=0,r:ne=0,slope:U=0,tag:oe="building",grip:fe=!0,roof:G=!0,camera:te=!0,player:H=!0}={}){f.push({x:S,y:M,z:T,w:D,h:P,d:N,yaw:F,r:ne,tag:oe,grip:fe,roof:G,camera:te,player:H,slope:U})},lajes:[],laje(S,M={}){p.lajes.push({pts:S,...M})},movers:()=>[],box:(S,M,T,D,P,N,F)=>p.solid(S,M,T,D,P,N,{tag:"prop",grip:!1,roof:!1,camera:F!=="player",player:F!=="camera"}),disc:(S,M,T,D,P,N)=>p.solid(S,M,T,D*2,P,D*2,{r:D,tag:"prop",grip:!1,roof:!1,camera:N!=="player",player:N!=="camera"})},x=ya(p);let y=!0;const m=_n(p);da(p),To(p);const v=Do(p);ea(p,t),ma(p);const A=ua(p);ue&&Pa(p);const z={full:2,trim:2,lean:1,bare:0,leve:0};function R(){u.solar_low.value=!h.softShadows,A.tune(h),x.quality(h.print??z[h.name]??2)}h.on(R),R();const C=p.cut;p.cut=()=>{C(),x.cut()};let b,k=0,E=0,$=1;p.finish=()=>{b=v(),c(m.bake)},p.rebake=S=>c(m.bake,S),p.resize=(S,M)=>{p.act?.("size"),S=Math.max(1,Math.round(S)),M=Math.max(1,Math.round(M)),(i.width!==S||i.height!==M)&&e.setSize(S,M,!1);const T=q?Math.floor(S/2):S;q&&(e.setViewport(0,0,S,M),e.setScissor(0,0,S,M)),r.aspect=T/M,r.updateProjectionMatrix(),A.resize(T,M),y=!0;const D=i.clientWidth*i.clientHeight;D!==k&&(k=D,E=S*M/($*$)),E=Math.max(E,S*M),$=Math.sqrt(S*M/E),x.fit($)};function I(){const S=[],M=[],T=[],D=new De(1,1),P=a?On():null;l.traverse(F=>{F.visible||(F.visible=!0,S.push(F)),(F.isMesh||F.isLine||F.isPoints)&&(F.frustumCulled&&(F.frustumCulled=!1,M.push(F)),P&&!Object.hasOwn(F,"onAfterRender")&&(F.onAfterRender=P,T.push(F)))});const N=e.getRenderTarget();try{e.setRenderTarget(D),e.render(l,r)}finally{e.setRenderTarget(N);for(const F of S)F.visible=!1;for(const F of M)F.frustumCulled=!0;for(const F of T)delete F.onAfterRender;D.dispose()}}const O=new co({visible:!1});p.send=S=>{if(!S.length)return;const M=new Gt,T=e.sortObjects,D=e.autoClear;M.matrixWorldAutoUpdate=!1;for(const P of S){const N=new je(P.geometry,O);N.frustumCulled=!1,M.add(N);const F=jn(P.geometry);F&&e.initTexture(F)}try{e.sortObjects=e.autoClear=!1,e.render(M,r)}finally{e.sortObjects=T,e.autoClear=D}};let j=!1,q=0;return p.halve=S=>{q=S?1:0;const{width:M,height:T}=i;e.setScissorTest(!!S),e.setViewport(0,0,M,T),e.setScissor(0,0,M,T),p.resize(M,T)},p.half=S=>{const M=Math.floor(i.width/2);e.setViewport(S?i.width-M:0,0,M,i.height),e.setScissor(S?i.width-M:0,0,M,i.height)},p.render=(S,M,T,D)=>{if(!j){j=!0;for(const F of e.info.programs)F.getUniforms();I()}e.info.reset(),u.time.value=S,r.updateMatrixWorld(),u.sunRay.value.copy(u.sun.value).transformDirection(r.matrixWorldInverse);const{frame:P}=Fe;let N=Fe.now();for(const F of s)F?.(S,M,r,T);if(s.includes(null)&&s.splice(0,s.length,...s.filter(Boolean)),ue){const F=Fn(r.position.y);Math.abs(r.far-F)>.5&&(r.far=F,r.updateProjectionMatrix())}P.world=-N+(N=Fe.now()),!(!y&&M>0&&!q&&x.held())&&(y=!1,b?.(D),c(m.update,D),P.shadow=-N+(N=Fe.now()),A.expose(D),P.draw=Fe.now()-N)},p}const de=e=>"<kbd>"+e+"</kbd>",Ne=(e,t,o)=>`
  <button data-panel="${e}" type="button" aria-haspopup="dialog" hidden>
    ${o==="swatch"?'<i class="swatch"></i>':Me(o)}<span>${t}</span>
  </button>`,yt=(e,t,o,n="")=>`
  <button data-do="${e}" type="button"${n?` aria-keyshortcuts="${n==="Esc"?"Escape":n}"`:""}>
    ${Me(o)}<span>${t}</span>${n?de(n):""}
  </button>`,Be=(e,t,o)=>n=>n[e]?{on:!0,value:"Sim",icon:t}:{on:!1,value:"Não",icon:o},ja={auto:"Auto",leve:"Baixa",low:"Média",high:"Alta"},Fa=e=>ja[e]??e[0].toUpperCase()+e.slice(1),Lt=[{do:"toggleSound",name:"Som",show:Be("sound","sound","muted")},{do:"turnSky",name:"Céu",choice:!0,show:e=>({value:Ge[e.sky]??Ge.ciclo,icon:e.sky==="noite"?"moon":"sun"})},{do:"turnRain",name:"Chuva",choice:!0,show:e=>({value:Ge[e.rain]??Ge.passa,icon:"rain"})},{do:"quality",name:"Imagem",choice:!0,show:e=>({value:Fa(e.quality||"auto"),icon:"gauge"})},{do:"toggleAssist",name:"Câmera segue",label:"A câmera segue você",show:Be("assist","auto","manual")},{do:"toggleHaptics",name:"Vibrar",label:"Vibrar",only:["touch","controller"],able:(e,t)=>t==="touch"?e.pulse:e.rumble,show:Be("haptics","pulse","still")},{do:"fullscreen",name:"Tela cheia",only:["keys","controller"],able:e=>e.fullscreen,show:Be("fullscreen","full","full")},{do:"toggleMusic",name:"Radio",label:"Radio",show:Be("music","radio","quiet")}],Tn=(e,t)=>(e.label||e.name)+("on"in t&&!e.choice?"":": "+t.value),Dn=(e,t,o={})=>(!e.only||e.only.includes(t))&&(!e.able||!!e.able(o,t));function _a(e,t,o={},n="keys"){const a=e.show(t),d=e.choice?"choice":"switch",h=Dn(e,n,o)?"":" hidden",i="on"in a?` aria-pressed="${a.on}"`:"";return`<button data-do="${e.do}" type="button" class="${d}"${i} aria-label="${Tn(e,a)}"${h}>${Me(a.icon)}<span>${e.name}</span><b>${a.value}</b></button>`}function Oa({signup:e=!1,state:t={},device:o={},mode:n="keys"}={}){return`
        <div class="page">
        <header>
          <h2 id="pause-title">Ajustes</h2>
          ${yt("resume","Voltar","play","Esc")}
        </header>
        <div class="actions" role="group" aria-label="Menu">
          ${Ne("entry","Account","swatch")}
          ${Ne("crowd","Multiplayer","people")}
          ${yt("board","Leaderboard","trophy","Tab")}
          ${Ne("map","Map","map")}
          ${Ne("controls","Controles","keys")}${Ne("songs","Músicas","radio")}
          ${yt("reset","Recomeçar","reset","R")}
        </div>
        <div class="actions make">
          <button data-do="maker" type="button" hidden>${Me("brick")}<span>Voltar a montar</span></button>
          <button data-do="leaveCourse" type="button" hidden>${Me("exit")}<span>Sair do percurso</span></button>
          <button data-do="ownCourse" type="button" hidden>${Me("course")}<span>Seu percurso</span></button>
        </div>
        <div class="settings" role="group" aria-label="Ajustes">
          ${Lt.map(a=>_a(a,t,o,n)).join(`
          `)}
        </div>
        </div>
        ${po(e)}`}function Ia(e,t){let o=[];function n(){for(const a of o){const d=e.open?e:a.home;a.node.parentNode!==d&&(a.back(),d.append(a.node))}}return{place:n,keep(a,d=()=>!1,{home:h=t,pad:i=!0}={}){if(!a){o=[];return}o=o.filter(r=>r.node!==a).concat({node:a,back:d,home:h,pad:i}),n()},back:()=>!!e.open&&o.reduce((a,d)=>d.back()||a,!1),buttons:()=>o.filter(a=>a.pad&&e.contains(a.node)).flatMap(a=>[...a.node.matches?.("button")?[a.node]:[],...a.node.querySelectorAll("button")]).filter(a=>!a.closest?.("[data-nopad]"))}}const bt=(e,t)=>`
  <button data-hold="${e}" type="button" aria-label="${t}">
    ${St}${Me(e)}
  </button>`;function Na(e){return`
    <div class="play">
      <div class="cue">
        <div class="keys">
          <span>${de("WASD")} Move</span>
          <span>${de("Shift")} Sprint</span>
          <span>${de("E")} Hold to swing</span>
          <span>${de("J")} Golpe</span>
          <span>${de("K")} Especial</span>
          <span>${de("Y")} Roupa</span>
          <span>${de("Space")} Jump</span>
          <span>${de("Q")} Dive</span>
          <span class="roomy">${de("F")} Face checkpoint</span>
          <span class="menu-key">${de("Esc")} Menu</span>
        </div>
        <div class="gamepad">
          <span>${de("X")} Golpe</span>
          <span>${de("RB")} Especial</span>
          <span>${de("A")} Jump</span>
          <span>${de("RT")} Hold to swing</span>
          <span class="menu-key">${de("Menu")} <i>pra</i> Recomeçar</span>
        </div>
      </div>
      <div class="pad">
        <div class="stick" aria-hidden="true">${St}<i></i></div>
        ${bt("jump","Pular")}${bt("dive","Mergulhar")}${bt("grip","Segure e arraste pra balançar")}
      </div>
      <output></output>
    </div>
    <div class="corner" role="group" aria-label="Jogo">
      <button class="pause" type="button" data-nopad data-do="togglePause" aria-label="Pausar" title="Pausar (Esc)"
              aria-keyshortcuts="P Escape" aria-haspopup="dialog">${St}${Me("pause")}</button>
    </div>
    <dialog class="card" aria-labelledby="pause-title">
      <article>${Oa(e)}
      </article>
      <article class="race" tabindex="-1" hidden></article>
      <article class="panel" tabindex="-1" hidden></article>
      <article class="atlas" tabindex="-1" aria-labelledby="atlas-title" hidden></article>
    </dialog>`}function Ba(e,t,o,n=!1){const a=document.createElement("div");a.className="ink-controls";const d=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),h=()=>({...t,fullscreen:d()});let i=()=>!1;const r={pulse:n,fullscreen:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),get rumble(){return!!i()}},g=matchMedia("(pointer: coarse)").matches?"touch":"keys";a.innerHTML=Na({signup:!1,state:h(),device:r,mode:g});const c=_=>a.querySelector(_),l=c("dialog"),s=c(".pad"),f=c(".cue"),u=Ia(l,document.body),{keep:p,place:x}=u,y=c(".corner");function m(_){y.insertBefore(_,y.querySelector(".pause"))}const v=c("output"),A=c(".stick"),z=c(".stick i"),R=c('[data-hold="grip"] svg:last-child'),C=c(".settings"),b=c('.settings [data-do="fullscreen"]'),k=Lt.map(_=>[_,c('.settings [data-do="'+_.do+'"]')]);let E=g,$=t.sound,I=t.music,O=t.hide,j,q=!1,S=!1;const M=()=>{v.textContent=t.boundary?"Fim da cidade · Volte":""};a.classList.add(E),document.body.append(a);function T(){const _=h();for(const[W,ie]of k){const Q=W.show(_);"on"in Q&&ie.setAttribute("aria-pressed",String(Q.on)),ie.setAttribute("aria-label",Tn(W,Q));const ge=ie.querySelector("b");ge.textContent!==Q.value&&(ge.textContent=Q.value),ie.dataset.icon!==Q.icon&&(ie.querySelector("svg").outerHTML=Me(Q.icon),ie.dataset.icon=Q.icon)}}const D=T,P=c(".actions"),N=c('.actions [data-do="board"]'),F=c("article"),ne=c("article.race"),U=c("article.atlas"),oe=Object.fromEntries([...a.querySelectorAll(".actions [data-panel]")].map(_=>[_.dataset.panel,_])),fe=oe.entry,G=c("article.panel"),te={};let H="menu",le="entry";function J(){te.entry&&(fe.querySelector(".swatch").style.background=te.entry.swatch?.()||"")}function X(_,W="entry"){te[W]=_||null,oe[W]&&(oe[W].hidden=!_,_&&W==="entry"&&J(),me())}function ae(_="menu",W="entry"){te[W]&&(H=_,le=W,G.replaceChildren(),G.dataset.page=W,be("panel"),te[W].open(G,se,_,()=>o("togglePause")),G.contains(document.activeElement)||G.focus({preventScroll:!0}))}function se(){return!l.open||G.hidden?!1:(H==="race"?be("race"):be("menu",oe[le]||N),H="menu",J(),!0)}function Le(){return l.open?u.back()?!0:G.hidden||H==="play"?!1:se():!1}let Ee=null;function me(){N.hidden=!t.board,P.dataset.n=[...P.children].filter(W=>!W.hidden).length;for(const[W,ie]of k)ie.hidden=!Dn(W,E,r);const _=k.filter(([,W])=>!W.hidden).length;C.dataset.n=_,C.style.setProperty("--n",_)}me();function be(_,W=N){l.classList.toggle("card",_==="menu"),l.dataset.page=_,ne.hidden=_!=="race",G.hidden=_!=="panel",U.hidden=_!=="atlas",F.hidden=_!=="menu",_==="menu"&&l.open&&W.focus()}e(document,"fullscreenchange",D),e(document,"webkitfullscreenchange",D),D();async function dt(){if(b.hidden)return;const _=document,W=_.documentElement;try{_.fullscreenElement||_.webkitFullscreenElement?await(_.exitFullscreen||_.webkitExitFullscreen).call(_):await(W.requestFullscreen||W.webkitRequestFullscreen).call(W)}catch{D()}}e(a,"click",_=>{if(_.target===l)o("togglePause");else{const W=_.target.closest(".actions [data-panel]");if(W)return ae("menu",W.dataset.panel);const ie=_.target.closest("[data-do]"),Q=ie?.dataset.do;Q&&o(Q,_)}}),e(l,"cancel",_=>{_.preventDefault(),o("togglePause",_)});function Ke(){c(".play").hidden=t.hide||t.paused,y.hidden=t.hide,q!==t.summit&&(q=t.summit,q&&!S&&!t.hide&&!t.paused&&(f.hidden=!1,f.classList.remove("done"),S=!0)),t.hide||t.paused?f.hidden=!0:O&&(f.hidden=!1,f.classList.remove("done")),O=t.hide,l.open!==t.paused&&(t.paused?(me(),J(),l.showModal(),x()):(l.close(),a.contains(document.activeElement)&&document.activeElement.blur(),be("menu"),x())),N.hidden===t.board&&me(),t.paused;const{sound:_}=t,W=I;if(I=t.music,T(),j&&(t.boundary||t.paused||t.hide)&&(clearTimeout(j),j=null),j||M(),$!==_||W!==I){const ie=$!==_?"Som "+(_?"ligado":"desligado"):"Música "+(I?"ligada":"desligada");$=_,w(ie)}}function w(_,W=1300){if(t.paused||t.hide||t.boundary)return()=>{};f.hidden=!0,v.textContent=_,clearTimeout(j);const ie=j=setTimeout(()=>{j=null,M()},W);return()=>{j===ie&&(clearTimeout(j),j=null,M())}}function L(_){if(E!==_){if(E==="touch"&&s.querySelector(".down,.moving"))return;a.classList.replace(E,_),E=_,me(),E==="controller"&&!t.paused&&!t.hide&&(f.hidden=!1,f.classList.remove("done"))}E!=="controller"&&f.classList.add("done")}function B(){E==="controller"&&L(g)}function ee(_){if(!ne.hidden)return Ee?.(_);const W=!G.hidden&&te[le]?.navigate;if(W&&W(_)!==!1)return;const Q=[...(G.hidden?F:G).querySelectorAll("button,a[data-pad]")].filter(he=>he.getClientRects().length&&getComputedStyle(he).visibility==="visible");if(!Q.length)return;const ge=Math.max(0,Q.indexOf(document.activeElement));if(!_)return Q[ge].click();if(Math.abs(_)===1){Q[(ge+_+Q.length)%Q.length].focus();return}const Ot=he=>{const Ce=he.getBoundingClientRect();return{b:he,x:Ce.left+Ce.width/2,y:Ce.top+Ce.height/2}},ht=Ot(Q[ge]),It=Math.sign(_),pt=Q.filter(he=>he!==Q[ge]).map(Ot);if(!pt.length)return;const Nt=pt.filter(he=>(he.y-ht.y)*It>8),Bt=Nt.length?Nt:pt,Wt=Bt.map(he=>he.y),Ln=It>0?Math.min(...Wt):Math.max(...Wt),Ut=Bt.filter(he=>Math.abs(he.y-Ln)<=12);Ut.sort((he,Ce)=>Math.abs(he.x-ht.x)-Math.abs(Ce.x-ht.x)),Ut[0].b.focus()}function V(_,W,ie,Q,ge){if(_===void 0){A.classList.remove("moving","run"),A.style.transform=z.style.transform="";return}A.classList.add("moving"),A.classList.toggle("run",ge),A.style.transform="translate("+_+"px,"+W+"px)",z.style.transform="translate("+ie+"px,"+Q+"px)"}function Z(_,W){R.style.transform="translate("+_*16+"px,"+W*16+"px)"}function Y(_,W){c('[data-hold="'+_+'"]').classList.toggle("down",W)}function ve(){clearTimeout(j),l.open&&l.close(),a.remove()}Ke();function Se(_,W){const ie=c('.settings [data-do="'+_+'"] span');ie&&(ie.textContent=W);const Q=Lt.find(ge=>ge.do===_);Q&&(Q.name=Q.label=W),T()}return{pad:s,update:Ke,say:w,rename:Se,fullscreen:dt,activity:L,stick:V,aim:Z,press:Y,navigate:ee,unplug:B,dispose:ve,view:be,offer:X,openPanel:ae,back:Le,home:se,keep:p,dock:m,get card(){return l.open&&!F.hidden},raceCard:ne,atlasCard:U,set raceKeys(_){Ee=_},set rumbles(_){i=_,me()},get page(){return l.open&&!G.hidden?le:null},get viewing(){return l.open?F.hidden?ne.hidden?G.hidden?"atlas":"panel":"race":"menu":null},get device(){return E==="controller"?"gamepad":E==="touch"?"touch":"keyboard"}}}const Wa=30,Ua=14,Ct=(e,t,o)=>Math.hypot(t-e.x,o-e.y)-e.r;function Za(e,t,o){let n=Wa,a=null;for(const d of e){const h=Ct(d,t,o);h<n&&(n=h,a=d)}return a}function Ka(e,t,o,n,a=!1){if(t.role==="grip"&&!a)return t;let d=Ua,h=t;for(const i of e){if(i===t)continue;const r=Ct(i,o,n);r<d&&r<Ct(t,o,n)&&(d=r,h=i)}return h}function Ga({floor:e=160,ratio:t=4,memory:o=120}={}){const n=[];let a=null,d=null;function h(i,r,g){n.push({time:g,speed:i/r})}return{take(i,r,g){const c=Math.hypot(i,r),l=a===null?o:Math.min(o,Math.max(1,g-a));for(a=g;n.length&&g-n[0].time>o;)n.shift();let s=0;for(const u of n)s=Math.max(s,u.speed);const f=d;return d=null,f&&g-f.time<=o&&i*f.dx+r*f.dy>0&&c*t>=f.size?(h(f.size,f.gap,f.time),h(c,l,g),{dx:f.dx+i,dy:f.dy+r}):c<=e||c<=t*s*l?(h(c,l,g),{dx:i,dy:r}):(d={dx:i,dy:r,size:c,gap:l,time:g},null)},reset(){n.length=0,a=d=null}}}const Ha=22,Va=.82,Xa=.6,ln='input,textarea,[contenteditable]:not([contenteditable="false"])';function Ya(e,t,o,n,a,d,h=()=>{},i=null){const r=new Map,g=[...a.pad.querySelectorAll("[data-hold]")],c=g.find(w=>w.dataset.hold==="grip");let l,s,f,u=0,p=0,x=!1,y=0,m=0,v=0;const A=.7;let z=!1,R=0,C=null,b=0,k=0,E=0;const $=[],I=12,O=2;let j=0,q=0,S=!1,M=!1,T=-1/0,D;const P=()=>document.pointerLockElement===t,N=Ga();function F(w){if(!(P()||!t.requestPointerLock||o.paused)){D={x:w.clientX,y:w.clientY};try{t.requestPointerLock()?.catch(()=>{})}catch{}}}function ne(){if(!o.paused){M=!1;return}P()&&(M=!0,S=!1,document.exitPointerLock())}e(document,"pointerlockchange",()=>{if(N.reset(),P()){if(o.paused)return document.exitPointerLock();S=!0;for(const w of r.values())w.role==="mouse"&&me(w)}else S&&(S=!1,M=!0,T=performance.now(),o.paused||d("togglePause"))}),e(window,"mousemove",w=>{if(!P()||o.paused||!(w.movementX||w.movementY))return;if(D){const{x:B,y:ee}=D,V=B+w.movementX,Z=ee+w.movementY,Y=Math.hypot(V,Z)<2,ve=!S&&Math.hypot(V-innerWidth/2,Z-innerHeight/2)<2;if((Y||ve)&&Math.hypot(w.movementX,w.movementY)>4)return;D=null}const L=N.take(w.movementX,w.movementY,w.timeStamp??performance.now());L&&(y-=L.dx*.0026,m+=L.dy*.00225)});const U=w=>w.preventDefault();t.classList.add("play-surface");const oe=(w,L)=>!!(w.target?.nodeType===1?w.target:w.target?.parentElement)?.closest?.(L?ln+",a[href]":ln);e(document,"contextmenu",w=>{oe(w,!0)||U(w)}),e(document,"selectstart",w=>{oe(w)||U(w)}),e(document,"dragstart",w=>{oe(w)||U(w)});for(const w of[t,...g])e(w,"touchstart",U,{passive:!1});e(t,"mousedown",w=>{w.button===1&&(U(w),!o.paused&&(d("face"),a.activity("keys")))}),e(t,"auxclick",w=>{w.button===1&&U(w)}),e(t,"wheel",w=>{if(o.paused)return;U(w);const L=w.deltaY*(w.deltaMode===1?16:w.deltaMode===2?innerHeight:1);v+=Math.max(-2,Math.min(2,L*(w.ctrlKey?.038:.0075)))},{passive:!1});function fe(w,L){const B=document.querySelector(".ink-route:not([hidden]) .tip:not(.past)")?.getBoundingClientRect();return!!B?.width&&Math.abs(w-(B.left+B.right)/2)<=Math.max(B.width,56)/2&&Math.abs(L-(B.top+B.bottom)/2)<=Math.max(B.height,56)/2}let G=null;function te(w,L){const B=document.querySelector(".ink-route:not([hidden]) .map:not([hidden])");if(!B)return!1;const ee=performance.now();if(G?.map!==B||ee-G.at>1e3){const V=B.getBoundingClientRect();G={map:B,at:ee,x:(V.left+V.right)/2,y:(V.top+V.bottom)/2,r:V.width/2}}return G.r>0&&Math.hypot(w-G.x,L-G.y)<=Math.max(G.r,28)+4}e(t,"mousemove",w=>{P()||t.classList.toggle("on-map",!o.paused&&te(w.clientX,w.clientY))});function H(){const w=[];for(const L of g){const B=L.getBoundingClientRect();B.width&&w.push({role:L.dataset.hold,button:L,x:(B.left+B.right)/2,y:(B.top+B.bottom)/2,r:B.width/2})}return w}function le(w,L){const B=w===s;if(J(w),n[w.role].set(w.id,!1),a.press(w.role,!1),w===s){s=null,b=k=E=0,c.classList.remove("thrown"),a.aim(0,0);for(let ee=0;ee<$.length;ee+=2)j+=$[ee],q+=$[ee+1];$.length=0}w.role=L.role,L.role==="grip"&&(s=w,w.sliding=!0,w.calm=0,w.ox=w.sx=w.x,w.oy=w.sy=w.y),B&&L.role==="jump"?w.late=O:n[L.role].set(w.id,!0),a.press(L.role,!0),h(L.role)}function J(w){w.late&&(w.late=0,n[w.role].set(w.id,!0))}function X(w){const L=w.pointerType==="touch",B=w.pointerId;if(o.paused||r.has(B)||!L&&(w.button===1||w.button>2))return;const ee=L?H():null,V=(L?Za(ee,w.clientX,w.clientY)?.button:w.target.closest("[data-hold]"))??t,Z={target:V,id:B,x:w.clientX,y:w.clientY,ox:w.clientX,oy:w.clientY,at:performance.now()};let Y=V.dataset.hold;if(L&&Y==="grip"&&i?.on&&(Z.unlatch=!0,Y=void 0),!(w.pointerType==="mouse"&&(P()||Y))){if(!Y&&!Z.unlatch&&(L||w.button===0)&&te(Z.x,Z.y))Z.role="map";else if(Y){if(Y==="grip"){if(s)return;s=Z}Z.role=Y,L&&(Z.buttons=ee),n[Y].set(B,!0),a.press(Y,!0),L&&h(Y)}else if(!L)Z.role="mouse",t.classList.add("looking");else if(!Z.unlatch&&fe(Z.x,Z.y))Z.role="tip";else if(!Z.unlatch&&!l&&Z.x<innerWidth*.47&&Z.y>innerHeight*.53)l=Z,Z.role="walk",z=!1,R=0,a.stick(Z.x,Z.y,0,0,!1);else{if(f)return;se(Z)}Z.touch=L,U(w),r.set(B,Z),w.isTrusted&&V.setPointerCapture(B),a.activity(L||Y?"touch":"keys"),w.pointerType==="mouse"&&w.button===0&&Z.role!=="map"&&F(w)}}const ae=w=>Math.hypot(w.x-w.ox,w.y-w.oy)<=Ha;function se(w){w.role="orbit";for(const L of r.values())L!==w&&L.role==="orbit"&&(f=[L,w])}function Le(w){const L=w.x-w.ox,B=w.y-w.oy,ee=Math.hypot(L,B),V=w===l,Z=V?4:9,Y=V?46:44,ve=Math.min(1,Math.max(0,(ee-Z)/(Y-Z))),Se=ve/Math.max(1,ee);if(V)ee>Y+8&&(w.ox=w.x-L*(Y+8)/ee,w.oy=w.y-B*(Y+8)/ee),z=ve>(z?.8:.91),z||(R=0,x=!1),u=L*Se,p=-B*Se,C=[w.ox,w.oy,u*Y,-p*Y],a.stick(...C,x);else{b=L*Se*ve,k=B*Se*ve;const _=Math.abs(L)>Math.abs(B)*1.5?Math.sign(L):0;_&&ve>Va?E=_:(ve<Xa||_!==E)&&(E=0),c.classList.toggle("thrown",!!E),a.aim(L*Se,B*Se)}}function Ee(w){const L=r.get(w.pointerId);if(!L)return;const B=L.x,ee=L.y;if(L.x=w.clientX,L.y=w.clientY,L.buttons){const V=L.buttons.find(Y=>Y.role===L.role);L.sliding&&(L.ox=L.x,L.oy=L.y);const Z=Ka(L.buttons,V,L.x,L.y,L.sliding);if(Z!==V&&!(Z.role==="grip"&&s))return le(L,Z)}if(L===l||L===s)return Le(L);if(L.role==="tip"||L.role==="map"){if(f||ae(L))return;w.pointerType==="mouse"?(L.role="mouse",t.classList.add("looking")):se(L)}if(L.role==="orbit"&&f){const V=L===f[0]?f[1]:f[0],Z=(Y,ve)=>Math.hypot(V.x-Y,V.y-ve);v+=(Z(B,ee)-Z(L.x,L.y))*.018}else if(L.role==="mouse"||L.role==="orbit"){const V=L.role==="mouse";if(V&&P())return;if(V&&!w.buttons)return be(w);y-=(L.x-B)*(V?.0026:.008),m+=(L.y-ee)*(V?.00225:.0056)}}function me(w){r.delete(w.id),w.target.hasPointerCapture(w.id)&&w.target.releasePointerCapture(w.id),w===l?(l=null,u=p=0,x=z=!1,R=0,C=null,a.stick()):w.role==="mouse"?t.classList.remove("looking"):w.role==="orbit"?f=null:w.role!=="tip"&&w.role!=="map"&&(w===s&&(s=null,b=k=E=0,c.classList.remove("thrown"),a.aim(0,0)),J(w),n[w.role].set(w.id,!1),a.press(w.role,!1))}function be(w){const L=r.get(w.pointerId);if(!L)return;const B=w.type==="pointerup"&&L.touch&&performance.now()-L.at<260&&ae(L);me(L),B&&(L.unlatch||L.role==="grip")&&i?.turn(!L.unlatch),L.role==="tip"&&w.type==="pointerup"&&ae(L)&&d("face"),L.role==="map"&&w.type==="pointerup"&&ae(L)&&d("map",w)}e(t,"pointerdown",X),e(a.pad,"pointerdown",X),e(a.pad,"click",w=>{const L=w.target.closest("[data-hold]")?.dataset.hold;w.detail!==0||!L||o.paused||(n[L].set("click",!0),n[L].set("click",!1))}),e(window,"pointermove",Ee),e(window,"pointerup",be),e(window,"pointercancel",be),e(window,"lostpointercapture",be);function dt(w){for(const Y of r.values())Y.late&&--Y.late===0&&n[Y.role].set(Y.id,!0);z&&!x&&(R+=w)>=A&&(x=!0,C&&a.stick(...C,!0)),s?.sliding&&(Math.hypot(s.x-s.sx,s.y-s.sy)>3?s.calm=0:++s.calm>=6&&(s.sliding=!1),s.sx=s.x,s.sy=s.y);const L=-b*2.75*w,B=k*1.6*w;s?($.push(L,B),$.length>I*2&&$.splice(0,2)):$.length=0;const ee=Math.abs(j)<.001?j:j*.3,V=Math.abs(q)<.001?q:q*.3;j-=ee,q-=V;const Z={dx:y+L-ee,dy:m+B-V,zoom:v,pointer:{dx:y,dy:m}};return P()&&(Z.locked=!0),y=m=v=0,Z}function Ke(){for(const w of r.values())me(w);y=m=v=j=q=0,$.length=0,N.reset()}return{look:dt,reset:Ke,get x(){return u},get y(){return p},get run(){return x},get whip(){return E},get aiming(){return!!s},lock:F,pauseChanged:ne,get restore(){return M},get justExited(){return performance.now()-T<180},dispose(){P()&&document.exitPointerLock(),t.classList.remove("play-surface")}}}const cn=1,fn=2,Ja=4,Qa=8,es=16,ts=32,ns=64,os=128,as=256,ss=512,rs=1024,is=2048,un=4096,dn=8192,hn=16384,pn=32768;function ls(e,t,o,n,a,d=()=>!1){let h,i,r=0,g=0,c="",l=null;const s={x:0,y:0,run:!1,dx:0,dy:0,zoom:0,reset:y,dispose:m,rumble:p,feel:x,haptic:u,get index(){return h},yield:m};function f(){if(h===void 0)return null;const R=navigator.getGamepads?.()[h],C=R?.connected&&R.vibrationActuator;return C?.playEffect?C:null}function u(){return!!f()}function p(R=0,C=0,b=60){if(t.haptics===!1||n.device!=="gamepad")return;const k=f();if(k)try{k.playEffect("dual-rumble",{startDelay:0,duration:b,weakMagnitude:Math.max(0,Math.min(1,C)),strongMagnitude:Math.max(0,Math.min(1,R))})?.catch?.(()=>{})}catch{}}function x(R){if(!R)return;const{mode:C,move:b,impact:k}=R;if(b!==l&&(b==="corner"?p(.45,.55,95):b==="launch"?p(.3,.5,70):(b==="zip"||b==="point")&&p(.18,.45,55)),C!==c){if(C==="swing")p(.18,.45,55);else if(C==="land"&&k>8){const E=Math.min(1,(k-8)/22);p(.25+.55*E,.15+.3*E,75)}}c=C,l=b}function y(){g|=r,r=0,s.x=s.y=s.dx=s.dy=s.zoom=0,s.run=!1,c="",l=null}function m(){if(h!==void 0){cancelAnimationFrame(i);for(const R in o)o[R].set("pad",!1);h=void 0,y(),g=0,n.unplug()}}function v(R,C,b){const k=Math.hypot(R,C);return k<b?0:Math.min(1,(k-b)/(1-b))/k}function A(){const R=navigator.getGamepads()[h];if(!R?.connected)return m();if(i=requestAnimationFrame(A),!document.hasFocus())return;let C=0;for(let q=0;q<16;q++){const S=R.buttons[q];(S?.pressed||S?.value>.3)&&(C|=1<<q)}g&=C,C&=~g;const b=C&~r;r=C;const[k,E,$,I]=R.axes,O=v(k,E,.16),j=v($,I,.14);if((O||j||b)&&n.activity("controller"),b&ss)return a("togglePause");if(b&as)return a("reset");if(b&Qa)return a("map");if(t.paused){b&fn?a("togglePause"):b&cn?n.navigate(0):b&un?n.navigate(-2):b&dn?n.navigate(2):b&hn?n.navigate(-1):b&pn&&n.navigate(1);return}b&hn&&a("suitBack"),b&pn&&a("suit"),b&rs&&a("hero"),b&is&&a("face"),s.x=k*O,s.y=-E*O,s.dx=-$*j*2.8,s.dy=I*j*1.6,s.zoom=(!!(C&un)-!!(C&dn))*4,s.run=!!(C&ns),o.grip.set("pad",C&os),o.jump.set("pad",C&cn),o.dive.set("pad",C&fn),o.hit?.set("pad",C&Ja),o.cord?.set("pad",C&(es|ts))}const z=R=>{h!==void 0||R.mapping!=="standard"||R.axes.length<4||d(R)||(h=R.index,i=requestAnimationFrame(A))};e(window,"gamepadconnected",R=>z(R.gamepad));for(const R of navigator.getGamepads?.()??[])R?.connected&&z(R);return e(window,"gamepaddisconnected",R=>{R.gamepad.index===h&&m()}),s}function cs(e,t,o){const[n,a]=e.north,d=t-e.x,h=o-e.z;return[e.width/2+(h*n-d*a)*e.s,e.height/2-(d*n+h*a)*e.s]}function ft(e,t,o){const[n,a]=e.north,d=(t-e.width/2)/e.s,h=(e.height/2-o)/e.s;return[e.x-d*a+h*n,e.z+d*n+h*a]}function Js(e){const[t,o]=e.north,n=e.s;return[-o*n,-t*n,t*n,-o*n,e.width/2+(e.x*o-e.z*t)*n,e.height/2+(e.x*t+e.z*o)*n]}function fs([e,t,o,n],[a,d]){const h=o-e,i=n-t;return[h*Math.abs(d)+i*Math.abs(a),h*Math.abs(a)+i*Math.abs(d)]}function Qs(e,t,o,n,a=12){const[d,h]=fs(e,t);return Math.max(1e-6,Math.min((o-2*a)/Math.max(1,d),(n-2*a)/Math.max(1,h)))}function er(e,t,[o,n]){const a=Math.min(n,Math.max(o,e.s)),[d,h]=e.north,i=[[t[0],t[1]],[t[2],t[1]],[t[0],t[3]],[t[2],t[3]]],r=i.map(([f,u])=>u*d-f*h),g=i.map(([f,u])=>f*d+u*h),c=(f,u,p,x)=>Math.min(Math.max(u+x,p-x),Math.max(Math.min(u+x,p-x),f)),l=c(e.z*d-e.x*h,Math.min(...r),Math.max(...r),e.width/2/a),s=c(e.x*d+e.z*h,Math.min(...g),Math.max(...g),e.height/2/a);return{...e,s:a,x:s*d-l*h,z:l*d+s*h}}function tr(e,t,o,n,a){const[d,h]=ft(e,o,n),i=Math.min(a[1],Math.max(a[0],e.s*t)),r={...e,s:i},[g,c]=ft(r,o,n);return{...r,x:e.x+d-g,z:e.z+h-c}}function nr(e,t,o,n,a){const[d,h]=ft(e,t,o),[i,r]=ft(e,n,a);return{...e,x:e.x+d-i,z:e.z+h-r}}const or=e=>e.map(([t,o,n,a,d])=>({name:t,x:o,z:n,kind:a,rank:d})),us=[0,0,.12,.35],kt=[.9,1.5];function ar(e,t,o,{taken:n=[],pad:a=4,player:d=null}={}){const h=[],i=n.slice(),r=e.map((g,c)=>[g,c]).sort((g,c)=>g[0].rank-c[0].rank||g[1]-c[1]);for(const[g]of r){const c=us[g.rank]??0;if(t.s<c)continue;let l=c?Math.min(1,(t.s-c)/(c/3)):1;if(g.kind==="area"&&(l*=Math.min(1,Math.max(0,(kt[1]-t.s)/(kt[1]-kt[0])))),l<=0)continue;const[s,f]=cs(t,g.x,g.z),[u,p]=o(g),x=d&&Math.hypot(s-d[0],f-d[1])<13,y=x?Math.max(8,d[0]-s+20):8,m=x?Math.max(8,s-d[0]+20):8,v=g.kind==="sight"?[["right",0,[x?s+y-3:s-6,f-p/2,s+y+1+u,f+p/2],y],["left",0,[s-m-1-u,f-p/2,x?s-m+3:s+6,f+p/2],m]]:[0,1,-1].map(k=>["centre",k*(p+12),[s-u/2,f-p/2+k*(p+12),s+u/2,f+p/2+k*(p+12)],0]);let A=null;for(const k of v){const E=k[2];if(E[0]<0||E[2]>t.width||E[1]<0||E[3]>t.height)continue;const $=i.findIndex(I=>E[0]-a<I[2]&&E[2]+a>I[0]&&E[1]-a<I[3]&&E[3]+a>I[1]);if($===-1){A=k;break}if(g.kind!=="sight"&&$>=n.length)break}if(!A)continue;const[z,R,C,b]=A;i.push(C),h.push({label:g,x:s,y:f,box:C,fade:l,side:z,dy:R,gap:b})}return h}function sr(e,t=90){const o=t/e;return[10,20,50,100,200,500,1e3,2e3,5e3,1e4].reduce((a,d)=>Math.abs(Math.log(d/o))<Math.abs(Math.log(a/o))?d:a)}const Rn="KeyN",rr=Rn.replace(/^Key/,""),ir=e=>e?"Parar a corrida e ir":"Ir pra cá";function lr(e,t,o){if(!e)return"Só pra olhar";const n=t?"um lugar pra parar a corrida e ir":"um lugar pra marcar ou ir";return o==="touch"?"Toque em "+n+" · arraste · dois dedos aproximam":o==="gamepad"?"B fecha":"Clique em "+n+" · arraste · a roda aproxima"}function cr({showing:e=!1,from:t=null,paused:o=!1,viewing:n=null,finished:a=!1,able:d=!0}){return e?{close:t==="play"||!t?"play":t}:!d||a||o&&n!=="menu"?null:{open:o?"menu":"play"}}const tt=250;function fr(e,[t,o,n,a],d){if(!e)return new Float32Array;const h=[],i=Math.ceil((n-t)/d),r=Math.ceil((a-o)/d);let g=new Map;for(let c=0;c<r;c++){const l=o+c*d,s=new Map;let f=-1;for(let u=0;u<=i;u++){const p=u<i&&e(t+(u+.5)*d,l+d/2);if(p&&f<0)f=u;else if(!p&&f>=0){const x=f+","+u,y=g.get(x);if(y)y[3]=l+d,s.set(x,y);else{const m=[t+f*d,l,t+u*d,l+d];h.push(m),s.set(x,m)}f=-1}}g=s}return new Float32Array(h.flat())}function ur(e,[t,o,n,a],d=1e5){return e.map((h,i)=>i%4===0&&h<=t+1?t-d:i%4===1&&h<=o+1?o-d:i%4===2&&h>=n-1?n+d:i%4===3&&h>=a-1?a+d:h)}function dr(e,[t,o,n,a]){const d=Math.max(1,Math.ceil((n-t)/tt)),h=Math.max(1,Math.ceil((a-o)/tt)),i=e.length/6,r=new Int32Array(i),g=new Int32Array(d*h+1);for(let s=0;s<i;s++){const f=Math.min(d-1,Math.max(0,Math.floor((e[s*6]-t)/tt))),u=Math.min(h-1,Math.max(0,Math.floor((e[s*6+1]-o)/tt)));r[s]=u*d+f,g[r[s]+1]++}for(let s=1;s<g.length;s++)g[s]+=g[s-1];const c=new Int32Array(i),l=g.slice(0,-1);for(let s=0;s<i;s++)c[l[r[s]]++]=s;return{x0:t,z0:o,cols:d,rows:h,start:g,order:c,paths:[]}}const ds={KeyP:"togglePause",Escape:"togglePause",Slash:"togglePause",KeyR:"reset",KeyV:"reset",KeyF:"face",KeyT:"face",KeyH:"hide",KeyM:"toggleMusic",KeyU:"openRadio",KeyG:"dance",KeyB:"robots",KeyY:"suit",Digit1:"suit1",Digit2:"suit2",Digit3:"suit3",Digit4:"suit4",Digit5:"suit5",Digit0:"duo",KeyO:"menu",Digit5:"hero1",Digit6:"hero2",Digit7:"hero3",Digit8:"hero4",Digit9:"hero5",Comma:"mascara",KeyL:"turnSky",KeyI:"turnRain",[Rn]:"map"},nt={KeyE:"grip",KeyJ:"hit",KeyX:"hit",KeyK:"cord",KeyZ:"cord",Space:"jump",KeyQ:"dive",ControlLeft:"dive",ControlRight:"dive"},hs=new Set(["KeyW","KeyA","KeyS","KeyD","KeyC","ShiftLeft","ShiftRight","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]);function We(){const e=new Set;let t=!1,o=0;return{set(n,a){const d=e.size>0;a?e.add(n):e.delete(n),d!==e.size>0&&o++},tick(){return o&&(o--,t=!t),t},get value(){return t},reset(){e.clear(),t=!1,o=0}}}function hr(e,t){const o=new AbortController;function n(b,k,E,$){b.addEventListener(k,E,{signal:o.signal,...$})}const a={paused:!1,sound:!1,music:!1,night:!1,hide:!1,boundary:!1,summit:!1,board:!1,quality:"auto",assist:!1,haptics:!1,multiplayer:!1,sky:"ciclo",rain:"passa"};a.sound=!!t.sound?.on,a.music=!!t.sound?.music,a.assist=!!t.assist?.on,a.haptics=!!t.haptics?.on,a.multiplayer=!!t.multiplayer?.on;const d=new Set,h=We(),i=We(),r=We(),g=We(),c=We();let l=!1;const s={jump:h,grip:i,dive:r,hit:g,cord:c},f=Ba(n,a,x,!!t.haptics?.able),u=Ya(n,e,a,s,f,x,b=>t.haptics?.tap(b)),p=ls(n,a,s,f,x,b=>!!t.reserved?.(b));f.rumbles=p.haptic;function x(b,k){if(t.desvia?.(b))return;if(b==="hide")return A({hide:!a.hide});if(b==="fullscreen")return f.fullscreen();if(b==="togglePause"&&f.back()||k?.type==="cancel"&&u.justExited)return;const E=a.paused&&u.restore&&k?.pointerType==="mouse";t[b==="resume"?"togglePause":b]?.(),E&&!a.paused&&u.lock(k)}function y(b){const{code:k}=b;if(b.type==="keyup"){d.delete(k),s[nt[k]]?.set(k,!1);return}const E=b.isComposing||b.target.isContentEditable||b.target.matches?.("textarea, input, select");if(k==="Tab"&&!b.shiftKey&&!b.ctrlKey&&!b.metaKey&&!b.altKey&&!E){b.preventDefault(),v(),b.repeat||x("leaderboard");return}if(k==="Tab"||b.metaKey||b.altKey)return v();if(b.defaultPrevented||E)return;const $=ds[k];if(!(b.ctrlKey&&!k.startsWith("Control")&&$)&&!(k==="Space"&&b.target.matches?.("button"))&&!(!$&&(a.paused||!nt[k]&&!hs.has(k)))&&(b.preventDefault(),!(b.repeat||k==="Escape"&&u.justExited))){if($!=="hide"&&f.activity("keys"),$)return x($);if(t.dancing&&Ht[k])return x(Ht[k]);nt[k]?s[nt[k]].set(k,!0):d.add(k)}}n(window,"keydown",y),n(window,"keyup",y,{capture:!0});const m=b=>{const k=b.button===0?g:b.button===2?c:null;k&&(b.type==="mouseup"?k.set("mouse",!1):!a.paused&&document.pointerLockElement&&k.set("mouse",!0))};n(window,"mousedown",m),n(window,"mouseup",m),n(window,"contextmenu",b=>{document.pointerLockElement&&b.preventDefault()}),n(window,"blur",v),n(window,"pagehide",v),n(document,"visibilitychange",v),n(document,"freeze",v);function v(){d.clear(),i.reset(),h.reset(),r.reset(),g.reset(),c.reset(),l=!1,u.reset(),p.reset()}function A(b){let k=!1;for(const E in a){if(b[E]===void 0)continue;const $=E==="quality"||E==="sky"||E==="rain"?b[E]:!!b[E];$!==a[E]&&(a[E]=$,k=!0,E==="paused"&&(u.pauseChanged(),v()))}k&&f.update()}function z(){const b=d.has("KeyD"),k=d.has("KeyA"),E=d.has("KeyW"),$=d.has("KeyS"),I=b||k||E||$,O=I?b-k:u.x+p.x,j=I?E-$:u.y+p.y,q=Math.max(1,Math.hypot(O,j)),S=h.value,M=i.value,T=r.value,D=i.tick(),P=r.tick();return D&&!M?l=!0:P&&!T&&(l=!1),{x:O/q,y:j/q,walk:d.has("KeyC"),run:d.has("ShiftLeft")||d.has("ShiftRight")||u.run||p.run,hit:g.tick(),cord:c.tick(),jump:h.tick(),jumpDown:h.value&&!S,medido:!0,grip:D,gripDown:D&&!M,gripUp:!D&&M,dive:P&&!(D&&l),whip:u.whip,aim:u.aiming}}function R(b=1/60){const k=u.look(b),E=mo(d,!!t.dancing);return k.dx+=(E.x*2.35+p.dx)*b,k.dy+=(E.y*1.38+p.dy)*b,k.zoom+=p.zoom*b,t.sense?t.sense.apply(k):k}function C(){v(),o.abort(),u.dispose(),p.dispose(),f.dispose()}return{read:z,look:R,reset:v,hold:(b,k)=>s[b]?.set("screen",k),sync:A,menu:f,say:f.say,rumble:p.rumble,feel:p.feel,pad:p,get device(){return f.device},get hide(){return a.hide},dispose:C}}const mn="swing-character",ps=9e3,$t={finish:"Termine a corrida",gold:"Termine em menos de 1:30"};function vn(e){const t=new Set;return Number.isFinite(e)&&e>0&&(t.add("finish"),e<ps&&t.add("gold")),t}const ot=(e,t)=>!e.unlock||t.has(e.unlock);function ms(e){let t;try{t=JSON.parse(e)}catch{t=null}(!t||typeof t!="object")&&(t={});const o=typeof t.outfit=="string"&&st(t.outfit)?t.outfit:null,a=[t.rope,t.web!=="silver"&&t.web].find(i=>typeof i=="string"&&At(i))??null,d=Array.isArray(t.won)?t.won.filter(i=>i in $t):[],h=typeof t.person=="string"&&Et(t.person)?t.person:null;return{outfit:o,rope:a,won:[...new Set(d)],person:h}}const vs={get(e){try{return localStorage.getItem(e)}catch{return null}},set(e,t){try{localStorage.setItem(e,t)}catch{}}};function pr({store:e=vs,best:t=()=>null}={}){let o=null;try{o=e.get(mn)}catch{}const n=ms(o),a=new Set(n.won);let d=null;try{d=t()}catch{}for(const f of vn(d))a.add(f);let h=At(n.rope)||go,i=!!n.rope,r=Tt(n.person)&&Et(n.person)||Xt;const g=f=>{const u=st(f.outfit);return u&&ot(u,a)?u:vo};let c=st(n.outfit),l=!!c&&ot(c,a);l||(c=g(r));const s=()=>{const f={won:[...a]};l&&(f.outfit=c.id),i&&(f.rope=h.id),r!==Xt&&(f.person=r.id);try{e.set(mn,JSON.stringify(f))}catch{}};return(a.size>n.won.length||n.outfit&&n.outfit!==c.id)&&s(),{get worn(){return c},people:xo,get person(){return r},cast(f){const u=Et(f);return u&&u!==r&&(r=u,l||(c=g(r)),s()),r},get web(){return h},webs:wo,dye(f){const u=At(f);return u&&(u!==h||!i)&&(h=u,i=!0,s()),h},get won(){return new Set(a)},get list(){return Vt.map(f=>({set:f,open:ot(f,a),ask:f.unlock?$t[f.unlock]:""}))},choose(f){const u=st(f);return u?ot(u,a)?((u!==c||!l)&&(c=u,l=!0,s()),{set:u}):{set:c,locked:$t[u.unlock]}:{set:c}},finish(f){const u=[];for(const p of vn(f))a.has(p)||(a.add(p),u.push(...Vt.filter(x=>x.unlock===p)));return u.length&&s(),u}}}function mr({hold:e,diz:t=()=>{}}){const o=document.createElement("dialog");o.className="guia nick",o.setAttribute("aria-labelledby","nick-titulo"),o.innerHTML=`<form class="corpo" novalidate><header><h2 id="nick-titulo">Seu nick</h2><button type="button" class="x" aria-label="Fechar">${pe("fechar")}</button></header>
    <p id="nick-sobre">É o nome que aparece em cima de você quando a família joga junto.</p>
    <input type="text" aria-labelledby="nick-titulo" aria-describedby="nick-sobre" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done">
    <button class="ir">Guardar</button><p role="status"></p></form>`,document.body.append(o);const n=o.querySelector("input"),a=o.querySelector("[role=status]");bo(n);const d=()=>{o.open||(n.value=it(),a.textContent="",e(!0),o.showModal(),n.focus({preventScroll:!0}),n.select())},h=()=>{o.open&&o.close()};o.addEventListener("close",()=>e(!1)),o.addEventListener("click",i=>{(i.target===o||i.target.closest(".x"))&&h()}),o.querySelector("form").addEventListener("submit",i=>{i.preventDefault();const r=it(),g=zn(n.value);if(!g)return a.textContent=ko,n.focus();h(),g!==r&&t("Agora você é "+g+"!")});for(const i of["keydown","keyup","keypress"])o.addEventListener(i,r=>{r.key!=="Escape"&&r.stopPropagation()});return{open:d,close:h,get isOpen(){return o.open}}}const gs=(e,t,o,n="")=>`<button type="button" data-ui="${e}" ${n}>${pe(t)}<span>${o}</span></button>`,Pe=[["heroi","amigo","Herói"],["jogar","mapa","Jogar"],["ajustes","ajustes","Ajustes"]];function vr({heroes:e,suits:t,state:o,act:n,hold:a,guide:d,botao:h=!0}){const i=document.createElement("button");i.type="button",i.className="tres",i.innerHTML=pe("pontos"),i.setAttribute("aria-label","Menu"),i.setAttribute("aria-haspopup","dialog"),i.setAttribute("aria-expanded","false"),i.tabIndex=-1;const r=document.createElement("dialog");r.className="folha",r.setAttribute("aria-label","Menu"),h&&document.body.append(i),document.body.append(r);let g="heroi",c=null,l=null;const s=m=>String(m??"").replace(/[&<>"']/g,v=>"&#"+v.charCodeAt(0)+";");function f(){const m=o(),v=(O,j,q,S="")=>gs(O,j,q,c?.nao?.includes(O)&&!S.includes("disabled")?S+" disabled":S),A=e.find(O=>O.id===m.hero),z=m.conta,R=!!m.app?.vivo,C=r.contains(document.activeElement)?document.activeElement.dataset:null,b=r.scrollTop,k=`<div class="ficha"><button type="button" data-ui="elenco" class="retrato" aria-label="Trocar personagem"><img src="${A?.picture??""}" alt="" width="104" height="104"><i>${pe("gente")}</i></button>
        <div class="dados"><b>${A?.name??""}</b>
          <button type="button" data-ui="nick" class="meu-nick">${pe("lapis")}<span>${m.nick||"Escolher seu nick"}</span></button>
          ${z?.codigo?`<button type="button" data-ui="conta" class="meu-codigo" aria-label="${z.codigoVelho?"Seu código foi trocado":"Meu código: "+z.codigo}. Abrir Minha conta">${pe("conta")}<span>${z.codigoVelho?"Código trocado: peça o novo":z.codigo}</span></button>`:""}
          <p>${pe(Yt[m.suit]?.[0]??"teia")}<span>${m.poder??""}${z?" · nível "+z.nivel:""}</span></p>
          ${z?.cla?`<p>${pe("cla")}<span>${z.cla}</span></p>`:""}${z?.dono?`<p>${pe("chefe")}<span>Dono do jogo</span></p>`:z?.tudo?`<p>${pe("chefe")}<span>Tudo liberado</span></p>`:""}</div></div>
      ${z?`<div class="bolso">${z.carteira}</div>`:""}
      ${R?`<div class="grade">${v("atualizar","baixar",m.app.texto,'class="tem"')}</div>`:""}
      <h2>Poder</h2>
      <div class="grade quatro" role="group" aria-label="Poder">${t.filter(O=>!m.meu||m.meu(O.id)).map(O=>`<button type="button" data-suit="${O.id}" aria-pressed="${O.id===m.suit}">${pe(Yt[O.id][0])}<span>${O.name}</span></button>`).join("")}</div>
      <div class="grade tres-col">
        ${v("elenco","gente","Personagens")}
        ${v("roupa","roupa","Roupas")}
        ${v("extra","chapeu","Acessórios")}
        ${v("mascote","pata","Bichinhos")}
        ${v("naves","nave","Minhas naves")}
        ${v("carros","carro","Meus carros")}
        ${v("mascara","mascara",m.mascara?"Tirar máscara":"Pôr máscara",`aria-pressed="${m.mascara}" ${m.podeMascara?"":"disabled"}`)}
      </div>`,E=`<div class="grade tres-col">
        ${v("online","online",m.online?"Online: "+m.online:"Online",m.online?'class="tem"':"")}
        ${v("dois","dois",m.duo?"Só 1 jogador":"2 jogadores",`aria-pressed="${m.duo}"`)}
        ${z?v("cla","cla",z.cla?"Meu clã":"Clã"):""}
        ${v("mapa","mapa","Mapas")}
        ${v("missoes","missao","Missões")}
        ${v("guia","ajuda","O que é?")}
      </div>
      <h2>Pra onde?</h2>
      <div class="grade tres-col">
        ${m.nave?v("nave","nave",m.nave):""}
        ${m.capivara?v("capivara","gente",m.capivara):""}
        ${m.lojas?v("lojas","loja",m.lojas):""}
        ${m.mar?v("mar","mergulho",m.mar):""}
        ${m.ninho?v("ninho","voar",m.ninho):""}
        ${m.deserto?v("deserto","cacto",m.deserto):""}
      </div>
      ${c?.aqui?.length?`<h2>Aqui</h2><div class="grade tres-col">${c.aqui.map((O,j)=>`<button type="button" data-aqui="${j}" ${O.novo?'class="tem"':""}>${pe(O.icone)}<span>${s(O.texto)}</span></button>`).join("")}</div>`:""}`,$=`<div class="grade tres-col">
        ${v("tocar","musica",m.music?"Música ligada":"Música desligada",`aria-pressed="${m.music}"`)}
        ${m.trazidas?"":v("musicas","nota","Escolher músicas")}
        ${v("som",m.sound?"som":"mudo",m.sound?"Som ligado":"Som desligado",`aria-pressed="${m.sound}"`)}
        ${v("ceu",m.sky==="noite"?"lua":"sol","Dia e noite")}
        ${v("chuva","chuva","Chuva")}
        ${v("imagem","imagem","Imagem: "+m.imagem)}
        ${v("robos","robo",m.robots?"Robôs ligados":"Robôs desligados",`aria-pressed="${m.robots}"`)}
        ${v("ajustes","ajustes","Mais ajustes")}
        ${z?v("conta","conta","Minha conta"):""}
        ${m.app&&!R?v("atualizar","baixar",m.app.texto):""}
      </div>${m.versao?`<p class="versao">Versão ${m.versao}</p>`:""}`,I={heroi:k,jogar:E,ajustes:$};r.innerHTML=`<div class="corpo"><header><div class="abas" role="tablist" aria-label="Menu">${Pe.map(([O,j,q])=>`<button type="button" role="tab" id="aba-${O}" data-aba="${O}" aria-selected="${O===g}" aria-controls="pagina-${O}" tabindex="${O===g?0:-1}">${pe(j)}<span>${q}</span></button>`).join("")}</div>
      <button type="button" data-ui="fechar" class="x" aria-label="Fechar">${pe("fechar")}</button></header>
      ${Pe.map(([O])=>`<section role="tabpanel" id="pagina-${O}" aria-labelledby="aba-${O}" ${O===g?"":"hidden"}>${I[O]}</section>`).join("")}</div>`,r.scrollTop=b,C&&(C.aba?r.querySelector(`[data-aba="${g}"]`):C.suit?r.querySelector(`[data-suit="${C.suit}"]`):C.ui?r.querySelector(`section:not([hidden]) [data-ui="${C.ui}"]`):null)?.focus({preventScroll:!0})}function u(m){g=m,f(),r.scrollTop=0,r.querySelector(`[data-aba="${m}"]`)?.focus({preventScroll:!0})}function p(m=null,v=null){r.open||(c=m?.nao||m?.aqui||m?.faz?m:null,l=v,g="heroi",f(),c||a(!0),r.showModal(),r.scrollTop=0,i.setAttribute("aria-expanded","true"),r.querySelector(".x").focus({preventScroll:!0}))}const x=()=>{const m=l;l=null,m?.()};function y(){r.open&&r.close(),x()}r.addEventListener("close",()=>{r.open||(c||a(!1),x(),i.setAttribute("aria-expanded","false"))}),r.addEventListener("click",m=>{if(m.target===r)return y();const v=m.target.closest("button");if(!v)return;const{suit:A,ui:z}=v.dataset;if(v.dataset.aba)return u(v.dataset.aba);if(v.dataset.aqui){const R=c.aqui[+v.dataset.aqui];return y(),R.vai()}if(A)return n.suit(A),f();if(z==="fechar")return y();if(c?.faz?.[z]){const R=c.faz[z];return y(),R()}if(["guia","mapa","missoes"].includes(z))return y(),d(z==="guia"?"icones":z==="mapa"?"mapas":"missoes");if(["musicas","ajustes"].includes(z)||["elenco","extra","mascote","naves","carros","lojas","conta","cla","mascara","roupa","online","nick","imagem","nave","capivara","mar","deserto","ninho"].includes(z))return y(),n[z]();if(z==="dois")return y(),n.dois();n[z](),setTimeout(f,30)}),r.addEventListener("keydown",m=>{const v=m.target.closest?.("[data-aba]");if(!v||!["ArrowLeft","ArrowRight"].includes(m.key))return;const A=Pe.findIndex(z=>z[0]===v.dataset.aba);m.preventDefault(),u(Pe[(A+(m.key==="ArrowRight"?1:Pe.length-1))%Pe.length][0])});for(const m of["keydown","keyup"])r.addEventListener(m,v=>{v.key!=="Escape"&&v.stopPropagation()});for(const m of["pointerdown","pointerup","touchstart"])i.addEventListener(m,v=>v.stopPropagation());return i.addEventListener("click",()=>p()),{open:p,close:y,dots:i,refaz(){r.open&&f()},get isOpen(){return r.open}}}const gn="familia-convite";function gr(e){const t=Dt;let o=null,n=null,a=null,d=null,h=null;const i=async()=>o??=await Promise.all([_e(()=>import("./loja-BrtvTCNW.js"),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12]),import.meta.url),_e(()=>import("./minha-D7K4KSwV.js"),__vite__mapDeps([13,2,3,6,7,8,14]),import.meta.url),_e(()=>import("./cla-BfuNQ6vE.js"),__vite__mapDeps([15,2,16,3,6,7,8,17,13,14]),import.meta.url),_e(()=>import("./comeco-SPKlcl1B.js"),__vite__mapDeps([14,2,3,6,7,8]),import.meta.url),_e(()=>import("./folha-C5Cz3SE_.js"),__vite__mapDeps([6,7,2,3,8]),import.meta.url)]).then(([v,A,z,R,C])=>({...v,...A,...z,...R,...C})),r=()=>{for(const v of[n,a,d,h])v?.fecha()},g={carro:e.carro,heroes:e.heroes,suits:e.suits,hold:e.still,quem:e.quem,troca:e.troca,veste:e.veste,roupas:e.roupas,poder:e.arruma,som:e.som};async function c(v,A){const z=await i();r(),n??=z.loja(g),n.abre(v,A)}async function l(v){const A=await i();r(),a??=A.loja({...g,so:"meu"}),a.abre(v)}if(t.livre)return{livre:!0,resumo:()=>null,abreLoja:c,abreMeu:l};async function s(){const v=await i();r(),d??=v.minha({hold:e.still,nick:{nome:it,abre:e.abreNick}}),d.abre()}async function f(v){const A=await i();r(),h??=A.cla({hold:e.still,mexeu:e.mexeuNoCla}),h.abre(),v&&h.chamado(v)}const u=()=>{for(const v of yo())t.fez("salvou:"+v)};function p(v){if(!v){const A=t.estado?.nick;return A&&zn(A),Jt(t.sala),location.reload()}u();try{localStorage.removeItem(gn)}catch{}e.arruma(),v.heroi.includes(e.quem())||e.troca(v.heroi[0])}async function x(){const v=await i();for(;document.querySelector("#abertura,#nuvens");)await new Promise(z=>setTimeout(z,120));if(t.montou)return;let A=null;try{const z=localStorage.getItem(gn);z&&(A={codigo:z})}catch{}v.comeco({heroes:e.heroes,suits:e.suits,hold:e.still,agora:()=>({hero:e.quem(),suit:e.poder()}),convite:A,visita:!e.porta?.(),pronto:p,fim(){t.sala&&!e.palavra&&(Jt(t.sala),location.reload())}}).abre()}async function y(){let v="";try{const A=new URL(location.href);v=(/^[a-z0-9]{6,12}$/i.exec(A.searchParams.get("cla")??"")?.[0]??"").toLowerCase(),v&&(A.searchParams.delete("cla"),history.replaceState(null,"",A))}catch{}if(!(!v||t.cla)){for(;document.querySelector("#abertura,#nuvens");)await new Promise(A=>setTimeout(A,200));f(v)}}let m=t.tudo;return t.ouve(({falta:v,acabou:A,recomecou:z,recarrega:R})=>{if(A)return location.reload();if(z){R&&(r(),e.diz("O mundo recomeçou do zero! Agora tá valendo."));return}if(t.tudo!==m&&(m=t.tudo,e.arruma()),!v)return;const[C,b]=v,k=C==="poder"?e.suits.find(E=>E.id===b)?.name:e.heroes.find(E=>E.id===b)?.name;e.diz(k+(C==="poder"?" ainda não é seu poder. Vende nas lojas da cidade!":" ainda não tá no seu time. Procure as lojas da cidade!"))}),zo(()=>t.sobe()),t.comeca({porta:e.porta,nick:it}),e.so||(t.montou?(t.tudo&&e.arruma(),y()):x().catch(v=>console.warn("Mundo",v))),{abreLoja:c,abreMeu:l,abreConta:s,abreCla:f,resumo:v=>t.montou?{carteira:Mo(),codigo:Qt(t.codigo),nivel:t.nivel("poder",v),cla:t.cla?Qt(t.cla.nome):"",dono:t.dono,tudo:t.tudo,codigoVelho:t.codigoVelho}:null}}const wn="swing-character",xn=["jose","bruna","leandro","miguel","hicaro","rafael","valdeir","noah","jeremy"];function wr(){if(!(Dt.livre||!Dt.montou))try{const e=JSON.parse(localStorage.getItem(wn)??"{}")??{};if(xn.includes(e.person)&&Tt(e.person))return;const t=xn.find(Tt);t&&localStorage.setItem(wn,JSON.stringify({...e,person:t}))}catch{}}export{Xs as A,Ys as B,tt as C,Us as D,Zs as E,hr as F,mr as G,vr as H,gr as I,Bs as J,cr as K,Ws as L,Ks as M,rt as N,Hs as a,rr as b,za as c,fr as d,cs as e,Qs as f,ir as g,lr as h,Js as i,ar as j,er as k,ze as l,ba as m,or as n,ur as o,nr as p,sr as q,Gs as r,dr as s,us as t,ft as u,Da as v,wr as w,pr as x,Vs as y,tr as z};
