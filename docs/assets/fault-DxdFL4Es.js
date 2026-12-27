import{m as j}from"./map-CIcibS43.js";import"./three-module-BlinhWmP.js";import{f as ee,s as te}from"./batch-BCVHzdv6.js";import{m as D,ac as ae,a_ as ne,an as se,a7 as re,a8 as oe,aD as C,aC as ie,h as U,$ as z,aL as P}from"./three-core-CPII7PlR.js";const O=()=>performance.now(),le=O(),T=new Map,$e={span(e,t=le){const a=O();T.set(e,(T.get(e)??0)+a-t);try{performance.measure(e,{start:t,end:a})}catch{}return a},now:O,get spans(){return Object.fromEntries(T)},frame:{step:0,world:0,shadow:0,draw:0,render:0}},M={sky:{of:/^(sundown|east)$/,light:1,full:1,across:2683},mural:{of:/^flight$/,light:1,full:1},figure:{of:/ u\.(scan|art|twill)$/,light:1,full:1},weave:{of:/ u\.weave$/,light:1,full:1},rail:{of:/^El • /,light:1,full:1},ground:{of:/^(Repair seams|Flagstones|Sidewalk • )/,light:1,full:1},trees:{of:/twig studies|shedding bark|trees • elevations|park plants/,light:1,full:1},screens:{of:/^Times Square screens /,light:1,full:1},sheet:{of:/./,light:1,full:1}},ce=/^Crowd/,N=1/8,fe=31.7;function he(e){return e/(2*Math.tan(fe*Math.PI/360))}function ue(e,t){return!(e>0)||!(t>0)||!Number.isFinite(t)?1:1/2**Math.max(0,Math.floor(Math.log2(e/t)))}function de(e){if(e==="full")return{all:1};const t=r=>{const l=/^(0?\.\d+|1(\.0*)?)$/.test(r)?Number(r):NaN;return l>0?Math.max(N,l):null};if(typeof e!="string"||!e)return null;const a=t(e);if(a)return{all:a};const s={};for(const r of e.split(",")){const[l,i]=r.split(":"),o=t(i??"");if(!Object.hasOwn(M,l)||!o)return null;s[l]=o}return s}function qe({low:e=!1,longest:t=1/0,ask:a=null}={}){const s=de(a),r=he(t),l={};for(const[o,h]of Object.entries(M))l[o]=s?.[o]??s?.all??Math.min(e?h.light:h.full,ue(h.across,r));const i=o=>ce.test(o)?null:Object.keys(M).find(h=>M[h].of.test(o))??null;return{shares:l,kindOf:i,share:o=>l[i(o)]??1,idle:Object.values(l).every(o=>o===1),atMost(o){if(!(s||!(o>0)||o>=1)){for(const h in l)l[h]=Math.min(l[h],Math.max(N,o));this.idle=!1}},cut:new WeakMap,small:new WeakSet,own:new WeakSet,done:[]}}function me(e,t,a){return[Math.max(1,Math.round(e*a)),Math.max(1,Math.round(t*a))]}function Be(e,t,a,s=1,r=4){const l=t>>1,i=a>>1,o=new Uint8Array(l*i*s*r);for(let h=0,n=0;h<s;h++)for(let c=0;c<i;c++){const f=(h*a+2*c)*t*r,u=f+t*r;for(let d=0;d<l;d++)for(let B=0;B<r;B++,n++){const g=2*d*r+B;o[n]=e[f+g]+e[f+g+r]+e[u+g]+e[u+g+r]+2>>2}}return o}function We(e,t){let{data:a,width:s,height:r,depth:l=1}=e;for(let i=Math.round(-Math.log2(t));i>0&&s>1&&r>1;i--)a=Be(a,s,r,l),s>>=1,r>>=1;return{data:a,width:s,height:r,depth:l}}function R(e,t,a){const s=document.createElement("canvas");s.width=t,s.height=a;const r=s.getContext("2d");return r.imageSmoothingQuality="high",r.drawImage(e,0,0,t,a),s}function Ge(e,t,a,s=R){const r=t?.image;if(r?.tagName!=="IMG"||Math.max(r.width,r.height)<=a)return!1;const l=s(r,Math.min(a,r.width),Math.min(a,r.height));return e?.own.add(l),t.image=l,t.needsUpdate=!0,!0}function ge(e,t,a=R){const s=e?.sheets,r=[];if(!s||s.idle)return r;const l=e.renderer?.properties,i=c=>!!l?.has(c)&&!!l.get(c).__webglTexture,o=c=>t.traverse(f=>{if(f.material)for(const u of Array.isArray(f.material)?f.material:[f.material]){c(u.map,u.map?.name||u.name+" u.map");for(const[d,B]of Object.entries(u.uniforms??{}))c(B?.value,B?.value?.name||u.name+" u."+d)}}),h=new Map;o(c=>{const f=c?.isTexture&&c.image;f&&h.set(f,(h.get(f)??new Set).add(c))});function n(c,f){if(!c?.isTexture||c.isRenderTargetTexture||c.isDepthTexture||c.userData.dynamic||c.magFilter===D)return;const u=c.image;if(!u||u.data||u.isConnected||s.small.has(u)||i(c))return;let d=s.cut.get(u);if(!d){const B=s.share(f);if(B>=1)return;const g=me(u.width,u.height,B);if(g[0]>=u.width&&g[1]>=u.height)return;d=a(u,...g),s.cut.set(u,d),s.small.add(d),s.own.add(d),r.push([f,[u.width,u.height],g]),h.get(u).size===1&&!c.onUpdate&&(u.close?u.close():(c.isCanvasTexture||s.own.has(u))&&(u.width=u.height=1))}c.image=d,c.needsUpdate=!0}return o(n),s.done.push(...r),r}const pe=j==="goiania"?".52":"1.",we=j==="manhattan"?"smoothstep(450.,1050.,":"smoothstep(80.,620.,",Ke=`
uniform vec4 mist;
vec3 air(vec3 rgb, vec3 worldPoint){
  vec3 rayB = worldPoint - cameraPosition;
  float reachB = length(rayB);
  rayB *= 1./max(.025,reachB);
  vec2 azB = rayB.xz*inversesqrt(dot(rayB.xz,rayB.xz)+.00001);
  float westB = dot(azB,normalize(sun.xz))*smoothstep(.025,.682,length(rayB.xz));
  float forwardB = clamp(westB*.5+.5,0.,1.);
  float sunsetB = pow(forwardB,4.);
  float haloB = pow(max(0.,dot(rayB,normalize(vec3(sun.x,.115,sun.z)))),9.);
  float roofB = smoothstep(-21.,34.,min(worldPoint.y,(worldPoint.y+cameraPosition.y)*.5));
  float lowerB = 1.-smoothstep(-25.,5.,worldPoint.y);
  // A vertical drop through a canyon sees a thinner column of dusty
  // air than a horizontal view spanning the same distance.
  float deckB = smoothstep(24.,287.,cameraPosition.y);
  // Distance is painted as flats. Past the nearest rows every block is
  // one of a few tones, lit, roof or shade, and each row back is a
  // step flatter and a step deeper in the air than the row in front.
  // The step is taken on the map, so a tower is one flat from its foot
  // to its crown. A share of the lit windows stays as sparkle.
  float shelfB = 0.;
  if(mist.x>.001){
    float planB = length(worldPoint.xz-cameraPosition.xz);
    float rowB = log2(max(planB,1.)/mix(100.,190.,deckB))*1.5;
    float backB = floor(rowB);
    shelfB = clamp((backB+smoothstep(.78,1.,rowB-backB))*.2,0.,1.);
  }
  if(shelfB>.001){
    float topB = max(rgb.r,max(rgb.g,rgb.b));
    // A far row stands in the open light whatever shade the viewer is in.
    float lateB = mix(night,mist.y,shelfB);
    vec3 shadeFlatB = mix(vec3(.47,.37,.72),vec3(.07,.09,.235),lateB);
    vec3 litFlatB = vec3(1.02,.70,.52);
    #ifdef FACETS
      // The flat a block takes comes from which way its wall faces, not
      // from what is drawn on it, so a wall of windows is one tone.
      vec3 faceB = cross(dFdx(worldPoint),dFdy(worldPoint));
      faceB *= inversesqrt(dot(faceB,faceB)+1e-12);
      float levelB = smoothstep(.5,.8,abs(faceB.y));
      float sunnyB = smoothstep(.0,.28,dot(faceB,normalize(sun)))*(1.-lateB);
      vec3 roofFlatB = mix(shadeFlatB*.8,shadeFlatB*1.22+vec3(.1,.03,0.)*(1.-lateB),smoothstep(.2,.55,topB));
      vec3 flatB = mix(mix(shadeFlatB,litFlatB,sunnyB),roofFlatB,levelB);
    #else
      // Where the air is worked out at the corners of a shape there is
      // no wall to read, and the colour itself says lit or shade.
      vec3 flatB = mix(shadeFlatB,litFlatB,smoothstep(-.06,.2,rgb.r-rgb.b+.35*(topB-.7))*(1.-lateB));
    #endif
    vec3 cellB = floor(worldPoint*vec3(.17,.31,.17));
    float pickB = fract(sin(dot(cellB,vec3(12.9898,78.233,37.719)))*43758.5453);
    float sparkB = smoothstep(.95,1.4,topB)*step(pickB,mix(.34,1.,lateB));
    rgb = mix(rgb,flatB,mix(.9,.6,lateB)*mist.x*pow(shelfB,.7)*(1.-sparkB));
  }
  float towerB = deckB*(1.-smoothstep(1080.,2850.,reachB));
  float diveB = smoothstep(.13,.92,-rayB.y);
  float columnB = max(0.,reachB-4.5)*(1.-.475*smoothstep(.41,1.,-rayB.y));
  float distanceB = columnB*(1.-towerB*(.41+.24*diveB));
  float horizonB = smoothstep(42.,510.,reachB);
  float depthB=distanceB*(.00357+lowerB*.00228+sunsetB*.00104)/(1.+distanceB*.00129);
  float hazeB = 1.-exp(-depthB*${pe}*(1.-.235*towerB));
  hazeB = 1.-(1.-hazeB)*(1.-.55*mist.x*shelfB*sqrt(shelfB));
  // From high over it all the air is thin: the city is seen, and the edge of
  // the land goes into the sky (game/espaco/ceu.js).
  float altoB=${we}cameraPosition.y+19.2);
  if(altoB>0.)hazeB=mix(hazeB,1.-exp(-reachB/mix(1400.,8800.,smoothstep(80.,1500.,cameraPosition.y+19.2))),altoB);
  float acrossB=smoothstep(-.46,.64,rayB.x);
  vec3 eastB = mix(vec3(.286,.483,.628),vec3(.383,.36,.639),acrossB);
  vec3 glowB = mix(eastB,vec3(.72,.42,.496),sunsetB);
  glowB = mix(glowB, vec3(.877,.48,.546),sunsetB*roofB);
  glowB = mix(glowB,vec3(.54,.629,.825)+vec3(.42,.045,-.16)*sunsetB,horizonB*(.55+.42*roofB));
  glowB = mix(glowB, mix(vec3(.256,.4,.547),vec3(.407,.307,.524),acrossB),lowerB*.57);
  glowB += vec3(.202,.174,.133)*haloB*(.25+roofB*.75);
  vec3 darkB = mix(vec3(.095,.102,.249),vec3(.235,.208,.45),roofB);
  darkB += vec3(.28,.105,.024)*haloB;
  vec3 fogB = mix(glowB,darkB,night);
  // From the observation deck the open air above a roof is clear.
  // Pools of cold light gather between the rows below. Separate the
  // illuminated upper stories from those pools, even a mile away.
  float layerB = smoothstep(-36.,345.,worldPoint.y+.155*reachB);
  float rakeB = smoothstep(.27,.99,westB);
  vec3 inkB = mix(vec3(.072,.139,.335),vec3(.172,.107,.295),acrossB);
  vec3 highB = mix(vec3(.274,.486,.742),vec3(.501,.347,.632),acrossB);
  vec3 shadeB = mix(inkB,highB,.12+.85*layerB);
  vec3 rimB = mix(vec3(.203,.132,.315),vec3(.814,.325,.418),layerB);
  vec3 sunsetAirB = mix(shadeB,rimB,rakeB);
  sunsetAirB += vec3(.366,.196,.067)*haloB*(.14+.86*layerB);
  vec3 indigoB = mix(vec3(.044,.061,.194),vec3(.12,.158,.375),layerB);
  indigoB += vec3(.223,.071,.041)*haloB;
  fogB=mix(fogB,mix(sunsetAirB,indigoB,night),deckB*(1.-smoothstep(1170.,2670.,reachB)));
  // By day the air is a clear blue, paler along the ground. Rain closes in
  // grey and thick.
  if(mist.z+mist.w>.001){
    vec3 noonB = mix(vec3(.70,.83,.95),vec3(.44,.65,.92),smoothstep(-.05,.5,rayB.y+.25*deckB));
    noonB = mix(noonB,vec3(.66,.79,.91),altoB);
    fogB = mix(fogB,noonB,mist.z);
    vec3 wetB = mix(vec3(.40,.43,.50),vec3(.075,.09,.16),clamp(night-.4*mist.z,0.,1.));
    fogB = mix(fogB,wetB,.8*mist.w);
    hazeB = 1.-(1.-hazeB)*exp(-.0016*reachB*mist.w);
    hazeB *= 1.-.25*mist.z*(1.-mist.w);
  }
  float glimmerB=smoothstep(.45,1.31,max(rgb.r,max(rgb.g,rgb.b)));
  float preserveB=.17*clamp(max(rgb.r,max(rgb.g,rgb.b))-1.,0.,1.);
  preserveB+=glimmerB*towerB*(.295+.35*night);
  vec3 washedB = mix(rgb,fogB,hazeB*(1.-preserveB));
  // Seen from above, the streets sink into a flat mist of rose and
  // blue and only the roofs and upper stories stay drawn.
  if(mist.x>0.){
    float dropB = max(0.,cameraPosition.y-worldPoint.y);
    float sunkB = mist.x*.7*(1.-exp(-dropB*.011))*exp(-max(0.,worldPoint.y+21.)*.029);
    vec3 mistB = mix(mix(vec3(.37,.41,.80),vec3(.72,.42,.64),forwardB),vec3(.065,.10,.30),night);
    washedB = mix(washedB,mistB,sunkB*(1.-min(1.,preserveB+.5*glimmerB)));
  }
  // Against the light each row of buildings is a paler, flatter shape
  // than the one in front, until the last burns out into the sky.
  // Only the shaded side fades. A lit cornice keeps its gold.
  vec3 burntB = washedB;
  if(mist.x>0.){
    float burnB = mist.x*sunsetB*(1.-night)*(1.-exp(-max(0.,reachB-30.)*.0026));
    float shadedB = 1.-smoothstep(.3,.62,max(washedB.r,max(washedB.g,washedB.b)));
    vec3 emberB = mix(vec3(.80,.47,.60),vec3(1.06,.68,.55),haloB);
    burntB = mix(washedB,emberB,.66*burnB*shadedB*(1.-min(1.,preserveB)));
  }
  return burntB;
}
`,E=128,L=6,Ye=e=>{const t=e?.userData.records;return t?t.isTexture?16*t.image.width*t.image.height:t.byteLength:0};function ve(e){ee(e.image.data),e.image.data=null,e.onUpdate=null}function He(e){const t=e.userData.records;if(!t||t.isTexture)return t??null;const a=new ae(t,L*E,t.length/(4*L*E),ne,se);return a.name="Faces told once",a.minFilter=a.magFilter=D,a.onUpdate=ve,a.needsUpdate=!0,e.addEventListener("dispose",()=>a.dispose()),e.userData.records=a}function xe(e){if(e.boundingBox&&e.boundingSphere)return;const t=e.attributes.position;if(!(t?.array instanceof Float32Array)||t.itemSize!==3||t.normalized||t.isInterleavedBufferAttribute||e.morphAttributes.position){e.boundingBox||e.computeBoundingBox(),e.boundingSphere||e.computeBoundingSphere();return}const a=t.array,s=new re;let r=1/0,l=1/0,i=1/0,o=-1/0,h=-1/0,n=-1/0;for(let d=0;d<a.length;d+=3){const B=a[d],g=a[d+1],v=a[d+2];r=Math.min(r,B),l=Math.min(l,g),i=Math.min(i,v),o=Math.max(o,B),h=Math.max(h,g),n=Math.max(n,v)}if(s.min.set(r,l,i),s.max.set(o,h,n),e.boundingBox||(e.boundingBox=s),e.boundingSphere)return;const c=new oe,f=s.getCenter(c.center);let u=0;for(let d=0;d<a.length;d+=3){const B=f.x-a[d],g=f.y-a[d+1],v=f.z-a[d+2];u=Math.max(u,B*B+g*g+v*v)}c.radius=Math.sqrt(u),e.boundingSphere=c}const _=new WeakSet;function Xe(...e){for(const t of e)t&&_.add(t);return e[0]}const $=e=>_.has(e);function Qe(e,t,a,s=a){const r=e.updateRanges[0];r&&(t=Math.min(t,r.start),a=Math.min(s,Math.max(a,r.start+r.count))),e.clearUpdateRanges(),e.addUpdateRange(t,a-t),e.needsUpdate=!0}function be(e,t=null){const{array:a,itemSize:s,count:r}=e,l=a?.BYTES_PER_ELEMENT;if(!a||e.isInterleavedBufferAttribute||e.isInstancedBufferAttribute||l*s%4===0)return e;const i=Math.ceil(l*s/4)*4/l,o=new a.constructor(r*i);for(let c=0,f=0;f<o.length;f+=i)for(let u=0;u<s;u++)o[f+u]=a[c++];t?.(a);const h=new U(o,i).setUsage(e.usage);e.isFloat16BufferAttribute&&(h.isFloat16BufferAttribute=!0);const n=new z(h,s,0,e.normalized);return n.name=e.name,n}const ye=e=>e.isInterleavedBufferAttribute?e.data:e;function ke(e,t=new Map,a=null,s=!1){const{normal:r,color:l,surface:i,cell:o}=e.attributes,h=o!==void 0;if(h&&(!o.isFloat16BufferAttribute||o.itemSize!==1||!(r?.array instanceof Int8Array)||r.itemSize!==3||!r.normalized)||!h&&!s||!i?.isFloat16BufferAttribute||i.itemSize!==3||!(l?.array instanceof Uint8Array)||l.itemSize!==3||!l.normalized||[l,i,...h?[o,r]:[]].some(m=>t.has(m)||m.isInterleavedBufferAttribute||!(m.array instanceof Uint8Array||m.array instanceof Uint16Array||m.array instanceof Int8Array)))return!1;const n=l.count,c=l.array,f=i.array,u=o?.array,d=new Uint16Array(n);for(let m=0;m<n;m++){const p=C.fromHalfFloat(f[3*m]),b=h?C.fromHalfFloat(u[m]):0;if(!(p>=0&&p<=(h?15:255)&&Math.floor(p)===p)||Object.is(p,-0)||!(b>=0&&b<=2047&&Math.floor(b)===b)||Object.is(b,-0))return!1;d[m]=p+16*b}const B=new Uint8Array(4*n),g=new ie(2*n,2),v=g.array;for(let m=0;m<n;m++)B[4*m]=c[3*m],B[4*m+1]=c[3*m+1],B[4*m+2]=c[3*m+2],B[4*m+3]=h?d[m]&255:d[m],v[2*m]=f[3*m+1],v[2*m+1]=f[3*m+2];const x=new U(B,4).setUsage(l.usage);if(e.setAttribute("color",Object.assign(new z(x,4,0,!0),{name:l.name})),e.setAttribute("shine",g.setUsage(i.usage)),e.deleteAttribute("surface"),h){const m=r.array,p=new Int8Array(4*n);for(let w=0;w<n;w++)p[4*w]=m[3*w],p[4*w+1]=m[3*w+1],p[4*w+2]=m[3*w+2],p[4*w+3]=d[w]>>8;const b=new U(p,4).setUsage(r.usage);e.setAttribute("normal",Object.assign(new z(b,3,0,!0),{name:r.name})),e.setAttribute("bearing",new z(b,4,0,!0)),e.deleteAttribute("cell")}for(const m of[l,i,...h?[o,r]:[]])a?.(m.array);return!0}function ze(e,t=new Map,a=null,s=null){if(e&&!a&&ke(e,t,s),e)for(const[r,l]of Object.entries(e.attributes)){if(a&&!a.includes(l))continue;t.has(l)||t.set(l,be(l,s));const i=t.get(l);i!==l&&e.setAttribute(r,i)}}const Me=new Set(["weave","strokeSheet","glass","plates","tide","boroughLight"]);function Ae(e){const{image:t,version:a}=e;e.onUpdate=()=>{e.onUpdate=null,!(e.image!==t||e.version!==a||!e.source.dataReady||e.userData.dynamic||t.isConnected)&&(t.close?t.close():e.isCanvasTexture||t.getContext?t.width=t.height=1:t.tagName==="IMG"?e.source.data={width:t.width,height:t.height}:t.data=null)}}function Se(){this.version!==0||this.usage!==P||$(this)||(this.isInterleavedBuffer?te.call(this):this.array=null)}function Ie(e,t){if(!e.isMesh||e.isSkinnedMesh||e.isInstancedMesh||e.userData.dynamic||e.customDepthMaterial||e.customDistanceMaterial||Array.isArray(e.material)||e.material?.defines?.IN_MOTION)return;const a=e.geometry;if(!a.index||a.isInstancedBufferGeometry||Object.keys(a.morphAttributes).length)return;const{position:s,normal:r,color:l,surface:i,uv:o,pigmentKey:h}=a.attributes;if(!s)return;let n;if(e.material?.defines?.PIGMENT_TABLE&&h?.array instanceof Uint16Array)n=[s,h];else{if(!l||!i||!(r?.array instanceof Int16Array)||a.index.usage!==P&&!i.isFloat16BufferAttribute)return;n=[s,r,l,i]}if(o&&n.push(o),n.some(f=>f.usage!==P||f.version||f.isInterleavedBufferAttribute||f.isInstancedBufferAttribute||t.has(f)||Object.hasOwn(f,"onUploadCallback")||$(f)))return;xe(a);const c=new Map;ze(a,c,n);for(const f of n)ye(c.get(f)).onUpload(Se);return!0}function Ze(e,t=e.scene,{textures:a=!0,meshes:s=!0}={}){a&&ge(e,t);const r=new Map,l=[],i=new Set,o=new Set;function h(n,c){if(!n?.isTexture||n.isRenderTargetTexture||n.isDepthTexture)return;const f=n.image;if(!f)return;if(r.has(f)&&r.get(f)!==n){r.set(f,null);return}const u=(n.isCanvasTexture||e.sheets?.own.has(f))&&!f.isConnected||typeof ImageBitmap<"u"&&f instanceof ImageBitmap||f.tagName==="IMG"&&!f.isConnected||Me.has(c)&&f.data instanceof Uint8Array;r.set(f,u&&!n.onUpdate&&!n.userData.dynamic?n:null)}t.traverse(n=>{if(n.geometry){l.push(n);for(const c of Object.values(n.geometry.attributes))i.has(c)&&o.add(c),i.add(c)}if(!(!n.material||!a))for(const c of Array.isArray(n.material)?n.material:[n.material]){h(c.map);for(const[f,u]of Object.entries(c.uniforms??{}))h(u?.value,f)}});for(const n of r.values())n&&Ae(n);return s?l.filter(n=>Ie(n,o)):[]}const q=18.6,Te=-5.5,W=[{x:-38,t:3.8,vx:13.8,z:-39.75,cars:[0,3,2,1,4,5]},{x:65,t:27,vx:-12.4,z:-44.25,cars:[4,0,5,2,1]}],S=42,k=18,y=10.4,Fe=[-726,750],Ue={first:-4,last:5,left:-620,right:644,slots:3},Pe={first:-11,last:12,left:-1176,right:1200,slots:7};function Oe(e){return e===!0?Pe:Ue}function G(e,t){const a=e/t;return a+(a<0?-y*.5-k:y*.5)}function Je(e,t){const{vx:a,x:s,t:r,cars:l}=W[t],o=r+(Math.sign(a)*l.length*q*.5-s)/a+G(e,a);return o-S*Math.floor(o/S)}function F(e,t){return e<-y?t*(e+y*.5):e<0?-.5*t*e*e/y:e<k?0:e<k+y?.5*t*(e-k)**2/y:t*(e-k-y*.5)}function Ve(e,t=!1){const a=[],{slots:s}=Oe(t),r=s*S;for(const[l,i]of W.entries()){const{x:o,t:h,vx:n,z:c,cars:f}=i,u=f.length*q,d=Math.sign(n),B=e-h+(o-d*u*.5)/n;for(let g=0;g<s;g++){const v=B+g*S,x=v-r*Math.round(v/r);let m=x*n,p=n,b=null,w=null;t===!0&&(b=Fe[m<0?0:1],w=x-G(b,n),m=b+F(w,n),w>=-y-1/60&&w<=k+y&&(p=60*(F(w+1/60,n)-F(w,n)))),a.push({x:m,y:Te+1.8,z:c,w:u,h:3.6,d:3.05,vx:p,vz:0,yaw:0,r:0,line:l,direction:d,station:b,dwell:w,tag:"train",roof:!0,grip:!1,camera:!0,player:!0})}}return a}const A=[{name:"Evening ferry",x:38,z:-298,halfLength:20.8,vx:4.53,scale:1,spacing:983,count:7},{name:"Express ferry",x:341,z:-437,halfLength:18,vx:-6.24,scale:1,spacing:1114,count:7},{name:"Harbor tug",x:-13,z:-240,halfLength:13.6,vx:-2.16,scale:1,spacing:3020,count:3},{name:"Crane tender",x:-257,z:-365,halfLength:10.8,vx:2.89,scale:.8,spacing:3020,count:3},{name:"Water taxi",x:-304,z:-570,halfLength:9.3,vx:6.86,scale:1,spacing:1575,count:3,taxi:!0}];function Ce(e,t=[]){let a=0;for(let s=0;s<A.length;s++){const{x:r,z:l,vx:i,scale:o,halfLength:h,spacing:n,count:c}=A[s],f=n*c;for(let u=0;u<c;u++,a++){const d=t[a]??={id:a,index:s,z:l,vx:i,scale:o,halfLength:h,ferry:s<2||!!A[s].taxi},B=r+e*i+u*n;d.x=B-f*Math.floor(B/f+.5)}}return t}function Ee(e){const t=e.map(i=>{const o=[0];for(let h=1;h<i.lane.length;h++)o.push(o[h-1]+Math.hypot(i.lane[h][0]-i.lane[h-1][0],i.lane[h][1]-i.lane[h-1][1]));return{dwell:40,ramp:8,phase:0,scale:1,...i,at:o}});function a(i,o,h){let n=1;for(;n<o.length-1&&o[n]<h;)n++;const[c,f]=i[n-1],[u,d]=i[n],B=(h-o[n-1])/(o[n]-o[n-1]||1);return[c+(u-c)*B,f+(d-f)*B]}function s({at:i,speed:o,dwell:h,ramp:n},c){const f=i.at(-1),u=f/o+n,d=Math.min(Math.max(c-h,0),u);return d<n?.5*o*d*d/n:d<u-n?o*(d-.5*n):f-.5*o*(u-d)**2/n}function r(i,o,h){const{lane:n,at:c,speed:f,dwell:u,ramp:d}=i,B=c.at(-1),g=i.halfLength*i.scale,v=u+B/f+d,x=2*v,m=((h+i.phase*x+o.k*x/i.count)%x+x)%x,p=m>=v,b=p?m-v:m,w=p?B-s(i,b):s(i,b),[K,Y]=a(n,c,w),[H,X]=a(n,c,Math.max(0,w-g)),[Q,Z]=a(n,c,Math.min(B,w+g)),J=(Q-H)*(p?-1:1),V=(Z-X)*(p?-1:1),I=Math.min(Math.max((b-u*.25)/(u*.5),0),1);return{x:K,z:Y,yaw:Math.atan2(-V,J)+Math.PI*(1-I*I*(3-2*I))}}function l(i,o=[]){let h=0;for(let n=0;n<t.length;n++){const c=t[n],{scale:f,halfLength:u,count:d,taxi:B,hull:g=n}=c;for(let v=0;v<d;v++,h++){const x=o[h]??={id:h,index:n,hull:g,k:v,scale:f,halfLength:u,ferry:g<2||!!B},m=r(c,x,i),p=r(c,x,i-.05);x.x=m.x,x.z=m.z,x.yaw=m.yaw,x.vx=(m.x-p.x)*20,x.vz=(m.z-p.z)*20}}return o}return{routes:t,sailings:l,turned:!0}}const et=Object.freeze(Object.defineProperty({__proto__:null,lanes:Ee,routes:A,sailings:Ce},Symbol.toStringTag,{value:"Module"})),Le=1285;function tt(e,t,a=s=>new Promise(r=>setTimeout(r,s))){if(!e||!("drawingBufferColorSpace"in e))return null;const s=e.drawingBufferColorSpace,r=s==="display-p3"?"srgb":"display-p3",l=()=>{for(let i=0;i<8;i++){const o=e.getError();if(!o)return;o===Le&&t.memory()}};return async function(o,h=null){if(e.isContextLost())return h?.();t.look(),e.finish(),l(),h?(e.drawingBufferColorSpace=s,h()):e.drawingBufferColorSpace=e.drawingBufferColorSpace===s?r:s,l(),await a(0),t.begin(o)}}const je=["sent 25","sent 50","sent 75","sent 100"];function at(e){let t=0;return async a=>{const s=Math.min(3,Math.floor(a*4+1e-6));s<=t||(t=s,await e(je[s]))}}export{q as A,Ce as B,k as C,et as D,Ke as a,We as b,Ge as c,qe as d,Ze as e,Ee as f,at as g,ye as h,$ as i,ze as j,Xe as k,tt as l,A as m,Qe as n,xe as o,$e as p,Je as q,He as r,me as s,S as t,Fe as u,Oe as v,Ye as w,W as x,Te as y,Ve as z};
