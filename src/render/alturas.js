// The sky as it is seen from high over the city (game/espaco/ceu.js): no
// painted clouds in it, for those are down below by then; a clear blue that
// goes dark overhead, with the first stars. Put on at the end of each sky.
export const alturas=/* glsl */`
float estrelinha(vec3 p){p=fract(p*vec3(.1142,.1031,.1227));p+=dot(p,p.yzx+29.17);return fract((p.x+p.y)*p.z);}
vec3 alturas(vec3 air,vec3 ray,vec3 sol,float night,float day,float t){
  float m=cameraPosition.y+19.2,k=smoothstep(620.,1350.,m);
  if(k<=0.)return air;
  float f=smoothstep(1250.,2650.,m),h=ray.y,b=smoothstep(.02,.85-.2*f,h),dusk=(1.-day)*(1.-night),lado=clamp(dot(ray.xz,sol.xz)/max(1e-4,length(ray.xz)*length(sol.xz))*.5+.5,0.,1.);
  vec3 claro=mix(vec3(.72,.86,.96),mix(vec3(.27,.56,.93),vec3(.07,.20,.58),f),smoothstep(-.02,mix(.42,.22,f),h));
  claro=mix(claro,mix(vec3(.08,.29,.73),vec3(.012,.026,.13),f),b);
  vec3 tarde=mix(mix(vec3(.62,.44,.60),vec3(1.12,.58,.27),pow(lado,1.6)),mix(vec3(.30,.24,.52),vec3(.10,.09,.32),f),smoothstep(-.02,.34,h));tarde=mix(tarde,mix(vec3(.12,.13,.38),vec3(.015,.016,.08),f),b);
  vec3 escura=mix(vec3(.07,.09,.21),vec3(.008,.012,.045),smoothstep(0.,.42,h));
  vec3 c=claro*day+tarde*dusk+escura*night;
  float s=dot(ray,sol);c+=(1.-night)*(smoothstep(.99905,.99945,s)*vec3(1.7,1.5,1.2)+mix(vec3(.62,.30,.12),vec3(.40,.36,.26),day)*pow(max(0.,s),46.));
  float e=max(night,f*smoothstep(.10,.62,h));
  if(e>.02&&h>0.){vec3 q=ray*150.,i=floor(q);float n=estrelinha(i),p=1.-smoothstep(.03,.13,length(fract(q)-.5));c+=e*vec3(.82,.90,1.)*p*smoothstep(.93,.998,n)*1.5*(.75+.25*sin(t*(2.+4.*fract(n*37.))+n*90.))*smoothstep(.02,.25,h);}
  return mix(air,c,k*smoothstep(-.05,.03,h));
}
`
