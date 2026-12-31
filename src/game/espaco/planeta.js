// The Earth as one picture, from just over the clouds of a city to the whole
// ball of it: every line of sight is met with the sphere by sums, so that
// there is no edge or facet to it at any height. What is on the ground comes
// from five pictures, each a part of the next: the city, the land round it,
// two hundred kilometres, its corner of the world, the world. And the clouds
// change for larger ones as they fall away.
//
// A unit is 1/400 of the way to the middle. Local axes: x east, y north, z up.
import * as T from 'three'
import {FOTOS,NORTE,DENSO,carrega} from './ceu.js'

export const R=400,METRO=1/4800,LARGO=[1,1,200/6371*R,2400/6371*R]
const arquivos={
  'goiania-1':new URL('../../../art/espaco/chao/goiania-1.webp',import.meta.url),'goiania-2':new URL('../../../art/espaco/chao/goiania-2.webp',import.meta.url),'goiania-3':new URL('../../../art/espaco/chao/goiania-3.webp',import.meta.url),'goiania-4':new URL('../../../art/espaco/chao/goiania-4.webp',import.meta.url),
  'manhattan-1':new URL('../../../art/espaco/chao/manhattan-1.webp',import.meta.url),'manhattan-3':new URL('../../../art/espaco/chao/manhattan-3.webp',import.meta.url),'manhattan-4':new URL('../../../art/espaco/chao/manhattan-4.webp',import.meta.url),
  'shibuya-1':new URL('../../../art/espaco/chao/shibuya-1.webp',import.meta.url),'shibuya-2':new URL('../../../art/espaco/chao/shibuya-2.webp',import.meta.url),'shibuya-3':new URL('../../../art/espaco/chao/shibuya-3.webp',import.meta.url),'shibuya-4':new URL('../../../art/espaco/chao/shibuya-4.webp',import.meta.url),
  'bistro-2':new URL('../../../art/espaco/chao/bistro-2.webp',import.meta.url),'bistro-3':new URL('../../../art/espaco/chao/bistro-3.webp',import.meta.url),'bistro-4':new URL('../../../art/espaco/chao/bistro-4.webp',import.meta.url)
}
const nuvem=new URL('../../../art/espaco/nuvem.webp',import.meta.url).href

