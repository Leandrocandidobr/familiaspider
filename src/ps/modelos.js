// The weapons and the two hands, as they were made (scripts/ps/armas.py):
// one shape to a thing, its loose parts numbered (1 what is changed when
// loading, 2 what slides, 3 the trigger), the paint in it the colour of
// whoever holds it.
import * as T from 'three'
import {TELA} from './mapa.js'
const url=new URL('../../art/ps/armas.bin',import.meta.url)
let pronto=null
export const modelos=()=>pronto??=fetch(url).then(r=>{if(!r.ok)throw Error('Armas '+r.status);return r.arrayBuffer()}).then(b=>{
  const n=new Int32Array(b,0,1)[0],J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),base=4+n,R={}
  for(const k in J){const {em,n:np,f:nf,...resto}=J[k],o=base+em,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Int16Array(b,o,4*np),4));g.setAttribute('nor',new T.BufferAttribute(new Int8Array(b,o+8*np,4*np),4,true));g.setAttribute('cor',new T.BufferAttribute(new Uint8Array(b,o+12*np,4*np),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b,o+16*np,3*nf),1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e9);R[k]={...resto,g}}
  return R
}).catch(e=>{pronto=null;throw e})

// The paint of all of these. perto: held by whoever plays, its parts moving;
// maos: skin, sleeve and cuff instead of parts.
export function pele(u,{perto=false,maos=false,lados=T.FrontSide}={}){
  return new T.ShaderMaterial({name:maos?'Mãos':'Arma',glslVersion:T.GLSL3,side:lados,uniforms:{...u,luz:{value:new T.Vector3(1,1,1)},tinta:{value:new T.Color(1,1,1)},olho:{value:new T.Vector3()},...perto&&{partes:{value:[0,1,2,3].map(()=>new T.Matrix4())},solV:{value:new T.Vector3()},flash:{value:0}},...maos&&{cores:{value:[new T.Color(),new T.Color(),new T.Color()]}}},
    vertexShader:/* glsl */`
      in vec4 nor,cor,position4;out vec4 vCor;out vec3 vN,vP;out float vG,vD;${perto?'uniform mat4 partes[4];':''}${maos?'uniform vec3 cores[3];':''}
      void main(){
        vec3 p=position4.xyz/30000.,n=nor.xyz;int k=int(position4.w+.5);vCor=cor;
        ${maos?'vCor.rgb*=pow(cores[k],vec3(1./2.2));':perto?'if(k>0){p=(partes[k]*vec4(p,1.)).xyz;n=mat3(partes[k])*n;}':''}
        vec4 m=modelMatrix*vec4(p,1.),v=viewMatrix*m;vN=mat3(modelMatrix)*n;vP=m.xyz;vG=nor.w;vD=${perto?'0.':'length(v.xyz)'};gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:/* glsl */`
      uniform vec3 luz,sol,tinta,olho;in vec4 vCor;in vec3 vN,vP;in float vG,vD;out vec4 saida;${perto?'uniform vec3 solV;uniform float flash;':''}${TELA}
      void main(){
        vec3 n=normalize(vN),v=normalize(olho-vP),l=${perto?'solV':'sol'},a=pow(vCor.rgb,vec3(2.2));if(!gl_FrontFacing)n=-n;a=mix(a*tinta*1.25,a,step(.5,vCor.a));
        float s=dot(n,l),g=vG,f=1.-max(dot(n,v),0.);vec3 h=normalize(v+l),c=a*luz*(.90+.60*s+.16*n.y);
        c+=luz*(g*g*.8*pow(max(dot(n,h),0.),8.+110.*g*g)+(.05+.40*g*g)*f*f*f*(.6+.5*n.y)+g*g*.10*smoothstep(.1,.9,n.y));${perto?'c+=a*flash*vec3(1.4,1.1,.7)*(.5+.5*n.y);':''}
        saida=vec4(naTela(c,vD),1.);
      }`.replace('uniform vec3 luz,sol,','uniform vec3 luz,sol,')})
}
// Three.js knows a position of three numbers; these have a fourth.
export function malha(modelo,mat){const g=modelo.g;if(!g.attributes.position4){g.setAttribute('position4',g.attributes.position)}const m=new T.Mesh(g,mat);m.frustumCulled=false;return m}
