// The ten presidents in motion. Their shapes come ready (art/ps/gente.bin),
// on the same skeleton as the people of the street, from whom they also
// have their walk (art/herois/povo.bin). Everything above the waist is
// worked out here: where they aim, how they hold what they carry, how they
// load it. The turns of each go to the card as one row of a small texture.
import * as T from 'three'
import {TELA} from './mapa.js'
const {min,max,abs,hypot,sin,cos,PI,atan2,floor,sqrt,exp,acos}=Math
const NB=20,urlG=new URL('../../art/ps/gente.bin',import.meta.url),urlP=new URL('../../art/herois/povo.bin',import.meta.url)
const baixa=u=>fetch(u).then(r=>{if(!r.ok)throw Error('Gente '+r.status);return r.arrayBuffer()})
let pronto=null
export const gente=()=>pronto??=Promise.all([baixa(urlG),baixa(urlP)]).then(le).catch(e=>{pronto=null;throw e})
function le([b,q]){
  const n=new Int32Array(b,0,1)[0],c=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),base=4+n
  const h=new DataView(q).getUint32(0,true),cp=JSON.parse(new TextDecoder().decode(new Uint8Array(q,4,h))),PASSO=4*NB+3,M=new Int16Array(q,4+h,cp.linhas*PASSO),mov={}
  for(const k in cp.movimentos){const [de,q_,fps,laco]=cp.movimentos[k];mov[k]={de,q:q_,fps,laco:!!laco}}
  const lista={}
  for(const id in c.gente){
    const g=c.gente[id];lista[id]={id,J:Float32Array.from(g.juntas),cabeca:g.cabeca,alto:g.alto,braco:g.braco,formas:g.niveis.map(([em,np,nf])=>{
      const o=base+em,f=new T.BufferGeometry();f.setAttribute('position',new T.BufferAttribute(new Int16Array(b,o,4*np),4));f.setAttribute('nor',new T.BufferAttribute(new Int8Array(b,o+8*np,4*np),4,true));f.setAttribute('cor',new T.BufferAttribute(new Uint8Array(b,o+12*np,4*np),4,true));f.setAttribute('osso',new T.BufferAttribute(new Uint8Array(b,o+16*np,4*np),4));f.setIndex(new T.BufferAttribute(new Uint16Array(b,o+20*np,3*nf),1));f.boundingSphere=new T.Sphere(new T.Vector3(),1e9);return f})}
  }
  return {lista,pai:c.pai,mov,M,PASSO}
}

// --- Turns, four numbers each, in long arrays -------------------------------------------------
const vezes=(o,i,a,j,b,k)=>{const x=a[j],y=a[j+1],z=a[j+2],w=a[j+3],X=b[k],Y=b[k+1],Z=b[k+2],W=b[k+3];o[i]=w*X+x*W+y*Z-z*Y;o[i+1]=w*Y-x*Z+y*W+z*X;o[i+2]=w*Z+x*Y-y*X+z*W;o[i+3]=w*W-x*X-y*Y-z*Z}
const entre=(o,i,a,j,b,k,t)=>{const s=a[j]*b[k]+a[j+1]*b[k+1]+a[j+2]*b[k+2]+a[j+3]*b[k+3]<0?-t:t,u=1-t,x=a[j]*u+b[k]*s,y=a[j+1]*u+b[k+1]*s,z=a[j+2]*u+b[k+2]*s,w=a[j+3]*u+b[k+3]*s,l=1/(sqrt(x*x+y*y+z*z+w*w)||1);o[i]=x*l;o[i+1]=y*l;o[i+2]=z*l;o[i+3]=w*l}
const gira=(o,i,q,j,x,y,z)=>{const a=q[j],b=q[j+1],c=q[j+2],d=q[j+3],tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);o[i]=x+d*tx+b*tz-c*ty;o[i+1]=y+d*ty+c*tx-a*tz;o[i+2]=z+d*tz+a*ty-b*tx}
const deEuler=(o,i,x,y,z)=>{const a=cos(x/2),b=sin(x/2),c=cos(y/2),d=sin(y/2),e=cos(z/2),f=sin(z/2);// turned about y, then x, then z
  o[i]=b*c*e+a*d*f;o[i+1]=a*d*e-b*c*f;o[i+2]=a*c*f-b*d*e;o[i+3]=a*c*e+b*d*f}
