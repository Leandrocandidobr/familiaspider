// A body from its file (scripts/herois/): the shape, its weights, its colours.
import * as T from 'three'
import {OSSOS,PAI,N,corpo} from './ossos.js'
export function le(b){
  const v=new DataView(b),h=v.getUint32(0,true),c=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h)));let at=4+h
  const pega=(A,n)=>{const a=new A(b.slice(at,at+n*A.BYTES_PER_ELEMENT));at+=n*A.BYTES_PER_ELEMENT;return a},g=new T.BufferGeometry(),n=c.n
  const P=pega(Int16Array,4*n),pos=new Float32Array(3*n);for(let i=0;i<n;i++)for(let k=0;k<3;k++)pos[3*i+k]=P[4*i+k]/c.esc
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  const põe=(nome,a,k,norm=true)=>g.setAttribute(nome,new T.BufferAttribute(a,k,norm))
  põe('normal',pega(Int8Array,4*n),4);põe('uv',pega(Uint16Array,2*n),2);põe('cor',pega(Uint8Array,4*n),4);põe('skinIndex',pega(Uint8Array,4*n),4,false);põe('skinWeight',pega(Uint8Array,4*n),4);põe('tipo',pega(Uint8Array,4*n),4,false)
  if(c.pisca)põe('pisca',pega(Int8Array,4*n),4)
  g.setIndex(new T.BufferAttribute(pega(n>65535?Uint32Array:Uint16Array,3*c.m),1))
  return {geometria:g,juntas:new Float32Array(c.juntas),dados:c}
}
export function monta({geometria,juntas},material){
  const c=corpo(juntas),bones=OSSOS.map((n,i)=>{const b=new T.Bone();b.name=n;b.position.set(c.off[3*i],c.off[3*i+1],c.off[3*i+2]);return b})
  for(let i=0;i<N;i++)if(PAI[i]>=0)bones[PAI[i]].add(bones[i])
  const inv=OSSOS.map((_,i)=>new T.Matrix4().makeTranslation(-juntas[3*i],-juntas[3*i+1],-juntas[3*i+2]))
  const m=new T.SkinnedMesh(geometria,material);m.add(bones[0]);m.bind(new T.Skeleton(bones,inv),new T.Matrix4());m.frustumCulled=false
  const veste=pose=>{const q=pose.q;for(let i=0;i<N;i++)bones[i].quaternion.set(q[4*i],q[4*i+1],q[4*i+2],q[4*i+3]);bones[0].position.set(c.off[0]+pose.p[0],c.off[1]+pose.p[1],c.off[2]+pose.p[2])}
  return {malha:m,ossos:bones,corpo:c,veste}
}
