// The shadows of what stands near whoever is played, on the ground and on each
// other: one drawing of them from the sun, that goes along.
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a)

export function sombras(renderer,u,{lado=1024,raio=26}={}){
  const reverso=renderer.capabilities.reversedDepthBuffer,t=new T.WebGLRenderTarget(lado,lado,{depthTexture:new T.DepthTexture(lado,lado,T.UnsignedIntType),generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter}),cam=new T.OrthographicCamera(-raio,raio,raio,-raio,1,240),x=V(),y=V(),z=V(),c=V(),troca=[]
  cam.layers.set(1);u.sombraT.value=t.depthTexture
  const meia=V(0,1,0)
  return {t,get raio(){return raio},set raio(v){raio=v;cam.left=cam.bottom=-v;cam.right=cam.top=v},
    // `foco`: round what; those that cast are marked with layer 1 (marca).
    pinta(cena,foco,forca=1){
      if(forca<=0||u.sol.value.y<.04){u.sombraS.value=0;return}
      z.copy(u.sol.value);if(z.y<.22){z.y=.22;z.normalize()}x.crossVectors(meia,z);if(x.lengthSq()<1e-5)x.set(1,0,0);x.normalize();y.crossVectors(z,x)
      // By whole dots, so that the edges do not crawl as it goes.
      const p=2*raio/lado,a=Math.round(foco.dot(x)/p)*p,b=Math.round(foco.dot(y)/p)*p,d=foco.dot(z);c.set(0,0,0).addScaledVector(x,a).addScaledVector(y,b).addScaledVector(z,d)
      cam.position.copy(c).addScaledVector(z,120);cam.up.copy(y);cam.lookAt(c);cam.updateMatrixWorld(true);cam.updateProjectionMatrix()
      troca.length=0;cena.traverseVisible(o=>{if(o.isMesh&&o.customDepthMaterial&&o.layers.isEnabled(1)){troca.push(o,o.material,o.count);o.material=o.customDepthMaterial;if(o.userData.perto!=null)o.count=o.userData.perto}})
      const era=renderer.getRenderTarget(),au=renderer.autoClear,db=renderer.state.buffers.depth;u.sombraS.value=0;u.sombraT.value=null
      if(reverso){db.setReversed(false);db.setClear(1)}
      try{renderer.autoClear=true;renderer.setRenderTarget(t);renderer.render(cena,cam)}finally{if(reverso)db.setReversed(true);renderer.setRenderTarget(era);renderer.autoClear=au;for(let i=0;i<troca.length;i+=3){troca[i].material=troca[i+1];if(troca[i].userData.perto!=null)troca[i].count=troca[i+2]}}
      u.sombraT.value=t.depthTexture;u.sombraM.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse);u.sombraS.value=1/lado
    }}
}
// Whoever casts one.
export const marca=o=>{o.traverse(m=>{if(m.isMesh)m.layers.enable(1)});return o}
