// The figure in another suit's body. The strongman is a giant of living rock
// and leaves, and Covid a creature of slime with a mouth full of teeth: each
// a body of its own from head to foot, sculpted over the game's skeleton
// (scripts/people/giant.py), so every animation fits it.
import * as T from 'three'
import {shadowOf} from './shade.js'

const files={
  forte:()=>new URL('../../art/people/giant.bin',import.meta.url),
  covid:()=>new URL('../../art/people/covid.bin',import.meta.url)
}
const made=new Map(),coming=new Map()
export const sculpted=id=>id in files

// The body, fetched once, the first time anyone takes that form.
export function sculpture(id){
  if(!coming.has(id))coming.set(id,fetch(files[id]()).then(r=>{
    if(!r.ok)throw Error(id+' '+r.status)
    return r.arrayBuffer()
  }).then(b=>{made.set(id,build(b));return true}).catch(error=>{coming.delete(id);console.warn(id,error)}))
  return coming.get(id)
}
export const bodyOf=id=>made.get(id)??null

function build(b){
  const v=new DataView(b),n=v.getUint32(4,true),m=v.getUint32(8,true)
  let at=12
  const take=(Type,count)=>{const a=new Type(b.slice(at,at+count*Type.BYTES_PER_ELEMENT));at+=count*Type.BYTES_PER_ELEMENT;return a}
  const place=take(Int16Array,3*n),colour=take(Uint8Array,3*n),shade=take(Uint8Array,n),bones=take(Uint8Array,4*n),weights=take(Uint8Array,4*n),kind=take(Uint8Array,n),wave=take(Uint8Array,2*n)
  at=Math.ceil(at/4)*4
  const index=take(Uint16Array,3*m),out=new T.BufferGeometry()
  const P=Float32Array.from(place,x=>x/15000),N=new Float32Array(3*n),C=new Float32Array(4*n)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++)C[4*i+k]=colour[3*i+k]/255;C[4*i+3]=kind[i]}
  // How far each point of a tentacle sways, told apart from cloth by the ten
  // added to it, and its own time (layers.js).
  const sway=new Float32Array(2*n)
  for(let i=0;i<n;i++)if(wave[2*i]){sway[2*i]=10+wave[2*i]/255;sway[2*i+1]=wave[2*i+1]*.0246}
  const p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3()
  for(let i=0;i<index.length;i+=3){
    const x=index[i],y=index[i+1],z=index[i+2]
    p.fromArray(P,3*x);q.fromArray(P,3*y).sub(p);r.fromArray(P,3*z).sub(p);q.cross(r)
    for(const j of [x,y,z]){N[3*j]+=q.x;N[3*j+1]+=q.y;N[3*j+2]+=q.z}
  }
  for(let j=0;j<n;j++)p.fromArray(N,3*j).normalize().toArray(N,3*j)
  const put=(name,array,size,normalized=false)=>out.setAttribute(name,new T.BufferAttribute(array,size,normalized))
  put('position',P,3);put('normal',N,3);put('pigment',C,4);put('brush',new Float32Array(4*n),4);put('uv',sway,2)
  put('skinWeight',Float32Array.from(weights,x=>x/255),4);put('skinIndex',Uint16Array.from(bones),4);put('occlusion',shade,1,true)
  out.setIndex(new T.BufferAttribute(index,1))
  return {geometry:out,shadow:shadowOf({geometry:out,userData:{}})}
}

// The suits' own clothes, worn over whatever the player picked.
export const suits={
  veloz:{id:'veloz',name:'Apressadinho',jacket:0xb52a26,lining:0xf0e4cc,trousers:0x2b2d36,shoes:0xe6e0d2}
}