// The turn whose columns are three axes.
function deEixos(o,i,xx,xy,xz,yx,yy,yz,zx,zy,zz){const t=xx+yy+zz;let s;if(t>0){s=.5/sqrt(t+1);o[i+3]=.25/s;o[i]=(yz-zy)*s;o[i+1]=(zx-xz)*s;o[i+2]=(xy-yx)*s}else if(xx>yy&&xx>zz){s=2*sqrt(max(1e-9,1+xx-yy-zz));o[i+3]=(yz-zy)/s;o[i]=.25*s;o[i+1]=(yx+xy)/s;o[i+2]=(zx+xz)/s}else if(yy>zz){s=2*sqrt(max(1e-9,1+yy-xx-zz));o[i+3]=(zx-xz)/s;o[i]=(yx+xy)/s;o[i+1]=.25*s;o[i+2]=(zy+yz)/s}else{s=2*sqrt(max(1e-9,1+zz-xx-yy));o[i+3]=(xy-yx)/s;o[i]=(zx+xz)/s;o[i+1]=(zy+yz)/s;o[i+2]=.25*s}}
const Q=new Float32Array(16*4),V=new Float32Array(48),L1=new Float32Array(4*NB+3),L2=new Float32Array(4*NB+3)

// How each thing is held: where the right hand is, from the shoulder or the
// neck, in metres (aside, up, ahead); how far the chest is turned.
const JEITO={longa:{do:11,p:[.075,-.045,.262],torce:-.52,ombro:1},curta:{do:11,p:[.085,-.05,.305],torce:-.40,ombro:1},pistola:{do:4,p:[-.035,-.10,.435],torce:-.10},faca:{do:11,p:[.03,-.10,.36],torce:-.2,uma:1},joga:{do:11,p:[-.02,.12,.12],torce:-.35,uma:1},bomba:{do:4,p:[-.10,-.44,.30],torce:0,duas:1}}

