import{e as w,an as L,aI as O,b5 as P,t as H,ao as V,l as U,b6 as N,ak as G,aH as B,U as J,ag as K,b7 as E,aA as Q,x as X,a8 as Y,I as Z,y as $}from"./three-core-FRnabLoi.js";const ee=2e6;function te(r,t,i){const{index:n,attributes:c,drawRange:e}=t,o=Math.min(n?.count??c.position?.count??0,e.count),a=r.isInstancedMesh?r.count:t.isInstancedBufferGeometry?Math.min(t.instanceCount??1/0,t._maxInstanceCount??1):1;return Math.min(o,i?.count??1/0)*a}function ae(r=ee){let t=0;return function(i,n,c,e,o,a){t+=te(this,e,a),!(t<r)&&(t=0,i.getContext().flush())}}const se=`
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
`;function k(r,t,i,n,c=L){const{renderer:e,u:o}=r,a=e.capabilities.maxTextureSize,d=Math.min(r.low?.5:1,a/i,a/n);i=Math.floor(i*d),n=Math.floor(n*d);const s=new V(i,n,c);s.name=t,s.minFilter=s.magFilter=U,s.compareFunction=N;const h=new G(i,n,{depthTexture:s,format:B}),u=new J,m=o.solar_skew.value,y=new K,x=new w;o[t]={value:s},o[t+"Eye"]={value:y},o[t+"Scale"]={value:x};function M(f,_,p,v){const g=v?Math.floor(v*d):n;h.height!==g&&(h.setSize(i,g),s.dispose(),s.image.height=g),Object.assign(u,{left:-f/2,right:f/2,top:_/2,bottom:-_/2,near:0,far:p}),u.updateProjectionMatrix(),u.projectionMatrix.elements[1]=m*u.projectionMatrix.elements[5],u.projectionMatrixInverse.copy(u.projectionMatrix).invert(),x.set(1/f,1/_,-1/p),y.w=Math.max(f/i,_/g)}function S(f,_,p){u.position.copy(_).addScaledVector(j(o),p),u.lookAt(_),u.updateMatrixWorld();const v=u.matrixWorldInverse.elements;y.set(-v[12],-v[13]-m*v[12],-v[14],y.w);const g=e.getRenderTarget(),b=e.getActiveCubeFace(),T=e.getActiveMipmapLevel(),z=e.autoClear;try{e.autoClear=!1,h.depthTexture||(h.depthTexture=s),e.setRenderTarget(h),e.clearDepth(),e.render(f,u)}finally{e.setRenderTarget(g,b,T),e.autoClear=z}}function l(){h.depthTexture=null,h.dispose()}return{camera:u,depthTexture:s,frame:M,draw:S,releaseTarget:l}}function R(r,t,i,n){const c=new Q;return c.matrixWorldAutoUpdate=!1,r.traverseVisible(e=>{if(!e.isMesh||!e.castShadow||i&&e.userData.dynamic)return;const o=e.customDepthMaterial??(Array.isArray(e.material)?e.material.map(t):t(e.material));let a;e.isSkinnedMesh?(a=new X(e.userData.shadow??e.geometry,o),a.bindMatrix=e.bindMatrix,a.bindMatrixInverse=e.bindMatrixInverse,a.skeleton=e.skeleton,a.frustumCulled=!1,a.boundingSphere=new Y):e.isInstancedMesh?(a=new Z(e.geometry,o,0),a.instanceMatrix=e.instanceMatrix,a.count=e.count,a.boundingSphere=e.boundingSphere):a=new $(e.geometry,o),a.matrixWorld=e.matrixWorld,n&&(a.onAfterRender=n),c.add(a)}),c}function q({shapes:r=[],u:t,borough:i,crossing:n}){const c=i===!0||n===!0,e=new w(c?-931:-357,-22.2,n===!0?-1272:-135),o=c?new w(955,460,1219):new w(381,460,553);for(const{tag:a,x:d,y:s,z:h,w:u,h:m,d:y,yaw:x=0}of r){if(a!=="building"&&a!=="ground")continue;const M=.5*Math.abs(Math.cos(x)),S=.5*Math.abs(Math.sin(x)),l=M*u+S*y,f=M*y+S*u;e.x=Math.min(e.x,d-l),e.y=Math.min(e.y,s-m*.5),e.z=Math.min(e.z,h-f),o.x=Math.max(o.x,d+l),o.y=Math.max(o.y,s+m*.5),o.z=Math.max(o.z,h+f)}return re(e,o,t)}const j=r=>(r.shadowSun??r.sun).value;function re(r,t,i){const n=j(i),c=new w(0,1,0).cross(n).normalize(),e=new w().crossVectors(n,c).addScaledVector(c,i.solar_skew.value),o=t.clone().sub(r),a=s=>Math.abs(s.x)*o.x+Math.abs(s.y)*o.y+Math.abs(s.z)*o.z,d=s=>32*Math.ceil(a(s)/(.94*32));return{center:t.add(r).multiplyScalar(.5),width:d(c),height:d(e),depth:Math.max(1536,a(n)+320)}}function ne(r){const{u:t,scene:i}=r,n=t.sun.value;t.solar_skew={value:n.y*n.x/n.z};const c=k(r,"solar_core",4096,3072,E),e=k(r,"solar_city",4096,1536,E),o=k(r,"solar_roofs",4096,2816),a=k(r,"solar_actor",1024,1024);a.frame(3.2,3.2,2560),t.solar_active={value:0},t.solar_axes={value:new O},t.solar_low={value:!!r.low},t.solar_expanded={value:!1};const d=new P({side:H,colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:1.52,polygonOffsetUnits:3}),s=new Map;function h(l){const{cutoutMap:f,cutoff:_=.42}=l.userData;if(!f||_<=0)return d;if(!s.has(l)){const p=d.clone();p.map=f,p.alphaTest=_,s.set(l,p)}return s.get(l)}function u(l){const f=j(t);i.updateMatrixWorld();const _=R(i,h,!0,r.portions?ae():null),p=r.shadowFrame?.(),v=p?.core??q(r),g=v.depth/2+f.dot(v.center);function b(z,{center:A,width:C,height:W,depth:F},D,I=!1){z.frame(C,W,I?F:v.depth,D),z.draw(_,A,(I?F/2+f.dot(A):g)-f.dot(A)),z.releaseTarget()}const T=p?!0:r.borough===!0||r.crossing===!0;l!=="roofs"&&b(c,T&&!p?q({u:t}):v),l!=="core"&&b(o,p?.roofs??{center:new w(12,-5,1.5),width:112,height:60}),p?p.city&&l!=="roofs"&&(b(e,p.city,p.city.rows,!0),t.solar_city.value=e.depthTexture):T?(b(e,v,r.crossing===!0?2048:void 0),t.solar_city.value=e.depthTexture):(t.solar_city.value=c.depthTexture,t.solar_cityEye.value.copy(t.solar_coreEye.value),t.solar_cityScale.value.copy(t.solar_coreScale.value)),t.solar_axes.value.setFromMatrix4(c.camera.matrixWorldInverse),t.solar_expanded.value=T,t.solar_active.value=1,t.solar_actor.value=o.depthTexture}let m,y;const x=new w;function M(l){if(t.solar_active.value){if(!l?.root.visible||t.night?.value>=.999){t.solar_active.value=1;return}m!==l.root&&(m=l.root,y=R(m,h,!1)),m.updateMatrixWorld(),x.setFromMatrixPosition(m.matrixWorld),x.y+=.9,a.draw(y,x,5),t.solar_actor.value=a.depthTexture,t.solar_active.value=2}}function S(){for(const l of[c,e,o,a])l.releaseTarget(),l.depthTexture.dispose();for(const l of s.values())l.dispose();d.dispose()}return{bake:u,update:M,dispose:S}}export{re as f,ae as i,ne as m,se as s};
