import{e as ae,w as ce,B as I,ac as re,aG as me,am as ne,af as Z,t as J}from"./three-core-CPII7PlR.js";import{s as fe}from"./shadows-Bhnz6eUL.js";const le=new URL(""+new URL("povo-H9O4hp5D.bin",import.meta.url).href,import.meta.url),w=20;let Y=null;const be=()=>Y??=fetch(le).then(i=>{if(!i.ok)throw Error("Povo "+i.status);return i.arrayBuffer()}).then(ve).catch(i=>{throw Y=null,i});function ve(i){const N=new DataView(i),P=N.getUint32(0,!0),v=JSON.parse(new TextDecoder().decode(new Uint8Array(i,4,P))),S=4+P,h=v.linhas,K=Object.keys(v.corpos),W=4*w+3,C=new Int16Array(i,S,h*W),T=K.length*2*w,p=new Float32Array(4*T*h),y=new Float32Array(4*w),x=new Float32Array(3*w),Q=v.pai,ee=K.map((B,R)=>{const{juntas:e,niveis:O}=v.corpos[B];for(let u=0;u<h;u++){const f=u*W;for(let c=0;c<w;c++){let a=C[f+4*c]/32767,t=C[f+4*c+1]/32767,o=C[f+4*c+2]/32767,r=C[f+4*c+3]/32767;const m=Q[c],s=3*c;if(m<0)for(let n=0;n<3;n++)x[n]=e[n]+C[f+4*w+n]/16e3*e[1];else{const n=y[4*m],d=y[4*m+1],g=y[4*m+2],A=y[4*m+3],oe=A*a+n*r+d*o-g*t,te=A*t-n*o+d*r+g*a,ie=A*o+n*t-d*a+g*r,se=A*r-n*a-d*t-g*o,F=e[s]-e[3*m],D=e[s+1]-e[3*m+1],U=e[s+2]-e[3*m+2],_=2*(d*U-g*D),V=2*(g*F-n*U),H=2*(n*D-d*F);x[s]=x[3*m]+F+A*_+d*H-g*V,x[s+1]=x[3*m+1]+D+A*V+g*_-n*H,x[s+2]=x[3*m+2]+U+A*H+n*V-d*_,a=oe,t=te,o=ie,r=se}const l=1/(Math.hypot(a,t,o,r)||1);a*=l,t*=l,o*=l,r*=l,y[4*c]=a,y[4*c+1]=t,y[4*c+2]=o,y[4*c+3]=r;const b=e[s],M=e[s+1],k=e[s+2],G=2*(t*k-o*M),L=2*(o*b-a*k),E=2*(a*M-t*b),z=4*(u*T+R*2*w+2*c);p[z]=a,p[z+1]=t,p[z+2]=o,p[z+3]=r,p[z+4]=x[s]-(b+r*G+t*E-o*L),p[z+5]=x[s+1]-(M+r*L+o*G-a*E),p[z+6]=x[s+2]-(k+r*E+a*L-t*G)}}return{nome:B,k:R,coluna:R*2*w,perna:e[1],cabeca:new ae(e[15],e[16],e[17]),mao:[e[39],e[40],e[41]],formas:O.map(([u,f,c])=>{let a=S+u;const t=(m,s)=>{const l=new m(i,a,s);return a+=l.byteLength,l},o=new ce,r=m=>{const s=new Float32Array(3*f);for(let l=0;l<f;l++)for(let b=0;b<3;b++)s[3*l+b]=m[4*l+b]/14e3;return s};return o.setAttribute("position",new I(r(t(Int16Array,4*f)),3)),o.setAttribute("medida",new I(r(t(Int16Array,4*f)),3)),o.setAttribute("normal",new I(t(Int8Array,4*f).slice(),4,!0)),o.setAttribute("osso",new I(t(Uint8Array,4*f).slice(),4)),o.setIndex(new I(t(Uint16Array,3*c).slice(),1)),o})}}),q=new re(p,T,h,me,ne);q.name="Povo • movimentos",q.needsUpdate=!0;const X={};for(const B in v.movimentos){const[R,e,O,u]=v.movimentos[B];X[B]={de:R,q:e,fps:O,laco:!!u}}return{lista:ee,ossos:q,mov:X}}const xe={curta:1,dobrada:2,bermuda:4,listra:8,aberta:16,terno:32,estampa:64,metade:128,xadrez:256,celular:512,bolsa:1024,casaco:2048,oculos:4096,mascara:8192,barba:16384,mulher:32768,meia:65536,alca:131072,decote:262144,farda:524288,guri:1048576},j=Object.entries(xe).map(([i,N])=>`#define ${i.toUpperCase()} ${N}.`).join(`
`),$=`
attribute vec3 medida;attribute vec4 osso,iLugar,iMov,iMis,iCorA,iCorB;
#ifdef GIRO
attribute vec4 iGiro;
#endif
uniform highp sampler2D ossos;uniform float coluna;uniform vec3 cabeca;
bool tem(float e,float b){return mod(floor(e/b),2.)>.5;}
void linha(int b,float l,vec3 p,vec3 n,out vec3 P,out vec3 N){
  int x=int(coluna)+2*b,a=int(l);vec4 q=texelFetch(ossos,ivec2(x,a),0);vec3 t=texelFetch(ossos,ivec2(x+1,a),0).xyz;
  #ifdef FINO
  float f=fract(l);vec4 r=texelFetch(ossos,ivec2(x,a+1),0);q=normalize(mix(q,dot(q,r)<0.?-r:r,f));t=mix(t,texelFetch(ossos,ivec2(x+1,a+1),0).xyz,f);
  #endif
  P=p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p)+t;N=n+2.*cross(q.xyz,cross(q.xyz,n)+q.w*n);
}
// Where a point of the body is in the world. False: not worn, or not in hand.
bool poe(out vec3 P,out vec3 N){
  float tipo=osso.w,e=iCorB.w;P=vec3(0.);N=vec3(0.,1.,0.);
  if(tipo==7.&&!tem(e,CELULAR)||tipo==4.&&!tem(e,BOLSA)||tipo==8.&&!tem(e,CASACO))return false;
  vec3 p=position,n=normal.xyz,p1,n1;
  // The head turns to what they look at.
  if(osso.x==5.){float a=iMov.z,b=iMov.w,s=sin(a),c=cos(a),u=sin(b),v=cos(b);p-=cabeca;p=vec3(p.x,p.y*v+p.z*u,p.z*v-p.y*u);p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)+cabeca;n=vec3(n.x,n.y*v+n.z*u,n.z*v-n.y*u);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);}
  #ifdef FINO
  float w=osso.z/255.;vec3 a,b;
  linha(int(osso.x),iMov.x,p,n,P,N);if(w<.99){linha(int(osso.y),iMov.x,p,n,a,b);P=mix(a,P,w);N=mix(b,N,w);}
  if(iMis.y>.004){linha(int(osso.x),iMis.x,p,n,p1,n1);if(w<.99){linha(int(osso.y),iMis.x,p,n,a,b);p1=mix(a,p1,w);n1=mix(b,n1,w);}P=mix(P,p1,iMis.y);N=mix(N,n1,iMis.y);}
  #else
  linha(int(osso.x),iMov.x,p,n,P,N);
  #endif
  P*=iMov.y;
  #ifdef GIRO
  // Turned any way at all: on someone's back, through the air (elenco.js).
  P+=2.*cross(iGiro.xyz,cross(iGiro.xyz,P)+iGiro.w*P);P+=iLugar.xyz;N+=2.*cross(iGiro.xyz,cross(iGiro.xyz,N)+iGiro.w*N);
  #else
  float s=sin(iLugar.w),c=cos(iLugar.w);P=vec3(P.x*c+P.z*s,P.y,P.z*c-P.x*s)+iLugar.xyz;N=vec3(N.x*c+N.z*s,N.y,N.z*c-N.x*s);
  #endif
  return true;
}
`,he=j+$+`
varying vec3 vB,vN,vP,vPele,vCima,vBaixo,vSeg,vCab;varying vec2 vK;
#ifdef GIRO
varying float vHumor;
#endif
vec3 cor(float f){f=floor(f+.5);float r=floor(f/65536.);f-=r*65536.;float g=floor(f/256.);return vec3(r,g,f-g*256.)/255.;}
void main(){
  vec3 P,N;if(!poe(P,N)){gl_Position=vec4(2.,2.,2.,1.);return;}
  vB=medida;vN=N;vP=P;vK=vec2(osso.w,iCorB.w);
  #ifdef GIRO
  vHumor=iMis.z;
  #endif
  float t=osso.w;
  vPele=cor(iCorA.x);vCab=cor(iCorA.y);vCima=t==4.||t==2.?cor(iCorB.z):t==5.?cor(iCorB.y):cor(iCorA.z);vBaixo=cor(iCorA.w);vSeg=cor(iCorB.x);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`,pe=j+`
uniform vec3 sun;uniform float night,lit,time;uniform vec4 mist;
varying vec3 vB,vN,vP,vPele,vCima,vBaixo,vSeg,vCab;varying vec2 vK;
#ifdef GIRO
varying float vHumor;
#endif
#ifdef CITY_LIGHTS
uniform int lightCount;uniform vec4 lantern[6],flare[6];
#endif
/* sombra */
float sat(float a){return clamp(a,0.,1.);}
bool tem(float b){return mod(floor((vK.y+.5)/b),2.)>.5;}
void main(){
  int tipo=int(vK.x+.5);vec3 B=vB,V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;
  float x=abs(B.x),y=B.y,frente=step(-.01,B.z),w=fwidth(y)+fwidth(x)+.0006,fio=0.,brilho=.12,luz=0.,ao=1.;vec3 c0=vCima;bool pele=false,cabelo=false;
  if(tipo==0){
    bool braco=x>.205&&y>1.28,perna=y<.985&&!braco,mulher=tem(MULHER);
    if(braco){
      float m=tem(CURTA)?.372:tem(DOBRADA)?.560:.70;pele=x>m;c0=pele?vPele:vCima;fio=(1.-smoothstep(.003,.003+w,abs(x-m)))*.8;
      if(!pele&&tem(METADE))c0=mix(vCima,vSeg,smoothstep(-w,w,x-.33));
      if(!pele&&tem(LISTRA))c0=mix(c0,vSeg,smoothstep(-w,w,abs(fract(x*17.)-.5)*.058-.0165));
      ao=mix(.72,1.,smoothstep(.20,.34,x));
    }else if(perna){
      float b=tem(BERMUDA)?.60:-1.;pele=y<b;c0=vBaixo;if(tem(MEIA)){pele=false;c0=vBaixo*.5;}
      if(pele){c0=vPele;if(y<.24)c0=vec3(.93),pele=false;}
      fio=max(fio,(1.-smoothstep(.004,.004+w,abs(y-.955)))*.7);fio=max(fio,(1.-smoothstep(.003,.003+w,abs(y-b)))*.8);
      // The seam down the front, and the way in to a pocket.
      if(!pele&&y>.80)fio=max(fio,frente*(1.-smoothstep(.0015,.0015+w,abs(x-.0-step(.9,y)*0.)))*.5);
      ao=mix(.62,1.,sat((x-.02)/.09+(.30-y)*.4));
    }else{
      float gola=1.512-(tem(DECOTE)||mulher&&!tem(GURI)?.075:.030)*frente*sat(1.-x/.075);
      if(y>gola){
        pele=true;c0=vPele;ao=mix(.66,1.,smoothstep(1.50,1.60,y+.35*max(0.,B.z)));
        fio=(1.-smoothstep(.003,.003+w,abs(y-gola)))*.8;
        #ifdef FINO
        if(B.z>.025&&y>1.575){
          // A face, in a few lines of the pen; from farther off, only shade.
          vec2 q=vec2(x,y);float f=min(fwidth(y),.02)+.0003,z=1.-smoothstep(.0035,.0095,f);vec3 limpo=c0;
          #ifdef GIRO
          // Of somebody in a story it shows how they feel: 1 glad, 2 afraid,
          // 3 crying. And a child has a child's eyes.
          int humor=int(vHumor+.5);bool guri=tem(GURI);float medo=humor==2?1.:0.,choro=humor==3?1.:0.,ri=humor==1?1.:0.;
          {
            vec2 em=guri?vec2(.0365,1.6900):vec2(.0335,1.6985),er=guri?vec2(.0205,.0225):vec2(.0152,mulher?.0100:.0090);er.y*=1.+.22*medo-.16*choro;
            float o=length((q-em)/er),u=f/er.y,i=length((q-em+vec2(.0008,-.0004))/(guri?vec2(.0132,.0162):vec2(.0076,.0082))),m=length((q-em)/(guri?vec2(.0072,.0092):vec2(.0040,.0044)));
            c0=mix(c0,vec3(.98,.97,.95),1.-smoothstep(1.-u,1.+u,o));
            float den=1.-smoothstep(1.-u,1.+u,o);c0=mix(c0,guri?vec3(.30,.16,.07):vec3(.20,.11,.06),(1.-smoothstep(1.-u*1.4,1.+u*1.4,i))*den);c0=mix(c0,vec3(.04,.02,.03),(1.-smoothstep(1.-u*2.,1.+u*2.,m))*den);
            c0=mix(c0,vec3(1.),(1.-smoothstep(.8,1.2,length((q-em-vec2(-.0035,.0060)*(guri?1.2:.55))/(guri?vec2(.0040,.0046):vec2(.0020,.0022)))))*den);
            // The lid over it, heavier where there are lashes.
            float g=guri?(mulher?.0030:.0021):mulher?.0021:.0014,al=abs(o-1.)*er.y;c0=mix(c0,vec3(.06,.03,.03),(1.-smoothstep(g,g+f,al))*step(em.y+er.y*.10,y));c0=mix(c0,c0*.62,(1.-smoothstep(.0008,.0008+f,al))*step(y,em.y));
            if(guri&&mulher)c0=mix(c0,vec3(.06,.03,.03),(1.-smoothstep(.0013,.0013+f,abs(y-em.y-.0115-.55*(x-em.x-.0150))))*step(em.x+.0140,x)*step(x,em.x+.0245));
            float sx=x-.030,sy=(guri?1.7235:1.7205)+.0070*medo+.0040*ri-choro*.36*(x-.022)-medo*.20*(x-.022)-(1.-choro)*(1.-medo)*8.*sx*sx;
            c0=mix(c0,vCab*.7,(1.-smoothstep(guri?.0019:.0022,(guri?.0019:.0022)+f,abs(y-sy)))*step(abs(x-.0335),.0185));
            // A small nose; cheeks.
            c0*=1.-(guri?.22:.34)*(1.-smoothstep(.0014,.0014+f,abs(y-1.6475-(guri?.0030:0.))))*step(x,guri?.0065:.0115);
            c0=mix(c0,mix(c0,vec3(.92,.36,.32),.42),(1.-smoothstep(.3,1.15,length(vec2((x-.050)/.019,(y-1.652)/.013))))*(guri?1.:mulher?.75:.35));
            // And the mouth.
            float topo=1.6262+3.5*x*x,cova=1.6046+34.*x*x,L=guri?.0195:.0235;
            if(humor==1){float d=max(y-topo,cova-y);d=max(d,x-L);float k=1.-smoothstep(-f*.5,f*.5,d);vec3 b=y>topo-.0062?vec3(.97,.96,.94):y<cova+.0065?vec3(.86,.34,.34):vec3(.36,.07,.09);c0=mix(c0,b,k);c0=mix(c0,vec3(.16,.04,.05),1.-smoothstep(.0008,.0008+f,abs(d)));}
            else if(humor==2){float d=length(vec2(x/.0105,(y-1.6135)/.0125));c0=mix(c0,mix(vec3(.74,.24,.24),vec3(.24,.04,.06),smoothstep(1.02,.86,d)),1.-smoothstep(1.-f*50.,1.+f*50.,d*.88));}
            else if(humor==3){float d=max(y-1.6225+16.*x*x,1.6075-9.*x*x-y);d=max(d,x-.0165);c0=mix(c0,vec3(.40,.08,.10),1.-smoothstep(-f*.5,f*.5,d));c0=mix(c0,vec3(.16,.04,.05),1.-smoothstep(.0008,.0008+f,abs(d)));
              // Tears, one after another down the cheeks.
              float r=x-.0400-.10*(1.67-y)*.4,faixa=1.-smoothstep(.0050,.0050+f,abs(r)),gota=length(vec2(r/.0072,(fract(y*22.+time*1.7)-.5)/.42));c0=mix(c0,vec3(.55,.82,1.),faixa*.55*step(1.600,y)*step(y,em.y-er.y*.8));c0=mix(c0,vec3(.86,.96,1.),(1.-smoothstep(.7,1.,gota))*step(1.596,y)*step(y,em.y-er.y*.8));}
            else{if(mulher&&!guri)c0=mix(c0,vec3(.74,.22,.24),.75*(1.-smoothstep(1.-f*60.,1.+f*60.,length(vec2(x/.0200,(y-1.6225)/.0062)))));c0=mix(c0,c0*.28,(1.-smoothstep(.0011,.0011+f,abs(y-1.6200-(guri?16.:9.)*x*x)))*step(x,L*.92)*.85);}
            float longe=(1.-smoothstep(.45,1.15,length((q-em)/(er*(guri?vec2(.95):vec2(1.2,1.4))))))*(guri?.40:.46)+(1.-smoothstep(.4,1.2,length((q-vec2(.0,1.6180))/vec2(.024,humor==0?.008:.013))))*(humor==0?.24:.40);c0=mix(limpo*(1.-longe),c0,z);
          }
          float boca=0.;
          #else
          float o=length((q-vec2(.0335,1.6985))/vec2(.0150,mulher?.0092:.0080)),i=length((q-vec2(.0330,1.6985))/vec2(.0072,.0078));
          c0=mix(c0,vec3(.95,.94,.92),1.-smoothstep(1.-f*55.,1.+f*55.,o));c0=mix(c0,vec3(.10,.06,.05),(1.-smoothstep(1.-f*70.,1.+f*70.,i))*step(o,1.05));
          float g=mulher?.0021:.0013,cilio=abs(y-1.7062+22.*(x-.034)*(x-.034));c0=mix(c0,vec3(.05,.03,.03),(1.-smoothstep(g,g+f,cilio))*step(abs(x-.034),.0170));
          float sob=abs(y-(1.7215-.10*abs(x-.030)));c0=mix(c0,vCab*.7,(1.-smoothstep(.0020,.0020+f,sob))*step(abs(x-.032),.0180));
          c0*=1.-.34*(1.-smoothstep(.0014,.0014+f,abs(y-1.6475)))*step(x,.0115);
          float by=y-1.6212-6.4*x*x,boca=(1.-smoothstep(.0010,.0010+f,abs(by)))*step(x,.0215);
          if(mulher)c0=mix(c0,vec3(.74,.22,.24),.75*(1.-smoothstep(1.-f*60.,1.+f*60.,length(vec2(x/.0200,(y-1.6225)/.0062)))));
          c0=mix(c0,c0*.28,boca*.85);c0=mix(c0,mix(c0,vec3(.86,.38,.34),.35),(1.-smoothstep(.4,1.2,length(vec2((x-.047)/.022,(y-1.655)/.014))))*(mulher?.8:.35));
          float longe=(1.-smoothstep(.45,1.15,length((q-vec2(.034,1.702))/vec2(.019,.013))))*.42+(1.-smoothstep(.4,1.2,length((q-vec2(.0,1.6225))/vec2(.026,.008))))*.26;c0=mix(limpo*(1.-longe),c0,z);
          #endif
          if(tem(BARBA)){float k=smoothstep(1.652,1.640,y+x*.12)*step(1.55,y)*(1.-boca*z);if(length(vec2(x/.024,(y-1.6235)/.0065))<1.)k*=1.-z;c0=mix(c0,vCab*.9,k*.80);}
          if(tem(MASCARA)){float m=max(abs(x)/.075-.92,abs(y-1.6215)/.040-1.);c0=mix(c0,vec3(.93,.95,.97)*(1.-.10*z*step(.6,fract((y-1.60)*110.))),1.-smoothstep(-.04,.04,m));}
          if(tem(OCULOS)){float r=length((q-vec2(.0345,1.6985))/vec2(.0215,.0170)),u=f*46.;c0=mix(c0,c0*1.12+.05,(1.-smoothstep(.9,1.,r))*.6);float a=max(1.-smoothstep(.035,.035+u,abs(r-1.)),(1.-smoothstep(.0009,.0009+f,abs(y-1.703)))*step(x,.0135));c0=mix(c0,vec3(.06,.06,.09),a*mix(.30,.85,z));}
        }else if(tem(BARBA)&&B.z>-.01&&y>1.56&&y<1.65&&x>.04)c0=mix(c0,vCab*.9,.75);
        #else
        if(B.z>.03&&y>1.58){float k=(1.-smoothstep(.45,1.15,length((vec2(x,y)-vec2(.034,1.702))/vec2(.019,.013))))*.42;c0*=1.-k;if(tem(MASCARA)&&y<1.66)c0=vec3(.92,.94,.96);}
        #endif
      }else{
        // What is on the chest and the back.
        if(tem(LISTRA))c0=mix(c0,vSeg,smoothstep(-w,w,abs(fract(y*17.)-.5)*.058-.0165));
        if(tem(XADREZ)){float a=step(.5,fract(B.x*11.+.25)),b=step(.5,fract(y*11.));c0=mix(c0,vSeg,(a+b)*.42);}
        if(tem(METADE))c0=mix(c0,vSeg,smoothstep(-w,w,1.30-y));
        if(tem(ESTAMPA)&&frente>.5){float d=max(x-.075,abs(y-1.325)-.055);float k=1.-smoothstep(-w,w,d);vec2 g=vec2(B.x*52.,(y-1.325)*40.);float h=step(.42,fract(sin(dot(floor(g),vec2(12.9,78.2))+floor(vK.y*.37))*43758.5));c0=mix(c0,mix(vSeg,vSeg*.35,h*step(abs(y-1.325),.030)),k);}
        if(tem(ABERTA)||tem(TERNO)){
          float l=tem(TERNO)?.012+.62*max(0.,y-1.20)*.42:.040+.10*max(0.,y-1.18);l=min(l,.105);float k=frente*(1.-smoothstep(-w,w,x-l));vec3 d=tem(TERNO)?vec3(.94,.94,.92):vSeg;
          if(tem(TERNO))d=mix(d,vSeg,1.-smoothstep(-w,w,x-.012-.016*sat((1.42-y)*3.)));
          c0=mix(c0,d,k);fio=max(fio,frente*(1.-smoothstep(.0028,.0028+w,abs(x-l))));
          if(tem(TERNO))fio=max(fio,frente*(1.-smoothstep(.002,.002+w,abs(x-l-.030-.10*max(0.,y-1.30))))*step(1.24,y)*.7);
        }
        if(tem(ALCA)&&B.z>-.06){float k=1.-smoothstep(-w,w,abs(x-.128)-.020);c0=mix(c0,vec3(.13,.12,.14),k*step(1.16,y));fio=max(fio,(1.-smoothstep(.002,.002+w,abs(abs(x-.128)-.020)))*step(1.16,y));}
        ao=mix(.80,1.,sat((.20-x)/.06+.2));
      }
    }
    // A firefighter's coat: bands that shine, at the sleeves, the waist, the legs.
    if(tem(FARDA)&&!pele){float d=braco?abs(x-.56):perna?abs(y-.32):abs(y-1.15),a=1.-smoothstep(-w,w,d-.040),b=1.-smoothstep(-w,w,d-.018);c0=mix(mix(c0,vec3(.84,.92,.18),a),vec3(.86,.89,.92),b);brilho+=.35*b;fio=max(fio,(1.-smoothstep(.0022,.0022+w,abs(d-.040)))*.6);}
  }else if(tipo==1){cabelo=true;c0=vCab;ao=.86;}
  else if(tipo==3){c0=vBaixo;fio=(1.-smoothstep(.003,.003+w,abs(y-1.03)))*.7;ao=mix(.8,1.,sat((1.0-y)*2.6));if(tem(XADREZ)){float a=step(.5,fract(atan(B.x,B.z+.03)*2.6)),b=step(.5,fract(y*13.));c0=mix(c0,vSeg,(a+b)*.35);}}
  else if(tipo==5){float s=smoothstep(-w,w,.026-y);c0=mix(vCima,vec3(.90,.89,.86),s);brilho=.3;fio=(1.-smoothstep(.002,.002+w,abs(y-.026)))*.6;}
  else if(tipo==6){pele=true;c0=vPele;}
  else if(tipo==4){brilho=.35;fio=0.;}
  else if(tipo==7){c0=vec3(.05,.05,.07);luz=step(.35,dot(normalize(vN),V))*.9;brilho=.8;}
  float nl=dot(N,sun),nv=sat(dot(N,V)),ceu=1.,sombra=night<.999?sunlit(vP,N,ceu):1.;sombra*=lit*(1.-night);
  float k=(smoothstep(-.06,.10,nl)*.62+smoothstep(.30,.52,nl)*.38)*sombra*mix(1.,ao,.6),alto=N.y*.5+.5;
  vec3 frio=mix(vec3(.40,.38,.58),vec3(.60,.62,.80),alto),quente=vec3(1.10,1.02,.90);if(pele)frio=mix(vec3(.56,.40,.44),vec3(.72,.60,.64),alto);
  vec3 c=c0*mix(frio,quente,k)*mix(.55,1.,ao);if(pele)c+=c0*vec3(.20,.03,.0)*smoothstep(.0,.12,nl)*(1.-smoothstep(.12,.40,nl))*sombra;
  c=mix(c,c0*(mix(vec3(.62,.66,.80),vec3(.82,.87,.98),alto)*(1.-k)+vec3(1.12,1.07,.98)*k)*mix(.6,1.,ao),.75*mist.z);
  c*=mix(vec3(1.),vec3(.60,.63,.90),night);
  // At night the shops and the great screens light them, now one colour, now another.
  if(night>.01){float q=sin(vP.x*.09+vP.z*.13+time*.5);c+=c0*mix(vec3(.10,.24,.34),vec3(.36,.12,.26),.5+.5*q)*night*(.35+.65*sat(N.y*.2+.6))*ao;}
  if(cabelo){float t=sat(dot(normalize(N+vec3(0.,.35,0.)),normalize(sun+V)));c+=(c0*.9+.05)*smoothstep(.84,.92,t)*(.3+.6*sombra)*(1.-.6*night);}
  #ifdef FINO
  else{float h=pow(sat(dot(N,normalize(sun+V))),mix(6.,90.,brilho));c+=vec3(1.,.95,.86)*smoothstep(.45,.75,h)*brilho*.5*sombra;}
  float virada=dot(N,normalize(sun-V*dot(sun,V)));vec3 aro=mix(vec3(.42,.58,1.),vec3(1.,.86,.62),smoothstep(-.1,.4,virada)*lit*(1.-night));if(night>.5)aro=mix(aro,vec3(.45,.55,1.15),.8);
  c+=aro*smoothstep(.28,.62,pow(1.-nv,2.6))*(.16+.40*smoothstep(.0,.6,virada))*(pele?.45:cabelo?.16:.7);
  c=mix(c,c*.30+vec3(.004,.004,.02),sat(fio)*.75);
  #endif
  #ifdef CITY_LIGHTS
  for(int i=0;i<6;i++){if(i>=lightCount)break;vec3 d=lantern[i].xyz-vP;float q=dot(d,d),a=1.-q*lantern[i].w;if(a<=0.)continue;c+=flare[i].rgb*flare[i].w*a*a*(c0*.75+.03)*sat(.15+.85*dot(N,d*inversesqrt(q+.001)))*(.45+.6*night)*ao;}
  #endif
  c=mix(c,vec3(.55,.80,1.05),luz);c*=1.-.14*mist.w;
  gl_FragColor=vec4(max(c,vec3(.004)),TINTA);
}`;function de(i,N,P,v,S=!1){const h={TINTA:v?"0.":"1."};return S&&(h.GIRO=1),v&&(h.FINO=1),i.lightCount&&(h.CITY_LIGHTS=1),new Z({name:"Povo"+(v?"":" ao longe"),side:J,defines:h,uniforms:{...i,ossos:{value:N},coluna:{value:P.coluna},cabeca:{value:P.cabeca}},vertexShader:he,fragmentShader:pe.replace("/* sombra */",fe)})}const ge=i=>new Z({name:"Povo • sombra",side:J,defines:{FINO:1,...i.defines.GIRO&&{GIRO:1}},uniforms:i.uniforms,colorWrite:!1,vertexShader:j+$+"void main(){vec3 P,N;gl_Position=poe(P,N)?projectionMatrix*viewMatrix*vec4(P,1.):vec4(2.,2.,2.,1.);}",fragmentShader:"void main(){gl_FragColor=vec4(1.);}"});export{xe as T,be as c,ge as s,de as t};