export function elenco(G,{u,claro,maximo=12,low=false}){
  const tex=new Float32Array(4*2*NB*maximo),ossos=new T.DataTexture(tex,2*NB,maximo,T.RGBAFormat,T.FloatType);ossos.needsUpdate=true
  const grupo=new T.Group();grupo.name='Gente';const vivos=[],livres=Array.from({length:maximo},(_,i)=>i)
  const base=new T.ShaderMaterial({name:'Gente',glslVersion:T.GLSL3,uniforms:{...u,ossos:{value:ossos},linha:{value:0},luz:{value:new T.Vector3(1,1,1)},tinta:{value:new T.Color()},manchas:{value:Array.from({length:5},()=>new T.Vector4())},quantas:{value:0},coberta:{value:0},brilha:{value:0},olho:{value:new T.Vector3()}},
    vertexShader:/* glsl */`
      in vec4 cor,osso,nor;uniform highp sampler2D ossos;uniform float linha;out vec4 vCor;out vec3 vN,vP,vR;out float vG,vD;
      vec3 gira(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
      void main(){
        vec3 p=position.xyz/14000.;int l=int(linha),a=int(osso.x+.5)*2,b=int(osso.y+.5)*2;float w=osso.z/255.;
        vec4 qa=texelFetch(ossos,ivec2(a,l),0);vec3 P=gira(qa,p)+texelFetch(ossos,ivec2(a+1,l),0).xyz,N=gira(qa,nor.xyz);
        if(w<.996){vec4 qb=texelFetch(ossos,ivec2(b,l),0);P=mix(gira(qb,p)+texelFetch(ossos,ivec2(b+1,l),0).xyz,P,w);N=mix(gira(qb,nor.xyz),N,w);}
        vec4 m=modelMatrix*vec4(P,1.),v=viewMatrix*m;vCor=cor;vG=nor.w;vN=mat3(modelMatrix)*N;vP=m.xyz;vR=p;vD=length(v.xyz);gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:/* glsl */`
      uniform vec3 luz,sol,tinta,olho;uniform vec4 manchas[5];uniform int quantas;uniform float coberta,brilha;in vec4 vCor;in vec3 vN,vP,vR;in float vG,vD;out vec4 saida;${TELA}
      float H(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float R(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+1.),f.x),f.y),f.z);}
      void main(){
        vec3 n=normalize(vN),v=normalize(olho-vP),a=pow(vCor.rgb,vec3(2.2));float g=vG;
        // paint, where it landed
        if(quantas>0||coberta>0.){float r=R(vR*26.)*.6+R(vR*61.)*.4,m=0.;for(int i=0;i<5;i++){if(i>=quantas)break;float d=length(vR-manchas[i].xyz)/manchas[i].w;m=max(m,smoothstep(.02,-.05,d-.62-.55*(r-.5)));}
          m=max(m,smoothstep(.02,-.06,r-coberta*.86));a=mix(a,tinta*(.72+.5*r),m*.97);g=mix(g,.9,m);}
        float s=dot(n,sol);vec3 c=a*luz*(.92+.62*s+.10*n.y),h=normalize(v+sol);float f=1.-max(dot(n,v),0.);
        c+=luz*(g*g*.55*pow(max(dot(n,h),0.),6.+70.*g)+(.10+.22*g)*f*f*f*(.5+.5*n.y+.35));
        c+=brilha*(.25+f)*vec3(1.,.95,.7);
        saida=vec4(naTela(c,vD),1.);
      }`})
  const sombras=sombra(maximo,u);grupo.add(sombras.malha)

  function novo(id,{tinta='#ffffff'}={}){
    const g=G.lista[id]??Object.values(G.lista)[0],linha=livres.shift()??0,mat=base.clone();for(const k in base.uniforms)if(k in u||k==='ossos')mat.uniforms[k]=base.uniforms[k]
    mat.uniforms.linha.value=linha;mat.uniforms.tinta.value.set(tinta)
    const no=new T.Group(),malha=new T.Mesh(g.formas[0],mat);malha.frustumCulled=false;no.add(malha);no.name='Presidente '+id;grupo.add(no)
    const o={id,g,no,malha,mat,linha,J:g.J,R:new Float32Array(4*NB),X:new Float32Array(3*NB),antesR:new Float32Array(4*NB),fase:acaso()*1,vel:0,lado:0,ag:0,cai:0,festa:0,festaQual:acaso()<.5?'festa':'danca',tFesta:acaso()*4,recuo:0,recarga:0,saca:1,pisca:0,arma:{m:new T.Matrix4(),q:new Float32Array(4),p:new Float32Array(3),estilo:'longa',esq:[0,0,.26],pente:[0,-.07,.13]},t:acaso()*9,n:0,visivel:true,tempo:0}
    vivos.push(o);return o
  }
  const acaso=Math.random
  function some(o){const i=vivos.indexOf(o);if(i<0)return;vivos.splice(i,1);livres.push(o.linha);o.no.removeFromParent();o.mat.dispose()}
  // Paint on them: `x,y,z` in the world, kept where it is on the body at rest.
  function mancha(o,x,y,z,r=.13){
    const c=cos(-o.no.rotation.y),s=sin(-o.no.rotation.y),dx=x-o.no.position.x,dz=z-o.no.position.z,px=dx*c+dz*s,py=y-o.no.position.y,pz=-dx*s+dz*c
    // by the bone it is nearest to
    let m=3,d=9;for(const i of [1,3,5,8,12,15,18]){const e=hypot(o.X[3*i]-px,o.X[3*i+1]-py,o.X[3*i+2]-pz);if(e<d){d=e;m=i}}
    const q=[-o.R[4*m],-o.R[4*m+1],-o.R[4*m+2],o.R[4*m+3]];gira(V,0,q,0,px-o.X[3*m],py-o.X[3*m+1],pz-o.X[3*m+2])
    const w=o.mat.uniforms.manchas.value[o.n%5];w.set(o.J[3*m]+V[0],o.J[3*m+1]+V[1],o.J[3*m+2]+V[2],r*(.8+.5*acaso()));o.n++;o.mat.uniforms.quantas.value=min(5,o.n)
  }
  const limpo=o=>{o.n=0;o.mat.uniforms.quantas.value=0;o.mat.uniforms.coberta.value=0;o.cai=0;o.festa=0}

  // One moment of a movement into L: twenty turns and where the waist is.
  function amostra(L,nome,t){
    const m=G.mov[nome]??G.mov.para,f=m.laco?((t%1)+1)%1*m.q:min(.999,t)*m.q,i=floor(f),k=f-i,a=(m.de+i)*G.PASSO,b=(m.de+(m.laco?(i+1)%m.q:min(m.q-1,i+1)))*G.PASSO,M=G.M
    for(let j=0;j<NB;j++)entre(L,4*j,M,a+4*j,M,b+4*j,k)
    for(let j=0;j<3;j++)L[4*NB+j]=(M[a+4*NB+j]*(1-k)+M[b+4*NB+j]*k)/16000
  }
  const mistura=(A,B,t)=>{for(let j=0;j<NB;j++)entre(A,4*j,A,4*j,B,4*j,t);for(let j=0;j<3;j++)A[4*NB+j]+=(B[4*NB+j]-A[4*NB+j])*t}
  // A bone from the one before it: turn known, or by its own turn L.
  const encaixa=(o,i)=>{const {J,R,X}=o,p=G.pai[i];gira(X,3*i,R,4*p,J[3*i]-J[3*p],J[3*i+1]-J[3*p+1],J[3*i+2]-J[3*p+2]);X[3*i]+=X[3*p];X[3*i+1]+=X[3*p+1];X[3*i+2]+=X[3*p+2]}
  const segue=(o,i,L)=>{encaixa(o,i);vezes(o.R,4*i,o.R,4*G.pai[i],L,4*i)}
  // The turn that takes a bone lying along (ax,ay,az) at rest, bending towards
  // (px,py,pz), to lie along (bx,by,bz), bending towards (qx,qy,qz).
  function aponta(R,i,ax,ay,az,px,py,pz,bx,by,bz,qx,qy,qz){
    const n=(k,x,y,z)=>{const l=1/(hypot(x,y,z)||1);V[k]=x*l;V[k+1]=y*l;V[k+2]=z*l}
    n(0,ax,ay,az);n(3,py*V[2]-pz*V[1],pz*V[0]-px*V[2],px*V[1]-py*V[0]);V[6]=V[1]*V[5]-V[2]*V[4];V[7]=V[2]*V[3]-V[0]*V[5];V[8]=V[0]*V[4]-V[1]*V[3]
    n(9,bx,by,bz);n(12,qy*V[11]-qz*V[10],qz*V[9]-qx*V[11],qx*V[10]-qy*V[9]);V[15]=V[10]*V[14]-V[11]*V[13];V[16]=V[11]*V[12]-V[9]*V[14];V[17]=V[9]*V[13]-V[10]*V[12]
    const e=(r,c)=>V[9+r]*V[c]+V[12+r]*V[3+c]+V[15+r]*V[6+c];deEixos(R,i,e(0,0),e(1,0),e(2,0),e(0,1),e(1,1),e(2,1),e(0,2),e(1,2),e(2,2))
  }
  // Two bones from joint a, through b, to c, so that c is at (x,y,z).
  function alcanca(o,a,b,c,x,y,z,qx,qy,qz,px,py,pz){
    const {J,R,X}=o,l1=hypot(J[3*b]-J[3*a],J[3*b+1]-J[3*a+1],J[3*b+2]-J[3*a+2]),l2=hypot(J[3*c]-J[3*b],J[3*c+1]-J[3*b+1],J[3*c+2]-J[3*b+2]);let dx=x-X[3*a],dy=y-X[3*a+1],dz=z-X[3*a+2],d=hypot(dx,dy,dz)||1e-4;const D=max(abs(l1-l2)+.01,min(l1+l2-.004,d));dx/=d;dy/=d;dz/=d
    // the way it bends, square to the line
    let k=qx*dx+qy*dy+qz*dz,ux=qx-k*dx,uy=qy-k*dy,uz=qz-k*dz;const n=hypot(ux,uy,uz)||1;ux/=n;uy/=n;uz/=n
    const A=(l1*l1+D*D-l2*l2)/(2*l1*D),s=sqrt(max(0,1-A*A)),bx=dx*A+ux*s,by=dy*A+uy*s,bz=dz*A+uz*s
    aponta(R,4*a,J[3*b]-J[3*a],J[3*b+1]-J[3*a+1],J[3*b+2]-J[3*a+2],px,py,pz,bx,by,bz,ux,uy,uz);X[3*b]=X[3*a]+bx*l1;X[3*b+1]=X[3*a+1]+by*l1;X[3*b+2]=X[3*a+2]+bz*l1
    X[3*c]=X[3*a]+dx*D;X[3*c+1]=X[3*a+1]+dy*D;X[3*c+2]=X[3*a+2]+dz*D;aponta(R,4*b,J[3*c]-J[3*b],J[3*c+1]-J[3*b+1],J[3*c+2]-J[3*b+2],px,py,pz,X[3*c]-X[3*b],X[3*c+1]-X[3*b+1],X[3*c+2]-X[3*b+2],ux,uy,uz)
  }

  // `e`: what they are about: {vx,vz (over the ground), yaw, pitch, ag (0..1),
  // solo, faz ('planta'|'limpa'|null), recarga (0..1 or 0), vivo, festa}
  function posa(o,e,dt){
    const {J,R,X}=o,k=J[1]/.906,alto=J[1];o.t+=dt
    const c0=cos(e.yaw),s0=sin(e.yaw),fz=-(e.vx*s0+e.vz*c0),fx=-(e.vx*c0-e.vz*s0),v=hypot(fx,fz)// ahead, and to their left
    o.vel+=(v-o.vel)*(1-exp(-12*dt));let ang=v>.25?atan2(fx,fz):0,volta=1;if(abs(ang)>1.85){ang-=PI*Math.sign(ang);volta=-1}
    o.lado+=(max(-1.05,min(1.05,ang))-o.lado)*(1-exp(-10*dt));o.ag+=(e.ag-o.ag)*(1-exp(-16*dt));o.recuo*=exp(-13*dt);o.saca=min(1,o.saca+dt*3.2)
    const vv=o.vel,cor=max(0,min(1,(vv-2.5)/1.5))*(1-.7*o.ag),and=min(1,vv/.55);o.fase+=dt*volta*vv/((1.42+1.25*cor)*k)*(1+.35*o.ag)
    amostra(L1,'para',o.t*.4);if(and>.01){amostra(L2,'anda',o.fase);if(cor>.01){const s=L2.slice();amostra(L2,'corre',o.fase);for(let j=0;j<NB;j++)entre(L2,4*j,s,4*j,L2,4*j,cor);for(let j=0;j<3;j++)L2[80+j]=s[80+j]+(L2[80+j]-s[80+j])*cor}mistura(L1,L2,and)}
    if(!e.solo){amostra(L2,'pendura',.3);for(const j of [14,15,16,17,18,19])entre(L1,4*j,L1,4*j,L2,4*j,.35)}
    // the waist
    deEuler(Q,0,0,o.lado*.85*and,0);vezes(R,0,Q,0,L1,0);X[0]=J[0]+L1[80]*alto*.6;X[1]=J[1]+L1[81]*alto;X[2]=J[2]+L1[82]*alto*.6
    for(const i of [14,15,16,17,18,19])segue(o,i,L1)
    if(o.ag>.01){ // down, and the feet stay where they were
      const y=X[1],F=[X[48],X[49],X[50],X[57],X[58],X[59]],q=o.ag;X[1]=y-.37*k*q;X[2]-=.06*q;const pes=[R.slice(64,68),R.slice(76,80)]
      for(const [a,b,c,m] of [[14,15,16,0],[17,18,19,3]]){encaixa(o,a);const l=c===16?1:-1;alcanca(o,a,b,c,F[m]+l*.045*q,max(J[3*c+1]*.98,F[m+1]),F[m+2]+(l>0?.13:-.12)*q*(1-and*.6),l*.38+sin(o.lado)*.6,.05,1,0,0,1);const p=pes[m/3];R[4*c]=p[0];R[4*c+1]=p[1];R[4*c+2]=p[2];R[4*c+3]=p[3]}
    }
    // the chest, turned as what they hold asks
    const w=o.arma,H=JEITO[w.estilo]??JEITO.longa,sp=sin(o.t*1.7)*.012,p=e.pitch,planta=e.faz?1:0;o.baixa=(o.baixa??0)+(planta-(o.baixa??0))*(1-exp(-9*dt));const bx=o.baixa
    deEuler(Q,4,-p*.42+.05+.13*cor*(volta>0?1:-.3)+sp+.62*bx+.12*o.ag,H.torce*(1-bx),0);entre(R,4,R,0,Q,4,.36);encaixa(o,1);entre(R,8,R,0,Q,4,.70);encaixa(o,2);R[12]=Q[4];R[13]=Q[5];R[14]=Q[6];R[15]=Q[7];encaixa(o,3)
    for(const i of [6,10]){encaixa(o,i);for(let j=0;j<4;j++)R[4*i+j]=R[12+j]}encaixa(o,7);encaixa(o,11)
    deEuler(Q,8,-p*.78+.02+.5*bx,-.03,H.ombro?.13:0);entre(R,16,R,12,Q,8,.55);encaixa(o,4);for(let j=0;j<4;j++)R[20+j]=Q[8+j];encaixa(o,5)
    // what is in the hands: in front of the shoulder, along the look
    const re=e.recarga>0?sin(PI*min(1,e.recarga)):0,sa=1-o.saca;deEuler(Q,12,-p+.55*sa+re*.38+bx*.7+o.recuo*.10*(H.uma?4:1),(H.uma&&w.estilo==='faca'?.25:0)+re*.22,re*-.30)
    const ho=H.p,sh=H.do*3;gira(V,30,Q,12,ho[0],ho[1]-.16*sa-.05*re,ho[2]-.055*o.recuo);if(H.do===4){V[30]+=X[12]*.6;V[31]+=X[13];V[32]+=X[14]}else{V[30]+=X[sh];V[31]+=X[sh+1];V[32]+=X[sh+2]}
    if(w.estilo==='joga'&&o.joga>0){o.joga=max(0,o.joga-dt*2.6);const j=1-o.joga;V[31]+=.16*sin(j*PI);V[32]+=.40*j-.18}
    if(w.estilo==='faca'&&o.golpe>0){o.golpe=max(0,o.golpe-dt*2.8);const j=1-o.golpe;V[30]+=.34*sin(j*PI)*(j<.5?-.3:1);V[31]+=.18*cos(j*PI);V[32]+=.16*sin(j*PI)}
    V[31]-=.30*bx*k;V[32]+=.06*bx
    const gx=V[30],gy=V[31],gz=V[32];w.p[0]=gx;w.p[1]=gy;w.p[2]=gz;for(let j=0;j<4;j++)w.q[j]=Q[12+j]
    // the right hand round the grip
    gira(V,33,Q,12,0,0,1);gira(V,36,Q,12,0,1,0);gira(V,39,Q,12,1,0,0);deEixos(Q,16,-V[33],-V[34],-V[35],V[36],V[37],V[38],V[39],V[40],V[41])
    if(w.estilo==='bomba'){deEixos(Q,16,-.75*V[33]-.65*V[39],-.6,-.75*V[35],V[36],V[37],V[38],V[39],V[40],V[41])}
    gira(V,42,Q,16,-.067,0,.033);alcanca(o,11,12,13,gx-V[42],gy-V[43],gz-V[44],-.55,-1,-.35,0,0,-1);for(let j=0;j<4;j++)R[52+j]=Q[16+j]
    // and the left under it, or on what is being changed
    if(H.uma){const b=w.estilo==='joga'?.30:.12;gira(V,42,R,12,.18,-.22+.05*sin(o.fase*2*PI)*and,.22+b*.4);alcanca(o,7,8,9,X[21]+V[42],X[22]+V[43],X[23]+V[44],.7,-1,-.5,0,0,-1);for(let j=0;j<4;j++)R[36+j]=R[32+j]}
    else{
      let [ex,ey,ez]=w.esq;if(e.recarga>0){const q=e.recarga,[mx,my,mz]=w.pente,f=q<.18?q/.18:q>.86?(1-q)/.14:1,longe=q>.3&&q<.62?sin((q-.3)/.32*PI):0;ex+=(mx-ex)*f;ey+=(my-.03-ey)*f-.24*longe;ez+=(mz-ez)*f-.16*longe}
      gira(V,42,Q,12,ex,ey-.012,ez);const tx=gx+V[42],ty=gy+V[43],tz=gz+V[44]
      // palm up, the fingers across it
      deEixos(Q,20,-.72*V[39]+.55*V[33],-.72*V[40]+.55*V[34],-.72*V[41]+.55*V[35],V[33]*.72+V[39]*.55,V[34]*.72+V[40]*.55,V[35]*.72+V[41]*.55,V[36],V[37],V[38])
      gira(V,42,Q,20,.062,0,.030);alcanca(o,7,8,9,tx-V[42],ty-V[43],tz-V[44],.75,-1,-.25,0,0,-1);for(let j=0;j<4;j++)R[36+j]=Q[20+j]
    }
    if(e.festa){o.festa=min(1,o.festa+dt*3);o.tFesta+=dt;const m=G.mov[o.festaQual];corpo(o,o.festaQual,o.tFesta*m.fps/m.q,o.festa)}else o.festa=max(0,o.festa-dt*4)
    // painted all over: they sit down where they are, and are sorry
    if(!e.vivo){o.cai=min(1,o.cai+dt*2.6);o.tFesta+=dt;const m=G.mov.sentachao,q=o.cai*o.cai*(3-2*o.cai);corpo(o,'sentachao',o.tFesta*.6*m.fps/m.q,q);X[1]+=.10*sin(PI*q);refaz(o)}else o.cai=0
    escreve(o)
  }
  // The whole body in a movement of the street's people, `q` of the way.
  function corpo(o,nome,t,q){
    if(q<=0)return;const {R,X,J}=o;amostra(L2,nome,t);const x=J[0]+L2[80]*J[1],y=J[1]+L2[81]*J[1],z=J[2]+L2[82]*J[1];o.antesR.set(R);vezes(Q,24,L2,0,ID,0);const W=T2;for(let j=0;j<4;j++)W[j]=L2[j]
    for(let i=1;i<NB;i++)vezes(W,4*i,W,4*G.pai[i],L2,4*i)
    for(let i=0;i<NB;i++)entre(R,4*i,o.antesR,4*i,W,4*i,q);X[0]+=(x-X[0])*q;X[1]+=(y-X[1])*q;X[2]+=(z-X[2])*q;refaz(o)
  }
  const T2=new Float32Array(4*NB),ID=new Float32Array([0,0,0,1]),refaz=o=>{for(let i=1;i<NB;i++)encaixa(o,i)}
  function escreve(o){const {J,R,X}=o,b=4*2*NB*o.linha;for(let i=0;i<NB;i++){const a=b+8*i;tex[a]=R[4*i];tex[a+1]=R[4*i+1];tex[a+2]=R[4*i+2];tex[a+3]=R[4*i+3];gira(V,45,R,4*i,J[3*i],J[3*i+1],J[3*i+2]);tex[a+4]=X[3*i]-V[45];tex[a+5]=X[3*i+1]-V[46];tex[a+6]=X[3*i+2]-V[47]}ossos.needsUpdate=true}

  const cl=new T.Vector3(),frus=new T.Frustum(),mm=new T.Matrix4(),esf=new T.Sphere(new T.Vector3(),1.25),D1=low?4.5:7.5,D2=low?12:19
  // Places everyone. `estado(o)`: as posa's e, with x,y,z; null hides them.
  function passo(dt,cam,estado){
    frus.setFromProjectionMatrix(mm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));let n=0
    for(const o of vivos){
      const e=estado(o);o.visivel=!!e;o.no.visible=!!e;if(!e){sombras.poe(n++,0,-50,0,0);continue}
      o.no.position.set(e.x,e.y,e.z);o.no.rotation.y=e.yaw+PI;esf.center.set(e.x,e.y+.9,e.z);const d=cam.position.distanceTo(esf.center),dentro=frus.intersectsSphere(esf)
      o.malha.visible=dentro;o.dentro=dentro;o.dist=d;sombras.poe(n++,e.x,e.chao??e.y,e.z,e.vivo===false?.62:.46,max(0,1-(e.y-(e.chao??e.y))*.6))
      o.tempo+=dt;if(!dentro&&d>3&&o.tempo<.25)continue
      // Far off, their limbs move at half the pace: nobody sees it.
      if(d>24&&(o.par=!o.par))continue
      posa(o,e,min(.1,o.tempo));o.tempo=0
      const f=o.g.formas;o.malha.geometry=d<D1*(o.nivel===0?1.12:1)?(o.nivel=0,f[0]):d<D2*(o.nivel===1?1.08:1)?(o.nivel=1,f[1]):(o.nivel=2,f[2])
      const U=o.mat.uniforms;claro(e.x,e.z,cl);U.luz.value.lerp(cl,o.luzOk?1-exp(-7*dt):1);o.luzOk=true;U.olho.value.copy(cam.position);U.brilha.value=e.brilha??0;if(e.vivo===false)U.coberta.value=min(.63,U.coberta.value+dt*1.8)
      if(e.arma)armaEm(o,e.arma)
    }
    sombras.fim(n)
  }
  // Where the thing in hand is, in the world: for its own mesh.
  const qa=new T.Quaternion(),pa=new T.Vector3(),UM=new T.Vector3(1,1,1)
  function armaEm(o,m){qa.set(o.arma.q[0],o.arma.q[1],o.arma.q[2],o.arma.q[3]);pa.set(o.arma.p[0],o.arma.p[1],o.arma.p[2]);o.no.updateMatrix();m.matrix.compose(pa,qa,UM).premultiply(o.no.matrix);m.matrixWorldNeedsUpdate=true;m.visible=o.dentro}
  void acos;return {grupo,novo,some,mancha,limpo,passo,posa,vivos,base,solta(){ossos.dispose();base.dispose();for(const o of [...vivos])some(o);sombras.malha.geometry.dispose();sombras.malha.material.dispose();grupo.removeFromParent()}}
}
// A soft dark spot under each.
function sombra(n,u){
  const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(2,2).rotateX(-PI/2);g.index=q.index;g.setAttribute('position',q.attributes.position);const a=new T.InstancedBufferAttribute(new Float32Array(4*n),4),b=new T.InstancedBufferAttribute(new Float32Array(n),1);a.setUsage(T.DynamicDrawUsage);b.setUsage(T.DynamicDrawUsage);g.setAttribute('lugar',a);g.setAttribute('forca',b)
  const m=new T.Mesh(g,new T.ShaderMaterial({name:'Sombras',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...u},vertexShader:'attribute vec4 lugar;attribute float forca;varying vec2 q;varying float f;void main(){q=position.xz;f=forca;gl_Position=projectionMatrix*viewMatrix*vec4(lugar.xyz+vec3(position.x,.012,position.z)*lugar.w,1.);}',fragmentShader:'varying vec2 q;varying float f;void main(){float d=dot(q,q);if(d>1.)discard;gl_FragColor=vec4(0.,0.,0.,.52*f*(1.-d)*(1.-d));}'}));m.frustumCulled=false;m.renderOrder=1
  return {malha:m,poe(i,x,y,z,r,f=1){if(i<n){a.setXYZW(i,x,y,z,r);b.setX(i,f)}},fim(k){g.instanceCount=min(n,k);a.needsUpdate=true;b.needsUpdate=true}}
}
