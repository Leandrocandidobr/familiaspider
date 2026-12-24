// The figure in another suit's body. The strongman is a giant of living rock
// and moss from head to foot: a body of his own, sculpted over the same
// skeleton (scripts/people/giant.py), so every animation fits it, under the
// player's own face and hair turned to stone and leaf.
import * as T from 'three'
import {shadowOf} from './shade.js'

let body=null,coming=null
// The sculpted body, fetched once, the first time anyone becomes the giant.
export function sculpture(){
  return coming??=fetch(new URL('../../art/people/giant.bin',import.meta.url)).then(r=>{
    if(!r.ok)throw Error('giant '+r.status)
    return r.arrayBuffer()
  }).then(b=>{
    const v=new DataView(b),n=v.getUint32(4,true),m=v.getUint32(8,true)
    let at=12
    const take=(Type,count)=>{const a=new Type(b.slice(at,at+count*Type.BYTES_PER_ELEMENT));at+=count*Type.BYTES_PER_ELEMENT;return a}
    body={n,position:take(Int16Array,3*n),colour:take(Uint8Array,3*n),shade:take(Uint8Array,n),bones:take(Uint8Array,4*n),weights:take(Uint8Array,4*n),kind:take(Uint8Array,n)}
    at=Math.ceil(at/4)*4
    body.index=take(Uint16Array,3*m)
    return body
  }).catch(error=>{coming=null;console.warn('giant',error)})
}

const FACE=6,COIL=4,INK=1,CLOTH=0,METAL=2
// Their head on that body. `share` draws a child's large head in a little.
// Null until the body has arrived.
export function giant(geometry,share=1){
  if(!body)return null
  const src=name=>geometry.getAttribute(name),position=src('position'),pigment=src('pigment'),old=geometry.index.array
  const to=new Int32Array(position.count).fill(-1),keep=[]
  const head=i=>{
    const k=Math.round(pigment.getW(i)),y=position.getY(i)
    return k===FACE||k===COIL||y>1.503&&(k===INK||k===CLOTH||k===METAL)
  }
  const index=[]
  for(let i=0;i<old.length;i+=3){
    const a=old[i],b=old[i+1],c=old[i+2]
    if(!head(a)||!head(b)||!head(c))continue
    for(const v of [a,b,c]){if(to[v]<0){to[v]=keep.length;keep.push(v)}index.push(to[v])}
  }
  const h=keep.length,n=h+body.n,out=new T.BufferGeometry()
  const make=(name,size,Type=Float32Array,normalized=false)=>{const a=new T.BufferAttribute(new Type(n*size),size,normalized);out.setAttribute(name,a);return a.array}
  const P=make('position',3),N=make('normal',3),C=make('pigment',4),B=make('brush',4),U=make('uv',2),W=make('skinWeight',4),I=make('skinIndex',4,Uint16Array),O=make('occlusion',1,Uint8Array,true)
  const copy=(name,into,size)=>{const a=src(name).array;keep.forEach((v,i)=>{for(let k=0;k<size;k++)into[size*i+k]=a[size*v+k]})}
  copy('position',P,3);copy('normal',N,3);copy('pigment',C,4);copy('brush',B,4);copy('uv',U,2);copy('skinWeight',W,4);copy('skinIndex',I,4);copy('occlusion',O,1)
  for(let i=0;i<h;i++){
    if(share!==1){P[3*i]*=share;P[3*i+1]=1.5+(P[3*i+1]-1.5)*share;P[3*i+2]=.004+(P[3*i+2]-.004)*share}
    const k=Math.round(C[4*i+3]),l=C[4*i]*.3+C[4*i+1]*.59+C[4*i+2]*.11
    if(k===FACE){
      // Skin to stone; hair and beard to leaves.
      const g=.30+.40*l
      C[4*i]=g*1.03;C[4*i+1]=g;C[4*i+2]=g*.90
    }else if(k===COIL){const u=.62+2.6*l;C[4*i]=.27*u;C[4*i+1]=.47*u;C[4*i+2]=.13*u}
  }
  for(let i=0;i<body.n;i++){
    const j=h+i
    for(let k=0;k<3;k++){P[3*j+k]=body.position[3*i+k]/18000;C[4*j+k]=body.colour[3*i+k]/255}
    O[j]=body.shade[i];C[4*j+3]=body.kind[i]
    for(let k=0;k<4;k++){I[4*j+k]=body.bones[4*i+k];W[4*j+k]=body.weights[4*i+k]/255}
  }
  // The body's own smooth normals.
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(let i=0;i<body.index.length;i+=3){
    const x=h+body.index[i],y=h+body.index[i+1],z=h+body.index[i+2]
    a.fromArray(P,3*x);b.fromArray(P,3*y).sub(a);c.fromArray(P,3*z).sub(a);b.cross(c)
    for(const v of [x,y,z]){N[3*v]+=b.x;N[3*v+1]+=b.y;N[3*v+2]+=b.z}
    index.push(x,y,z)
  }
  for(let j=h;j<n;j++){a.fromArray(N,3*j).normalize().toArray(N,3*j)}
  out.setIndex(new T.BufferAttribute(Uint32Array.from(index),1))
  return {geometry:out,shadow:shadowOf({geometry:out,userData:{}})}
}

// The suits' own clothes, worn over whatever the player picked.
export const suits={
  veloz:{id:'veloz',name:'Veloz',jacket:0xb52a26,lining:0xf0e4cc,trousers:0x2b2d36,shoes:0xe6e0d2}
}
