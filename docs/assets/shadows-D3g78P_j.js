import{b as g,U as O,ab as P,cv as V,c as H,k as U,L as N,cq as B,W as G,aa as Q,O as Z,V as J,bx as E,x as K,aQ as X,Z as Y,I as $,g as ee}from"./three-core-BeLEZzQM.js";const te=2e6;function ae(o,t,u){const{index:l,attributes:i,drawRange:r}=t,e=Math.min(l?.count??i.position?.count??0,r.count),c=o.isInstancedMesh?o.count:t.isInstancedBufferGeometry?Math.min(t.instanceCount??1/0,t._maxInstanceCount??1):1;return Math.min(e,u?.count??1/0)*c}function re(o=te){let t=0;return function(u,l,i,r,e,c){t+=ae(this,r,c),!(t<o)&&(t=0,u.getContext().flush())}}const ne=`
uniform highp sampler2DShadow solar_city, solar_core, solar_roofs, solar_actor;
uniform mat3 solar_axes;
uniform vec4 solar_cityEye, solar_coreEye, solar_roofsEye, solar_actorEye;
uniform vec3 solar_cityScale, solar_coreScale, solar_roofsScale, solar_actorScale;
uniform int solar_active;
uniform bool solar_low, solar_expanded;
uniform float solar_skew;

float solar_pcf(highp sampler2DShadow depthMap, vec3 p, float radius) {
  if (solar_low) return texture(depthMap,p);
  vec2 r=vec2(radius)/vec2(textureSize(depthMap,0));
  return .25*(texture(depthMap,p+vec3( r.x, r.y,0.))+
              texture(depthMap,p+vec3(-r.x, r.y,0.))+
              texture(depthMap,p+vec3( r.x,-r.y,0.))+
              texture(depthMap,p+vec3(-r.x,-r.y,0.)));
}

vec3 solar_project(vec3 q, vec3 offset, vec4 eye, vec3 scale) {
  return (q-eye.xyz+offset*eye.w)*scale+vec3(.5,.5,0.);
}

float solar_edge(vec3 p) {
  vec2 e=abs(p.xy-.5);
  return smoothstep(.474,.498,max(e.x,e.y));
}

// The city map covers the air between buildings too. Project a camera
// ray once, then advance in texture space for one depth comparison per tap.
// jitter is a fraction of the first step (.5 samples the midpoints).
#ifndef SOLAR_SHAFT_TAPS
  #define SOLAR_SHAFT_TAPS 8
#endif
vec3 solar_lightSpace(vec3 v) {
  vec3 q=solar_axes*v;
  q.y+=solar_skew*q.x;
  return q;
}

float solar_transmit(vec3 p) {
  vec3 e=abs(p-.5);
  float outside=smoothstep(.474,.498,max(max(e.x,e.y),e.z));
  return mix(texture(solar_city,p),1.,outside);
}

float solar_air(vec3 wp) {
  vec3 p=solar_lightSpace(wp)-solar_cityEye.xyz;
  return solar_transmit(p*solar_cityScale+vec3(.5,.5,0.));
}

float solar_shafts(vec3 eye, vec3 unitRay, float distanceM, float jitter) {
  vec3 p=(solar_lightSpace(eye)-solar_cityEye.xyz)*solar_cityScale+vec3(.5,.5,0.);
  vec3 stride=solar_lightSpace(unitRay)*solar_cityScale*(distanceM/float(SOLAR_SHAFT_TAPS));
  p+=stride*jitter;
  float visible=0.;
  for (int i=0;i<SOLAR_SHAFT_TAPS;i++) {
    visible+=solar_transmit(p);
    p+=stride;
  }
  return visible/float(SOLAR_SHAFT_TAPS);
}

float sunlit(vec3 wp, vec3 worldNormal, out float sky) {
  sky=1.;
  if (solar_active==0) return 1.;
  vec3 q=solar_lightSpace(wp), n=solar_lightSpace(worldNormal);
  if (n.z<0.) n=-n;
  // The polygon offset at bake time accounts for the larger of the two
  // depth slopes. Cover the other axis on diagonal faces here. Leaving the
  // bias tiny on flat roofs keeps the long evening shadows at their feet.
  vec3 offset=n*(.055+1.3*min(abs(n.x),abs(n.y)));
  vec3 p=solar_project(q,offset,solar_roofsEye,solar_roofsScale);
  float edge=solar_edge(p);
  float value=1.;
  if (edge<1. && p.z>0. && p.z<1.) value=solar_pcf(solar_roofs,p,.39);
  if (edge>0. && solar_expanded) {
    p=solar_project(q,offset,solar_coreEye,solar_coreScale);
    float fringe=solar_edge(p);
    if (fringe<1. && p.z>0. && p.z<1.)
      value=mix(value,solar_pcf(solar_core,p,.33),edge);
    edge*=fringe;
  }
  if (edge>0.) {
    p=solar_project(q,offset,solar_cityEye,solar_cityScale);
    float outer=solar_edge(p);
    if (outer<1. && p.z>0. && p.z<1.)
      value=mix(value,mix(solar_pcf(solar_city,p,.33),1.,outer),edge);
  }
  sky=value;
  if (solar_active>1) {
    p=solar_project(q,1.95*n+vec3(0.,0.,.12),solar_actorEye,solar_actorScale);
    if (p.z>0. && p.z<1. && all(lessThan(abs(p.xy-.5),vec2(.497)))) {
      float silhouette=solar_pcf(solar_actor,p,.51);
      value=min(value,silhouette);
    }
  }
  return value;
}

float sunlit(vec3 wp, vec3 worldNormal) {
  float sky;
  return sunlit(wp,worldNormal,sky);
}
`;function z(o,t,u,l,i=O){const{renderer:r,u:e}=o,c=r.capabilities.maxTextureSize,a=Math.min(o.low?.5:1,c/u,c/l);u=Math.floor(u*a),l=Math.floor(l*a);const s=new U(u,l,i);s.name=t,s.minFilter=s.magFilter=N,s.compareFunction=B;const d=new G(u,l,{depthTexture:s,format:Q}),p=new Z,M=e.solar_skew.value,v=new J,y=new g;e[t]={value:s},e[t+"Eye"]={value:v},e[t+"Scale"]={value:y};function x(n,h,m,f){const _=f?Math.floor(f*a):l;d.height!==_&&(d.setSize(u,_),s.dispose(),s.image.height=_),Object.assign(p,{left:-n/2,right:n/2,top:h/2,bottom:-h/2,near:0,far:m}),p.updateProjectionMatrix(),p.projectionMatrix.elements[1]=M*p.projectionMatrix.elements[5],p.projectionMatrixInverse.copy(p.projectionMatrix).invert(),y.set(1/n,1/h,-1/m),v.w=Math.max(n/u,h/_)}function w(n,h,m){p.position.copy(h).addScaledVector(j(e),m),p.lookAt(h),p.updateMatrixWorld();const f=p.matrixWorldInverse.elements;v.set(-f[12],-f[13]-M*f[12],-f[14],v.w);const _=r.getRenderTarget(),A=r.getActiveCubeFace(),b=r.getActiveMipmapLevel(),T=r.autoClear;try{r.autoClear=!1,d.depthTexture||(d.depthTexture=s),r.setRenderTarget(d),r.clearDepth(),r.render(n,p)}finally{r.setRenderTarget(_,A,b),r.autoClear=T}}function S(){d.depthTexture=null,d.dispose()}return{camera:p,depthTexture:s,frame:x,draw:w,releaseTarget:S}}function q(o,t,u,l,i=null){const r=i?.pass??new K;return i&&(i.pass=r,r.children.length=0),r.matrixWorldAutoUpdate=!1,o.traverseVisible(e=>{if(!e.isMesh||!e.castShadow||u&&e.userData.dynamic)return;const c=e.customDepthMaterial??(Array.isArray(e.material)?e.material.map(t):t(e.material));let a;if(e.isSkinnedMesh?(a=new X(e.userData.shadow??e.geometry,c),a.bindMatrix=e.bindMatrix,a.bindMatrixInverse=e.bindMatrixInverse,a.skeleton=e.skeleton,a.frustumCulled=!1,a.boundingSphere=new Y):e.isInstancedMesh?(a=i?.of.get(e),a?(a.geometry=e.geometry,a.material=c):(a=new $(e.geometry,c,0),i?.of.set(e,a)),a.instanceMatrix=e.instanceMatrix,a.count=e.count,a.boundingSphere=e.boundingSphere):(a=i?.of.get(e),a?(a.geometry=e.geometry,a.material=c):(a=new ee(e.geometry,c),i?.of.set(e,a))),a.matrixWorld=e.matrixWorld,e.userData.runs&&!e.isInstancedMesh&&!e.isSkinnedMesh){const{onAfterRender:s}=e;a.onBeforeRender=e.onBeforeRender,a.onAfterRender=l?function(...d){s.apply(this,d),l.apply(this,d)}:s}else l&&(a.onAfterRender=l);a.parent=r,r.children.push(a)}),r}function W({shapes:o=[],u:t,borough:u,crossing:l}){const i=u===!0||l===!0,r=new g(i?-931:-357,-22.2,l===!0?-1272:-135),e=i?new g(955,460,1219):new g(381,460,553);for(const{tag:c,x:a,y:s,z:d,w:p,h:M,d:v,yaw:y=0}of o){if(c!=="building"&&c!=="ground")continue;const x=.5*Math.abs(Math.cos(y)),w=.5*Math.abs(Math.sin(y)),S=x*p+w*v,n=x*v+w*p;r.x=Math.min(r.x,a-S),r.y=Math.min(r.y,s-M*.5),r.z=Math.min(r.z,d-n),e.x=Math.max(e.x,a+S),e.y=Math.max(e.y,s+M*.5),e.z=Math.max(e.z,d+n)}return oe(r,e,t)}const j=o=>(o.shadowSun??o.sun).value;function oe(o,t,u){const l=j(u),i=new g(0,1,0).cross(l).normalize(),r=new g().crossVectors(l,i).addScaledVector(i,u.solar_skew.value),e=t.clone().sub(o),c=s=>Math.abs(s.x)*e.x+Math.abs(s.y)*e.y+Math.abs(s.z)*e.z,a=s=>32*Math.ceil(c(s)/(.94*32));return{center:t.add(o).multiplyScalar(.5),width:a(i),height:a(r),depth:Math.max(1536,c(l)+320)}}function le(o){const{u:t,scene:u}=o,l=t.sun.value;t.solar_skew={value:l.y*l.x/l.z};const i=z(o,"solar_core",4096,3072,E),r=z(o,"solar_city",4096,1536,E),e=z(o,"solar_roofs",4096,2816),c=z(o,"solar_actor",1024,1024);c.frame(3.2,3.2,2560),t.solar_active={value:0},t.solar_axes={value:new P},t.solar_low={value:!!o.low},t.solar_expanded={value:!1};const a=new V({side:H,colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:1.52,polygonOffsetUnits:3}),s=new Map;function d(n){const{cutoutMap:h,cutoff:m=.42}=n.userData;if(!h||m<=0)return a;if(!s.has(n)){const f=a.clone();f.map=h,f.alphaTest=m,s.set(n,f)}return s.get(n)}const p={pass:null,of:new WeakMap};function M(n){const h=j(t);u.updateMatrixWorld();const m=q(u,d,!0,o.portions?re():null,p),f=o.shadowFrame?.(),_=f?.core??W(o),A=_.depth/2+h.dot(_.center);function b(k,{center:R,width:C,height:D,depth:F},L,I=!1){k.frame(C,D,I?F:_.depth,L),k.draw(m,R,(I?F/2+h.dot(R):A)-h.dot(R)),k.releaseTarget()}const T=f?!0:o.borough===!0||o.crossing===!0;n!=="roofs"&&b(i,T&&!f?W({u:t}):_),n!=="core"&&b(e,f?.roofs??{center:new g(12,-5,1.5),width:112,height:60}),f?f.city&&n!=="roofs"&&(b(r,f.city,f.city.rows,!0),t.solar_city.value=r.depthTexture):T?(b(r,_,o.crossing===!0?2048:void 0),t.solar_city.value=r.depthTexture):(t.solar_city.value=i.depthTexture,t.solar_cityEye.value.copy(t.solar_coreEye.value),t.solar_cityScale.value.copy(t.solar_coreScale.value)),t.solar_axes.value.setFromMatrix4(i.camera.matrixWorldInverse),t.solar_expanded.value=T,t.solar_active.value=1,t.solar_actor.value=e.depthTexture,p.pass.children.length=0}let v,y;const x=new g;function w(n){if(t.solar_active.value){if(!n?.root.visible||t.night?.value>=.999){t.solar_active.value=1;return}v!==n.root&&(v=n.root,y=q(v,d,!1)),v.updateMatrixWorld(),x.setFromMatrixPosition(v.matrixWorld),x.y+=.9,c.draw(y,x,5),t.solar_actor.value=c.depthTexture,t.solar_active.value=2}}function S(){for(const n of[i,r,e,c])n.releaseTarget(),n.depthTexture.dispose();for(const n of s.values())n.dispose();a.dispose()}return{bake:M,update:w,dispose:S}}export{oe as f,re as i,le as m,ne as s};
