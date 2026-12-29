// The sky of "Baixa" (leve.js): the same hours, the same painted clouds and
// the same sun, in a tenth of the work, and at its foot the colour of the air
// (ar-leve.js), so that what the haze has taken cannot be told from the sky.
import * as T from 'three'
import {alturas} from './alturas.js'
import {corDoAr} from './ar-leve.js'

const vertexShader=/* glsl */`
varying vec3 direction;
void main(){
  direction=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  gl_Position.z=0.;
  #endif
}`
const comeco=/* glsl */`
uniform float time,night;
uniform vec3 sun;
uniform vec4 mist;
varying vec3 direction;
${alturas}
${corDoAr}
vec3 estrelas(vec3 ray,float h){
  vec3 q=ray*120.,i=floor(q);
  float n=estrelinha(i);
  return vec3(.80,.88,1.)*(1.-smoothstep(.05,.20,length(fract(q)-.5)))*smoothstep(.955,.998,n)*1.4*smoothstep(.04,.3,h);
}
// The foot of the sky, and the sky from high up.
vec3 remate(vec3 air,vec3 ray,float day){
  air=mix(air,corDoAr(ray,night),1.-smoothstep(-.01,.15,ray.y));
  return cameraPosition.y>560.?alturas(air,ray,normalize(vec3(sun.x,mix(.156,.62,mist.z),sun.z)),night*(1.-day),day,time):air;
}
`
const pintado=/* glsl */`
uniform sampler2D dye,leeward;
void main(){
  vec3 ray=normalize(direction);
  vec2 rumo=ray.xz*inversesqrt(dot(ray.xz,ray.xz)+1e-6);
  float h=asin(clamp(ray.y,-1.,1.)),dia=mist.z,oeste=smoothstep(-.29,.66,dot(rumo,normalize(sun.xz)));
  vec3 longe=texture2D(leeward,vec2(.445+.224*atan(-rumo.x,rumo.y),clamp(.014+1.32*h,.015,.997))).rgb;
  vec3 perto=texture2D(dye,vec2(.414+.229*atan(rumo.x,-rumo.y),clamp(.136+.90*(1.-exp(-3.76*max(-.08,h))),.015,.996))).rgb;
  vec3 zenite=vec3(.117,.167,.406);
  perto=mix(perto,zenite,smoothstep(.382,.88,h));
  vec3 frio=mix(mix(vec3(.96,.674,.68),vec3(.239,.292,.585),smoothstep(-.02,.83,h)),longe*vec3(.92,.934,1.03)+vec3(.07,-.021,.028),.78);
  vec3 air=mix(mix(frio,perto,oeste),zenite,smoothstep(.817,1.445,h));
  float nuvem=dot(mix(longe,perto,oeste),vec3(.31,.56,.13))-.45;
  vec3 escuro=mix(vec3(.214,.314,.572),vec3(.025,.071,.203),smoothstep(-.055,.413,h))+vec3(.222,.166,.287)*nuvem*(1.-smoothstep(.54,1.05,h));
  if(night>.02)escuro+=estrelas(ray,ray.y);
  air=mix(air,escuro,night);
  vec3 sol=normalize(vec3(sun.x,.156,sun.z));
  float s=dot(ray,sol),disco=1.-smoothstep(.00012,.00026,1.-s);
  air+=(pow(max(0.,s),22.)*vec3(.223,.117,.068)+pow(max(0.,s),180.)*vec3(.55,.34,.12)+disco*vec3(1.88,1.70,1.27))*(1.-night);
  if(mist.z+mist.w>.001){
    float corpo=smoothstep(-.02,.30,nuvem*(1.-smoothstep(.54,1.05,h))),alto=smoothstep(-.02,.95,h);
    vec3 claro=mix(mix(vec3(.70,.85,.97),vec3(.15,.40,.80),alto),mix(vec3(.80,.86,.95),vec3(1.04,1.03,1.),corpo),.85*corpo*(1.-smoothstep(.55,1.1,h)));
    air=mix(air,claro+disco*vec3(1.1,1.04,.9),dia);
    air=mix(air,mix(vec3(.42,.45,.52),vec3(.27,.30,.38),alto)*(.86+.5*(longe.g-.4))*(1.-.66*night*(1.-dia)),.93*mist.w);
  }
  gl_FragColor=vec4(remate(air,ray,dia),1.);
}`
const cerrado=/* glsl */`
uniform sampler2D vapour;
void main(){
  vec3 ray=normalize(direction);
  float h=ray.y,up=max(h,0.),day=mist.z,dusk=(1.-day)*(1.-night),rain=mist.w;
  vec3 sol=normalize(vec3(sun.x,mix(.10,.62,day),sun.z));
  float side=clamp(dot(ray.xz,sol.xz)/max(1e-4,length(ray.xz)*length(sol.xz))*.5+.5,0.,1.),s=dot(ray,sol);
  float a=1.-exp(-up*5.2),b=smoothstep(.18,.95,up);
  vec3 noon=mix(mix(vec3(.72,.87,.98),vec3(.28,.58,.93),a),vec3(.07,.27,.70),b);
  vec3 eve=mix(mix(mix(vec3(.62,.44,.60),vec3(1.04,.52,.22),side*side),mix(vec3(.42,.34,.62),vec3(.80,.38,.42),side),smoothstep(0.,.24,up)),vec3(.13,.15,.40),smoothstep(.16,.72,up));
  vec3 dark=mix(vec3(.055,.075,.17),vec3(.010,.018,.065),smoothstep(0.,.5,up))+vec3(.24,.13,.07)*exp(-up*11.);
  vec3 air=noon*day+eve*dusk+dark*night;
  if(night>.02&&h>0.)air+=night*estrelas(ray,h);
  air+=(1.-night)*(vec3(1.2,1.05,.8)*smoothstep(.99905,.99945,s)*1.6+mix(vec3(.80,.32,.10),vec3(.42,.38,.28),day)*pow(max(0.,s),38.));
  if(h>.012){
    float n=texture2D(vapour,ray.xz/(h+.10)*.105+vec2(time*.0011,time*.0004)).r,cover=mix(.56+.10*night,.26,rain),d=smoothstep(cover,cover+.17,n)*smoothstep(.02,.18,h);
    vec3 lit=vec3(1.12,1.10,1.06)*day+mix(vec3(.86,.44,.46),vec3(1.30,.70,.36),side)*dusk+vec3(.16,.18,.28)*night;
    vec3 shade=vec3(.60,.70,.84)*day+vec3(.40,.25,.42)*dusk+vec3(.035,.045,.10)*night;
    air=mix(air,mix(lit,shade,smoothstep(cover+.10,cover+.42,n)*.62),d*.92);
  }
  air=mix(air,mix(vec3(.50,.54,.60),vec3(.30,.34,.42),a)*(1.-.74*night),.90*rain);
  gl_FragColor=vec4(remate(air,ray,day),1.);
}`

// sky, art: the two paintings; vapour: Goiânia's sheet of clouds, in their place.
export function ceuLeve(ctx,{sky,art,vapour}){
  const material=new T.ShaderMaterial({name:'Céu leve',side:T.BackSide,depthWrite:false,vertexShader,
    fragmentShader:comeco+(vapour?cerrado:pintado),
    uniforms:{...ctx.u,night:ctx.u.dusk,...(vapour?{vapour:{value:vapour}}:{dye:{value:sky},leeward:{value:art?.east??sky}})}})
  const shell=new T.Mesh(new T.SphereGeometry(10,20,12),material)
  shell.name='Evening sky';shell.frustumCulled=false;shell.renderOrder=1000
  ctx.scene.add(shell)
}
