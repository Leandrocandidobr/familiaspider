// On the lakes of the parks: pedal boats in the shape of swans, flamingos
// and yellow ducks, a family in each; real ducks going by in a line; and
// great round leaves with a flower on them near the edge. One can land on a
// pedal boat and be taken round.
import * as T from 'three'
import {Batch} from '../world/batch.js'
import {deepen} from './goiania.js'

const Y=-19.0,white=0xfbf8f0,ink=0x23202a
const PELE=[0xe8b48f,0x8a5636,0xc98a5e,0xf0c6a4],COR=[0xff6a2a,0xffd21f,0x2f8fe0,0xe0344a,0x8a4aa0]
function gente(b,x,y,z,i){
  const c=COR[i%5],p=PELE[(3*i+1)%4]
  b.rod([x,y,z],[x+.03,y+.48,z],.18,c,8,.15);b.sphere(x+.04,y+.67,z,.13,.15,.13,p,9,6);b.sphere(x+.01,y+.73,z,.14,.12,.14,[0x2a1a14,0x5b3420,0x17131a][i%3],9,5)
  for(const s of [-1,1]){b.rod([x+.02,y+.42,z+s*.16],[x+.42,y+.24,z+s*.12],.05,p,6);b.rod([x+.05,y+.04,z+s*.10],[x+.48,y+.10,z+s*.10],.08,0x2b3a5c,6)}
}
// Bow towards +x. A tub of a boat, two seats, and a neck with a head on it.
const pedalinho=(cor,asa,bico,tipo)=>b=>{
  b.sphere(-.1,.34,0,1.75,.62,1.02,cor,18,9);b.box(-.15,.74,0,1.9,.10,1.36,{color:0x6d4a34,kind:'wood'});b.box(-.62,1.02,0,.16,.62,1.30,asa)
  for(const s of [-1,1]){b.sphere(-.35,.72,s*.92,1.25,.52,.24,asa,14,7);b.sphere(-1.25,.86,s*.74,.62,.36,.20,asa,10,6);b.rod([-.5,.34,s*1.02],[-.5,.34,s*1.16],.46,ink,12)}
  b.sphere(-1.72,.78,0,.42,.30,.50,cor,10,6)
  if(tipo==='pato'){
    b.sphere(1.08,1.28,0,.60,.58,.58,cor,16,9);b.sphere(1.62,1.18,0,.34,.13,.30,bico,12,6);for(const s of [-1,1]){b.sphere(1.42,1.44,s*.30,.10,.13,.08,ink,9,6);b.sphere(1.49,1.48,s*.33,.035,.04,.03,white,6,4)}b.sphere(.98,1.86,0,.10,.16,.06,cor,8,5)
  }else{
    // The neck in an S.
    const pts=[[1.28,.62],[1.62,1.02],[1.66,1.52],[1.40,1.98],[1.30,2.36],[1.46,2.64]],alto=tipo==='flamingo'?1.12:1
    for(let i=1;i<pts.length;i++)b.rod([pts[i-1][0],pts[i-1][1]*alto,0],[pts[i][0],pts[i][1]*alto,0],.30-.035*i,cor,12,.27-.035*i)
    for(const [x,y] of pts.slice(1,-1))b.sphere(x,y*alto,0,.235,.235,.235,cor,10,6)
    const hy=2.72*alto;b.sphere(1.60,hy,0,.30,.25,.22,cor,14,8)
    if(tipo==='flamingo'){b.rod([1.82,hy,0],[2.16,hy-.10,0],.11,white,8,.09);b.rod([2.14,hy-.08,0],[2.20,hy-.36,0],.09,ink,8,.03)}else{b.rod([1.80,hy-.02,0],[2.24,hy-.14,0],.13,bico,9,.05);b.sphere(1.84,hy+.06,0,.10,.09,.10,ink,8,5)}
    for(const s of [-1,1]){b.sphere(1.70,hy+.07,s*.185,.050,.060,.030,ink,8,5);b.sphere(1.73,hy+.09,s*.205,.018,.020,.014,white,5,4)}
  }
}
const pato=(cor,cab,k)=>b=>{b.push(0,0,0);const S=k;b.sphere(0,.10*S,0,.26*S,.15*S,.16*S,cor,12,7);b.sphere(-.24*S,.16*S,0,.11*S,.07*S,.08*S,cor,8,5);b.sphere(.22*S,.34*S,0,.10*S,.10*S,.09*S,cab,10,6);b.rod([.17*S,.16*S,0],[.21*S,.32*S,0],.06*S,cab,8);b.sphere(.34*S,.32*S,0,.08*S,.025*S,.05*S,0xf0962a,8,4);for(const s of [-1,1])b.sphere(.27*S,.37*S,s*.075*S,.016*S,.018*S,.012*S,ink,5,4);b.pop()}
function folha(b,x,z,r,flor){
  b.rod([x,.03,z],[x,.055,z],r,0x4d9a3e,20);b.rod([x,.03,z],[x,.10,z],r,{color:0x3a7a34,kind:'plain'},20,r*1.02,false);b.rod([x,.055,z],[x,.06,z],r*.12,0x7fc25a,8)
  if(flor){for(let i=0;i<8;i++){const a=i*.785;b.sphere(x+.12*Math.cos(a),.18,z+.12*Math.sin(a),.09,.14,.05,i%2?0xffd9ea:0xff9cc4,7,5)}b.sphere(x,.18,z,.07,.08,.07,0xffd23f,7,5)}
}

