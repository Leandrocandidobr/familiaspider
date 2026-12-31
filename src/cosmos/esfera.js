// A world seen from outside, or from high in its own air: every line of
// sight is met with the ball by sums, so that it is round and whole at any
// distance, with its map (mapa.js) painted on it, its seas, its clouds and the
// air round it. The nearest world fills the picture; the others are drawn on a
// sheet no larger than they look.
//
// Lengths here are in the world's own radii.
import * as T from 'three'

const V=(...a)=>new T.Vector3(...a),cor=h=>{const c=new T.Color().setHex(h,T.LinearSRGBColorSpace);return V(c.r,c.g,c.b)}

// The air of a world, for all that is seen through it (the land and the
// things on it use the same: tinta.js). `s`: how far up a line of sight goes, `c`: how near
// it passes the sun, `dia`: how high the sun stands, all as sines.
export const AR=/* glsl */`
uniform vec3 arCor,arAlto;uniform vec4 ar;
vec3 corDoAr(float s,float c,float dia){
  float noite=smoothstep(.10,-.20,dia),poente=smoothstep(.34,.02,dia)*smoothstep(-.30,-.04,dia);
  vec3 k=mix(arCor,arAlto,smoothstep(-.02,.50,s));
  k=mix(k,k*vec3(1.10,.72,.62)+vec3(.30,.08,.02),poente*(1.-smoothstep(.0,.55,s))*(.40+.60*max(c,0.)));
  float g=max(c,0.),g8=g*g;g8*=g8;g8*=g8;
  return k*mix(vec3(1.),vec3(.055,.065,.14),noite)+vec3(1.,.86,.62)*(g8*.16+g8*g8*g8*g8*.30)*(1.-noite);
}
`
export const PALETA=/* glsl */`
uniform vec3 pal[8];uniform vec4 lim;
// What colour the ground is: how high (h), of which kind (b), how steep (e);
// n, a little chance, -.5 to .5.
vec3 chaoDe(float h,float b,float e,float n){
  float q=h+n*.05,u=smoothstep(lim.x,lim.y,q),v=smoothstep(lim.z,lim.w,q);
  vec3 a=mix(mix(pal[0],pal[1],u),pal[2],v),c=mix(mix(pal[3],pal[4],u),pal[5],v);
  return mix(mix(a,c,smoothstep(.40,.60,b+n*.30)),pal[6],smoothstep(.30,.62,e+n*.16));
}
`
const vert=/* glsl */`
uniform vec3 cen,lado,topo;uniform float cheio;uniform vec2 tela,meia;varying vec3 vr;
void main(){
  if(cheio>.5){vr=vec3(position.xy*tela,-1.);gl_Position=vec4(position.xy,0.,1.);return;}
  vr=cen+lado*position.x*meia.x+topo*position.y*meia.x;gl_Position=projectionMatrix*vec4(vr*50.,1.);
}`
const frag=/* glsl */`
uniform vec3 cen,sol;uniform mat3 M;uniform float alto,time,mar,cobreN,perto,feixe;uniform sampler2D foto,nuvens,grao;uniform vec3 agua[2],nuvemCor;uniform vec2 nuvemD;varying vec3 vr;
${AR}${PALETA}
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
}`

