// Making one solid thing out of many: the models of the parcels and plain
// shapes, each put in its place, in one geometry (one drawing for a whole base).
import * as T from 'three'
import {leve} from '../leve.js'
const {round,min,max,PI}=Math,V=(...a)=>new T.Vector3(...a),v=V(),n3=new T.Matrix3()

export const em=(x=0,y=0,z=0,giro=0,k=1,rx=0,rz=0)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,giro,rz,'YXZ')),typeof k==='number'?V(k,k,k):V(...k))
// A plain shape in the words of the parcels: `cor` a number or, by corner, a
// function of (x,y,z); `brilho` as in lista.mjs (0 dull, 85 metal, 170 glass, 255 lit).
export function forma(g,cor=0xffffff,brilho=0){
  g=g.index?g:g;const p=g.attributes.position,c=p.count,cores=new Uint8Array(4*c),nor=new Int8Array(4*c),q=g.attributes.normal,k=new T.Color()
  for(let i=0;i<c;i++){k.setHex(typeof cor==='function'?cor(p.getX(i),p.getY(i),p.getZ(i)):cor,T.LinearSRGBColorSpace);cores.set([round(k.r*255),round(k.g*255),round(k.b*255),brilho],4*i);nor.set([round(127*q.getX(i)),round(127*q.getY(i)),round(127*q.getZ(i)),0],4*i)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(p.array instanceof Float32Array?p.array:Float32Array.from(p.array),3));o.setAttribute('normal',new T.BufferAttribute(nor,4,true));o.setAttribute('cor',new T.BufferAttribute(cores,4,true));if(g.index)o.setIndex(g.index);return o
}
// (On a weak phone what is round has fewer sides, unless it is large.)
const lados=(l,r)=>leve&&r<1.6?max(5,round(l*.62)):l
// Shapes, standing on nought.
export const caixa=(w,h,d,cor,b)=>forma(new T.BoxGeometry(w,h,d).translate(0,h/2,0),cor,b)
export const tora=(r0,r1,h,cor,b,l=12,aberta=false)=>forma(new T.CylinderGeometry(r1,r0,h,lados(l,max(r0,r1)),1,aberta).translate(0,h/2,0),cor,b)
export const bola=(r,cor,b,l=16)=>{l=lados(l,r);return forma(new T.SphereGeometry(r,l,round(l*.7)),cor,b)}
export const argola=(r,f,cor,b,l=32)=>forma(new T.TorusGeometry(r,f,lados(8,r),lados(l,r)),cor,b)
export const cristal=(r,h,cor,b=60)=>{const g=new T.CylinderGeometry(r*.55,r,h*.72,6,1).toNonIndexed(),p=new T.ConeGeometry(r*.55,h*.28,6,1).toNonIndexed();g.translate(0,h*.36,0);p.translate(0,h*.86,0);const a=junta([[forma(g,cor,b),new T.Matrix4()],[forma(p,cor,b),new T.Matrix4()]]);g.dispose();p.dispose();return a}
// `lista`: [geometry, matrix, tom]: what takes the colour of its world is painted `tom`.
export function junta(lista){
  let nv=0,ni=0;for(const [g] of lista){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const P=new Float32Array(3*nv),N=new Int8Array(4*nv),C=new Uint8Array(4*nv),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,b=0
  for(const [g,m,tom] of lista){
    const p=g.attributes.position,q=g.attributes.normal,c=g.attributes.cor.array,k=p.count,e=m.elements;n3.getNormalMatrix(m);const espelha=m.determinant()<0
    for(let i=0;i<k;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),o=a+i;P[3*o]=e[0]*x+e[4]*y+e[8]*z+e[12];P[3*o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[3*o+2]=e[2]*x+e[6]*y+e[10]*z+e[14]
      v.set(q.getX(i),q.getY(i),q.getZ(i)).applyMatrix3(n3).normalize();N[4*o]=round(127*v.x);N[4*o+1]=round(127*v.y);N[4*o+2]=round(127*v.z)
      const w=c[4*i+3];if(tom&&(w===13||w===36||w===41)){C[4*o]=c[4*i]*tom[0];C[4*o+1]=c[4*i+1]*tom[1];C[4*o+2]=c[4*i+2]*tom[2];C[4*o+3]=w===13?0:w===36?153:255}else{C[4*o]=c[4*i];C[4*o+1]=c[4*i+1];C[4*o+2]=c[4*i+2];C[4*o+3]=w}
    }
    if(g.index){const x=g.index.array;for(let i=0;i<x.length;i+=3){I[b+i]=a+x[i];I[b+i+1]=a+x[i+(espelha?2:1)];I[b+i+2]=a+x[i+(espelha?1:2)]}b+=x.length}else{for(let i=0;i<k;i++)I[b+i]=a+i;b+=k}
    a+=k
  }
  const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(P,3));o.setAttribute('normal',new T.BufferAttribute(N,4,true));o.setAttribute('cor',new T.BufferAttribute(C,4,true));o.setIndex(new T.BufferAttribute(I,1));o.computeBoundingSphere();o.computeBoundingBox();return o
}
export const rgb=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255]
export {PI,min,max}
