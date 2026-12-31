// The paint of all that stands near: flat comic colour in three tones, the
// light and the air of the world it is in. One set of numbers says what that
// light is (`mundo`), and every surface reads it.
import * as T from 'three'
import {AR} from './esfera.js'

const V=(...a)=>new T.Vector3(...a),um=v=>({value:v})
export const cor=h=>{const c=new T.Color().setHex(h,T.LinearSRGBColorSpace);return V(c.r,c.g,c.b)}
export const LAMPADAS=4
// The net of light at the bottom of the sea: how far each spot is from the
// nearest of a few that are strewn about, closing on itself at the edges.
let malhaDeLuz=null
function rede(){
  if(malhaDeLuz)return malhaDeLuz
  const L=128,N=26,d=new Uint8Array(L*L),p=Array.from({length:N},(_,i)=>[(i*.7548777+.13)%1,(i*.5698403+.41)%1]),wrap=x=>{x=Math.abs(x);return x>.5?1-x:x}
  for(let j=0;j<L;j++)for(let i=0;i<L;i++){let a=9,b=9;for(const [x,y] of p){const q=Math.hypot(wrap(i/L-x),wrap(j/L-y));if(q<a){b=a;a=q}else if(q<b)b=q}const borda=1-Math.min(1,(b-a)/.115);d[j*L+i]=255*Math.min(1,borda*borda*.72+Math.pow(a/.16,3)*.42)}
  malhaDeLuz=new T.DataTexture(d,L,L,T.RedFormat);malhaDeLuz.wrapS=malhaDeLuz.wrapT=T.RepeatWrapping;malhaDeLuz.minFilter=T.LinearMipmapLinearFilter;malhaDeLuz.magFilter=T.LinearFilter;malhaDeLuz.generateMipmaps=true;malhaDeLuz.needsUpdate=true;return malhaDeLuz
}

