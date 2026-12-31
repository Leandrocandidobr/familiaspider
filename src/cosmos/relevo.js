// The land of a world, once somebody is near it: hills out of its map
// (mapa.js) and, over them, all that is too small to be seen from space. It is
// drawn on sheets one round the other, each with squares twice as wide as the
// one within, that go with the eye; and it is stood on where it is drawn.
import * as T from 'three'
import {n2,fbm2,crista2,crateras2,sorte,SORTE} from './ruido.js'
import {CURVA,LUZ,cor} from './tinta.js'
import {PALETA} from './esfera.js'
import {prepare} from '../game/motion/geometry.js'

const V=(...a)=>new T.Vector3(...a),{floor,round,max,min,abs,hypot,sqrt,sin,cos,atan2}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}

// Ranges of mountains with valleys between, `e` metres from one to the next and
// `a` high, in some parts and not in others (`q`: how much of it, -1 to 1); none
// where the sheet begins, which is where people live (index.js, ancoraDe).
export function serra(x,z,s,e,a,q=0,perto=420,longe=1900){
  const d=hypot(x,z);if(d<perto)return 0;const w=e*3.1,m=passo(-.16,.26,n2(x/w,z/w,s+60)*.7+n2(x/(w*.41),z/(w*.41),s+61)*.3+q)*passo(perto,longe,d);if(m<=0)return 0
  // (Turned and bent, that nothing of the grid it is made on is to be seen.)
  const k=n2(z/(e*.8),x/(e*.8),s+62)*.30,u=x/e+k,v=z/e-k,c=crista2(u*.86-v*.51,u*.51+v*.86,s+70,5);return m*c**1.45*a
}
// The spot turned and pushed about by things `e` metres wide: for what is made on
// a grid not to look it.
const dobra=(x,z,s,e)=>{const g=n2(z/e,x/e,s+63)*e*.25;return [x*.83-z*.56+g,x*.56+z*.83-g*.7]}
// Round hills, `e` metres from one to the next and `a` high, with level ground
// between them to walk on; from a stone's throw off where people live.
function morros(x,z,s,e,a,q=0,perto=84,longe=330){
  const d=hypot(x,z);if(d<perto)return 0;const k=n2(z/(e*1.7),x/(e*1.7),s+84)*.5,u=x/e+k,v=z/e-k,X=u*.8-v*.6,Z=u*.6+v*.8
  const h=n2(X,Z,s+86)*.64+n2(X*2.1+5,Z*2.1,s+87)*.27+n2(x/(e*2.7),z/(e*2.7),s+85)*.38+q+.08;return h<=0?0:a*h*h/(h+.20)*passo(perto,longe,d)
}
// Tables of rock with steep sides, in two steps, one at most to a square of `e` metres.
export function mesas(x,z,s,e,a,quantas=.55,perto=150){
  let y=0;const i0=floor(x/e-.5),j0=floor(z/e-.5);for(let j=j0;j<j0+2;j++)for(let i=i0;i<i0+2;i++){
    if(sorte(i,j,s+90)>quantas)continue;const X=(i+.28+.44*sorte(i,j,s+91))*e,Z=(j+.28+.44*sorte(i,j,s+92))*e,R=e*(.12+.17*sorte(i,j,s+93));if(hypot(X,Z)<R+perto)continue
    const w=atan2(z-Z,x-X),r=hypot(x-X,z-Z)/(R*(1+.16*sin(w*3+i)+.09*sin(w*7+j*2)+.10*n2(x/70,z/70,s+94)));if(r>1.5)continue
    y=max(y,a*(.55+.45*sorte(i,j,s+95))*(.12*passo(1.5,1.02,r)+.42*passo(1.04,.96,r)+.46*passo(.80,.71,r)))
  }
  return y
}
// Cones that spat fire once, with a bowl at the top.
function vulcoes(x,z,s,e,a,quantos=.6){
  let y=0;const i0=floor(x/e-.5),j0=floor(z/e-.5);for(let j=j0;j<j0+2;j++)for(let i=i0;i<i0+2;i++){
    if(sorte(i,j,s+96)>quantos)continue;const X=(i+.3+.4*sorte(i,j,s+97))*e,Z=(j+.3+.4*sorte(i,j,s+98))*e,R=e*(.24+.16*sorte(i,j,s+99));if(hypot(X,Z)<R+260)continue
    const r=hypot(x-X,z-Z)/R;if(r>1)continue;const c=(1-r)**1.9;y=max(y,a*(R/(e*.4))*(c-max(0,.72-r*6.4)*.34)*(1+.10*n2(x/90,z/90,s+100)))
  }
  return y
}
// A gorge that winds along, `a` deep, with a flat floor.
function vale(x,z,s,e,a,perto=300,longe=1100){
  const d=hypot(x,z);if(d<perto)return 0;const w=n2(x/(e*.42),z/(e*.42),s+81)*.16+n2(x/(e*.13),z/(e*.13),s+82)*.035,r=1-abs(n2(x/e+w,z/e-w,s+80));return r<.90?0:-a*passo(.90,.968,r)*passo(perto,longe,d)
}
// What is too small for the map, by the kind of its face: metres, for a spot
// of the sheet. `h`: the map's height there, `k`: what kind of ground (0 to 1).
export const FINO={
  lua:(x,z,h,k,s)=>serra(x,z,s,2700,1500,-.02,700,3000)+morros(x,z,s,520,64,-.04,120,520)+vale(x,z,s,5200,190)+fbm2(x/1500,z/1500,s,4)*70+crateras2(x/9000,z/9000,s+5,.8)*3300+crateras2(x/3300,z/3300,s+8,.75)*1300+crateras2(x/1400,z/1400,s+11)*620+crateras2(x/420,z/420,s+21)*180+crateras2(x/120,z/120,s+31,.72)*52+crateras2(x/41,z/41,s+41,.60)*17+fbm2(x/46,z/46,s+51,3)*1.5,
  // (Hills come nearer to the water than mountains do.)
  vivo:(x,z,h,k,s,mar)=>{const t=passo(mar+.0004,mar+.006,h),b=passo(mar-.0006,mar+.0022,h),g=dobra(x,z,s,1700),m=crista2(g[0]/2300,g[1]/2300,s,5);let y=(m*m*250+serra(x,z,s,2000,1350,.34)+vale(x,z,s,4200,120)+fbm2(x/420,z/420,s+9,4)*26)*t+(morros(x,z,s,300,118,.10)+fbm2(x/60,z/60,s+19,3)*2.4)*b;
    // Shelves, as cut by hand.
    const e=26,q=y/e,f=floor(q),r=q-f;y=y+((f+passo(.25,.75,r))*e-y)*.62*t*passo(.45,.62,k+.2*n2(x/900,z/900,s+3));return y},
  mar:(x,z,h,k,s,mar)=>{const t=passo(mar-.004,mar+.022,h),b=passo(mar-.001,mar+.004,h),g=dobra(x,z,s,900);return (crista2(g[0]/900,g[1]/900,s,5)**1.6*210+serra(x,z,s,1500,820,.14,260,1200)+fbm2(x/210,z/210,s+9,4)*16)*t+morros(x,z,s,250,96,.06)*b+fbm2(x/50,z/50,s+19,3)*1.8},
  areia:(x,z,h,k,s)=>{const w=fbm2(x/3000,z/3000,s+4,3),a=n2(x/760+w*2,z/2300,s),d=1-abs(n2(x/210+z/520+w*3,z/900-x/1900,s+6)),f=1-abs(n2(x/46+z/130+w*9,z/210,s+7)),alta=passo(.12,.20,fbm2(x/1500,z/1500,s+12,3))*passo(.45,.60,h),me=mesas(x,z,s,760,205),livre=(1-alta)*(1-passo(4,30,me));return serra(x,z,s,2600,1250,.08,700,2500)+vale(x,z,s,3600,230)+a*36+(d*d*d*30+f*f*3)*livre+alta*(120+fbm2(x/90,z/90,s+14,3)*9)+me},
  gelo:(x,z,h,k,s)=>{const g=dobra(x,z,s,1100),c=crista2(g[0]/1300,g[1]/1300,s,4),u=n2(x/330,z/330,s+12)*.55,r=1-abs(n2(g[0]/620+u,g[1]/620-u,s+8));return c*c*170+serra(x,z,s,1900,1400,.30)+morros(x,z,s,340,92,.02)+fbm2(x/300,z/300,s+9,3)*14-passo(.945,.988,r)*40*passo(60,170,hypot(x,z))+fbm2(x/40,z/40,s+19,2)*1.1},
  fogo:(x,z,h,k,s)=>{const g=dobra(x,z,s,1300),c=crista2(g[0]/1500,g[1]/1500,s,5),r=1-abs(fbm2(x/640,z/640,s+8,2));return c*c*220+serra(x,z,s,2200,1000,.05)+vulcoes(x,z,s,2600,620)+morros(x,z,s,310,74,-.02)+fbm2(x/260,z/260,s+9,4)*20-passo(.90,.97,r)*24+fbm2(x/36,z/36,s+19,3)*1.8}
}
// Where nothing grows: round the places people live in (floresta.js, relva.js).
export const CLAREIRAS=10
// How thick the wood is about a spot, 0 to 1; the same sum here and on the card.
export const mataEm=(x,z,s,onda,q)=>clamp((n2(x/onda,z/onda,s+200)*.62+n2(x/(onda*.31),z/(onda*.31),s+201)*.30+q)*3.2+.5,0,1)
export const MATA=/* glsl */`uniform vec4 mata;float mataEm(vec2 w){return clamp((n2(w/mata.x,int(mata.z)+200)*.62+n2(w/(mata.x*.31),int(mata.z)+201)*.30+mata.y)*3.2+.5,0.,1.);}
`
// How many metres the whole of the map's height is.
export const ALTURA={lua:15000,vivo:6500,mar:5200,areia:7000,gelo:6000,fogo:7000}

