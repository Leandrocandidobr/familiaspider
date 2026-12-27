// The air going by: a few white strokes round whoever is going very fast, as
// a comic draws them. They stand still in the air; it is the hero who passes.
import * as T from 'three'
const N=34,FRENTE=26,ATRAS=9
export function ventania(ctx,motor){
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({name:'Vento',transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'varying vec2 q;varying float k;void main(){q=uv;k=instanceColor.r;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;varying float k;void main(){float a=k*smoothstep(0.,.5,q.y)*(1.-smoothstep(.86,1.,q.y))*(1.-abs(q.x*2.-1.));if(a<.02)discard;gl_FragColor=vec4(1.,1.,1.,a);}'}),N)
  mesh.setColorAt(0,new T.Color(1,1,1));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=4;mesh.userData.dynamic=true;ctx.scene.add(mesh)
  const V=()=>new T.Vector3(),riscos=Array.from({length:N},(_,i)=>({p:V(),k:0,ok:false,i})),d=V(),u=V(),w=V(),a=V(),x=V(),z=V(),m=new T.Matrix4(),c=new T.Color()
  let forca=0
  function base(){d.copy(motor.velocity).normalize();u.set(0,1,0);if(Math.abs(d.y)>.9)u.set(1,0,0);w.crossVectors(d,u).normalize();u.crossVectors(w,d)}
  function poe(o,s){const ang=Math.random()*6.283,r=1.9+5.2*Math.sqrt(Math.random());o.p.copy(motor.position).addScaledVector(d,s).addScaledVector(w,Math.cos(ang)*r).addScaledVector(u,Math.sin(ang)*r);o.p.y+=.9;o.ok=true}
  return {
    step(dt,quem){
      const v=motor.velocity.length(),ar=motor.action.mode!=='ground'&&motor.action.mode!=='land'&&motor.action.mode!=='swim',de=quem==='voador'?30:36
      forca+=((ar&&v>de?Math.min(1,(v-de)/26+.25):0)-forca)*Math.min(1,dt*5);if(forca<.02){for(const o of riscos)o.ok=false;return}
      base();for(const o of riscos){a.subVectors(o.p,motor.position);const s=a.dot(d);if(!o.ok)poe(o,-ATRAS+Math.random()*(FRENTE+ATRAS));else if(s<-ATRAS||s>FRENTE+6||a.lengthSq()>900)poe(o,FRENTE*(.6+.4*Math.random()))}
    },
    draw(camera){
      mesh.visible=forca>.02;if(!mesh.visible)return
      const v=motor.velocity.length(),L=Math.min(7,v*.075);d.copy(motor.velocity).normalize();let n=0
      for(const o of riscos){if(!o.ok)continue;z.subVectors(camera.position,o.p);const far=z.length();if(far<1.4)continue;x.crossVectors(d,z).normalize();z.crossVectors(x,d);const l=.0021*far+.006;m.makeBasis(x.multiplyScalar(l),a.copy(d).multiplyScalar(-L),z).setPosition(o.p);mesh.setMatrixAt(n,m);const s=w.subVectors(o.p,motor.position).dot(d);mesh.setColorAt(n++,c.setScalar(forca*.8*Math.min(1,(FRENTE-s)/8)*Math.min(1,(s+ATRAS)/5)*Math.min(1,(far-1.4)/2)))}
      mesh.count=n;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    }
  }
}