export function luzes(){
  return {time:um(0),olho:um(V()),curva:um(0),sol:um(V(.4,.6,.7).normalize()),luzSol:um(V(1.12,1.04,.92)),luzCeu:um(V(.55,.60,.82)),luzChao:um(V(.40,.36,.46)),
    arCor:um(V(.6,.8,1)),arAlto:um(V(.2,.5,1)),ar:um(new T.Vector4(0,.05,.34,0)),nevoa:um(new T.Vector4(0,0,0,0)),fundoAgua:um(V(.02,.20,.32)),rede:um(rede()),
    lampada:um(Array.from({length:LAMPADAS},()=>new T.Vector4(0,0,0,0))),lampadaCor:um(Array.from({length:LAMPADAS},()=>V())),
    sombraM:um(new T.Matrix4()),sombraT:um(null),sombraS:um(0),pe:um(new T.Vector4(0,-1e5,0,0))}
}
// The ground falls away with the roundness of the world, from where the eye is.
export const CURVA=/* glsl */`
uniform vec3 olho;uniform float curva;
vec3 curvar(vec3 p){if(curva<=0.)return p;vec2 q=p.xz-olho.xz;float d=length(q),a=d*curva;if(a<.0004)return vec3(p.x,p.y-d*a*.5,p.z);float r=1./curva;return vec3(olho.xz+q/d*(r+p.y)*sin(a),(r+p.y)*cos(a)-r).xzy;}
`
// The shadow that falls on it (sombra.js).
const CAI=/* glsl */`uniform highp sampler2D sombraT;uniform mat4 sombraM;uniform float sombraS;
float sombra(vec3 P,vec3 N){
  if(sombraS<=0.)return 1.;vec4 q=sombraM*vec4(P+N*.05,1.);vec3 s=q.xyz/q.w*.5+.5;vec2 b=abs(s.xy-.5);float fora=max(b.x,b.y);if(fora>.5||s.z>1.)return 1.;
  float z=s.z-.0011,l=0.;vec2 px=vec2(sombraS);l+=step(z,texture2D(sombraT,s.xy+px*vec2(-.6,-.2)).r);l+=step(z,texture2D(sombraT,s.xy+px*vec2(.2,-.6)).r);l+=step(z,texture2D(sombraT,s.xy+px*vec2(.6,.2)).r);l+=step(z,texture2D(sombraT,s.xy+px*vec2(-.2,.6)).r);
  return mix(l*.25,1.,smoothstep(.40,.5,fora));
}
`
// What lies between it and the eye: air, or water.
const LONGE=/* glsl */`vec3 aoLonge(vec3 r,vec3 P){
  vec3 v=P-cameraPosition;float d=length(v);v/=max(d,1e-4);
  if(nevoa.w>.5){
    // Under water: red goes first, then all of it, into the blue.
    vec3 q=exp(-d*vec3(.050,.016,.011)*nevoa.x);float f=1.-exp(-d*nevoa.x*.020);vec3 fundo=fundoAgua*(.55+.75*smoothstep(-.6,.9,v.y));return mix(r*q,fundo,f);
  }
  if(nevoa.x<=0.)return r;
  // Thinner the higher it goes: the sum of it along the way.
  float h0=cameraPosition.y,dy=v.y*d*nevoa.y,m=exp(-max(0.,(h0-nevoa.z)*nevoa.y))*(abs(dy)>.001?(1.-exp(-dy))/dy:1.),f=1.-exp(-max(0.,d*nevoa.x*m));
  return mix(r,corDoAr(max(0.,v.y)*.6,dot(v,sol),sol.y),clamp(f,0.,.985));
}
`
// nevoa: how thick the haze is (one over metres), how fast it thins upwards
// (one over metres), where it starts, and whether it is water.
export const LUZ=/* glsl */`
uniform float time;uniform vec3 sol,luzSol,luzCeu,luzChao,fundoAgua;uniform vec4 nevoa,pe;
uniform vec4 lampada[${LAMPADAS}];uniform vec3 lampadaCor[${LAMPADAS}];
#ifdef SOMBRA
${CAI}#else
float sombra(vec3 P,vec3 N){if(N.y<.35||pe.w<=0.)return 1.;vec2 q=P.xz-pe.xz;float h=pe.y-P.y,r=.62+.05*max(0.,h),d=dot(q,q)/(r*r);return h<-.6||h>40.||d>1.?1.:1.-pe.w*(1.-d)*(1.-d)*(1.-smoothstep(3.,40.,h)*.7);}
#endif
${AR}
// Under water the light comes down in a net that never keeps still.
uniform sampler2D rede;
float luzNoFundo(vec2 p){p+=vec2(sin(p.y*.31+time*.6),cos(p.x*.27-time*.5))*.35;float a=texture2D(rede,p*.071+vec2(time*.011,time*.007)).r,b=texture2D(rede,p.yx*.083-vec2(time*.009,-time*.013)+.37).r;a=min(a,b);return a*a*2.7;}
// Light on it: c its colour, k how it shines (0 dull, .33 metal, .67 glass, 1 lit).
vec3 iluminado(vec3 c,vec3 N,vec3 P,vec3 V,float k,float ao){
  if(k>.9)return c*(1.12+.05*sin(time*3.+P.x));
  float d=dot(N,sol),s=d>-.1?sombra(P,N):1.,t=(smoothstep(-.06,.10,d)*.62+smoothstep(.30,.52,d)*.38)*s*mix(1.,ao,.5),alto=N.y*.5+.5;
  vec3 L=mix(mix(luzChao,luzCeu,alto)*mix(.62,1.,ao),luzSol,t);vec3 r=c*L;
  if(nevoa.w>.5&&P.y<0.)r+=c*luzSol*luzNoFundo(P.xz+P.y*.35)*smoothstep(.05,.6,N.y)*exp(P.y*.030)*s;
  float metal=smoothstep(.1,.33,k),vidro=smoothstep(.45,.66,k),e=max(0.,dot(N,normalize(sol+V)));
  r+=luzSol*smoothstep(.40,.72,pow(e,mix(14.,120.,max(vidro,metal*.55))))*(.05+.40*metal+.45*vidro)*s;
  float b=pow(1.-max(0.,dot(N,V)),3.);vec3 ceu=mix(luzCeu,arAlto*max(luzCeu.g,.2)*1.4,.5);
  r=mix(r,ceu*(.45+.55*smoothstep(-.1,.5,reflect(-V,N).y)),(metal*.16+vidro*.42)*(.35+.65*b));
  // The edge that turns to the light.
  r+=c*luzSol*smoothstep(.30,.65,b)*(.10+.45*smoothstep(.0,.6,dot(N,normalize(sol-V*dot(sol,V)))))*.8*(.35+.65*s);
  for(int i=0;i<${LAMPADAS};i++){vec4 l=lampada[i];if(l.w==0.)continue;vec3 v=l.xyz-P;float q=dot(v,v),a=1.-q*abs(l.w);
    // (Under nought: all that is inside of it is lit alike, as by a day of its own.)
    if(l.w<0.){if(a>0.)r+=lampadaCor[i]*c*(.60+.07*N.y+.26*dot(N,sol))*mix(.74,1.,s);continue;}if(a>0.)r+=lampadaCor[i]*a*a*(c*.85+.05)*clamp(.2+.8*dot(N,v*inversesqrt(q+.001)),0.,1.);}
  return r;
}
${LONGE}`
const vert=/* glsl */`
${CURVA}
varying vec3 vP,vN,vC;varying float vB,vA;varying vec2 vUv;
#ifdef COMUM
attribute vec4 cor;
#else
attribute vec3 surface;
#endif
#ifdef USE_SKINNING
#include <skinning_pars_vertex>
#endif
uniform float time;
#ifdef COMUM
uniform vec3 tom;
#endif
#ifdef CRESCE
uniform vec2 cresce;
#endif
#ifdef BICHO
// An animal (bichario.js): what each corner hangs from, and how it goes just
// now: the beat of its step, how much of one (0 still, 1 at a run), how low
// its head is, and a number of its own. jeito: how far a leg goes, how much
// it bobs, how far a wing goes, how much a tail does.
attribute vec4 osso;uniform vec4 jeito;
#ifdef SOLO
uniform vec4 passada;
#else
attribute vec4 passada;
#endif
void gira(inout vec2 p,inout vec2 n,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;p=vec2(p.x*k-p.y*s,p.x*s+p.y*k)+c;n=vec2(n.x*k-n.y*s,n.x*s+n.y*k);}
void mexe(inout vec3 p,inout vec3 n){
  float k=osso.x,f=passada.x,q=passada.y,b=0.;
  if(k>.5&&k<1.5){gira(p.zy,n.zy,osso.zy,sin(f+osso.w)*jeito.x*q);p.y+=max(0.,cos(f+osso.w))*jeito.x*.16*q*osso.y;}
  else if(k>1.5&&k<2.5){float s=p.x<0.?-1.:1.;vec2 a=vec2(p.x*s,p.y),m=vec2(n.x*s,n.y);gira(a,m,osso.yz,(sin(f-osso.w*1.3)*jeito.z*q+passada.z)*osso.w);p.xy=vec2(a.x*s,a.y);n.xy=vec2(m.x*s,m.y);}
  else if(k>2.5&&k<3.5)gira(p.xz,n.xz,vec2(0.,osso.y),osso.z*jeito.w*sin(time*2.4+passada.w*6.3+f*.5-osso.z*2.));
  else if(k>3.5&&k<4.5)gira(p.zy,n.zy,osso.zy,-osso.w*(passada.z+.05*sin(time*1.1+passada.w*6.3)));
  else if(k>4.5&&k<5.5)gira(p.zy,n.zy,osso.zy,.16*sin(time*2.1+passada.w*6.3+osso.w)*step(.2,sin(time*.7+passada.w*9.)));
  else if(k>5.5&&k<6.5)p.y+=sin(f-osso.w*2.6)*jeito.y*osso.w;
  // Of the sea: a fish goes by its tail, from side to side; a jellyfish
  // shuts and opens; an arm floats about, and is lifted; and one that blows itself up.
  else if(k>6.5&&k<7.5)p.x+=sin(f-osso.y)*osso.w*(.30+.70*q);
  else if(k>7.5&&k<8.5){float s=sin(f-osso.y);p.xz*=1.+osso.w*.20*s;p.y-=osso.w*.12*s;}
  else if(k>8.5&&k<9.5)p+=osso.w*vec3(sin(time*1.7+osso.y+passada.w*6.3),passada.z*1.5+.35*sin(time*2.1+osso.y*1.9),cos(time*1.3+osso.y*1.7+passada.w*6.3))*(.45+.55*q);
  else if(k>9.5){vec3 c=vec3(0.,osso.yz);p=c+(p-c)*(1.+osso.w*passada.z);}
  if(k<5.5&&jeito.x>0.)p.y+=abs(sin(f))*jeito.y*q;
}
#endif
/* bend declarations */
void main(){
  vec3 transformed=position,objectNormal=normal;mat4 m=modelMatrix;
  #ifdef USE_SKINNING
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  #endif
  #ifdef BICHO
  mexe(transformed,objectNormal);
  #endif
  #ifdef USE_INSTANCING
  m*=instanceMatrix;
  #endif
  #ifdef COMUM
  // What takes the colour of its world (lista.mjs, TOM).
  vC=cor.rgb;vB=cor.a;vA=1.;if(vB>.03&&vB<.07||vB>.13&&vB<.17){vC*=tom;vB=vB<.1?0.:vB<.15?.6:1.;
    #ifdef USE_INSTANCING_COLOR
    vC*=instanceColor;
    #endif
  }
  #else
  vC=color.rgb;vB=surface.y>.4?1.:surface.x>1.5&&surface.x<5.5?.33:0.;vA=surface.z>0.?min(1.,surface.z):1.;
  #endif
  #if defined(USE_INSTANCING_COLOR)&&!defined(COMUM)
  vC*=instanceColor;
  #endif
  #ifdef CRESCE
  // Out of the ground as somebody comes near, rather than all at once.
  {float d=distance(instanceMatrix[3].xz,olho.xz);transformed*=1.-smoothstep(cresce.x,cresce.y,d);}
  #endif
  vec4 world=m*vec4(transformed,1.);
  #ifdef BALANCA
  {float w=time*1.5+world.x*.23+world.z*.17;world.xz+=vec2(sin(w),cos(w*.8))*.035*max(0.,transformed.y);}
  #endif
  vec3 wp=world.xyz;mat3 basis=mat3(m);vec3 norm=normalize(basis*(objectNormal/max(vec3(1e-7),vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])))));
  vUv=uv;vec2 vCard=uv;
  /* bend */
  vP=wp;vN=norm;gl_Position=projectionMatrix*viewMatrix*vec4(curvar(wp),1.);
}`
const frag=/* glsl */`
varying vec3 vP,vN,vC;varying float vB,vA;varying vec2 vUv;
#ifdef CARTAO
uniform sampler2D card;uniform float cutoff;
#endif
#ifdef FOTO
uniform sampler2D foto;uniform vec3 pinta[3];
#endif
uniform float coverage,claro;uniform vec3 toque;
${LUZ}
/* mais */
void main(){
  vec3 N=normalize(vN);
  #ifndef SEMVIRA
  if(!gl_FrontFacing)N=-N;
  #endif
  vec3 base=vC,V=normalize(cameraPosition-vP),eye=V,n=N,p=vP;float k=vB,ao=vA,a=coverage;
  #ifdef CARTAO
  vec4 t=texture2D(card,vUv);if(t.a<cutoff)discard;base*=t.rgb;a*=t.a;
  #endif
  #ifdef FOTO
  // The ship's own drawing, its yellow in the colours of whoever has it.
  #ifdef LISA
  base=pow(texture2D(foto,vUv).rgb,vec3(.84))*1.16;
  #elif defined(DELA)
  // One with a drawing of its own: as it came, but for what somebody chose (pure white is "as it came").
  vec3 f=texture2D(foto,vUv).rgb;float hi=max(f.r,max(f.g,f.b)),lo=min(f.r,min(f.g,f.b)),g=dot(f,vec3(.35,.5,.15));
  #if DELA==2
  float am=smoothstep(.34,.58,g);vec3 pt=pinta[0]*(.25+1.05*g);
  #else
  float am=smoothstep(.42,.60,(hi-lo)/max(hi,.02))*smoothstep(.10,.22,hi)*step(f.b,f.r);vec3 pt=pinta[0]*(.25+1.15*hi);
  #endif
  vec3 sim=step(vec3(.995),vec3(min(pinta[0].r,min(pinta[0].g,pinta[0].b)),min(pinta[1].r,min(pinta[1].g,pinta[1].b)),min(pinta[2].r,min(pinta[2].g,pinta[2].b))));
  vec3 q=pow(f,vec3(.82))*1.20;q=mix(q,q*pinta[1],(1.-am)*(1.-sim.y));q=mix(q,pt,am*(1.-sim.x));base=mix(q,pinta[2]*1.1,smoothstep(.80,.92,lo)*(1.-sim.z));k=max(k,.24);
  #else
  vec3 f=texture2D(foto,vUv).rgb;float am=smoothstep(.06,.20,f.r-f.b),g=dot(f,vec3(.35,.5,.15));f=mix(pow(f,vec3(.86))*1.22*pinta[1],pinta[0]*(.35+1.65*g),am);float br=smoothstep(.70,.86,min(f.r,min(f.g,f.b)));base=mix(f,pinta[2],br*.6);k=max(k,.24);
  #endif
  #endif
  vec3 lit=iluminado(base,N,p,V,k,ao);float rim=pow(1.-max(0.,dot(N,V)),2.),glow=k;
  /* finish */
  lit=mix(lit,toque,claro);
  gl_FragColor=vec4(max(aoLonge(lit,p),vec3(0.)),a);
}`

