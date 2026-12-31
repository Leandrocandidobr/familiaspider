// The heroes' paint: flat comic colour under the hour's light. The city's own
// uniforms light them (`u`); `mapas`, their drawing; `tons`, their colours.
import * as T from 'three'
export const TIPO={roupa:0,pele:1,cabelo:2,olho:3,metal:4,sola:5,mascara:6,gorro:7}
// The mask and the hat come with the body, and are left out until worn.
const guardado=/* glsl */`
uniform vec4 mascara;uniform float gorro;
bool guardado(float t){return t>5.5&&t<6.5?mascara.y<.5:t>6.5&&t<7.5?gorro<.5:false;}
`
const vert=/* glsl */`
attribute vec4 cor,tipo,pisca;
uniform float piscar,time,wind;
uniform vec3 fluxo;
// Boots, cuffs and belt are of the suit's own four colours (era), and change
// with them.
uniform vec3 tomA,tomB,tomC,tomD,era[4];uniform float troca;
bool igual(vec3 a,vec3 b){vec3 d=abs(a-b);return max(d.r,max(d.g,d.b))<.012;}
vec3 trocada(vec3 c){return igual(c,era[0])?tomA:igual(c,era[1])?tomB:igual(c,era[2])?tomC:igual(c,era[3])?tomD:c;}
`+guardado+`
varying vec4 vCor;varying vec3 vN,vP,vR;varying vec2 vUv;varying vec4 vT;
#include <skinning_pars_vertex>
void main(){
  vCor=cor;if(troca>.5&&tipo.x>4.5&&tipo.x<5.5)vCor.rgb=trocada(cor.rgb);vUv=uv;vT=tipo;vR=position;vN=normal;vP=position;
  if(guardado(tipo.x)){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 objectNormal=normal,transformed=position+pisca.xyz*piscar*.0635;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  float solto=tipo.z/255.;
  if(solto>0.){float o=time*3.1+position.y*9.+position.x*14.;vec3 v=vec3(.012*sin(o),.006*sin(o*1.7),.012*cos(o*.8))*(.5+wind)-fluxo*.012/(1.+.05*length(fluxo));transformed+=solto*solto*v*8.;}
  // Tentacles, each in its own time.
  if(tipo.x>7.5&&tipo.x<8.5){float f=uv.x*6.283,q=uv.y;float s1=time*2.3+f-q*4.2,s2=time*1.7+f*1.7-q*5.;transformed+=q*q*(vec3(sin(s1),cos(s2)*.8,sin(s2+1.))*.17-fluxo*.030/(1.+.06*length(fluxo)));}
  vN=mat3(modelMatrix)*objectNormal;vec4 p=modelMatrix*vec4(transformed,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
}`
const frag=/* glsl */`
uniform vec3 sun,tomA,tomB,tomC,tomD;uniform float night,lit,time,energia,olhar,some;uniform vec4 mist;
uniform sampler2D mapaCor,mapaRelevo,mapaPele;uniform float temMapa,temPele;
varying vec4 vCor;varying vec3 vN,vP,vR;varying vec2 vUv;varying vec4 vT;
// The mask: down to where it is pulled (x), on (y); its eyes (olhos: where, how
// wide) blink and narrow (lente); the hat's line (gorroY).
uniform vec4 mascara,olhos;uniform vec2 lente;uniform float gorro,gorroY;
// The mouth: where it is (height, half its width, how far out), and what it is
// doing: how open, how glad.
uniform vec3 boca;uniform vec2 fala;
#ifdef CITY_LIGHTS
uniform int lightCount;uniform vec4 lantern[6],flare[6];
#endif
/* sombra */
float sat(float a){return clamp(a,0.,1.);}
vec3 relevo(vec3 N,vec2 uv,float k){
  vec3 m=texture2D(mapaRelevo,uv).xyz;vec2 t=(m.xy*2.-1.)*k;
  vec3 a=dFdx(vP),b=dFdy(vP);vec2 c=dFdx(uv),d=dFdy(uv);vec3 x=cross(b,N),y=cross(N,a);vec3 T=x*c.x+y*d.x,B=x*c.y+y*d.y;float i=inversesqrt(max(dot(T,T),dot(B,B))+1e-20);
  return normalize(T*i*t.x+B*i*t.y+N*sqrt(max(.05,1.-dot(t,t))));
}
void main(){
  if(some>0.&&fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))<some)discard;
  int tipo=int(vT.x+.5);float brilho=vT.y/255.,ao=vCor.a;vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;
  vec3 c0=vCor.rgb;vec3 G=N;float fio=0.,vidro=0.;
  if(mascara.y>.5&&tipo!=6&&tipo!=7&&(tipo==2?vR.y>mascara.z:vR.y>mascara.x+.004&&abs(vR.x)<olhos.w*2.4&&vR.y>olhos.y-olhos.w*4.&&(tipo==1||tipo==3||tipo==4)))discard;
  if(gorro>.5&&tipo==2&&vR.y>gorroY+.012-.10*vR.z)discard;
  if(tipo==6){
    if(vR.y<mascara.x)discard;
    // Two halves of cloth and a pair of great white eyes.
    vec2 q=vec2(abs(vR.x)-olhos.x,vR.y-olhos.y)/olhos.w;c0=tomA;float w=fwidth(q.x)+.002,frente=step(.0,vR.z-olhos.z*.15);
    float lado=smoothstep(-w,w,q.x-.62-.25*q.y);c0=mix(c0,tomB,lado*(1.-frente*.0)*step(-1.1,q.y)*0.);
    float costura=abs(q.x+olhos.x/olhos.w);fio=max(fio,(1.-smoothstep(.010,.010+w*1.5,costura))*.35);
    vec2 p=mat2(.951,-.309,.309,.951)*(q-vec2(.05,.03));float e=clamp(p.x/.56,-1.,1.),r=sqrt(1.-e*e),fecha=max(lente.x,.40*lente.y);
    float cima=.40*r*(.80+.34*e),baixo=.25*r*(.92-.16*e);cima=mix(cima,-baixo+.05*r,fecha);
    float d=min(cima-p.y,p.y+baixo)*.8;d=min(d,(.56-abs(p.x))*.9);d=min(d,frente*9.-1.);
    vidro=smoothstep(-w,w,d);float aro=smoothstep(-.075-w,-.075+w,d)*(1.-vidro);c0=mix(c0,vec3(.03,.028,.045),aro);c0=mix(c0,vec3(.96,.97,1.),vidro);brilho=mix(.30,.95,vidro);
    // The lower edge as it comes down is rolled.
    if(mascara.x>olhos.y-olhos.w*1.75)ao*=.55+.45*smoothstep(.0,.014,vR.y-mascara.x);
  }
  bool pele=tipo==1,cabelo=tipo==2,olho=tipo==3;
  if(temMapa>.5&&(tipo==0||pele)){
    vec3 r=texture2D(mapaRelevo,vUv).xyz;N=relevo(N,vUv,pele?.55:.8);ao*=mix(1.,r.z,.85);
    if(tipo==0){
      vec3 m=texture2D(mapaCor,vUv).rgb;vec3 l=fwidth(m)*.75+.02;vec3 s=smoothstep(.5-l,.5+l,m);
      c0=mix(tomA,tomB,s.r);c0=mix(c0,tomC,s.g);c0=mix(c0,tomD,s.b);
      // The drawn seam between two colours.
      vec3 e=1.-smoothstep(vec3(.0),vec3(.10)+l,abs(m-.5));fio=max(e.r,max(e.g,e.b));
      brilho=mix(brilho,.75,max(s.g,s.b)*.6);
    }
  }
  if(tipo==9)c0*=tomA;
  if(pele&&temPele>.5){vec4 f=texture2D(mapaPele,vUv);c0*=f.rgb*2.;}
  if(olho){
    // Drawn by the pen: uv is where on the eye, from the middle of the iris.
    vec2 q=(vUv-.5)*vec2(4.,-4.);q.x-=olhar;float d=length(q),w=fwidth(d);vec3 iris=c0;
    iris*=.55+.75*sat(.5-q.y*.8);iris=mix(iris,vec3(.02,.015,.02),1.-smoothstep(.40-w,.40+w,d));iris=mix(iris,vec3(.03,.02,.02),smoothstep(.80-w,.80+w,d));
    c0=mix(iris,vec3(.93,.92,.90),smoothstep(.95-w,.95+w,d));c0=mix(c0,vec3(1.35),1.-smoothstep(.17-w,.17+w,length(q-vec2(-.27,.33))));c0=mix(c0,vec3(1.1),.7*(1.-smoothstep(.09-w,.09+w,length(q-vec2(.27,-.25)))));
    c0*=mix(1.,.62,smoothstep(.25,1.2,q.y));
  }
  // A mouth that speaks is drawn on, as in a comic.
  if(pele&&fala.x+fala.y>.03&&vR.z>boca.z-.035&&abs(vR.y-boca.x)<boca.y*1.6){
    float a=fala.x,g=fala.y,L=boca.y*(.84+.20*g-.16*a);vec2 q=vec2(vR.x,vR.y-boca.x)/L;float x2=q.x*q.x,o=sqrt(max(0.,1.-x2)),w=fwidth(q.y)+.012;
    float cima=.20*g*x2+(.07+.13*a+.02*g)*(1.-x2),baixo=.20*g*x2-(.03+.70*a+.20*g*smoothstep(.0,.3,a+g*.6))*o;float d=min(cima-q.y,q.y-baixo);d=min(d,(1.-abs(q.x))*.8);
    vec3 dentro=vec3(.22,.05,.06);float dente=smoothstep(-w,w,q.y-(cima-.17-.13*a-.05*g)),lingua=smoothstep(w,-w,q.y-(baixo+.24*a+.02))*smoothstep(1.,.5,abs(q.x));dentro=mix(dentro,vec3(.80,.34,.34),lingua*step(.25,a));dentro=mix(dentro,vec3(.97,.96,.93),dente);
    c0=mix(c0,c0*vec3(.72,.44,.42),smoothstep(-.15,-.02,d)*.75);c0=mix(c0,vec3(.13,.05,.05),smoothstep(-.045-w,-.045+w,d));c0=mix(c0,dentro,smoothstep(-w,w,d));brilho=mix(brilho,.35,step(0.,d));ao=mix(ao,1.,.5*step(0.,d));
  }
  float nl=dot(N,sun),nv=sat(dot(N,V)),ceu=1.,sombra=night<.999?sunlit(vP,G,ceu):1.;sombra*=lit*(1.-night);
  // Three tones with a clean edge, the middle one narrow.
  float k=smoothstep(-.06,.10,nl)*.62+smoothstep(.30,.52,nl)*.38;k*=sombra*mix(1.,ao,.6);
  float alto=N.y*.5+.5;
  vec3 frio=mix(vec3(.40,.38,.58),vec3(.60,.62,.80),alto),quente=vec3(1.10,1.02,.90);
  if(pele)frio=mix(vec3(.56,.40,.44),vec3(.72,.60,.64),alto);
  vec3 c=c0*mix(frio,quente,k)*mix(.55,1.,ao);
  if(pele)c+=c0*vec3(.20,.03,.0)*smoothstep(.0,.12,nl)*(1.-smoothstep(.12,.40,nl))*sombra;
  // Day fills the shade from the sky; night cools and lowers it all.
  c=mix(c,c0*(mix(vec3(.62,.66,.80),vec3(.82,.87,.98),alto)*(1.-k)+vec3(1.12,1.07,.98)*k)*mix(.6,1.,ao),.75*mist.z);
  c*=mix(vec3(1.),vec3(.50,.56,.86),night);
  float esp=sat(dot(N,normalize(sun+V)));
  if(cabelo){float t=sat(dot(normalize(N+vec3(0.,.35,0.)),normalize(sun+V)));c+=(c0*.9+.06)*smoothstep(.82,.90,t)*(.35+.65*sombra)*ao*(1.-.6*night);c*=.92+.16*smoothstep(.2,.7,alto);}
  else if(!olho){float g=mix(6.,90.,brilho),h=pow(esp,g);c+=vec3(1.,.95,.86)*smoothstep(.45,.75,h)*brilho*.55*sombra+c0*vec3(.55,.65,.9)*smoothstep(.55,.95,sat(dot(reflect(-V,N),vec3(0.,1.,0.))))*brilho*.35;}
  // The edge towards the light, warm; the other, the sky's.
  float borda=pow(1.-nv,2.6),virada=dot(N,normalize(sun-V*dot(sun,V)));
  vec3 aro=mix(vec3(.42,.58,1.),vec3(1.,.86,.62),smoothstep(-.1,.4,virada)*lit*(1.-night));if(night>.5)aro=mix(aro,vec3(.45,.55,1.15),.8);
  c+=aro*smoothstep(.28,.62,borda)*(.20+.50*smoothstep(.0,.6,virada))*(pele?.45:olho?0.:cabelo?.16:.8)*mix(.6,1.,ao);
  c=mix(c,c*.30+vec3(.004,.004,.02),fio*.75);if(vidro>0.)c=mix(c,vec3(.92,.95,1.02)*mix(.72,1.,k)*mix(1.,.62,night)+.10*smoothstep(.55,.8,sat(dot(reflect(-V,N),vec3(0.,1.,0.)))),vidro);
  #ifdef CITY_LIGHTS
  for(int i=0;i<6;i++){if(i>=lightCount)break;vec3 d=lantern[i].xyz-vP;float q=dot(d,d),a=1.-q*lantern[i].w;if(a<=0.)continue;vec3 L=d*inversesqrt(q+.001);c+=flare[i].rgb*flare[i].w*a*a*(c0*.75+.03)*sat(.15+.85*dot(N,L))*(.45+.6*night)*ao;}
  #endif
  if(tipo==4&&brilho>.95)c=mix(c,c0*(1.15+.25*sin(time*4.))+.1,.65);
  c*=1.-.14*mist.w;c=mix(c,vec3(1.35,1.3,1.2),energia);
  gl_FragColor=vec4(max(c,vec3(.004)),0.);
}`
const um=v=>({value:v}),postas=new WeakSet()
// Uniforms for looking at a body outside the game.
export const fingido=({noite=0,sol=[.45,.62,.64]}={})=>({sun:um(new T.Vector3(...sol).normalize()),night:um(noite),lit:um(1),time:um(0),wind:um(.5),mist:um(new T.Vector4(0,0,1-noite,0)),FORA:true})
export function material(u,mapas={},tons={},sombra=null,dados={}){
  const d={};if(u.lightCount)d.CITY_LIGHTS=1
  const branco=new T.DataTexture(new Uint8Array([128,128,255,255]),1,1);branco.needsUpdate=true
  const c=h=>new T.Color().setHex(h,T.LinearSRGBColorSpace)
  // (Once: their pictures may be gone from memory by the time a second body asks. And kept count of here, not by
  // their version: a picture that is quick to come has one by now, and would be put on upside down.)
  for(const t of Object.values(mapas))if(t&&!postas.has(t)){postas.add(t);t.flipY=false;t.anisotropy=4;t.needsUpdate=true}
  return new T.ShaderMaterial({name:'Herói',side:T.DoubleSide,defines:d,uniforms:{...u,fluxo:um(new T.Vector3()),piscar:um(0),olhar:um(0),energia:um(0),some:um(0),tomA:um(c(tons.a??0xc8202a)),tomB:um(c(tons.b??0x2453c4)),tomC:um(c(tons.c??0xf2c21f)),tomD:um(c(tons.d??0xf6f2e8)),era:um([tons.a,tons.b,tons.c,tons.d].map(t=>c(t??0))),troca:um(0),boca:um(new T.Vector3(...(dados.boca??[9,.03,9]))),fala:um(new T.Vector2()),mascara:um(new T.Vector4()),gorro:um(0),gorroY:um(dados.gorro??9),olhos:um(new T.Vector4(...(dados.mascara?[...dados.mascara.olho,dados.mascara.larg*.62]:[.03,9,.1,.05]))),lente:um(new T.Vector2()),mapaCor:um(mapas.cor??branco),mapaRelevo:um(mapas.relevo??branco),mapaPele:um(mapas.pele??branco),temMapa:um(mapas.cor?1:0),temPele:um(mapas.pele?1:0)},
    vertexShader:vert,fragmentShader:(u.FORA?frag.replace('gl_FragColor=vec4(max(c,vec3(.004)),0.)',(u.NOAR??'')+'gl_FragColor=vec4(max(c,vec3(.004)),1.)'):frag).replace('/* sombra */',()=>u.SOMBRA??sombra??'float sunlit(vec3 p,vec3 n,out float ceu){ceu=1.;return 1.;}')})
}

// What the figure casts its shadow with: the same body, the same things left out.
export const sombraDe=m=>new T.ShaderMaterial({name:'Herói • sombra',side:T.DoubleSide,uniforms:m.uniforms,colorWrite:false,vertexShader:`
attribute vec4 tipo;
#include <skinning_pars_vertex>
`+guardado+`
void main(){
  if(guardado(tipo.x)){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 transformed=position;
  #include <skinbase_vertex>
  #include <skinning_vertex>
  gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