let folha=null
export function esfera(m,comum){
  const def={};if(m.nuvens)def.NUVENS=1;if(m.cara==='fogo')def.ACESO=1
  const nada=comum.nada,uni={...comum.u,cen:{value:V(0,0,-1)},lado:{value:V(1,0,0)},topo:{value:V(0,1,0)},cheio:{value:0},meia:{value:new T.Vector2(1,1)},sol:{value:V(0,1,0)},M:{value:new T.Matrix3()},alto:{value:9},mar:{value:m.mar??-1},cobreN:{value:m.nuvens?.q??.5},perto:{value:0},feixe:{value:0},foto:{value:nada},
    pal:{value:m.pal.map(cor)},lim:{value:new T.Vector4(...m.lim)},agua:{value:(m.agua??[0,0]).map(cor)},nuvemCor:{value:cor(m.nuvens?.cor??0xffffff)},nuvemD:{value:new T.Vector2((m.sem*.381)%1,m.sem%2?1:-1)},arCor:{value:cor(m.ar?.cor??0)},arAlto:{value:cor(m.ar?.alto??0)},ar:{value:new T.Vector4(m.ar?.forca??0,m.ar?.espessura??.04,.34,0)}}
  folha??=new T.PlaneGeometry(2,2)
  const o=new T.Mesh(folha,new T.ShaderMaterial({name:'Mundo',defines:def,transparent:true,depthTest:false,depthWrite:false,uniforms:uni,vertexShader:vert,fragmentShader:frag,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}))
  o.frustumCulled=false;o.name=m.nome
  const c=V(),u=V(),l=V()
  return {malha:o,uni,
    // `rel`: from the eye to its middle, metres; `q`: how the view is turned (camera to space).
    poe(rel,m3,solC,camInv,cheio){
      const d=rel.length();c.copy(rel).divideScalar(d).applyMatrix3(camInv);uni.cen.value.copy(c);uni.alto.value=Math.max(1e-7,d/m.R-1);uni.M.value.copy(m3);uni.sol.value.copy(solC);uni.cheio.value=cheio?1:0
      if(!cheio){const s=Math.min(.9999,m.R/d),t=Math.tan(Math.min(1.35,Math.asin(s)*(1+(m.ar?m.ar.espessura*2.2:.0))+.004));u.set(0,1,0);if(Math.abs(c.y)>.9)u.set(1,0,0);l.crossVectors(c,u).normalize();u.crossVectors(l,c);uni.lado.value.copy(l);uni.topo.value.copy(u);uni.meia.value.set(t,t);o.visible=c.z<.75||s>.5}else o.visible=true
    },
    pinta(tex){uni.foto.value=tex}}
}

// The ring some of them have: bands of ice and dust, thin, with the world's shade on it.
export function anel(m,comum){
  const {de,ate,cor:k}=m.anel,g=new T.RingGeometry(de,ate,128,1);g.rotateX(-Math.PI/2)
  const u={...comum.u,de:{value:de},ate:{value:ate},cores:{value:k.map(cor)},solM:{value:V(0,1,0)},olhoM:{value:V(0,0,9)}}
  const o=new T.Mesh(g,new T.ShaderMaterial({name:'Anel',side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,uniforms:u,
    vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float de,ate;uniform vec3 cores[3],solM,olhoM;varying vec3 p;float h(float x){return fract(sin(x*127.1)*43758.5453);}float n(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
      void main(){
        // Not where the ball stands before it.
        vec3 D=p-olhoM;float L=length(D);D/=L;float bb=dot(olhoM,D),cc=dot(olhoM,olhoM)-1.,qq=bb*bb-cc;if(qq>0.&&-bb-sqrt(qq)>0.&&-bb-sqrt(qq)<L)discard;
        float r=length(p.xz),x=(r-de)/(ate-de),a=(n(x*13.)*.55+n(x*41.)*.30+n(x*120.)*.15);a=smoothstep(.28,.72,a)*smoothstep(0.,.05,x)*smoothstep(1.,.88,x);
        vec3 c=mix(mix(cores[0],cores[1],smoothstep(.0,.5,x+n(x*9.)*.2)),cores[2],smoothstep(.5,1.,x));
        // In the shade of the ball.
        float b=dot(p,solM),s=length(p-solM*b);float sombra=b<0.?smoothstep(.96,1.04,s):1.;c*=mix(.10,1.,sombra);
        gl_FragColor=vec4(c,a*.86);}`}))
  o.frustumCulled=false;o.name='Anel de '+m.nome;return {malha:o,uni:u}
}
