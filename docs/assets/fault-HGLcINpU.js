import{m as L}from"./map-CIcibS43.js";import"./three-module-S8e4O9S6.js";import{f as $,s as K}from"./batch-DiLGxtzz.js";import{D as Z,au as Q,U as J,av as V,af as ee,$ as te,ab as P,aa as ae,ah as F,ai as A,ag as U}from"./three-core-QBqjRlKh.js";import{t as ne}from"./budget-BPhTpYek.js";const se=L==="goiania"?".52":"1.",oe=L==="manhattan"?"smoothstep(450.,1050.,":"smoothstep(80.,620.,",Ue=`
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
  float hazeB = 1.-exp(-depthB*${se}*(1.-.235*towerB));
  hazeB = 1.-(1.-hazeB)*(1.-.55*mist.x*shelfB*sqrt(shelfB));
  // From high over it all the air is thin: the city is seen, and the edge of
  // the land goes into the sky (game/espaco/ceu.js).
  float altoB=${oe}cameraPosition.y+19.2);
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
`,T=128,O=6,Pe=e=>{const a=e?.userData.records;return a?a.isTexture?16*a.image.width*a.image.height:a.byteLength:0};function re(e){$(e.image.data),e.image.data=null,e.onUpdate=null}function Te(e){const a=e.userData.records;if(!a||a.isTexture)return a??null;const n=new Z(a,O*T,a.length/(4*O*T),Q,J);return n.name="Faces told once",n.minFilter=n.magFilter=V,n.onUpdate=re,n.needsUpdate=!0,e.addEventListener("dispose",()=>n.dispose()),e.userData.records=n}function ie(e){if(e.boundingBox&&e.boundingSphere)return;const a=e.attributes.position;if(!(a?.array instanceof Float32Array)||a.itemSize!==3||a.normalized||a.isInterleavedBufferAttribute||e.morphAttributes.position){e.boundingBox||e.computeBoundingBox(),e.boundingSphere||e.computeBoundingSphere();return}const n=a.array,i=new ee;let f=1/0,h=1/0,s=1/0,o=-1/0,c=-1/0,t=-1/0;for(let B=0;B<n.length;B+=3){const m=n[B],x=n[B+1],w=n[B+2];f=Math.min(f,m),h=Math.min(h,x),s=Math.min(s,w),o=Math.max(o,m),c=Math.max(c,x),t=Math.max(t,w)}if(i.min.set(f,h,s),i.max.set(o,c,t),e.boundingBox||(e.boundingBox=i),e.boundingSphere)return;const u=new te,r=i.getCenter(u.center);let d=0;for(let B=0;B<n.length;B+=3){const m=r.x-n[B],x=r.y-n[B+1],w=r.z-n[B+2];d=Math.max(d,m*m+x*x+w*w)}u.radius=Math.sqrt(d),e.boundingSphere=u}const C=new WeakSet;function Oe(...e){for(const a of e)a&&C.add(a);return e[0]}const E=e=>C.has(e);function Le(e,a,n,i=n){const f=e.updateRanges[0];f&&(a=Math.min(a,f.start),n=Math.min(i,Math.max(n,f.start+f.count))),e.clearUpdateRanges(),e.addUpdateRange(a,n-a),e.needsUpdate=!0}function ce(e,a=null){const{array:n,itemSize:i,count:f}=e,h=n?.BYTES_PER_ELEMENT;if(!n||e.isInterleavedBufferAttribute||e.isInstancedBufferAttribute||h*i%4===0)return e;const s=Math.ceil(h*i/4)*4/h,o=new n.constructor(f*s);for(let u=0,r=0;r<o.length;r+=s)for(let d=0;d<i;d++)o[r+d]=n[u++];a?.(n);const c=new F(o,s).setUsage(e.usage);e.isFloat16BufferAttribute&&(c.isFloat16BufferAttribute=!0);const t=new A(c,i,0,e.normalized);return t.name=e.name,t}const le=e=>e.isInterleavedBufferAttribute?e.data:e;function fe(e,a=new Map,n=null,i=!1){const{normal:f,color:h,surface:s,cell:o}=e.attributes,c=o!==void 0;if(c&&(!o.isFloat16BufferAttribute||o.itemSize!==1||!(f?.array instanceof Int8Array)||f.itemSize!==3||!f.normalized)||!c&&!i||!s?.isFloat16BufferAttribute||s.itemSize!==3||!(h?.array instanceof Uint8Array)||h.itemSize!==3||!h.normalized||[h,s,...c?[o,f]:[]].some(l=>a.has(l)||l.isInterleavedBufferAttribute||!(l.array instanceof Uint8Array||l.array instanceof Uint16Array||l.array instanceof Int8Array)))return!1;const t=h.count,u=h.array,r=s.array,d=o?.array,B=new Uint16Array(t);for(let l=0;l<t;l++){const p=P.fromHalfFloat(r[3*l]),b=c?P.fromHalfFloat(d[l]):0;if(!(p>=0&&p<=(c?15:255)&&Math.floor(p)===p)||Object.is(p,-0)||!(b>=0&&b<=2047&&Math.floor(b)===b)||Object.is(b,-0))return!1;B[l]=p+16*b}const m=new Uint8Array(4*t),x=new ae(2*t,2),w=x.array;for(let l=0;l<t;l++)m[4*l]=u[3*l],m[4*l+1]=u[3*l+1],m[4*l+2]=u[3*l+2],m[4*l+3]=c?B[l]&255:B[l],w[2*l]=r[3*l+1],w[2*l+1]=r[3*l+2];const v=new F(m,4).setUsage(h.usage);if(e.setAttribute("color",Object.assign(new A(v,4,0,!0),{name:h.name})),e.setAttribute("shine",x.setUsage(s.usage)),e.deleteAttribute("surface"),c){const l=f.array,p=new Int8Array(4*t);for(let g=0;g<t;g++)p[4*g]=l[3*g],p[4*g+1]=l[3*g+1],p[4*g+2]=l[3*g+2],p[4*g+3]=B[g]>>8;const b=new F(p,4).setUsage(f.usage);e.setAttribute("normal",Object.assign(new A(b,3,0,!0),{name:f.name})),e.setAttribute("bearing",new A(b,4,0,!0)),e.deleteAttribute("cell")}for(const l of[h,s,...c?[o,f]:[]])n?.(l.array);return!0}function he(e,a=new Map,n=null,i=null){if(e&&!n&&fe(e,a,i),e)for(const[f,h]of Object.entries(e.attributes)){if(n&&!n.includes(h))continue;a.has(h)||a.set(h,ce(h,i));const s=a.get(h);s!==h&&e.setAttribute(f,s)}}const ue=new Set(["weave","strokeSheet","glass","plates","tide","boroughLight"]);function Be(e){const{image:a,version:n}=e;e.onUpdate=()=>{e.onUpdate=null,!(e.image!==a||e.version!==n||!e.source.dataReady||e.userData.dynamic||a.isConnected)&&(a.close?a.close():e.isCanvasTexture||a.getContext?a.width=a.height=1:a.tagName==="IMG"?e.source.data={width:a.width,height:a.height}:a.data=null)}}function de(){this.version!==0||this.usage!==U||E(this)||(this.isInterleavedBuffer?K.call(this):this.array=null)}function me(e,a){if(!e.isMesh||e.isSkinnedMesh||e.isInstancedMesh||e.userData.dynamic||e.customDepthMaterial||e.customDistanceMaterial||Array.isArray(e.material)||e.material?.defines?.IN_MOTION)return;const n=e.geometry;if(!n.index||n.isInstancedBufferGeometry||Object.keys(n.morphAttributes).length)return;const{position:i,normal:f,color:h,surface:s,uv:o,pigmentKey:c}=n.attributes;if(!i)return;let t;if(e.material?.defines?.PIGMENT_TABLE&&c?.array instanceof Uint16Array)t=[i,c];else{if(!h||!s||!(f?.array instanceof Int16Array)||n.index.usage!==U&&!s.isFloat16BufferAttribute)return;t=[i,f,h,s]}if(o&&t.push(o),t.some(r=>r.usage!==U||r.version||r.isInterleavedBufferAttribute||r.isInstancedBufferAttribute||a.has(r)||Object.hasOwn(r,"onUploadCallback")||E(r)))return;ie(n);const u=new Map;he(n,u,t);for(const r of t)le(u.get(r)).onUpload(de);return!0}function Ce(e,a=e.scene,{textures:n=!0,meshes:i=!0}={}){n&&ne(e,a);const f=new Map,h=[],s=new Set,o=new Set;function c(t,u){if(!t?.isTexture||t.isRenderTargetTexture||t.isDepthTexture)return;const r=t.image;if(!r)return;if(f.has(r)&&f.get(r)!==t){f.set(r,null);return}const d=(t.isCanvasTexture||e.sheets?.own.has(r))&&!r.isConnected||typeof ImageBitmap<"u"&&r instanceof ImageBitmap||r.tagName==="IMG"&&!r.isConnected||ue.has(u)&&r.data instanceof Uint8Array;f.set(r,d&&!t.onUpdate&&!t.userData.dynamic?t:null)}a.traverse(t=>{if(t.geometry){h.push(t);for(const u of Object.values(t.geometry.attributes))s.has(u)&&o.add(u),s.add(u)}if(!(!t.material||!n))for(const u of Array.isArray(t.material)?t.material:[t.material]){c(u.map);for(const[r,d]of Object.entries(u.uniforms??{}))c(d?.value,r)}});for(const t of f.values())t&&Be(t);return i?h.filter(t=>me(t,o)):[]}const j=18.6,pe=-5.5,D=[{x:-38,t:3.8,vx:13.8,z:-39.75,cars:[0,3,2,1,4,5]},{x:65,t:27,vx:-12.4,z:-44.25,cars:[4,0,5,2,1]}],M=42,z=18,y=10.4,ge=[-726,750],we={first:-4,last:5,left:-620,right:644,slots:3},xe={first:-11,last:12,left:-1176,right:1200,slots:7};function ve(e){return e===!0?xe:we}function R(e,a){const n=e/a;return n+(n<0?-y*.5-z:y*.5)}function Ee(e,a){const{vx:n,x:i,t:f,cars:h}=D[a],o=f+(Math.sign(n)*h.length*j*.5-i)/n+R(e,n);return o-M*Math.floor(o/M)}function S(e,a){return e<-y?a*(e+y*.5):e<0?-.5*a*e*e/y:e<z?0:e<z+y?.5*a*(e-z)**2/y:a*(e-z-y*.5)}function je(e,a=!1){const n=[],{slots:i}=ve(a),f=i*M;for(const[h,s]of D.entries()){const{x:o,t:c,vx:t,z:u,cars:r}=s,d=r.length*j,B=Math.sign(t),m=e-c+(o-B*d*.5)/t;for(let x=0;x<i;x++){const w=m+x*M,v=w-f*Math.round(w/f);let l=v*t,p=t,b=null,g=null;a===!0&&(b=ge[l<0?0:1],g=v-R(b,t),l=b+S(g,t),g>=-y-1/60&&g<=z+y&&(p=60*(S(g+1/60,t)-S(g,t)))),n.push({x:l,y:pe+1.8,z:u,w:d,h:3.6,d:3.05,vx:p,vz:0,yaw:0,r:0,line:h,direction:B,station:b,dwell:g,tag:"train",roof:!0,grip:!1,camera:!0,player:!0})}}return n}const k=[{name:"Evening ferry",x:38,z:-298,halfLength:20.8,vx:4.53,scale:1,spacing:983,count:7},{name:"Express ferry",x:341,z:-437,halfLength:18,vx:-6.24,scale:1,spacing:1114,count:7},{name:"Harbor tug",x:-13,z:-240,halfLength:13.6,vx:-2.16,scale:1,spacing:3020,count:3},{name:"Crane tender",x:-257,z:-365,halfLength:10.8,vx:2.89,scale:.8,spacing:3020,count:3},{name:"Water taxi",x:-304,z:-570,halfLength:9.3,vx:6.86,scale:1,spacing:1575,count:3,taxi:!0}];function be(e,a=[]){let n=0;for(let i=0;i<k.length;i++){const{x:f,z:h,vx:s,scale:o,halfLength:c,spacing:t,count:u}=k[i],r=t*u;for(let d=0;d<u;d++,n++){const B=a[n]??={id:n,index:i,z:h,vx:s,scale:o,halfLength:c,ferry:i<2||!!k[i].taxi},m=f+e*s+d*t;B.x=m-r*Math.floor(m/r+.5)}}return a}function ye(e){const a=e.map(s=>{const o=[0];for(let c=1;c<s.lane.length;c++)o.push(o[c-1]+Math.hypot(s.lane[c][0]-s.lane[c-1][0],s.lane[c][1]-s.lane[c-1][1]));return{dwell:40,ramp:8,phase:0,scale:1,...s,at:o}});function n(s,o,c){let t=1;for(;t<o.length-1&&o[t]<c;)t++;const[u,r]=s[t-1],[d,B]=s[t],m=(c-o[t-1])/(o[t]-o[t-1]||1);return[u+(d-u)*m,r+(B-r)*m]}function i({at:s,speed:o,dwell:c,ramp:t},u){const r=s.at(-1),d=r/o+t,B=Math.min(Math.max(u-c,0),d);return B<t?.5*o*B*B/t:B<d-t?o*(B-.5*t):r-.5*o*(d-B)**2/t}function f(s,o,c){const{lane:t,at:u,speed:r,dwell:d,ramp:B}=s,m=u.at(-1),x=s.halfLength*s.scale,w=d+m/r+B,v=2*w,l=((c+s.phase*v+o.k*v/s.count)%v+v)%v,p=l>=w,b=p?l-w:l,g=p?m-i(s,b):i(s,b),[N,_]=n(t,u,g),[q,G]=n(t,u,Math.max(0,g-x)),[W,Y]=n(t,u,Math.min(m,g+x)),H=(W-q)*(p?-1:1),X=(Y-G)*(p?-1:1),I=Math.min(Math.max((b-d*.25)/(d*.5),0),1);return{x:N,z:_,yaw:Math.atan2(-X,H)+Math.PI*(1-I*I*(3-2*I))}}function h(s,o=[]){let c=0;for(let t=0;t<a.length;t++){const u=a[t],{scale:r,halfLength:d,count:B,taxi:m,hull:x=t}=u;for(let w=0;w<B;w++,c++){const v=o[c]??={id:c,index:t,hull:x,k:w,scale:r,halfLength:d,ferry:x<2||!!m},l=f(u,v,s),p=f(u,v,s-.05);v.x=l.x,v.z=l.z,v.yaw=l.yaw,v.vx=(l.x-p.x)*20,v.vz=(l.z-p.z)*20}}return o}return{routes:a,sailings:h,turned:!0}}const De=Object.freeze(Object.defineProperty({__proto__:null,lanes:ye,routes:k,sailings:be},Symbol.toStringTag,{value:"Module"})),ze=1285;function Re(e,a,n=i=>new Promise(f=>setTimeout(f,i))){if(!e||!("drawingBufferColorSpace"in e))return null;const i=e.drawingBufferColorSpace,f=i==="display-p3"?"srgb":"display-p3",h=()=>{for(let s=0;s<8;s++){const o=e.getError();if(!o)return;o===ze&&a.memory()}};return async function(o,c=null){if(e.isContextLost())return c?.();a.look(),e.finish(),h(),c?(e.drawingBufferColorSpace=i,c()):e.drawingBufferColorSpace=e.drawingBufferColorSpace===i?f:i,h(),await n(0),a.begin(o)}}const Ae=["sent 25","sent 50","sent 75","sent 100"];function Ne(e){let a=0;return async n=>{const i=Math.min(3,Math.floor(n*4+1e-6));i<=a||(a=i,await e(Ae[i]))}}export{Ue as a,Ce as b,ye as c,Ne as d,le as e,k as f,Le as g,ie as h,E as i,M as j,Oe as k,Re as l,ge as m,ve as n,D as o,he as p,pe as q,Te as r,Ee as s,je as t,j as u,be as v,Pe as w,z as x,De as y};