// Makes surfaces for a world whose light is `u`. Those of the parcels are
// `comum`; the fight's and the suits' (game/brawl, game/powers) ask in the
// words of the city's own (render/light.js, material).
export function tintas(u,{sombra=true}={}){
  const comum=({nome='Coisa',lado=T.FrontSide,foto=null,pinta=null,opaco=1,transparente=false,extra={},mais='',fim='',curvaDecl='',curva='',def={},escreve=true}={})=>{
    const defines={COMUM:1,...def};if(sombra)defines.SOMBRA=1;if(foto)defines.FOTO=1
    return new T.ShaderMaterial({name:nome,defines,side:lado,transparent:transparente,depthWrite:escreve,uniforms:{...u,coverage:um(opaco),claro:um(0),toque:um(V(1,1,1)),tom:um(V(1,1,1)),foto:um(foto),pinta:um((pinta??[0xe0a52c,0xffffff,0xffffff]).map(h=>cor(h))),...extra},
      vertexShader:vert.replace('/* bend declarations */',curvaDecl).replace('/* bend */',curva),fragmentShader:frag.replace('/* mais */',mais).replace('/* finish */',()=>fim)})
  }
  const material=({side=T.DoubleSide,map,transparent=false,depthWrite=!transparent,alphaTest=.42,opacity=1,bendDecl='',bend='',finish='',uniforms={},name=''}={})=>{
    const defines={};if(sombra)defines.SOMBRA=1;if(map)defines.CARTAO=1
    const m=new T.ShaderMaterial({name,defines,side,depthWrite,transparent,vertexColors:true,uniforms:{...u,card:um(map),cutoff:um(alphaTest),coverage:um(opacity),claro:um(0),toque:um(V(1,1,1)),...uniforms},
      vertexShader:vert.replace('/* bend declarations */',bendDecl).replace('/* bend */',bend),
      fragmentShader:frag.replace('/* mais */','').replace('/* finish */',()=>finish)})
    m.userData.cutoutMap=map;return m
  }
  return {comum,material}
}

// The same light and air for bodies that have a paint of their own (heroi/material.js).
export const NOCORPO={
  sombra:lisa=>/* glsl */`
uniform vec3 sol,luzSol,fundoAgua;uniform vec4 nevoa;
`+(lisa?'float sombra(vec3 P,vec3 N){return 1.;}':CAI)+AR+LONGE+`
float sunlit(vec3 P,vec3 N,out float ceu){ceu=1.;return sombra(P,N);}`,
  fim:'c*=mix(vec3(1.),luzSol/max(.2,max(luzSol.r,max(luzSol.g,luzSol.b))),.45);c=aoLonge(c,vP);'
}
