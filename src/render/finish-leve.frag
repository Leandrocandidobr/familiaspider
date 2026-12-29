// The picture of "Baixa" (leve.js): the drawing as it came, its contour in
// ink near the eye, and the tones of the full print (finish.frag) in short.
// One look at the picture and five at the depth, where the full one takes
// twenty-odd over two buffers more; none of the marks, no halos, no shafts.
uniform sampler2D film,depths;
uniform mat4 invProj,world;
uniform vec2 stepSize;
uniform float nearZ,farZ,night,apagao,gelo;
uniform vec4 press,mist,luzes[4];
varying vec2 point;
float actorMask,fora;

float meters(vec2 p){
  float d=texture2D(depths,p).r;
  #ifdef USE_REVERSED_DEPTH_BUFFER
  return nearZ*farZ/(farZ*d+nearZ*(1.-d));
  #else
  return nearZ*farZ/(farZ*(1.-d)+nearZ*d);
  #endif
}
float gray(vec3 c){return dot(c,vec3(.265,.61,.125));}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec3 filmic(vec3 col){
  vec3 x=max(vec3(0.),col-.729);
  return min(col,vec3(.729))+x/(1.+x*3.44);
}
/* cidade */
void main(){
  vec4 tinta=texture2D(film,point);
  vec3 col=tinta.rgb;
  // Zero is the runner, one is scenery, and more a light laid over it.
  actorMask=clamp(1.-tinta.a,0.,1.);
  float z=meters(point);
  fora=0.;
  if(apagao>.001)col=apaga(col,point,z);
  if(gelo>.001)col=neva(col,point,z);
  if(z<80.){
    vec2 ex=vec2(stepSize.x,0.),ey=vec2(0.,stepSize.y);
    vec4 Z=vec4(meters(point-ex),meters(point+ex),meters(point-ey),meters(point+ey));
    float traco=min(1.,dot(smoothstep(vec4(.07),vec4(.3),Z/max(.05,z)-1.),vec4(.62)))*(1.-smoothstep(26.,80.,z));
    if(actorMask>.5&&z<26.)traco=max(traco,min(1.,dot(smoothstep(vec4(.05),vec4(.13),Z-z),vec4(.7)))*(1.-smoothstep(2.,26.,z)));
    col=mix(col,mix(vec3(.022,.021,.078),col*.36,.43),press.x*traco*mix(1.,.42,smoothstep(.3,.72,gray(col)))*.8);
  }
  float claro=gray(col);
  vec3 work=(col-.42)*1.09+vec3(.437,.438,.434);
  float cena=1.-actorMask;
  work-=vec3(.022,.018,.010)*(1.-smoothstep(.28,.67,claro))*cena;
  if(night>.02){
    float k=night*cena*(1.-smoothstep(285.,710.,z)),lamp=smoothstep(.253,.781,claro);
    work=mix(work,mix(work*vec3(.72,.80,.92),work,lamp),.7*k);
  }
  if(mist.z+mist.w>.001){
    float magenta=clamp((min(work.r,work.b)-work.g)*3.2,0.,1.),g=gray(work);
    vec3 stone=mix(vec3(g),vec3(work.r*.93,max(work.g,mix(work.g,(work.r+work.b)*.5,.62)),work.b*.93),.86);
    work=mix(work,stone*1.05,mist.z*cena*(.35+.65*magenta));
    work=mix(work,mix(vec3(g),work,.42)*vec3(.94,1.,1.08),.78*mist.w*(1.-.55*actorMask));
  }
  gl_FragColor=vec4(filmic(max(work,vec3(0.))),1.);
}
