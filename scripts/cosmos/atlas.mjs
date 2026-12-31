// Makes one picture of the several a ship comes with, and one mesh of its
// many, so that it goes into a parcel like the others (empacota.mjs):
// PACOTES=... node scripts/cosmos/atlas.mjs DE.glb PARA.glb [lado]
// What shines by itself is painted onto the picture; the rest of what its
// materials say (metal, roughness, bumps) is left behind.
import {createRequire} from 'node:module'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
const req=createRequire(join(process.env.PACOTES,'x.js')),{NodeIO,Document}=await import(pathToFileURL(req.resolve('@gltf-transform/core')).href),{ALL_EXTENSIONS}=await import(pathToFileURL(req.resolve('@gltf-transform/extensions')).href),sharp=req('sharp')
const [,,de,para,lado_='1024']=process.argv,lado=+lado_,io=new NodeIO().registerExtensions(ALL_EXTENSIONS),doc=await io.read(de),root=doc.getRoot(),{min,max,floor,hypot}=Math
const mats=root.listMaterials(),n=Math.ceil(Math.sqrt(mats.length)),L=floor(lado/n),folha=Buffer.alloc(lado*lado*3),srgb=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055
for(const [i,m] of mats.entries()){
  const pega=async(t,cor)=>t?(await sharp(Buffer.from(t.getImage())).removeAlpha().resize(L,L,{fit:'fill'}).raw().toBuffer()):Buffer.from(Array.from({length:L*L},()=>cor).flat())
  const f=m.getBaseColorFactor(),a=await pega(m.getBaseColorTexture(),[255,255,255]),e=m.getEmissiveFactor(),b=e[0]+e[1]+e[2]>0?await pega(m.getEmissiveTexture(),[255,255,255]):null,x0=(i%n)*L,y0=floor(i/n)*L
  for(let y=0;y<L;y++)for(let x=0;x<L;x++)for(let k=0;k<3;k++){const p=3*(y*L+x)+k,v=a[p]*srgb(min(1,f[k]))+(b?b[p]*srgb(min(1,e[k])):0);folha[3*((y0+y)*lado+x0+x)+k]=min(255,v)}
}
const P=[],N=[],U=[],I=[],mult=(m,p,w)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*w);let base=0,fora=0
for(const no of root.listNodes()){
  const mesh=no.getMesh();if(!mesh)continue;const M=no.getWorldMatrix(),d=M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5])
  for(const pr of mesh.listPrimitives()){
    const a=pr.getAttribute('POSITION'),b=pr.getAttribute('NORMAL'),t=pr.getAttribute('TEXCOORD_0'),i=max(0,mats.indexOf(pr.getMaterial())),q=a.getCount(),ix=pr.getIndices()?.getArray()??Uint32Array.from({length:q},(_,k)=>k)
    // Each triangle's corner of the picture brought back into it whole.
    const uv=k=>t?t.getElement(k,[]):[.5,.5]
    for(let k=0;k<ix.length;k+=3){
      const c=[ix[k],ix[k+(d<0?2:1)],ix[k+(d<0?1:2)]],w=c.map(uv),s=[0,1].map(j=>floor(min(...w.map(x=>x[j]))+1e-4));for(const [j,v] of c.entries()){const p=mult(M,a.getElement(v,[]),1),m=b?mult(M,b.getElement(v,[]),0):[0,1,0],l=hypot(...m)||1;let [x,y]=[w[j][0]-s[0],w[j][1]-s[1]];if(x>1.001||y>1.001)fora++;x=min(.998,max(.002,x));y=min(.998,max(.002,y));P.push(...p);N.push(...m.map(z=>z/l));U.push(((i%n)+x)*L/lado,(floor(i/n)+y)*L/lado);I.push(base++)}}
  }
}
// The same corner but once.
const ja=new Map(),p2=[],n2=[],u2=[],i2=I.map(k=>{const c=[...P.slice(3*k,3*k+3).map(x=>x.toPrecision(6)),...N.slice(3*k,3*k+3).map(x=>x.toFixed(2)),...U.slice(2*k,2*k+2).map(x=>x.toFixed(5))].join();let v=ja.get(c);if(v==null){ja.set(c,v=p2.length/3);p2.push(...P.slice(3*k,3*k+3));n2.push(...N.slice(3*k,3*k+3));u2.push(...U.slice(2*k,2*k+2))}return v})
const o=new Document(),B=o.createBuffer(),A=(t,x)=>o.createAccessor().setType(t).setArray(x).setBuffer(B),tex=o.createTexture('atlas').setMimeType('image/png').setImage(await sharp(folha,{raw:{width:lado,height:lado,channels:3}}).png().toBuffer()),mat=o.createMaterial('atlas').setBaseColorTexture(tex)
const prim=o.createPrimitive().setAttribute('POSITION',A('VEC3',Float32Array.from(p2))).setAttribute('NORMAL',A('VEC3',Float32Array.from(n2))).setAttribute('TEXCOORD_0',A('VEC2',Float32Array.from(u2))).setIndices(A('SCALAR',Uint32Array.from(i2))).setMaterial(mat)
o.createScene().addChild(o.createNode('nave').setMesh(o.createMesh('nave').addPrimitive(prim)));await io.write(para,o);console.log(para.split('/').pop(),mats.length,'materiais',i2.length/3,'triângulos','fora do quadro:',fora)
