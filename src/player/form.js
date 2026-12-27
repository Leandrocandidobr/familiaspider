// The figure in another suit's body. The strongman is a giant of living rock
// and leaves, and Covid a creature of slime with a mouth full of teeth: each
// a body of its own from head to foot, sculpted over the game's skeleton
// (scripts/people/giant.py), so every animation fits it.
import * as T from 'three'
import {shadowOf} from './shade.js'

const files={
  forte:()=>new URL('../../art/people/giant.bin',import.meta.url),
  covid:()=>new URL('../../art/people/covid.bin',import.meta.url),
  // The one that flies (scripts/people/traje.py, `sol`), in three sizes.
  'sol-crianca':()=>new URL('../../art/people/sol-crianca.bin',import.meta.url),
  'sol-homem':()=>new URL('../../art/people/sol-homem.bin',import.meta.url),
  'sol-mulher':()=>new URL('../../art/people/sol-mulher.bin',import.meta.url),
  // The family's second suits (scripts/people/traje.py): a body each, under
  // their own head.
  'traje-jose':()=>new URL('../../art/people/traje-jose.bin',import.meta.url),
  'traje-leandro':()=>new URL('../../art/people/traje-leandro.bin',import.meta.url),
  'traje-bruna':()=>new URL('../../art/people/traje-bruna.bin',import.meta.url),
  'traje-miguel':()=>new URL('../../art/people/traje-miguel.bin',import.meta.url),
  'traje-hicaro':()=>new URL('../../art/people/traje-hicaro.bin',import.meta.url)
}
const made=new Map(),coming=new Map()
export const sculpted=id=>id in files

// The body, fetched once, the first time anyone takes that form.
export function sculpture(id){
  if(!coming.has(id))coming.set(id,fetch(files[id]()).then(r=>{
    if(!r.ok)throw Error(id+' '+r.status)
    return r.arrayBuffer()
  }).then(b=>{made.set(id,build(b,/miguel|hicaro/.test(id)));return true}).catch(error=>{coming.delete(id);console.warn(id,error)}))
  return coming.get(id)
}
export const bodyOf=id=>made.get(id)??null

// A suit's body under the head of the person it was made for: their face,
// hair and neck, taken from the figure as tailored, joined to it once.
const joined=new Map(),COAT=1
// `hands`: theirs too, for one with bare arms.
export const solDe=who=>'sol-'+({jose:'crianca',bruna:'mulher'}[who]??'homem')
export function headed(id,own,parts,bones,hands=false,who=''){
  const key=id+who
  if(joined.has(key))return joined.get(key)
  const body=made.get(id);if(!body)return null
  const top=new Set(bones.flatMap((b,i)=>/^(neck|head|jaw|eye|mouth|lip|cheek|brow|hair|tongue|nose)/.test(b.name)?[i]:[]))
  const A=own.attributes,n=A.position.count,keep=new Uint8Array(n)
  for(let i=0;i<n;i++){
    let w=0
    for(let k=0;k<4;k++)if(top.has(A.skinIndex.array[4*i+k]))w+=A.skinWeight.array[4*i+k]*(A.skinWeight.normalized?1/255:1)
    const kind=Math.round(A.pigment.array[4*i+3])
    keep[i]=hands&&kind===7||(w>.5||kind===4&&A.position.array[3*i+1]>1.1)&&parts?.[i]!==COAT&&![9,10,11].includes(kind)?1:0
  }
  const index=own.index?own.index.array:Uint32Array.from({length:n},(_,i)=>i),map=new Int32Array(n).fill(-1),from=[],tri=[]
  for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2]
    if(!(keep[a]&&keep[b]&&keep[c]))continue
    for(const v of [a,b,c]){if(map[v]<0){map[v]=from.length;from.push(v)}tri.push(map[v])}
  }
  const g=body.geometry,m=g.attributes.position.count,out=new T.BufferGeometry()
  for(const name in A){
    const a=A[name],b=g.attributes[name],s=a.itemSize,to=new Float32Array((m+from.length)*s)
    const scale=x=>x.normalized?1/(x.array instanceof Uint8Array?255:x.array instanceof Int8Array?127:x.array instanceof Int16Array?32767:65535):1
    if(b){const k=scale(b);for(let i=0;i<m*s;i++)to[i]=b.array[i]*k}
    const k=scale(a);for(let i=0;i<from.length;i++)for(let j=0;j<s;j++)to[(m+i)*s+j]=a.array[from[i]*s+j]*k
    out.setAttribute(name,new T.BufferAttribute(name==='skinIndex'?Uint16Array.from(to):to,s))
  }
  const all=new Uint32Array(g.index.count+tri.length);all.set(g.index.array);for(let i=0;i<tri.length;i++)all[g.index.count+i]=m+tri[i]
  out.setIndex(new T.BufferAttribute(all,1))
  const whole={geometry:out,shadow:shadowOf({geometry:out,userData:{}})}
  joined.set(key,whole)
  return whole
}

// `bare`: arms and legs out of their clothes, shaded as skin of their own.
function build(b,bare=false){
  const v=new DataView(b),n=v.getUint32(4,true),m=v.getUint32(8,true)
  let at=12
  const take=(Type,count)=>{const a=new Type(b.slice(at,at+count*Type.BYTES_PER_ELEMENT));at+=count*Type.BYTES_PER_ELEMENT;return a}
  const place=take(Int16Array,3*n),colour=take(Uint8Array,3*n),shade=take(Uint8Array,n),bones=take(Uint8Array,4*n),weights=take(Uint8Array,4*n),kind=take(Uint8Array,n),wave=take(Uint8Array,2*n)
  at=Math.ceil(at/4)*4
  const index=take(Uint16Array,3*m),out=new T.BufferGeometry()
  const P=Float32Array.from(place,x=>x/15000),N=new Float32Array(3*n),C=new Float32Array(4*n)
  for(let i=0;i<n;i++){for(let k=0;k<3;k++)C[4*i+k]=colour[3*i+k]/255;C[4*i+3]=bare&&kind[i]===7?7.3:kind[i]}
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
