// The parcels of ready-made things (art/cosmos, made by scripts/cosmos): each
// opened once, the first time it is asked for.
import * as T from 'three'

// (Without Vite, as in the tests, there are no files to be had.)
const urls=import.meta.env?import.meta.glob('../../art/cosmos/*.bin',{query:'?url',import:'default',eager:true}):{},abertos=new Map()
const nome=u=>u.match(/([^/]+)\.bin$/)[1],onde=Object.fromEntries(Object.entries(urls).map(([k,v])=>[nome(k),v]))

// Those made here, out of plain shapes (feitos.js), are asked for in the same words.
export const registra=(qual,faz)=>{abertos.set(qual,Promise.resolve().then(faz))}
export function abre(qual){
  if(!abertos.has(qual))abertos.set(qual,(async()=>{
    const r=await fetch(onde[qual]);if(!r.ok)throw Error('Falta '+qual)
    const b=await r.arrayBuffer(),h=new DataView(b).getUint32(0,true),cabs=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),base=4+h,todos={}
    for(const c of cabs)todos[c.n]=await modelo(b,base+c.o,c)
    return todos
  })().catch(e=>{abertos.delete(qual);throw e}))
  return abertos.get(qual)
}

async function modelo(b,at,c){
  const n=c.v,pega=(K,q)=>{const a=new K(b,at,q);at+=a.byteLength;at+=(4-at%4)%4;return a}
  // The parts begin on a multiple of four: so does the whole of it.
  const p=pega(Uint16Array,3*n),nor=pega(Int8Array,4*n),cor=pega(Uint8Array,4*n),uv=c.uv?pega(Uint16Array,2*n):null,ix=pega(c.i32?Uint32Array:Uint16Array,3*c.t),pos=new Float32Array(3*n)
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)pos[3*i+j]=c.de[j]+(c.ate[j]-c.de[j])*p[3*i+j]/65535
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor.slice(),4,true));g.setAttribute('cor',new T.BufferAttribute(cor.slice(),4,true));if(uv)g.setAttribute('uv',new T.BufferAttribute(uv.slice(),2,true));g.setIndex(new T.BufferAttribute(ix.slice(),1))
  g.boundingBox=new T.Box3(new T.Vector3(...c.de),new T.Vector3(...c.ate));g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  const m={nome:c.n,geo:g,tam:new T.Vector3(c.ate[0]-c.de[0],c.ate[1]-c.de[1],c.ate[2]-c.de[2])}
  if(c.ossos){
    g.setAttribute('skinIndex',new T.BufferAttribute(pega(Uint8Array,4*n).slice(),4));g.setAttribute('skinWeight',new T.BufferAttribute(pega(Uint8Array,4*n).slice(),4,true))
    const inv=pega(Float32Array,16*c.ossos.length).slice();m.ossos=c.ossos;m.inv=c.ossos.map((_,i)=>new T.Matrix4().fromArray(inv,16*i))
    m.clipes=c.clipes.map(k=>{
      const tr=[];for(const [o,que,q] of k.f){
        const lado=que==='r'?4:3,L=que==='r'?Float32Array.from(pega(Int16Array,4*q),x=>x/32767):pega(Float32Array,3*q).slice(),t=Float32Array.from({length:q},(_,i)=>i/c.fps)
        tr.push(new (lado===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(c.ossos[o].n.replace(/[\s.:[\]/]/g,'_')+(que==='r'?'.quaternion':que==='t'?'.position':'.scale'),t,L))}
      return new T.AnimationClip(k.n,(k.q-1)/c.fps,tr)
    })
  }
  if(c.foto){const f=new Uint8Array(b,at,c.foto).slice();m.foto=new T.Texture(await createImageBitmap(new Blob([f],{type:'image/webp'})));Object.assign(m.foto,{flipY:false,colorSpace:T.NoColorSpace,anisotropy:4,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,needsUpdate:true})}
  return m
}

// One that moves by itself: its bones, and what it can do.
export function vivo(m,material){
  const ossos=m.ossos.map(o=>{const b=new T.Bone();b.name=o.n.replace(/[\s.:[\]/]/g,'_');b.position.fromArray(o.t);b.quaternion.fromArray(o.q);b.scale.fromArray(o.s);return b}),raiz=new T.Group()
  m.ossos.forEach((o,i)=>{if(o.p>=0){ossos[o.p].add(ossos[i]);return}const h=new T.Group();if(o.m){h.matrixAutoUpdate=false;h.matrix.fromArray(o.m)}h.add(ossos[i]);raiz.add(h)})
  const s=new T.SkinnedMesh(m.geo,material);s.frustumCulled=false;raiz.add(s);s.bind(new T.Skeleton(ossos,m.inv),new T.Matrix4())
  const mix=new T.AnimationMixer(raiz),atos={};for(const c of m.clipes)atos[c.name]=mix.clipAction(c)
  let agora=null
  return {raiz,malha:s,mix,atos,ossos,
    // `uma`: once, and stays at the end of it.
    faz(nome,{uma=false,passa=.16,ritmo=1,deNovo=false}={}){const a=atos[nome];if(!a)return null;if(a===agora&&!deNovo){a.timeScale=ritmo;return a}a.reset();a.timeScale=ritmo;a.setLoop(uma?T.LoopOnce:T.LoopRepeat,Infinity);a.clampWhenFinished=uma;if(agora&&agora!==a){a.play();a.crossFadeFrom(agora,passa,false)}else a.play();agora=a;return a},
    get agora(){return agora?.getClip().name},passo(dt){mix.update(dt)},solta(){mix.stopAllAction();s.skeleton.dispose()}}
}
