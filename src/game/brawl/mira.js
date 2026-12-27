// Who is about: every enemy near has a red line round them, and the one that
// is first in view a thicker one, that beats, with an arrow over the head.
// That is where the line shot goes (index.js, dispara). The line is the shape
// itself, drawn once more behind it and a few points of the screen wider.
import * as T from 'three'
export const linha={px:{value:.002},t:{value:0}}
// `nivel`: 0 none, 1 near, 2 the one in view.
const CONTA=/* glsl */`
vec4 beira(vec4 v,vec3 n,float nivel){
  float d=max(.3,-v.z),g=nivel<=1.?2.*nivel:2.+2.2*(nivel-1.)+.6*(nivel-1.)*sin(t*9.);
  v.xy+=n.xy/max(.35,length(n.xy))*g*px*d;
  vec4 c=projectionMatrix*v,f=projectionMatrix*(v-vec4(0.,0.,.42,0.));c.z=f.z/f.w*c.w;return c;
}`
const COR='varying float vN;uniform float t;void main(){float k=clamp(vN-1.,0.,1.);gl_FragColor=vec4(mix(vec3(.90,.018,.02),mix(vec3(1.0,.012,.02),vec3(1.45,.10,.07),.5+.5*sin(t*9.)),k),1.);}'
export const peleDe=()=>new T.ShaderMaterial({name:'Contorno',side:T.DoubleSide,uniforms:{...linha,nivel:{value:0}},fragmentShader:COR,vertexShader:`
uniform float px,t,nivel;attribute vec4 tipo;varying float vN;
#include <skinning_pars_vertex>
${CONTA}
void main(){
  vN=nivel;if(nivel<.03||tipo.x>5.5&&tipo.x<7.5){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 objectNormal=normal,transformed=position;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  gl_Position=beira(modelViewMatrix*vec4(transformed,1.),normalize(mat3(modelViewMatrix)*objectNormal),nivel);
}`})
// For the figure of a boss, put together of plain shapes: each has its own
// line, and all of them one number, `nivel`.
export function borda(){
  const m=new T.ShaderMaterial({name:'Contorno',side:T.DoubleSide,uniforms:{...linha,nivel:{value:0}},fragmentShader:COR,vertexShader:`
uniform float px,t,nivel;varying float vN;
${CONTA}
void main(){vN=nivel;if(nivel<.03){gl_Position=vec4(2.,2.,2.,1.);return;}gl_Position=beira(modelViewMatrix*vec4(position,1.),normalize(normalMatrix*normal),nivel);}`}),todos=[]
  return {de(mesh){const o=new T.Mesh(mesh.geometry,m);o.frustumCulled=false;o.visible=false;o.name='Contorno';mesh.add(o);todos.push(o);return mesh},
    sem(mesh){const o=mesh.children.find(o=>o.name==='Contorno');if(o){mesh.remove(o);todos.splice(todos.indexOf(o),1)}return mesh},
    poe(k){m.uniforms.nivel.value=k;for(const o of todos)o.visible=k>.03}}
}
let deLatas=null
export const lataDe=()=>deLatas??=new T.ShaderMaterial({name:'Contorno',side:T.DoubleSide,uniforms:linha,fragmentShader:COR,vertexShader:`
uniform float px,t;attribute float nivel;varying float vN;
${CONTA}
void main(){
  vN=nivel;if(nivel<.03){gl_Position=vec4(2.,2.,2.,1.);return;}
  mat4 m=viewMatrix*modelMatrix*instanceMatrix;
  gl_Position=beira(m*vec4(position,1.),normalize(mat3(m)*normal),nivel);
}`})
// The same shape and the same places as `mesh`, with a number for each.
export function segue(mesh){
  const g=new T.BufferGeometry(),de=mesh.geometry;for(const k of ['position','normal'])g.setAttribute(k,de.attributes[k]);if(de.index)g.setIndex(de.index)
  const n=new T.InstancedBufferAttribute(new Float32Array(mesh.instanceMatrix.count),1);n.setUsage(T.DynamicDrawUsage);g.setAttribute('nivel',n)
  const o=new T.InstancedMesh(g,lataDe(),1);o.instanceMatrix=mesh.instanceMatrix;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.count=0;o.visible=false;o.userData.dynamic=true;o.name='Contorno';return {o,n}
}
// The arrow over the head of the one in view; the net that holds one to a
// wall; and what flies at the end of a shot.
export function enfeites(scene){
  const seta=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Seta do alvo',transparent:true,depthWrite:false,depthTest:false,uniforms:{...linha,k:{value:0}},
    vertexShader:'uniform float px;varying vec2 q;void main(){q=uv*2.-1.;vec4 p=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*px*13.*max(1.,-p.z);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float k;varying vec2 q;float tri(vec2 p){p.y+=.30;return max(abs(p.x)*.88-p.y*.5,p.y-.62);}void main(){float d=tri(q),w=fwidth(d);float ink=1.-smoothstep(.17,.17+w,d),c=1.-smoothstep(.0,w,d);if(ink*k<.02)discard;gl_FragColor=vec4(mix(vec3(.10,.01,.02),mix(vec3(1.1,.02,.03),vec3(1.5,.16,.10),smoothstep(-.2,.7,q.y)),c),ink*k);}'}))
  seta.frustumCulled=false;seta.renderOrder=9;seta.visible=false;seta.userData.dynamic=true;scene.add(seta)
  // Spokes and rounds of line.
  const P=[],fio=(a,b,r)=>{const g=new T.CylinderGeometry(r,r,1,5,1,true).translate(0,.5,0),v=new T.Vector3().subVectors(b,a),l=v.length();g.scale(1,l,1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())).translate(a.x,a.y,a.z);const n=g.toNonIndexed();P.push(...n.attributes.position.array)}
  const raio=i=>1.15+.38*((i*7)%4)/3,em=(i,k)=>{const w=i/9*6.283+.2;return new T.Vector3(Math.cos(w)*raio(i)*k,Math.sin(w)*raio(i)*k*1.15,.20*(1-k)**2)}
  for(let i=0;i<9;i++){fio(new T.Vector3(0,0,.2),em(i,1),.018);for(const k of [.34,.60,.84])fio(em(i,k),em((i+1)%9,k),.012)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  const rede=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xf4f4f8,side:T.DoubleSide}),8);rede.name='Rede';rede.frustumCulled=false;rede.count=0;rede.visible=false;rede.userData.dynamic=true;rede.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(rede)
  return {seta,rede,dispose(){scene.remove(seta,rede)}}
}
