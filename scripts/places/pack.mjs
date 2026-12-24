// Bistro (Amazon Lumberyard, CC-BY 4.0) made light: world space, small things left out, simplified by reach.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier as S} from '/home/claude/earthtojake/swingverse/node_modules/meshoptimizer/index.js'
import * as T from '/home/claude/earthtojake/swingverse/node_modules/three/build/three.module.js'
await S.ready
const g=JSON.parse(readFileSync('/home/claude/bistro/r/bistro.gltf')),bin=readFileSync('/home/claude/bistro/r/bistro.bin')
const read=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],C={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
 if(v.buffer!==0)return null
 const o=(v.byteOffset??0)+(a.byteOffset??0),st=v.byteStride??n*C.BYTES_PER_ELEMENT
 if(st===n*C.BYTES_PER_ELEMENT)return new C(bin.buffer.slice(bin.byteOffset+o,bin.byteOffset+o+a.count*st))
 throw Error('stride '+st)}
const layerOf=g.materials.map(m=>{const e=m.extensions?.KHR_materials_pbrSpecularGlossiness??{},t=e.diffuseTexture??m.pbrMetallicRoughness?.baseColorTexture;if(!t)return null;const x=g.textures[t.index];return g.images[x.extensions?.MSFT_texture_dds?.source??x.source].uri.replaceAll('\\','/')})
const tint=g.materials.map(m=>(m.extensions?.KHR_materials_pbrSpecularGlossiness?.diffuseFactor??[1,1,1,1]))
const glow=g.materials.map(m=>!!m.emissiveTexture||(m.emissiveFactor??[0]).some(x=>x>0))
const inst=[]
const walk=(i,M)=>{const n=g.nodes[i],m=new T.Matrix4()
 if(n.matrix)m.fromArray(n.matrix);else m.compose(new T.Vector3(...n.translation??[0,0,0]),new T.Quaternion(...n.rotation??[0,0,0,1]),new T.Vector3(...n.scale??[1,1,1]))
 const W=M.clone().multiply(m);if(n.mesh!=null)inst.push([n.mesh,W,n.name]);for(const c of n.children??[])walk(c,W)}
