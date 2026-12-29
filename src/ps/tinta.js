// Paint, wherever it goes: balls on their way, splashes on walls and
// floors, drops, clouds; and what lies about or flies: balloons, cans, what
// was let fall, and the bucket itself. Each sort is one draw, with a fixed
// number of places used in turn.
import * as T from 'three'
import {TELA} from './mapa.js'
import {malha,pele} from './modelos.js'
import {ARMAS} from './armas.js'
const {min,max,abs,sin,cos,PI,hypot,random,floor,sqrt}=Math
// Four splashes, painted once.
function borroes(low){
  const S=low?128:256,c=document.createElement('canvas');c.width=c.height=2*S;const g=c.getContext('2d');let s=11;const r=()=>(s=s*16807%2147483647)/2147483647
  for(let k=0;k<4;k++){
    g.save();g.translate((k&1)*S+S/2,(k>>1)*S+S/2);g.scale(S/2,S/2);g.beginPath();g.rect(-.98,-.98,1.96,1.96);g.clip();g.fillStyle='#fff';g.filter=`blur(${S/170}px)`
    const n=26+floor(r()*8),R=Array.from({length:n},()=>.34+.16*r()+(r()<.32?.18*r():0));g.beginPath();for(let i=0;i<=n;i++){const a=i/n*2*PI,b=(i+.5)/n*2*PI,q=R[i%n],w=(q+R[(i+1)%n])/2*.86;i?g.quadraticCurveTo(q*cos(a)*1.12,q*sin(a)*1.12,w*cos(b),w*sin(b)):g.moveTo(w*cos(b),w*sin(b))}g.fill()
    for(let i=0;i<9;i++){const a=r()*2*PI,d=.42+.30*r(),l=.10+.16*r(),w=.02+.03*r();g.beginPath();g.moveTo(d*.6*cos(a-w*2),d*.6*sin(a-w*2));g.lineTo((d+l)*cos(a),(d+l)*sin(a));g.lineTo(d*.6*cos(a+w*2),d*.6*sin(a+w*2));g.fill();g.beginPath();g.arc((d+l)*cos(a),(d+l)*sin(a),w*1.1,0,7);g.fill()}
    for(let i=0;i<24;i++){const a=r()*2*PI,d=.5+.44*r();g.beginPath();g.arc(d*cos(a),d*sin(a),.010+.030*r()*(1.1-d),0,7);g.fill()}
    g.restore()
  }
  const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t
}
const quadro=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);return g}
const inst=(g,nome,n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(n*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(nome,a);return a}

export function tinta({A,u,claro,M,low=false}){
  const grupo=new T.Group(),mapaB=borroes(low),cor=new T.Color(),l3=new T.Vector3();grupo.name='Tinta'
  // --- On walls and floors -------------------------------------------------------------
  const ND=low?90:200,gd=quadro(),dP=inst(gd,'lugar',ND,4),dN=inst(gd,'nor',ND,4),dC=inst(gd,'cor',ND,3),dL=inst(gd,'luz',ND,4);gd.instanceCount=0;let nd=0
  const marcas=new T.Mesh(gd,new T.ShaderMaterial({name:'Borrões',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:T.DoubleSide,uniforms:{...u,map:{value:mapaB},agora:{value:0}},
    vertexShader:'attribute vec4 lugar,nor,luz;attribute vec3 cor;uniform float agora;varying vec2 q,uvv;varying vec3 vC,vL,vN,vP;varying float d;void main(){vec3 n=nor.xyz,a=abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),t=normalize(cross(a,n)),b=cross(n,t);float c=cos(nor.w),s=sin(nor.w),e=min(1.,(agora-luz.w)*9.+.25);vec2 p=mat2(c,s,-s,c)*position.xy*lugar.w*e;vec3 P=lugar.xyz+t*p.x+b*p.y+n*.012;float k=floor(fract(nor.w*7.3)*4.);uvv=(position.xy*.5+.5)*.5+vec2(mod(k,2.),floor(k/2.))*.5;q=position.xy;vC=cor;vL=luz.xyz;vN=n;vP=P;vec4 v=viewMatrix*vec4(P,1.);d=length(v.xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader:`uniform sampler2D map;uniform vec3 sol;varying vec2 q,uvv;varying vec3 vC,vL,vN,vP;varying float d;${TELA}void main(){float a=texture2D(map,uvv).a;if(a<.4)discard;float h=smoothstep(.45,.95,a);vec3 v=normalize(cameraPosition-vP),n=normalize(vN+(1.-h)*.0+.35*vec3(dFdx(a),dFdy(a),0.)),H=normalize(v+sol);float e=pow(max(dot(n,H),0.),60.)*.7+.05;gl_FragColor=vec4(naTela(vC*vL*(.80+.28*h)+vL*e*h,d),smoothstep(.4,.62,a)*.97);}`}))
  marcas.frustumCulled=false;marcas.renderOrder=2;grupo.add(marcas)
  function mancha(x,y,z,nx,ny,nz,r,c,t){const i=nd++%ND;cor.set(c);claro(x+nx*.3,z+nz*.3,l3);const k=ny>.5?1.1:ny<-.5?.6:.85;dP.setXYZW(i,x,y,z,r);dN.setXYZW(i,nx,ny,nz,random()*2*PI);dC.setXYZ(i,cor.r,cor.g,cor.b);dL.setXYZW(i,l3.x*k,l3.y*k,l3.z*k,t);gd.instanceCount=min(nd,ND);for(const a of [dP,dN,dC,dL]){a.addUpdateRange?.(i*a.itemSize,a.itemSize);a.needsUpdate=true}}
  // --- Balls and drops --------------------------------------------------------------------
  const NG=low?110:240,gg=quadro(),gP=inst(gg,'lugar',NG,4),gV=inst(gg,'risco',NG,4),gC=inst(gg,'cor',NG,4),g_=Array.from({length:NG},()=>({t:9,vida:0}));let ng=0
  const gotas=new T.Mesh(gg,new T.ShaderMaterial({name:'Gotas',transparent:true,depthWrite:false,uniforms:{...u},
    vertexShader:'attribute vec4 lugar,risco,cor;varying vec2 q;varying vec4 vC;varying float d;void main(){q=position.xy;vC=cor;vec4 a=viewMatrix*vec4(lugar.xyz,1.),b=viewMatrix*vec4(lugar.xyz-risco.xyz,1.);vec2 e=a.xy/max(.1,-a.z)-b.xy/max(.1,-b.z);float l=length(e);vec2 t=l>1e-5?e/l:vec2(1.,0.),n=vec2(-t.y,t.x);vec4 p=mix(b,a,position.x*.5+.5);p.xy+=(t*position.x+n*position.y)*lugar.w;d=length(a.xyz);gl_Position=lugar.w>0.?projectionMatrix*p:vec4(0.,0.,2.,1.);}',
    fragmentShader:`varying vec2 q;varying vec4 vC;varying float d;${TELA}void main(){float r=length(q);if(r>1.)discard;vec3 c=vC.rgb*(1.05-.35*r)+vec3(.55)*smoothstep(.45,.1,length(q-vec2(.3,.35)));gl_FragColor=vec4(naTela(c,d),vC.a*smoothstep(1.,.8,r));}`}))
  gotas.frustumCulled=false;gotas.renderOrder=4;grupo.add(gotas)
  function gota(x,y,z,vx,vy,vz,r,c,vida,o={}){const p=g_[ng++%NG];Object.assign(p,{x,y,z,vx,vy,vz,r,vida,t:0,g:o.g??14,risco:o.risco??.012,solo:o.solo??-99,fim:o.fim??null});cor.set(c);claro(x,z,l3);const k=.55+.45*min(1,(l3.x+l3.y+l3.z)/3);p.c=[cor.r*k,cor.g*k,cor.b*k]}
  // From the muzzle to where it lands; what it does there comes with it.
  function bala(o,fim,c,chega,r=.024){const dx=fim.x-o.x,dy=fim.y-o.y,dz=fim.z-o.z,l=hypot(dx,dy,dz)||1,V=105;gota(o.x,o.y,o.z,dx/l*V,dy/l*V,dz/l*V,r,c,l/V,{g:0,risco:.013,fim:chega})}
  function espirra(x,y,z,nx,ny,nz,c,n=7,v=2.6,r=.020){if(low)n=Math.ceil(n*.6);for(let i=0;i<n;i++){const a=random()*2*PI,s=v*(.3+random());gota(x+nx*.03,y+ny*.03,z+nz*.03,nx*s+cos(a)*v*.6*random(),ny*s+v*(.2+.5*random()),nz*s+sin(a)*v*.6*random(),r*(.5+random()),c,.35+.35*random())}}
  // --- Clouds -------------------------------------------------------------------------------
  const PN=low?9:16,NN=3*PN,gn=quadro(),nP=inst(gn,'lugar',NN,4),nD=inst(gn,'dado',NN,4);gn.instanceCount=0
  const nuvens=new T.Mesh(gn,new T.ShaderMaterial({name:'Fumacê',transparent:true,depthWrite:false,uniforms:{...u,luz:{value:new T.Vector3(1,1,1)}},vertexShader:'attribute vec4 lugar,dado;varying vec2 q;varying float a,s,d;void main(){q=position.xy;a=dado.x;s=dado.y;vec4 v=viewMatrix*vec4(lugar.xyz,1.);v.xy+=position.xy*lugar.w;d=length(v.xyz);gl_Position=projectionMatrix*v;}',
    fragmentShader:`uniform vec3 luz;uniform float t;varying vec2 q;varying float a,s,d;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}${TELA}void main(){float r=length(q);if(r>1.)discard;float n=N(q*2.2+s+t*.12)*.65+N(q*5.1-s)*.35,k=smoothstep(1.,.35,r+.42*(n-.5));vec3 c=luz*(.62+.20*q.y+.18*n);gl_FragColor=vec4(naTela(c,0.),k*a*smoothstep(.25,1.1,d));}`}))
  nuvens.frustumCulled=false;nuvens.renderOrder=6;grupo.add(nuvens)
  // --- Things ------------------------------------------------------------------------------------
  const coisas=[],mats=new Map()
  function coisa(id,c){const m=pele(u);m.uniforms.tinta.value.set(c);const o=malha(A[id],m);o.visible=false;grupo.add(o);const q={o,m,id,livre:true};coisas.push(q);return q}
  const pega=(id,c)=>{const q=coisas.find(q=>q.livre&&q.id===id)??coisa(id,c);q.livre=false;q.m.uniforms.tinta.value.set(c);q.o.visible=true;return q}
  const solta=q=>{q.livre=true;q.o.visible=false},ilumina=(q,x,z,cam)=>{claro(x,z,q.m.uniforms.luz.value);q.m.uniforms.olho.value.copy(cam.position)}
  void mats
  const brilho=new T.Sprite(new T.SpriteMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.2,'#ffffffc0');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:'#ff3a2a'}));brilho.visible=false;grupo.add(brilho)
  let pisca=0,balde=null
  const chao=new Map(),ar=new Map()

  function passo(dt,G,cam,cores){
    const t=G.t;marcas.material.uniforms.agora.value=t
    for(let i=0;i<NG;i++){
      const p=g_[i];if(p.t>=p.vida){if(p.vivo){p.vivo=false;gP.setW(i,0);gP.needsUpdate=true}continue}
      p.vivo=true;p.t+=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.t>=p.vida&&p.fim){p.fim();p.fim=null}
      const a=p.g?min(1,(p.vida-p.t)*5):1;gP.setXYZW(i,p.x,p.y,p.z,p.t>=p.vida?0:p.r*(p.g?1-.4*p.t/p.vida:1));gV.setXYZW(i,p.vx*p.risco,p.vy*p.risco,p.vz*p.risco,0);gC.setXYZW(i,p.c[0],p.c[1],p.c[2],a)
    }
    gP.needsUpdate=gV.needsUpdate=gC.needsUpdate=true
    let k=0;for(const n of G.nuvens.slice(-3)){claro(n.x,n.z,nuvens.material.uniforms.luz.value);for(let i=0;i<PN;i++){const a=i*2.399+(n.t*.05),r=n.r*.62*sqrt((i+.5)/PN),y=.35+((i*7)%PN)/PN*1.9;nP.setXYZW(k,n.x+r*cos(a),n.y+y*min(1,n.r/2.4),n.z+r*sin(a),n.r*(.46+.10*((i*5)%3)));nD.setXYZW(k,.90*min(1,n.t*2.5)*min(1,(ARMAS.fumace.dura-n.t)/1.8),i*3.7,0,0);k++}}
    gn.instanceCount=k;if(k){nP.needsUpdate=nD.needsUpdate=true}
    // what is in the air
    for(const [id,q] of ar)if(!G.voando.some(o=>o.id===id)){solta(q);ar.delete(id)}
    for(const o of G.voando){let q=ar.get(o.id);if(!q)ar.set(o.id,q=pega(o.q,cores[G.acha(o.por)?.time??0]));q.o.position.set(o.x,o.y,o.z);q.o.rotation.set(o.t*7,o.t*4,0);ilumina(q,o.x,o.z,cam)}
    // what lies on the floor
    for(const [id,q] of chao)if(!G.chao.some(o=>o.id===id)){solta(q);chao.delete(id)}
    for(const o of G.chao){let q=chao.get(o.id);if(!q){chao.set(o.id,q=pega(o.arma,'#ffffff'));q.o.position.set(o.x,o.y+.045,o.z);q.o.rotation.set(0,(o.x*7+o.z*3)%6.28,PI/2,'YXZ')}q.o.visible=hypot(o.x-cam.position.x,o.z-cam.position.z)<30;if(q.o.visible)ilumina(q,o.x,o.z,cam)}
    // the bucket
    const B=G.bomba,ha=B.onde==='chao'||B.onde==='plantada'||B.onde==='limpa';if(ha&&!balde)balde=pega('bomba',cores[G.ataque]);if(!ha&&balde){solta(balde);balde=null}
    if(balde){balde.o.position.set(B.x,B.y+.115,B.z);balde.o.rotation.set(0,B.x*3,0);balde.m.uniforms.tinta.value.set(cores[G.ataque]);ilumina(balde,B.x,B.z,cam)}
    pisca=max(0,pisca-dt*7);brilho.visible=B.onde==='plantada'&&pisca>.02;if(brilho.visible){brilho.position.set(B.x,B.y+.42,B.z);brilho.scale.setScalar(.5+1.1*pisca);brilho.material.opacity=pisca}
  }
  // The balloon, and the bucket when it goes: paint on all that is near.
  function estoura(x,y,z,c,t,{r=4.6,n=26,grande=false}={}){
    for(let i=0;i<n;i++){const a=i/n*2*PI+random()*.4,e=grande?random()*1.2-.15:random()*1.3-.55,dx=cos(a)*cos(e),dy=sin(e),dz=sin(a)*cos(e),h=M.raio(x,y+.12,z,dx,dy,dz,grande?14:r);if(h)mancha(x+dx*h.t,y+.12+dy*h.t,z+dz*h.t,h.nx,h.ny,h.nz,(grande?.5:.24)+random()*(grande?.7:.30),c,t)}
    if(!grande)mancha(x,M.chao(x,z,y+.4,.05).y+.002,z,0,1,0,.85+.3*random(),c,t)
    const q=low?22:grande?90:46;for(let i=0;i<q;i++){const a=random()*2*PI,s=(grande?9:5.5)*(.3+random()),e=random()*1.4;gota(x,y+.2,z,cos(a)*cos(e)*s,sin(e)*s+2,sin(a)*cos(e)*s,(grande?.07:.045)*(.5+random()),c,.6+.6*random())}
  }
  return {grupo,mancha,bala,espirra,estoura,passo,bipe(){pisca=1},limpa(){nd=0;gd.instanceCount=0;for(const p of g_)p.t=9;for(const m of [chao,ar]){for(const q of m.values())solta(q);m.clear()}if(balde){solta(balde);balde=null}},
    solta(){grupo.traverse(o=>{if(o.isMesh&&o.geometry.isInstancedBufferGeometry)o.geometry.dispose();o.material?.map?.dispose?.();o.material?.dispose?.()});mapaB.dispose();grupo.removeFromParent()}}
}
void abs
