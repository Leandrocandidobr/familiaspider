// The land of a world, once somebody is near it: hills out of its map
// (mapa.js) and, over them, all that is too small to be seen from space. It is
// drawn on sheets one round the other, each with squares twice as wide as the
// one within, that go with the eye; and it is stood on where it is drawn.
import * as T from 'three'
import {n2,fbm2,crista2,crateras2,sorte} from './ruido.js'
import {CURVA,LUZ,cor} from './tinta.js'
import {PALETA} from './esfera.js'
import {prepare} from '../game/motion/geometry.js'

const V=(...a)=>new T.Vector3(...a),{floor,round,max,min,abs,hypot,sqrt,sin,cos,atan2}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}

// Ranges of mountains with valleys between, `e` metres from one to the next and
// `a` high, in some parts and not in others (`q`: how much of it, -1 to 1); none
// where the sheet begins, which is where people live (index.js, ancoraDe).
function serra(x,z,s,e,a,q=0,perto=650,longe=3300){
  const d=hypot(x,z);if(d<perto)return 0;const w=e*3.1,m=passo(-.16,.26,n2(x/w,z/w,s+60)*.7+n2(x/(w*.41),z/(w*.41),s+61)*.3+q)*passo(perto,longe,d);if(m<=0)return 0
  const c=crista2(x/e,z/e,s+70,5);return m*c**1.45*a
}
// A gorge that winds along, `a` deep, with a flat floor.
function vale(x,z,s,e,a,perto=300,longe=1100){
  const d=hypot(x,z);if(d<perto)return 0;const w=n2(x/(e*.42),z/(e*.42),s+81)*.16+n2(x/(e*.13),z/(e*.13),s+82)*.035,r=1-abs(n2(x/e+w,z/e-w,s+80));return r<.90?0:-a*passo(.90,.968,r)*passo(perto,longe,d)
}
// What is too small for the map, by the kind of its face: metres, for a spot
// of the sheet. `h`: the map's height there, `k`: what kind of ground (0 to 1).
const FINO={
  lua:(x,z,h,k,s)=>serra(x,z,s,2700,1650,.02)+vale(x,z,s,5200,190)+fbm2(x/1500,z/1500,s,4)*70+crateras2(x/9000,z/9000,s+5,.8)*3300+crateras2(x/3300,z/3300,s+8,.75)*1300+crateras2(x/1400,z/1400,s+11)*620+crateras2(x/420,z/420,s+21)*180+crateras2(x/120,z/120,s+31,.72)*52+crateras2(x/41,z/41,s+41,.60)*17+fbm2(x/46,z/46,s+51,3)*1.5,
  vivo:(x,z,h,k,s,mar)=>{const t=passo(mar,mar+.03,h),m=crista2(x/2300,z/2300,s,5);let y=(m*m*250+serra(x,z,s,2300,1100,.06)+vale(x,z,s,4200,120)+fbm2(x/420,z/420,s+9,4)*34)*t+fbm2(x/60,z/60,s+19,3)*2.4*t;
    // Shelves, as cut by hand.
    const e=26,q=y/e,f=floor(q),r=q-f;y=y+((f+passo(.25,.75,r))*e-y)*.62*t*passo(.45,.62,k+.2*n2(x/900,z/900,s+3));return y},
  mar:(x,z,h,k,s,mar)=>{const t=passo(mar-.004,mar+.03,h);return (crista2(x/900,z/900,s,5)**1.6*210+serra(x,z,s,1500,480,-.04,300,1500)+fbm2(x/210,z/210,s+9,4)*16)*t+fbm2(x/50,z/50,s+19,3)*1.8},
  areia:(x,z,h,k,s)=>{const w=fbm2(x/3000,z/3000,s+4,3),a=n2(x/760+w*2,z/2300,s),d=1-abs(n2(x/210+z/520+w*3,z/900-x/1900,s+6)),f=1-abs(n2(x/46+z/130+w*9,z/210,s+7)),mesa=passo(.12,.20,fbm2(x/1500,z/1500,s+12,3))*passo(.45,.60,h);return serra(x,z,s,3000,1150,-.06)+vale(x,z,s,3600,230)+a*36+d*d*d*30*(1-mesa)+f*f*3*(1-mesa)+mesa*(120+fbm2(x/90,z/90,s+14,3)*9)},
  gelo:(x,z,h,k,s)=>{const c=crista2(x/1300,z/1300,s,4),r=1-abs(n2(x/520,z/520,s+8));return c*c*170+serra(x,z,s,2500,1100,.04)+fbm2(x/300,z/300,s+9,3)*18-passo(.93,.985,r)*46+fbm2(x/40,z/40,s+19,2)*1.1},
  fogo:(x,z,h,k,s)=>{const c=crista2(x/1500,z/1500,s,5),r=1-abs(fbm2(x/640,z/640,s+8,2));return c*c*250+serra(x,z,s,2200,1000,.05)+fbm2(x/260,z/260,s+9,4)*26-passo(.90,.97,r)*24+fbm2(x/36,z/36,s+19,3)*1.8}
}
// How many metres the whole of the map's height is.
export const ALTURA={lua:15000,vivo:6500,mar:5200,areia:7000,gelo:6000,fogo:7000}