export function planeta(u,low){
  const nada=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);nada.needsUpdate=true
  const uni={...u,alto:{value:640},cam:{value:new T.Matrix3()},geo:{value:new T.Matrix3()},tela:{value:new T.Vector2(1,1)},casa:{value:new T.Vector2()},aqui:{value:new T.Matrix3()},eixo:{value:new T.Vector4(1,0,0,-1)},
    c1:{value:nada},c2:{value:nada},c3:{value:nada},c4:{value:nada},onde1:{value:new T.Vector3(0,0,1)},onde2:{value:new T.Vector3(0,0,1)},tem:{value:new T.Vector4()},grao:{value:nada},noite:{value:0},tarde:{value:0},
    zenite:{value:new T.Vector4(0,0,0,0)},claro:{value:new T.Vector3(1,1,1)},escuro:{value:new T.Vector3(.6,.73,.9)}}
  const mat=new T.ShaderMaterial({name:'Planeta',defines:{FOLHAS:low?2:3},transparent:true,depthTest:false,depthWrite:false,uniforms:uni,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec2 s;void main(){s=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D terra,nuvens,regioes,c1,c2,c3,c4,grao;uniform float alto,time,sel,noite,tarde;uniform vec3 luz,claro,escuro,onde1,onde2;uniform mat3 cam,geo,aqui;uniform vec2 tela,casa;uniform vec4 eixo,tem,zenite;varying vec2 s;
      const float R=${R.toFixed(1)};
      ${DENSO}
      // Where a line of sight first meets a sphere h over the ground; -1 past it.
      float bate(vec3 r,float h){float e=alto-h,b=-r.z*(R+alto),c=e*(2.*R+alto+h),q=b*b-c;if(q<0.||b<0.&&c>0.)return -1.;return c>0.?c/(b+sqrt(q)):-1.;}
      // A point seen from the city's own middle: in units, x east, y north; and
      // in metres, by the axes of its streets.
      vec3 daqui(vec3 P){return aqui*(geo*normalize(vec3(P.xy,P.z+R+alto)))*R;}
      vec2 metros(vec2 q){return vec2(dot(q,eixo.xy),dot(q,eixo.zw))*4800.;}
      float dentro(vec2 v,float m){vec2 k=abs(v-.5);return smoothstep(.5,.5-m,max(k.x,k.y));}
      vec4 nuvemDe(vec2 m,float cob,vec2 sol,float passoSol){vec2 d=densoLuz(grao,m,time*.6,.12,sol*passoSol);float a=smoothstep(cob,cob+.085,d.x);return vec4(clamp(.62+d.y*2.7+(d.x-cob)*.42,0.,1.),a,0.,0.);}
      void main(){
        vec3 r=normalize(cam*vec3(s*tela,-1.));
        float t=bate(r,0.),perto=1.-smoothstep(20.,90.,alto);
        vec3 cor=vec3(0.);float cobre=0.;
        // --- The air, from the edge of it all outwards ---------------------------
        float dD=R+alto,horizonte=asin(clamp(R/dD,0.,1.)),ang=acos(clamp(-r.z,-1.,1.))-horizonte;
        float faixa=max(asin(clamp((R+24.)/dD,0.,1.))-horizonte,1.05*exp(-max(0.,alto-.5)*.42));if(alto<24.)faixa=max(faixa,1.5*exp(-alto*.16));
        float claroB=mix(.30+.80*smoothstep(-.35,.5,dot(vec3(r.xy/max(1e-4,length(r.xy))*cos(horizonte),sin(horizonte)),luz)),1.,perto);
        float fa=fwidth(ang)*1.4+1e-6;
        if(ang>-2.*fa||t<=0.){
          float k=clamp(ang/faixa,0.,1.),a=pow(1.-k,mix(3.2,1.7,perto));
          vec3 c=mix(mix(vec3(.74,.88,.98),vec3(1.05,.62,.42),tarde),vec3(.26,.58,1.),smoothstep(0.,.16+.10*tarde,k));c=mix(c,vec3(.05,.16,.52),smoothstep(.12,.72,k));
          a*=claroB*mix(1.,.30,noite);cor=c*a;cobre=a*.96;
          // Overhead, for whoever looks up on their way out (cosmos/): the last of the sky.
          float z=zenite.w*exp(-max(0.,alto-.54)*.27);if(z>.002){float m=max(a,z);cor=mix(zenite.rgb,c*claroB*mix(1.,.30,noite),clamp(a*1.15,0.,1.))*m;cobre=max(cobre,m);}
        }
        if(t>0.){
          vec3 P=r*t,N=normalize(vec3(P.xy,P.z+dD)),Q=daqui(P);vec2 q=Q.xy;float ca=smoothstep(0.,40.,Q.z);
          // --- The ground --------------------------------------------------------
          vec3 G=geo*N;float lat=asin(clamp(G.y,-1.,1.)),lon=atan(G.x,G.z);
          vec2 uv=vec2(lon/6.2831853+.5,lat/3.14159265+.5),dx=dFdx(uv),dy=dFdy(uv);if(abs(dx.x)>.5)dx.x-=sign(dx.x);if(abs(dy.x)>.5)dy.x-=sign(dy.x);
          vec3 c=textureGrad(terra,uv,dx,dy).rgb;float polo=abs(uv.y-.5)*2.;c=mix(c,vec3(.90,.95,.985),smoothstep(.915,.965,polo));
          float dl=lon-casa.y;dl-=6.2831853*floor(dl/6.2831853+.5);vec2 v4=vec2(dl*cos(lat),lat-casa.x)*(R/${LARGO[3].toFixed(3)})+.5;
          vec2 j=metros(q),v3=q/${LARGO[2].toFixed(4)}+.5,v2=vec2(j.x-onde2.x,onde2.y-j.y)/onde2.z+.5,v1=vec2(j.x-onde1.x,onde1.y-j.y)/onde1.z+.5;
          vec2 g4x=dFdx(v4),g4y=dFdy(v4);if(max(abs(g4x.x),abs(g4y.x))>.5){g4x=vec2(0.);g4y=vec2(0.);}
          float k4=dentro(v4,.10)*tem.w*ca,k3=dentro(v3,.12)*tem.z*ca,kp=ca*(1.-smoothstep(36.,80.,alto)),k2=dentro(v2,.08)*tem.y*kp,k1=dentro(v1,.05)*tem.x*kp;
          vec3 f4=textureGrad(c4,v4,g4x,g4y).rgb,f3=texture2D(c3,v3).rgb,f2=texture2D(c2,v2).rgb,f1=texture2D(c1,v1).rgb;
          c=mix(c,f4,k4*(1.-smoothstep(330.,560.,alto)));c=mix(c,f3,k3*(1.-smoothstep(70.,150.,alto)));c=mix(c,f2,k2);c=mix(c,f1,k1);
          // A grain for what is near.
          float gr=texture2D(grao,q*.9/max(.35,alto)+.13).g*.5+texture2D(grao,q*3.7/max(.35,alto)+.7).g*.5;c*=1.+(gr-.5)*.22*perto;
          float mar=smoothstep(.06,.22,c.b-max(c.r,c.g)*.92),d=dot(N,luz);
          float l=.30+.34*smoothstep(-.10,.06,d)+.24*smoothstep(.28,.40,d)+.16*smoothstep(.62,.74,d);l=mix(l,1.04,perto*.7);
          float se=sel<1.?0.:1.-smoothstep(10.,20.,abs(textureGrad(regioes,uv,dx,dy).r*255.-sel)),w=fwidth(se);se*=1.-perto;w*=1.-perto;
          c=mix(c,vec3(1.,.90,.30),se*(.30+.20*sin(time*5.)));c=mix(c,vec3(1.,.97,.75),smoothstep(.02,.4,w)*.9);
          // --- Clouds: three sizes, and then the world's own ----------------------
          float p0=1.-smoothstep(1.1,4.2,alto),p1=smoothstep(.9,3.4,alto)*(1.-smoothstep(9.,34.,alto)),p2=smoothstep(7.,26.,alto)*(1.-smoothstep(70.,210.,alto)),pg=smoothstep(60.,200.,alto);
          vec2 sol=normalize(luz.xy);vec4 n=vec4(0.);float sombra=0.,luzN=0.;
          if(p0>.004){
            // Three sheets, the higher ones with less left of them.
            float al=0.,lu=0.;for(int i=0;i<FOLHAS;i++){float f=float(i)/float(FOLHAS-1),h=mix(1180.,1400.,f)*${METRO.toFixed(8)},tt=bate(r,h);if(tt<=0.)continue;vec2 m=metros(daqui(r*tt).xy);vec2 D=densoLuz(grao,m,time,.09,vec2(-90.,70.));float li=mix(.500,.735,pow(f,1.35)),a=smoothstep(li,li+.05+.05*(1.-f),D.x);lu=mix(lu,clamp(.30+.58*f+D.y*2.6+(D.x-li)*.35,0.,1.),a);al=al+(1.-al)*a*.92;}
            float so=denso(grao,j+vec2(620.,480.),time,.08);sombra+=p0*smoothstep(.49,.60,so)*.42;n.y+=p0*al;luzN+=p0*al*lu;}
          if(p1>.004){vec4 a=nuvemDe(j/7.,.54,vec2(-.8,.6),110.);sombra+=p1*smoothstep(.54,.625,denso(grao,(j+vec2(3000.,2200.))/7.,time*.6,.12))*.34;n.y+=p1*a.y*.93;luzN+=p1*a.y*.93*a.x;}
          if(p2>.004){vec4 a=nuvemDe(j/50.+900.,.545,vec2(-.8,.6),120.);sombra+=p2*smoothstep(.545,.63,denso(grao,(j+vec2(17000.,13000.))/50.+900.,time*.6,.12))*.30;n.y+=p2*a.y*.92;luzN+=p2*a.y*.92*a.x;}
          if(pg>.004){vec2 v=vec2(time*.0016,0.);
            // Round the poles laid flat, not drawn out along the lines of the map.
            float cp=smoothstep(.46,.72,polo),fc=mix(textureGrad(nuvens,uv+v,dx,dy).r,texture2D(nuvens,mat2(.8,.6,-.6,.8)*G.xz*vec2(.30,.60)+vec2(.31,.4)+v).r,cp),a=smoothstep(.10,.75,fc),so=textureGrad(nuvens,uv+v+vec2(.006,.004),dx,dy).r;sombra+=pg*.38*smoothstep(.2,.8,so);n.y+=pg*a*(.93-.35*se);luzN+=pg*a*.93;}
          c*=1.-sombra;c=mix(c*vec3(.30,.38,.72),c,l)*(.62+.52*l);
          vec3 H=normalize(luz+normalize(-P));float br=dot(N,H)+.010*sin(uv.x*5650.)*sin(uv.y*2200.);c+=mar*(1.-n.y)*vec3(.60,.78,.9)*(.34*smoothstep(.978,.990,br)+.12*smoothstep(.93,.965,br))*(1.-perto*.7);
          vec3 cn=mix(escuro,claro,n.y>.001?clamp(luzN/n.y,0.,1.):1.)*mix(.50+.52*l,1.,perto);c=mix(c,cn,clamp(n.y,0.,1.));
          // The air between.
          float te=alto>5.?max(0.,bate(r,5.)):0.,caminho=t-te,L=mix(2.0,mix(9.,46.,smoothstep(4.,30.,alto)),smoothstep(.5,3.6,alto));
          c=mix(c,mix(mix(vec3(.66,.80,.93),vec3(.80,.62,.66),tarde),vec3(.42,.74,1.)*(.35+.75*l),1.-perto),(1.-exp(-caminho/L))*mix(.80,.97,perto));
          float fr=1.-max(0.,dot(N,normalize(-P)));c=mix(c,vec3(.42,.74,1.)*(.35+.75*l),.85*pow(fr,2.6)*(1.-perto));
          c*=mix(vec3(1.),vec3(.24,.29,.50),noite)*mix(vec3(1.),vec3(1.02,.88,.88),tarde);
          float borda=smoothstep(0.,fa,-ang);cor=mix(cor,c,borda);cobre=mix(cobre,1.,borda);
        }
        gl_FragColor=vec4(cor,cobre);
      }`})
  const folha=new T.Mesh(new T.PlaneGeometry(2,2),mat);folha.frustumCulled=false;folha.renderOrder=2
  const cache=new Map(),pega=n=>{if(!arquivos[n])return Promise.resolve(null);if(!cache.has(n))cache.set(n,carrega(arquivos[n].href,{repete:false}));return cache.get(n)}
  let atual=''
  // The pictures of one city, on the ground where it is.
  async function lugar(id,lat,lon){
    if(atual===id)return;atual=id
    const [a,b,c,d]=await Promise.all([1,2,3,4].map(i=>pega(id+'-'+i)));if(atual!==id)return
    uni.c1.value=a??nada;uni.c2.value=b??nada;uni.c3.value=c??nada;uni.c4.value=d??nada;uni.tem.value.set(a?1:0,b?1:0,c?1:0,d?1:0)
    const F=FOTOS[id]??{};if(F[1])uni.onde1.value.set(...F[1]);if(F[2])uni.onde2.value.set(...F[2])
    const n=NORTE[id];if(n)uni.eixo.value.set(0,1,1,0);else uni.eixo.value.set(1,0,0,-1)
    uni.casa.value.set(lat*Math.PI/180,lon*Math.PI/180)
  }
  const pronto=carrega(nuvem).then(t=>{uni.grao.value=t})
  return {folha,uni,lugar,pronto,pega}
}
