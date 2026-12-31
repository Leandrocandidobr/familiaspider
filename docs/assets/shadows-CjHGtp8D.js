import{l as C}from"./leve-ESt3-hX6.js";import{m as G}from"./map-B4iKfqr9.js";import{e as M,U as $,ad as D,cu as L,D as N,m as J,c as K,cp as Q,W as X,ac as Y,O as Z,V as ee,by as R,E as ae,aS as te,a0 as re,I as oe,M as se}from"./three-core-a3cNtuUn.js";const le=2e6;function ne(r,a,i){const{index:n,attributes:s,drawRange:l}=a,e=Math.min(n?.count??s.position?.count??0,l.count),o=r.isInstancedMesh?r.count:a.isInstancedBufferGeometry?Math.min(a.instanceCount??1/0,a._maxInstanceCount??1):1;return Math.min(e,i?.count??1/0)*o}function P(r=le){let a=0;return function(i,n,s,l,e,o){a+=ne(this,l,o),!(a<r)&&(a=0,i.getContext().flush())}}const E=`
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
`,V="float sunlit(vec3 wp, vec3 worldNormal, out float sky) {",ie=`
${V}
  sky=1.;
  if (solar_active==0) return 1.;
  vec3 q=solar_lightSpace(wp), n=solar_lightSpace(worldNormal);
  if (n.z<0.) n=-n;
  vec3 p=solar_project(q,n*(.055+1.3*min(abs(n.x),abs(n.y))),solar_coreEye,solar_coreScale);
  float edge=solar_edge(p);
  if (edge<1. && p.z>0. && p.z<1.) sky=mix(texture(solar_core,p),1.,edge);
  return sky;
}
float sunlit(vec3 wp, vec3 worldNormal) {
  float sky;
  return sunlit(wp,worldNormal,sky);
}
`,he=C?E.slice(0,E.indexOf(V))+ie:E;function A(r,a,i,n,s=$,l=r.low?.5:1){const{renderer:e,u:o}=r,t=e.capabilities.maxTextureSize,c=Math.min(l,t/i,t/n);i=Math.floor(i*c),n=Math.floor(n*c);const p=new J(i,n,s);p.name=a,p.minFilter=p.magFilter=K,p.compareFunction=Q;const h=new X(i,n,{depthTexture:p,format:Y}),f=new Z,v=o.solar_skew.value,g=new ee,x=new M;o[a]={value:p},o[a+"Eye"]={value:g},o[a+"Scale"]={value:x};function S(_,y,d,m){const w=m?Math.floor(m*c):n;h.height!==w&&(h.setSize(i,w),p.dispose(),p.image.height=w),Object.assign(f,{left:-_/2,right:_/2,top:y/2,bottom:-y/2,near:0,far:d}),f.updateProjectionMatrix(),f.projectionMatrix.elements[1]=v*f.projectionMatrix.elements[5],f.projectionMatrixInverse.copy(f.projectionMatrix).invert(),x.set(1/_,1/y,-1/d),g.w=Math.max(_/i,y/w)}function b(_,y,d){f.position.copy(y).addScaledVector(I(o),d),f.lookAt(y),f.updateMatrixWorld();const m=f.matrixWorldInverse.elements;g.set(-m[12],-m[13]-v*m[12],-m[14],g.w);const w=e.getRenderTarget(),T=e.getActiveCubeFace(),z=e.getActiveMipmapLevel(),k=e.autoClear;try{e.autoClear=!1,h.depthTexture||(h.depthTexture=p),e.setRenderTarget(h),e.clearDepth(),e.render(_,f)}finally{e.setRenderTarget(w,T,z),e.autoClear=k}}function u(){h.depthTexture=null,h.dispose()}return{camera:f,depthTexture:p,frame:S,draw:b,releaseTarget:u}}function j(r,a,i,n,s=null){const l=s?.pass??new ae;return s&&(s.pass=l,l.children.length=0),l.matrixWorldAutoUpdate=!1,r.traverseVisible(e=>{if(!e.isMesh||!e.castShadow||i&&e.userData.dynamic)return;const o=e.customDepthMaterial??(Array.isArray(e.material)?e.material.map(a):a(e.material));let t;if(e.isSkinnedMesh?(t=new te(e.userData.shadow??e.geometry,o),t.bindMatrix=e.bindMatrix,t.bindMatrixInverse=e.bindMatrixInverse,t.skeleton=e.skeleton,t.frustumCulled=!1,t.boundingSphere=new re):e.isInstancedMesh?(t=s?.of.get(e),t?(t.geometry=e.geometry,t.material=o):(t=new oe(e.geometry,o,0),s?.of.set(e,t)),t.instanceMatrix=e.instanceMatrix,t.count=e.count,t.boundingSphere=e.boundingSphere):(t=s?.of.get(e),t?(t.geometry=e.geometry,t.material=o):(t=new se(e.geometry,o),s?.of.set(e,t))),t.matrixWorld=e.matrixWorld,e.userData.runs&&!e.isInstancedMesh&&!e.isSkinnedMesh){const{onAfterRender:c}=e;t.onBeforeRender=e.onBeforeRender,t.onAfterRender=n?function(...p){c.apply(this,p),n.apply(this,p)}:c}else n&&(t.onAfterRender=n);t.parent=l,l.children.push(t)}),l}function W({shapes:r=[],u:a,borough:i,crossing:n}){const s=i===!0||n===!0,l=new M(s?-931:-357,-22.2,n===!0?-1272:-135),e=s?new M(955,460,1219):new M(381,460,553);for(const{tag:o,x:t,y:c,z:p,w:h,h:f,d:v,yaw:g=0}of r){if(o!=="building"&&o!=="ground")continue;const x=.5*Math.abs(Math.cos(g)),S=.5*Math.abs(Math.sin(g)),b=x*h+S*v,u=x*v+S*h;l.x=Math.min(l.x,t-b),l.y=Math.min(l.y,c-f*.5),l.z=Math.min(l.z,p-u),e.x=Math.max(e.x,t+b),e.y=Math.max(e.y,c+f*.5),e.z=Math.max(e.z,p+u)}return ce(l,e,a)}const I=r=>(r.shadowSun??r.sun).value;function ce(r,a,i){const n=I(i),s=new M(0,1,0).cross(n).normalize(),l=new M().crossVectors(n,s).addScaledVector(s,i.solar_skew.value),e=a.clone().sub(r),o=c=>Math.abs(c.x)*e.x+Math.abs(c.y)*e.y+Math.abs(c.z)*e.z,t=c=>32*Math.ceil(o(c)/(.94*32));return{center:a.add(r).multiplyScalar(.5),width:t(s),height:t(l),depth:Math.max(1536,o(n)+320)}}function ue(r){const{u:a,scene:i}=r,n=a.sun.value;a.solar_skew={value:n.y*n.x/n.z};const s=A(r,"solar_core",4096,3072,R,/^(goiania|shibuya)$/.test(G)?.5:.25);for(const o of["solar_city","solar_roofs","solar_actor"])a[o]=a.solar_core,a[o+"Eye"]=a.solar_coreEye,a[o+"Scale"]=a.solar_coreScale;a.solar_active={value:0},a.solar_axes={value:new D},a.solar_low={value:!0},a.solar_expanded={value:!1};const l=new L({side:N,colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:1.52,polygonOffsetUnits:3}),e={pass:null,of:new WeakMap};return{bake(){const o=r.shadowFrame?.(),{center:t,width:c,height:p,depth:h,rows:f}=o?.core??W(r);i.updateMatrixWorld();const v=j(i,()=>l,!0,r.portions?P():null,e);s.frame(c,p,h,f),s.draw(v,t,h/2),s.releaseTarget(),a.solar_axes.value.setFromMatrix4(s.camera.matrixWorldInverse),a.solar_active.value=1,e.pass.children.length=0},update(){},dispose(){s.releaseTarget(),s.depthTexture.dispose(),l.dispose()}}}function ve(r){if(C)return ue(r);const{u:a,scene:i}=r,n=a.sun.value;a.solar_skew={value:n.y*n.x/n.z};const s=A(r,"solar_core",4096,3072,R),l=A(r,"solar_city",4096,1536,R),e=A(r,"solar_roofs",4096,2816),o=A(r,"solar_actor",1024,1024);o.frame(3.2,3.2,2560),a.solar_active={value:0},a.solar_axes={value:new D},a.solar_low={value:!!r.low},a.solar_expanded={value:!1};const t=new L({side:N,colorWrite:!1,polygonOffset:!0,polygonOffsetFactor:1.52,polygonOffsetUnits:3}),c=new Map;function p(u){const{cutoutMap:_,cutoff:y=.42}=u.userData;if(!_||y<=0)return t;if(!c.has(u)){const d=t.clone();d.map=_,d.alphaTest=y,c.set(u,d)}return c.get(u)}const h={pass:null,of:new WeakMap};function f(u){const _=I(a);i.updateMatrixWorld();const y=j(i,p,!0,r.portions?P():null,h),d=r.shadowFrame?.(),m=d?.core??W(r),w=m.depth/2+_.dot(m.center);function T(k,{center:F,width:U,height:H,depth:O},B,q=!1){k.frame(U,H,q?O:m.depth,B),k.draw(y,F,(q?O/2+_.dot(F):w)-_.dot(F)),k.releaseTarget()}const z=d?!0:r.borough===!0||r.crossing===!0;u!=="roofs"&&T(s,z&&!d?W({u:a}):m),u!=="core"&&T(e,d?.roofs??{center:new M(12,-5,1.5),width:112,height:60}),d?d.city&&u!=="roofs"&&(T(l,d.city,d.city.rows,!0),a.solar_city.value=l.depthTexture):z?(T(l,m,r.crossing===!0?2048:void 0),a.solar_city.value=l.depthTexture):(a.solar_city.value=s.depthTexture,a.solar_cityEye.value.copy(a.solar_coreEye.value),a.solar_cityScale.value.copy(a.solar_coreScale.value)),a.solar_axes.value.setFromMatrix4(s.camera.matrixWorldInverse),a.solar_expanded.value=z,a.solar_active.value=1,a.solar_actor.value=e.depthTexture,h.pass.children.length=0}let v,g;const x=new M;function S(u){if(a.solar_active.value){if(!u?.root.visible||a.night?.value>=.999){a.solar_active.value=1;return}v!==u.root&&(v=u.root,g=j(v,p,!1)),v.updateMatrixWorld(),x.setFromMatrixPosition(v.matrixWorld),x.y+=.9,o.draw(g,x,5),a.solar_actor.value=o.depthTexture,a.solar_active.value=2}}function b(){for(const u of[s,l,e,o])u.releaseTarget(),u.depthTexture.dispose();for(const u of c.values())u.dispose();t.dispose()}return{bake:f,update:S,dispose:b}}export{ce as f,P as i,ve as m,he as s};