// `lagos`: [x, z, radius of the water].
export function lagos(ctx,lagos){
  const mat=ctx.material({side:T.DoubleSide,dynamic:true,name:'Pedalinhos'}),o=new T.Object3D(),barcos=[],patos=[]
  const mede=(geo,n,name)=>{const m=new T.InstancedMesh(deepen(geo,1.5,1),mat,n);m.name=name;m.frustumCulled=false;m.castShadow=true;m.userData.dynamic=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(m);return m}
  const faz=f=>{const b=new Batch();f(b);return b.geometry()}
  const TIPOS=[pedalinho(white,0xf1ede4,0xf0862a,'cisne'),pedalinho(0xff8fb4,0xff74a2,ink,'flamingo'),pedalinho(0xffd21f,0xf6c010,0xf0862a,'pato')]
  // Each with two aboard, not the same two.
  const casa=[0,1,2,0,2,1,0]
  lagos.forEach(([x,z,R],k)=>{
    for(let i=0;i<7;i++){const a=i*2.4+k,r=R*[.62,.40,.70,.52,.34,.66,.46][i],off=R*.16;barcos.push({t:casa[i],x:x+off*Math.cos(a),z:z+off*Math.sin(a),r,v:(i%2?1:-1)*(1.0+.35*((i*7)%3)),f:i*1.3+k,e:.82+.1*(i%3),px:x,pz:z,pisado:0})}
    for(let g=0;g<3;g++)for(let i=0;i<5;i++)patos.push({m:i===0,x:x+R*.22*Math.cos(g*2.1),z:z+R*.22*Math.sin(g*2.1),r:R*(.30+.17*g),v:(g%2?-1:1)*.55,f:g*2.1,atras:i?.55+i*.42:0})
  })
  const malhas=TIPOS.map((f,t)=>{const l=barcos.filter(b=>b.t===t);return {l,m:mede(faz(b=>{f(b);gente(b,-.18,.80,-.34,t*2+1);gente(b,-.18,.80,.34,t*2+2)}),l.length,'Pedalinho '+t)}})
  const mae=mede(faz(pato(0xe9e2d2,0x2f7a4c,1)),patos.filter(p=>p.m).length,'Pata'),filho=mede(faz(pato(0xffd84a,0xffd84a,.52)),patos.filter(p=>!p.m).length,'Patinhos')
  {const b=new Batch();for(const [x,z,R] of lagos)for(let i=0;i<26;i++){const a=i*2.399,r=R*(.86+.09*Math.sin(i*5.3));folha(b,x+r*Math.cos(a),z+r*Math.sin(a),.42+.38*Math.abs(Math.sin(i*3.7)),i%3===0)}const m=new T.Mesh(deepen(b.geometry(true),1.5,1),mat);m.position.y=Y;m.name='Folhas do lago';m.castShadow=false;m.geometry.computeBoundingSphere();ctx.scene.add(m)}
  // Rings on the water round each.
  const u={time:{value:0}},anel=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Ondinhas',uniforms:u,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 q;varying float f;void main(){q=uv*2.-1.;f=instanceMatrix[3].x;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float time;varying vec2 q;varying float f;void main(){float r=length(q);if(r>1.)discard;float a=fract(r*2.6-time*.55+f*.13),b=smoothstep(.62,.80,a)*(1.-smoothstep(.86,.98,a));gl_FragColor=vec4(.86,.95,1.,b*.42*(1.-r)*smoothstep(.12,.34,r)*1.6);}'}),barcos.length)
  anel.name='Ondinhas';anel.frustumCulled=false;anel.castShadow=false;anel.userData.dynamic=true;anel.renderOrder=1;ctx.scene.add(anel)
  const onde=(b,t)=>{const w=b.f+b.v*t/b.r,c=Math.cos(w),s=Math.sin(w);b.ax=b.x+b.r*c;b.az=b.z+b.r*b.e*s;const dx=-s*Math.sign(b.v),dz=b.e*c*Math.sign(b.v);b.yaw=Math.atan2(-dz,dx);b.vx=-b.v*s;b.vz=b.v*b.e*c;return b}
  const perto=lagos.map(([x,z,R])=>[x,z,R+150])
  ctx.tick((t,dt=0)=>{
    const e=ctx.camera?.position,ver=!e||perto.some(([x,z,R])=>(e.x-x)**2+(e.z-z)**2<R*R*4)
    for(const q of [mae,filho,anel,...malhas.map(x=>x.m)])q.visible=ver
    if(!ver)return
    u.time.value=t;let k=0
    for(const {l,m} of malhas){
      l.forEach((b,i)=>{onde(b,t);b.pisado*=Math.exp(-4*Math.min(.1,dt));o.position.set(b.ax,Y-.05+.035*Math.sin(1.7*t+b.f)-.10*b.pisado,b.az);o.rotation.set(.035*Math.sin(1.1*t+b.f),b.yaw,.03*Math.sin(1.5*t+b.f*2)-.02,'YXZ');o.scale.setScalar(1);o.updateMatrix();m.setMatrixAt(i,o.matrix);o.position.y=Y+.03;o.rotation.set(0,0,0);o.scale.setScalar(3.4);o.updateMatrix();anel.setMatrixAt(k++,o.matrix)})
      m.instanceMatrix.needsUpdate=true
    }
    anel.instanceMatrix.needsUpdate=true
    let a=0,b=0;for(const p of patos){const q={...p,f:p.f-Math.sign(p.v)*p.atras/p.r,e:.9};onde(q,t);o.position.set(q.ax,Y-.02+.015*Math.sin(3*t+p.atras*5),q.az);o.rotation.set(0,q.yaw+.12*Math.sin(2*t+p.atras*4),0,'YXZ');o.scale.setScalar(1);o.updateMatrix();if(p.m)mae.setMatrixAt(a++,o.matrix);else filho.setMatrixAt(b++,o.matrix)}
    mae.instanceMatrix.needsUpdate=filho.instanceMatrix.needsUpdate=true
  })
  // What the motor stands on.
  const pisos=barcos.map((b,i)=>({id:790000+i,tag:'vessel',dynamic:true,roof:true,grip:false,player:true,camera:false,vx:0,vz:0,x:0,y:Y+.32,z:0,w:3.3,h:.92,d:1.9,yaw:0,r:0,slope:0}))
  ctx.pedalinhos=(t,p)=>{
    const out=[];if(!p||p.y>20||!lagos.some(([x,z,R])=>(p.x-x)**2+(p.z-z)**2<(R+8)**2))return out
    barcos.forEach((b,i)=>{onde(b,t);if((b.ax-p.x)**2+(b.az-p.z)**2>400)return;const s=pisos[i];s.x=b.ax;s.z=b.az;s.yaw=b.yaw;s.vx=b.vx;s.vz=b.vz;if((b.ax-p.x)**2+(b.az-p.z)**2<3.2&&p.y<Y+1.4&&p.y>Y)b.pisado=1;out.push(s)})
    return out
  }
}
