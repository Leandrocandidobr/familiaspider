import{W as pn}from"./three-module-CsYr-QuJ.js";import{s as mn}from"./offset-DsyHaw5u.js";import{a as vn,c as gn,r as wn,b as xn}from"./record-DdyXwn_z.js";import{s as ht,m as yn,i as bn}from"./shadows-C5OZHWcz.js";import{r as kn}from"./batch-C2LJZeVj.js";import{b as tn,c as nt,d as zn,R as bt,V as ce,C as Ct,e as we,S as xe,D as Mn,P as dt,f as _e,I as rt,g as Xe,h as Sn,i as nn,N as Dn,B as kt,M as Re,j as zt,W as Se,k as En,Q as Tn,l as Oe,F as An,U as Rn,m as Lt,H as Cn,n as Ln,o as Te,O as Pn,G as qn,p as Fn,q as jn,r as In,s as st,t as _n,u as On,v as Nn,w as Wn,x as Bn,y as $n,z as Un,E as Pt,J as Zn}from"./three-core-CWWrnlfP.js";import{f as Kn}from"./frame-VyU5TqDN.js";import{l as ue}from"./leve-ESt3-hX6.js";import{a as Gn,p as Le}from"./budget-6J-yTFw5.js";import{m as Hn}from"./map-B4iKfqr9.js";import{a as Vn}from"./index-DgOEzmoP.js";import{i as be,s as Xn,r as pt}from"./ink-C8JZvMkJ.js";import{n as Ne,a as Yn,c as qt}from"./play-CnME5ZUr.js";import{o as Ye,a as Ft,d as Jn}from"./wardrobe-Hop1wkZY.js";import{a as mt,p as Qn,w as eo}from"./webs-B-p1KBi9.js";import{p as vt,h as jt,a as to}from"./index-BxoIMjAV.js";import{l as gt}from"./libertos-BtF27Cqd.js";import{c as It}from"./conta-ULjIdihG.js";function no(){const t=kn(76128),r=document.createElement("canvas");r.width=r.height=512;const n=r.getContext("2d",{willReadFrequently:!0}),o=new Uint8Array(512*512*4);for(let p=0;p<4;p++){n.fillStyle="#808080",n.fillRect(0,0,512,512);const f=[2048,4360,5200,3900][p],d=[-.26,1.45,-.88,.065][p];for(let l=0;l<f;l++){const s=t()*512,a=t()*512,i=(1+t()**2*43)*[1.3,.72,.68,1][p],c=1+t()**1.8*i*[.43,.23,.095,.18][p],h=d+(t()-.5)*.39,g=(t()-.5)*219+127;n.fillStyle="rgba("+g+","+g+","+g+","+(.22+t()*.66)+")";for(let w=a-i<0?1:0;w>=(a+i>512?-1:0);w--)for(let k=s-i<0?1:0;k>=(s+i>512?-1:0);k--)n.setTransform(Math.cos(h),Math.sin(h),-Math.sin(h),Math.cos(h),s+512*k,a+512*w),n.beginPath(),n.moveTo(-i*.76,c*.18),n.lineTo(-i*.48,-c*.43),n.lineTo(i*.64,-c*.52),n.lineTo(i*.47,c*.09),n.lineTo(i*.83,c*.1),n.lineTo(i*.2,c*.45),n.lineTo(-i*.49,c*.63),n.fill()}n.resetTransform();const m=n.getImageData(0,0,512,512).data;for(let l=0;l<o.length;l+=4)o[l+p]=m[l]}const u=new tn(o,512,512);return u.generateMipmaps=!0,u.magFilter=nt,u.minFilter=zn,u.wrapT=u.wrapS=bt,u.anisotropy=4,u.needsUpdate=!0,u}const oo=`uniform vec3 sun;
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
`,_t=`uniform float time, wind, paint, night, coverage, cutoff;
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
`;function ao(e){const t=e.u;t.strokeSheet??={value:no()};const r=()=>Array.from({length:6},()=>new ce);t.lightCount={value:0},t.furo={value:Array.from({length:12},()=>new ce(0,-1e4,0,0))},t.cai={value:Array.from({length:8},()=>new ce)},t.furos={value:0},t.quedas={value:0},t.corte={value:Array.from({length:6},()=>new ce(0,-1e4,0,0))},t.cortes={value:0},t.luzes={value:Array.from({length:4},()=>new ce)},t.apagao={value:0},t.gelo={value:0},t.lantern={value:r()},ue&&(t.pisa={value:Array.from({length:2},()=>new ce(0,-1e4,0,0))}),t.flare={value:r()};const n=[];e.light=(s,a,i,c,h,g=1)=>{const w=new Ct(h).convertLinearToSRGB();n.push({p:new we(s,a,i),radius:c,c:w,intensity:g,rank:0}),e.glow(s,a,i,Math.max(6.1,c*1.78),h,g*.57)},e.lamp=(s,a,i,c=1)=>{const h={p:s.clone(),radius:a,c:new Ct(i).convertLinearToSRGB(),intensity:c,rank:0,off(){const g=n.indexOf(h);g>=0&&n.splice(g,1)}};return n.push(h),h};const o=[],u=ue?2:6,p=(s,a)=>{const i=t.apagao.value;if(!i)return 1;let c=0;for(const h of t.luzes.value)h.z>0&&(c=Math.max(c,1-Math.min(1,Math.max(0,(Math.hypot(s-h.x,a-h.y)-h.z+14)/14))));return 1-i*(1-c)};e.tick((s,a,i,c)=>{if(ue){const[g,w]=t.pisa.value,k=e.actor?.root,E=e.segundo?.();k&&g.set(k.position.x,k.position.y,k.position.z,k.visible?.72:0),w.set(E?.x??0,E?.y??-1e4,E?.z??0,E?.72:0)}o.length=0;for(const g of n){const w=g.rank=g.p.distanceToSquared(c)/(g.radius+.2);if(o.length===u&&w>=o[u-1].rank)continue;let k=Math.min(o.length,u-1);for(;k>0&&o[k-1].rank>w;)o[k]=o[k-1],k--;o[k]=g}const h=t.lightCount.value=o.length;for(let g=0;g<h;g++){const{c:w,intensity:k,p:E,radius:L}=o[g];t.lantern.value[g].set(E.x,E.y,E.z,1/(L*L)),t.flare.value[g].set(w.r,w.g,w.b,k*p(E.x,E.z))}});const f=e.frame=Kn(e);e.look&&(e.look.shared=f?f.units?2:1:0);const d=_t.replace("/* aerial */",vn).replace("/* shadows */",ht),m=new Set;let l=!1;e.inteira=(s,a=!1)=>(!s?.isShaderMaterial||s.defines.IN_MOTION||(s.defines.INTEIRA=1,a||m.add(s)),s),e.racha=s=>{if(s===l)return!1;l=s;for(const a of m)s?delete a.defines.INTEIRA:a.defines.INTEIRA=1,a.needsUpdate=!0;return!0},e.material=({side:s=Mn,map:a,transparent:i=!1,depthWrite:c=!i,aerial:h,alphaTest:g=.42,opacity:w=1,bendDecl:k="",bend:E="",finish:L="",dynamic:P=!1,uniforms:A={},name:R=""}={})=>{const x={FACETS:1};P&&(x.IN_MOTION=1),ue&&(x.LEVE=1),a&&(x.CARD=1,i&&(x.CARD_TRANSPARENT=1),a.anisotropy===1&&(a.anisotropy=e.low?2:4)),t.weave&&(x.SURFACES=1);const z=new xe({name:R,defines:x,side:s,depthWrite:c,transparent:i,vertexColors:!0,uniforms:{...t,card:{value:a},cutoff:{value:g},coverage:{value:w},...A},vertexShader:oo.replace("/* bend declarations */",k).replace("/* bend */",E),fragmentShader:(h?_t.replace("/* aerial */",h).replace("/* shadows */",ht):d).replace("/* finish */",()=>L)});return f&&!Object.keys(A).some(T=>f.names.has(T))&&(z.onBeforeCompile=f.compile,z.onBeforeRender=f.before),z.userData.cutoutMap=a,z.userData.cutoff=g,z}}function ro(e){const t=[],r=new dt(2,2).rotateX(-Math.PI*.5),n=new xe({depthWrite:!1,transparent:!0,...mn(e),vertexShader:`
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
      }`});e.contact=(f,d,m,l,s,a=.45,i=0)=>{t.push({x:f,y:d,z:m,w:l,d:s,alpha:a,yaw:i})};const o=new _e,u=new we;function p(f,d,m,l,s,a,i,c){o.makeRotationY(c).scale(u.set(a,1,i)).setPosition(m,l+.007,s),f.setMatrixAt(d,o)}return e.restingShade=f=>{const d=f.length/7,m=new dt(2,2).rotateX(-Math.PI*.5),l=new rt(m,n,d),s=new Float32Array(d);for(let a=0;a<d;a++){const[i,c,h,g,w,k,E]=f.subarray(7*a,7*a+7);p(l,a,i,c,h,g,w,E),s[a]=k}return m.setAttribute("weight",new Xe(s,1)),l.renderOrder=-1,l.computeBoundingSphere(),l},()=>{const f=r.clone(),d=new rt(r,n,t.length);d.name="Resting shade";const m=new Float32Array(t.length);t.forEach(({x:a,y:i,z:c,w:h,d:g,alpha:w,yaw:k},E)=>{p(d,E,a,i,c,h,g,k),m[E]=w}),r.setAttribute("weight",new Xe(m,1)),d.renderOrder=-1,t.length&&e.scene.add(d),t.length=0;const l=new rt(f,n,3);l.name="Foot contacts";const s=new Xe(new Float32Array(3),1);return f.setAttribute("weight",s),l.frustumCulled=!1,e.scene.add(l),a=>{if(l.visible=!!a&&a.root.visible&&(a.action==null||["land","ground"].includes(a.action.mode)),!l.visible)return;const i=a.root.position,c=a.root.rotation.y;p(l,0,i.x,i.y,i.z,.6,.42,c),s.setX(0,.37);for(let h=0;h<2;h++){const{x:g,y:w,z:k}=a.feet[h];p(l,1+h,g,i.y,k,.128,.26,c),s.setX(1+h,.84*Math.max(.07,1-Math.abs(w-i.y)*7))}s.needsUpdate=l.instanceMatrix.needsUpdate=!0}}}const K=512,Qe=K-1,Pe=(e,t)=>(e&Qe)+(t&Qe)*K;function qe(e,t,r){const n=new Float32Array(t*r),o=new Float32Array(K*K);for(let u=0;u<n.length;u++)n[u]=e()*2-1;for(let u=0;u<K;u++){const p=u*r/K,f=Math.floor(p),d=f*t,m=(f+1)%r*t,l=p-f,s=l*l*(3-2*l);for(let a=0;a<K;a++){const i=a*t/K,c=Math.floor(i),h=(c+1)%t,g=n[d+c]*(1-s)+n[m+c]*s,w=n[d+h]*(1-s)+n[m+h]*s;o[u*K+a]=g+(w-g)*(i-c)}}return o}function on(e){return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)/4294967296)}function so(){const e=on(171308);return{pool:qe(e,7,9),bloom:qe(e,21,24),fleck:qe(e,87,97),silk:qe(e,171,12),grit:qe(e,K,K)}}function io(e,t,r){const{pool:n,bloom:o,fleck:u,silk:p,grit:f}=t,d=on(Math.imul(r+1,2654435769)),m=()=>d()*2-1,l=r*143&Qe,s=r*269&Qe;function a(w,k,E,L,P=0){for(let A=0;A<n.length;A++){const R=Pe(A+l,Math.floor(A/K)+s),x=n[R]*.76+o[R]*.54+u[R]*.38,z=f[R]*P,T=A*4;e[T]=128+w*x+z,e[T+1]=128+k*(n[R]*.64-o[R]*.95+p[R]*.16),e[T+2]=128+E*(x*.34+u[R])+z*.83,e[T+3]=128+L*(x+p[R]*.36)-z}}function i(w,k,E,L,P,A,R,x,z,T,C=.55){const O=A?k:w,W=A?w:k,_=m()*.68,j=m()*.75,y=d()<.5?-1:1,b=m()*.018*E;let M=1,S=0,q=0;const N=Math.max(1,Math.round(L))*.5;for(let F=-N+.5;F<N;F++){const J=(F/N)**2;(F===.5-N||d()<.46)&&(M=1+m()*C*.58,S=d()*C*.09,q=d()*C*.32);const G=Math.floor((S+J*.09+d()*C*.045)*E+F*_),re=Math.ceil(E*(1-q-J*.17-d()*C*.14)+F*j),fe=(M-J*.42)*(.92+m()*.12);for(let V=G;V<re;V++){const ne=V/E,Z=y*(V-E*.5),ie=Math.floor(O+Z),te=Math.floor(W+F+P*Z+b*(1-4*(ne-.5)*(ne-.5))),Y=A?Pe(te,ie):Pe(ie,te),ae=fe-C*(ne*ne*.7+f[Y]*.3+u[Y]*.34);if(ae<.18)continue;const oe=4*Y;e[oe]+=R*ae,e[oe+1]+=x*ae,e[oe+2]+=z*ae,e[oe+3]+=T*ae}}}function c(w,k,E,L,P,A,R,x,z,T,C){for(let O=0;O<w;O++){const W=m(),_=m();i(d()*K,d()*K,k*(.4+d()),E*(.35+d()),L+m()*P,A,W*R,(.52*W+_*.68)*x,(.8*W-.2*_)*z,_*T,C)}}function h(w,k,E,L,P,A,R,x=.3){k=Math.floor(k);const z=E*(.35+.62*d()),T=m()*.55;for(let C=-Math.floor(z);C<=z;C++){const O=E*(1.05-.55*Math.abs(C/z)),W=Math.floor(w+T*C-O*(.57+.62*d())),_=w+T*C+O*(.5+.51*d());for(let j=W;j<_;j++){const y=Pe(j,k+C),b=.85+.2*f[y]+.18*u[y],M=y*4;if(e[M]+=L*b,e[M+1]+=P*b,e[M+2]+=A*b,e[M+3]+=R*b,C===-Math.floor(z)){const S=4*Pe(j,k+C-1);e[S]-=L*x,e[S+2]-=A*x}}}}function g(w,k,E,L,P,A,R,x){for(let z=0;z<w;z++){const T=Math.floor(d()*K),C=Math.floor(d()*K),O=2+Math.floor(d()*d()*18),W=.35+d()*.7;for(let _=0;_<O;_++){const j=_>0?E*d():0,y=.3+k*d()**2*(_>0?.55:1),b=W*(d()<.23?-.48:1);h(T+Math.round(m()*j),C+Math.round(m()*j*.65),y,b*L,b*P,b*A,b*R,x)}}}return{data:e,...t,random:d,signed:m,ground:a,pull:i,strokes:c,chip:h,crumble:g}}function lo({data:e,pool:t,bloom:r,fleck:n,silk:o,grit:u,random:p,signed:f,strokes:d,crumble:m}){const a=K/30,i=K/10,c=[];for(let h=0;h<30;h++){let g=f();const w=(h&1)*i*.5+f()*1.3,k=[];for(let E=0;E<10;E++){p()<.44&&(g=f());const L=f(),P=p()**3;k.push({edge:f()*1.25,lean:f()*.4,tone:6+g*10+L*22+(p()<.096?f()*27:0),heat:g*36+f()*62+L*24,wear:p()*.5,tooth:p()**2,proud:P})}c.push({shift:w,course:k})}for(let h=0;h<K;h++)for(let g=0;g<K;g++){const w=h*K+g,k=4*w,E=u[w],L=n[w]*.51+E*.29,P=h+.5+L+.58*r[w]+.51*t[w],A=Math.floor(P/a),{shift:R,course:x}=c[(30+A)%30],z=P-A*a,T=g+.5+R+.57*o[w]+L*.64,C=Math.floor(T/i);let O=T-C*i,W=(C+10)%10;O<x[W].edge?(W=(W+10-1)%10,O+=i):O>=i+x[(W+1)%10].edge&&(W=(W+1)%10,O-=i);const _=x[W],j=x[(W+1)%10],y=Math.min(O-_.edge,i-O+j.edge),b=z+_.lean*(O/i-.5),M=a-b,S=Math.min(M,b),q=Math.max(0,n[w]*1.28+E*.36+_.wear-1.11),N=Math.min(S,y,(y+S)*.68-.64)-q*2.7,F=Math.min(1,Math.max(0,(N-_.wear-.15)*1.45)),G=M<b&&M<1.7+_.wear+q&&y>1?(12+_.proud*54)*(1+n[w]*.54):0,re=b<1.85+_.wear?16+_.proud*34:0,fe=_.tooth*(o[w]*14+E*5),V=_.tone+fe+G-re-q*27,ne=-39-re*.85+r[w]*23+n[w]*13;e[k]=128+ne+(V-ne)*F+t[w]*11+n[w]*8+E*4,e[k+1]=128+_.heat*F-(1-F)*38+r[w]*17,e[k+2]=68+F*(64+_.proud*26-q*38)+n[w]*9+E*5,e[k+3]=96+F*(35+_.heat*.23)-q*34-o[w]*11}d(160,51,6,.02,.07,!1,24,40,13,17,.78),d(85,73,11,-.08,.16,!0,17,36,8,19,.64),m(143,2.1,14,-54,-34,-43,-22),m(59,2.6,11,60,-48,22,-36,.09)}function co({ground:e,strokes:t}){e(5,13,3,12,1.6),t(93,98,26,.04,.32,!1,8,21,5,7,.52)}function fo({ground:e,strokes:t,crumble:r}){e(19,38,15,21,5),t(126,107,32,-.055,.31,!1,22,31,24,19,.51),t(155,64,10,-.28,.11,!0,19,32,16,16,.83),t(80,49,2.4,.24,.45,!1,28,21,23,11,.32),r(309,3.4,17,-68,42,-57,-33),r(359,1.3,15,52,-39,29,43)}function uo({ground:e,strokes:t,crumble:r}){e(11,28,6,33,2),t(108,152,36,.03,.17,!0,17,35,13,33,.59),t(70,103,16,.04,.03,!0,13,26,9,21,.83),t(75,57,8,-.04,.41,!1,19,30,13,36,.75),r(59,3.1,11,-48,75,-52,-67,.64),r(35,1.41,11,56,-43,8,29)}function ho({ground:e,strokes:t,crumble:r,random:n,signed:o,pull:u,chip:p}){e(18,42,9,43,3),t(80,133,21,.025,.08,!0,18,44,12,66,.46),t(210,71,6,-.08,.28,!1,17,37,15,45,.77);for(let f=0;f<21;f++){const d=n()*K,m=n()*K,l=15+n()**2*83,s=1.4+n()*3.6;u(d,m-l*.31,l,s*3,o()*.085,!0,-8,58,-6,-46,.84);for(let a=0;a<l;a++){const i=(1-a/l)*(.16+n()*.46);i<.07||p(d+.8*o(),m-a,.43+i*s,-21*i,53*i,-12*i,-39*i,.04)}p(d,m,s,-58,109,-64,-97,.56);for(let a=0;a<8;a++)p(d+o()*s*1.8,m+o()*s*1.12,s*n()*.45,-39,81,-32,-66,.45);n()<.46&&u(d-1,m-s,4+n()*8,1,o()*.51,!1,51,-36,25,77,.68)}t(72,46,1.1,.42,.65,!1,53,-45,32,76,.5),r(145,2.1,13,-57,85,-45,-84,.54),r(39,1.47,10,73,-54,7,72,.14)}function po({ground:e,strokes:t,crumble:r}){e(13,31,7,28,3),t(186,137,11,-.015,.048,!0,16,25,6,39,.45),t(790,29,13,-.28,.81,!1,21,42,13,42,.17),t(166,31,4,-.62,.32,!0,21,36,12,44,.34),t(56,99,1,.35,.67,!0,39,-56,19,53,.26),r(91,1.6,8,-43,59,-33,-58,.62)}function mo({data:e,pool:t,bloom:r,silk:n,random:o,signed:u,ground:p,strokes:f,crumble:d}){p(13,27,6,22,3);const m=new Float32Array(t.length);for(let l=0;l<14;l++){const s=Math.floor(K*o()),a=Math.floor(K*o()),i=15+o()*23,c=i*(1.65+o()),h=u()*.18;for(let g=-Math.floor(c);g<c;g++)for(let w=-Math.floor(i);w<i;w++){const k=(s+w&K-1)+K*(a+g&K-1),E=w/i-h*g/c*(1-(w/i)**2),L=Math.sqrt(E*E+(g/c)**2);if(!(L>=1)&&(m[k]-=i*E*1.76*(1-L)**2,L<.34)){const P=((L<.13?-44:0)+Math.cos(L*42+n[k])*28)*(1-L/.34);e[4*k]+=P,e[4*k+1]+=P*.7,e[4*k+2]+=P*.56}}}for(let l=0;l<t.length;l++){const s=l%K,a=s+7*t[l]+r[l]*1.9+m[l],i=Math.floor(a),c=n[l-s+(i&K-1)],h=n[l-s+(i+1&K-1)],g=c+(a-i)*(h-c),w=.5+.5*Math.cos(a*(Math.PI*2*33/K)+n[l]*.54),k=g*17+(.31-w**3)*22;e[4*l]+=k,e[4*l+1]-=k*1.5,e[4*l+2]+=k*1.1,e[4*l+3]+=k}f(170,160,7,0,.025,!0,24,47,15,38,.67),f(424,93,1.35,0,.043,!0,46,36,36,26,.32),d(62,1.35,9,-55,-37,-42,-19)}function vo({ground:e,strokes:t,crumble:r}){e(17,39,14,56,6),t(123,110,31,.11,.42,!1,23,42,24,57,.61),t(142,61,13,-.3,.18,!0,19,27,14,43,.68),t(133,46,2.7,-.28,.6,!1,27,41,23,41,.78),r(492,1.4,22,58,25,55,42,.31),r(185,2.6,13,-56,-25,-47,-43,.63)}function go({ground:e,strokes:t,crumble:r}){e(5,21,2,21,1.5),t(38,224,29,.51,.015,!0,17,-47,4,34,.25),t(59,129,2,.51,.01,!0,23,-34,3,41,.6),t(89,107,8,-.01,.035,!0,9,19,1,36,.76),r(49,1.1,19,-27,21,3,-63)}function wo({data:e,ground:t,strokes:r}){t(8,22,7,18,4);for(let n=0;n<K;n++)for(let o=0;o<K;o++){const u=4*(o+n*K),p=o-n&4?o&3:n&3,f=p===0?-16:p===2?12:2;e[u]+=f,e[u+2]+=f*1.5,e[u+3]+=f}r(94,133,14,-.14,.08,!0,13,29,14,12,.42)}function xo({ground:e,strokes:t,crumble:r}){e(14,51,5,34,3),t(233,57,14,.48,.28,!0,24,54,15,49,.36),t(326,26,2,-.43,.23,!1,23,41,17,42,.37),r(109,1.66,11,36,42,13,35)}function yo({ground:e,strokes:t,crumble:r}){e(6,14,4,14,5),t(57,169,23,-.03,.45,!1,8,17,4,14,.56),t(360,14,1,0,.86,!1,33,27,21,26,.38),r(99,1.3,13,-29,36,9,17)}function bo({ground:e,strokes:t,crumble:r}){e(16,35,17,51,12),t(171,118,23,-.025,.13,!0,26,42,24,58,.72),t(156,57,8,-.23,.48,!1,18,32,22,37,.62),r(1160,2.3,24,54,43,53,44),r(786,1.51,19,-49,-38,-51,-38)}function ko({ground:e,strokes:t,crumble:r}){e(12,38,16,22,9),t(164,74,24,.23,.66,!1,21,42,18,31,.67),t(109,92,21,-.02,.26,!0,17,34,23,31,.72),r(542,2.1,18,-43,37,-56,-34,.72),r(390,1.34,15,43,-32,41,19)}function zo({ground:e,strokes:t,crumble:r}){e(6,22,4,26,2.4),t(91,131,23,-.065,.12,!1,9,24,4,14,.38),r(51,1.42,18,-39,51,-31,-21,.65)}function Mo({data:e}){e.fill(128)}const We=[co,lo,fo,uo,ho,po,mo,vo,go,wo,xo,yo,bo,ko,zo,Mo];function So(e=1){const t=K*K*4,r=new Uint8Array(t*We.length),n=so();We.forEach((d,m)=>{const l=new Uint8ClampedArray(r.buffer,m*t,t);d(io(l,n,m))});const{data:o,width:u,height:p}=Gn({data:r,width:K,height:K,depth:We.length},e),f=new Sn(o,u,p,We.length);return f.wrapS=f.wrapT=bt,f.magFilter=nt,f.minFilter=nn,f.generateMipmaps=!0,f.anisotropy=4,f.colorSpace=Dn,f.needsUpdate=!0,f}const Mt=`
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
`,Do=`
varying vec3 direction;
void main(){
  direction=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  gl_Position.z=0.;
  #endif
}`,Eo=`
uniform float time,night;
uniform vec3 sun;
uniform vec4 mist;
varying vec3 direction;
${Mt}
${gn}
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
`,To=`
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
}`,Ao=`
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
}`;function an(e,{sky:t,art:r,vapour:n}){const o=new xe({name:"Céu leve",side:kt,depthWrite:!1,vertexShader:Do,fragmentShader:Eo+(n?Ao:To),uniforms:{...e.u,night:e.u.dusk,...n?{vapour:{value:n}}:{dye:{value:t},leeward:{value:r?.east??t}}}}),u=new Re(new zt(10,20,12),o);u.name="Evening sky",u.frustumCulled=!1,u.renderOrder=1e3,e.scene.add(u)}function Ot(e=256){const t=new Uint8Array(e*e*4),r=(()=>{let f=917;return()=>(f=f*16807%2147483647)/2147483647})(),n=f=>{const d=new Float32Array(e*e);for(let s=0,a=f,i=.5;s<6&&a<=e;s++,a*=2,i*=.52){const c=Float32Array.from({length:a*a},r);for(let h=0;h<e;h++){const g=h/e*a,w=Math.floor(g),k=g-w,E=k*k*(3-2*k),L=w%a*a,P=(w+1)%a*a;for(let A=0;A<e;A++){const R=A/e*a,x=Math.floor(R),z=R-x,T=z*z*(3-2*z),C=x%a,O=(x+1)%a;d[h*e+A]+=i*((c[L+C]*(1-T)+c[L+O]*T)*(1-E)+(c[P+C]*(1-T)+c[P+O]*T)*E)}}}let m=1e9,l=-1e9;for(const s of d)m=Math.min(m,s),l=Math.max(l,s);return d.map(s=>(s-m)/(l-m))},o=n(4),u=n(8);for(let f=0;f<o.length;f++)t[4*f]=o[f]*255,t[4*f+1]=u[f]*255,t[4*f+3]=255;const p=new tn(t,e,e);return p.wrapS=p.wrapT=bt,p.magFilter=nt,p.minFilter=nn,p.generateMipmaps=!0,p.needsUpdate=!0,p}function Ro(e){if(ue)return an(e,{vapour:Ot()});const t=new xe({name:"Céu do Cerrado",uniforms:{...e.u,night:e.u.dusk,mist:e.u.mist,vapour:{value:Ot()}},side:kt,depthWrite:!1,vertexShader:`varying vec3 direction;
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
      ${Mt}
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
      }`}),r=new Re(new zt(10,40,22),t);r.name="Evening sky",r.frustumCulled=!1,r.renderOrder=1e3,e.scene.add(r)}function Co(e,t){if(Hn==="goiania")return Ro(e);if(ue)return an(e,{sky:t,art:e.art});const r=new xe({name:"Hour of the swifts",uniforms:{...e.u,night:e.u.dusk,mist:e.u.mist,dye:{value:t},leeward:{value:e.art.east??t}},vertexShader:`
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
      ${Mt}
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
      }`,side:kt,depthWrite:!1}),n=new Re(new zt(10,40,22),r);n.name="Evening sky",n.frustumCulled=!1,n.renderOrder=1e3,e.scene.add(n)}const Be=`uniform sampler2D film, depths, aura1, aura2, aura3, aura4;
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
`,Lo=`// The picture of "Baixa" (leve.js): the drawing as it came, its contour in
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
`,Po=`// Integrate warm and cool air along the actual light path. Blue stores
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
`,qo=`uniform mat4 world;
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
`,Fo=`uniform mat4 previous;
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
`,ve=e=>({value:e}),{smoothstep:Me,clamp:Nt}=Oe,jo=`
uniform sampler2D now,old;
uniform bool valid;
varying vec2 point;
void main(){
  float figure=smoothstep(.13,.88,1.-texture2D(now,point).a);
  gl_FragColor=vec4(figure,valid?texture2D(old,point).x:0.,0.,1.);
}
`;function Io(e,t,r){const{u:n,camera:o,renderer:u}=e,p=[0,1].map(()=>new Se(1,1,{depthBuffer:!1,format:En})),f=new xe({vertexShader:r,fragmentShader:jo,depthTest:!1,depthWrite:!1,uniforms:{now:ve(t.texture),old:ve(null),valid:ve(!1)}}),d={orbit:ve(0),impression:ve(null),previous:ve(new _e),speed:ve(new ce),inkLoad:ve(0),slip:ve(new ce),echo:ve(new ce),footprints:ve([new ce,new ce])},m=new _e,l=new we,s=new we,a=new Tn;let i=0;const c=[0,1].map(()=>new we);let h=0,g=-1,w=-1,k=0,E=0,L=0;function P(){w=g=-1,E=0;for(const z of d.footprints.value)z.set(0,0,-100,0)}function A(z,T){for(const C of p)C.setSize(Math.ceil(z/2),Math.ceil(T/2));P()}function R(z,T,C){if(!z.contact)return;const O=z[0].y<z[1].y?z[0]:z[1];d.footprints.value[k].set(O.x,O.z,C,T),k=1-k}e.footfall=R,e.cut=P;function x(z,T){const C=e.action,O=n.time.value,W=O-w,_=W>1e-4&&W<.132&&w>=0,j=d.speed.value,y=d.slip.value,b=d.echo.value;if(W===0&&w>=0)return;_||(E=0);const M=_?o.quaternion.angleTo(a)/W:0,S=_?Me(M,.092,.48):0;i=_?i+(S-i)*(1-Math.exp(-W*38)):0,a.copy(o.quaternion),d.orbit.value=e.low?0:.55*i*(1-Me(n.vision.value,.03,.47));const q=e.actor?.root.position,N=C&&(C.mode==="air"||C.mode==="jump"||C.mode==="swing"),F=C?.mode==="land"&&C.impact>9,J=C?.velocity.length()??0,G=N?Me(J,5,35):0,re=d.inkLoad.value,fe=_?Math.exp(-W*(G>re?8:4.7)):0;d.inkLoad.value=G+(re-G)*fe;let V=0;if(C&&(N||F)){const Z=C.mode==="jump",ie=C.mode==="swing",te=F?.042:Z?.092:ie?.141:.051,Y=F?.127:Z?.136:ie?.151:.133,ae=(C.age-te)/Y,oe=F?Me(C.impact,9,31):Z?.57:ie?.94:.76;V=(1-Me(Math.abs(ae),.19,1))*oe}if(_&&d.previous.value.multiplyMatrices(m,o.matrixWorld),m.multiplyMatrices(o.projectionMatrix,o.matrixWorldInverse),w=O,j.set(_?Math.min(1,.01666667/W):0,G,V,C?.hand||1),d.impression.value=p[h].texture,y.set(0,0,0,0),b.set(0,0,0,0),!C||!q||e.low||e.brawling||n.paint.value<.01){E=0;return}if((N||F)&&(L=O),O-L>.25&&!N&&!F){E=0;return}const ne=Math.floor(O*20+1e-4);if(l.copy(q),l.y+=1,s.copy(l).project(o),E&&_){for(let Z=0;Z<E;Z++){const ie=c[(h+Z)%2],te=l.copy(ie).applyMatrix4(o.matrixWorldInverse),Y=Math.max(.82,-te.z),ae=o.projectionMatrix.elements;te.x=te.x*ae[0]/Y,te.y=te.y*ae[5]/Y;const oe=.117+.027*Z,De=Me(-te.z,.08,1.37),ze=Nt((te.x-s.x)*oe,-.131,.131)*De,v=Nt((te.y-s.y)*oe,-.179,.179)*De;Z===0?y.set(ze,v,s.x*.5+.5,s.y*.5+.5):b.set(ze,v,1,0)}b.w=Me(n.focus.value,2.3,5)*(.073*G*G+.808*V)}ne===g&&E||(f.uniforms.valid.value=E>0,f.uniforms.old.value=p[h].texture,h=1-h,c[h].copy(q),c[h].y+=1,g=ne,E=Math.min(2,E+1),z.material=f,u.setRenderTarget(p[h]),u.render(z,T))}return{draw:x,resize:A,uniforms:d,pigment:Fo,exposure:f}}const _o=`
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
`;function Oo(){const e=new _e,t=Array.from({length:4},()=>new we),r={loadOnWall:{value:0},eyeToWall:{value:new _e},grips:{value:t}};function n(o,u){const p=o?.action,f=p?.wall||p?.ascent,d=r.loadOnWall;if(!f||!o.root.visible||!o.wallContacts){d.value=0;return}const m=o.root.position,l=p.wall?.3501:p.holdDist;if(d.value=p.mode==="vault"?1-Oe.smoothstep(p.age,.025,.165):Oe.smoothstep(p.hoist??p.age,0,.087),!d.value)return;e.set(f.z,0,-f.x,m.z*f.x-m.x*f.z,0,1,0,-m.y,f.x,0,f.z,l-f.dot(m),0,0,0,1);const s=o.wallContacts();for(let a=0;a<4;a++)t[a].copy(s[a]).applyMatrix4(e);r.eyeToWall.value.multiplyMatrices(e,u.matrixWorld)}return{uniforms:r,update:n}}const No=`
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
`,$e=`
varying vec2 point;
void main(){
  point=uv;
  gl_Position=vec4(position.xy,0.,1.);
}
`,Wo=`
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
`,se=e=>({value:e});function Bo(e){const{renderer:t,scene:r,camera:n,u:o,low:u}=e,f=t.extensions.has("EXT_color_buffer_float")?Cn:Ln,m=u||!1?0:Math.min(4,t.capabilities.maxSamples),l=t.capabilities.reversedDepthBuffer?An:Rn,s=new Se(1,1,{type:f,depthTexture:new Lt(1,1,l),samples:m}),a=ue?[]:[2,4,8,16,32,64].map(()=>new Se(1,1,{type:f,depthBuffer:!1})),i=ue?null:new Se(1,1,{depthBuffer:!1,count:2}),c={...o,depths:se(s.depthTexture),nearZ:se(n.near),farZ:se(n.far),invProj:se(n.projectionMatrixInverse),world:se(n.matrixWorld)},h=new xe({vertexShader:$e,defines:{SOLAR_SHAFT_TAPS:u?7:14,LIGHT_SAMPLES:u?5:10,LIGHT_ORIGIN:"vec2(12.,84.)","PLAN(q)":".5+(q)*(1./5600.)"},fragmentShader:Po.replace("/* shadows */",()=>ht),depthTest:!1,depthWrite:!1,uniforms:{...c,streetLight:Vn()}}),g=new xe({vertexShader:$e,fragmentShader:Wo,depthTest:!1,depthWrite:!1,uniforms:{source:se(null),footprint:se(new Te),seed:se(!1)}});e.rain=se(null),e.lightOrigin=M=>{h.uniforms.lightOrigin=M,Object.assign(h.defines,{MOVING_LIGHT:1,LIGHT_ORIGIN:"lightOrigin"}),h.needsUpdate=!0},e.lightPlan=(M,S,q)=>{h.uniforms.streetLight={value:M},h.uniforms.planCentre={value:new Te(S[0],S[1])},h.uniforms.planScale={value:new Te(1/q[0],1/q[1])},Object.assign(h.defines,{OWN_PLAN:1,"PLAN(q)":".5+((q)-planCentre)*planScale"}),h.needsUpdate=!0},ue&&(e.footfall=()=>{},e.cut=()=>{});const w=ue?null:Io(e,s,$e),k=ue?null:Oo(),E=ue?Lo.replace("/* cidade */",()=>Be.slice(Be.indexOf("vec3 apaga("),Be.indexOf("void main(){"))):Be.replace("/* actor */",()=>No).replace("/* water */",()=>qo).replace("/* gesture */",()=>w.pigment).replace("/* contact */",()=>_o),L=new xe({vertexShader:$e,fragmentShader:E,depthTest:!1,depthWrite:!1,defines:u?{SHORT_TRACE:1}:{},uniforms:ue?{...c,film:se(s.texture),stepSize:se(new Te)}:{...c,...w.uniforms,...k.uniforms,film:se(s.texture),stepSize:se(new Te),rain:e.rain,rainy:se(!1),shafts:se(i.texture),reflected:se(i.textures[1]),shaftPx:se(new Te),aura1:se(a[1].texture),aura2:se(a[2].texture),aura3:se(a[3].texture),aura4:se(a[5].texture)}}),P=new Re(new dt(2,2),g);P.frustumCulled=!1;const A=new Pn(-1,1,1,-1,0,1),R=new qn,x=new WeakSet;let z=!1;function T(M){const S=Array.isArray(M.material)?M.material:[M.material];for(const q of S)!q?.isShaderMaterial||q.uniforms.mist||q.onBeforeCompile===e.frame?.compile||!q.fragmentShader.includes("uniform vec4 mist")||(q.uniforms.mist=o.mist,q.vertexShader.includes("uniform vec4 mist")||(q.defines.FACETS=1,q.needsUpdate=!0))}function C(M){if(!z){if(P.material=L,t.setRenderTarget(null),t.compile(P,A,r),t.setRenderTarget(M),!ue)for(const S of[h,g,w.exposure])P.material=S,t.compile(P,A,r);z=!0}}e.warm=async()=>{await e.step("programs");const M=t.getRenderTarget(),S=new Se(1,1,{type:f});C(S),r.traverse(T),t.setRenderTarget(S),t.compile(r,n),t.getContext().flush(),t.setRenderTarget(M),S.dispose(),await e.step("made")},e.stand=()=>new Se(1,1,{type:f,depthTexture:new Lt(1,1,l),samples:s.samples}),e.prime=()=>{const M=t.getRenderTarget();C(s);for(const S of r.children)x.has(S)||(S.traverse(T),R.children.push(S),x.add(S));R.children.length&&(t.setRenderTarget(s),t.compile(R,n,r),R.children.length=0,t.getContext().flush()),t.setRenderTarget(M)};let O=u?5:3,W=1,_=1;function j({samples:M=s.samples,shaftDivisor:S=O}){M=Math.min(M,t.capabilities.maxSamples),s.samples!==M&&(s.samples=M,s.dispose()),O!==S&&(O=S,y(W,_))}function y(M,S){if(W=M,_=S,s.setSize(M,S),L.uniforms.stepSize.value.set(1/M,1/S),ue)return;w.resize(M,S),a.forEach((N,F)=>{N.setSize(Math.max(1,M>>F+1),Math.max(1,S>>F+1))});const q=O;i.setSize(Math.ceil(M/q),Math.ceil(S/q)),L.uniforms.shaftPx.value.set(1/i.width,1/i.height)}function b(M){if(t.setRenderTarget(s),t.render(r,n),ue){c.nearZ.value=n.near,c.farZ.value=n.far,P.material=L,t.setRenderTarget(null),t.render(P,A);return}let S=s;P.material=g;for(const q of a){g.uniforms.source.value=S.texture;const F=(g.uniforms.seed.value=S===s)?.86:1.14;g.uniforms.footprint.value.set(F/S.width,F/S.height),t.setRenderTarget(q),t.render(P,A),S=q}c.nearZ.value=n.near,c.farZ.value=n.far,o.paint.value>.001&&(P.material=h,t.setRenderTarget(i),t.render(P,A)),w.draw(P,A),k.update(M,n),P.material=L,L.uniforms.rainy.value=!!e.rain.value&&Math.abs(n.position.x-12)<66&&Math.abs(n.position.z)<64&&n.position.y>-2.51&&n.position.y<29,t.setRenderTarget(null),t.render(P,A)}return{expose:b,resize:y,tune:j}}function Ue(e,t,r){const n=o=>r+Math.sign(o)*(Math.abs(o)<70?Math.abs(o)*3.2:224+(Math.abs(o)-70)*10);return Float32Array.from({length:e},(o,u)=>n(((u+.5)/e-.5)*t))}function Ae(e,t){let r=0,n=e.length;for(;r<n;){const o=r+n>>1;e[o]<t?r=o+1:n=o}return r}function $o(e){const t=e.renderer.getContext(),r=t.getParameter(t.MAX_3D_TEXTURE_SIZE),n=Math.min(r,e.low?192:304),o=Math.min(r,e.low?240:384),u=e.low?20:29,p=new Fn(new Uint8Array(4*n*o*u),n,o,u);p.name="Shop light",p.magFilter=p.minFilter=nt,p.needsUpdate=!0,e.u.boroughLight={value:p};let f=Ue(n,304,12),d=Ue(o,384,84);const m=Float32Array.from({length:u},(s,a)=>17*Math.expm1((a+.5)*29/(8.25*u))-27),l=s=>s*s;e.glow=(s,a,i,c,h,g=1)=>{const w=p.image.data;if(!w||!Number.isFinite(s+a+i+c+g)||c<=0||g<=0)return;const k=1/(c*c),E=(h>>16&255)/255,L=(h>>8&255)/255,P=(h&255)/255,A=E*E,R=L*L,x=P*P,z=Ae(f,s-c),T=Ae(f,s+c),C=Ae(m,a-c),O=Ae(m,a+c),W=Ae(d,i-c),_=Ae(d,i+c);for(let j=C;j<O;j++)for(let y=W;y<_;y++){const b=k*(l(a-m[j])+l(i-d[y]));if(b>=1)continue;let M=(j*o+y)*n+z<<2;for(let S=z;S<T;S++,M+=4){const q=b+k*l(s-f[S]);if(q>=1)continue;const N=g*126*l(1-q)/(1+5.4*q);w[M]=Math.min(255,w[M]+Math.round(A*N)),w[M+1]=Math.min(255,w[M+1]+Math.round(R*N)),w[M+2]=Math.min(255,w[M+2]+Math.round(x*N))}}},e.glowCentre=(s,a)=>{f=Ue(n,304,s),d=Ue(o,384,a),p.image.data?.fill(0)}}const Uo=`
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
}`,Zo=`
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
}`;function Ko(e){const t=new jn,r=[],n=[];for(let l=0;l<=6;l++){r.push(-1,l/6,0,1,l/6,0);const s=l*2;l&&n.push(s-2,s,s-1,s,s+1,s-1)}t.setAttribute("position",new In(r,3)),t.setIndex(n),t.instanceCount=1632;let o=71773;const u=Float32Array.from({length:t.instanceCount*4},()=>((o=Math.imul(o,1664525)+1013904223)>>>0)/4294967296);t.setAttribute("seed",new Xe(u,4));const p={value:0},f={value:new we},d=new xe({uniforms:{...e.u,pressure:p,current:f},transparent:!0,depthWrite:!1,vertexShader:Uo,fragmentShader:Zo}),m=new Re(t,d);m.userData.dynamic=!0,m.name="Flecks of air",m.frustumCulled=!1,m.visible=!1,e.scene.add(m),e.tick(()=>{const l=e.action,a=l&&(l.mode==="air"||l.mode==="swing"||l.mode==="jump")?l.velocity.length():0;m.visible=a>37&&e.u.paint.value>.001,m.visible&&(f.value.copy(l.velocity),p.value=Oe.smoothstep(a,37,99),t.instanceCount=p.value>.25?1632:620)})}const{smoothstep:Ze,clamp:Go}=Oe,Ke=[{screen:0,hatch:0,ink:.6,plates:.7,ghost:0,group:0,rim:.6,glass:1,rooms:1,layers:0,glow:0,flourish:0},{screen:.8,hatch:.8,ink:1,plates:1,ghost:.7,group:0,rim:1,glass:1,rooms:1,layers:0,glow:.7,flourish:1},{screen:1,hatch:1,ink:1,plates:1,ghost:1,group:0,rim:1,glass:1,rooms:1,layers:0,glow:1,flourish:1}],Ho=1/96,Vo={burst:0,lines:1,impact:2},Xo=.8;function Yo(e){const{u:t,camera:r}=e,n={...Ke[2]},o=t.tone={value:new ce},u=t.grade={value:new ce},p=t.press={value:new ce},f=t.extra={value:new ce},d=t.mist={value:new ce},m=t.burst={value:new ce(.5,.5,1,0)},l=t.dash={value:new ce(.5,.5,0,0)},s=t.panel={value:new ce(.5,.5,1,0)},a=[m,l,s].map((j,y)=>({uniform:j,at:new we,start:-10,life:[.3,.2,.34][y],power:0})),i=new we;let c=2,h=0,g=!1,w=!1,k="ground",E=0,L=0,P=!0,A=2,R=2;function x(j){return A=Go(Math.round(j),0,Ke.length-1),c=Math.min(A,R),Object.assign(n,Ke[c]),c}function z(j){const y=j<.7?0:j<.8?Math.min(R,1):j<.88?1:j<.96?Math.max(R,1):2;y!==R&&(R=y,x(A))}function T(j){i.copy(j.at).project(r);const y=i.z>1;j.uniform.value.x=y?.5:i.x*.5+.5,j.uniform.value.y=y?.5:i.y*.5+.5}function C(j,y,b=1){const M=a[Vo[j]];!M||!(b>0)||n.flourish<=0||(y?M.at.copy(y):r.getWorldDirection(M.at).multiplyScalar(30).add(r.position),M.start=t.time.value,M.power=Math.min(1.5,b),j==="impact"&&b>.6&&(h=b>1?.05:.034,g=!0))}function O(j){const y=e.action;if(!P||!y||!e.actor)return;const b=e.actor.root.position,M=y.velocity.length();y.mode==="swing"&&k!=="swing"&&E>26&&C("burst",y.anchor||b,Ze(E,26,58)*.75+.35),y.mode==="land"&&k!=="land"&&y.impact>19&&C("impact",b,Ze(y.impact,19,44)*.9+.3);const S=y.mode==="air"||y.mode==="jump",q=y.dive&&S&&y.velocity.y<-24,N=S||y.mode==="swing",F=q?Ze(M,34,70):N?.55*Ze(M,50,76):0,J=Math.max(F,N&&M>12?Xo*(e.actor.pace?.peak??0):0);if(L+=(J-L)*(1-Math.exp(-j*(J>L?5:9))),L>.02){const G=a[1];G.at.copy(y.velocity).normalize().multiplyScalar(60).add(r.position),G.start=t.time.value,G.power=L}k=y.mode,E=y.mode==="swing"?0:Math.max(0,-y.velocity.y)*.6+M*.4}e.tick((j,y)=>{const b=t.paint.value;if(w=y>0&&h>y*.6&&!g,w){h-=y;for(const S of a)S.start+=y;return}g||(h=0),g=!1,y>0&&O(y);const M=2*Math.tan(r.fov*Math.PI/360);o.value.set(n.screen*b,n.hatch*b,M*Ho,n.rooms*b),u.value.set(n.group*b,n.rim*b,n.glass*b,n.layers*b),p.value.set(n.ink,n.plates,n.ghost,n.glow),f.value.set(n.flourish*b,0,0,0),d.value.x=n.layers*b,d.value.y=t.dusk?.value??0;for(const S of a){const q=(j-S.start)/S.life,N=q>=0&&q<1;S.uniform.value.z=N?q:1,S.uniform.value.w=N?S.power*n.flourish*b:0,N&&T(S)}});function W(j){return Object.assign(j,{transparent:!0,depthWrite:!1,blending:Nn,blendEquation:On,blendSrc:st,blendDst:st,blendSrcAlpha:_n,blendDstAlpha:st})}function _(j){return Object.assign(W(j),{blendSrc:Bn,blendDst:Wn})}return x(e.low?1:2),e.flourish=C,e.beam=W,e.mark=_,e.look={gain:n,levels:Ke,quality:x,fit:z,flourish:C,get level(){return c},set(j,y){j in n&&(n[j]=+y)},auto(j){P=!!j},held:()=>w,cut(){h=0,w=g=!1,k="ground",E=L=0;for(const j of a)j.start=-10}},e.look}const ye=[{name:"full",samples:4,softShadows:!0,shaftDivisor:3,detail:1,crowd:1,floor:.4},{name:"trim",samples:2,softShadows:!0,shaftDivisor:3,detail:.85,crowd:1,floor:.7},{name:"lean",samples:0,softShadows:!1,shaftDivisor:5,detail:.7,crowd:.8,floor:1},{name:"bare",samples:0,softShadows:!1,shaftDivisor:6,detail:.5,crowd:.6,floor:1.18},{name:"leve",samples:0,softShadows:!1,shaftDivisor:6,detail:.4,crowd:.5,floor:1}],Jo=["auto","high","low","leve"],Je=[1,.8,.62],Qo={high:{most:3110400,least:695e3},low:{most:11e5,least:43e4},leve:{most:25e4,least:128e3}},et=(e,t,r)=>Math.max(t,Math.min(r,e));function ea({tier:e="high",mode:t="auto",pin:r,hold:n,limit:o}={}){const u=new Set,p=()=>r>=0&&r<ye.length?[r,r]:e==="leve"?[4,4]:t==="high"?[0,0]:t==="low"?[3,3]:e==="low"?[2,3]:[0,3],f=n>=0&&n<Je.length,d=()=>f?n:r>=0&&r<ye.length||t==="high"?0:Je.length-1,m=a=>o?.samples>=0?{...ye[a],samples:Math.min(ye[a].samples,o.samples)}:ye[a],l={tier:e,mode:t,level:p()[0],scale:1,effort:0,...m(p()[0]),on(a){return u.add(a),()=>u.delete(a)},get range(){return p()},get budget(){const a=Qo[e==="leve"||t==="auto"?e:t];return o?.most<a.most?{most:o.most,least:Math.min(a.least,o.most)}:a},setLevel(a){const[i,c]=p();return a=et(a,i,c),a===l.level&&l.name===ye[a].name?!1:(s(a,l.effort),!0)},setEffort(a){return a=et(a,f?n:0,d()),a===l.effort?!1:(s(l.level,a),!0)},setMode(a){if(!Jo.includes(a))return!1;t=l.mode=a;const i=l.setLevel(l.level);return!l.setEffort(Math.min(l.effort,d()))&&!i&&u.forEach(c=>c(l)),!0}};function s(a,i){const c=Je[i];Object.assign(l,m(a),{level:a,effort:i,detail:ye[a].detail*c,crowd:ye[a].crowd*c});for(const h of u)h(l)}return f&&s(l.level,n),l}function hr(e,t,r,n=1){const{most:o,least:u}=e.budget,p=Math.min(n,Math.sqrt(o/(t*r))),f=Math.max(.54,Math.min(1,Math.sqrt(u/(t*r))/p));return{nominal:p,lowest:f}}const Wt={quiet:1.5,most:10};function dr(e,{goal:t=50,now:r=()=>performance.now(),arriving:n=null,waits:o=!0,climbs:u=!1}={}){let p=60,f=.54,d=20,m=0,l=null,s=null,a=0,i=0,c=0,h=8,g=null,w=0,k=!1,E=-1/0,L=null;const P=[],A=[],R=[],x=b=>Math.max(f*.8,1-(1-f)*ye[b].floor),z=()=>({level:e.level,scale:e.scale,effort:e.effort});function T(b,M,S=e.effort){const q=e.setLevel(b),N=e.setEffort(S);M=et(M,x(e.level),1);const F=Math.abs(M-e.scale)>.004;return F&&(e.scale=M),(q||N||F)&&(d=3),F}function C(b,M){const{level:S,scale:q,effort:N}=e,F=x(S),[,J]=e.range;return M?e.setEffort(N+1)?(d=3,!1):null:q>F+.004?T(S,Math.max(F,q*et(Math.sqrt(b/(t+4)),.8,.94))):S<J?T(S+1,q):null}function O(){const{level:b,scale:M,effort:S}=e,[q]=e.range;return S>0?T(b,M,S-1):b>q&&M>=x(b-1)-.004?T(b-1,M):M<.996?T(b,Math.min(1,M+.075)):null}function W(){P.length=A.length=0}const _=()=>s.start*1.04**Math.min(3,s.steps);function j(b,M){const S=M?s.from:s.at,q=M?s.start:s.best;return S.effort===e.effort&&i>.4&&(w=b+30),p=Math.max(24,q),s=l=null,m=0,T(S.level,S.scale,S.effort)}function y(b,M=0){if(n?.()&&(E=r()/1e3),d>0)return d--,!1;P.push(Math.min(.28,b)),A.push(M);let S=0;for(const Y of P)S+=Y;if(P.length<9||S<1.05)return!1;R.length=0;for(const Y of P)R.push(Y);R.sort((Y,ae)=>Y-ae);const q=2.5*R[R.length>>1];let N=0,F=0,J=0;for(let Y=0;Y<P.length;Y++)P[Y]<=q&&(N++,F+=P[Y],J+=A[Y]);W();const G=N/F;i=J/N/1e3*G;const re=a||G,fe=(G+re)/2;a=G,Math.min(G,re)>p&&(p=Math.min(G,re));const V=Math.min(t,.88*p),ne=Math.min(57,.96*p),Z=r()/1e3;let ie=!1;const te=Z-E<Wt.quiet;if(s&&!te&&s.steps>=3&&fe<_())return j(Z,!0);if(l&&!te){if(G>=l.fps*1.04)s.best=G,s.at=z(),s.misses=0;else if(++s.misses>=2)return j(Z,fe<s.start*1.04);l=null}if(G<V||k&&i>.8&&e.effort<Je.length-1){m=0,g&&Z-g.since<6&&(c=Z+h,h=Math.min(120,h*2),g=null);const Y=i>.5||Z<w;if(te&&o&&!Y){if(L??=Z,Z-L<Wt.most)return!1;L=Z}else L=null;if(!s&&re>=V)return!1;const ae=z(),oe=C(G,Y);if(oe===null&&te)return!1;if(oe===null&&s&&s.misses)return j(Z,fe<s.start*1.04);oe===null?(p=Math.max(24,p-(p-G)*.3),s=null):(s??={at:ae,best:G,from:ae,start:fe,misses:0,steps:0},s.steps++,s.calm=0,l={fps:fe},ie=oe)}else{if(s&&!l&&!te&&++s.calm>=3){if(fe<_())return j(Z,!0);s=null}if(G>=ne&&(k?i<.55:i<.5||e.effort>0)){if(L=null,++m>3&&Z>=c){if(te&&!e.effort&&!(u&&m>5))return!1;m=0;const Y=O();Y!==null&&(g={since:Z},ie=Y)}g&&Z-g.since>h&&(g=null,h=8)}else m=0,L=null}return ie}return{frame:y,reset:W,fit(b){return f=b,T(e.level,e.scale)},beat(b){k=!!b,p=b||60,a=0,m=0,l=s=null,W()},get peak(){return p}}}const it={33321:1,33323:2,32856:4,35907:4,34842:8,34836:16,36208:16,33189:2,33190:4,36012:4},ta={34962:34964,34963:34965,35345:35368,35051:35053,35052:35055,36662:36662,36663:36663,35982:35983,3553:32873,34067:34068,32879:32874,35866:35869,36161:36007},Bt=34067,na=32879,oa=36161,lt=new WeakMap;function aa(e){if(lt.has(e))return lt.get(e);const t={buffers:0,textures:0,renderbuffers:0,unknown:0};let r=new WeakMap,n=new WeakMap,o=0;const u=()=>{r=new WeakMap,n=new WeakMap,t.buffers=t.textures=t.renderbuffers=t.unknown=0},p=c=>{const h=ta[c>=34069&&c<=34074?Bt:c];return h?e.getParameter(h):null},f=(c,h,g)=>{h&&(t[c]+=g-(r.get(h)??0),r.set(h,g))},d=(c,h)=>{const g=e[c];typeof g=="function"&&(e[c]=function(...w){o++;try{h(...w)}catch{}return g.apply(e,w)})},m=()=>{t.unknown++};d("bufferData",(c,h,g,w=0,k=0)=>{const E=h?.BYTES_PER_ELEMENT??1;f("buffers",p(c),typeof h=="number"?h:h?k?k*E:h.byteLength-w*E:0)});const l=(c,h,g,w,k,E=1)=>{const L=it[g];if(!L)return m();let P=0;for(let A=0;A<h;A++)P+=Math.max(1,w>>A)*Math.max(1,k>>A)*(c===na?Math.max(1,E>>A):E);f("textures",p(c),P*L*(c===Bt?6:1))};d("texStorage2D",l),d("texStorage3D",l);const s=(c,h,g,w,k,E)=>{const L=it[g],P=p(c);if(!L)return m();if(!P)return;const A=n.get(P)??n.set(P,new Map).get(P),R=c*32+h,x=w*k*E*L;f("textures",P,(r.get(P)??0)+x-(A.get(R)??0)),A.set(R,x)};d("texImage2D",(...c)=>c.length<9?m():s(c[0],c[1],c[2],c[3],c[4],1)),d("texImage3D",s);for(const c of["compressedTexImage2D","compressedTexImage3D","copyTexImage2D"])d(c,m);const a=(c,h,g,w)=>{const k=it[h];if(!k)return m();f("renderbuffers",p(oa),g*w*k*Math.max(1,c))};d("renderbufferStorage",(c,h,g,w)=>a(1,h,g,w)),d("renderbufferStorageMultisample",(c,h,g,w,k)=>a(h,g,w,k));for(const[c,h]of[["deleteBuffer","buffers"],["deleteTexture","textures"],["deleteRenderbuffer","renderbuffers"]])d(c,g=>{!g||!r.has(g)||(t[h]-=r.get(g),r.delete(g))});e.canvas?.addEventListener?.("webglcontextlost",u);const i=()=>(e.isContextLost?.()&&u(),{...t,total:t.buffers+t.textures+t.renderbuffers,calls:o});return lt.set(e,i),i}const $t=[{power:"high-performance",wait:0},{power:"default",wait:0},{power:"high-performance",wait:1e3},{power:"default",wait:2e3}],ra=8e3,rn=e=>new Promise(t=>setTimeout(t,e));function sa(e){try{return!!e.getContext("webgl2")?.isContextLost()}catch{return!1}}async function ia(e,t=rn){const r=e.getContext("webgl2"),{width:n}=e,o=new Uint8Array(4);for(const u of[n+1,n])if(r.clear(r.COLOR_BUFFER_BIT),r.readPixels(0,0,1,1,r.RGBA,r.UNSIGNED_BYTE,o),e.width=u,await t(50),r.isContextLost())return!1;return!0}function la(e){const t=e.getExtension("WEBGL_provoking_vertex");return t?.provokingVertexWEBGL(t.FIRST_VERTEX_CONVENTION_WEBGL),!!t}async function pr(e,t,r,{now:n=()=>performance.now(),sleep:o=rn,test:u=ia}={}){const p=n();for(let f=0;;f++)try{const d=t(e,$t[f].power);if(f&&!await u(e,o))throw new Error("A graphics context lost at its first work");return{renderer:d,tried:f+1}}catch(d){const m=$t[f+1];if(!m||!sa(e)||n()-p+m.wait>ra)throw d;e=r(e),m.wait&&await o(m.wait)}}function ca(e=$n.prototype){e.updateMatrixWorld.poda||(e.updateMatrixWorld=function(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const r=this.children;for(let n=0;n<r.length;n++){const o=r[n];if(o.visible===!1){t&&(o.matrixWorldNeedsUpdate=!0);continue}!t&&o.matrixAutoUpdate===!1&&o.matrixWorldNeedsUpdate===!1&&o.children.length===0||o.updateMatrixWorld(t)}},e.updateMatrixWorld.poda=!0)}const fa=9e3,ua={share:.36,error:.005};function ha(e){const t=new WeakSet,r=new Map;let n=null,o=0,u=!1,p=-1/0;function f(d){const m=d.index,l=d.getAttribute("position");if(t.add(d),!m?.array?.length||!l?.array?.length||l.isInterleavedBufferAttribute||l.itemSize!==3)return;try{n??=new Worker(new URL(""+new URL("shade-worker-OCrXWlPD.js",import.meta.url).href,import.meta.url),{type:"module"})}catch{u=!0;return}n.onmessage??=({data:g})=>{r.get(g.id)?.(g.index),r.delete(g.id),r.size||(n.terminate(),n=null)};const s=o++,a=m.constructor,i=m.array.constructor;r.set(s,g=>{d.index!==m||!(g?.length>300)||g.length>.9*m.count||d.setIndex(new a(i.from(g),1))});const c=Uint32Array.from(m.array),h=Float32Array.from(l.array);n.postMessage({id:s,index:c,position:h,options:ua},[c.buffer,h.buffer])}e.tick(d=>{if(u||d-p<.7&&d>=p)return;p=d;let m=1;e.scene.traverse(l=>{if(!m||!l.isSkinnedMesh||!l.visible)return;const s=l.geometry;s?.index&&!s.groups.length&&s.index.count/3>fa&&!t.has(s)&&(m--,f(s))})})}const ge=e=>({value:e});function mr(e,t="high-performance"){const r=new pn({canvas:e,alpha:!1,antialias:!1,depth:!1,powerPreference:t,reversedDepthBuffer:!0});return la(r.getContext()),r}function vr(e,{sky:t,art:r={},low:n=!1,portions:o=!1,sheets:u=null,quality:p=ea({tier:n?"low":"high"})}){const f=e.domElement;e.info.autoReset=!1,ca();const d=new Un(44,1,.097,7800),m=e.capabilities.reversedDepthBuffer;function l(y,b){if(!m)return y(b);const M=e.state.buffers.depth;M.setReversed(!1),M.setClear(1);try{return y(b)}finally{M.setReversed(!0)}}const s=new Pt,a=[],i=[],c={time:ge(0),night:ge(0),sun:ge(new we(.26,.225,-.94).normalize()),focus:ge(4.65),wind:ge(.55),lit:ge(1),paint:ge(1),sunRay:ge(new we),dusk:ge(0),vision:ge(0),weave:ge(So(u?.shares.weave))},h={canvas:f,renderer:e,scene:s,camera:d,low:n,portions:o,sheets:u,u:c,art:r,quality:p,shapes:i,ticks:a,tick(y){a.push(y)},untick(y){const b=a.indexOf(y);b>=0&&(a[b]=null)},async step(y,b){b?.()},held:aa(e.getContext()),solid(y,b,M,S,q,N,{yaw:F=0,r:J=0,slope:G=0,tag:re="building",grip:fe=!0,roof:V=!0,camera:ne=!0,player:Z=!0}={}){i.push({x:y,y:b,z:M,w:S,h:q,d:N,yaw:F,r:J,tag:re,grip:fe,roof:V,camera:ne,player:Z,slope:G})},lajes:[],laje(y,b={}){h.lajes.push({pts:y,...b})},movers:()=>[],box:(y,b,M,S,q,N,F)=>h.solid(y,b,M,S,q,N,{tag:"prop",grip:!1,roof:!1,camera:F!=="player",player:F!=="camera"}),disc:(y,b,M,S,q,N)=>h.solid(y,b,M,S*2,q,S*2,{r:S,tag:"prop",grip:!1,roof:!1,camera:N!=="player",player:N!=="camera"})},g=Yo(h);let w=!0;const k=yn(h);$o(h),ao(h);const E=ro(h);Co(h,t),Ko(h);const L=Bo(h);ue&&ha(h);const P={full:2,trim:2,lean:1,bare:0,leve:0};function A(){c.solar_low.value=!p.softShadows,L.tune(p),g.quality(p.print??P[p.name]??2)}p.on(A),A();const R=h.cut;h.cut=()=>{R(),g.cut()};let x,z=0,T=0,C=1;h.finish=()=>{x=E(),l(k.bake)},h.rebake=y=>l(k.bake,y),h.resize=(y,b)=>{h.act?.("size"),y=Math.max(1,Math.round(y)),b=Math.max(1,Math.round(b)),(f.width!==y||f.height!==b)&&e.setSize(y,b,!1);const M=j?Math.floor(y/2):y;j&&(e.setViewport(0,0,y,b),e.setScissor(0,0,y,b)),d.aspect=M/b,d.updateProjectionMatrix(),L.resize(M,b),w=!0;const S=f.clientWidth*f.clientHeight;S!==z&&(z=S,T=y*b/(C*C)),T=Math.max(T,y*b),C=Math.sqrt(y*b/T),g.fit(C)};function O(){const y=[],b=[],M=[],S=new Se(1,1),q=o?bn():null;s.traverse(F=>{F.visible||(F.visible=!0,y.push(F)),(F.isMesh||F.isLine||F.isPoints)&&(F.frustumCulled&&(F.frustumCulled=!1,b.push(F)),q&&!Object.hasOwn(F,"onAfterRender")&&(F.onAfterRender=q,M.push(F)))});const N=e.getRenderTarget();try{e.setRenderTarget(S),e.render(s,d)}finally{e.setRenderTarget(N);for(const F of y)F.visible=!1;for(const F of b)F.frustumCulled=!0;for(const F of M)delete F.onAfterRender;S.dispose()}}const W=new Zn({visible:!1});h.send=y=>{if(!y.length)return;const b=new Pt,M=e.sortObjects,S=e.autoClear;b.matrixWorldAutoUpdate=!1;for(const q of y){const N=new Re(q.geometry,W);N.frustumCulled=!1,b.add(N);const F=wn(q.geometry);F&&e.initTexture(F)}try{e.sortObjects=e.autoClear=!1,e.render(b,d)}finally{e.sortObjects=M,e.autoClear=S}};let _=!1,j=0;return h.halve=y=>{j=y?1:0;const{width:b,height:M}=f;e.setScissorTest(!!y),e.setViewport(0,0,b,M),e.setScissor(0,0,b,M),h.resize(b,M)},h.half=y=>{const b=Math.floor(f.width/2);e.setViewport(y?f.width-b:0,0,b,f.height),e.setScissor(y?f.width-b:0,0,b,f.height)},h.render=(y,b,M,S)=>{if(!_){_=!0;for(const F of e.info.programs)F.getUniforms();O()}e.info.reset(),c.time.value=y,d.updateMatrixWorld(),c.sunRay.value.copy(c.sun.value).transformDirection(d.matrixWorldInverse);const{frame:q}=Le;let N=Le.now();for(const F of a)F?.(y,b,d,M);if(a.includes(null)&&a.splice(0,a.length,...a.filter(Boolean)),ue){const F=xn(d.position.y);Math.abs(d.far-F)>.5&&(d.far=F,d.updateProjectionMatrix())}q.world=-N+(N=Le.now()),!(!w&&b>0&&!j&&g.held())&&(w=!1,x?.(S),l(k.update,S),q.shadow=-N+(N=Le.now()),L.expose(S),q.draw=Le.now()-N)},h}const he=e=>"<kbd>"+e+"</kbd>",Fe=(e,t,r)=>`
  <button data-panel="${e}" type="button" aria-haspopup="dialog" hidden>
    ${r==="swatch"?'<i class="swatch"></i>':be(r)}<span>${t}</span>
  </button>`,ct=(e,t,r,n="")=>`
  <button data-do="${e}" type="button"${n?` aria-keyshortcuts="${n==="Esc"?"Escape":n}"`:""}>
    ${be(r)}<span>${t}</span>${n?he(n):""}
  </button>`,je=(e,t,r)=>n=>n[e]?{on:!0,value:"Sim",icon:t}:{on:!1,value:"Não",icon:r},da={auto:"Auto",leve:"Baixa",low:"Média",high:"Alta"},pa=e=>da[e]??e[0].toUpperCase()+e.slice(1),wt=[{do:"toggleSound",name:"Som",show:je("sound","sound","muted")},{do:"turnSky",name:"Céu",choice:!0,show:e=>({value:Ne[e.sky]??Ne.ciclo,icon:e.sky==="noite"?"moon":"sun"})},{do:"turnRain",name:"Chuva",choice:!0,show:e=>({value:Ne[e.rain]??Ne.passa,icon:"rain"})},{do:"quality",name:"Imagem",choice:!0,show:e=>({value:pa(e.quality||"auto"),icon:"gauge"})},{do:"toggleAssist",name:"Câmera segue",label:"A câmera segue você",show:je("assist","auto","manual")},{do:"toggleHaptics",name:"Vibrar",label:"Vibrar",only:["touch","controller"],able:(e,t)=>t==="touch"?e.pulse:e.rumble,show:je("haptics","pulse","still")},{do:"fullscreen",name:"Tela cheia",only:["keys","controller"],able:e=>e.fullscreen,show:je("fullscreen","full","full")},{do:"toggleMusic",name:"Radio",label:"Radio",show:je("music","radio","quiet")}],sn=(e,t)=>(e.label||e.name)+("on"in t&&!e.choice?"":": "+t.value),ln=(e,t,r={})=>(!e.only||e.only.includes(t))&&(!e.able||!!e.able(r,t));function ma(e,t,r={},n="keys"){const o=e.show(t),u=e.choice?"choice":"switch",p=ln(e,n,r)?"":" hidden",f="on"in o?` aria-pressed="${o.on}"`:"";return`<button data-do="${e.do}" type="button" class="${u}"${f} aria-label="${sn(e,o)}"${p}>${be(o.icon)}<span>${e.name}</span><b>${o.value}</b></button>`}function va({signup:e=!1,state:t={},device:r={},mode:n="keys"}={}){return`
        <div class="page">
        <header>
          <h2 id="pause-title">Ajustes</h2>
          ${ct("resume","Voltar","play","Esc")}
        </header>
        <div class="actions" role="group" aria-label="Menu">
          ${Fe("entry","Account","swatch")}
          ${Fe("crowd","Multiplayer","people")}
          ${ct("board","Leaderboard","trophy","Tab")}
          ${Fe("map","Map","map")}
          ${Fe("controls","Controles","keys")}${Fe("songs","Músicas","radio")}
          ${ct("reset","Recomeçar","reset","R")}
        </div>
        <div class="actions make">
          <button data-do="maker" type="button" hidden>${be("brick")}<span>Voltar a montar</span></button>
          <button data-do="leaveCourse" type="button" hidden>${be("exit")}<span>Sair do percurso</span></button>
          <button data-do="ownCourse" type="button" hidden>${be("course")}<span>Seu percurso</span></button>
        </div>
        <div class="settings" role="group" aria-label="Ajustes">
          ${wt.map(o=>ma(o,t,r,n)).join(`
          `)}
        </div>
        </div>
        ${Xn(e)}`}function ga(e,t){let r=[];function n(){for(const o of r){const u=e.open?e:o.home;o.node.parentNode!==u&&(o.back(),u.append(o.node))}}return{place:n,keep(o,u=()=>!1,{home:p=t,pad:f=!0}={}){if(!o){r=[];return}r=r.filter(d=>d.node!==o).concat({node:o,back:u,home:p,pad:f}),n()},back:()=>!!e.open&&r.reduce((o,u)=>u.back()||o,!1),buttons:()=>r.filter(o=>o.pad&&e.contains(o.node)).flatMap(o=>[...o.node.matches?.("button")?[o.node]:[],...o.node.querySelectorAll("button")]).filter(o=>!o.closest?.("[data-nopad]"))}}const ft=(e,t)=>`
  <button data-hold="${e}" type="button" aria-label="${t}">
    ${pt}${be(e)}
  </button>`;function wa(e){return`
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
        <div class="stick" aria-hidden="true">${pt}<i></i></div>
        ${ft("jump","Pular")}${ft("dive","Mergulhar")}${ft("grip","Segure e arraste pra balançar")}
      </div>
      <output></output>
    </div>
    <div class="corner" role="group" aria-label="Jogo">
      <button class="pause" type="button" data-nopad data-do="togglePause" aria-label="Pausar" title="Pausar (Esc)"
              aria-keyshortcuts="P Escape" aria-haspopup="dialog">${pt}${be("pause")}</button>
    </div>
    <dialog class="card" aria-labelledby="pause-title">
      <article>${va(e)}
      </article>
      <article class="race" tabindex="-1" hidden></article>
      <article class="panel" tabindex="-1" hidden></article>
      <article class="atlas" tabindex="-1" aria-labelledby="atlas-title" hidden></article>
    </dialog>`}function xa(e,t,r,n=!1){const o=document.createElement("div");o.className="ink-controls";const u=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),p=()=>({...t,fullscreen:u()});let f=()=>!1;const d={pulse:n,fullscreen:!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),get rumble(){return!!f()}},m=matchMedia("(pointer: coarse)").matches?"touch":"keys";o.innerHTML=wa({signup:!1,state:p(),device:d,mode:m});const l=I=>o.querySelector(I),s=l("dialog"),a=l(".pad"),i=l(".cue"),c=ga(s,document.body),{keep:h,place:g}=c,w=l(".corner");function k(I){w.insertBefore(I,w.querySelector(".pause"))}const E=l("output"),L=l(".stick"),P=l(".stick i"),A=l('[data-hold="grip"] svg:last-child'),R=l(".settings"),x=l('.settings [data-do="fullscreen"]'),z=wt.map(I=>[I,l('.settings [data-do="'+I.do+'"]')]);let T=m,C=t.sound,O=t.music,W=t.hide,_,j=!1,y=!1;const b=()=>{E.textContent=t.boundary?"Fim da cidade · Volte":""};o.classList.add(T),document.body.append(o);function M(){const I=p();for(const[U,le]of z){const ee=U.show(I);"on"in ee&&le.setAttribute("aria-pressed",String(ee.on)),le.setAttribute("aria-label",sn(U,ee));const me=le.querySelector("b");me.textContent!==ee.value&&(me.textContent=ee.value),le.dataset.icon!==ee.icon&&(le.querySelector("svg").outerHTML=be(ee.icon),le.dataset.icon=ee.icon)}}const S=M,q=l(".actions"),N=l('.actions [data-do="board"]'),F=l("article"),J=l("article.race"),G=l("article.atlas"),re=Object.fromEntries([...o.querySelectorAll(".actions [data-panel]")].map(I=>[I.dataset.panel,I])),fe=re.entry,V=l("article.panel"),ne={};let Z="menu",ie="entry";function te(){ne.entry&&(fe.querySelector(".swatch").style.background=ne.entry.swatch?.()||"")}function Y(I,U="entry"){ne[U]=I||null,re[U]&&(re[U].hidden=!I,I&&U==="entry"&&te(),v())}function ae(I="menu",U="entry"){ne[U]&&(Z=I,ie=U,V.replaceChildren(),V.dataset.page=U,D("panel"),ne[U].open(V,oe,I,()=>r("togglePause")),V.contains(document.activeElement)||V.focus({preventScroll:!0}))}function oe(){return!s.open||V.hidden?!1:(Z==="race"?D("race"):D("menu",re[ie]||N),Z="menu",te(),!0)}function De(){return s.open?c.back()?!0:V.hidden||Z==="play"?!1:oe():!1}let ze=null;function v(){N.hidden=!t.board,q.dataset.n=[...q.children].filter(U=>!U.hidden).length;for(const[U,le]of z)le.hidden=!ln(U,T,d);const I=z.filter(([,U])=>!U.hidden).length;R.dataset.n=I,R.style.setProperty("--n",I)}v();function D(I,U=N){s.classList.toggle("card",I==="menu"),s.dataset.page=I,J.hidden=I!=="race",V.hidden=I!=="panel",G.hidden=I!=="atlas",F.hidden=I!=="menu",I==="menu"&&s.open&&U.focus()}e(document,"fullscreenchange",S),e(document,"webkitfullscreenchange",S),S();async function B(){if(x.hidden)return;const I=document,U=I.documentElement;try{I.fullscreenElement||I.webkitFullscreenElement?await(I.exitFullscreen||I.webkitExitFullscreen).call(I):await(U.requestFullscreen||U.webkitRequestFullscreen).call(U)}catch{S()}}e(o,"click",I=>{if(I.target===s)r("togglePause");else{const U=I.target.closest(".actions [data-panel]");if(U)return ae("menu",U.dataset.panel);const le=I.target.closest("[data-do]"),ee=le?.dataset.do;ee&&r(ee,I)}}),e(s,"cancel",I=>{I.preventDefault(),r("togglePause",I)});function Q(){l(".play").hidden=t.hide||t.paused,w.hidden=t.hide,j!==t.summit&&(j=t.summit,j&&!y&&!t.hide&&!t.paused&&(i.hidden=!1,i.classList.remove("done"),y=!0)),t.hide||t.paused?i.hidden=!0:W&&(i.hidden=!1,i.classList.remove("done")),W=t.hide,s.open!==t.paused&&(t.paused?(v(),te(),s.showModal(),g()):(s.close(),o.contains(document.activeElement)&&document.activeElement.blur(),D("menu"),g())),N.hidden===t.board&&v(),t.paused;const{sound:I}=t,U=O;if(O=t.music,M(),_&&(t.boundary||t.paused||t.hide)&&(clearTimeout(_),_=null),_||b(),C!==I||U!==O){const le=C!==I?"Som "+(I?"ligado":"desligado"):"Música "+(O?"ligada":"desligada");C=I,H(le)}}function H(I,U=1300){if(t.paused||t.hide||t.boundary)return()=>{};i.hidden=!0,E.textContent=I,clearTimeout(_);const le=_=setTimeout(()=>{_=null,b()},U);return()=>{_===le&&(clearTimeout(_),_=null,b())}}function $(I){if(T!==I){if(T==="touch"&&a.querySelector(".down,.moving"))return;o.classList.replace(T,I),T=I,v(),T==="controller"&&!t.paused&&!t.hide&&(i.hidden=!1,i.classList.remove("done"))}T!=="controller"&&i.classList.add("done")}function X(){T==="controller"&&$(m)}function pe(I){if(!J.hidden)return ze?.(I);const U=!V.hidden&&ne[ie]?.navigate;if(U&&U(I)!==!1)return;const ee=[...(V.hidden?F:V).querySelectorAll("button,a[data-pad]")].filter(de=>de.getClientRects().length&&getComputedStyle(de).visibility==="visible");if(!ee.length)return;const me=Math.max(0,ee.indexOf(document.activeElement));if(!I)return ee[me].click();if(Math.abs(I)===1){ee[(me+I+ee.length)%ee.length].focus();return}const St=de=>{const Ee=de.getBoundingClientRect();return{b:de,x:Ee.left+Ee.width/2,y:Ee.top+Ee.height/2}},ot=St(ee[me]),Dt=Math.sign(I),at=ee.filter(de=>de!==ee[me]).map(St);if(!at.length)return;const Et=at.filter(de=>(de.y-ot.y)*Dt>8),Tt=Et.length?Et:at,At=Tt.map(de=>de.y),dn=Dt>0?Math.min(...At):Math.max(...At),Rt=Tt.filter(de=>Math.abs(de.y-dn)<=12);Rt.sort((de,Ee)=>Math.abs(de.x-ot.x)-Math.abs(Ee.x-ot.x)),Rt[0].b.focus()}function ke(I,U,le,ee,me){if(I===void 0){L.classList.remove("moving","run"),L.style.transform=P.style.transform="";return}L.classList.add("moving"),L.classList.toggle("run",me),L.style.transform="translate("+I+"px,"+U+"px)",P.style.transform="translate("+le+"px,"+ee+"px)"}function Ce(I,U){A.style.transform="translate("+I*16+"px,"+U*16+"px)"}function fn(I,U){l('[data-hold="'+I+'"]').classList.toggle("down",U)}function un(){clearTimeout(_),s.open&&s.close(),o.remove()}Q();function hn(I,U){const le=l('.settings [data-do="'+I+'"] span');le&&(le.textContent=U);const ee=wt.find(me=>me.do===I);ee&&(ee.name=ee.label=U),M()}return{pad:a,update:Q,say:H,rename:hn,fullscreen:B,activity:$,stick:ke,aim:Ce,press:fn,navigate:pe,unplug:X,dispose:un,view:D,offer:Y,openPanel:ae,back:De,home:oe,keep:h,dock:k,get card(){return s.open&&!F.hidden},raceCard:J,atlasCard:G,set raceKeys(I){ze=I},set rumbles(I){f=I,v()},get page(){return s.open&&!V.hidden?ie:null},get viewing(){return s.open?F.hidden?J.hidden?V.hidden?"atlas":"panel":"race":"menu":null},get device(){return T==="controller"?"gamepad":T==="touch"?"touch":"keyboard"}}}const ya=30,ba=14,xt=(e,t,r)=>Math.hypot(t-e.x,r-e.y)-e.r;function ka(e,t,r){let n=ya,o=null;for(const u of e){const p=xt(u,t,r);p<n&&(n=p,o=u)}return o}function za(e,t,r,n,o=!1){if(t.role==="grip"&&!o)return t;let u=ba,p=t;for(const f of e){if(f===t)continue;const d=xt(f,r,n);d<u&&d<xt(t,r,n)&&(u=d,p=f)}return p}function Ma({floor:e=160,ratio:t=4,memory:r=120}={}){const n=[];let o=null,u=null;function p(f,d,m){n.push({time:m,speed:f/d})}return{take(f,d,m){const l=Math.hypot(f,d),s=o===null?r:Math.min(r,Math.max(1,m-o));for(o=m;n.length&&m-n[0].time>r;)n.shift();let a=0;for(const c of n)a=Math.max(a,c.speed);const i=u;return u=null,i&&m-i.time<=r&&f*i.dx+d*i.dy>0&&l*t>=i.size?(p(i.size,i.gap,i.time),p(l,s,m),{dx:i.dx+f,dy:i.dy+d}):l<=e||l<=t*a*s?(p(l,s,m),{dx:f,dy:d}):(u={dx:f,dy:d,size:l,gap:s,time:m},null)},reset(){n.length=0,o=u=null}}}const Sa=22,Da=.82,Ea=.6,Ut='input,textarea,[contenteditable]:not([contenteditable="false"])';function Ta(e,t,r,n,o,u,p=()=>{},f=null){const d=new Map,m=[...o.pad.querySelectorAll("[data-hold]")],l=m.find(v=>v.dataset.hold==="grip");let s,a,i,c=0,h=0,g=!1,w=0,k=0,E=0,L=0,P=0,A=0;const R=[],x=12,z=2;let T=0,C=0,O=!1,W=!1,_=-1/0,j;const y=()=>document.pointerLockElement===t,b=Ma();function M(v){if(!(y()||!t.requestPointerLock||r.paused)){j={x:v.clientX,y:v.clientY};try{t.requestPointerLock()?.catch(()=>{})}catch{}}}function S(){if(!r.paused){W=!1;return}y()&&(W=!0,O=!1,document.exitPointerLock())}e(document,"pointerlockchange",()=>{if(b.reset(),y()){if(r.paused)return document.exitPointerLock();O=!0;for(const v of d.values())v.role==="mouse"&&ae(v)}else O&&(O=!1,W=!0,_=performance.now(),r.paused||u("togglePause"))}),e(window,"mousemove",v=>{if(!y()||r.paused||!(v.movementX||v.movementY))return;if(j){const{x:B,y:Q}=j,H=B+v.movementX,$=Q+v.movementY,X=Math.hypot(H,$)<2,pe=!O&&Math.hypot(H-innerWidth/2,$-innerHeight/2)<2;if((X||pe)&&Math.hypot(v.movementX,v.movementY)>4)return;j=null}const D=b.take(v.movementX,v.movementY,v.timeStamp??performance.now());D&&(w-=D.dx*.0026,k+=D.dy*.00225)});const q=v=>v.preventDefault();t.classList.add("play-surface");const N=(v,D)=>!!(v.target?.nodeType===1?v.target:v.target?.parentElement)?.closest?.(D?Ut+",a[href]":Ut);e(document,"contextmenu",v=>{N(v,!0)||q(v)}),e(document,"selectstart",v=>{N(v)||q(v)}),e(document,"dragstart",v=>{N(v)||q(v)});for(const v of[t,...m])e(v,"touchstart",q,{passive:!1});e(t,"mousedown",v=>{v.button===1&&(q(v),!r.paused&&(u("face"),o.activity("keys")))}),e(t,"auxclick",v=>{v.button===1&&q(v)}),e(t,"wheel",v=>{if(r.paused)return;q(v);const D=v.deltaY*(v.deltaMode===1?16:v.deltaMode===2?innerHeight:1);E+=Math.max(-2,Math.min(2,D*(v.ctrlKey?.038:.0075)))},{passive:!1});function F(v,D){const B=document.querySelector(".ink-route:not([hidden]) .tip:not(.past)")?.getBoundingClientRect();return!!B?.width&&Math.abs(v-(B.left+B.right)/2)<=Math.max(B.width,56)/2&&Math.abs(D-(B.top+B.bottom)/2)<=Math.max(B.height,56)/2}let J=null;function G(v,D){const B=document.querySelector(".ink-route:not([hidden]) .map:not([hidden])");if(!B)return!1;const Q=performance.now();if(J?.map!==B||Q-J.at>1e3){const H=B.getBoundingClientRect();J={map:B,at:Q,x:(H.left+H.right)/2,y:(H.top+H.bottom)/2,r:H.width/2}}return J.r>0&&Math.hypot(v-J.x,D-J.y)<=Math.max(J.r,28)+4}e(t,"mousemove",v=>{y()||t.classList.toggle("on-map",!r.paused&&G(v.clientX,v.clientY))});function re(){const v=[];for(const D of m){const B=D.getBoundingClientRect();B.width&&v.push({role:D.dataset.hold,button:D,x:(B.left+B.right)/2,y:(B.top+B.bottom)/2,r:B.width/2})}return v}function fe(v,D){const B=v===a;if(V(v),n[v.role].set(v.id,!1),o.press(v.role,!1),v===a){a=null,L=P=A=0,l.classList.remove("thrown"),o.aim(0,0);for(let Q=0;Q<R.length;Q+=2)T+=R[Q],C+=R[Q+1];R.length=0}v.role=D.role,D.role==="grip"&&(a=v,v.sliding=!0,v.calm=0,v.ox=v.sx=v.x,v.oy=v.sy=v.y),B&&D.role==="jump"?v.late=z:n[D.role].set(v.id,!0),o.press(D.role,!0),p(D.role)}function V(v){v.late&&(v.late=0,n[v.role].set(v.id,!0))}function ne(v){const D=v.pointerType==="touch",B=v.pointerId;if(r.paused||d.has(B)||!D&&(v.button===1||v.button>2))return;const Q=D?re():null,H=(D?ka(Q,v.clientX,v.clientY)?.button:v.target.closest("[data-hold]"))??t,$={target:H,id:B,x:v.clientX,y:v.clientY,ox:v.clientX,oy:v.clientY,at:performance.now()};let X=H.dataset.hold;if(D&&X==="grip"&&f?.on&&($.unlatch=!0,X=void 0),!(v.pointerType==="mouse"&&(y()||X))){if(!X&&!$.unlatch&&(D||v.button===0)&&G($.x,$.y))$.role="map";else if(X){if(X==="grip"){if(a)return;a=$}$.role=X,D&&($.buttons=Q),n[X].set(B,!0),o.press(X,!0),D&&p(X)}else if(!D)$.role="mouse",t.classList.add("looking");else if(!$.unlatch&&F($.x,$.y))$.role="tip";else if(!$.unlatch&&!s&&$.x<innerWidth*.47&&$.y>innerHeight*.53)s=$,$.role="walk",o.stick($.x,$.y,0,0,!1);else{if(i)return;ie($)}$.touch=D,q(v),d.set(B,$),v.isTrusted&&H.setPointerCapture(B),o.activity(D||X?"touch":"keys"),v.pointerType==="mouse"&&v.button===0&&$.role!=="map"&&M(v)}}const Z=v=>Math.hypot(v.x-v.ox,v.y-v.oy)<=Sa;function ie(v){v.role="orbit";for(const D of d.values())D!==v&&D.role==="orbit"&&(i=[D,v])}function te(v){const D=v.x-v.ox,B=v.y-v.oy,Q=Math.hypot(D,B),H=v===s,$=H?4:9,X=H?46:44,pe=Math.min(1,Math.max(0,(Q-$)/(X-$))),ke=pe/Math.max(1,Q);if(H)Q>X+8&&(v.ox=v.x-D*(X+8)/Q,v.oy=v.y-B*(X+8)/Q),g=pe>(g?.72:.91),c=D*ke,h=-B*ke,o.stick(v.ox,v.oy,c*X,-h*X,g);else{L=D*ke*pe,P=B*ke*pe;const Ce=Math.abs(D)>Math.abs(B)*1.5?Math.sign(D):0;Ce&&pe>Da?A=Ce:(pe<Ea||Ce!==A)&&(A=0),l.classList.toggle("thrown",!!A),o.aim(D*ke,B*ke)}}function Y(v){const D=d.get(v.pointerId);if(!D)return;const B=D.x,Q=D.y;if(D.x=v.clientX,D.y=v.clientY,D.buttons){const H=D.buttons.find(X=>X.role===D.role);D.sliding&&(D.ox=D.x,D.oy=D.y);const $=za(D.buttons,H,D.x,D.y,D.sliding);if($!==H&&!($.role==="grip"&&a))return fe(D,$)}if(D===s||D===a)return te(D);if(D.role==="tip"||D.role==="map"){if(i||Z(D))return;v.pointerType==="mouse"?(D.role="mouse",t.classList.add("looking")):ie(D)}if(D.role==="orbit"&&i){const H=D===i[0]?i[1]:i[0],$=(X,pe)=>Math.hypot(H.x-X,H.y-pe);E+=($(B,Q)-$(D.x,D.y))*.018}else if(D.role==="mouse"||D.role==="orbit"){const H=D.role==="mouse";if(H&&y())return;if(H&&!v.buttons)return oe(v);w-=(D.x-B)*(H?.0026:.008),k+=(D.y-Q)*(H?.00225:.0056)}}function ae(v){d.delete(v.id),v.target.hasPointerCapture(v.id)&&v.target.releasePointerCapture(v.id),v===s?(s=null,c=h=0,g=!1,o.stick()):v.role==="mouse"?t.classList.remove("looking"):v.role==="orbit"?i=null:v.role!=="tip"&&v.role!=="map"&&(v===a&&(a=null,L=P=A=0,l.classList.remove("thrown"),o.aim(0,0)),V(v),n[v.role].set(v.id,!1),o.press(v.role,!1))}function oe(v){const D=d.get(v.pointerId);if(!D)return;const B=v.type==="pointerup"&&D.touch&&performance.now()-D.at<260&&Z(D);ae(D),B&&(D.unlatch||D.role==="grip")&&f?.turn(!D.unlatch),D.role==="tip"&&v.type==="pointerup"&&Z(D)&&u("face"),D.role==="map"&&v.type==="pointerup"&&Z(D)&&u("map",v)}e(t,"pointerdown",ne),e(o.pad,"pointerdown",ne),e(o.pad,"click",v=>{const D=v.target.closest("[data-hold]")?.dataset.hold;v.detail!==0||!D||r.paused||(n[D].set("click",!0),n[D].set("click",!1))}),e(window,"pointermove",Y),e(window,"pointerup",oe),e(window,"pointercancel",oe),e(window,"lostpointercapture",oe);function De(v){for(const X of d.values())X.late&&--X.late===0&&n[X.role].set(X.id,!0);a?.sliding&&(Math.hypot(a.x-a.sx,a.y-a.sy)>3?a.calm=0:++a.calm>=6&&(a.sliding=!1),a.sx=a.x,a.sy=a.y);const D=-L*2.75*v,B=P*1.6*v;a?(R.push(D,B),R.length>x*2&&R.splice(0,2)):R.length=0;const Q=Math.abs(T)<.001?T:T*.3,H=Math.abs(C)<.001?C:C*.3;T-=Q,C-=H;const $={dx:w+D-Q,dy:k+B-H,zoom:E,pointer:{dx:w,dy:k}};return y()&&($.locked=!0),w=k=E=0,$}function ze(){for(const v of d.values())ae(v);w=k=E=T=C=0,R.length=0,b.reset()}return{look:De,reset:ze,get x(){return c},get y(){return h},get run(){return g},get whip(){return A},get aiming(){return!!a},lock:M,pauseChanged:S,get restore(){return W},get justExited(){return performance.now()-_<180},dispose(){y()&&document.exitPointerLock(),t.classList.remove("play-surface")}}}const Zt=1,Kt=2,Aa=4,Ra=8,Ca=16,La=32,Pa=64,qa=128,Fa=256,ja=512,Ia=1024,_a=2048,Gt=4096,Ht=8192,Vt=16384,Xt=32768;function Oa(e,t,r,n,o,u=()=>!1){let p,f,d=0,m=0,l="",s=null;const a={x:0,y:0,run:!1,dx:0,dy:0,zoom:0,reset:w,dispose:k,rumble:h,feel:g,haptic:c,get index(){return p},yield:k};function i(){if(p===void 0)return null;const A=navigator.getGamepads?.()[p],R=A?.connected&&A.vibrationActuator;return R?.playEffect?R:null}function c(){return!!i()}function h(A=0,R=0,x=60){if(t.haptics===!1||n.device!=="gamepad")return;const z=i();if(z)try{z.playEffect("dual-rumble",{startDelay:0,duration:x,weakMagnitude:Math.max(0,Math.min(1,R)),strongMagnitude:Math.max(0,Math.min(1,A))})?.catch?.(()=>{})}catch{}}function g(A){if(!A)return;const{mode:R,move:x,impact:z}=A;if(x!==s&&(x==="corner"?h(.45,.55,95):x==="launch"?h(.3,.5,70):(x==="zip"||x==="point")&&h(.18,.45,55)),R!==l){if(R==="swing")h(.18,.45,55);else if(R==="land"&&z>8){const T=Math.min(1,(z-8)/22);h(.25+.55*T,.15+.3*T,75)}}l=R,s=x}function w(){m|=d,d=0,a.x=a.y=a.dx=a.dy=a.zoom=0,a.run=!1,l="",s=null}function k(){if(p!==void 0){cancelAnimationFrame(f);for(const A in r)r[A].set("pad",!1);p=void 0,w(),m=0,n.unplug()}}function E(A,R,x){const z=Math.hypot(A,R);return z<x?0:Math.min(1,(z-x)/(1-x))/z}function L(){const A=navigator.getGamepads()[p];if(!A?.connected)return k();if(f=requestAnimationFrame(L),!document.hasFocus())return;let R=0;for(let j=0;j<16;j++){const y=A.buttons[j];(y?.pressed||y?.value>.3)&&(R|=1<<j)}m&=R,R&=~m;const x=R&~d;d=R;const[z,T,C,O]=A.axes,W=E(z,T,.16),_=E(C,O,.14);if((W||_||x)&&n.activity("controller"),x&ja)return o("togglePause");if(x&Fa)return o("reset");if(x&Ra)return o("map");if(t.paused){x&Kt?o("togglePause"):x&Zt?n.navigate(0):x&Gt?n.navigate(-2):x&Ht?n.navigate(2):x&Vt?n.navigate(-1):x&Xt&&n.navigate(1);return}x&Vt&&o("suitBack"),x&Xt&&o("suit"),x&Ia&&o("hero"),x&_a&&o("face"),a.x=z*W,a.y=-T*W,a.dx=-C*_*2.8,a.dy=O*_*1.6,a.zoom=(!!(R&Gt)-!!(R&Ht))*4,a.run=!!(R&Pa),r.grip.set("pad",R&qa),r.jump.set("pad",R&Zt),r.dive.set("pad",R&Kt),r.hit?.set("pad",R&Aa),r.cord?.set("pad",R&(Ca|La))}const P=A=>{p!==void 0||A.mapping!=="standard"||A.axes.length<4||u(A)||(p=A.index,f=requestAnimationFrame(L))};e(window,"gamepadconnected",A=>P(A.gamepad));for(const A of navigator.getGamepads?.()??[])A?.connected&&P(A);return e(window,"gamepaddisconnected",A=>{A.gamepad.index===p&&k()}),a}function Na(e,t,r){const[n,o]=e.north,u=t-e.x,p=r-e.z;return[e.width/2+(p*n-u*o)*e.s,e.height/2-(u*n+p*o)*e.s]}function tt(e,t,r){const[n,o]=e.north,u=(t-e.width/2)/e.s,p=(e.height/2-r)/e.s;return[e.x-u*o+p*n,e.z+u*n+p*o]}function gr(e){const[t,r]=e.north,n=e.s;return[-r*n,-t*n,t*n,-r*n,e.width/2+(e.x*r-e.z*t)*n,e.height/2+(e.x*t+e.z*r)*n]}function Wa([e,t,r,n],[o,u]){const p=r-e,f=n-t;return[p*Math.abs(u)+f*Math.abs(o),p*Math.abs(o)+f*Math.abs(u)]}function wr(e,t,r,n,o=12){const[u,p]=Wa(e,t);return Math.max(1e-6,Math.min((r-2*o)/Math.max(1,u),(n-2*o)/Math.max(1,p)))}function xr(e,t,[r,n]){const o=Math.min(n,Math.max(r,e.s)),[u,p]=e.north,f=[[t[0],t[1]],[t[2],t[1]],[t[0],t[3]],[t[2],t[3]]],d=f.map(([i,c])=>c*u-i*p),m=f.map(([i,c])=>i*u+c*p),l=(i,c,h,g)=>Math.min(Math.max(c+g,h-g),Math.max(Math.min(c+g,h-g),i)),s=l(e.z*u-e.x*p,Math.min(...d),Math.max(...d),e.width/2/o),a=l(e.x*u+e.z*p,Math.min(...m),Math.max(...m),e.height/2/o);return{...e,s:o,x:a*u-s*p,z:s*u+a*p}}function yr(e,t,r,n,o){const[u,p]=tt(e,r,n),f=Math.min(o[1],Math.max(o[0],e.s*t)),d={...e,s:f},[m,l]=tt(d,r,n);return{...d,x:e.x+u-m,z:e.z+p-l}}function br(e,t,r,n,o){const[u,p]=tt(e,t,r),[f,d]=tt(e,n,o);return{...e,x:e.x+u-f,z:e.z+p-d}}const kr=e=>e.map(([t,r,n,o,u])=>({name:t,x:r,z:n,kind:o,rank:u})),Ba=[0,0,.12,.35],ut=[.9,1.5];function zr(e,t,r,{taken:n=[],pad:o=4,player:u=null}={}){const p=[],f=n.slice(),d=e.map((m,l)=>[m,l]).sort((m,l)=>m[0].rank-l[0].rank||m[1]-l[1]);for(const[m]of d){const l=Ba[m.rank]??0;if(t.s<l)continue;let s=l?Math.min(1,(t.s-l)/(l/3)):1;if(m.kind==="area"&&(s*=Math.min(1,Math.max(0,(ut[1]-t.s)/(ut[1]-ut[0])))),s<=0)continue;const[a,i]=Na(t,m.x,m.z),[c,h]=r(m),g=u&&Math.hypot(a-u[0],i-u[1])<13,w=g?Math.max(8,u[0]-a+20):8,k=g?Math.max(8,a-u[0]+20):8,E=m.kind==="sight"?[["right",0,[g?a+w-3:a-6,i-h/2,a+w+1+c,i+h/2],w],["left",0,[a-k-1-c,i-h/2,g?a-k+3:a+6,i+h/2],k]]:[0,1,-1].map(z=>["centre",z*(h+12),[a-c/2,i-h/2+z*(h+12),a+c/2,i+h/2+z*(h+12)],0]);let L=null;for(const z of E){const T=z[2];if(T[0]<0||T[2]>t.width||T[1]<0||T[3]>t.height)continue;const C=f.findIndex(O=>T[0]-o<O[2]&&T[2]+o>O[0]&&T[1]-o<O[3]&&T[3]+o>O[1]);if(C===-1){L=z;break}if(m.kind!=="sight"&&C>=n.length)break}if(!L)continue;const[P,A,R,x]=L;f.push(R),p.push({label:m,x:a,y:i,box:R,fade:s,side:P,dy:A,gap:x})}return p}function Mr(e,t=90){const r=t/e;return[10,20,50,100,200,500,1e3,2e3,5e3,1e4].reduce((o,u)=>Math.abs(Math.log(u/r))<Math.abs(Math.log(o/r))?u:o)}const cn="KeyN",Sr=cn.replace(/^Key/,""),Dr=e=>e?"Parar a corrida e ir":"Ir pra cá";function Er(e,t,r){if(!e)return"Só pra olhar";const n=t?"um lugar pra parar a corrida e ir":"um lugar pra marcar ou ir";return r==="touch"?"Toque em "+n+" · arraste · dois dedos aproximam":r==="gamepad"?"B fecha":"Clique em "+n+" · arraste · a roda aproxima"}function Tr({showing:e=!1,from:t=null,paused:r=!1,viewing:n=null,finished:o=!1,able:u=!0}){return e?{close:t==="play"||!t?"play":t}:!u||o||r&&n!=="menu"?null:{open:r?"menu":"play"}}const Ge=250;function Ar(e,[t,r,n,o],u){if(!e)return new Float32Array;const p=[],f=Math.ceil((n-t)/u),d=Math.ceil((o-r)/u);let m=new Map;for(let l=0;l<d;l++){const s=r+l*u,a=new Map;let i=-1;for(let c=0;c<=f;c++){const h=c<f&&e(t+(c+.5)*u,s+u/2);if(h&&i<0)i=c;else if(!h&&i>=0){const g=i+","+c,w=m.get(g);if(w)w[3]=s+u,a.set(g,w);else{const k=[t+i*u,s,t+c*u,s+u];p.push(k),a.set(g,k)}i=-1}}m=a}return new Float32Array(p.flat())}function Rr(e,[t,r,n,o],u=1e5){return e.map((p,f)=>f%4===0&&p<=t+1?t-u:f%4===1&&p<=r+1?r-u:f%4===2&&p>=n-1?n+u:f%4===3&&p>=o-1?o+u:p)}function Cr(e,[t,r,n,o]){const u=Math.max(1,Math.ceil((n-t)/Ge)),p=Math.max(1,Math.ceil((o-r)/Ge)),f=e.length/6,d=new Int32Array(f),m=new Int32Array(u*p+1);for(let a=0;a<f;a++){const i=Math.min(u-1,Math.max(0,Math.floor((e[a*6]-t)/Ge))),c=Math.min(p-1,Math.max(0,Math.floor((e[a*6+1]-r)/Ge)));d[a]=c*u+i,m[d[a]+1]++}for(let a=1;a<m.length;a++)m[a]+=m[a-1];const l=new Int32Array(f),s=m.slice(0,-1);for(let a=0;a<f;a++)l[s[d[a]]++]=a;return{x0:t,z0:r,cols:u,rows:p,start:m,order:l,paths:[]}}const $a={KeyP:"togglePause",Escape:"togglePause",Slash:"togglePause",KeyR:"reset",KeyV:"reset",KeyF:"face",KeyT:"face",KeyH:"hide",KeyM:"toggleMusic",KeyU:"openRadio",KeyG:"dance",KeyB:"robots",KeyY:"suit",Digit1:"suit1",Digit2:"suit2",Digit3:"suit3",Digit4:"suit4",Digit5:"suit5",Digit0:"duo",KeyO:"menu",Digit5:"hero1",Digit6:"hero2",Digit7:"hero3",Digit8:"hero4",Digit9:"hero5",Comma:"mascara",KeyL:"turnSky",KeyI:"turnRain",[cn]:"map"},He={KeyE:"grip",KeyJ:"hit",KeyX:"hit",KeyK:"cord",KeyZ:"cord",Space:"jump",KeyQ:"dive",ControlLeft:"dive",ControlRight:"dive"},Ua=new Set(["KeyW","KeyA","KeyS","KeyD","KeyC","ShiftLeft","ShiftRight","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"]);function Ie(){const e=new Set;let t=!1,r=0;return{set(n,o){const u=e.size>0;o?e.add(n):e.delete(n),u!==e.size>0&&r++},tick(){return r&&(r--,t=!t),t},get value(){return t},reset(){e.clear(),t=!1,r=0}}}function Lr(e,t){const r=new AbortController;function n(x,z,T,C){x.addEventListener(z,T,{signal:r.signal,...C})}const o={paused:!1,sound:!1,music:!1,night:!1,hide:!1,boundary:!1,summit:!1,board:!1,quality:"auto",assist:!1,haptics:!1,multiplayer:!1,sky:"ciclo",rain:"passa"};o.sound=!!t.sound?.on,o.music=!!t.sound?.music,o.assist=!!t.assist?.on,o.haptics=!!t.haptics?.on,o.multiplayer=!!t.multiplayer?.on;const u=new Set,p=Ie(),f=Ie(),d=Ie(),m=Ie(),l=Ie();let s=!1;const a={jump:p,grip:f,dive:d,hit:m,cord:l},i=xa(n,o,g,!!t.haptics?.able),c=Ta(n,e,o,a,i,g,x=>t.haptics?.tap(x)),h=Oa(n,o,a,i,g,x=>!!t.reserved?.(x));i.rumbles=h.haptic;function g(x,z){if(t.desvia?.(x))return;if(x==="hide")return L({hide:!o.hide});if(x==="fullscreen")return i.fullscreen();if(x==="togglePause"&&i.back()||z?.type==="cancel"&&c.justExited)return;const T=o.paused&&c.restore&&z?.pointerType==="mouse";t[x==="resume"?"togglePause":x]?.(),T&&!o.paused&&c.lock(z)}function w(x){const{code:z}=x;if(x.type==="keyup"){u.delete(z),a[He[z]]?.set(z,!1);return}const T=x.isComposing||x.target.isContentEditable||x.target.matches?.("textarea, input, select");if(z==="Tab"&&!x.shiftKey&&!x.ctrlKey&&!x.metaKey&&!x.altKey&&!T){x.preventDefault(),E(),x.repeat||g("leaderboard");return}if(z==="Tab"||x.metaKey||x.altKey)return E();if(x.defaultPrevented||T)return;const C=$a[z];if(!(x.ctrlKey&&!z.startsWith("Control")&&C)&&!(z==="Space"&&x.target.matches?.("button"))&&!(!C&&(o.paused||!He[z]&&!Ua.has(z)))&&(x.preventDefault(),!(x.repeat||z==="Escape"&&c.justExited))){if(C!=="hide"&&i.activity("keys"),C)return g(C);if(t.dancing&&qt[z])return g(qt[z]);He[z]?a[He[z]].set(z,!0):u.add(z)}}n(window,"keydown",w),n(window,"keyup",w,{capture:!0});const k=x=>{const z=x.button===0?m:x.button===2?l:null;z&&(x.type==="mouseup"?z.set("mouse",!1):!o.paused&&document.pointerLockElement&&z.set("mouse",!0))};n(window,"mousedown",k),n(window,"mouseup",k),n(window,"contextmenu",x=>{document.pointerLockElement&&x.preventDefault()}),n(window,"blur",E),n(window,"pagehide",E),n(document,"visibilitychange",E),n(document,"freeze",E);function E(){u.clear(),f.reset(),p.reset(),d.reset(),m.reset(),l.reset(),s=!1,c.reset(),h.reset()}function L(x){let z=!1;for(const T in o){if(x[T]===void 0)continue;const C=T==="quality"||T==="sky"||T==="rain"?x[T]:!!x[T];C!==o[T]&&(o[T]=C,z=!0,T==="paused"&&(c.pauseChanged(),E()))}z&&i.update()}function P(){const x=u.has("KeyD"),z=u.has("KeyA"),T=u.has("KeyW"),C=u.has("KeyS"),O=x||z||T||C,W=O?x-z:c.x+h.x,_=O?T-C:c.y+h.y,j=Math.max(1,Math.hypot(W,_)),y=p.value,b=f.value,M=d.value,S=f.tick(),q=d.tick();return S&&!b?s=!0:q&&!M&&(s=!1),{x:W/j,y:_/j,walk:u.has("KeyC"),run:u.has("ShiftLeft")||u.has("ShiftRight")||c.run||h.run,hit:m.tick(),cord:l.tick(),jump:p.tick(),jumpDown:p.value&&!y,grip:S,gripDown:S&&!b,gripUp:!S&&b,dive:q&&!(S&&s),whip:c.whip,aim:c.aiming}}function A(x=1/60){const z=c.look(x),T=Yn(u,!!t.dancing);return z.dx+=(T.x*2.35+h.dx)*x,z.dy+=(T.y*1.38+h.dy)*x,z.zoom+=h.zoom*x,t.sense?t.sense.apply(z):z}function R(){E(),r.abort(),c.dispose(),h.dispose(),i.dispose()}return{read:P,look:A,reset:E,hold:(x,z)=>a[x]?.set("screen",z),sync:L,menu:i,say:i.say,rumble:h.rumble,feel:h.feel,pad:h,get device(){return i.device},get hide(){return o.hide},dispose:R}}const Yt="swing-character",Za=9e3,yt={finish:"Termine a corrida",gold:"Termine em menos de 1:30"};function Jt(e){const t=new Set;return Number.isFinite(e)&&e>0&&(t.add("finish"),e<Za&&t.add("gold")),t}const Ve=(e,t)=>!e.unlock||t.has(e.unlock);function Ka(e){let t;try{t=JSON.parse(e)}catch{t=null}(!t||typeof t!="object")&&(t={});const r=typeof t.outfit=="string"&&Ye(t.outfit)?t.outfit:null,o=[t.rope,t.web!=="silver"&&t.web].find(f=>typeof f=="string"&&mt(f))??null,u=Array.isArray(t.won)?t.won.filter(f=>f in yt):[],p=typeof t.person=="string"&&vt(t.person)?t.person:null;return{outfit:r,rope:o,won:[...new Set(u)],person:p}}const Ga={get(e){try{return localStorage.getItem(e)}catch{return null}},set(e,t){try{localStorage.setItem(e,t)}catch{}}};function Pr({store:e=Ga,best:t=()=>null}={}){let r=null;try{r=e.get(Yt)}catch{}const n=Ka(r),o=new Set(n.won);let u=null;try{u=t()}catch{}for(const i of Jt(u))o.add(i);let p=mt(n.rope)||Qn,f=!!n.rope,d=gt(n.person)&&vt(n.person)||jt;const m=i=>{const c=Ye(i.outfit);return c&&Ve(c,o)?c:Jn};let l=Ye(n.outfit),s=!!l&&Ve(l,o);s||(l=m(d));const a=()=>{const i={won:[...o]};s&&(i.outfit=l.id),f&&(i.rope=p.id),d!==jt&&(i.person=d.id);try{e.set(Yt,JSON.stringify(i))}catch{}};return(o.size>n.won.length||n.outfit&&n.outfit!==l.id)&&a(),{get worn(){return l},people:to,get person(){return d},cast(i){const c=vt(i);return c&&c!==d&&(d=c,s||(l=m(d)),a()),d},get web(){return p},webs:eo,dye(i){const c=mt(i);return c&&(c!==p||!f)&&(p=c,f=!0,a()),p},get won(){return new Set(o)},get list(){return Ft.map(i=>({set:i,open:Ve(i,o),ask:i.unlock?yt[i.unlock]:""}))},choose(i){const c=Ye(i);return c?Ve(c,o)?((c!==l||!s)&&(l=c,s=!0,a()),{set:c}):{set:l,locked:yt[c.unlock]}:{set:l}},finish(i){const c=[];for(const h of Jt(i))o.has(h)||(o.add(h),c.push(...Ft.filter(g=>g.unlock===h)));return c.length&&a(),c}}}const Qt="swing-character",en=["jose","bruna","leandro","miguel","hicaro","rafael","valdeir","noah","jeremy"];function qr(){if(!(It.livre||!It.montou))try{const e=JSON.parse(localStorage.getItem(Qt)??"{}")??{};if(en.includes(e.person)&&gt(e.person))return;const t=en.find(gt);t&&localStorage.setItem(Qt,JSON.stringify({...e,person:t}))}catch{}}export{mr as A,vr as B,Ge as C,Lr as D,Tr as E,Je as F,dr as a,Sr as b,ea as c,Ar as d,Na as e,wr as f,Dr as g,Er as h,gr as i,zr as j,xr as k,ye as l,Jo as m,kr as n,Rr as o,br as p,Mr as q,hr as r,Cr as s,Ba as t,tt as u,sa as v,qr as w,Pr as x,pr as y,yr as z};