for(const r of g.scenes[0].nodes)walk(r,new T.Matrix4())
console.log(inst.length)
const cache=new Map(),prim=(mi,pi)=>{const k=mi+'.'+pi;if(!cache.has(k)){const p=g.meshes[mi].primitives[pi];cache.set(k,{pos:read(p.attributes.POSITION),nor:read(p.attributes.NORMAL),uv:read(p.attributes.TEXCOORD_0),ix:Uint32Array.from(read(p.indices)),mat:p.material})}return cache.get(k)}
const box=new T.Box3(),out=[],info=[]
for(const [mi,W,name] of inst)for(let pi=0;pi<g.meshes[mi].primitives.length;pi++){
 const p=prim(mi,pi);if(!p.pos)continue
 box.setFromBufferAttribute(new T.BufferAttribute(p.pos,3)).applyMatrix4(W);const s=box.getSize(new T.Vector3())
 info.push({name,mi,pi,mat:g.materials[p.mat].name.replace(/^LMBR_[0-9a-f]+_/,''),m:p.mat,tri:p.ix.length/3,min:box.min.toArray(),max:box.max.toArray(),size:s.toArray(),W:W.elements.slice()})
}
writeFileSync('/home/claude/bistro/info.json',JSON.stringify(info))
writeFileSync('/home/claude/bistro/mats.json',JSON.stringify(g.materials.map((m,i)=>({name:m.name,layer:layerOf[i],tint:tint[i],glow:glow[i],mode:m.alphaMode}))))
// ---- second half: keep, thin out, simplify, pack
const mats=g.materials.map((m,i)=>({...m,short:m.name.replace(/^LMBR_[0-9a-f]+_/,''),layer:layerOf[i]}))
const cards=/^(Paris_flowers|Leaves|leaf|leaf_a|leaf_b|Orange_Leaves|Green_Leaves|Foliage|plants)$/
const skip=/decal|glass(?!_ornament)|Liquid|Foam|odometer|Coaster|Ceramic|beer_tap|Napkin|Liquor|Toffee|Cookies|cashregister|Paris_Painting|Ceiling_Lamp|Bar_Mat|tie|scarf/i
const layers=[],lay=u=>{let k=layers.indexOf(u);if(k<0)k=layers.push(u)-1;return k}
const V=[];let total=0,count={}
const v=new T.Vector3(),n=new T.Vector3(),NM=new T.Matrix3()
const inHouse=q=>q.min[0]>-11.6&&q.max[0]<-1.2&&q.min[2]>1.5&&q.max[2]<15.6&&q.max[1]<4.2
for(const q of info){
 const m=mats[q.m],d=Math.hypot(...q.size)
 if(m.alphaMode==='BLEND'||skip.test(m.short)&&!/focus|bulb/i.test(m.short))continue
 const bulb=/bulb|StringLights|emissive|lantern_01$/i.test(m.short)
 if(d<(inHouse(q)?2.6:.62)&&!(bulb&&d>.08))continue
 const p=prim(q.mi,q.pi),W=new T.Matrix4().fromArray(q.W);NM.getNormalMatrix(W)
 const N=p.pos.length/3,P=new Float32Array(3*N),A=new Float32Array(5*N)
 const flip=W.determinant()<0
 for(let i=0;i<N;i++){v.fromArray(p.pos,3*i).applyMatrix4(W).toArray(P,3*i);n.fromArray(p.nor,3*i).applyMatrix3(NM).normalize();A[5*i]=n.x;A[5*i+1]=n.y;A[5*i+2]=n.z;A[5*i+3]=p.uv[2*i];A[5*i+4]=p.uv[2*i+1]}
 let ix=p.ix
 if(cards.test(m.short)){
  // Leaves on cards: a share of them, each made larger in the others' place.
  const root=new Int32Array(N).map((_,i)=>i),find=x=>{while(root[x]!==x)x=root[x]=root[root[x]];return x}
  for(let i=0;i<ix.length;i+=3){const a=find(ix[i]);root[find(ix[i+1])]=a;root[find(ix[i+2])]=a}
  const keep=ix.length/3>9000?.06:ix.length/3>2500?.17:.4,grow=Math.sqrt(1/keep)*.72,sum=new Map()
  for(let i=0;i<N;i++){const r=find(i);let s=sum.get(r);if(!s)sum.set(r,s=[0,0,0,0,(Math.abs(Math.sin(r*12.9898+q.mi)*43758.5453)%1)<keep]);s[0]+=P[3*i];s[1]+=P[3*i+1];s[2]+=P[3*i+2];s[3]++}
  if(sum.size>12){const out=[];for(let i=0;i<ix.length;i+=3)if(sum.get(find(ix[i]))[4])out.push(ix[i],ix[i+1],ix[i+2])
   for(let i=0;i<N;i++){const s=sum.get(find(i));for(let k=0;k<3;k++)P[3*i+k]=s[k]/s[3]+(P[3*i+k]-s[k]/s[3])*grow}
   ix=Uint32Array.from(out)}
 }else if(ix.length/3>24){
  const big=d>9,goal=Math.max(12,Math.floor(ix.length/3*(big?.13:d>2?.09:.07)))*3
  // Welded by place, so the shells hold together.
  const seen=new Map(),to=new Uint32Array(N);for(let i=0;i<N;i++){const key=[0,1,2].map(k=>Math.round(P[3*i+k]*500)).join()+'|'+[0,1,2].map(k=>Math.round(A[5*i+k]*7)).join()+'|'+Math.round(A[5*i+3]*60)+','+Math.round(A[5*i+4]*60);let r=seen.get(key);if(r===undefined)seen.set(key,r=i);to[i]=r}
  ix=ix.map(i=>to[i])
  ix=S.simplifyWithAttributes(ix,P,3,A,5,[.15,.15,.15,.14,.14],null,goal,big?.05:.035,['ErrorAbsolute','Prune','Permissive'])[0]
 }
 if(!ix.length)continue
 count[m.short]=(count[m.short]??0)+ix.length/3;total+=ix.length/3
 const t=(m.extensions?.KHR_materials_pbrSpecularGlossiness?.diffuseFactor??[1,1,1,1])
 const L=m.layer?lay(m.layer):lay('#'+t.slice(0,3).map(x=>Math.round(Math.min(1,x)*255)).join())
 const map=new Map(),base=V.length
 const cut=m.alphaMode==='MASK'?1:0,k=bulb?2:cut?1:0
 V.push({P,A,ix,flip,L,k,m:m.short,min:q.min,max:q.max,d})
}
console.log('tris',total,'layers',layers.length,Object.entries(count).sort((a,b)=>b[1]-a[1]).slice(0,24).map(x=>x.join(':')).join(' '))
// chunks of 28 m, opaque and cut apart
const bins=new Map()
for(const o of V)for(let i=0;i<o.ix.length;i+=3){
 const cx=(o.P[3*o.ix[i]]+o.P[3*o.ix[i+1]]+o.P[3*o.ix[i+2]])/3,cz=(o.P[3*o.ix[i]+2]+o.P[3*o.ix[i+1]+2]+o.P[3*o.ix[i+2]+2])/3
 const key=(o.k===1?'c':'s')+Math.floor(cx/28)+','+Math.floor(cz/28);let b=bins.get(key);if(!b)bins.set(key,b={cut:o.k===1?1:0,map:new Map(),v:[],f:[]})
 const t=[0,o.flip?2:1,o.flip?1:2].map(j=>{const s=o.ix[i+j],id=V.indexOf(o)*2**22+s;let r=b.map.get(id);if(r===undefined){b.map.set(id,r=b.v.length);b.v.push([o,s])}return r})
 b.f.push(...t)
}
const f16=T.DataUtils.toHalfFloat,parts=[],head=[]
for(const b of bins.values()){
 const n=b.v.length,pos=new Int16Array(4*n),nor=new Int8Array(4*n),uv=new Uint16Array(2*n),ix=n<65536?Uint16Array.from(b.f):Uint32Array.from(b.f)
 b.v.forEach(([o,s],i)=>{for(let k=0;k<3;k++){pos[4*i+k]=Math.round((o.P[3*s+k]-[0,10,10][k])*500);nor[4*i+k]=Math.round(o.A[5*s+k]*127)}nor[4*i+3]=o.k===2?1:0;pos[4*i+3]=o.L;uv[2*i]=f16(o.A[5*s+3]);uv[2*i+1]=f16(o.A[5*s+4])})
 head.push({cut:b.cut,n,m:b.f.length,wide:n>=65536});for(const a of [pos,nor,uv,ix]){let u=Buffer.from(a.buffer);if(u.length%4)u=Buffer.concat([u,Buffer.alloc(4-u.length%4)]);parts.push(u)}
}
const h=Buffer.from(JSON.stringify({parts:head,layers:layers.length})),hp=Buffer.concat([h,Buffer.alloc((4-h.length%4)%4,32)]),len=Buffer.alloc(4);len.writeUInt32LE(hp.length)
const {gzipSync}=await import('node:zlib');const raw=Buffer.concat([len,hp,...parts]),gz=gzipSync(raw,{level:9})
writeFileSync('/home/claude/bistro/bistro.gz',gz);writeFileSync('/home/claude/bistro/layers.json',JSON.stringify(layers));console.log('raw',raw.length,'gz',gz.length,'parts',head.length,'verts',head.reduce((s,x)=>s+x.n,0))
// for the collision step
const st=[],sm=[];V.forEach(o=>{for(let i=0;i<o.ix.length;i++)for(let k=0;k<3;k++)st.push(o.P[3*o.ix[i]+k]);for(let i=0;i<o.ix.length/3;i++)sm.push(V.indexOf(o))})
writeFileSync('/home/claude/bistro/tri.f32',Buffer.from(new Float32Array(st).buffer));writeFileSync('/home/claude/bistro/tri.u32',Buffer.from(new Uint32Array(sm).buffer))
writeFileSync('/home/claude/bistro/objs.json',JSON.stringify(V.map(o=>({m:o.m,k:o.k,min:o.min,max:o.max,d:o.d}))))
