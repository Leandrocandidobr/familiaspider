import{m as S}from"./map-CIcibS43.js";import{l as K}from"./leve-ESt3-hX6.js";import"./three-module-DoZ8S4KK.js";import{f as Z,s as H}from"./free-DSh_2IQ6.js";import{D as Q,au as J,U as V,av as ee,af as te,$ as ae,at as T}from"./three-core-hUClKJST.js";import{i as D,p as oe,b as se}from"./pad-DrhfY8v4.js";import{t as ne}from"./budget-BrlfU6vr.js";const A={manhattan:{fim:620,sobe:1.9},goiania:{fim:520,sobe:2.2},shibuya:{fim:430,sobe:2.2},bistro:{fim:420,sobe:2}}[S]??{fim:620,sobe:2},ie=-19.2,U=S==="manhattan"?560:250,O=6,Ce=e=>{const a=Math.max(0,e-ie);return A.fim+A.sobe*a+O*Math.max(0,a-U)},k=e=>(+e).toFixed(3),re=`
vec3 corDoAr(vec3 r,float noite){
  float f=clamp(dot(r.xz,normalize(sun.xz))*inversesqrt(dot(r.xz,r.xz)+.0001)*.5+.5,0.,1.);
  vec3 c=mix(mix(vec3(.47,.45,.69),vec3(.93,.56,.50),f*f),vec3(.135,.145,.33),noite);
  c=mix(c,vec3(.66,.81,.95),mist.z);
  return mix(c,mix(vec3(.42,.45,.52),vec3(.085,.10,.17),clamp(noite-.4*mist.z,0.,1.)),.85*mist.w);
}
`,ce=`
uniform vec4 mist;
${re}
vec3 air(vec3 rgb, vec3 worldPoint){
  vec3 r=worldPoint-cameraPosition;
  float d=length(r),alto=max(0.,cameraPosition.y+19.2),fim=${k(A.fim)}+${k(A.sobe)}*alto+${k(O)}*max(0.,alto-${k(U)});
  float veu=max(1.-exp(-d*(.72/fim+.0011*mist.w)),smoothstep(.62*fim,.97*fim,d));
  // What shines of itself is seen through more of it.
  veu*=1.-.35*clamp(max(rgb.r,max(rgb.g,rgb.b))-1.,0.,1.)*(1.-smoothstep(.8*fim,.97*fim,d));
  return mix(rgb,corDoAr(r,night),veu);
}
`,le=S==="goiania"?".52":"1.",fe=S==="manhattan"?"smoothstep(450.,1050.,":"smoothstep(80.,620.,",De=K?ce:`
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
  float hazeB = 1.-exp(-depthB*${le}*(1.-.235*towerB));
  hazeB = 1.-(1.-hazeB)*(1.-.55*mist.x*shelfB*sqrt(shelfB));
  // From high over it all the air is thin: the city is seen, and the edge of
  // the land goes into the sky (game/espaco/ceu.js).
  float altoB=${fe}cameraPosition.y+19.2);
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
`,L=128,C=6,Ue=e=>{const a=e?.userData.records;return a?a.isTexture?16*a.image.width*a.image.height:a.byteLength:0};function he(e){Z(e.image.data),e.image.data=null,e.onUpdate=null}function Oe(e){const a=e.userData.records;if(!a||a.isTexture)return a??null;const o=new Q(a,C*L,a.length/(4*C*L),J,V);return o.name="Faces told once",o.minFilter=o.magFilter=ee,o.onUpdate=he,o.needsUpdate=!0,e.addEventListener("dispose",()=>o.dispose()),e.userData.records=o}function me(e){if(e.boundingBox&&e.boundingSphere)return;const a=e.attributes.position;if(!(a?.array instanceof Float32Array)||a.itemSize!==3||a.normalized||a.isInterleavedBufferAttribute||e.morphAttributes.position){e.boundingBox||e.computeBoundingBox(),e.boundingSphere||e.computeBoundingSphere();return}const o=a.array,r=new te;let h=1/0,B=1/0,s=1/0,i=-1/0,c=-1/0,t=-1/0;for(let f=0;f<o.length;f+=3){const d=o[f],g=o[f+1],u=o[f+2];h=Math.min(h,d),B=Math.min(B,g),s=Math.min(s,u),i=Math.max(i,d),c=Math.max(c,g),t=Math.max(t,u)}if(r.min.set(h,B,s),r.max.set(i,c,t),e.boundingBox||(e.boundingBox=r),e.boundingSphere)return;const l=new ae,n=r.getCenter(l.center);let m=0;for(let f=0;f<o.length;f+=3){const d=n.x-o[f],g=n.y-o[f+1],u=n.z-o[f+2];m=Math.max(m,d*d+g*g+u*u)}l.radius=Math.sqrt(m),e.boundingSphere=l}const Be=new Set(["weave","strokeSheet","glass","plates","tide","boroughLight"]);function de(e){const{image:a,version:o}=e;e.onUpdate=()=>{e.onUpdate=null,!(e.image!==a||e.version!==o||!e.source.dataReady||e.userData.dynamic||a.isConnected)&&(a.close?a.close():e.isCanvasTexture||a.getContext?a.width=a.height=1:a.tagName==="IMG"?e.source.data={width:a.width,height:a.height}:a.data=null)}}function ue(){this.version!==0||this.usage!==T||D(this)||(this.isInterleavedBuffer?H.call(this):this.array=null)}function pe(e,a){if(!e.isMesh||e.isSkinnedMesh||e.isInstancedMesh||e.userData.dynamic||e.customDepthMaterial||e.customDistanceMaterial||Array.isArray(e.material)||e.material?.defines?.IN_MOTION)return;const o=e.geometry;if(!o.index||o.isInstancedBufferGeometry||Object.keys(o.morphAttributes).length)return;const{position:r,normal:h,color:B,surface:s,uv:i,pigmentKey:c}=o.attributes;if(!r)return;let t;if(e.material?.defines?.PIGMENT_TABLE&&c?.array instanceof Uint16Array)t=[r,c];else{if(!B||!s||!(h?.array instanceof Int16Array)||o.index.usage!==T&&!s.isFloat16BufferAttribute)return;t=[r,h,B,s]}if(i&&t.push(i),t.some(n=>n.usage!==T||n.version||n.isInterleavedBufferAttribute||n.isInstancedBufferAttribute||a.has(n)||Object.hasOwn(n,"onUploadCallback")||D(n)))return;me(o);const l=new Map;oe(o,l,t);for(const n of t)se(l.get(n)).onUpload(ue);return!0}function Ee(e,a=e.scene,{textures:o=!0,meshes:r=!0}={}){o&&ne(e,a);const h=new Map,B=[],s=new Set,i=new Set;function c(t,l){if(!t?.isTexture||t.isRenderTargetTexture||t.isDepthTexture)return;const n=t.image;if(!n)return;if(h.has(n)&&h.get(n)!==t){h.set(n,null);return}const m=(t.isCanvasTexture||e.sheets?.own.has(n))&&!n.isConnected||typeof ImageBitmap<"u"&&n instanceof ImageBitmap||n.tagName==="IMG"&&!n.isConnected||Be.has(l)&&n.data instanceof Uint8Array;h.set(n,m&&!t.onUpdate&&!t.userData.dynamic?t:null)}a.traverse(t=>{if(t.geometry){B.push(t);for(const l of Object.values(t.geometry.attributes))s.has(l)&&i.add(l),s.add(l)}if(!(!t.material||!o))for(const l of Array.isArray(t.material)?t.material:[t.material]){c(l.map);for(const[n,m]of Object.entries(l.uniforms??{}))c(m?.value,n)}});for(const t of h.values())t&&de(t);return r?B.filter(t=>pe(t,i)):[]}const E=18.6,ge=-5.5,$=[{x:-38,t:3.8,vx:13.8,z:-39.75,cars:[0,3,2,1,4,5]},{x:65,t:27,vx:-12.4,z:-44.25,cars:[4,0,5,2,1]}],P=42,z=18,b=10.4,xe=[-726,750],ve={first:-4,last:5,left:-620,right:644,slots:3},we={first:-11,last:12,left:-1176,right:1200,slots:7};function be(e){return e===!0?we:ve}function j(e,a){const o=e/a;return o+(o<0?-b*.5-z:b*.5)}function $e(e,a){const{vx:o,x:r,t:h,cars:B}=$[a],i=h+(Math.sign(o)*B.length*E*.5-r)/o+j(e,o);return i-P*Math.floor(i/P)}function I(e,a){return e<-b?a*(e+b*.5):e<0?-.5*a*e*e/b:e<z?0:e<z+b?.5*a*(e-z)**2/b:a*(e-z-b*.5)}function je(e,a=!1){const o=[],{slots:r}=be(a),h=r*P;for(const[B,s]of $.entries()){const{x:i,t:c,vx:t,z:l,cars:n}=s,m=n.length*E,f=Math.sign(t),d=e-c+(i-f*m*.5)/t;for(let g=0;g<r;g++){const u=d+g*P,p=u-h*Math.round(u/h);let x=p*t,w=t,y=null,v=null;a===!0&&(y=xe[x<0?0:1],v=p-j(y,t),x=y+I(v,t),v>=-b-1/60&&v<=z+b&&(w=60*(I(v+1/60,t)-I(v,t)))),o.push({x,y:ge+1.8,z:l,w:m,h:3.6,d:3.05,vx:w,vz:0,yaw:0,r:0,line:B,direction:f,station:y,dwell:v,tag:"train",roof:!0,grip:!1,camera:!0,player:!0})}}return o}const M=[{name:"Evening ferry",x:38,z:-298,halfLength:20.8,vx:4.53,scale:1,spacing:983,count:7},{name:"Express ferry",x:341,z:-437,halfLength:18,vx:-6.24,scale:1,spacing:1114,count:7},{name:"Harbor tug",x:-13,z:-240,halfLength:13.6,vx:-2.16,scale:1,spacing:3020,count:3},{name:"Crane tender",x:-257,z:-365,halfLength:10.8,vx:2.89,scale:.8,spacing:3020,count:3},{name:"Water taxi",x:-304,z:-570,halfLength:9.3,vx:6.86,scale:1,spacing:1575,count:3,taxi:!0}];function ye(e,a=[]){let o=0;for(let r=0;r<M.length;r++){const{x:h,z:B,vx:s,scale:i,halfLength:c,spacing:t,count:l}=M[r],n=t*l;for(let m=0;m<l;m++,o++){const f=a[o]??={id:o,index:r,z:B,vx:s,scale:i,halfLength:c,ferry:r<2||!!M[r].taxi},d=h+e*s+m*t;f.x=d-n*Math.floor(d/n+.5)}}return a}function ze(e){const a=e.map(s=>{const i=[0];for(let c=1;c<s.lane.length;c++)i.push(i[c-1]+Math.hypot(s.lane[c][0]-s.lane[c-1][0],s.lane[c][1]-s.lane[c-1][1]));return{dwell:40,ramp:8,phase:0,scale:1,...s,at:i}});function o(s,i,c){let t=1;for(;t<i.length-1&&i[t]<c;)t++;const[l,n]=s[t-1],[m,f]=s[t],d=(c-i[t-1])/(i[t]-i[t-1]||1);return[l+(m-l)*d,n+(f-n)*d]}function r({at:s,speed:i,dwell:c,ramp:t},l){const n=s.at(-1),m=n/i+t,f=Math.min(Math.max(l-c,0),m);return f<t?.5*i*f*f/t:f<m-t?i*(f-.5*t):n-.5*i*(m-f)**2/t}function h(s,i,c){const{lane:t,at:l,speed:n,dwell:m,ramp:f}=s,d=l.at(-1),g=s.halfLength*s.scale,u=m+d/n+f,p=2*u,x=((c+s.phase*p+i.k*p/s.count)%p+p)%p,w=x>=u,y=w?x-u:x,v=w?d-r(s,y):r(s,y),[q,N]=o(t,l,v),[R,_]=o(t,l,Math.max(0,v-g)),[G,W]=o(t,l,Math.min(d,v+g)),X=(G-R)*(w?-1:1),Y=(W-_)*(w?-1:1),F=Math.min(Math.max((y-m*.25)/(m*.5),0),1);return{x:q,z:N,yaw:Math.atan2(-Y,X)+Math.PI*(1-F*F*(3-2*F))}}function B(s,i=[]){let c=0;for(let t=0;t<a.length;t++){const l=a[t],{scale:n,halfLength:m,count:f,taxi:d,hull:g=t}=l;for(let u=0;u<f;u++,c++){const p=i[c]??={id:c,index:t,hull:g,k:u,scale:n,halfLength:m,ferry:g<2||!!d},x=h(l,p,s),w=h(l,p,s-.05);p.x=x.x,p.z=x.z,p.yaw=x.yaw,p.vx=(x.x-w.x)*20,p.vz=(x.z-w.z)*20}}return i}return{routes:a,sailings:B,turned:!0}}const qe=Object.freeze(Object.defineProperty({__proto__:null,lanes:ze,routes:M,sailings:ye},Symbol.toStringTag,{value:"Module"})),ke=1285;function Ne(e,a,o=r=>new Promise(h=>setTimeout(h,r))){if(!e||!("drawingBufferColorSpace"in e))return null;const r=e.drawingBufferColorSpace,h=r==="display-p3"?"srgb":"display-p3",B=()=>{for(let s=0;s<8;s++){const i=e.getError();if(!i)return;i===ke&&a.memory()}};return async function(i,c=null){if(e.isContextLost())return c?.();a.look(),e.finish(),B(),c?(e.drawingBufferColorSpace=r,c()):e.drawingBufferColorSpace=e.drawingBufferColorSpace===r?h:r,B(),await o(0),a.begin(i)}}const Me=["sent 25","sent 50","sent 75","sent 100"];function Re(e){let a=0;return async o=>{const r=Math.min(3,Math.floor(o*4+1e-6));r<=a||(a=r,await e(Me[r]))}}export{De as a,Ce as b,re as c,Ee as d,ze as e,Re as f,M as g,me as h,xe as i,be as j,$ as k,Ne as l,ge as m,E as n,ye as o,P as p,z as q,Oe as r,$e as s,je as t,qe as u,Ue as w};
