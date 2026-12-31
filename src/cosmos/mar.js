// What it is like under water: the blue all round in place of a sky, the
// light that comes down in shafts, and what drifts about in it.
import * as T from 'three'
import {cor} from './tinta.js'

const V=(...a)=>new T.Vector3(...a),um=v=>({value:v}),{min,max,exp}=Math,passo_=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
export function mar({cena,u,leve}){
  const g=new T.Group();g.name='Dentro do mar';g.visible=false;cena.add(g)
  const comum={olho:u.olho,time:u.time,fundoAgua:u.fundoAgua,sol:u.sol,luz:um(1),raso:um(V(.6,.95,1))}
  // All that is too far to be made out (tinta.js, LONGE, says the same).
  const ceu=new T.Mesh(new T.SphereGeometry(400,24,16),new T.ShaderMaterial({name:'Fundo do mar',side:T.BackSide,depthTest:false,depthWrite:false,uniforms:comum,
    vertexShader:'uniform vec3 olho;varying vec3 d;void main(){d=position;vec4 p=viewMatrix*vec4(position+olho,1.);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform vec3 fundoAgua,raso,sol;uniform float luz,time;varying vec3 d;void main(){vec3 v=normalize(d);vec3 c=fundoAgua*(.55+.75*smoothstep(-.6,.9,v.y));float s=pow(max(0.,dot(v,normalize(vec3(sol.x*.4,1.,sol.z*.4)))),14.);c+=raso*s*.55*luz;gl_FragColor=vec4(c,1.);}'}))
  ceu.frustumCulled=false;ceu.renderOrder=-30;g.add(ceu)
  // Specks, in a box that goes along with the eye and closes on itself.
  const N=leve?50:150,L=26,ig=new T.InstancedBufferGeometry();ig.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));ig.setIndex([0,1,2,0,2,3]);const s=new Float32Array(4*N);for(let i=0;i<N;i++){s[4*i]=Math.random()*L;s[4*i+1]=Math.random()*L;s[4*i+2]=Math.random()*L;s[4*i+3]=Math.random()}ig.setAttribute('lugar',new T.InstancedBufferAttribute(s,4));ig.instanceCount=N
  const pontos=new T.Mesh(ig,new T.ShaderMaterial({name:'Plancton',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:comum,
    vertexShader:`attribute vec4 lugar;uniform vec3 olho;uniform float time;varying vec2 q;varying float a;void main(){q=position.xy;vec3 p=lugar.xyz+vec3(sin(time*.3+lugar.w*40.)*.8,time*(.05+.14*lugar.w),cos(time*.23+lugar.w*70.)*.8);p=olho+mod(p-olho,${L}.)-${(L/2).toFixed(1)};float d=distance(p,olho);a=(1.-smoothstep(${(L*.32).toFixed(2)},${(L*.5).toFixed(2)},d))*smoothstep(.6,1.6,d)*(.35+.65*lugar.w);vec4 v=viewMatrix*vec4(p,1.);v.xy+=position.xy*(.012+.030*lugar.w*lugar.w);gl_Position=projectionMatrix*v;}`,
    fragmentShader:'uniform vec3 raso;varying vec2 q;varying float a;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(raso*a*(1.-r)*.55,1.);}'}))
  pontos.frustumCulled=false;pontos.renderOrder=27;g.add(pontos)
  // Shafts of light, wider and fainter the farther down they come.
  const M=leve?6:16,rg=new T.InstancedBufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));rg.setIndex([0,1,2,0,2,3]);const r=new Float32Array(4*M);for(let i=0;i<M;i++){r[4*i]=Math.random()*70;r[4*i+1]=Math.random();r[4*i+2]=Math.random()*70;r[4*i+3]=Math.random()}rg.setAttribute('lugar',new T.InstancedBufferAttribute(r,4));rg.instanceCount=M
  const raios=new T.Mesh(rg,new T.ShaderMaterial({name:'Raios de luz',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:comum,
    vertexShader:'attribute vec4 lugar;uniform vec3 olho,sol;uniform float time;varying vec2 q;varying float a;void main(){vec2 b=olho.xz+mod(lugar.xz-olho.xz+vec2(time*.3,0.),70.)-35.;float d=distance(b,olho.xz),L=46.+20.*lugar.y;vec2 c=normalize(olho.xz-b+1e-3);vec3 lado=vec3(-c.y,0.,c.x),p=vec3(b.x,0.,b.y)-vec3(sol.x*.35,1.,sol.z*.35)*L*(1.-position.y);p+=lado*position.x*mix(3.4,.9,position.y)*(.6+.8*lugar.w);q=vec2(position.x,position.y);a=(1.-smoothstep(22.,35.,d))*smoothstep(3.,9.,d)*(.45+.55*sin(time*(.35+.3*lugar.w)+lugar.w*30.));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:'uniform vec3 raso;uniform float luz;varying vec2 q;varying float a;void main(){float k=(1.-abs(q.x));k*=k;gl_FragColor=vec4(raso*max(0.,a)*k*smoothstep(0.,.75,q.y)*.17*luz,1.);}'}))
  raios.frustumCulled=false;raios.renderOrder=28;g.add(raios)
  const A=V(),B=V()
  return {get visivel(){return g.visible},
    // `fundo`: how far under the eye is; `dia`, how much of one it is up there. What the light is becomes what it is down here.
    // `seco`: with the eye in the air of a dome, nothing drifts about.
    liga(m,fundo,dia,seco=false){
      g.visible=true;pontos.visible=!seco;raios.visible=!seco&&fundo<64;const k=exp(-fundo/62),f=passo_(0,105,fundo);A.copy(cor(m.agua?.[0]??0x3fd0e0));B.copy(cor(m.agua?.[1]??0x0d57b8));u.fundoAgua.value.copy(A).multiplyScalar(.62).lerp(B.multiplyScalar(.60),f*.92).multiplyScalar(.35+.65*dia);u.nevoa.value.set(m.turvo??.62,0,0,1);comum.luz.value=k*dia;comum.raso.value.copy(A).lerp(V(1,1,1),.45)
      u.luzSol.value.set(.80,.90,.80).multiplyScalar((.34+.72*k)*(.25+.75*dia));u.luzCeu.value.copy(A).multiplyScalar(.46).addScalar(.19).multiplyScalar(.80+.20*k);u.luzChao.value.copy(B.copy(cor(m.agua?.[1]??0x0d57b8))).multiplyScalar(.50).addScalar(.17)
    },
    desliga(){g.visible=false}}
}