export function relevo(renderer,u,{low,leve,sombra}){
  const N=leve?32:48,S0=leve?3:2,NIVEIS=leve?11:12,B=N+3,grupo=new T.Group(),niveis=[];grupo.name='Relevo';grupo.visible=false
  // One sheet's squares: the corners told by their row and place alone; in its middle, where the finer one always lies, there are none.
  const quadros=oco=>{const g=new T.BufferGeometry(),p=new Float32Array(3*(N+1)**2),I=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)p.set([i,0,j],3*(j*(N+1)+i))
    const r=oco?N/4-2:0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(oco&&i>=N/2-r&&i<N/2+r&&j>=N/2-r&&j<N/2+r)continue;const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,c,b,b,c,d)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(I);g.boundingSphere=new T.Sphere(V(),1e9);return g}
  const cheia=quadros(false),oca=quadros(true),um=v=>({value:v}),nada=new T.DataTexture(new Uint8Array([128,128,128,128]),1,1);nada.needsUpdate=true
  const todas=new Float32Array(B*B*NIVEIS),alturas=new T.DataArrayTexture(todas,B,B,NIVEIS);alturas.format=T.RedFormat;alturas.type=T.FloatType;alturas.minFilter=alturas.magFilter=T.NearestFilter;alturas.generateMipmaps=false;alturas.unpackAlignment=4;alturas.needsUpdate=true
  const comum={...u,alturas:um(alturas),folhas:um(Array.from({length:NIVEIS},()=>new T.Vector4())),mata:um(new T.Vector4(300,0,0,0)),mataY:um(new T.Vector4(2,300,.8,900)),mataC:um(V(.3,.5,.3)),neve:um(new T.Vector2(0,0)),neveC:um(V(1,1,1)),clareiras:um(Array.from({length:CLAREIRAS},()=>V(0,0,-1))),foto:um(nada),grao:um(nada),pal:um(Array.from({length:8},()=>V())),lim:um(new T.Vector4()),agua:um([V(),V()]),ancoraP:um(V(0,1,0)),lesteP:um(V(1,0,0)),sulP:um(V(0,0,1)),raio:um(1),nivelMar:um(-1e6),temMar:um(0),escalaH:um(new T.Vector2(1,0)),tom:um(1)}
  // A grain that keeps its size in the picture: twice as coarse each time it is
  // twice as far (t: its size in metres, for what is nearer than `perto`).
  const GRAO=/* glsl */`
    float gr(vec2 q,vec2 dx,vec2 dy,float D,float t,float perto){float o=max(0.,log2(D/perto)),i=floor(o),k=1./(t*exp2(i));
      float a=textureGrad(grao,q*k,dx*k,dy*k).r;
      #ifndef LEVE
      k*=.5;a=mix(a,textureGrad(grao,q*k,dx*k,dy*k).r,smoothstep(0.,1.,o-i));
      #endif
      return a;}`
  const cab=/* glsl */`
    uniform highp sampler2DArray alturas;uniform int camada;uniform vec3 origem;uniform vec4 furo;uniform vec3 ancoraP,lesteP,sulP;uniform float raio;
    ${CURVA}
    float A(ivec2 p){return texelFetch(alturas,ivec3(p+1,camada),0).r;}
    varying vec3 vP,vN,vG;varying float vF;
    // The corner's height, given over to the wider sheet's by its edge.
    float alto(ivec2 p,vec2 w,out vec3 n){
      float h=A(p),s=origem.z;ivec2 m=p&1,X=ivec2(1,0),Z=ivec2(0,1);
      float hc=m.x==0&&m.y==0?h:m.x==1&&m.y==1?.5*(A(p+ivec2(-1,1))+A(p+ivec2(1,-1))):m.x==1?.5*(A(p-X)+A(p+X)):.5*(A(p-Z)+A(p+Z));
      vec2 e=abs(w-olho.xz)/(s*${(N/2-2).toFixed(1)});float k=smoothstep(.72,1.,max(e.x,e.y));
      n=vec3(A(p-X)-A(p+X),2.*s,A(p-Z)-A(p+Z));return mix(h,hc,k);
    }
    vec3 naBola(vec2 w){float d=length(w),t=d/raio;return d<1.?ancoraP:ancoraP*cos(t)+(lesteP*w.x+sulP*w.y)/d*sin(t);}`
  const vertT=cab+SORTE+MATA+`varying float vM;void main(){ivec2 p=ivec2(position.xz);vec2 w=origem.xy+position.xz*origem.z;vec3 n;float h=alto(p,w,n);vP=vec3(w.x,h,w.y);vN=n;vG=naBola(w);vF=h;vM=mata.w>0.?mataEm(w):0.;gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vP),1.);}`
  // The height of what is drawn at a spot, and how it leans (g), for whoever
  // stands on it without being told by us (floresta.js, relva.js).
  const CHAO=/* glsl */`
    uniform highp sampler2DArray alturas;uniform vec4 folhas[${NIVEIS}];
    float altoEm(int l,vec2 w,out vec2 g){
      vec4 f=folhas[l];vec2 q=(w-f.xy)/f.z,o=floor(q),a=q-o;ivec2 i=ivec2(o)+1;float h10=texelFetch(alturas,ivec3(i+ivec2(1,0),l),0).r,h01=texelFetch(alturas,ivec3(i+ivec2(0,1),l),0).r;
      if(a.x+a.y<=1.){float h=texelFetch(alturas,ivec3(i,l),0).r;g=vec2(h10-h,h01-h)/f.z;return h+(h10-h)*a.x+(h01-h)*a.y;}
      float h=texelFetch(alturas,ivec3(i+1,l),0).r;g=vec2(h-h01,h-h10)/f.z;return h+(h01-h)*(1.-a.x)+(h10-h)*(1.-a.y);}
    float chaoEm(vec2 w,out vec2 g){
      vec2 d=abs(w-olho.xz);float m=max(d.x,d.y);g=vec2(0.);
      for(int l=0;l<${NIVEIS};l++){
        if(folhas[l].w<.5)continue;float e=m/(folhas[l].z*${(N/2-2).toFixed(1)});if(e>=1.)continue;
        float h=altoEm(l,w,g),k=smoothstep(.72,1.,e);if(k>0.&&l+1<${NIVEIS}){int j=min(l+1,${NIVEIS-1});if(folhas[j].w>.5){vec2 q;h=mix(h,altoEm(j,w,q),k);}}
        return h;}
      return -1e5;}`
  const furou=`if(furo.w>0.){vec2 e=abs(vP.xz-furo.xy);if(max(e.x,e.y)<furo.z)discard;}`
  const fragT=/* glsl */`
    uniform vec4 furo,mata,mataY;uniform vec3 mataC,neveC;uniform vec2 neve;uniform sampler2D foto,grao;uniform float nivelMar,temMar,tom;uniform vec2 escalaH;varying vec3 vP,vN,vG;varying float vF,vM;
    ${LUZ}${PALETA}
    ${GRAO}
    void main(){
      ${furou}
      vec3 V=cameraPosition-vP;float D=length(V);V/=D;vec3 G=normalize(vG),N=normalize(vN);
      float lat=asin(clamp(G.y,-1.,1.)),lon=atan(G.x,G.z);vec2 uv=vec2(lon/6.2831853+.5,.5-lat/3.14159265),dx=dFdx(uv),dy=dFdy(uv);if(abs(dx.x)>.5)dx.x-=sign(dx.x);if(abs(dy.x)>.5)dy.x-=sign(dy.x);
      vec4 f=textureGrad(foto,uv,dx,dy);float tipo=f.w*1.6,longe=smoothstep(2500.,16000.,D);
      vec2 q=vP.xz,qx=dFdx(q),qy=dFdy(q);float g1=gr(q,qx,qy,D,270.,160.),g2=gr(q.yx*1.13+91.,qx.yx*1.13,qy.yx*1.13,D,33.,34.),p2=1.-smoothstep(9.,60.,D);
      float n=g1*.62+g2*.38-.5,e=1.-N.y;
      #ifndef LEVE
      // The grain leans the light a little, near by.
      float g4=.5;if(D<60.){g4=texture2D(grao,q/2.9+.13).r;float c=texture2D(grao,q/2.9+vec2(.13+.03,.13)).r,d=texture2D(grao,q/2.9+vec2(.13,.13+.03)).r;N=normalize(N+vec3(g4-c,0.,g4-d)*.62*p2);}
      #else
      float g4=.5;
      #endif
      float h=f.z+(vF-(f.z-escalaH.y)*escalaH.x)*(1./1900.);vec3 c=chaoDe(h,min(tipo,1.),e*1.9,n*1.5);c=mix(c,pal[7],smoothstep(1.02,1.5,tipo)*.6);
      if(neve.y>0.)c=mix(c,neveC,smoothstep(neve.x,neve.y,vP.y+n*150.)*(1.-smoothstep(.24,.40,e+n*.12))*(1.-longe));
      vec3 c0=c;
      if(mata.w>0.){
        // Under the trees it is darker and greener; and where they are too far off to be drawn, their tops.
        float m=vM*smoothstep(mataY.x,mataY.x+5.,vP.y)*(1.-smoothstep(mataY.y-70.,mataY.y,vP.y+n*50.))*(1.-smoothstep(mataY.z*.24,mataY.z*.38,e)),la=smoothstep(mataY.w*.55,mataY.w*.95,D);
        c=mix(c,mix(mix(c,mataC,.35)*.80,mataC*(.62+.55*smoothstep(.36,.62,g2)),la),m*mix(.60,.94,la));c0=mix(c0,c,.7);
      }
      #ifdef DUNAS
      {
        // Sand: gold, white in the north where the pools are, red about the tableland (areias.js). Lines that the wind
        // draws across it, near by. And where it is steep there is rock, in the layers it was laid down in.
        float cl=smoothstep(-172.,-262.,vP.z+n*70.)*smoothstep(500.,400.,abs(vP.x+20.))*smoothstep(-810.,-700.,vP.z),ve=smoothstep(120.,330.,vP.x+n*90.)*(1.-cl)*smoothstep(900.,760.,vP.x)*smoothstep(470.,300.,abs(vP.z)),al=smoothstep(12.,52.,vP.y);
        c=mix(pal[0],pal[1],smoothstep(.22,.74,g1*.8+g2*.2+al*.22));c=mix(c,pal[3],ve*.86);c=mix(c,pal[2],cl);c*=.955+.07*smoothstep(.25,.75,g2)+.03*(g4-.5)*p2;
        #ifndef LEVE
        float pw=1.-smoothstep(16.,58.,D);if(pw>.01){vec2 w=vec2(dot(vP.xz,vec2(.868,.497)),dot(vP.xz,vec2(-.497,.868)));float s=sin(w.x*4.6+g2*13.+sin(w.y*.55+g1*9.)*1.3);c*=1.+.075*s*pw*(1.-smoothstep(.20,.36,e));N=normalize(N+vec3(.868,0.,.497)*cos(w.x*4.6+g2*13.+sin(w.y*.55+g1*9.)*1.3)*.13*pw*(1.-smoothstep(.20,.36,e)));}
        #endif
        // (The side that falls away from the wind is smooth, and a little paler.)
        c=mix(c,c*vec3(1.05,1.02,.97)+.02,smoothstep(.07,.13,e));
        // (Far away the layers are broad ones, or they would swim.)
        float pe=smoothstep(.265,.40,e+n*.07)*(1.-cl*.8),f=vP.y*.60+n*3.4+g4*.3,lo=smoothstep(300.,950.,D),k1=.5+.5*mix(sin(f),sin(f*.19+.8),lo),k2=.5+.5*sin(f*2.7+1.3);
        vec3 r_=mix(pal[4],pal[5],smoothstep(.34,.60,k1));r_=mix(r_,pal[7],mix(smoothstep(.86,.95,k2)*.62,.10,lo));r_=mix(r_,pal[6],smoothstep(.20,.06,k1)*.70);r_*=.90+.12*smoothstep(.47,.55,g2+n*.25)+.10*smoothstep(.55,.62,g4)*p2;
        // The top of the table, and of the rocks that stand alone, is bare too, with sand blown over it.
        float to=smoothstep(26.,52.,vP.y)*ve*smoothstep(.50,.60,g2*.6+g1*.4+.06);c=mix(c,mix(pal[4],pal[5],.62+.3*n)*1.02,to*.60);
        c=mix(c,r_,pe);c0=mix(c,c0,0.);
        // Wet, by the water, and paler under it.
        float m=vP.y+n*1.1;c*=mix(vec3(.70,.66,.64),vec3(1.),smoothstep(.12,.95,m));c=mix(c,pal[2]*.98,smoothstep(.0,-.7,m)*.80);
      }
      #endif
      c*=tom;
      // Strokes of the brush: tones of the same colour, with an edge between.
      #ifndef DUNAS
      c*=.90+.12*smoothstep(.49,.53,g2+n*.25)+.08*smoothstep(.60,.64,g1+n*.2);c*=1.-.20*p2*smoothstep(.56,.62,g4);
      #endif
      #ifndef DUNAS
      if(temMar>1.5){
        // The bed of the sea: bright sand by the reef, with a crust of what lives on it; paler
        // and bluer the deeper it is; and bare rock where it is steep.
        float m=vP.y+n*16.;vec3 a=mix(pal[0],pal[1],smoothstep(-24.,-66.,m));a=mix(a,pal[2],smoothstep(-82.,-122.,m));a=mix(a,pal[3],smoothstep(.07,.13,n)*smoothstep(-74.,-22.,m)*.72);
        vec3 b=pal[6]*(.80+.34*g1);b=mix(b,pal[4],smoothstep(.56,.62,g2)*smoothstep(-80.,-20.,m)*.6);c=mix(a,b,smoothstep(.15,.30,e+n*.10));c*=.92+.12*smoothstep(.49,.53,g2+n*.25)+.07*smoothstep(.60,.64,g1+n*.2);c*=1.-.14*p2*smoothstep(.56,.62,g4);
      }else if(temMar>.5){float m=vP.y-nivelMar;c=mix(pal[0]*mix(.80,1.05,g2),c,smoothstep(2.2,9.,m+n*9.));c*=mix(nevoa.w>.5?.90:.62,1.,smoothstep(-.2,1.5,m+n*1.4));}
      #endif
      #ifdef ACESO
      float fogo=smoothstep(.40,.10,tipo);c=mix(c,c*.35,fogo);
      #endif
      vec3 r=iluminado(c,N,vP,V,0.,.80+.20*smoothstep(.30,.60,g1));
      #ifdef ACESO
      r=mix(r,pal[7]*(1.05+.25*sin(time*1.3+g2*14.)),fogo*smoothstep(.42,.60,g1*.5+g2*.5+.12*sin(time*.5+g1*6.)));
      #endif
      if(longe>.001){
        // Far off, the very picture of it that is seen from space (esfera.js).
        float dn=dot(N,sol),d=sol.y,l=.17+.35*smoothstep(-.10,.10,dn)+.28*smoothstep(.20,.42,dn)+.20*smoothstep(.52,.74,dn);l=max(l*smoothstep(-.18,.10,d),.05);
        r=mix(r,mix(c0*(1.+n*.16)*vec3(.17,.20,.42),c0*(1.+n*.16),l)*(.55+.60*l)*tom,longe);
      }
      gl_FragColor=vec4(max(aoLonge(r,vP),vec3(0.)),1.);
    }`
  const vertA=cab+`uniform float nivelMar;uniform float time;varying float vO;void main(){ivec2 p=ivec2(position.xz);vec2 w=origem.xy+position.xz*origem.z;vec3 n;float h=alto(p,w,n);vF=nivelMar-h;vG=naBola(w);vN=vec3(0.,1.,0.);float d=length(w-olho.xz);vO=0.;if(d<420.&&origem.z<9.){float k=(1.-smoothstep(140.,420.,d))*smoothstep(.0,3.,vF);vO=(sin(w.x*.11+time*1.1)*.5+sin(w.y*.17-time*1.4+w.x*.05)*.35)*.30*k;}vP=vec3(w.x,nivelMar+vO,w.y);gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vP),1.);}`
  const fragA=/* glsl */`
    uniform vec4 furo;uniform sampler2D grao;uniform vec3 agua[2];varying vec3 vP,vN,vG;varying float vF,vO;
    ${LUZ}${GRAO}
    void main(){
      ${furou}
      if(vF<-.6)discard;vec3 V=cameraPosition-vP;float D=length(V);V/=D;vec2 q=vP.xz,dx=dFdx(q),dy=dFdy(q);float t=time;
      // From below it is a bright skin, that lets the day in overhead.
      if(!gl_FrontFacing){float a=gr(q+vec2(t*.9,t*.5),dx,dy,D,19.,30.)-.5,k=smoothstep(.30,.75,abs(V.y)+a*.32);
        #ifndef LEVE
        k=smoothstep(.30,.75,abs(V.y)+a*.22+(gr(q.yx*1.07-vec2(t*1.2,-t*.8),dx.yx,dy.yx,D,7.3,24.)-.5)*.14);
        #endif
        gl_FragColor=vec4(max(aoLonge(mix(fundoAgua*1.5,vec3(.72,.95,1.)*(.7+.5*smoothstep(-.12,.25,sol.y)),k),vP),vec3(0.)),.96);return;}
      // Two swells across each other, each as coarse as it is far.
      float e=.35+.65*smoothstep(900.,60.,D),a0=gr(q+vec2(t*.9,t*.5),dx,dy,D,19.,30.),a1=gr(q+vec2(t*.9+1.4,t*.5),dx,dy,D,19.,30.),b0=gr(q.yx*1.07-vec2(t*1.2,-t*.8),dx.yx,dy.yx,D,7.3,24.),b1=gr(q.yx*1.07-vec2(t*1.2-.6,-t*.8),dx.yx,dy.yx,D,7.3,24.),c=gr(q,dx,dy,D,240.,200.);
      vec3 N=normalize(vec3(((a0-a1)*1.6+(b0-b1)*1.3)*e,1.,((a0-.5)*.20+(b0-.5)*.16)*e));
      float fr=pow(1.-max(0.,abs(dot(N,V))),4.),f=clamp(vF,0.,60.);vec3 w=mix(agua[0],agua[1],1.-exp(-f*.075));w*=.90+.10*smoothstep(.49,.53,c*.6+a0*.4)+.08*smoothstep(.56,.60,a0*.5+b0*.5);
      float dia=smoothstep(-.12,.25,sol.y);vec3 R=reflect(-V,N),ceu=corDoAr(max(.02,R.y)*.8,dot(R,sol),sol.y);
      vec3 r=mix(w*mix(vec3(.12,.15,.28),luzSol*.82+luzCeu*.25,dia),ceu,clamp(.08+.62*fr,0.,1.));
      float br=max(0.,dot(R,sol));r+=luzSol*(smoothstep(.988,.997,br+(b0-.5)*.012)*1.1+smoothstep(.93,.975,br+(a0-.5)*.06)*.16)*dia;
      // Foam where it is shallow, coming and going.
      float borda=1.-smoothstep(.0,1.9,f),vai=sin(f*3.4-t*1.5+c*9.)*.5+.5,esp=smoothstep(.50,.62,b0*.55+a0*.45+borda*.30-.10+vai*borda*.18)*borda;esp=max(esp,1.-smoothstep(.0,.35,f+.3*(b0-.5)));esp=max(esp,.42*smoothstep(.665,.70,a0*.5+b0*.5+vO*.3)*smoothstep(.0,4.,f)*smoothstep(1600.,200.,D));
      r=mix(r,mix(vec3(.5),vec3(1.),dia)*1.02,esp*.92);float al=mix(.62,.985,smoothstep(.0,5.5,f+fr*6.));al=max(al,esp);
      gl_FragColor=vec4(max(aoLonge(r,vP),vec3(0.)),al);
    }`
  for(let l=0;l<NIVEIS;l++){
    const dado=todas.subarray(l*B*B,(l+1)*B*B)
    const uu={...comum,camada:um(l),origem:um(V(0,0,S0*2**l)),furo:um(new T.Vector4(0,0,0,0))},def={};if(sombra&&l<4)def.SOMBRA=1;if(leve)def.LEVE=1
    const terra=new T.Mesh(l?oca:cheia,new T.ShaderMaterial({name:'Relevo',defines:def,uniforms:uu,vertexShader:vertT,fragmentShader:fragT})),mar=new T.Mesh(l?oca:cheia,new T.ShaderMaterial({name:'Mar',side:T.DoubleSide,transparent:true,uniforms:uu,vertexShader:vertA,fragmentShader:fragA}))
    terra.frustumCulled=mar.frustumCulled=false;mar.renderOrder=5;mar.visible=false;grupo.add(terra,mar);niveis.push({l,s:S0*2**l,dado,uu,terra,mar,ox:NaN,oz:NaN,pronto:false})
  }

  // --- How high it is -------------------------------------------------------------
  let corpo=null,C=null,tomM=1,fino=FINO.lua,base=0,A_=1,sem=0,marH=-1,ativo=false,planos=[],extra=null
  const d=V(),cache=new Map()
  function altura(x,z){
    let y;if(extra)y=extra(x,z);else{C.dir(x,z,d);const h=corpo.altura(d.x,d.y,d.z);y=(h-base)*A_+fino(x,z,h,0,sem,marH)}
    for(const p of planos){const r=hypot(x-p.x,z-p.z);if(r<p.R)y=p.y+(y-p.y)*passo(p.r,p.R,r)}
    return y
  }
  // At a corner of the finest sheet, kept: the same few are asked for all the time.
  const canto=(i,j)=>{const k=i*2097152+j;let h=cache.get(k);if(h===undefined){if(cache.size>24000)cache.clear();h=altura(i*S0,j*S0);cache.set(k,h)}return h}
  const g={x:0,z:0}
  // Where the ground is drawn at a spot, and which way it leans (g).
  function chao(x,z){
    const i=floor(x/S0),j=floor(z/S0),a=x/S0-i,b=z/S0-j,h10=canto(i+1,j),h01=canto(i,j+1)
    if(a+b<=1){const h=canto(i,j);g.x=(h10-h)/S0;g.z=(h01-h)/S0;return h+(h10-h)*a+(h01-h)*b}
    const h=canto(i+1,j+1);g.x=(h-h01)/S0;g.z=(h-h10)/S0;return h+(h01-h)*(1-a)+(h10-h)*(1-b)
  }

  // --- Going along with the eye --------------------------------------------------------
  function enche(n,ox,oz){
    const {dado,s}=n,di=round((ox-n.ox)/s),dj=round((oz-n.oz)/s),tudo=!n.pronto||!(abs(di)<B-2&&abs(dj)<B-2)
    if(!tudo&&(di||dj)){
      // What is still under it is kept, and moved over.
      const de=dado.slice();for(let j=0;j<B;j++){const q=j+dj;for(let i=0;i<B;i++){const p=i+di;dado[j*B+i]=q>=0&&q<B&&p>=0&&p<B?de[q*B+p]:NaN}}
    }
    // Far squares take the height at their corners as it is; there is no more to see.
    for(let j=0;j<B;j++)for(let i=0;i<B;i++)if(tudo||dado[j*B+i]!==dado[j*B+i])dado[j*B+i]=n.l?altura(ox+(i-1)*s,oz+(j-1)*s):canto(round(ox/s)+i-1,round(oz/s)+j-1)
    n.ox=ox;n.oz=oz;n.pronto=true;n.uu.origem.value.set(ox,oz,s);alturas.addLayerUpdate(n.l);alturas.needsUpdate=true
  }
  function segue(p,alt,tudo=false){
    if(!ativo)return
    // As bright from high up as it is from space; nearer, the eye gets used to it.
    comum.tom.value=tomM+(1-tomM)*passo(2500,15000,alt)
    // Nothing finer than can be told from this high; nothing wider than the horizon.
    const lo=clamp(floor(Math.log2(max(1,alt/(N*(leve?.55:1.1)*S0)))),0,NIVEIS-3),longe=comum.temMar.value>1.5?560:sqrt(2*C.R*(max(alt,0)+900))*1.25+400,hi=clamp(Math.ceil(Math.log2(longe/(N*.5*S0))),lo+2,NIVEIS-1);let conta=tudo?99:alt>4000?2:1
    for(let l=hi;l>=0;l--){
      const n=niveis[l],usa=l>=lo&&l<=hi;if(!usa){n.terra.visible=n.mar.visible=false;continue}
      const q=2*n.s,ox=round(p.x/q)*q-N/2*n.s,oz=round(p.z/q)*q-N/2*n.s
      if(!n.pronto||n.ox!==ox||n.oz!==oz){const muda=n.pronto?max(abs(ox-n.ox),abs(oz-n.oz))/n.s:99;if(n.pronto&&muda<=4||conta-->0||l===hi&&!n.pronto)enche(n,ox,oz);else if(muda>6)n.pronto=false}
      n.terra.visible=n.pronto;n.mar.visible=n.pronto&&comum.temMar.value>.5;n.terra.renderOrder=NIVEIS-l
    }
    // Each lets the finer one be seen through a hole of its very size.
    for(let l=0;l<NIVEIS;l++){const n=niveis[l],f=niveis[l-1],tem=f&&f.terra.visible&&n.terra.visible;if(tem)n.uu.furo.value.set(f.ox+N/2*f.s,f.oz+N/2*f.s,N/2*f.s*.9995,1);else n.uu.furo.value.w=0
      // The finest there is has no other in its middle: it is whole.
      n.terra.geometry=n.mar.geometry=tem?oca:cheia;comum.folhas.value[l].set(n.ox,n.oz,n.s,n.terra.visible?1:0)}
  }

  // --- What the feet, and the view, ask of it (game/motion) ---------------------------
  const corpos=Array.from({length:6},()=>({}));let vez=0
  const laje=(x,y,z)=>{const s=corpos[vez=(vez+1)%6],l=hypot(g.x,g.z);return prepare(s,{x,y:y-.08,z,w:7,d:7,h:.16,yaw:l>1e-4?atan2(g.x,g.z):0,slope:l>1e-3?l:0,tag:'building',grip:false,camera:false},-9000-vez,false)}
  const pisos={feitas:[],poe:()=>null,
    acha(x,z,y0,y1){if(!ativo)return null;const y=chao(x,z);return y<y0||y>y1+1.4?null:{s:laje(x,y,z),y,vx:0,vz:0}},
    pousa(ax,ay,az,bx,by,bz){if(!ativo)return null;const y=chao(bx,bz);if(by>y)return null;return {x:bx,z:bz,y,s:laje(bx,y,bz),t:clamp((ay-chao(ax,az))/max(1e-4,ay-by),0,1)}}}
  const vista=V()
  // How far along from a to b the ground is met, 1 if it is not.
  function raio(a,b,r=.25){const L=hypot(b.x-a.x,b.y-a.y,b.z-a.z);if(!ativo||L<.01)return 1;const n=min(40,max(2,Math.ceil(L/1.6)));for(let i=1;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(y-r<chao(x,z)){let lo=(i-1)/n,hi=t;for(let k=0;k<5;k++){const m=(lo+hi)/2;if(a.y+(b.y-a.y)*m-r<chao(a.x+(b.x-a.x)*m,a.z+(b.z-a.z)*m))hi=m;else lo=m}return lo}}return 1}
  // (It stops the view, and ropes: game/motion/geometry.js.)
  pisos.raio=raio

  return {grupo,comum,CHAO,altura,chao,g,pisos,raio,segue,get ativo(){return ativo},get base(){return base},
    // `c`: the world, with its map made (universo.js, assa); `carta`: how the
    // sheet lies on it; `nivel`: what height of the map is y = 0 (the sea's, where there is one).
    poe(c,carta_,{nivel,lugares=[],molda=null}){
      corpo=c;C=carta_;cache.clear();fino=FINO[c.m.cara]??FINO.lua;A_=ALTURA[c.m.cara]??6000;sem=c.m.sem;marH=c.m.mar??-1;base=nivel;planos=[];extra=molda;ativo=true
      for(const l of lugares)planos.push({...l,y:l.y??altura(l.x,l.z)+(l.sobe??0)})
      const m=c.m;comum.foto.value=c.tex;comum.pal.value=m.pal.map(cor);comum.lim.value.set(...m.lim);comum.agua.value=(m.agua??[0x3fd0e0,0x0d57b8]).map(cor);comum.raio.value=C.R;comum.escalaH.value.set(A_,base);comum.tom.value=tomM=m.tom??.92;comum.ancoraP.value.copy(C.ancora);comum.temMar.value=m.fundo?2:m.mar?1:0;comum.nivelMar.value=m.mar?C.agua??0:-1e6
      C.dir(1,0,vista).sub(C.ancora).normalize();comum.lesteP.value.copy(vista);C.dir(0,1,vista).sub(C.ancora).normalize();comum.sulP.value.copy(vista)
      for(const n of niveis){n.pronto=false;const D=n.terra.material.defines;for(const [k,quer] of [['ACESO',m.cara==='fogo'],['DUNAS',!!m.dunas]])if(!!D[k]!==quer){if(quer)D[k]=1;else delete D[k];n.terra.material.needsUpdate=true}}
      grupo.visible=true
    },
    grao(t){comum.grao.value=t},
    some(){ativo=false;grupo.visible=false},solta(){alturas.dispose();for(const n of niveis){n.terra.material.dispose();n.mar.material.dispose()}cheia.dispose();oca.dispose()}}
}
