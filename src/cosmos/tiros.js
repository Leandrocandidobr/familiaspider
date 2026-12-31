// Bolts of light: those of the ships, and those of whoever goes armed on
// foot. Each flies straight until it meets something; what it meets is told
// by whoever asks (`acerta`).
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a)
export function tiros(cena,{most=64}={}){
  const g=new T.BoxGeometry(1,1,1),m=new T.InstancedMesh(g,new T.ShaderMaterial({name:'Tiros',transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 c;varying vec3 q;void main(){q=position*2.;c=instanceColor;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;varying vec3 q;void main(){float r=1.-abs(q.z);gl_FragColor=vec4(mix(c,vec3(1.),.12+.3*r*r)*(.75+.8*r)*1.35,1.);}'}),most)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*most).fill(1),3);m.frustumCulled=false;m.count=0;m.renderOrder=28;m.name='Tiros';cena.add(m)
  const lista=[],m4=new T.Matrix4(),q=new T.Quaternion(),s=V(),d=V(),b=V(),Z=V(0,0,1),cor=new T.Color()
  const eu={lista,malha:m,
    // Where the picture has its middle, when that is not nought: the ship, out among the worlds (index.js).
    origem:null,
    solta(p,v,{t=1.6,cor=0x6fe3ff,larg=.12,longo=2.4,dano=1,de='pe',raio=.5,alvo=null,vira=3.4,vai=null}={}){if(lista.length>=most)lista.shift();const o={p:p.clone(),v:v.clone(),t,cor,larg,longo,dano,de,raio,alvo,vira,vai};lista.push(o);return o},
    // `acerta(o, a, b)`: whether it met anything between a and b; it says so with true.
    passo(dt,acerta){
      for(let i=lista.length-1;i>=0;i--){const o=lista[i];o.t-=dt;
        // It bends a little after whoever it was meant for.
        if(o.alvo){const f=o.alvo;if(f.hp>0&&f.mode!=='gone'){const l=o.v.length();d.copy(f.p);d.y+=.95*f.size;d.sub(o.p);if(d.dot(o.v)>0){d.normalize();b.copy(o.v).divideScalar(l).lerp(d,Math.min(1,o.vira*dt)).normalize();o.v.copy(b).multiplyScalar(l)}}else o.alvo=null}
        b.copy(o.p).addScaledVector(o.v,dt);if(o.t<=0||acerta?.(o,o.p,b)){lista.splice(i,1);continue}o.p.copy(b)}
      let n=0;for(const o of lista){d.copy(o.v);if(o.vai)d.sub(o.vai);d.normalize();q.setFromUnitVectors(Z,d);b.copy(o.p);if(eu.origem)b.sub(eu.origem);m.setMatrixAt(n,m4.compose(b,q,s.set(o.larg,o.larg,o.longo)));m.setColorAt(n++,cor.setHex(o.cor,T.LinearSRGBColorSpace))}
      m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
    },limpa(){lista.length=0;m.count=0}};return eu
}
