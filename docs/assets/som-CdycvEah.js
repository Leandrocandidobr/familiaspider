import{V as O,o as J,ad as fe,P as me,M as B,S as R,w as ee,s as te,v as ve,ao as de,D as j,C as _,L as I,e as $,f as ue,b as pe,ac as he,R as xe,i as ge,c as be,a5 as ye,q as we,r as ze,g as G,a4 as qe}from"./three-core-BwwGhFrM.js";import{l as L}from"./ambiente-Cfr5li0b.js";const S=(...e)=>new $(...e),T=e=>{const t=new _().setHex(e,I);return S(t.r,t.g,t.b)},W=`
uniform vec3 arCor,arAlto;uniform vec4 ar;
vec3 corDoAr(float s,float c,float dia){
  float noite=smoothstep(.10,-.20,dia),poente=smoothstep(.34,.02,dia)*smoothstep(-.30,-.04,dia);
  vec3 k=mix(arCor,arAlto,smoothstep(-.02,.50,s));
  k=mix(k,k*vec3(1.10,.72,.62)+vec3(.30,.08,.02),poente*(1.-smoothstep(.0,.55,s))*(.40+.60*max(c,0.)));
  float g=max(c,0.),g8=g*g;g8*=g8;g8*=g8;
  return k*mix(vec3(1.),vec3(.055,.065,.14),noite)+vec3(1.,.86,.62)*(g8*.16+g8*g8*g8*g8*.30)*(1.-noite);
}
`,Ae=`
uniform vec3 pal[8];uniform vec4 lim;
// What colour the ground is: how high (h), of which kind (b), how steep (e);
// n, a little chance, -.5 to .5.
vec3 chaoDe(float h,float b,float e,float n){
  float q=h+n*.05,u=smoothstep(lim.x,lim.y,q),v=smoothstep(lim.z,lim.w,q);
  vec3 a=mix(mix(pal[0],pal[1],u),pal[2],v),c=mix(mix(pal[3],pal[4],u),pal[5],v);
  return mix(mix(a,c,smoothstep(.40,.60,b+n*.30)),pal[6],smoothstep(.30,.62,e+n*.16));
}
`,Ce=`
uniform vec3 cen,lado,topo;uniform float cheio;uniform vec2 tela,meia;varying vec3 vr;
void main(){
  if(cheio>.5){vr=vec3(position.xy*tela,-1.);gl_Position=vec4(position.xy,0.,1.);return;}
  vr=cen+lado*position.x*meia.x+topo*position.y*meia.x;gl_Position=projectionMatrix*vec4(vr*50.,1.);
}`,Me=`
uniform vec3 cen,sol;uniform mat3 M;uniform float alto,time,mar,cobreN,perto,feixe;uniform sampler2D foto,nuvens,grao;uniform vec3 agua[2],nuvemCor;uniform vec2 nuvemD;varying vec3 vr;
${W}${Ae}
void main(){
  vec3 r=normalize(vr);float D=1.+alto,b=dot(r,cen),c=alto*(2.+alto),q=b*b*D*D-c;
  float bate=q>=0.&&b>0.?c/(b*D+sqrt(q)):-1.,esp=ar.y,dia0=dot(-cen,sol),cs=dot(r,sol);
  vec3 k=vec3(0.);float a=0.;
  // --- The air, beside it and over it --------------------------------------------
  if(ar.x>0.){
    // How near the ground this line comes, and how much air there is along it.
    float hh0=max(0.,alto)/esp,dentroAr=exp(-hh0*1.5),baixo=b>0.?max(0.,D*sqrt(max(0.,1.-b*b))-1.):alto,sobe=max(0.,-b),m0=mix(2.6,9.,exp(-hh0*2.)),massa=b>0.?m0:1./(1./m0+sobe*1.25);
    vec3 P=normalize(r*max(0.,b*D)-cen*D);float dia=mix(dot(P,sol),dia0,exp(-hh0));
    float x=ar.x*exp(-baixo/esp*3.4)*massa*mix(.62,3.2,dentroAr);a=1.-exp(-x);
    float s=min(baixo/esp,1.6)*.42*(1.-exp(-hh0*3.))+sobe;
    k=corDoAr(s,cs,dia)*a;float noite=smoothstep(.10,-.22,dia);a*=1.-.55*noite*(1.-exp(-alto/esp));
  }
  float fio=fwidth(b)*1.5+1e-7,limite=sqrt(max(0.,c))/D,borda=smoothstep(-fio*.2,fio*1.2,b-limite);
  if(bate>0.&&borda>0.){
    vec3 P=r*bate,N=normalize(P-cen*D),G=M*N;
    float lat=asin(clamp(G.y,-1.,1.)),lon=atan(G.x,G.z);vec2 uv=vec2(lon/6.2831853+.5,lat/3.14159265+.5),dx=dFdx(uv),dy=dFdy(uv);if(abs(dx.x)>.5)dx.x-=sign(dx.x);if(abs(dy.x)>.5)dy.x-=sign(dy.x);
    uv.y=1.-uv.y;dx.y=-dx.y;dy.y=-dy.y;
    vec4 f=textureGrad(foto,uv,dx,dy);float cl=max(.02,sqrt(max(0.,1.-G.y*G.y)));vec3 E=vec3(G.z,0.,-G.x)/cl,O=cross(G,E);
    vec2 n2=f.xy*2.-1.;vec3 Gn=normalize(G*sqrt(max(.05,1.-dot(n2,n2)))+E*n2.x+O*n2.y),S=M*sol;
    float h=f.z,tipo=f.w*1.6,gr=texture2D(grao,uv*vec2(14.,7.)).g*.6+texture2D(grao,uv*vec2(53.,27.)).r*.4-.5,e=length(n2),liso=smoothstep(.0,.012,mar-h);
    float d=dot(N,sol),dn=mix(dot(Gn,S),d,liso);
    vec3 g=chaoDe(h,min(tipo,1.),e*.55,gr);g=mix(g,pal[7],smoothstep(1.02,1.5,tipo)*.75);g*=1.+gr*.16;
    #ifdef ACESO
    // What burns in the cracks, day and night.
    float fogo=smoothstep(.42,.06,tipo);
    #endif
    vec3 w=mix(agua[0],agua[1],smoothstep(.0,.055,mar-h));g=mix(g,w,liso);g=mix(g,vec3(1.),liso*(1.-smoothstep(.0,.0075,mar-h))*.55);
    float l=.17+.35*smoothstep(-.10,.10,dn)+.28*smoothstep(.20,.42,dn)+.20*smoothstep(.52,.74,dn);l*=smoothstep(-.18,.10,d);l=max(l,.05);
    vec3 z=mix(g*vec3(.17,.20,.42),g,l)*(.55+.60*l);
    vec3 H=normalize(sol-r);z+=liso*(.50*smoothstep(.990,.9975,dot(N,H)+gr*.006)+.10*smoothstep(.965,.985,dot(N,H)+gr*.012))*smoothstep(.0,.2,d);
    #ifdef ACESO
    z=mix(z,pal[7]*(1.2+.2*sin(time*1.7+gr*9.)),fogo*.92);
    #endif
    #ifdef NUVENS
    vec2 v=vec2(time*.0011+nuvemD.x,0.);vec2 uvN=vec2(uv.x,nuvemD.y>0.?uv.y:1.-uv.y);float polo=abs(uv.y-.5)*2.,cp=smoothstep(.50,.74,polo);
    float fc=mix(textureGrad(nuvens,uvN+v,dx,dy).r,texture2D(nuvens,G.xz*vec2(.30,.60)+vec2(.31,.4)+v).r,cp),so=textureGrad(nuvens,uvN+v+vec2(.006,-.004),dx,dy).r;
    float an=smoothstep(cobreN-.34,cobreN+.22,fc)*(1.-perto);z*=1.-.34*smoothstep(.2,.8,so)*(1.-perto);z=mix(z,nuvemCor*mix(vec3(.20,.24,.46),vec3(1.),l)*(.62+.45*l),an*.93);
    #endif
    // The air between.
    if(ar.x>0.){
      float t0=0.;if(alto>esp){float cc=(alto-esp)*(2.+alto+esp),qq=b*b*D*D-cc;t0=qq>0.?cc/(b*D+sqrt(qq)):bate;}
      float hh=min(alto/esp,1.),meio=(1.-exp(-3.4*hh))/(3.4*hh+.001),x=ar.x*ar.z*max(0.,bate-t0)/esp*meio,fa=1.-exp(-x);
      vec3 ca=corDoAr(.0,cs,d);z=mix(z,ca,fa);
      float fr=1.-max(0.,dot(N,-r));z=mix(z,corDoAr(.22,cs,d),.80*pow(fr,3.)*min(1.,ar.x)*smoothstep(.2,1.,hh));
    }
    k=mix(k,z,borda);a=mix(a,1.,borda);
  }
  gl_FragColor=vec4(k,a);
}`;let oe=null;function Re(e,t){const o={};e.nuvens&&(o.NUVENS=1),e.cara==="fogo"&&(o.ACESO=1);const i=t.nada,s={...t.u,cen:{value:S(0,0,-1)},lado:{value:S(1,0,0)},topo:{value:S(0,1,0)},cheio:{value:0},meia:{value:new J(1,1)},sol:{value:S(0,1,0)},M:{value:new fe},alto:{value:9},mar:{value:e.mar??-1},cobreN:{value:e.nuvens?.q??.5},perto:{value:0},feixe:{value:0},foto:{value:i},pal:{value:e.pal.map(T)},lim:{value:new O(...e.lim)},agua:{value:(e.agua??[0,0]).map(T)},nuvemCor:{value:T(e.nuvens?.cor??16777215)},nuvemD:{value:new J(e.sem*.381%1,e.sem%2?1:-1)},arCor:{value:T(e.ar?.cor??0)},arAlto:{value:T(e.ar?.alto??0)},ar:{value:new O(e.ar?.forca??0,e.ar?.espessura??.04,.34,0)}};oe??=new me(2,2);const l=new B(oe,new R({name:"Mundo",defines:o,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:s,vertexShader:Ce,fragmentShader:Me,blending:ve,blendSrc:te,blendDst:ee,blendSrcAlpha:te,blendDstAlpha:ee}));l.frustumCulled=!1,l.name=e.nome;const p=S(),c=S(),m=S();return{malha:l,uni:s,poe(f,r,d,h,g){const b=f.length();if(p.copy(f).divideScalar(b).applyMatrix3(h),s.cen.value.copy(p),s.alto.value=Math.max(1e-7,b/e.R-1),s.M.value.copy(r),s.sol.value.copy(d),s.cheio.value=g?1:0,g)l.visible=!0;else{const w=Math.min(.9999,e.R/b),n=Math.tan(Math.min(1.35,Math.asin(w)*(1+(e.ar?e.ar.espessura*2.2:0))+.004));c.set(0,1,0),Math.abs(p.y)>.9&&c.set(1,0,0),m.crossVectors(p,c).normalize(),c.crossVectors(m,p),s.lado.value.copy(m),s.topo.value.copy(c),s.meia.value.set(n,n),l.visible=p.z<.75||w>.5}},pinta(f){s.foto.value=f}}}function Ve(e,t){const{de:o,ate:i,cor:s}=e.anel,l=new de(o,i,128,1);l.rotateX(-Math.PI/2);const p={...t.u,de:{value:o},ate:{value:i},cores:{value:s.map(T)},solM:{value:S(0,1,0)},olhoM:{value:S(0,0,9)}},c=new B(l,new R({name:"Anel",side:j,transparent:!0,depthTest:!1,depthWrite:!1,uniforms:p,vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform float de,ate;uniform vec3 cores[3],solM,olhoM;varying vec3 p;float h(float x){return fract(sin(x*127.1)*43758.5453);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
      void main(){
        // Not where the ball stands before it.
        vec3 D=p-olhoM;float L=length(D);D/=L;float bb=dot(olhoM,D),cc=dot(olhoM,olhoM)-1.,qq=bb*bb-cc;if(qq>0.&&-bb-sqrt(qq)>0.&&-bb-sqrt(qq)<L)discard;
        float r=length(p.xz),x=(r-de)/(ate-de),a=(n(x*13.)*.55+n(x*41.)*.30+n(x*120.)*.15);a=smoothstep(.28,.72,a)*smoothstep(0.,.05,x)*smoothstep(1.,.88,x);
        vec3 c=mix(mix(cores[0],cores[1],smoothstep(.0,.5,x+n(x*9.)*.2)),cores[2],smoothstep(.5,1.,x));
        // In the shade of the ball.
        float b=dot(p,solM),s=length(p-solM*b);float sombra=b<0.?smoothstep(.96,1.04,s):1.;c*=mix(.10,1.,sombra);
        gl_FragColor=vec4(c,a*.86);}`}));return c.frustumCulled=!1,c.name="Anel de "+e.nome,{malha:c,uni:p}}const C=(...e)=>new $(...e),x=e=>({value:e}),Se=e=>{const t=new _().setHex(e,I);return C(t.r,t.g,t.b)},P=4;let M=null;function Ne(){if(M)return M;const e=128,t=26,o=new Uint8Array(e*e),i=Array.from({length:t},(l,p)=>[(p*.7548777+.13)%1,(p*.5698403+.41)%1]),s=l=>(l=Math.abs(l),l>.5?1-l:l);for(let l=0;l<e;l++)for(let p=0;p<e;p++){let c=9,m=9;for(const[r,d]of i){const h=Math.hypot(s(p/e-r),s(l/e-d));h<c?(m=c,c=h):h<m&&(m=h)}const f=1-Math.min(1,(m-c)/.115);o[l*e+p]=255*Math.min(1,f*f*.72+Math.pow(c/.16,3)*.42)}return M=new pe(o,e,e,he),M.wrapS=M.wrapT=xe,M.minFilter=ge,M.magFilter=be,M.generateMipmaps=!0,M.needsUpdate=!0,M}function Ee(){return{time:x(0),olho:x(C()),curva:x(0),sol:x(C(.4,.6,.7).normalize()),luzSol:x(C(1.12,1.04,.92)),luzCeu:x(C(.55,.6,.82)),luzChao:x(C(.4,.36,.46)),arCor:x(C(.6,.8,1)),arAlto:x(C(.2,.5,1)),ar:x(new O(0,.05,.34,0)),nevoa:x(new O(0,0,0,0)),fundoAgua:x(C(.02,.2,.32)),rede:x(Ne()),lampada:x(Array.from({length:P},()=>new O(0,0,0,0))),lampadaCor:x(Array.from({length:P},()=>C())),sombraM:x(new ue),sombraT:x(null),sombraS:x(0),pe:x(new O(0,-1e5,0,0))}}const ke=`
uniform vec3 olho;uniform float curva;
vec3 curvar(vec3 p){if(curva<=0.)return p;vec2 q=p.xz-olho.xz;float d=length(q),a=d*curva;if(a<.0004)return vec3(p.x,p.y-d*a*.5,p.z);float r=1./curva;return vec3(olho.xz+q/d*(r+p.y)*sin(a),(r+p.y)*cos(a)-r).xzy;}
`,ie=`uniform highp sampler2D sombraT;uniform mat4 sombraM;uniform float sombraS;
float sombra(vec3 P,vec3 N){
  if(sombraS<=0.)return 1.;vec4 q=sombraM*vec4(P+N*.05,1.);vec3 s=q.xyz/q.w*.5+.5;vec2 b=abs(s.xy-.5);float fora=max(b.x,b.y);if(fora>.5||s.z>1.)return 1.;
  float z=s.z-.0011,l=0.;vec2 px=vec2(sombraS);l+=step(z,texture2D(sombraT,s.xy+px*vec2(-.6,-.2)).r);l+=step(z,texture2D(sombraT,s.xy+px*vec2(.2,-.6)).r);l+=step(z,texture2D(sombraT,s.xy+px*vec2(.6,.2)).r);l+=step(z,texture2D(sombraT,s.xy+px*vec2(-.2,.6)).r);
  return mix(l*.25,1.,smoothstep(.40,.5,fora));
}
`,re=`vec3 aoLonge(vec3 r,vec3 P){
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
`,De=`
uniform float time;uniform vec3 sol,luzSol,luzCeu,luzChao,fundoAgua;uniform vec4 nevoa,pe;
uniform vec4 lampada[${P}];uniform vec3 lampadaCor[${P}];
#ifdef SOMBRA
${ie}#else
float sombra(vec3 P,vec3 N){if(N.y<.35||pe.w<=0.)return 1.;vec2 q=P.xz-pe.xz;float h=pe.y-P.y,r=.62+.05*max(0.,h),d=dot(q,q)/(r*r);return h<-.6||h>40.||d>1.?1.:1.-pe.w*(1.-d)*(1.-d)*(1.-smoothstep(3.,40.,h)*.7);}
#endif
${W}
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
  for(int i=0;i<${P};i++){vec4 l=lampada[i];if(l.w==0.)continue;vec3 v=l.xyz-P;float q=dot(v,v),a=1.-q*abs(l.w);
    // (Under nought: all that is inside of it is lit alike, as by a day of its own.)
    if(l.w<0.){if(a>0.)r+=lampadaCor[i]*c*(.60+.07*N.y+.26*dot(N,sol))*mix(.74,1.,s);continue;}if(a>0.)r+=lampadaCor[i]*a*a*(c*.85+.05)*clamp(.2+.8*dot(N,v*inversesqrt(q+.001)),0.,1.);}
  return r;
}
${re}`,ae=`
${ke}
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
}`,se=`
varying vec3 vP,vN,vC;varying float vB,vA;varying vec2 vUv;
#ifdef CARTAO
uniform sampler2D card;uniform float cutoff;
#endif
#ifdef FOTO
uniform sampler2D foto;uniform vec3 pinta[3];
#endif
uniform float coverage,claro;uniform vec3 toque;
${De}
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
}`;function Ge(e,{sombra:t=!0}={}){return{comum:({nome:s="Coisa",lado:l=ye,foto:p=null,pinta:c=null,opaco:m=1,transparente:f=!1,extra:r={},mais:d="",fim:h="",curvaDecl:g="",curva:b="",def:w={},escreve:n=!0}={})=>{const v={COMUM:1,...w};return t&&(v.SOMBRA=1),p&&(v.FOTO=1),new R({name:s,defines:v,side:l,transparent:f,depthWrite:n,uniforms:{...e,coverage:x(m),claro:x(0),toque:x(C(1,1,1)),tom:x(C(1,1,1)),foto:x(p),pinta:x((c??[14722348,16777215,16777215]).map(z=>Se(z))),...r},vertexShader:ae.replace("/* bend declarations */",g).replace("/* bend */",b),fragmentShader:se.replace("/* mais */",d).replace("/* finish */",()=>h)})},material:({side:s=j,map:l,transparent:p=!1,depthWrite:c=!p,alphaTest:m=.42,opacity:f=1,bendDecl:r="",bend:d="",finish:h="",uniforms:g={},name:b=""}={})=>{const w={};t&&(w.SOMBRA=1),l&&(w.CARTAO=1);const n=new R({name:b,defines:w,side:s,depthWrite:c,transparent:p,vertexColors:!0,uniforms:{...e,card:x(l),cutoff:x(m),coverage:x(f),claro:x(0),toque:x(C(1,1,1)),...g},vertexShader:ae.replace("/* bend declarations */",r).replace("/* bend */",d),fragmentShader:se.replace("/* mais */","").replace("/* finish */",()=>h)});return n.userData.cutoutMap=l,n}}}const Le={sombra:e=>`
uniform vec3 sol,luzSol,fundoAgua;uniform vec4 nevoa;
`+(e?"float sombra(vec3 P,vec3 N){return 1.;}":ie)+W+re+`
float sunlit(vec3 P,vec3 N,out float ceu){ceu=1.;return sombra(P,N);}`,fim:"c*=mix(vec3(1.),luzSol/max(.2,max(luzSol.r,max(luzSol.g,luzSol.b))),.45);c=aoLonge(c,vP);"},ne=(...e)=>new $(...e);function Ue(e,t,{leve:o}={}){const i=o?48:140,s=new we;s.setAttribute("position",new ze([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),s.setIndex([0,1,2,0,2,3]);const l=new G(new Float32Array(4*i),4),p=new G(new Float32Array(4*i),4),c=new G(new Float32Array(4*i),4);for(const r of[l,p,c])r.setUsage(qe);s.setAttribute("a",l),s.setAttribute("b",p),s.setAttribute("c",c),s.instanceCount=0;const m=new B(s,new R({name:"Poeira",transparent:!0,depthWrite:!1,side:j,uniforms:{sol:t.sol,luzSol:t.luzSol,luzCeu:t.luzCeu},vertexShader:"attribute vec4 a,b,c;varying vec2 q;varying vec4 k,l;void main(){q=position.xy;k=b;l=c;vec4 p=viewMatrix*vec4(a.xyz,1.);float s=sin(b.w),d=cos(b.w);p.xy+=mat2(d,s,-s,d)*position.xy*a.w*smoothstep(.5,3.4,-p.z);p.z+=a.w*.3;gl_Position=projectionMatrix*p;}",fragmentShader:`uniform vec3 sol,luzSol,luzCeu;varying vec2 q;varying vec4 k,l;
      void main(){float s=sin(k.w),d=cos(k.w),an=atan(q.y,q.x),r=length(q)+.10*sin(an*3.+k.w*7.)+.06*sin(an*7.-k.w*3.),v=l.w;
        // Lit (v over nought): a spark, bright in the middle. Else a puff that comes apart from within.
        // Or a bubble: its rim, and the light in it.
        if(v>2.5){float R=length(q);if(R>1.)discard;float b=smoothstep(.60,.93,R)*(1.-smoothstep(.95,1.,R)),h=1.-smoothstep(.10,.20,length(q-vec2(-.36,.38))),g=1.-smoothstep(.05,.10,length(q-vec2(.42,-.40)));float a=(b*.62+h*.95+g*.6+.10)*(1.-smoothstep(3.75,3.95,v));gl_FragColor=vec4(mix(l.rgb,vec3(1.),h)*(.55+.45*luzCeu),a);return;}
        if(v>1.5){float a=1.-smoothstep(.2,1.,r);if(a*l.a<.01)discard;gl_FragColor=vec4(l.rgb*(1.+a),a*(2.-v)*2.);return;}
        float a=1.-smoothstep(.86,.90,r);a*=smoothstep(v-.05,v+.02,length(q-vec2(.18,.12))*.8+.12);if(a<.02)discard;
        vec2 e=mat2(d,s,-s,d)*q;vec3 n=vec3(e,sqrt(max(0.,1.-dot(q,q))));float t=smoothstep(-.1,.5,n.y+n.x*.4);
        gl_FragColor=vec4(l.rgb*mix(luzCeu*.95,luzSol,t*.8),a*.96);}`}));m.frustumCulled=!1,m.renderOrder=26,m.name="Poeira",e.add(m);const f=[];return{malha:m,fundo:!1,origem:null,solta(r,d,h,g,b,{brasa:w=!1,bolha:n=!1,peso:v=0,segura:z=2.2,de:A=.25}={}){f.length>=i&&f.shift();const N=new _().setHex(b,I);f.push({p:r.clone(),v:d.clone(),r:h,t:g,i:0,c:N,brasa:w,bolha:n,peso:v,segura:z,de:A,w:Math.random()*6.28,g:(Math.random()-.5)*1.4})},roda(r,d,h,g,b,w,n=.6){const v=ne(),z=ne();for(let A=0;A<d;A++){const N=(A+Math.random())/d*6.283,V=.7+.6*Math.random();v.set(Math.cos(N),0,Math.sin(N)),z.copy(v).multiplyScalar(h*V).setY(n*(1+Math.random()*2)),this.solta(v.multiplyScalar(.6*g).add(r),z,g*(.7+.6*Math.random()),b*(.7+.6*Math.random()),w)}},passo(r){let d=0;for(let n=f.length-1;n>=0;n--){const v=f[n];if(v.i+=r,v.i>=v.t){f.splice(n,1);continue}v.v.multiplyScalar(Math.exp(-r*v.segura)),v.v.y-=v.peso*r,v.p.addScaledVector(v.v,r),v.w+=v.g*r,v.bolha&&(v.p.x+=Math.sin(v.i*7+v.w)*.35*r,v.p.z+=Math.cos(v.i*6+v.w)*.35*r)}const h=this.origem,g=h?.x??0,b=h?.y??0,w=h?.z??0;for(const n of f){if(this.fundo&&!n.bolha&&n.p.y>0)continue;const v=n.i/n.t;l.setXYZW(d,n.p.x-g,n.p.y-b,n.p.z-w,n.r*(n.brasa?1-v*.6:n.de+(1-n.de)*(1-(1-v)**2.4))),p.setXYZW(d,0,0,0,n.bolha?0:n.w),c.setXYZW(d,n.c.r,n.c.g,n.c.b,n.bolha?3+v*.95:n.brasa?1.51+.48*v:Math.max(0,v*1.35-.33)),d++}if(s.instanceCount=d,m.visible=d>0,d)for(const n of[l,p,c])n.clearUpdateRanges(),n.addUpdateRange(0,4*d),n.needsUpdate=!0},limpa(){f.length=0,s.instanceCount=0}}}const{min:F,random:y}=Math;let U=null;const le=e=>{if(U?.ctx!==e){const o=e.createBuffer(1,e.sampleRate*1.5,e.sampleRate),i=o.getChannelData(0);let s=0;for(let l=0;l<i.length;l++)s=s*.02+(y()*2-1)*.98,i[l]=s;U={ctx:e,b:o}}const t=e.createBufferSource();return t.buffer=U.b,t.loop=!0,t};function u(e,t,{em:o=0,tipo:i="bandpass",de:s,ate:l=s,q:p=1,v:c,t:m,sobe:f=.01}){const r=e.currentTime+o,d=le(e),h=e.createBiquadFilter(),g=e.createGain();h.type=i,h.Q.value=p,h.frequency.setValueAtTime(s,r),h.frequency.exponentialRampToValueAtTime(l,r+m),g.gain.setValueAtTime(1e-4,r),g.gain.exponentialRampToValueAtTime(c,r+F(f,m*.5)),g.gain.exponentialRampToValueAtTime(1e-4,r+m),d.connect(h).connect(g).connect(t),d.start(r,y()),d.stop(r+m+.03)}function a(e,t,{em:o=0,tipo:i="sine",de:s,ate:l=s,v:p,t:c,sobe:m=.005}){const f=e.currentTime+o,r=e.createOscillator(),d=e.createGain();r.type=i,r.frequency.setValueAtTime(s,f),r.frequency.exponentialRampToValueAtTime(l,f+c),d.gain.setValueAtTime(1e-4,f),d.gain.exponentialRampToValueAtTime(p,f+m),d.gain.exponentialRampToValueAtTime(1e-4,f+c),r.connect(d).connect(t),r.start(f),r.stop(f+c+.03)}const Te={toque:(e,t)=>a(e,t,{tipo:"triangle",de:760,ate:980,v:.1,t:.07}),entra:(e,t)=>{u(e,t,{de:2600,ate:500,v:.16,t:.5,sobe:.05}),a(e,t,{de:140,ate:70,v:.25,t:.22,em:.38}),[520,660,880].forEach((o,i)=>a(e,t,{tipo:"triangle",de:o,v:.07,t:.16,em:.55+i*.09}))},sai:(e,t)=>{u(e,t,{de:500,ate:2600,v:.16,t:.45,sobe:.05}),a(e,t,{de:90,ate:60,v:.2,t:.2})},liga:(e,t)=>{a(e,t,{tipo:"sawtooth",de:38,ate:150,v:.07,t:1.5,sobe:.4}),u(e,t,{tipo:"lowpass",de:90,ate:1400,v:.3,t:1.7,sobe:.9})},pousou:(e,t)=>{a(e,t,{de:95,ate:34,v:.7,t:.5}),u(e,t,{tipo:"lowpass",de:500,ate:70,v:.5,t:.55}),u(e,t,{de:3400,ate:1500,v:.12,t:1.1,em:.25,sobe:.05}),a(e,t,{de:210,ate:150,v:.12,t:.1,em:.12})},tranco:(e,t)=>{a(e,t,{de:80,ate:32,v:.55,t:.35}),u(e,t,{tipo:"lowpass",de:420,ate:80,v:.4,t:.35})},carga:(e,t)=>{a(e,t,{tipo:"sawtooth",de:70,ate:900,v:.06,t:1.3,sobe:.9}),u(e,t,{de:300,ate:5200,q:2,v:.18,t:1.35,sobe:1.1})},pulso:(e,t)=>{a(e,t,{de:900,ate:42,v:.35,t:.7}),u(e,t,{tipo:"lowpass",de:6e3,ate:160,v:.5,t:.9})},laser:(e,t)=>{a(e,t,{tipo:"square",de:1500,ate:240,v:.05,t:.13}),u(e,t,{de:3600,ate:900,v:.06,t:.07})},laserMau:(e,t)=>{a(e,t,{tipo:"sawtooth",de:820,ate:150,v:.05,t:.18})},acerto:(e,t)=>{u(e,t,{de:1500,ate:320,v:.22,t:.12}),a(e,t,{de:260,ate:110,v:.18,t:.1})},dano:(e,t)=>{a(e,t,{tipo:"sawtooth",de:190,ate:60,v:.14,t:.3}),u(e,t,{tipo:"lowpass",de:900,ate:120,v:.4,t:.3})},estouro:(e,t)=>{a(e,t,{de:130,ate:28,v:.6,t:.7}),u(e,t,{tipo:"lowpass",de:2600,ate:70,v:.65,t:.9}),u(e,t,{de:900,ate:200,v:.2,t:.5,em:.08})},quebra:(e,t)=>{for(let o=0;o<4;o++)a(e,t,{tipo:"triangle",de:1300+y()*1800,ate:700+y()*500,v:.07,t:.18+y()*.2,em:o*.03});u(e,t,{de:3200,ate:700,v:.25,t:.25})},pega:(e,t)=>[880,1175,1568].forEach((o,i)=>a(e,t,{tipo:"triangle",de:o,v:.1,t:.22,em:i*.06})),passo:(e,t)=>[660,880].forEach((o,i)=>a(e,t,{tipo:"triangle",de:o,v:.1,t:.25,em:i*.1})),venceu:(e,t)=>[523,659,784,1047,784,1047].forEach((o,i)=>{a(e,t,{tipo:"square",de:o,v:.045,t:.28,em:i*.12}),a(e,t,{tipo:"triangle",de:o*2,v:.05,t:.3,em:i*.12})}),teleporte:(e,t)=>{a(e,t,{de:180,ate:1900,v:.16,t:.7,sobe:.3}),a(e,t,{de:2400,ate:300,v:.1,t:.6,em:.55}),u(e,t,{de:600,ate:6e3,q:3,v:.2,t:.8,sobe:.5})},alerta:(e,t)=>[0,.22].forEach(o=>a(e,t,{tipo:"square",de:740,ate:560,v:.06,t:.17,em:o})),radio:(e,t)=>{u(e,t,{de:2200,q:3,v:.06,t:.1}),a(e,t,{tipo:"square",de:1250,v:.02,t:.05,em:.09})},bip:(e,t)=>a(e,t,{tipo:"triangle",de:1320,v:.05,t:.06}),bolha:(e,t)=>{for(let o=0;o<4;o++)a(e,t,{de:300+y()*300,ate:900+y()*500,v:.07,t:.09,em:o*.07+y()*.03})},transforma:(e,t)=>{for(let o=0;o<9;o++){const i=o*.125+y()*.03;a(e,t,{tipo:"square",de:180+o*46,ate:320+o*70,v:.035,t:.07,em:i}),u(e,t,{de:2600-o*150,ate:900,q:3,v:.12,t:.06,em:i+.03})}a(e,t,{tipo:"sawtooth",de:70,ate:420,v:.07,t:1.1,sobe:.5}),a(e,t,{de:120,ate:44,v:.5,t:.4,em:1.12}),u(e,t,{tipo:"lowpass",de:900,ate:90,v:.45,t:.4,em:1.12})},fonfon:(e,t)=>{for(const o of[0,.26])for(const i of[392,494])a(e,t,{tipo:"sawtooth",de:i,v:.055,t:.2,em:o,sobe:.02})},bemtevi:(e,t)=>{a(e,t,{de:2100,ate:2700,v:.1,t:.1}),a(e,t,{de:2900,ate:2600,v:.09,t:.1,em:.15}),a(e,t,{de:2300,ate:3300,v:.11,t:.2,em:.3})},apito:(e,t)=>{for(const o of[233,311])a(e,t,{tipo:"sawtooth",de:o,v:.06,t:.7,sobe:.05})},pulo:(e,t)=>{a(e,t,{de:170,ate:520,v:.16,t:.22}),u(e,t,{de:900,ate:3200,v:.16,t:.25,sobe:.03})},pisada:(e,t)=>{a(e,t,{de:88,ate:40,v:.34,t:.16}),u(e,t,{tipo:"lowpass",de:340,ate:80,v:.22,t:.14}),a(e,t,{tipo:"square",de:520,ate:300,v:.012,t:.05,em:.03})},pisao:(e,t)=>{a(e,t,{de:110,ate:26,v:.75,t:.55}),u(e,t,{tipo:"lowpass",de:900,ate:60,v:.6,t:.6})},vupt:(e,t)=>u(e,t,{de:500,ate:2600,q:1.6,v:.26,t:.2,sobe:.06}),pancadao:(e,t)=>{a(e,t,{de:150,ate:36,v:.6,t:.3}),u(e,t,{de:2200,ate:240,v:.42,t:.2}),a(e,t,{tipo:"square",de:900,ate:260,v:.05,t:.12})},guincho:(e,t)=>{const o=900+y()*700;a(e,t,{de:o,ate:o*1.7,v:.06,t:.09}),a(e,t,{de:o*1.5,ate:o*.8,v:.05,t:.12,em:.09})},carinho:(e,t)=>{const o=420+y()*160;a(e,t,{tipo:"triangle",de:o,ate:o*1.35,v:.1,t:.16}),a(e,t,{tipo:"triangle",de:o*1.35,ate:o*1.1,v:.1,t:.22,em:.17}),[988,1319].forEach((i,s)=>a(e,t,{de:i,v:.05,t:.22,em:.34+s*.08}))},risada:(e,t)=>{for(let o=0;o<5;o++){const i=(980-o*52)*(1+.03*y());a(e,t,{tipo:"triangle",de:i*1.22,ate:i,v:.085,t:.085,em:o*.115}),a(e,t,{de:i*2.4,ate:i*2,v:.022,t:.07,em:o*.115})}},descobre:(e,t)=>[659,784,988,1319].forEach((o,i)=>{a(e,t,{tipo:"triangle",de:o,v:.1,t:.32,em:i*.09}),a(e,t,{de:o*2,v:.03,t:.3,em:i*.09+.03})}),golfinho:(e,t)=>{for(let o=0;o<6;o++)a(e,t,{tipo:"triangle",de:1400+o*160,ate:2300-o*110,v:.07,t:.09,em:o*.085});a(e,t,{tipo:"triangle",de:900,ate:1900,v:.08,t:.22,em:.55})},nhac:(e,t)=>{u(e,t,{tipo:"highpass",de:1800,ate:600,v:.16,t:.07}),a(e,t,{de:220,ate:90,v:.2,t:.1,em:.05})},incha:(e,t)=>{a(e,t,{de:140,ate:520,v:.12,t:.55}),u(e,t,{de:300,ate:1400,v:.12,t:.5,sobe:.3})},peido:(e,t)=>{for(let o=0;o<9;o++)a(e,t,{de:190-o*9+y()*40,ate:120-o*5,v:.1,t:.07,em:o*.075})},choque:(e,t)=>{for(let o=0;o<7;o++)u(e,t,{tipo:"highpass",de:3e3+y()*3e3,ate:1200,v:.2,t:.05,em:o*.045});a(e,t,{de:90,ate:60,v:.2,t:.4})},tinta:(e,t)=>{u(e,t,{tipo:"lowpass",de:900,ate:200,v:.24,t:.16}),a(e,t,{de:300,ate:110,v:.1,t:.14})},mergulha:(e,t)=>{u(e,t,{tipo:"lowpass",de:2600,ate:140,v:.42,t:.8,sobe:.02});for(let o=0;o<7;o++)a(e,t,{de:260+y()*260,ate:760+y()*500,v:.05,t:.1,em:.12+o*.08+y()*.04})},emerge:(e,t)=>{u(e,t,{de:500,ate:3600,v:.24,t:.45,sobe:.08}),u(e,t,{de:3800,ate:1500,v:.1,t:.6,em:.25})},torpedo:(e,t)=>{u(e,t,{tipo:"lowpass",de:300,ate:2200,v:.36,t:.4,sobe:.05}),a(e,t,{de:120,ate:420,v:.14,t:.35});for(let o=0;o<4;o++)a(e,t,{de:400+y()*300,ate:1e3,v:.04,t:.08,em:.1+o*.06})},mergulho:(e,t)=>{u(e,t,{tipo:"lowpass",de:3e3,ate:120,v:.5,t:1.1,sobe:.03}),a(e,t,{de:90,ate:30,v:.4,t:.6}),u(e,t,{de:2600,ate:900,v:.12,t:.9,em:.2,sobe:.1})},pingo:(e,t)=>{u(e,t,{de:2400,ate:900,q:2,v:.05,t:.1}),a(e,t,{de:500,ate:1100,v:.03,t:.07})},papel:(e,t)=>{for(let o=0;o<5;o++)u(e,t,{tipo:"highpass",de:2600+y()*1800,ate:1600,v:.13,t:.05,em:o*.042});u(e,t,{de:1900,ate:3400,q:1.4,v:.14,t:.24,sobe:.05})},zurro:(e,t)=>{const o=.92+y()*.16;for(let i=0;i<3;i++){const s=i*.52;a(e,t,{tipo:"sawtooth",de:560*o,ate:720*o,v:.075,t:.22,em:s,sobe:.05}),u(e,t,{de:1200,ate:1700,q:2,v:.06,t:.2,em:s}),a(e,t,{tipo:"sawtooth",de:250*o,ate:190*o,v:.1,t:.26,em:s+.24,sobe:.03})}},ventania:(e,t)=>{u(e,t,{de:300,ate:900,q:.8,v:.15,t:3.2,sobe:1.4}),u(e,t,{tipo:"highpass",de:1500,ate:2300,v:.02,t:3,em:.4,sobe:1.2}),a(e,t,{de:180,ate:330,v:.03,t:2.6,em:.3,sobe:1})},buzinha:(e,t)=>{for(const o of[0,.16])for(const i of[622,784])a(e,t,{tipo:"square",de:i,v:.035,t:.12,em:o,sobe:.01})}};function Fe(e=()=>{}){let t=null,o=0;function i(c,m){const f=()=>{const q=c.createGain();return q.gain.value=0,q.connect(m),q},r=(q,D,k=.7)=>{const E=c.createBiquadFilter();return E.type=q,E.frequency.value=D,E.Q.value=k,E},d=(q,D)=>{const k=c.createOscillator();return k.type=q,k.frequency.value=D,k.start(),k},h=()=>{const q=le(c);return q.start(0,y()),q},g=f(),b=r("lowpass",300,1.2),w=d("sawtooth",48),n=d("sawtooth",72.5),v=d("triangle",24);for(const q of[w,n,v])q.connect(b);b.connect(g);const z=f(),A=r("lowpass",500);h().connect(A).connect(z);const N=f(),V=r("bandpass",260,.6);h().connect(V).connect(N);const H=f(),X=r("lowpass",75,1);h().connect(X).connect(H);const Y=f(),Z=r("bandpass",900,.5);h().connect(Z).connect(Y);const K=f(),Q=r("lowpass",700),ce=[0,1,2,3].map(q=>{const D=d(q&1?"triangle":"sine",110),k=c.createGain();return k.gain.value=.25,D.detune.value=(q-1.5)*5,D.connect(k).connect(Q),D});return Q.connect(K),{ac:c,out:m,motor:g,fm:b,o1:w,o2:n,o3:v,jato:z,fj:A,ronco:N,fr:V,grave:H,fg:X,vento:Y,fv:Z,coro:K,vozes:ce,ac0:0}}const s=[[110,164.8,220,277.2],[98,146.8,220,246.9],[87.3,130.8,196,261.6],[98,146.8,196,293.7]];let l=0,p=-1;return{toca(c,...m){const f=Te[c];f&&e((r,d)=>f(r,d,...m))},passo(c,{gas:m=0,v:f=0,calor:r=0,tremor:d=0,vento:h=0,vazio:g=0,vivo:b=1}={}){if(!t&&(o-=c,o<=0&&(o=.5,e((z,A)=>{t=i(z,A)})),!t))return;const w=t.ac.currentTime,n=(z,A,N=.09)=>z.setTargetAtTime(A,w,N);l+=c,n(t.motor.gain,b*(.05+.07*m)),n(t.fm.frequency,180+520*m+260*f),n(t.o1.frequency,44+34*m+22*f),n(t.o2.frequency,66.5+52*m+33*f),n(t.o3.frequency,22+17*m),n(t.jato.gain,b*(.012+.1*m)),n(t.fj.frequency,260+1500*m*m+500*f),n(t.ronco.gain,b*F(1,r)*.62,.05),n(t.fr.frequency,170+360*r+60*Math.sin(l*13)*r),n(t.grave.gain,F(1.4,d*1.5),.04),n(t.vento.gain,h*.05),n(t.fv.frequency,500+1300*h);const v=Math.floor(l/9)%s.length;v!==p&&(p=v,t.vozes.forEach((z,A)=>z.frequency.setTargetAtTime(s[v][A],w,1.6))),n(t.coro.gain,g*.02,1.2)},lugar(c,m){L.passo(e,c,m)},get soam(){return L.soam},cala(){if(L.passo(e,{},1),t){const c=t.ac.currentTime;for(const m of[t.motor,t.jato,t.ronco,t.grave,t.vento,t.coro])m.gain.setTargetAtTime(0,c,.08)}}}}function Be(){let e=null,t=null,o=!0;try{o=localStorage.getItem("swing-sound")!=="off"}catch{}const i=()=>{if(e){e.state==="suspended"&&e.resume().catch(()=>{});return}const s=globalThis.AudioContext??globalThis.webkitAudioContext;if(!s)return;e=new s;const l=e.createDynamicsCompressor();l.threshold.value=-12,l.connect(e.destination),t=e.createGain(),t.gain.value=o?.8:0,t.connect(l)};for(const s of["pointerdown","keydown","touchend"])addEventListener(s,i,{capture:!0});return document.addEventListener("visibilitychange",()=>{e&&(document.hidden?e.suspend():e.resume()).catch(()=>{})}),{toca(s){e?.state==="running"&&s(e,t)},get on(){return o},muda(s=!o){o=s,t&&(t.gain.value=s?.8:0);try{localStorage.setItem("swing-sound",s?"on":"off")}catch{}return s}}}export{ke as C,De as L,Le as N,Ae as P,Se as a,Ve as b,Be as c,Re as e,Ee as l,Ue as p,Fe as s,Ge as t};
