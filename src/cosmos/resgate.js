// Noah's capsule, adrift off Porto Estrela, and the beam a ship holds it by: what the step `reboca` of a mission
// (guerra.js) is about. It is found, held out before the nose of the ship, where whoever flies has it in sight, and
// taken over by the port when they come near.
import * as T from 'three'
import {caixa,tora,bola,argola,forma,em,junta} from './feitio.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,exp,min,max,hypot,PI}=Math
// From how near the beam takes it, how fast it can be pulled along, and from where the port does the rest.
export const PEGA=52,PUXA=190,ENTREGA=330
// Where it is held, as the ship sees it; and where it is put down, by the corner of the cadets (clube.js).
const SEGURA=V(0,-1.15,-17.5)
export const VAGA=V(38.6,1.42,-48.2)

let feito=null
// Standing on nought at its rim: the shell under it, the glass over it. Its front looks to +z.
export function geoCapsula(){
  if(feito)return feito;const BRANCO=0xf5f2e8,LARANJA=0xff8a2b,PETROLEO=0x17697a,ACO=0x5a6478,ESCURO=0x2c3448,OURO=0xffd23f
  const casco=pts=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),28),estrela=(r,q)=>new T.ShapeGeometry(new T.Shape(Array.from({length:10},(_,i)=>{const w=i*PI/5,a=i%2?q:r;return new T.Vector2(sin(w)*a,cos(w)*a)})))
  const l=[[forma(casco([[0,-1.42],[.9,-1.38],[1.42,-1.16]]),ESCURO,20),em()],[forma(casco([[1.42,-1.16],[1.66,-.92],[1.72,-.55],[1.62,-.02]]),BRANCO,30),em()],[forma(casco([[1.70,-.78],[1.745,-.62],[1.725,-.40]]),PETROLEO,24),em()],[argola(1.60,.12,LARANJA,30,36),em(0,.02,0,0,1,PI/2)],
    // Within: a floor, the back of a seat, and lights.
    [tora(1.44,1.44,.06,0x24405f,0,24),em(0,-.86,0)],[caixa(.86,1.35,.16,PETROLEO),em(0,-.75,-.92)],[caixa(.60,.42,.14,LARANJA),em(0,.50,-.90)],...[-1,1].map(s=>[bola(.07,s<0?0x7dffb0:0xff5a78,255,8),em(s*.62,.10,-1.02)]),
    [forma(estrela(.36,.16),OURO,60),em(0,-.50,1.745,0,1,-.10)],
    // An aerial with a light on it, the mouths it steers by, and three feet.
    [tora(.035,.02,1.25,ACO,60,6),em(1.18,.10,-1.0,0,1,-.16,-.22)],[bola(.11,0xff5a4a,255,10),em(1.46,1.34,-1.20)]]
  for(let i=1;i<10;i++){const w=i*PI/5;l.push([bola(.10,i%2?0x7ff0ff:0xffe6a8,255,8),em(sin(w)*1.70,-.60,cos(w)*1.70)])}
  for(let i=0;i<4;i++){const w=i*PI/2+PI/4;l.push([tora(.17,.10,.26,ACO,70,12),em(sin(w)*1.66,-.36,cos(w)*1.66,w,1,PI/2)])}
  for(let i=0;i<3;i++){const w=i*PI*2/3;l.push([tora(.07,.06,.52,ACO,60,8),em(sin(w)*1.02,-1.62,cos(w)*1.02,w,1,-.28)],[tora(.22,.18,.07,LARANJA,20,12),em(sin(w)*1.10,-1.68,cos(w)*1.10)])}
  return feito=junta(l)
}
// (Clear where one looks straight through it, bright along its edge.)
const vidro=u=>new T.ShaderMaterial({name:'Vidro da cápsula',transparent:true,depthWrite:false,uniforms:{sol:u.sol},vertexShader:'varying vec3 n,v;void main(){vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform vec3 sol;varying vec3 n,v;void main(){vec3 N=normalize(n),W=normalize(v);float f=pow(1.-max(0.,dot(N,W)),2.6),s=max(0.,dot(reflect(-W,N),sol)),b=smoothstep(.955,.975,s);gl_FragColor=vec4(mix(vec3(.55,.92,1.),vec3(1.),b),.10+.62*f+.8*b);}'})
// It calls for help: a bubble of light that grows out of it and is gone, again and again.
const luzDoChamado=()=>new T.ShaderMaterial({name:'Chamado',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec3 n,v;void main(){vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float k;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.2);gl_FragColor=vec4(vec3(.35,1.15,.75)*f*(1.-k)*(1.-k)*1.6,1.);}'})
const luzDoRaio=u=>new T.ShaderMaterial({name:'Raio de reboque',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:u.time,forca:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float time,forca;varying vec2 q;void main(){float s=.5+.5*sin(q.y*44.-time*15.),a=(.10+.26*s*s)*smoothstep(0.,.10,q.y)*(1.-.35*q.y);gl_FragColor=vec4(vec3(.30,.95,1.25)*a*forca,1.);}'})

// Only what is seen of it: for where it stands, by the corner of the cadets, once it is home.
export function cascoDaCapsula({tinta,u}){
  const mat=tinta.comum({nome:'Cápsula',lado:T.DoubleSide}),g=new T.Group(),m=new T.Mesh(geoCapsula(),mat),c=new T.Mesh(new T.SphereGeometry(1.52,26,12,0,PI*2,0,PI/2).scale(1,1.12,1),vidro(u))
  m.customDepthMaterial=DE_LONGE;marca(m);c.position.y=.06;c.renderOrder=22;g.name='Cápsula';g.add(m,c);return {g,mat,casco:m,copo:c,solta(){g.removeFromParent();mat.dispose();c.geometry.dispose();c.material.dispose()}}
}
// `em`: where it is adrift, off the middle of the port; the rest is as a ship of theirs has it (guerra.js, `amigo`).
export function capsula({tinta,u,em:onde=[1420,190,-200]}){
  const s={...cascoDaCapsula({tinta,u}),forca:{value:0}},raio=new T.Mesh(new T.CylinderGeometry(.10,1,1,22,1,true).translate(0,-.5,0).rotateX(PI/2),luzDoRaio(u)),eixo=V(.3,1,.16).normalize(),rumo=V(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),rel=V(),a=V(),de=V(),deQ=new T.Quaternion(),pronta=new T.Quaternion().setFromAxisAngle(V(0,1,0),-PI/4)
  const chamado=new T.Mesh(new T.SphereGeometry(1,24,16),luzDoChamado());chamado.renderOrder=25;chamado.frustumCulled=false;s.g.add(chamado)
  raio.name='Raio de reboque';raio.frustumCulled=false;raio.renderOrder=26;raio.visible=false;const casa=s.solta
  const o={s,raio,p:V(...onde),v:V(),q:new T.Quaternion(),frente:V(0,0,-1),rumo:V(0,0,-1),r:3,hp:100,inteira:true,claro:0,rola:0,D:{vira:.2,r:3},nome:'',fase:'solta',t:0,d:1e9,longe:0}
  s.solta=()=>{casa();chamado.geometry.dispose();chamado.material.dispose();raio.removeFromParent();raio.geometry.dispose();raio.material.dispose()}
  // `n`: the ship, while it flies. Tells of what has just come to pass: 'pegou', 'porto', 'chegou'.
  o.passo=(dt,n)=>{
    o.t+=dt;const forca=raio.material.uniforms.forca;let diz=null;chamado.visible=o.fase==='solta';if(chamado.visible){const k=o.t/1.7%1;chamado.scale.setScalar(2.2+15*k);chamado.material.uniforms.k.value=k}
    if(o.fase==='solta'){
      o.q.premultiply(q.setFromAxisAngle(eixo,dt*.32));o.p.y=onde[1]+3*sin(o.t*.6);o.d=n?n.p.distanceTo(o.p):1e9
      // Nobody flies past it: the nearer they are the slower they go.
      if(n&&o.d<900){const l=max(26,(o.d-PEGA*.6)*.8);if(n.rapido>l)n.rapido+=(l-n.rapido)*(1-exp(-dt*5))}
      if(o.d<PEGA){o.fase='presa';o.t=0;o.longe=hypot(o.p.x,o.p.y,o.p.z);rel.copy(o.p).sub(n.p).applyQuaternion(q.copy(n.q).invert());diz='pegou'}
    }else if(o.fase==='presa'){
      if(n){
        const k=min(1,o.t/1.6);a.copy(SEGURA);a.x+=n.vira*2.4+.22*sin(o.t*1.7);a.y+=-n.sobe*1.3+.18*sin(o.t*2.3);rel.lerp(a,1-exp(-dt*(1+4.5*k)));o.p.copy(rel).applyQuaternion(n.q).add(n.p);o.v.copy(n.v)
        q.copy(n.q).multiply(deQ.setFromEuler(e.set(.10*sin(o.t*1.9)-.12*n.empurra,.35*sin(o.t*.7),-n.vira*.35+.06*sin(o.t*2.4))));o.q.slerp(q,1-exp(-dt*(1+3*k)));if(n.rapido>PUXA)n.rapido+=(PUXA-n.rapido)*(1-exp(-dt*8))
      }
      o.d=hypot(o.p.x,o.p.z);if(o.d<ENTREGA&&o.p.y>-60){o.fase='entrega';o.t=0;de.copy(o.p);deQ.copy(o.q);diz='porto'}
    }else if(o.fase==='entrega'){
      const k=min(1,o.t/3.6),w=k*k*(3-2*k);o.v.copy(o.p);o.p.lerpVectors(de,VAGA,w);o.p.y+=34*sin(PI*w)*(1-w*.3);o.v.subVectors(o.p,o.v).divideScalar(max(dt,1e-3));o.q.copy(deQ).slerp(pronta,w);if(k>=1){o.fase='casa';diz='chegou'}
    }
    forca.value+=((o.fase==='presa'||o.fase==='entrega'&&o.t<2.9?1:0)-forca.value)*(1-exp(-dt*6));o.claro=max(0,(o.claro||0)-dt*7);return diz
  }
  // The beam, from the nose of the ship, or from the tower of the port, to the capsule; about the middle of the picture (`O`).
  o.desenha=(O,n,L)=>{
    raio.visible=raio.material.uniforms.forca.value>.02;if(!raio.visible)return
    if(o.fase==='presa'&&n)a.set(0,-.5,-L*.46).applyQuaternion(n.q).add(n.p);else a.set(0,46,0)
    const d=a.distanceTo(o.p);raio.position.subVectors(a,O);raio.quaternion.setFromUnitVectors(V(0,0,-1),rumo.subVectors(o.p,a).divideScalar(d||1));raio.scale.set(1.5,1.5,max(.1,d))
  }
  return o
}
