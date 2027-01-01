import{W as bn}from"./three-module-BrIT1Dad.js";import{s as kn}from"./offset-DsyHaw5u.js";import{a as zn,c as Mn,r as Sn,b as Dn}from"./record-keFUF182.js";import{s as xt,m as Tn,i as En}from"./shadows-BImt_YOv.js";import{r as An}from"./batch-DQUXEsFF.js";import{b as un,c as it,d as Rn,R as At,V as ce,C as Nt,e as xe,S as be,D as Cn,P as yt,f as We,I as ut,g as tt,h as Ln,i as hn,N as Pn,B as Rt,M as qe,j as Ct,W as Ee,k as qn,Q as Fn,l as $e,F as jn,U as In,m as Wt,H as _n,n as On,o as Le,O as Nn,G as Wn,p as $n,q as Bn,r as Un,s as ht,t as Zn,u as Kn,v as Gn,w as Hn,x as Vn,y as Xn,z as Yn,E as $t,J as Jn}from"./three-core-BwwGhFrM.js";import{f as Qn}from"./frame-Pq42Gq8j.js";import{l as ue}from"./leve-ESt3-hX6.js";import{a as eo,p as Fe}from"./budget-BAJs4Cb0.js";import{m as to}from"./map-B4iKfqr9.js";import{a as no}from"./index-BDkbsRr6.js";import{i as ze,s as oo,r as bt}from"./ink-C8JZvMkJ.js";import{n as Ue,a as ao,c as Bt}from"./play-BHia9bOt.js";import{o as nt,a as Ut,d as ro}from"./wardrobe-Hop1wkZY.js";import{a as kt,p as so,w as io}from"./webs-B-p1KBi9.js";import{p as zt,h as Zt,a as lo}from"./index-ZjuWpMDt.js";import{l as Mt}from"./libertos-BCuq1Wof.js";import{c as Kt}from"./conta-CL8WWPtB.js";const Se=globalThis.Casa,Ae=typeof Se?.estado=="function",St=new Set;function Lt(){if(!Ae)return null;const[e=0,t,a,n,o=0,f=0]=String(Se.estado()).split(" ").map(Number);return{numero:e,pronta:!!t,app:!!a,vindo:!!n,parte:f>0?Math.min(1,o/f):0}}const yr=e=>(St.add(e),()=>St.delete(e));Ae&&(globalThis.casaAviso=()=>{const e=Lt();for(const t of St)t(e)});let dn=0;const co=()=>Ae?Lt().numero:dn,Ze=e=>String(e).padStart(2,"0");function br(e=co()){if(!(e>0))return"";const t=new Date(e*1e3);return`${Ze(t.getDate())}/${Ze(t.getMonth()+1)} · ${Ze(t.getHours())}:${Ze(t.getMinutes())}`}!Ae&&typeof document<"u"&&/^https?:$/.test(globalThis.location?.protocol??"")&&fetch(new URL("versao.txt",document.baseURI)).then(e=>e.ok?e.text():"").then(e=>{dn=Number(/^numero (\d+)$/m.exec(e)?.[1])||0}).catch(()=>{});Ae&&Se.comecou?.();const kr=()=>{Ae&&Se.roda?.()},zr=()=>{Ae&&Se.falhou?.()};let dt=0;function Mr(e=Date.now()){const t=Lt();return t?t.vindo?{texto:t.parte?`Baixando ${Math.round(100*t.parte)}%`:"Baixando…",vai(){}}:t.pronta?{texto:"Atualizar agora",vivo:!0,vai:()=>Se.troca?.()}:t.app?{texto:"Baixar app novo",vivo:!0,vai:()=>Se.baixaApp?.()}:e-dt<2600?{texto:"Procurando…",vai(){}}:{texto:dt?"Já é a última":"Atualizar",vai(){dt=Date.now(),Se.procura?.(),setTimeout(()=>globalThis.casaAviso?.(),2700)}}:null}function fo(){const t=An(76128),a=document.createElement("canvas");a.width=a.height=512;const n=a.getContext("2d",{willReadFrequently:!0}),o=new Uint8Array(512*512*4);for(let p=0;p<4;p++){n.fillStyle="#808080",n.fillRect(0,0,512,512);const u=[2048,4360,5200,3900][p],d=[-.26,1.45,-.88,.065][p];for(let l=0;l<u;l++){const s=t()*512,r=t()*512,i=(1+t()**2*43)*[1.3,.72,.68,1][p],c=1+t()**1.8*i*[.43,.23,.095,.18][p],h=d+(t()-.5)*.39,g=(t()-.5)*219+127;n.fillStyle="rgba("+g+","+g+","+g+","+(.22+t()*.66)+")";for(let w=r-i<0?1:0;w>=(r+i>512?-1:0);w--)for(let k=s-i<0?1:0;k>=(s+i>512?-1:0);k--)n.setTransform(Math.cos(h),Math.sin(h),-Math.sin(h),Math.cos(h),s+512*k,r+512*w),n.beginPath(),n.moveTo(-i*.76,c*.18),n.lineTo(-i*.48,-c*.43),n.lineTo(i*.64,-c*.52),n.lineTo(i*.47,c*.09),n.lineTo(i*.83,c*.1),n.lineTo(i*.2,c*.45),n.lineTo(-i*.49,c*.63),n.fill()}n.resetTransform();const m=n.getImageData(0,0,512,512).data;for(let l=0;l<o.length;l+=4)o[l+p]=m[l]}const f=new un(o,512,512);return f.generateMipmaps=!0,f.magFilter=it,f.minFilter=Rn,f.wrapT=f.wrapS=At,f.anisotropy=4,f.needsUpdate=!0,f}const uo=`uniform vec3 sun;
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
`,Gt=`uniform float time, wind, paint, night, coverage, cutoff;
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
`;function ho(e){const t=e.u;t.strokeSheet??={value:fo()};const a=()=>Array.from({length:6},()=>new ce);t.lightCount={value:0},t.furo={value:Array.from({length:12},()=>new ce(0,-1e4,0,0))},t.cai={value:Array.from({length:8},()=>new ce)},t.furos={value:0},t.quedas={value:0},t.corte={value:Array.from({length:6},()=>new ce(0,-1e4,0,0))},t.cortes={value:0},t.luzes={value:Array.from({length:4},()=>new ce)},t.apagao={value:0},t.gelo={value:0},t.lantern={value:a()},ue&&(t.pisa={value:Array.from({length:2},()=>new ce(0,-1e4,0,0))}),t.flare={value:a()};const n=[];e.light=(s,r,i,c,h,g=1)=>{const w=new Nt(h).convertLinearToSRGB();n.push({p:new xe(s,r,i),radius:c,c:w,intensity:g,rank:0}),e.glow(s,r,i,Math.max(6.1,c*1.78),h,g*.57)},e.lamp=(s,r,i,c=1)=>{const h={p:s.clone(),radius:r,c:new Nt(i).convertLinearToSRGB(),intensity:c,rank:0,off(){const g=n.indexOf(h);g>=0&&n.splice(g,1)}};return n.push(h),h};const o=[],f=ue?2:6,p=(s,r)=>{const i=t.apagao.value;if(!i)return 1;let c=0;for(const h of t.luzes.value)h.z>0&&(c=Math.max(c,1-Math.min(1,Math.max(0,(Math.hypot(s-h.x,r-h.y)-h.z+14)/14))));return 1-i*(1-c)};e.tick((s,r,i,c)=>{if(ue){const[g,w]=t.pisa.value,k=e.actor?.root,T=e.segundo?.();k&&g.set(k.position.x,k.position.y,k.position.z,k.visible?.72:0),w.set(T?.x??0,T?.y??-1e4,T?.z??0,T?.72:0)}o.length=0;for(const g of n){const w=g.rank=g.p.distanceToSquared(c)/(g.radius+.2);if(o.length===f&&w>=o[f-1].rank)continue;let k=Math.min(o.length,f-1);for(;k>0&&o[k-1].rank>w;)o[k]=o[k-1],k--;o[k]=g}const h=t.lightCount.value=o.length;for(let g=0;g<h;g++){const{c:w,intensity:k,p:T,radius:L}=o[g];t.lantern.value[g].set(T.x,T.y,T.z,1/(L*L)),t.flare.value[g].set(w.r,w.g,w.b,k*p(T.x,T.z))}});const u=e.frame=Qn(e);e.look&&(e.look.shared=u?u.units?2:1:0);const d=Gt.replace("/* aerial */",zn).replace("/* shadows */",xt),m=new Set;let l=!1;e.inteira=(s,r=!1)=>(!s?.isShaderMaterial||s.defines.IN_MOTION||(s.defines.INTEIRA=1,r||m.add(s)),s),e.racha=s=>{if(s===l)return!1;l=s;for(const r of m)s?delete r.defines.INTEIRA:r.defines.INTEIRA=1,r.needsUpdate=!0;return!0},e.material=({side:s=Cn,map:r,transparent:i=!1,depthWrite:c=!i,aerial:h,alphaTest:g=.42,opacity:w=1,bendDecl:k="",bend:T="",finish:L="",dynamic:P=!1,uniforms:A={},name:C=""}={})=>{const x={FACETS:1};P&&(x.IN_MOTION=1),ue&&(x.LEVE=1),r&&(x.CARD=1,i&&(x.CARD_TRANSPARENT=1),r.anisotropy===1&&(r.anisotropy=e.low?2:4)),t.weave&&(x.SURFACES=1);const y=new be({name:C,defines:x,side:s,depthWrite:c,transparent:i,vertexColors:!0,uniforms:{...t,card:{value:r},cutoff:{value:g},coverage:{value:w},...A},vertexShader:uo.replace("/* bend declarations */",k).replace("/* bend */",T),fragmentShader:(h?Gt.replace("/* aerial */",h).replace("/* shadows */",xt):d).replace("/* finish */",()=>L)});return u&&!Object.keys(A).some(D=>u.names.has(D))&&(y.onBeforeCompile=u.compile,y.onBeforeRender=u.before),y.userData.cutoutMap=r,y.userData.cutoff=g,y}}function po(e){const t=[],a=new yt(2,2).rotateX(-Math.PI*.5),n=new be({depthWrite:!1,transparent:!0,...kn(e),vertexShader:`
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
      }`});e.contact=(u,d,m,l,s,r=.45,i=0)=>{t.push({x:u,y:d,z:m,w:l,d:s,alpha:r,yaw:i})};const o=new We,f=new xe;function p(u,d,m,l,s,r,i,c){o.makeRotationY(c).scale(f.set(r,1,i)).setPosition(m,l+.007,s),u.setMatrixAt(d,o)}return e.restingShade=u=>{const d=u.length/7,m=new yt(2,2).rotateX(-Math.PI*.5),l=new ut(m,n,d),s=new Float32Array(d);for(let r=0;r<d;r++){const[i,c,h,g,w,k,T]=u.subarray(7*r,7*r+7);p(l,r,i,c,h,g,w,T),s[r]=k}return m.setAttribute("weight",new tt(s,1)),l.renderOrder=-1,l.computeBoundingSphere(),l},()=>{const u=a.clone(),d=new ut(a,n,t.length);d.name="Resting shade";const m=new Float32Array(t.length);t.forEach(({x:r,y:i,z:c,w:h,d:g,alpha:w,yaw:k},T)=>{p(d,T,r,i,c,h,g,k),m[T]=w}),a.setAttribute("weight",new tt(m,1)),d.renderOrder=-1,t.length&&e.scene.add(d),t.length=0;const l=new ut(u,n,3);l.name="Foot contacts";const s=new tt(new Float32Array(3),1);return u.setAttribute("weight",s),l.frustumCulled=!1,e.scene.add(l),r=>{if(l.visible=!!r&&r.root.visible&&(r.action==null||["land","ground"].includes(r.action.mode)),!l.visible)return;const i=r.root.position,c=r.root.rotation.y;p(l,0,i.x,i.y,i.z,.6,.42,c),s.setX(0,.37);for(let h=0;h<2;h++){const{x:g,y:w,z:k}=r.feet[h];p(l,1+h,g,i.y,k,.128,.26,c),s.setX(1+h,.84*Math.max(.07,1-Math.abs(w-i.y)*7))}s.needsUpdate=l.instanceMatrix.needsUpdate=!0}}}const K=512,at=K-1,je=(e,t)=>(e&at)+(t&at)*K;function Ie(e,t,a){const n=new Float32Array(t*a),o=new Float32Array(K*K);for(let f=0;f<n.length;f++)n[f]=e()*2-1;for(let f=0;f<K;f++){const p=f*a/K,u=Math.floor(p),d=u*t,m=(u+1)%a*t,l=p-u,s=l*l*(3-2*l);for(let r=0;r<K;r++){const i=r*t/K,c=Math.floor(i),h=(c+1)%t,g=n[d+c]*(1-s)+n[m+c]*s,w=n[d+h]*(1-s)+n[m+h]*s;o[f*K+r]=g+(w-g)*(i-c)}}return o}function pn(e){return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/4294967296)}function mo(){const e=pn(171308);return{pool:Ie(e,7,9),bloom:Ie(e,21,24),fleck:Ie(e,87,97),silk:Ie(e,171,12),grit:Ie(e,K,K)}}function vo(e,t,a){const{pool:n,bloom:o,fleck:f,silk:p,grit:u}=t,d=pn(Math.imul(a+1,2654435769)),m=()=>d()*2-1,l=a*143&at,s=a*269&at;function r(w,k,T,L,P=0){for(let A=0;A<n.length;A++){const C=je(A+l,Math.floor(A/K)+s),x=n[C]*.76+o[C]*.54+f[C]*.38,y=u[C]*P,D=A*4;e[D]=128+w*x+y,e[D+1]=128+k*(n[C]*.64-o[C]*.95+p[C]*.16),e[D+2]=128+T*(x*.34+f[C])+y*.83,e[D+3]=128+L*(x+p[C]*.36)-y}}function i(w,k,T,L,P,A,C,x,y,D,R=.55){const O=A?k:w,W=A?w:k,_=m()*.68,F=m()*.75,z=d()<.5?-1:1,b=m()*.018*T;let M=1,S=0,q=0;const N=Math.max(1,Math.round(L))*.5;for(let j=-N+.5;j<N;j++){const ne=(j/N)**2;(j===.5-N||d()<.46)&&(M=1+m()*R*.58,S=d()*R*.09,q=d()*R*.32);const U=Math.floor((S+ne*.09+d()*R*.045)*T+j*_),oe=Math.ceil(T*(1-q-ne*.17-d()*R*.14)+j*F),fe=(M-ne*.42)*(.92+m()*.12);for(let G=U;G<oe;G++){const te=G/T,H=z*(G-T*.5),le=Math.floor(O+H),J=Math.floor(W+j+P*H+b*(1-4*(te-.5)*(te-.5))),X=A?je(J,le):je(le,J),ae=fe-R*(te*te*.7+u[X]*.3+f[X]*.34);if(ae<.18)continue;const re=4*X;e[re]+=C*ae,e[re+1]+=x*ae,e[re+2]+=y*ae,e[re+3]+=D*ae}}}function c(w,k,T,L,P,A,C,x,y,D,R){for(let O=0;O<w;O++){const W=m(),_=m();i(d()*K,d()*K,k*(.4+d()),T*(.35+d()),L+m()*P,A,W*C,(.52*W+_*.68)*x,(.8*W-.2*_)*y,_*D,R)}}function h(w,k,T,L,P,A,C,x=.3){k=Math.floor(k);const y=T*(.35+.62*d()),D=m()*.55;for(let R=-Math.floor(y);R<=y;R++){const O=T*(1.05-.55*Math.abs(R/y)),W=Math.floor(w+D*R-O*(.57+.62*d())),_=w+D*R+O*(.5+.51*d());for(let F=W;F<_;F++){const z=je(F,k+R),b=.85+.2*u[z]+.18*f[z],M=z*4;if(e[M]+=L*b,e[M+1]+=P*b,e[M+2]+=A*b,e[M+3]+=C*b,R===-Math.floor(y)){const S=4*je(F,k+R-1);e[S]-=L*x,e[S+2]-=A*x}}}}function g(w,k,T,L,P,A,C,x){for(let y=0;y<w;y++){const D=Math.floor(d()*K),R=Math.floor(d()*K),O=2+Math.floor(d()*d()*18),W=.35+d()*.7;for(let _=0;_<O;_++){const F=_>0?T*d():0,z=.3+k*d()**2*(_>0?.55:1),b=W*(d()<.23?-.48:1);h(D+Math.round(m()*F),R+Math.round(m()*F*.65),z,b*L,b*P,b*A,b*C,x)}}}return{data:e,...t,random:d,signed:m,ground:r,pull:i,strokes:c,chip:h,crumble:g}}function go({data:e,pool:t,bloom:a,fleck:n,silk:o,grit:f,random:p,signed:u,strokes:d,crumble:m}){const r=K/30,i=K/10,c=[];for(let h=0;h<30;h++){let g=u();const w=(h&1)*i*.5+u()*1.3,k=[];for(let T=0;T<10;T++){p()<.44&&(g=u());const L=u(),P=p()**3;k.push({edge:u()*1.25,lean:u()*.4,tone:6+g*10+L*22+(p()<.096?u()*27:0),heat:g*36+u()*62+L*24,wear:p()*.5,tooth:p()**2,proud:P})}c.push({shift:w,course:k})}for(let h=0;h<K;h++)for(let g=0;g<K;g++){const w=h*K+g,k=4*w,T=f[w],L=n[w]*.51+T*.29,P=h+.5+L+.58*a[w]+.51*t[w],A=Math.floor(P/r),{shift:C,course:x}=c[(30+A)%30],y=P-A*r,D=g+.5+C+.57*o[w]+L*.64,R=Math.floor(D/i);let O=D-R*i,W=(R+10)%10;O<x[W].edge?(W=(W+10-1)%10,O+=i):O>=i+x[(W+1)%10].edge&&(W=(W+1)%10,O-=i);const _=x[W],F=x[(W+1)%10],z=Math.min(O-_.edge,i-O+F.edge),b=y+_.lean*(O/i-.5),M=r-b,S=Math.min(M,b),q=Math.max(0,n[w]*1.28+T*.36+_.wear-1.11),N=Math.min(S,z,(z+S)*.68-.64)-q*2.7,j=Math.min(1,Math.max(0,(N-_.wear-.15)*1.45)),U=M<b&&M<1.7+_.wear+q&&z>1?(12+_.proud*54)*(1+n[w]*.54):0,oe=b<1.85+_.wear?16+_.proud*34:0,fe=_.tooth*(o[w]*14+T*5),G=_.tone+fe+U-oe-q*27,te=-39-oe*.85+a[w]*23+n[w]*13;e[k]=128+te+(G-te)*j+t[w]*11+n[w]*8+T*4,e[k+1]=128+_.heat*j-(1-j)*38+a[w]*17,e[k+2]=68+j*(64+_.proud*26-q*38)+n[w]*9+T*5,e[k+3]=96+j*(35+_.heat*.23)-q*34-o[w]*11}d(160,51,6,.02,.07,!1,24,40,13,17,.78),d(85,73,11,-.08,.16,!0,17,36,8,19,.64),m(143,2.1,14,-54,-34,-43,-22),m(59,2.6,11,60,-48,22,-36,.09)}function wo({ground:e,strokes:t}){e(5,13,3,12,1.6),t(93,98,26,.04,.32,!1,8,21,5,7,.52)}function xo({ground:e,strokes:t,crumble:a}){e(19,38,15,21,5),t(126,107,32,-.055,.31,!1,22,31,24,19,.51),t(155,64,10,-.28,.11,!0,19,32,16,16,.83),t(80,49,2.4,.24,.45,!1,28,21,23,11,.32),a(309,3.4,17,-68,42,-57,-33),a(359,1.3,15,52,-39,29,43)}function yo({ground:e,strokes:t,crumble:a}){e(11,28,6,33,2),t(108,152,36,.03,.17,!0,17,35,13,33,.59),t(70,103,16,.04,.03,!0,13,26,9,21,.83),t(75,57,8,-.04,.41,!1,19,30,13,36,.75),a(59,3.1,11,-48,75,-52,-67,.64),a(35,1.41,11,56,-43,8,29)}function bo({ground:e,strokes:t,crumble:a,random:n,signed:o,pull:f,chip:p}){e(18,42,9,43,3),t(80,133,21,.025,.08,!0,18,44,12,66,.46),t(210,71,6,-.08,.28,!1,17,37,15,45,.77);for(let u=0;u<21;u++){const d=n()*K,m=n()*K,l=15+n()**2*83,s=1.4+n()*3.6;f(d,m-l*.31,l,s*3,o()*.085,!0,-8,58,-6,-46,.84);for(let r=0;r<l;r++){const i=(1-r/l)*(.16+n()*.46);i<.07||p(d+.8*o(),m-r,.43+i*s,-21*i,53*i,-12*i,-39*i,.04)}p(d,m,s,-58,109,-64,-97,.56);for(let r=0;r<8;r++)p(d+o()*s*1.8,m+o()*s*1.12,s*n()*.45,-39,81,-32,-66,.45);n()<.46&&f(d-1,m-s,4+n()*8,1,o()*.51,!1,51,-36,25,77,.68)}t(72,46,1.1,.42,.65,!1,53,-45,32,76,.5),a(145,2.1,13,-57,85,-45,-84,.54),a(39,1.47,10,73,-54,7,72,.14)}function ko({ground:e,strokes:t,crumble:a}){e(13,31,7,28,3),t(186,137,11,-.015,.048,!0,16,25,6,39,.45),t(790,29,13,-.28,.81,!1,21,42,13,42,.17),t(166,31,4,-.62,.32,!0,21,36,12,44,.34),t(56,99,1,.35,.67,!0,39,-56,19,53,.26),a(91,1.6,8,-43,59,-33,-58,.62)}function zo({data:e,pool:t,bloom:a,silk:n,random:o,signed:f,ground:p,strokes:u,crumble:d}){p(13,27,6,22,3);const m=new Float32Array(t.length);for(let l=0;l<14;l++){const s=Math.floor(K*o()),r=Math.floor(K*o()),i=15+o()*23,c=i*(1.65+o()),h=f()*.18;for(let g=-Math.floor(c);g<c;g++)for(let w=-Math.floor(i);w<i;w++){const k=(s+w&K-1)+K*(r+g&K-1),T=w/i-h*g/c*(1-(w/i)**2),L=Math.sqrt(T*T+(g/c)**2);if(!(L>=1)&&(m[k]-=i*T*1.76*(1-L)**2,L<.34)){const P=((L<.13?-44:0)+Math.cos(L*42+n[k])*28)*(1-L/.34);e[4*k]+=P,e[4*k+1]+=P*.7,e[4*k+2]+=P*.56}}}for(let l=0;l<t.length;l++){const s=l%K,r=s+7*t[l]+a[l]*1.9+m[l],i=Math.floor(r),c=n[l-s+(i&K-1)],h=n[l-s+(i+1&K-1)],g=c+(r-i)*(h-c),w=.5+.5*Math.cos(r*(Math.PI*2*33/K)+n[l]*.54),k=g*17+(.31-w**3)*22;e[4*l]+=k,e[4*l+1]-=k*1.5,e[4*l+2]+=k*1.1,e[4*l+3]+=k}u(170,160,7,0,.025,!0,24,47,15,38,.67),u(424,93,1.35,0,.043,!0,46,36,36,26,.32),d(62,1.35,9,-55,-37,-42,-19)}function Mo({ground:e,strokes:t,crumble:a}){e(17,39,14,56,6),t(123,110,31,.11,.42,!1,23,42,24,57,.61),t(142,61,13,-.3,.18,!0,19,27,14,43,.68),t(133,46,2.7,-.28,.6,!1,27,41,23,41,.78),a(492,1.4,22,58,25,55,42,.31),a(185,2.6,13,-56,-25,-47,-43,.63)}function So({ground:e,strokes:t,crumble:a}){e(5,21,2,21,1.5),t(38,224,29,.51,.015,!0,17,-47,4,34,.25),t(59,129,2,.51,.01,!0,23,-34,3,41,.6),t(89,107,8,-.01,.035,!0,9,19,1,36,.76),a(49,1.1,19,-27,21,3,-63)}function Do({data:e,ground:t,strokes:a}){t(8,22,7,18,4);for(let n=0;n<K;n++)for(let o=0;o<K;o++){const f=4*(o+n*K),p=o-n&4?o&3:n&3,u=p===0?-16:p===2?12:2;e[f]+=u,e[f+2]+=u*1.5,e[f+3]+=u}a(94,133,14,-.14,.08,!0,13,29,14,12,.42)}function To({ground:e,strokes:t,crumble:a}){e(14,51,5,34,3),t(233,57,14,.48,.28,!0,24,54,15,49,.36),t(326,26,2,-.43,.23,!1,23,41,17,42,.37),a(109,1.66,11,36,42,13,35)}function Eo({ground:e,strokes:t,crumble:a}){e(6,14,4,14,5),t(57,169,23,-.03,.45,!1,8,17,4,14,.56),t(360,14,1,0,.86,!1,33,27,21,26,.38),a(99,1.3,13,-29,36,9,17)}function Ao({ground:e,strokes:t,crumble:a}){e(16,35,17,51,12),t(171,118,23,-.025,.13,!0,26,42,24,58,.72),t(156,57,8,-.23,.48,!1,18,32,22,37,.62),a(1160,2.3,24,54,43,53,44),a(786,1.51,19,-49,-38,-51,-38)}function Ro({ground:e,strokes:t,crumble:a}){e(12,38,16,22,9),t(164,74,24,.23,.66,!1,21,42,18,31,.67),t(109,92,21,-.02,.26,!0,17,34,23,31,.72),a(542,2.1,18,-43,37,-56,-34,.72),a(390,1.34,15,43,-32,41,19)}function Co({ground:e,strokes:t,crumble:a}){e(6,22,4,26,2.4),t(91,131,23,-.065,.12,!1,9,24,4,14,.38),a(51,1.42,18,-39,51,-31,-21,.65)}function Lo({data:e}){e.fill(128)}const Ke=[wo,go,xo,yo,bo,ko,zo,Mo,So,Do,To,Eo,Ao,Ro,Co,Lo];function Po(e=1){const t=K*K*4,a=new Uint8Array(t*Ke.length),n=mo();Ke.forEach((d,m)=>{const l=new Uint8ClampedArray(a.buffer,m*t,t);d(vo(l,n,m))});const{data:o,width:f,height:p}=eo({data:a,width:K,height:K,depth:Ke.length},e),u=new Ln(o,f,p,Ke.length);return u.wrapS=u.wrapT=At,u.magFilter=it,u.minFilter=hn,u.generateMipmaps=!0,u.anisotropy=4,u.colorSpace=Pn,u.needsUpdate=!0,u}const Pt=`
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
`,qo=`
varying vec3 direction;
void main(){
  direction=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  gl_Position.z=0.;
  #endif
}`,Fo=`
uniform float time,night;
uniform vec3 sun;
uniform vec4 mist;
varying vec3 direction;
${Pt}
${Mn}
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
`,jo=`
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
}`,Io=`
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
}`;function mn(e,{sky:t,art:a,vapour:n}){const o=new be({name:"Céu leve",side:Rt,depthWrite:!1,vertexShader:qo,fragmentShader:Fo+(n?Io:jo),uniforms:{...e.u,night:e.u.dusk,...n?{vapour:{value:n}}:{dye:{value:t},leeward:{value:a?.east??t}}}}),f=new qe(new Ct(10,20,12),o);f.name="Evening sky",f.frustumCulled=!1,f.renderOrder=1e3,e.scene.add(f)}function Ht(e=256){const t=new Uint8Array(e*e*4),a=(()=>{let u=917;return()=>(u=u*16807%2147483647)/2147483647})(),n=u=>{const d=new Float32Array(e*e);for(let s=0,r=u,i=.5;s<6&&r<=e;s++,r*=2,i*=.52){const c=Float32Array.from({length:r*r},a);for(let h=0;h<e;h++){const g=h/e*r,w=Math.floor(g),k=g-w,T=k*k*(3-2*k),L=w%r*r,P=(w+1)%r*r;for(let A=0;A<e;A++){const C=A/e*r,x=Math.floor(C),y=C-x,D=y*y*(3-2*y),R=x%r,O=(x+1)%r;d[h*e+A]+=i*((c[L+R]*(1-D)+c[L+O]*D)*(1-T)+(c[P+R]*(1-D)+c[P+O]*D)*T)}}}let m=1e9,l=-1e9;for(const s of d)m=Math.min(m,s),l=Math.max(l,s);return d.map(s=>(s-m)/(l-m))},o=n(4),f=n(8);for(let u=0;u<o.length;u++)t[4*u]=o[u]*255,t[4*u+1]=f[u]*255,t[4*u+3]=255;const p=new un(t,e,e);return p.wrapS=p.wrapT=At,p.magFilter=it,p.minFilter=hn,p.generateMipmaps=!0,p.needsUpdate=!0,p}function _o(e){if(ue)return mn(e,{vapour:Ht()});const t=new be({name:"Céu do Cerrado",uniforms:{...e.u,night:e.u.dusk,mist:e.u.mist,vapour:{value:Ht()}},side:Rt,depthWrite:!1,vertexShader:`varying vec3 direction;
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
      ${Pt}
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
      }`}),a=new qe(new Ct(10,40,22),t);a.name="Evening sky",a.frustumCulled=!1,a.renderOrder=1e3,e.scene.add(a)}function Oo(e,t){if(to==="goiania")return _o(e);if(ue)return mn(e,{sky:t,art:e.art});const a=new be({name:"Hour of the swifts",uniforms:{...e.u,night:e.u.dusk,mist:e.u.mist,dye:{value:t},leeward:{value:e.art.east??t}},vertexShader:`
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
      ${Pt}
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
      }`,side:Rt,depthWrite:!1}),n=new qe(new Ct(10,40,22),a);n.name="Evening sky",n.frustumCulled=!1,n.renderOrder=1e3,e.scene.add(n)}const Ge=`uniform sampler2D film, depths, aura1, aura2, aura3, aura4;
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
`,No=`// The picture of "Baixa" (leve.js): the drawing as it came, its contour in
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
`,Wo=`// Integrate warm and cool air along the actual light path. Blue stores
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
`,$o=`uniform mat4 world;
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
`,Bo=`uniform mat4 previous;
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
`,ge=e=>({value:e}),{smoothstep:Te,clamp:Vt}=$e,Uo=`
uniform sampler2D now,old;
uniform bool valid;
varying vec2 point;
void main(){
  float figure=smoothstep(.13,.88,1.-texture2D(now,point).a);
  gl_FragColor=vec4(figure,valid?texture2D(old,point).x:0.,0.,1.);
}
`;function Zo(e,t,a){const{u:n,camera:o,renderer:f}=e,p=[0,1].map(()=>new Ee(1,1,{depthBuffer:!1,format:qn})),u=new be({vertexShader:a,fragmentShader:Uo,depthTest:!1,depthWrite:!1,uniforms:{now:ge(t.texture),old:ge(null),valid:ge(!1)}}),d={orbit:ge(0),impression:ge(null),previous:ge(new We),speed:ge(new ce),inkLoad:ge(0),slip:ge(new ce),echo:ge(new ce),footprints:ge([new ce,new ce])},m=new We,l=new xe,s=new xe,r=new Fn;let i=0;const c=[0,1].map(()=>new xe);let h=0,g=-1,w=-1,k=0,T=0,L=0;function P(){w=g=-1,T=0;for(const y of d.footprints.value)y.set(0,0,-100,0)}function A(y,D){for(const R of p)R.setSize(Math.ceil(y/2),Math.ceil(D/2));P()}function C(y,D,R){if(!y.contact)return;const O=y[0].y<y[1].y?y[0]:y[1];d.footprints.value[k].set(O.x,O.z,R,D),k=1-k}e.footfall=C,e.cut=P;function x(y,D){const R=e.action,O=n.time.value,W=O-w,_=W>1e-4&&W<.132&&w>=0,F=d.speed.value,z=d.slip.value,b=d.echo.value;if(W===0&&w>=0)return;_||(T=0);const M=_?o.quaternion.angleTo(r)/W:0,S=_?Te(M,.092,.48):0;i=_?i+(S-i)*(1-Math.exp(-W*38)):0,r.copy(o.quaternion),d.orbit.value=e.low?0:.55*i*(1-Te(n.vision.value,.03,.47));const q=e.actor?.root.position,N=R&&(R.mode==="air"||R.mode==="jump"||R.mode==="swing"),j=R?.mode==="land"&&R.impact>9,ne=R?.velocity.length()??0,U=N?Te(ne,5,35):0,oe=d.inkLoad.value,fe=_?Math.exp(-W*(U>oe?8:4.7)):0;d.inkLoad.value=U+(oe-U)*fe;let G=0;if(R&&(N||j)){const H=R.mode==="jump",le=R.mode==="swing",J=j?.042:H?.092:le?.141:.051,X=j?.127:H?.136:le?.151:.133,ae=(R.age-J)/X,re=j?Te(R.impact,9,31):H?.57:le?.94:.76;G=(1-Te(Math.abs(ae),.19,1))*re}if(_&&d.previous.value.multiplyMatrices(m,o.matrixWorld),m.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),w=O,F.set(_?Math.min(1,.01666667/W):0,U,G,R?.hand||1),d.impression.value=p[h].texture,z.set(0,0,0,0),b.set(0,0,0,0),!R||!q||e.low||e.brawling||n.paint.value<.01){T=0;return}if((N||j)&&(L=O),O-L>.25&&!N&&!j){T=0;return}const te=Math.floor(O*20+1e-4);if(l.copy(q),l.y+=1,s.copy(l).project(o),T&&_){for(let H=0;H<T;H++){const le=c[(h+H)%2],J=l.copy(le).applyMatrix4(o.matrixWorldInverse),X=Math.max(.82,-J.z),ae=o.projectionMatrix.elements;J.x=J.x*ae[0]/X,J.y=J.y*ae[5]/X;const re=.117+.027*H,Re=Te(-J.z,.08,1.37),De=Vt((J.x-s.x)*re,-.131,.131)*Re,pe=Vt((J.y-s.y)*re,-.179,.179)*Re;H===0?z.set(De,pe,s.x*.5+.5,s.y*.5+.5):b.set(De,pe,1,0)}b.w=Te(n.focus.value,2.3,5)*(.073*U*U+.808*G)}te===g&&T||(u.uniforms.valid.value=T>0,u.uniforms.old.value=p[h].texture,h=1-h,c[h].copy(q),c[h].y+=1,g=te,T=Math.min(2,T+1),y.material=u,f.setRenderTarget(p[h]),f.render(y,D))}return{draw:x,resize:A,uniforms:d,pigment:Bo,exposure:u}}const Ko=`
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
`;function Go(){const e=new We,t=Array.from({length:4},()=>new xe),a={loadOnWall:{value:0},eyeToWall:{value:new We},grips:{value:t}};function n(o,f){const p=o?.action,u=p?.wall||p?.ascent,d=a.loadOnWall;if(!u||!o.root.visible||!o.wallContacts){d.value=0;return}const m=o.root.position,l=p.wall?.3501:p.holdDist;if(d.value=p.mode==="vault"?1-$e.smoothstep(p.age,.025,.165):$e.smoothstep(p.hoist??p.age,0,.087),!d.value)return;e.set(u.z,0,-u.x,m.z*u.x-m.x*u.z,0,1,0,-m.y,u.x,0,u.z,l-u.dot(m),0,0,0,1);const s=o.wallContacts();for(let r=0;r<4;r++)t[r].copy(s[r]).applyMatrix4(e);a.eyeToWall.value.multiplyMatrices(e,f.matrixWorld)}return{uniforms:a,update:n}}const Ho=`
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
`,He=`
varying vec2 point;
void main(){
  point=uv;
  gl_Position=vec4(position.xy,0.,1.);
}
`,Vo=`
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
`,se=e=>({value:e});function Xo(e){const{renderer:t,scene:a,camera:n,u:o,low:f}=e,u=t.extensions.has("EXT_color_buffer_float")?_n:On,m=f||!1?0:Math.min(4,t.capabilities.maxSamples),l=t.capabilities.reversedDepthBuffer?jn:In,s=new Ee(1,1,{type:u,depthTexture:new Wt(1,1,l),samples:m}),r=ue?[]:[2,4,8,16,32,64].map(()=>new Ee(1,1,{type:u,depthBuffer:!1})),i=ue?null:new Ee(1,1,{depthBuffer:!1,count:2}),c={...o,depths:se(s.depthTexture),nearZ:se(n.near),farZ:se(n.far),invProj:se(n.projectionMatrixInverse),world:se(n.matrixWorld)},h=new be({vertexShader:He,defines:{SOLAR_SHAFT_TAPS:f?7:14,LIGHT_SAMPLES:f?5:10,LIGHT_ORIGIN:"vec2(12.,84.)","PLAN(q)":".5+(q)*(1./5600.)"},fragmentShader:Wo.replace("/* shadows */",()=>xt),depthTest:!1,depthWrite:!1,uniforms:{...c,streetLight:no()}}),g=new be({vertexShader:He,fragmentShader:Vo,depthTest:!1,depthWrite:!1,uniforms:{source:se(null),footprint:se(new Le),seed:se(!1)}});e.rain=se(null),e.lightOrigin=M=>{h.uniforms.lightOrigin=M,Object.assign(h.defines,{MOVING_LIGHT:1,LIGHT_ORIGIN:"lightOrigin"}),h.needsUpdate=!0},e.lightPlan=(M,S,q)=>{h.uniforms.streetLight={value:M},h.uniforms.planCentre={value:new Le(S[0],S[1])},h.uniforms.planScale={value:new Le(1/q[0],1/q[1])},Object.assign(h.defines,{OWN_PLAN:1,"PLAN(q)":".5+((q)-planCentre)*planScale"}),h.needsUpdate=!0},ue&&(e.footfall=()=>{},e.cut=()=>{});const w=ue?null:Zo(e,s,He),k=ue?null:Go(),T=ue?No.replace("/* cidade */",()=>Ge.slice(Ge.indexOf("vec3 apaga("),Ge.indexOf("void main(){"))):Ge.replace("/* actor */",()=>Ho).replace("/* water */",()=>$o).replace("/* gesture */",()=>w.pigment).replace("/* contact */",()=>Ko),L=new be({vertexShader:He,fragmentShader:T,depthTest:!1,depthWrite:!1,defines:f?{SHORT_TRACE:1}:{},uniforms:ue?{...c,film:se(s.texture),stepSize:se(new Le)}:{...c,...w.uniforms,...k.uniforms,film:se(s.texture),stepSize:se(new Le),rain:e.rain,rainy:se(!1),shafts:se(i.texture),reflected:se(i.textures[1]),shaftPx:se(new Le),aura1:se(r[1].texture),aura2:se(r[2].texture),aura3:se(r[3].texture),aura4:se(r[5].texture)}}),P=new qe(new yt(2,2),g);P.frustumCulled=!1;const A=new Nn(-1,1,1,-1,0,1),C=new Wn,x=new WeakSet;let y=!1;function D(M){const S=Array.isArray(M.material)?M.material:[M.material];for(const q of S)!q?.isShaderMaterial||q.uniforms.mist||q.onBeforeCompile===e.frame?.compile||!q.fragmentShader.includes("uniform vec4 mist")||(q.uniforms.mist=o.mist,q.vertexShader.includes("uniform vec4 mist")||(q.defines.FACETS=1,q.needsUpdate=!0))}function R(M){if(!y){if(P.material=L,t.setRenderTarget(null),t.compile(P,A,a),t.setRenderTarget(M),!ue)for(const S of[h,g,w.exposure])P.material=S,t.compile(P,A,a);y=!0}}e.warm=async()=>{await e.step("programs");const M=t.getRenderTarget(),S=new Ee(1,1,{type:u});R(S),a.traverse(D),t.setRenderTarget(S),t.compile(a,n),t.getContext().flush(),t.setRenderTarget(M),S.dispose(),await e.step("made")},e.stand=()=>new Ee(1,1,{type:u,depthTexture:new Wt(1,1,l),samples:s.samples}),e.prime=()=>{const M=t.getRenderTarget();R(s);for(const S of a.children)x.has(S)||(S.traverse(D),C.children.push(S),x.add(S));C.children.length&&(t.setRenderTarget(s),t.compile(C,n,a),C.children.length=0,t.getContext().flush()),t.setRenderTarget(M)};let O=f?5:3,W=1,_=1;function F({samples:M=s.samples,shaftDivisor:S=O}){M=Math.min(M,t.capabilities.maxSamples),s.samples!==M&&(s.samples=M,s.dispose()),O!==S&&(O=S,z(W,_))}function z(M,S){if(W=M,_=S,s.setSize(M,S),L.uniforms.stepSize.value.set(1/M,1/S),ue)return;w.resize(M,S),r.forEach((N,j)=>{N.setSize(Math.max(1,M>>j+1),Math.max(1,S>>j+1))});const q=O;i.setSize(Math.ceil(M/q),Math.ceil(S/q)),L.uniforms.shaftPx.value.set(1/i.width,1/i.height)}function b(M){if(t.setRenderTarget(s),t.render(a,n),ue){c.nearZ.value=n.near,c.farZ.value=n.far,P.material=L,t.setRenderTarget(null),t.render(P,A);return}let S=s;P.material=g;for(const q of r){g.uniforms.source.value=S.texture;const j=(g.uniforms.seed.value=S===s)?.86:1.14;g.uniforms.footprint.value.set(j/S.width,j/S.height),t.setRenderTarget(q),t.render(P,A),S=q}c.nearZ.value=n.near,c.farZ.value=n.far,o.paint.value>.001&&(P.material=h,t.setRenderTarget(i),t.render(P,A)),w.draw(P,A),k.update(M,n),P.material=L,L.uniforms.rainy.value=!!e.rain.value&&Math.abs(n.position.x-12)<66&&Math.abs(n.position.z)<64&&n.position.y>-2.51&&n.position.y<29,t.setRenderTarget(null),t.render(P,A)}return{expose:b,resize:z,tune:F}}function Ve(e,t,a){const n=o=>a+Math.sign(o)*(Math.abs(o)<70?Math.abs(o)*3.2:224+(Math.abs(o)-70)*10);return Float32Array.from({length:e},(o,f)=>n(((f+.5)/e-.5)*t))}function Pe(e,t){let a=0,n=e.length;for(;a<n;){const o=a+n>>1;e[o]<t?a=o+1:n=o}return a}function Yo(e){const t=e.renderer.getContext(),a=t.getParameter(t.MAX_3D_TEXTURE_SIZE),n=Math.min(a,e.low?192:304),o=Math.min(a,e.low?240:384),f=e.low?20:29,p=new $n(new Uint8Array(4*n*o*f),n,o,f);p.name="Shop light",p.magFilter=p.minFilter=it,p.needsUpdate=!0,e.u.boroughLight={value:p};let u=Ve(n,304,12),d=Ve(o,384,84);const m=Float32Array.from({length:f},(s,r)=>17*Math.expm1((r+.5)*29/(8.25*f))-27),l=s=>s*s;e.glow=(s,r,i,c,h,g=1)=>{const w=p.image.data;if(!w||!Number.isFinite(s+r+i+c+g)||c<=0||g<=0)return;const k=1/(c*c),T=(h>>16&255)/255,L=(h>>8&255)/255,P=(h&255)/255,A=T*T,C=L*L,x=P*P,y=Pe(u,s-c),D=Pe(u,s+c),R=Pe(m,r-c),O=Pe(m,r+c),W=Pe(d,i-c),_=Pe(d,i+c);for(let F=R;F<O;F++)for(let z=W;z<_;z++){const b=k*(l(r-m[F])+l(i-d[z]));if(b>=1)continue;let M=(F*o+z)*n+y<<2;for(let S=y;S<D;S++,M+=4){const q=b+k*l(s-u[S]);if(q>=1)continue;const N=g*126*l(1-q)/(1+5.4*q);w[M]=Math.min(255,w[M]+Math.round(A*N)),w[M+1]=Math.min(255,w[M+1]+Math.round(C*N)),w[M+2]=Math.min(255,w[M+2]+Math.round(x*N))}}},e.glowCentre=(s,r)=>{u=Ve(n,304,s),d=Ve(o,384,r),p.image.data?.fill(0)}}const Jo=`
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
}`,Qo=`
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
}`;function ea(e){const t=new Bn,a=[],n=[];for(let l=0;l<=6;l++){a.push(-1,l/6,0,1,l/6,0);const s=l*2;l&&n.push(s-2,s,s-1,s,s+1,s-1)}t.setAttribute("position",new Un(a,3)),t.setIndex(n),t.instanceCount=1632;let o=71773;const f=Float32Array.from({length:t.instanceCount*4},()=>((o=Math.imul(o,1664525)+1013904223)>>>0)/4294967296);t.setAttribute("seed",new tt(f,4));const p={value:0},u={value:new xe},d=new be({uniforms:{...e.u,pressure:p,current:u},transparent:!0,depthWrite:!1,vertexShader:Jo,fragmentShader:Qo}),m=new qe(t,d);m.userData.dynamic=!0,m.name="Flecks of air",m.frustumCulled=!1,m.visible=!1,e.scene.add(m),e.tick(()=>{const l=e.action,r=l&&(l.mode==="air"||l.mode==="swing"||l.mode==="jump")?l.velocity.length():0;m.visible=r>37&&e.u.paint.value>.001,m.visible&&(u.value.copy(l.velocity),p.value=$e.smoothstep(r,37,99),t.instanceCount=p.value>.25?1632:620)})}const{smoothstep:Xe,clamp:ta}=$e,Ye=[{screen:0,hatch:0,ink:.6,plates:.7,ghost:0,group:0,rim:.6,glass:1,rooms:1,layers:0,glow:0,flourish:0},{screen:.8,hatch:.8,ink:1,plates:1,ghost:.7,group:0,rim:1,glass:1,rooms:1,layers:0,glow:.7,flourish:1},{screen:1,hatch:1,ink:1,plates:1,ghost:1,group:0,rim:1,glass:1,rooms:1,layers:0,glow:1,flourish:1}],na=1/96,oa={burst:0,lines:1,impact:2},aa=.8;function ra(e){const{u:t,camera:a}=e,n={...Ye[2]},o=t.tone={value:new ce},f=t.grade={value:new ce},p=t.press={value:new ce},u=t.extra={value:new ce},d=t.mist={value:new ce},m=t.burst={value:new ce(.5,.5,1,0)},l=t.dash={value:new ce(.5,.5,0,0)},s=t.panel={value:new ce(.5,.5,1,0)},r=[m,l,s].map((F,z)=>({uniform:F,at:new xe,start:-10,life:[.3,.2,.34][z],power:0})),i=new xe;let c=2,h=0,g=!1,w=!1,k="ground",T=0,L=0,P=!0,A=2,C=2;function x(F){return A=ta(Math.round(F),0,Ye.length-1),c=Math.min(A,C),Object.assign(n,Ye[c]),c}function y(F){const z=F<.7?0:F<.8?Math.min(C,1):F<.88?1:F<.96?Math.max(C,1):2;z!==C&&(C=z,x(A))}function D(F){i.copy(F.at).project(a);const z=i.z>1;F.uniform.value.x=z?.5:i.x*.5+.5,F.uniform.value.y=z?.5:i.y*.5+.5}function R(F,z,b=1){const M=r[oa[F]];!M||!(b>0)||n.flourish<=0||(z?M.at.copy(z):a.getWorldDirection(M.at).multiplyScalar(30).add(a.position),M.start=t.time.value,M.power=Math.min(1.5,b),F==="impact"&&b>.6&&(h=b>1?.05:.034,g=!0))}function O(F){const z=e.action;if(!P||!z||!e.actor)return;const b=e.actor.root.position,M=z.velocity.length();z.mode==="swing"&&k!=="swing"&&T>26&&R("burst",z.anchor||b,Xe(T,26,58)*.75+.35),z.mode==="land"&&k!=="land"&&z.impact>19&&R("impact",b,Xe(z.impact,19,44)*.9+.3);const S=z.mode==="air"||z.mode==="jump",q=z.dive&&S&&z.velocity.y<-24,N=S||z.mode==="swing",j=q?Xe(M,34,70):N?.55*Xe(M,50,76):0,ne=Math.max(j,N&&M>12?aa*(e.actor.pace?.peak??0):0);if(L+=(ne-L)*(1-Math.exp(-F*(ne>L?5:9))),L>.02){const U=r[1];U.at.copy(z.velocity).normalize().multiplyScalar(60).add(a.position),U.start=t.time.value,U.power=L}k=z.mode,T=z.mode==="swing"?0:Math.max(0,-z.velocity.y)*.6+M*.4}e.tick((F,z)=>{const b=t.paint.value;if(w=z>0&&h>z*.6&&!g,w){h-=z;for(const S of r)S.start+=z;return}g||(h=0),g=!1,z>0&&O(z);const M=2*Math.tan(a.fov*Math.PI/360);o.value.set(n.screen*b,n.hatch*b,M*na,n.rooms*b),f.value.set(n.group*b,n.rim*b,n.glass*b,n.layers*b),p.value.set(n.ink,n.plates,n.ghost,n.glow),u.value.set(n.flourish*b,0,0,0),d.value.x=n.layers*b,d.value.y=t.dusk?.value??0;for(const S of r){const q=(F-S.start)/S.life,N=q>=0&&q<1;S.uniform.value.z=N?q:1,S.uniform.value.w=N?S.power*n.flourish*b:0,N&&D(S)}});function W(F){return Object.assign(F,{transparent:!0,depthWrite:!1,blending:Gn,blendEquation:Kn,blendSrc:ht,blendDst:ht,blendSrcAlpha:Zn,blendDstAlpha:ht})}function _(F){return Object.assign(W(F),{blendSrc:Vn,blendDst:Hn})}return x(e.low?1:2),e.flourish=R,e.beam=W,e.mark=_,e.look={gain:n,levels:Ye,quality:x,fit:y,flourish:R,get level(){return c},set(F,z){F in n&&(n[F]=+z)},auto(F){P=!!F},held:()=>w,cut(){h=0,w=g=!1,k="ground",T=L=0;for(const F of r)F.start=-10}},e.look}const ke=[{name:"full",samples:4,softShadows:!0,shaftDivisor:3,detail:1,crowd:1,floor:.4},{name:"trim",samples:2,softShadows:!0,shaftDivisor:3,detail:.85,crowd:1,floor:.7},{name:"lean",samples:0,softShadows:!1,shaftDivisor:5,detail:.7,crowd:.8,floor:1},{name:"bare",samples:0,softShadows:!1,shaftDivisor:6,detail:.5,crowd:.6,floor:1.18},{name:"leve",samples:0,softShadows:!1,shaftDivisor:6,detail:.4,crowd:.5,floor:1}],sa=["auto","high","low","leve"],ot=[1,.8,.62],ia={high:{most:3110400,least:695e3},low:{most:11e5,least:43e4},leve:{most:25e4,least:128e3}},rt=(e,t,a)=>Math.max(t,Math.min(a,e));function la({tier:e="high",mode:t="auto",pin:a,hold:n,limit:o}={}){const f=new Set,p=()=>a>=0&&a<ke.length?[a,a]:e==="leve"?[4,4]:t==="high"?[0,0]:t==="low"?[3,3]:e==="low"?[2,3]:[0,3],u=n>=0&&n<ot.length,d=()=>u?n:a>=0&&a<ke.length||t==="high"?0:ot.length-1,m=r=>o?.samples>=0?{...ke[r],samples:Math.min(ke[r].samples,o.samples)}:ke[r],l={tier:e,mode:t,level:p()[0],scale:1,effort:0,...m(p()[0]),on(r){return f.add(r),()=>f.delete(r)},get range(){return p()},get budget(){const r=ia[e==="leve"||t==="auto"?e:t];return o?.most<r.most?{most:o.most,least:Math.min(r.least,o.most)}:r},setLevel(r){const[i,c]=p();return r=rt(r,i,c),r===l.level&&l.name===ke[r].name?!1:(s(r,l.effort),!0)},setEffort(r){return r=rt(r,u?n:0,d()),r===l.effort?!1:(s(l.level,r),!0)},setMode(r){if(!sa.includes(r))return!1;t=l.mode=r;const i=l.setLevel(l.level);return!l.setEffort(Math.min(l.effort,d()))&&!i&&f.forEach(c=>c(l)),!0}};function s(r,i){const c=ot[i];Object.assign(l,m(r),{level:r,effort:i,detail:ke[r].detail*c,crowd:ke[r].crowd*c});for(const h of f)h(l)}return u&&s(l.level,n),l}function Sr(e,t,a,n=1){const{most:o,least:f}=e.budget,p=Math.min(n,Math.sqrt(o/(t*a))),u=Math.max(.54,Math.min(1,Math.sqrt(f/(t*a))/p));return{nominal:p,lowest:u}}const Xt={quiet:1.5,most:10};function Dr(e,{goal:t=50,now:a=()=>performance.now(),arriving:n=null,waits:o=!0,climbs:f=!1}={}){let p=60,u=.54,d=20,m=0,l=null,s=null,r=0,i=0,c=0,h=8,g=null,w=0,k=!1,T=-1/0,L=null;const P=[],A=[],C=[],x=b=>Math.max(u*.8,1-(1-u)*ke[b].floor),y=()=>({level:e.level,scale:e.scale,effort:e.effort});function D(b,M,S=e.effort){const q=e.setLevel(b),N=e.setEffort(S);M=rt(M,x(e.level),1);const j=Math.abs(M-e.scale)>.004;return j&&(e.scale=M),(q||N||j)&&(d=3),j}function R(b,M){const{level:S,scale:q,effort:N}=e,j=x(S),[,ne]=e.range;return M?e.setEffort(N+1)?(d=3,!1):null:q>j+.004?D(S,Math.max(j,q*rt(Math.sqrt(b/(t+4)),.8,.94))):S<ne?D(S+1,q):null}function O(){const{level:b,scale:M,effort:S}=e,[q]=e.range;return S>0?D(b,M,S-1):b>q&&M>=x(b-1)-.004?D(b-1,M):M<.996?D(b,Math.min(1,M+.075)):null}function W(){P.length=A.length=0}const _=()=>s.start*1.04**Math.min(3,s.steps);function F(b,M){const S=M?s.from:s.at,q=M?s.start:s.best;return S.effort===e.effort&&i>.4&&(w=b+30),p=Math.max(24,q),s=l=null,m=0,D(S.level,S.scale,S.effort)}function z(b,M=0){if(n?.()&&(T=a()/1e3),d>0)return d--,!1;P.push(Math.min(.28,b)),A.push(M);let S=0;for(const X of P)S+=X;if(P.length<9||S<1.05)return!1;C.length=0;for(const X of P)C.push(X);C.sort((X,ae)=>X-ae);const q=2.5*C[C.length>>1];let N=0,j=0,ne=0;for(let X=0;X<P.length;X++)P[X]<=q&&(N++,j+=P[X],ne+=A[X]);W();const U=N/j;i=ne/N/1e3*U;const oe=r||U,fe=(U+oe)/2;r=U,Math.min(U,oe)>p&&(p=Math.min(U,oe));const G=Math.min(t,.88*p),te=Math.min(57,.96*p),H=a()/1e3;let le=!1;const J=H-T<Xt.quiet;if(s&&!J&&s.steps>=3&&fe<_())return F(H,!0);if(l&&!J){if(U>=l.fps*1.04)s.best=U,s.at=y(),s.misses=0;else if(++s.misses>=2)return F(H,fe<s.start*1.04);l=null}if(U<G||k&&i>.8&&e.effort<ot.length-1){m=0,g&&H-g.since<6&&(c=H+h,h=Math.min(120,h*2),g=null);const X=i>.5||H<w;if(J&&o&&!X){if(L??=H,H-L<Xt.most)return!1;L=H}else L=null;if(!s&&oe>=G)return!1;const ae=y(),re=R(U,X);if(re===null&&J)return!1;if(re===null&&s&&s.misses)return F(H,fe<s.start*1.04);re===null?(p=Math.max(24,p-(p-U)*.3),s=null):(s??={at:ae,best:U,from:ae,start:fe,misses:0,steps:0},s.steps++,s.calm=0,l={fps:fe},le=re)}else{if(s&&!l&&!J&&++s.calm>=3){if(fe<_())return F(H,!0);s=null}if(U>=te&&(k?i<.55:i<.5||e.effort>0)){if(L=null,++m>3&&H>=c){if(J&&!e.effort&&!(f&&m>5))return!1;m=0;const X=O();X!==null&&(g={since:H},le=X)}g&&H-g.since>h&&(g=null,h=8)}else m=0,L=null}return le}return{frame:z,reset:W,fit(b){return u=b,D(e.level,e.scale)},beat(b){k=!!b,p=b||60,r=0,m=0,l=s=null,W()},get peak(){return p}}}const pt={33321:1,33323:2,32856:4,35907:4,34842:8,34836:16,36208:16,33189:2,33190:4,36012:4},ca={34962:34964,34963:34965,35345:35368,35051:35053,35052:35055,36662:36662,36663:36663,35982:35983,3553:32873,34067:34068,32879:32874,35866:35869,36161:36007},Yt=34067,fa=32879,ua=36161,mt=new WeakMap;function ha(e){if(mt.has(e))return mt.get(e);const t={buffers:0,textures:0,renderbuffers:0,unknown:0};let a=new WeakMap,n=new WeakMap,o=0;const f=()=>{a=new WeakMap,n=new WeakMap,t.buffers=t.textures=t.renderbuffers=t.unknown=0},p=c=>{const h=ca[c>=34069&&c<=34074?Yt:c];return h?e.getParameter(h):null},u=(c,h,g)=>{h&&(t[c]+=g-(a.get(h)??0),a.set(h,g))},d=(c,h)=>{const g=e[c];typeof g=="function"&&(e[c]=function(...w){o++;try{h(...w)}catch{}return g.apply(e,w)})},m=()=>{t.unknown++};d("bufferData",(c,h,g,w=0,k=0)=>{const T=h?.BYTES_PER_ELEMENT??1;u("buffers",p(c),typeof h=="number"?h:h?k?k*T:h.byteLength-w*T:0)});const l=(c,h,g,w,k,T=1)=>{const L=pt[g];if(!L)return m();let P=0;for(let A=0;A<h;A++)P+=Math.max(1,w>>A)*Math.max(1,k>>A)*(c===fa?Math.max(1,T>>A):T);u("textures",p(c),P*L*(c===Yt?6:1))};d("texStorage2D",l),d("texStorage3D",l);const s=(c,h,g,w,k,T)=>{const L=pt[g],P=p(c);if(!L)return m();if(!P)return;const A=n.get(P)??n.set(P,new Map).get(P),C=c*32+h,x=w*k*T*L;u("textures",P,(a.get(P)??0)+x-(A.get(C)??0)),A.set(C,x)};d("texImage2D",(...c)=>c.length<9?m():s(c[0],c[1],c[2],c[3],c[4],1)),d("texImage3D",s);for(const c of["compressedTexImage2D","compressedTexImage3D","copyTexImage2D"])d(c,m);const r=(c,h,g,w)=>{const k=pt[h];if(!k)return m();u("renderbuffers",p(ua),g*w*k*Math.max(1,c))};d("renderbufferStorage",(c,h,g,w)=>r(1,h,g,w)),d("renderbufferStorageMultisample",(c,h,g,w,k)=>r(h,g,w,k));for(const[c,h]of[["deleteBuffer","buffers"],["deleteTexture","textures"],["deleteRenderbuffer","renderbuffers"]])d(c,g=>{!g||!a.has(g)||(t[h]-=a.get(g),a.delete(g))});e.canvas?.addEventListener?.("webglcontextlost",f);const i=()=>(e.isContextLost?.()&&f(),{...t,total:t.buffers+t.textures+t.renderbuffers,calls:o});return mt.set(e,i),i}const Jt=[{power:"high-performance",wait:0},{power:"default",wait:0},{power:"high-performance",wait:1e3},{power:"default",wait:2e3}],da=8e3,vn=e=>new Promise(t=>setTimeout(t,e));function pa(e){try{return!!e.getContext("webgl2")?.isContextLost()}catch{return!1}}async function ma(e,t=vn){const a=e.getContext("webgl2"),{width:n}=e,o=new Uint8Array(4);for(const f of[n+1,n])if(a.clear(a.COLOR_BUFFER_BIT),a.readPixels(0,0,1,1,a.RGBA,a.UNSIGNED_BYTE,o),e.width=f,await t(50),a.isContextLost())return!1;return!0}function va(e){const t=e.getExtension("WEBGL_provoking_vertex");return t?.provokingVertexWEBGL(t.FIRST_VERTEX_CONVENTION_WEBGL),!!t}async function Tr(e,t,a,{now:n=()=>performance.now(),sleep:o=vn,test:f=ma}={}){const p=n();for(let u=0;;u++)try{const d=t(e,Jt[u].power);if(u&&!await f(e,o))throw new Error("A graphics context lost at its first work");return{renderer:d,tried:u+1}}catch(d){const m=Jt[u+1];if(!m||!pa(e)||n()-p+m.wait>da)throw d;e=a(e),m.wait&&await o(m.wait)}}function ga(e=Xn.prototype){e.updateMatrixWorld.poda||(e.updateMatrixWorld=function(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const a=this.children;for(let n=0;n<a.length;n++){const o=a[n];if(o.visible===!1){t&&(o.matrixWorldNeedsUpdate=!0);continue}!t&&o.matrixAutoUpdate===!1&&o.matrixWorldNeedsUpdate===!1&&o.children.length===0||o.updateMatrixWorld(t)}},e.updateMatrixWorld.poda=!0)}const wa=9e3,xa={share:.36,error:.005};function ya(e){const t=new WeakSet,a=new Map;let n=null,o=0,f=!1,p=-1/0;function u(d){const m=d.index,l=d.getAttribute("position");if(t.add(d),!m?.array?.length||!l?.array?.length||l.isInterleavedBufferAttribute||l.itemSize!==3)return;try{n??=new Worker(new URL(""+new URL("shade-worker-OCrXWlPD.js",import.meta.url).href,import.meta.url),{type:"module"})}catch{f=!0;return}n.onmessage??=({data:g})=>{a.get(g.id)?.(g.index),a.delete(g.id),a.size||(n.terminate(),n=null)};const s=o++,r=m.constructor,i=m.array.constructor;a.set(s,g=>{d.index!==m||!(g?.length>300)||g.length>.9*m.count||d.setIndex(new r(i.from(g),1))});const c=Uint32Array.from(m.array),h=Float32Array.from(l.array);n.postMessage({id:s,index:c,position:h,options:xa},[c.buffer,h.buffer])}e.tick(d=>{if(f||d-p<.7&&d>=p)return;p=d;let m=1;e.scene.traverse(l=>{if(!m||!l.isSkinnedMesh||!l.visible)return;const s=l.geometry;s?.index&&!s.groups.length&&s.index.count/3>wa&&!t.has(s)&&(m--,u(s))})})}const we=e=>({value:e});function Er(e,t="high-performance"){const a=new bn({canvas:e,alpha:!1,antialias:!1,depth:!1,powerPreference:t,reversedDepthBuffer:!0});return va(a.getContext()),a}function Ar(e,{sky:t,art:a={},low:n=!1,portions:o=!1,sheets:f=null,quality:p=la({tier:n?"low":"high"})}){const u=e.domElement;e.info.autoReset=!1,ga();const d=new Yn(44,1,.097,7800),m=e.capabilities.reversedDepthBuffer;function l(z,b){if(!m)return z(b);const M=e.state.buffers.depth;M.setReversed(!1),M.setClear(1);try{return z(b)}finally{M.setReversed(!0)}}const s=new $t,r=[],i=[],c={time:we(0),night:we(0),sun:we(new xe(.26,.225,-.94).normalize()),focus:we(4.65),wind:we(.55),lit:we(1),paint:we(1),sunRay:we(new xe),dusk:we(0),vision:we(0),weave:we(Po(f?.shares.weave))},h={canvas:u,renderer:e,scene:s,camera:d,low:n,portions:o,sheets:f,u:c,art:a,quality:p,shapes:i,ticks:r,tick(z){r.push(z)},untick(z){const b=r.indexOf(z);b>=0&&(r[b]=null)},async step(z,b){b?.()},held:ha(e.getContext()),solid(z,b,M,S,q,N,{yaw:j=0,r:ne=0,slope:U=0,tag:oe="building",grip:fe=!0,roof:G=!0,camera:te=!0,player:H=!0}={}){i.push({x:z,y:b,z:M,w:S,h:q,d:N,yaw:j,r:ne,tag:oe,grip:fe,roof:G,camera:te,player:H,slope:U})},lajes:[],laje(z,b={}){h.lajes.push({pts:z,...b})},movers:()=>[],box:(z,b,M,S,q,N,j)=>h.solid(z,b,M,S,q,N,{tag:"prop",grip:!1,roof:!1,camera:j!=="player",player:j!=="camera"}),disc:(z,b,M,S,q,N)=>h.solid(z,b,M,S*2,q,S*2,{r:S,tag:"prop",grip:!1,roof:!1,camera:N!=="player",player:N!=="camera"})},g=ra(h);let w=!0;const k=Tn(h);Yo(h),ho(h);const T=po(h);Oo(h,t),ea(h);const L=Xo(h);ue&&ya(h);const P={full:2,trim:2,lean:1,bare:0,leve:0};function A(){c.solar_low.value=!p.softShadows,L.tune(p),g.quality(p.print??P[p.name]??2)}p.on(A),A();const C=h.cut;h.cut=()=>{C(),g.cut()};let x,y=0,D=0,R=1;h.finish=()=>{x=T(),l(k.bake)},h.rebake=z=>l(k.bake,z),h.resize=(z,b)=>{h.act?.("size"),z=Math.max(1,Math.round(z)),b=Math.max(1,Math.round(b)),(u.width!==z||u.height!==b)&&e.setSize(z,b,!1);const M=F?Math.floor(z/2):z;F&&(e.setViewport(0,0,z,b),e.setScissor(0,0,z,b)),d.aspect=M/b,d.updateProjectionMatrix(),L.resize(M,b),w=!0;const S=u.clientWidth*u.clientHeight;S!==y&&(y=S,D=z*b/(R*R)),D=Math.max(D,z*b),R=Math.sqrt(z*b/D),g.fit(R)};function O(){const z=[],b=[],M=[],S=new Ee(1,1),q=o?En():null;s.traverse(j=>{j.visible||(j.visible=!0,z.push(j)),(j.isMesh||j.isLine||j.isPoints)&&(j.frustumCulled&&(j.frustumCulled=!1,b.push(j)),q&&!Object.hasOwn(j,"onAfterRender")&&(j.onAfterRender=q,M.push(j)))});const N=e.getRenderTarget();try{e.setRenderTarget(S),e.render(s,d)}finally{e.setRenderTarget(N);for(const j of z)j.visible=!1;for(const j of b)j.frustumCulled=!0;for(const j of M)delete j.onAfterRender;S.dispose()}}const W=new Jn({visible:!1});h.send=z=>{if(!z.length)return;const b=new $t,M=e.sortObjects,S=e.autoClear;b.matrixWorldAutoUpdate=!1;for(const q of z){const N=new qe(q.geometry,W);N.frustumCulled=!1,b.add(N);const j=Sn(q.geometry);j&&e.initTexture(j)}try{e.sortObjects=e.autoClear=!1,e.render(b,d)}finally{e.sortObjects=M,e.autoClear=S}};let _=!1,F=0;return h.halve=z=>{F=z?1:0;const{width:b,height:M}=u;e.setScissorTest(!!z),e.setViewport(0,0,b,M),e.setScissor(0,0,b,M),h.resize(b,M)},h.half=z=>{const b=Math.floor(u.width/2);e.setViewport(z?u.width-b:0,0,b,u.height),e.setScissor(z?u.width-b:0,0,b,u.height)},h.render=(z,b,M,S)=>{if(!_){_=!0;for(const j of e.info.programs)j.getUniforms();O()}e.info.reset(),c.time.value=z,d.updateMatrixWorld(),c.sunRay.value.copy(c.sun.value).transformDirection(d.matrixWorldInverse);const{frame:q}=Fe;let N=Fe.now();for(const j of r)j?.(z,b,d,M);if(r.includes(null)&&r.splice(0,r.length,...r.filter(Boolean)),ue){const j=Dn(d.position.y);Math.abs(d.far-j)>.5&&(d.far=j,d.updateProjectionMatrix())}q.world=-N+(N=Fe.now()),!(!w&&b>0&&!F&&g.held())&&(w=!1,x?.(S),l(k.update,S),q.shadow=-N+(N=Fe.now()),L.expose(S),q.draw=Fe.now()-N)},h}const he=e=>"<kbd>"+e+"</kbd>",_e=(e,t,a)=>`
  <button data-panel="${e}" type="button" aria-haspopup="dialog" hidden>
    ${a==="swatch"?'<i class="swatch"></i>':ze(a)}<span>${t}</span>
  </button>`,vt=(e,t,a,n="")=>`
  <button data-do="${e}" type="button"${n?` aria-keyshortcuts="${n==="Esc"?"Escape":n}"`:""}>
    ${ze(a)}<span>${t}</span>${n?he(n):""}
  </button>`,Oe=(e,t,a)=>n=>n[e]?{on:!0,value:"Sim",icon:t}:{on:!1,value:"Não",icon:a},ba={auto:"Auto",leve:"Baixa",low:"Média",high:"Alta"},ka=e=>ba[e]??e[0].toUpperCase()+e.slice(1),Dt=[{do:"toggleSound",name:"Som",show:Oe("sound","sound","muted")},{do:"turnSky",name:"Céu",choice:!0,show:e=>({value:Ue[e.sky]??Ue.ciclo,icon:e.sky==="noite"?"moon":"sun"})},{do:"turnRain",name:"Chuva",choice:!0,show:e=>({value:Ue[e.rain]??Ue.passa,icon:"rain"})},{do:"quality",name:"Imagem",choice:!0,show:e=>({value:ka(e.quality||"auto"),icon:"gauge"})},{do:"toggleAssist",name:"Câmera segue",label:"A câmera segue você",show:Oe("assist","auto","manual")},{do:"toggleHaptics",name:"Vibrar",label:"Vibrar",only:["touch","controller"],able:(e,t)=>t==="touch"?e.pulse:e.rumble,show:Oe("haptics","pulse","still")},{do:"fullscreen",name:"Tela cheia",only:["keys","controller"],able:e=>e.fullscreen,show:Oe("fullscreen","full","full")},{do:"toggleMusic",name:"Radio",label:"Radio",show:Oe("music","radio","quiet")}],gn=(e,t)=>(e.label||e.name)+("on"in t&&!e.choice?"":": "+t.value),wn=(e,t,a={})=>(!e.only||e.only.includes(t))&&(!e.able||!!e.able(a,t));function za(e,t,a={},n="keys"){const o=e.show(t),f=e.choice?"choice":"switch",p=wn(e,n,a)?"":" hidden",u="on"in o?` aria-pressed="${o.on}"`:"";return`<button data-do="${e.do}" type="button" class="${f}"${u} aria-label="${gn(e,o)}"${p}>${ze(o.icon)}<span>${e.name}</span><b>${o.value}</b></button>`}function Ma({signup:e=!1,state:t={},device:a={},mode:n="keys"}={}){return`
        <div class="page">
        <header>
          <h2 id="pause-title">Ajustes</h2>
          ${vt("resume","Voltar","play","Esc")}
        </header>
        <div class="actions" role="group" aria-label="Menu">
          ${_e("entry","Account","swatch")}
          ${_e("crowd","Multiplayer","people")}
          ${vt("board","Leaderboard","trophy","Tab")}
          ${_e("map","Map","map")}
          ${_e("controls","Controles","keys")}${_e("songs","Músicas","radio")}
          ${vt("reset","Recomeçar","reset","R")}
        </div>
        <div class="actions make">
          <button data-do="maker" type="button" hidden>${ze("brick")}<span>Voltar a montar</span></button>
          <button data-do="leaveCourse" type="button" hidden>${ze("exit")}<span>Sair do percurso</span></button>
          <button data-do="ownCourse" type="button" hidden>${ze("course")}<span>Seu percurso</span></button>
        </div>
        <div class="settings" role="group" aria-label="Ajustes">
          ${Dt.map(o=>za(o,t,a,n)).join(`
          `)}
        </div>
        </div>
        ${oo(e)}`}function Sa(e,t){let a=[];function n(){for(const o of a){const f=e.open?e:o.home;o.node.parentNode!==f&&(o.back(),f.append(o.node))}}return{place:n,keep(o,f=()=>!1,{home:p=t,pad:u=!0}={}){if(!o){a=[];return}a=a.filter(d=>d.node!==o).concat({node:o,back:f,home:p,pad:u}),n()},back:()=>!!e.open&&a.reduce((o,f)=>f.back()||o,!1),buttons:()=>a.filter(o=>o.pad&&e.contains(o.node)).flatMap(o=>[...o.node.matches?.("button")?[o.node]:[],...o.node.querySelectorAll("button")]).filter(o=>!o.closest?.("[data-nopad]"))}}const gt=(e,t)=>`
  <button data-hold="${e}" type="button" aria-label="${t}">
    ${bt}${ze(e)}
  </button>`;function Da(e){return`
    <div class="play">
      <div class="cue">
        <div class="keys">
          <span>${he("WASD")} Move</span>
          <span>${he("Shift")} Sprint</span>
          <span>${he("E")} Hold to swing</span>
          <span>${he("J")} Golpe</span>
          <span>${he("K")} Especial</span>
          <span>${he("Y")} Roupa</span>
          <span>${he("Space")} Jump</span>
          <span>${he("Q")} Dive</span>
          <span class="roomy">${he("F")} Face checkpoint</span>
          <span class="menu-key">${he("Esc")} Menu</span>
        </div>
        <div class="gamepad">
          <span>${he("X")} Golpe</span>
          <span>${he("RB")} Especial</span>
          <span>${he("A")} Jump</span>
          <span>${he("RT")} Hold to swing</span>
          <span class="menu-key">${he("Menu")} <i>pra</i> Recomeçar</span>
        </div>
      </div>
      <div class="pad">
        <div class="stick" aria-hidden="true">${bt}<i></i></div>
        ${gt("jump","Pular")}${gt("dive","Mergulhar")}${gt("grip","Segure e arraste pra balançar")}
      </div>
      <output></output>
    </div>
    <div class="corner" role="group" aria-label="Jogo">
      <button class="pause" type="button" data-nopad data-do="togglePause" aria-label="Pausar" title="Pausar (Esc)"
              aria-keyshortcuts="P Escape" aria-haspopup="dialog">${bt}${ze("pause")}</button>
    </div>
    <dialog class="card" aria-labelledby="pause-title">
      <article>${Ma(e)}
      </article>
      <article class="race" tabindex="-1" hidden></article>
      <article class="panel" tabindex="-1" hidden></article>
      <article class="atlas" tabindex="-1" aria-labelledby="atlas-title" hidden></article>
    </dialog>`}function Ta(e,t,a,n=!1){const o=document.createElement("div");o.className="ink-controls";const f=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),p=()=>({...t,fullscreen:f()});let u=()=>!1;const d={pulse:n,fullscreen:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),get rumble(){return!!u()}},m=matchMedia("(pointer: coarse)").matches?"touch":"keys";o.innerHTML=Da({signup:!1,state:p(),device:d,mode:m});const l=I=>o.querySelector(I),s=l("dialog"),r=l(".pad"),i=l(".cue"),c=Sa(s,document.body),{keep:h,place:g}=c,w=l(".corner");function k(I){w.insertBefore(I,w.querySelector(".pause"))}const T=l("output"),L=l(".stick"),P=l(".stick i"),A=l('[data-hold="grip"] svg:last-child'),C=l(".settings"),x=l('.settings [data-do="fullscreen"]'),y=Dt.map(I=>[I,l('.settings [data-do="'+I.do+'"]')]);let D=m,R=t.sound,O=t.music,W=t.hide,_,F=!1,z=!1;const b=()=>{T.textContent=t.boundary?"Fim da cidade · Volte":""};o.classList.add(D),document.body.append(o);function M(){const I=p();for(const[B,ie]of y){const Q=B.show(I);"on"in Q&&ie.setAttribute("aria-pressed",String(Q.on)),ie.setAttribute("aria-label",gn(B,Q));const ve=ie.querySelector("b");ve.textContent!==Q.value&&(ve.textContent=Q.value),ie.dataset.icon!==Q.icon&&(ie.querySelector("svg").outerHTML=ze(Q.icon),ie.dataset.icon=Q.icon)}}const S=M,q=l(".actions"),N=l('.actions [data-do="board"]'),j=l("article"),ne=l("article.race"),U=l("article.atlas"),oe=Object.fromEntries([...o.querySelectorAll(".actions [data-panel]")].map(I=>[I.dataset.panel,I])),fe=oe.entry,G=l("article.panel"),te={};let H="menu",le="entry";function J(){te.entry&&(fe.querySelector(".swatch").style.background=te.entry.swatch?.()||"")}function X(I,B="entry"){te[B]=I||null,oe[B]&&(oe[B].hidden=!I,I&&B==="entry"&&J(),pe())}function ae(I="menu",B="entry"){te[B]&&(H=I,le=B,G.replaceChildren(),G.dataset.page=B,ye("panel"),te[B].open(G,re,I,()=>a("togglePause")),G.contains(document.activeElement)||G.focus({preventScroll:!0}))}function re(){return!s.open||G.hidden?!1:(H==="race"?ye("race"):ye("menu",oe[le]||N),H="menu",J(),!0)}function Re(){return s.open?c.back()?!0:G.hidden||H==="play"?!1:re():!1}let De=null;function pe(){N.hidden=!t.board,q.dataset.n=[...q.children].filter(B=>!B.hidden).length;for(const[B,ie]of y)ie.hidden=!wn(B,D,d);const I=y.filter(([,B])=>!B.hidden).length;C.dataset.n=I,C.style.setProperty("--n",I)}pe();function ye(I,B=N){s.classList.toggle("card",I==="menu"),s.dataset.page=I,ne.hidden=I!=="race",G.hidden=I!=="panel",U.hidden=I!=="atlas",j.hidden=I!=="menu",I==="menu"&&s.open&&B.focus()}e(document,"fullscreenchange",S),e(document,"webkitfullscreenchange",S),S();async function lt(){if(x.hidden)return;const I=document,B=I.documentElement;try{I.fullscreenElement||I.webkitFullscreenElement?await(I.exitFullscreen||I.webkitExitFullscreen).call(I):await(B.requestFullscreen||B.webkitRequestFullscreen).call(B)}catch{S()}}e(o,"click",I=>{if(I.target===s)a("togglePause");else{const B=I.target.closest(".actions [data-panel]");if(B)return ae("menu",B.dataset.panel);const ie=I.target.closest("[data-do]"),Q=ie?.dataset.do;Q&&a(Q,I)}}),e(s,"cancel",I=>{I.preventDefault(),a("togglePause",I)});function Be(){l(".play").hidden=t.hide||t.paused,w.hidden=t.hide,F!==t.summit&&(F=t.summit,F&&!z&&!t.hide&&!t.paused&&(i.hidden=!1,i.classList.remove("done"),z=!0)),t.hide||t.paused?i.hidden=!0:W&&(i.hidden=!1,i.classList.remove("done")),W=t.hide,s.open!==t.paused&&(t.paused?(pe(),J(),s.showModal(),g()):(s.close(),o.contains(document.activeElement)&&document.activeElement.blur(),ye("menu"),g())),N.hidden===t.board&&pe(),t.paused;const{sound:I}=t,B=O;if(O=t.music,M(),_&&(t.boundary||t.paused||t.hide)&&(clearTimeout(_),_=null),_||b(),R!==I||B!==O){const ie=R!==I?"Som "+(I?"ligado":"desligado"):"Música "+(O?"ligada":"desligada");R=I,v(ie)}}function v(I,B=1300){if(t.paused||t.hide||t.boundary)return()=>{};i.hidden=!0,T.textContent=I,clearTimeout(_);const ie=_=setTimeout(()=>{_=null,b()},B);return()=>{_===ie&&(clearTimeout(_),_=null,b())}}function E(I){if(D!==I){if(D==="touch"&&r.querySelector(".down,.moving"))return;o.classList.replace(D,I),D=I,pe(),D==="controller"&&!t.paused&&!t.hide&&(i.hidden=!1,i.classList.remove("done"))}D!=="controller"&&i.classList.add("done")}function $(){D==="controller"&&E(m)}function ee(I){if(!ne.hidden)return De?.(I);const B=!G.hidden&&te[le]?.navigate;if(B&&B(I)!==!1)return;const Q=[...(G.hidden?j:G).querySelectorAll("button,a[data-pad]")].filter(de=>de.getClientRects().length&&getComputedStyle(de).visibility==="visible");if(!Q.length)return;const ve=Math.max(0,Q.indexOf(document.activeElement));if(!I)return Q[ve].click();if(Math.abs(I)===1){Q[(ve+I+Q.length)%Q.length].focus();return}const qt=de=>{const Ce=de.getBoundingClientRect();return{b:de,x:Ce.left+Ce.width/2,y:Ce.top+Ce.height/2}},ct=qt(Q[ve]),Ft=Math.sign(I),ft=Q.filter(de=>de!==Q[ve]).map(qt);if(!ft.length)return;const jt=ft.filter(de=>(de.y-ct.y)*Ft>8),It=jt.length?jt:ft,_t=It.map(de=>de.y),yn=Ft>0?Math.min(..._t):Math.max(..._t),Ot=It.filter(de=>Math.abs(de.y-yn)<=12);Ot.sort((de,Ce)=>Math.abs(de.x-ct.x)-Math.abs(Ce.x-ct.x)),Ot[0].b.focus()}function V(I,B,ie,Q,ve){if(I===void 0){L.classList.remove("moving","run"),L.style.transform=P.style.transform="";return}L.classList.add("moving"),L.classList.toggle("run",ve),L.style.transform="translate("+I+"px,"+B+"px)",P.style.transform="translate("+ie+"px,"+Q+"px)"}function Z(I,B){A.style.transform="translate("+I*16+"px,"+B*16+"px)"}function Y(I,B){l('[data-hold="'+I+'"]').classList.toggle("down",B)}function me(){clearTimeout(_),s.open&&s.close(),o.remove()}Be();function Me(I,B){const ie=l('.settings [data-do="'+I+'"] span');ie&&(ie.textContent=B);const Q=Dt.find(ve=>ve.do===I);Q&&(Q.name=Q.label=B),M()}return{pad:r,update:Be,say:v,rename:Me,fullscreen:lt,activity:E,stick:V,aim:Z,press:Y,navigate:ee,unplug:$,dispose:me,view:ye,offer:X,openPanel:ae,back:Re,home:re,keep:h,dock:k,get card(){return s.open&&!j.hidden},raceCard:ne,atlasCard:U,set raceKeys(I){De=I},set rumbles(I){u=I,pe()},get page(){return s.open&&!G.hidden?le:null},get viewing(){return s.open?j.hidden?ne.hidden?G.hidden?"atlas":"panel":"race":"menu":null},get device(){return D==="controller"?"gamepad":D==="touch"?"touch":"keyboard"}}}const Ea=30,Aa=14,Tt=(e,t,a)=>Math.hypot(t-e.x,a-e.y)-e.r;function Ra(e,t,a){let n=Ea,o=null;for(const f of e){const p=Tt(f,t,a);p<n&&(n=p,o=f)}return o}function Ca(e,t,a,n,o=!1){if(t.role==="grip"&&!o)return t;let f=Aa,p=t;for(const u of e){if(u===t)continue;const d=Tt(u,a,n);d<f&&d<Tt(t,a,n)&&(f=d,p=u)}return p}function La({floor:e=160,ratio:t=4,memory:a=120}={}){const n=[];let o=null,f=null;function p(u,d,m){n.push({time:m,speed:u/d})}return{take(u,d,m){const l=Math.hypot(u,d),s=o===null?a:Math.min(a,Math.max(1,m-o));for(o=m;n.length&&m-n[0].time>a;)n.shift();let r=0;for(const c of n)r=Math.max(r,c.speed);const i=f;return f=null,i&&m-i.time<=a&&u*i.dx+d*i.dy>0&&l*t>=i.size?(p(i.size,i.gap,i.time),p(l,s,m),{dx:i.dx+u,dy:i.dy+d}):l<=e||l<=t*r*s?(p(l,s,m),{dx:u,dy:d}):(f={dx:u,dy:d,size:l,gap:s,time:m},null)},reset(){n.length=0,o=f=null}}}const Pa=22,qa=.82,Fa=.6,Qt='input,textarea,[contenteditable]:not([contenteditable="false"])';function ja(e,t,a,n,o,f,p=()=>{},u=null){const d=new Map,m=[...o.pad.querySelectorAll("[data-hold]")],l=m.find(v=>v.dataset.hold==="grip");let s,r,i,c=0,h=0,g=!1,w=0,k=0,T=0;const L=.7;let P=!1,A=0,C=null,x=0,y=0,D=0;const R=[],O=12,W=2;let _=0,F=0,z=!1,b=!1,M=-1/0,S;const q=()=>document.pointerLockElement===t,N=La();function j(v){if(!(q()||!t.requestPointerLock||a.paused)){S={x:v.clientX,y:v.clientY};try{t.requestPointerLock()?.catch(()=>{})}catch{}}}function ne(){if(!a.paused){b=!1;return}q()&&(b=!0,z=!1,document.exitPointerLock())}e(document,"pointerlockchange",()=>{if(N.reset(),q()){if(a.paused)return document.exitPointerLock();z=!0;for(const v of d.values())v.role==="mouse"&&pe(v)}else z&&(z=!1,b=!0,M=performance.now(),a.paused||f("togglePause"))}),e(window,"mousemove",v=>{if(!q()||a.paused||!(v.movementX||v.movementY))return;if(S){const{x:$,y:ee}=S,V=$+v.movementX,Z=ee+v.movementY,Y=Math.hypot(V,Z)<2,me=!z&&Math.hypot(V-innerWidth/2,Z-innerHeight/2)<2;if((Y||me)&&Math.hypot(v.movementX,v.movementY)>4)return;S=null}const E=N.take(v.movementX,v.movementY,v.timeStamp??performance.now());E&&(w-=E.dx*.0026,k+=E.dy*.00225)});const U=v=>v.preventDefault();t.classList.add("play-surface");const oe=(v,E)=>!!(v.target?.nodeType===1?v.target:v.target?.parentElement)?.closest?.(E?Qt+",a[href]":Qt);e(document,"contextmenu",v=>{oe(v,!0)||U(v)}),e(document,"selectstart",v=>{oe(v)||U(v)}),e(document,"dragstart",v=>{oe(v)||U(v)});for(const v of[t,...m])e(v,"touchstart",U,{passive:!1});e(t,"mousedown",v=>{v.button===1&&(U(v),!a.paused&&(f("face"),o.activity("keys")))}),e(t,"auxclick",v=>{v.button===1&&U(v)}),e(t,"wheel",v=>{if(a.paused)return;U(v);const E=v.deltaY*(v.deltaMode===1?16:v.deltaMode===2?innerHeight:1);T+=Math.max(-2,Math.min(2,E*(v.ctrlKey?.038:.0075)))},{passive:!1});function fe(v,E){const $=document.querySelector(".ink-route:not([hidden]) .tip:not(.past)")?.getBoundingClientRect();return!!$?.width&&Math.abs(v-($.left+$.right)/2)<=Math.max($.width,56)/2&&Math.abs(E-($.top+$.bottom)/2)<=Math.max($.height,56)/2}let G=null;function te(v,E){const $=document.querySelector(".ink-route:not([hidden]) .map:not([hidden])");if(!$)return!1;const ee=performance.now();if(G?.map!==$||ee-G.at>1e3){const V=$.getBoundingClientRect();G={map:$,at:ee,x:(V.left+V.right)/2,y:(V.top+V.bottom)/2,r:V.width/2}}return G.r>0&&Math.hypot(v-G.x,E-G.y)<=Math.max(G.r,28)+4}e(t,"mousemove",v=>{q()||t.classList.toggle("on-map",!a.paused&&te(v.clientX,v.clientY))});function H(){const v=[];for(const E of m){const $=E.getBoundingClientRect();$.width&&v.push({role:E.dataset.hold,button:E,x:($.left+$.right)/2,y:($.top+$.bottom)/2,r:$.width/2})}return v}function le(v,E){const $=v===r;if(J(v),n[v.role].set(v.id,!1),o.press(v.role,!1),v===r){r=null,x=y=D=0,l.classList.remove("thrown"),o.aim(0,0);for(let ee=0;ee<R.length;ee+=2)_+=R[ee],F+=R[ee+1];R.length=0}v.role=E.role,E.role==="grip"&&(r=v,v.sliding=!0,v.calm=0,v.ox=v.sx=v.x,v.oy=v.sy=v.y),$&&E.role==="jump"?v.late=W:n[E.role].set(v.id,!0),o.press(E.role,!0),p(E.role)}function J(v){v.late&&(v.late=0,n[v.role].set(v.id,!0))}function X(v){const E=v.pointerType==="touch",$=v.pointerId;if(a.paused||d.has($)||!E&&(v.button===1||v.button>2))return;const ee=E?H():null,V=(E?Ra(ee,v.clientX,v.clientY)?.button:v.target.closest("[data-hold]"))??t,Z={target:V,id:$,x:v.clientX,y:v.clientY,ox:v.clientX,oy:v.clientY,at:performance.now()};let Y=V.dataset.hold;if(E&&Y==="grip"&&u?.on&&(Z.unlatch=!0,Y=void 0),!(v.pointerType==="mouse"&&(q()||Y))){if(!Y&&!Z.unlatch&&(E||v.button===0)&&te(Z.x,Z.y))Z.role="map";else if(Y){if(Y==="grip"){if(r)return;r=Z}Z.role=Y,E&&(Z.buttons=ee),n[Y].set($,!0),o.press(Y,!0),E&&p(Y)}else if(!E)Z.role="mouse",t.classList.add("looking");else if(!Z.unlatch&&fe(Z.x,Z.y))Z.role="tip";else if(!Z.unlatch&&!s&&Z.x<innerWidth*.47&&Z.y>innerHeight*.53)s=Z,Z.role="walk",P=!1,A=0,o.stick(Z.x,Z.y,0,0,!1);else{if(i)return;re(Z)}Z.touch=E,U(v),d.set($,Z),v.isTrusted&&V.setPointerCapture($),o.activity(E||Y?"touch":"keys"),v.pointerType==="mouse"&&v.button===0&&Z.role!=="map"&&j(v)}}const ae=v=>Math.hypot(v.x-v.ox,v.y-v.oy)<=Pa;function re(v){v.role="orbit";for(const E of d.values())E!==v&&E.role==="orbit"&&(i=[E,v])}function Re(v){const E=v.x-v.ox,$=v.y-v.oy,ee=Math.hypot(E,$),V=v===s,Z=V?4:9,Y=V?46:44,me=Math.min(1,Math.max(0,(ee-Z)/(Y-Z))),Me=me/Math.max(1,ee);if(V)ee>Y+8&&(v.ox=v.x-E*(Y+8)/ee,v.oy=v.y-$*(Y+8)/ee),P=me>(P?.8:.91),P||(A=0,g=!1),c=E*Me,h=-$*Me,C=[v.ox,v.oy,c*Y,-h*Y],o.stick(...C,g);else{x=E*Me*me,y=$*Me*me;const I=Math.abs(E)>Math.abs($)*1.5?Math.sign(E):0;I&&me>qa?D=I:(me<Fa||I!==D)&&(D=0),l.classList.toggle("thrown",!!D),o.aim(E*Me,$*Me)}}function De(v){const E=d.get(v.pointerId);if(!E)return;const $=E.x,ee=E.y;if(E.x=v.clientX,E.y=v.clientY,E.buttons){const V=E.buttons.find(Y=>Y.role===E.role);E.sliding&&(E.ox=E.x,E.oy=E.y);const Z=Ca(E.buttons,V,E.x,E.y,E.sliding);if(Z!==V&&!(Z.role==="grip"&&r))return le(E,Z)}if(E===s||E===r)return Re(E);if(E.role==="tip"||E.role==="map"){if(i||ae(E))return;v.pointerType==="mouse"?(E.role="mouse",t.classList.add("looking")):re(E)}if(E.role==="orbit"&&i){const V=E===i[0]?i[1]:i[0],Z=(Y,me)=>Math.hypot(V.x-Y,V.y-me);T+=(Z($,ee)-Z(E.x,E.y))*.018}else if(E.role==="mouse"||E.role==="orbit"){const V=E.role==="mouse";if(V&&q())return;if(V&&!v.buttons)return ye(v);w-=(E.x-$)*(V?.0026:.008),k+=(E.y-ee)*(V?.00225:.0056)}}function pe(v){d.delete(v.id),v.target.hasPointerCapture(v.id)&&v.target.releasePointerCapture(v.id),v===s?(s=null,c=h=0,g=P=!1,A=0,C=null,o.stick()):v.role==="mouse"?t.classList.remove("looking"):v.role==="orbit"?i=null:v.role!=="tip"&&v.role!=="map"&&(v===r&&(r=null,x=y=D=0,l.classList.remove("thrown"),o.aim(0,0)),J(v),n[v.role].set(v.id,!1),o.press(v.role,!1))}function ye(v){const E=d.get(v.pointerId);if(!E)return;const $=v.type==="pointerup"&&E.touch&&performance.now()-E.at<260&&ae(E);pe(E),$&&(E.unlatch||E.role==="grip")&&u?.turn(!E.unlatch),E.role==="tip"&&v.type==="pointerup"&&ae(E)&&f("face"),E.role==="map"&&v.type==="pointerup"&&ae(E)&&f("map",v)}e(t,"pointerdown",X),e(o.pad,"pointerdown",X),e(o.pad,"click",v=>{const E=v.target.closest("[data-hold]")?.dataset.hold;v.detail!==0||!E||a.paused||(n[E].set("click",!0),n[E].set("click",!1))}),e(window,"pointermove",De),e(window,"pointerup",ye),e(window,"pointercancel",ye),e(window,"lostpointercapture",ye);function lt(v){for(const Y of d.values())Y.late&&--Y.late===0&&n[Y.role].set(Y.id,!0);P&&!g&&(A+=v)>=L&&(g=!0,C&&o.stick(...C,!0)),r?.sliding&&(Math.hypot(r.x-r.sx,r.y-r.sy)>3?r.calm=0:++r.calm>=6&&(r.sliding=!1),r.sx=r.x,r.sy=r.y);const E=-x*2.75*v,$=y*1.6*v;r?(R.push(E,$),R.length>O*2&&R.splice(0,2)):R.length=0;const ee=Math.abs(_)<.001?_:_*.3,V=Math.abs(F)<.001?F:F*.3;_-=ee,F-=V;const Z={dx:w+E-ee,dy:k+$-V,zoom:T,pointer:{dx:w,dy:k}};return q()&&(Z.locked=!0),w=k=T=0,Z}function Be(){for(const v of d.values())pe(v);w=k=T=_=F=0,R.length=0,N.reset()}return{look:lt,reset:Be,get x(){return c},get y(){return h},get run(){return g},get whip(){return D},get aiming(){return!!r},lock:j,pauseChanged:ne,get restore(){return b},get justExited(){return performance.now()-M<180},dispose(){q()&&document.exitPointerLock(),t.classList.remove("play-surface")}}}const en=1,tn=2,Ia=4,_a=8,Oa=16,Na=32,Wa=64,$a=128,Ba=256,Ua=512,Za=1024,Ka=2048,nn=4096,on=8192,an=16384,rn=32768;function Ga(e,t,a,n,o,f=()=>!1){let p,u,d=0,m=0,l="",s=null;const r={x:0,y:0,run:!1,dx:0,dy:0,zoom:0,reset:w,dispose:k,rumble:h,feel:g,haptic:c,get index(){return p},yield:k};function i(){if(p===void 0)return null;const A=navigator.getGamepads?.()[p],C=A?.connected&&A.vibrationActuator;return C?.playEffect?C:null}function c(){return!!i()}function h(A=0,C=0,x=60){if(t.haptics===!1||n.device!=="gamepad")return;const y=i();if(y)try{y.playEffect("dual-rumble",{startDelay:0,duration:x,weakMagnitude:Math.max(0,Math.min(1,C)),strongMagnitude:Math.max(0,Math.min(1,A))})?.catch?.(()=>{})}catch{}}function g(A){if(!A)return;const{mode:C,move:x,impact:y}=A;if(x!==s&&(x==="corner"?h(.45,.55,95):x==="launch"?h(.3,.5,70):(x==="zip"||x==="point")&&h(.18,.45,55)),C!==l){if(C==="swing")h(.18,.45,55);else if(C==="land"&&y>8){const D=Math.min(1,(y-8)/22);h(.25+.55*D,.15+.3*D,75)}}l=C,s=x}function w(){m|=d,d=0,r.x=r.y=r.dx=r.dy=r.zoom=0,r.run=!1,l="",s=null}function k(){if(p!==void 0){cancelAnimationFrame(u);for(const A in a)a[A].set("pad",!1);p=void 0,w(),m=0,n.unplug()}}function T(A,C,x){const y=Math.hypot(A,C);return y<x?0:Math.min(1,(y-x)/(1-x))/y}function L(){const A=navigator.getGamepads()[p];if(!A?.connected)return k();if(u=requestAnimationFrame(L),!document.hasFocus())return;let C=0;for(let F=0;F<16;F++){const z=A.buttons[F];(z?.pressed||z?.value>.3)&&(C|=1<<F)}m&=C,C&=~m;const x=C&~d;d=C;const[y,D,R,O]=A.axes,W=T(y,D,.16),_=T(R,O,.14);if((W||_||x)&&n.activity("controller"),x&Ua)return o("togglePause");if(x&Ba)return o("reset");if(x&_a)return o("map");if(t.paused){x&tn?o("togglePause"):x&en?n.navigate(0):x&nn?n.navigate(-2):x&on?n.navigate(2):x&an?n.navigate(-1):x&rn&&n.navigate(1);return}x&an&&o("suitBack"),x&rn&&o("suit"),x&Za&&o("hero"),x&Ka&&o("face"),r.x=y*W,r.y=-D*W,r.dx=-R*_*2.8,r.dy=O*_*1.6,r.zoom=(!!(C&nn)-!!(C&on))*4,r.run=!!(C&Wa),a.grip.set("pad",C&$a),a.jump.set("pad",C&en),a.dive.set("pad",C&tn),a.hit?.set("pad",C&Ia),a.cord?.set("pad",C&(Oa|Na))}const P=A=>{p!==void 0||A.mapping!=="standard"||A.axes.length<4||f(A)||(p=A.index,u=requestAnimationFrame(L))};e(window,"gamepadconnected",A=>P(A.gamepad));for(const A of navigator.getGamepads?.()??[])A?.connected&&P(A);return e(window,"gamepaddisconnected",A=>{A.gamepad.index===p&&k()}),r}function Ha(e,t,a){const[n,o]=e.north,f=t-e.x,p=a-e.z;return[e.width/2+(p*n-f*o)*e.s,e.height/2-(f*n+p*o)*e.s]}function st(e,t,a){const[n,o]=e.north,f=(t-e.width/2)/e.s,p=(e.height/2-a)/e.s;return[e.x-f*o+p*n,e.z+f*n+p*o]}function Rr(e){const[t,a]=e.north,n=e.s;return[-a*n,-t*n,t*n,-a*n,e.width/2+(e.x*a-e.z*t)*n,e.height/2+(e.x*t+e.z*a)*n]}function Va([e,t,a,n],[o,f]){const p=a-e,u=n-t;return[p*Math.abs(f)+u*Math.abs(o),p*Math.abs(o)+u*Math.abs(f)]}function Cr(e,t,a,n,o=12){const[f,p]=Va(e,t);return Math.max(1e-6,Math.min((a-2*o)/Math.max(1,f),(n-2*o)/Math.max(1,p)))}function Lr(e,t,[a,n]){const o=Math.min(n,Math.max(a,e.s)),[f,p]=e.north,u=[[t[0],t[1]],[t[2],t[1]],[t[0],t[3]],[t[2],t[3]]],d=u.map(([i,c])=>c*f-i*p),m=u.map(([i,c])=>i*f+c*p),l=(i,c,h,g)=>Math.min(Math.max(c+g,h-g),Math.max(Math.min(c+g,h-g),i)),s=l(e.z*f-e.x*p,Math.min(...d),Math.max(...d),e.width/2/o),r=l(e.x*f+e.z*p,Math.min(...m),Math.max(...m),e.height/2/o);return{...e,s:o,x:r*f-s*p,z:s*f+r*p}}function Pr(e,t,a,n,o){const[f,p]=st(e,a,n),u=Math.min(o[1],Math.max(o[0],e.s*t)),d={...e,s:u},[m,l]=st(d,a,n);return{...d,x:e.x+f-m,z:e.z+p-l}}function qr(e,t,a,n,o){const[f,p]=st(e,t,a),[u,d]=st(e,n,o);return{...e,x:e.x+f-u,z:e.z+p-d}}const Fr=e=>e.map(([t,a,n,o,f])=>({name:t,x:a,z:n,kind:o,rank:f})),Xa=[0,0,.12,.35],wt=[.9,1.5];function jr(e,t,a,{taken:n=[],pad:o=4,player:f=null}={}){const p=[],u=n.slice(),d=e.map((m,l)=>[m,l]).sort((m,l)=>m[0].rank-l[0].rank||m[1]-l[1]);for(const[m]of d){const l=Xa[m.rank]??0;if(t.s<l)continue;let s=l?Math.min(1,(t.s-l)/(l/3)):1;if(m.kind==="area"&&(s*=Math.min(1,Math.max(0,(wt[1]-t.s)/(wt[1]-wt[0])))),s<=0)continue;const[r,i]=Ha(t,m.x,m.z),[c,h]=a(m),g=f&&Math.hypot(r-f[0],i-f[1])<13,w=g?Math.max(8,f[0]-r+20):8,k=g?Math.max(8,r-f[0]+20):8,T=m.kind==="sight"?[["right",0,[g?r+w-3:r-6,i-h/2,r+w+1+c,i+h/2],w],["left",0,[r-k-1-c,i-h/2,g?r-k+3:r+6,i+h/2],k]]:[0,1,-1].map(y=>["centre",y*(h+12),[r-c/2,i-h/2+y*(h+12),r+c/2,i+h/2+y*(h+12)],0]);let L=null;for(const y of T){const D=y[2];if(D[0]<0||D[2]>t.width||D[1]<0||D[3]>t.height)continue;const R=u.findIndex(O=>D[0]-o<O[2]&&D[2]+o>O[0]&&D[1]-o<O[3]&&D[3]+o>O[1]);if(R===-1){L=y;break}if(m.kind!=="sight"&&R>=n.length)break}if(!L)continue;const[P,A,C,x]=L;u.push(C),p.push({label:m,x:r,y:i,box:C,fade:s,side:P,dy:A,gap:x})}return p}function Ir(e,t=90){const a=t/e;return[10,20,50,100,200,500,1e3,2e3,5e3,1e4].reduce((o,f)=>Math.abs(Math.log(f/a))<Math.abs(Math.log(o/a))?f:o)}const xn="KeyN",_r=xn.replace(/^Key/,""),Or=e=>e?"Parar a corrida e ir":"Ir pra cá";function Nr(e,t,a){if(!e)return"Só pra olhar";const n=t?"um lugar pra parar a corrida e ir":"um lugar pra marcar ou ir";return a==="touch"?"Toque em "+n+" · arraste · dois dedos aproximam":a==="gamepad"?"B fecha":"Clique em "+n+" · arraste · a roda aproxima"}function Wr({showing:e=!1,from:t=null,paused:a=!1,viewing:n=null,finished:o=!1,able:f=!0}){return e?{close:t==="play"||!t?"play":t}:!f||o||a&&n!=="menu"?null:{open:a?"menu":"play"}}const Je=250;function $r(e,[t,a,n,o],f){if(!e)return new Float32Array;const p=[],u=Math.ceil((n-t)/f),d=Math.ceil((o-a)/f);let m=new Map;for(let l=0;l<d;l++){const s=a+l*f,r=new Map;let i=-1;for(let c=0;c<=u;c++){const h=c<u&&e(t+(c+.5)*f,s+f/2);if(h&&i<0)i=c;else if(!h&&i>=0){const g=i+","+c,w=m.get(g);if(w)w[3]=s+f,r.set(g,w);else{const k=[t+i*f,s,t+c*f,s+f];p.push(k),r.set(g,k)}i=-1}}m=r}return new Float32Array(p.flat())}function Br(e,[t,a,n,o],f=1e5){return e.map((p,u)=>u%4===0&&p<=t+1?t-f:u%4===1&&p<=a+1?a-f:u%4===2&&p>=n-1?n+f:u%4===3&&p>=o-1?o+f:p)}function Ur(e,[t,a,n,o]){const f=Math.max(1,Math.ceil((n-t)/Je)),p=Math.max(1,Math.ceil((o-a)/Je)),u=e.length/6,d=new Int32Array(u),m=new Int32Array(f*p+1);for(let r=0;r<u;r++){const i=Math.min(f-1,Math.max(0,Math.floor((e[r*6]-t)/Je))),c=Math.min(p-1,Math.max(0,Math.floor((e[r*6+1]-a)/Je)));d[r]=c*f+i,m[d[r]+1]++}for(let r=1;r<m.length;r++)m[r]+=m[r-1];const l=new Int32Array(u),s=m.slice(0,-1);for(let r=0;r<u;r++)l[s[d[r]]++]=r;return{x0:t,z0:a,cols:f,rows:p,start:m,order:l,paths:[]}}const Ya={KeyP:"togglePause",Escape:"togglePause",Slash:"togglePause",KeyR:"reset",KeyV:"reset",KeyF:"face",KeyT:"face",KeyH:"hide",KeyM:"toggleMusic",KeyU:"openRadio",KeyG:"dance",KeyB:"robots",KeyY:"suit",Digit1:"suit1",Digit2:"suit2",Digit3:"suit3",Digit4:"suit4",Digit5:"suit5",Digit0:"duo",KeyO:"menu",Digit5:"hero1",Digit6:"hero2",Digit7:"hero3",Digit8:"hero4",Digit9:"hero5",Comma:"mascara",KeyL:"turnSky",KeyI:"turnRain",[xn]:"map"},Qe={KeyE:"grip",KeyJ:"hit",KeyX:"hit",KeyK:"cord",KeyZ:"cord",Space:"jump",KeyQ:"dive",ControlLeft:"dive",ControlRight:"dive"},Ja=new Set(["KeyW","KeyA","KeyS","KeyD","KeyC","ShiftLeft","ShiftRight","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]);function Ne(){const e=new Set;let t=!1,a=0;return{set(n,o){const f=e.size>0;o?e.add(n):e.delete(n),f!==e.size>0&&a++},tick(){return a&&(a--,t=!t),t},get value(){return t},reset(){e.clear(),t=!1,a=0}}}function Zr(e,t){const a=new AbortController;function n(x,y,D,R){x.addEventListener(y,D,{signal:a.signal,...R})}const o={paused:!1,sound:!1,music:!1,night:!1,hide:!1,boundary:!1,summit:!1,board:!1,quality:"auto",assist:!1,haptics:!1,multiplayer:!1,sky:"ciclo",rain:"passa"};o.sound=!!t.sound?.on,o.music=!!t.sound?.music,o.assist=!!t.assist?.on,o.haptics=!!t.haptics?.on,o.multiplayer=!!t.multiplayer?.on;const f=new Set,p=Ne(),u=Ne(),d=Ne(),m=Ne(),l=Ne();let s=!1;const r={jump:p,grip:u,dive:d,hit:m,cord:l},i=Ta(n,o,g,!!t.haptics?.able),c=ja(n,e,o,r,i,g,x=>t.haptics?.tap(x)),h=Ga(n,o,r,i,g,x=>!!t.reserved?.(x));i.rumbles=h.haptic;function g(x,y){if(t.desvia?.(x))return;if(x==="hide")return L({hide:!o.hide});if(x==="fullscreen")return i.fullscreen();if(x==="togglePause"&&i.back()||y?.type==="cancel"&&c.justExited)return;const D=o.paused&&c.restore&&y?.pointerType==="mouse";t[x==="resume"?"togglePause":x]?.(),D&&!o.paused&&c.lock(y)}function w(x){const{code:y}=x;if(x.type==="keyup"){f.delete(y),r[Qe[y]]?.set(y,!1);return}const D=x.isComposing||x.target.isContentEditable||x.target.matches?.("textarea, input, select");if(y==="Tab"&&!x.shiftKey&&!x.ctrlKey&&!x.metaKey&&!x.altKey&&!D){x.preventDefault(),T(),x.repeat||g("leaderboard");return}if(y==="Tab"||x.metaKey||x.altKey)return T();if(x.defaultPrevented||D)return;const R=Ya[y];if(!(x.ctrlKey&&!y.startsWith("Control")&&R)&&!(y==="Space"&&x.target.matches?.("button"))&&!(!R&&(o.paused||!Qe[y]&&!Ja.has(y)))&&(x.preventDefault(),!(x.repeat||y==="Escape"&&c.justExited))){if(R!=="hide"&&i.activity("keys"),R)return g(R);if(t.dancing&&Bt[y])return g(Bt[y]);Qe[y]?r[Qe[y]].set(y,!0):f.add(y)}}n(window,"keydown",w),n(window,"keyup",w,{capture:!0});const k=x=>{const y=x.button===0?m:x.button===2?l:null;y&&(x.type==="mouseup"?y.set("mouse",!1):!o.paused&&document.pointerLockElement&&y.set("mouse",!0))};n(window,"mousedown",k),n(window,"mouseup",k),n(window,"contextmenu",x=>{document.pointerLockElement&&x.preventDefault()}),n(window,"blur",T),n(window,"pagehide",T),n(document,"visibilitychange",T),n(document,"freeze",T);function T(){f.clear(),u.reset(),p.reset(),d.reset(),m.reset(),l.reset(),s=!1,c.reset(),h.reset()}function L(x){let y=!1;for(const D in o){if(x[D]===void 0)continue;const R=D==="quality"||D==="sky"||D==="rain"?x[D]:!!x[D];R!==o[D]&&(o[D]=R,y=!0,D==="paused"&&(c.pauseChanged(),T()))}y&&i.update()}function P(){const x=f.has("KeyD"),y=f.has("KeyA"),D=f.has("KeyW"),R=f.has("KeyS"),O=x||y||D||R,W=O?x-y:c.x+h.x,_=O?D-R:c.y+h.y,F=Math.max(1,Math.hypot(W,_)),z=p.value,b=u.value,M=d.value,S=u.tick(),q=d.tick();return S&&!b?s=!0:q&&!M&&(s=!1),{x:W/F,y:_/F,walk:f.has("KeyC"),run:f.has("ShiftLeft")||f.has("ShiftRight")||c.run||h.run,hit:m.tick(),cord:l.tick(),jump:p.tick(),jumpDown:p.value&&!z,medido:!0,grip:S,gripDown:S&&!b,gripUp:!S&&b,dive:q&&!(S&&s),whip:c.whip,aim:c.aiming}}function A(x=1/60){const y=c.look(x),D=ao(f,!!t.dancing);return y.dx+=(D.x*2.35+h.dx)*x,y.dy+=(D.y*1.38+h.dy)*x,y.zoom+=h.zoom*x,t.sense?t.sense.apply(y):y}function C(){T(),a.abort(),c.dispose(),h.dispose(),i.dispose()}return{read:P,look:A,reset:T,hold:(x,y)=>r[x]?.set("screen",y),sync:L,menu:i,say:i.say,rumble:h.rumble,feel:h.feel,pad:h,get device(){return i.device},get hide(){return o.hide},dispose:C}}const sn="swing-character",Qa=9e3,Et={finish:"Termine a corrida",gold:"Termine em menos de 1:30"};function ln(e){const t=new Set;return Number.isFinite(e)&&e>0&&(t.add("finish"),e<Qa&&t.add("gold")),t}const et=(e,t)=>!e.unlock||t.has(e.unlock);function er(e){let t;try{t=JSON.parse(e)}catch{t=null}(!t||typeof t!="object")&&(t={});const a=typeof t.outfit=="string"&&nt(t.outfit)?t.outfit:null,o=[t.rope,t.web!=="silver"&&t.web].find(u=>typeof u=="string"&&kt(u))??null,f=Array.isArray(t.won)?t.won.filter(u=>u in Et):[],p=typeof t.person=="string"&&zt(t.person)?t.person:null;return{outfit:a,rope:o,won:[...new Set(f)],person:p}}const tr={get(e){try{return localStorage.getItem(e)}catch{return null}},set(e,t){try{localStorage.setItem(e,t)}catch{}}};function Kr({store:e=tr,best:t=()=>null}={}){let a=null;try{a=e.get(sn)}catch{}const n=er(a),o=new Set(n.won);let f=null;try{f=t()}catch{}for(const i of ln(f))o.add(i);let p=kt(n.rope)||so,u=!!n.rope,d=Mt(n.person)&&zt(n.person)||Zt;const m=i=>{const c=nt(i.outfit);return c&&et(c,o)?c:ro};let l=nt(n.outfit),s=!!l&&et(l,o);s||(l=m(d));const r=()=>{const i={won:[...o]};s&&(i.outfit=l.id),u&&(i.rope=p.id),d!==Zt&&(i.person=d.id);try{e.set(sn,JSON.stringify(i))}catch{}};return(o.size>n.won.length||n.outfit&&n.outfit!==l.id)&&r(),{get worn(){return l},people:lo,get person(){return d},cast(i){const c=zt(i);return c&&c!==d&&(d=c,s||(l=m(d)),r()),d},get web(){return p},webs:io,dye(i){const c=kt(i);return c&&(c!==p||!u)&&(p=c,u=!0,r()),p},get won(){return new Set(o)},get list(){return Ut.map(i=>({set:i,open:et(i,o),ask:i.unlock?Et[i.unlock]:""}))},choose(i){const c=nt(i);return c?et(c,o)?((c!==l||!s)&&(l=c,s=!0,r()),{set:c}):{set:l,locked:Et[c.unlock]}:{set:l}},finish(i){const c=[];for(const h of ln(i))o.has(h)||(o.add(h),c.push(...Ut.filter(g=>g.unlock===h)));return c.length&&r(),c}}}const cn="swing-character",fn=["jose","bruna","leandro","miguel","hicaro","rafael","valdeir","noah","jeremy"];function Gr(){if(!(Kt.livre||!Kt.montou))try{const e=JSON.parse(localStorage.getItem(cn)??"{}")??{};if(fn.includes(e.person)&&Mt(e.person))return;const t=fn.find(Mt);t&&localStorage.setItem(cn,JSON.stringify({...e,person:t}))}catch{}}export{Er as A,Ar as B,Je as C,kr as D,zr as E,Zr as F,yr as G,Wr as H,br as I,Mr as J,ot as K,Dr as a,_r as b,la as c,$r as d,Ha as e,Cr as f,Or as g,Nr as h,Rr as i,jr as j,Lr as k,ke as l,sa as m,Fr as n,Br as o,qr as p,Ir as q,Sr as r,Ur as s,Xa as t,st as u,pa as v,Gr as w,Kr as x,Tr as y,Pr as z};
