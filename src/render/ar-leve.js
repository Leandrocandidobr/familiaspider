// The air of "Baixa" (leve.js): one veil that thickens with the distance and
// closes where the city ends, in the colour the sky has at its foot, so that
// what stands past the end goes into it and is not missed. Some forty
// operations where the full one (aerial.js) takes three hundred.
import {vista,ALTO,CEU} from '../vista.js'

const n=v=>(+v).toFixed(3)
// The colour of the air along a ray, for the walls and for the foot of the sky.
export const corDoAr=/* glsl */`
vec3 corDoAr(vec3 r,float noite){
  float f=clamp(dot(r.xz,normalize(sun.xz))*inversesqrt(dot(r.xz,r.xz)+.0001)*.5+.5,0.,1.);
  vec3 c=mix(mix(vec3(.47,.45,.69),vec3(.93,.56,.50),f*f),vec3(.135,.145,.33),noite);
  c=mix(c,vec3(.66,.81,.95),mist.z);
  return mix(c,mix(vec3(.42,.45,.52),vec3(.085,.10,.17),clamp(noite-.4*mist.z,0.,1.)),.85*mist.w);
}
`
export const arLeve=/* glsl */`
uniform vec4 mist;
${corDoAr}
vec3 air(vec3 rgb, vec3 worldPoint){
  vec3 r=worldPoint-cameraPosition;
  float d=length(r),alto=max(0.,cameraPosition.y+19.2),fim=${n(vista.fim)}+${n(vista.sobe)}*alto+${n(CEU)}*max(0.,alto-${n(ALTO)});
  float veu=max(1.-exp(-d*(.72/fim+.0011*mist.w)),smoothstep(.62*fim,.97*fim,d));
  // What shines of itself is seen through more of it.
  veu*=1.-.35*clamp(max(rgb.r,max(rgb.g,rgb.b))-1.,0.,1.)*(1.-smoothstep(.8*fim,.97*fim,d));
  return mix(rgb,corDoAr(r,night),veu);
}
`
