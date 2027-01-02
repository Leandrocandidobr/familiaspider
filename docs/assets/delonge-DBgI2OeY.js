import{W as _,av as g,m as V,U as I,O as C,e as w,S as E,D as R}from"./three-core-fV8fQKlE.js";const d=(...t)=>new w(...t);function U(t,r,{lado:o=1024,raio:n=26}={}){const b=t.capabilities.reversedDepthBuffer,u=new _(o,o,{depthTexture:new V(o,o,I),generateMipmaps:!1,minFilter:g,magFilter:g}),a=new C(-n,n,n,-n,1,240),l=d(),m=d(),s=d(),f=d(),i=[];a.layers.set(1),r.sombraT.value=u.depthTexture;const S=d(0,1,0);return{t:u,get raio(){return n},set raio(c){n=c,a.left=a.bottom=-c,a.right=a.top=c},pinta(c,v,x=1){if(x<=0||r.sol.value.y<.04){r.sombraS.value=0;return}s.copy(r.sol.value),s.y<.22&&(s.y=.22,s.normalize()),l.crossVectors(S,s),l.lengthSq()<1e-5&&l.set(1,0,0),l.normalize(),m.crossVectors(s,l);const p=2*n/o,M=Math.round(v.dot(l)/p)*p,y=Math.round(v.dot(m)/p)*p,T=v.dot(s);f.set(0,0,0).addScaledVector(l,M).addScaledVector(m,y).addScaledVector(s,T),a.position.copy(f).addScaledVector(s,120),a.up.copy(m),a.lookAt(f),a.updateMatrixWorld(!0),a.updateProjectionMatrix(),i.length=0,c.traverseVisible(e=>{e.isMesh&&e.customDepthMaterial&&e.layers.isEnabled(1)&&(i.push(e,e.material,e.count),e.material=e.customDepthMaterial,e.userData.perto!=null&&(e.count=e.userData.perto))});const D=t.getRenderTarget(),N=t.autoClear,h=t.state.buffers.depth;r.sombraS.value=0,r.sombraT.value=null,b&&(h.setReversed(!1),h.setClear(1));try{t.autoClear=!0,t.setRenderTarget(u),t.render(c,a)}finally{b&&h.setReversed(!0),t.setRenderTarget(D),t.autoClear=N;for(let e=0;e<i.length;e+=3)i[e].material=i[e+1],i[e].userData.perto!=null&&(i[e].count=i[e+2])}r.sombraT.value=u.depthTexture,r.sombraM.value.copy(a.projectionMatrix).multiply(a.matrixWorldInverse),r.sombraS.value=1/o}}}const W=t=>(t.traverse(r=>{r.isMesh&&r.layers.enable(1)}),t),k=new E({name:"Sombra",colorWrite:!1,side:R,vertexShader:`
#ifdef USE_SKINNING
#include <skinning_pars_vertex>
#endif
void main(){vec3 transformed=position;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinning_vertex>
#endif
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m*=instanceMatrix;
#endif
gl_Position=projectionMatrix*viewMatrix*m*vec4(transformed,1.);}`,fragmentShader:"void main(){gl_FragColor=vec4(1.);}"});export{k as D,W as m,U as s};
