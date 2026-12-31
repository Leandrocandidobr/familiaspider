import * as T from 'three'

// What anything solid casts its shadow with.
export const DE_LONGE=new T.ShaderMaterial({name:'Sombra',colorWrite:false,side:T.DoubleSide,vertexShader:`
#ifdef USE_SKINNING
#include <skinning_pars_vertex>
#endif
void main(){vec3 transformed=position;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinning_vertex>
#endif
mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m*=instanceMatrix;
#endif
gl_Position=projectionMatrix*viewMatrix*m*vec4(transformed,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