export function relevo(renderer,u,{low,leve,sombra}){
  const N=leve?32:48,S0=leve?3:2,NIVEIS=leve?11:12,B=N+3,grupo=new T.Group(),niveis=[];grupo.name='Relevo';grupo.visible=false
  // One sheet's squares: the corners told by their row and place alone; in its middle, where the finer one always lies, there are none.
  const quadros=oco=>{const g=new T.BufferGeometry(),p=new Float32Array(3*(N+1)**2),I=[];for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)p.set([i,0,j],3*(j*(N+1)+i))
    const r=oco?N/4-2:0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){if(oco&&i>=N/2-r&&i<N/2+r&&j>=N/2-r&&j<N/2+r)continue;const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,c,b,b,c,d)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(I);g.boundingSphere=new T.Sphere(V(),1e9);return g}
  const cheia=quadros(false),oca=quadros(true),um=v=>({value:v}),nada=new T.DataTexture(new Uint8Array([128,128,128,128]),1,1);nada.needsUpdate=true
  const comum={...u,foto:um(nada),grao:um(nada),pal:um(Array.from({length:8},()=>V())),lim:um(new T.Vector4()),agua:um([V(),V()]),ancoraP:um(V(0,1,0)),lesteP:um(V(1,0,0)),sulP:um(V(0,0,1)),raio:um(1),nivelMar:um(-1e6),temMar:um(0),escalaH:um(new T.Vector2(1,0)),tom:um(1)}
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
    uniform highp sampler2D alturas;uniform vec3 origem;uniform vec4 furo;uniform vec3 ancoraP,lesteP,sulP;uniform float raio;
    ${CURVA}
    float A(ivec2 p){return texelFetch(alturas,p+1,0).r;}
    varying vec3 vP,vN,vG;varying float vF;
    // The corner's height, given over to the wider sheet's by its edge.
    float alto(ivec2 p,vec2 w,out vec3 n){
      float h=A(p),s=origem.z;ivec2 m=p&1,X=ivec2(1,0),Z=ivec2(0,1);
      float hc=m.x==0&&m.y==0?h:m.x==1&&m.y==1?.5*(A(p+ivec2(-1,1))+A(p+ivec2(1,-1))):m.x==1?.5*(A(p-X)+A(p+X)):.5*(A(p-Z)+A(p+Z));
      vec2 e=abs(w-olho.xz)/(s*${(N/2-2).toFixed(1)});float k=smoothstep(.72,1.,max(e.x,e.y));
      n=vec3(A(p-X)-A(p+X),2.*s,A(p-Z)-A(p+Z));return mix(h,hc,k);
    }
    vec3 naBola(vec2 w){float d=length(w),t=d/raio;return d<1.?ancoraP:ancoraP*cos(t)+(lesteP*w.x+sulP*w.y)/d*sin(t);}`
  const vertT=cab+`void main(){ivec2 p=ivec2(position.xz);vec2 w=origem.xy+position.xz*origem.z;vec3 n;float h=alto(p,w,n);vP=vec3(w.x,h,w.y);vN=n;vG=naBola(w);vF=h;gl_Position=projectionMatrix*viewMatrix*vec4(curvar(vP),1.);}`
  const furou=`if(furo.w>0.){vec2 e=abs(vP.xz-furo.xy);if(max(e.x,e.y)<furo.z)discard;}`
  const fragT=/* glsl */`
    uniform vec4 furo;uniform sampler2D foto,grao;uniform float nivelMar,temMar,tom;uniform vec2 escalaH;varying vec3 vP,vN,vG;varying float vF;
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
      float h=f.z+(vF-(f.z-escalaH.y)*escalaH.x)*(1./1900.);vec3 c=chaoDe(h,min(tipo,1.),e*1.9,n*1.5);c=mix(c,pal[7],smoothstep(1.02,1.5,tipo)*.6);vec3 c0=c;c*=tom;
      // Strokes of the brush: tones of the same colour, with an edge between.
      c*=.90+.12*smoothstep(.49,.53,g2+n*.25)+.08*smoothstep(.60,.64,g1+n*.2);c*=1.-.20*p2*smoothstep(.56,.62,g4);
      if(temMar>1.5){
        // The bed of the sea: bright sand by the reef, with a crust of what lives on it; paler
        // and bluer the deeper it is; and bare rock where it is steep.
        float m=vP.y+n*16.;vec3 a=mix(pal[0],pal[1],smoothstep(-24.,-66.,m));a=mix(a,pal[2],smoothstep(-82.,-122.,m));a=mix(a,pal[3],smoothstep(.07,.13,n)*smoothstep(-74.,-22.,m)*.72);
        vec3 b=pal[6]*(.80+.34*g1);b=mix(b,pal[4],smoothstep(.56,.62,g2)*smoothstep(-80.,-20.,m)*.6);c=mix(a,b,smoothstep(.15,.30,e+n*.10));c*=.92+.12*smoothstep(.49,.53,g2+n*.25)+.07*smoothstep(.60,.64,g1+n*.2);c*=1.-.14*p2*smoothstep(.56,.62,g4);
      }else if(temMar>.5){float m=vP.y-nivelMar;c=mix(pal[0]*mix(.80,1.05,g2),c,smoothstep(2.2,9.,m+n*9.));c*=mix(nevoa.w>.5?.90:.62,1.,smoothstep(-.2,1.5,m+n*1.4));}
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
    const dado=new Float32Array(B*B),t=new T.DataTexture(dado,B,B,T.RedFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true
    const uu={...comum,alturas:um(t),origem:um(V(0,0,S0*2**l)),furo:um(new T.Vector4(0,0,0,0))},def={};if(sombra&&l<4)def.SOMBRA=1;if(leve)def.LEVE=1
    const terra=new T.Mesh(l?oca:cheia,new T.ShaderMaterial({name:'Relevo',defines:def,uniforms:uu,vertexShader:vertT,fragmentShader:fragT})),mar=new T.Mesh(l?oca:cheia,new T.ShaderMaterial({name:'Mar',side:T.DoubleSide,transparent:true,uniforms:uu,vertexShader:vertA,fragmentShader:fragA}))
    terra.frustumCulled=mar.frustumCulled=false;mar.renderOrder=5;mar.visible=false;grupo.add(terra,mar);niveis.push({l,s:S0*2**l,dado,t,uu,terra,mar,ox:NaN,oz:NaN,pronto:false})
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
    n.ox=ox;n.oz=oz;n.pronto=true;n.uu.origem.value.set(ox,oz,s);n.t.needsUpdate=true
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
      n.terra.geometry=n.mar.geometry=tem?oca:cheia}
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

  return {grupo,comum,altura,chao,g,pisos,raio,segue,get ativo(){return ativo},get base(){return base},
    // `c`: the world, with its map made (universo.js, assa); `carta`: how the
    // sheet lies on it; `nivel`: what height of the map is y = 0 (the sea's, where there is one).
    poe(c,carta_,{nivel,lugares=[],molda=null}){
      corpo=c;C=carta_;cache.clear();fino=FINO[c.m.cara]??FINO.lua;A_=ALTURA[c.m.cara]??6000;sem=c.m.sem;marH=c.m.mar??-1;base=nivel;planos=[];extra=molda;ativo=true
      for(const l of lugares)planos.push({...l,y:l.y??altura(l.x,l.z)+(l.sobe??0)})
      const m=c.m;comum.foto.value=c.tex;comum.pal.value=m.pal.map(cor);comum.lim.value.set(...m.lim);comum.agua.value=(m.agua??[0x3fd0e0,0x0d57b8]).map(cor);comum.raio.value=C.R;comum.escalaH.value.set(A_,base);comum.tom.value=tomM=m.tom??.92;comum.ancoraP.value.copy(C.ancora);comum.temMar.value=m.fundo?2:m.mar?1:0;comum.nivelMar.value=m.mar?C.agua??0:-1e6
      C.dir(1,0,vista).sub(C.ancora).normalize();comum.lesteP.value.copy(vista);C.dir(0,1,vista).sub(C.ancora).normalize();comum.sulP.value.copy(vista)
      for(const n of niveis){n.pronto=false;for(const o of [n.terra]){const aceso=m.cara==='fogo';if(!!o.material.defines.ACESO!==aceso){if(aceso)o.material.defines.ACESO=1;else delete o.material.defines.ACESO;o.material.needsUpdate=true}}}
      grupo.visible=true
    },
    grao(t){comum.grao.value=t},
    some(){ativo=false;grupo.visible=false},solta(){for(const n of niveis){n.t.dispose();n.terra.material.dispose();n.mar.material.dispose()}cheia.dispose();oca.dispose()}}
}
