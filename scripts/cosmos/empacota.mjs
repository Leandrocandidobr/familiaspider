// Makes the parcels of things the worlds are furnished with (art/cosmos/*.bin)
// from free models (CC0): node scripts/cosmos/empacota.mjs PASTA [parcela...]
// PASTA is where the packs were cloned; which files go into which parcel is in
// lista.mjs. Colours are laid on the corners, so that nothing here needs a
// picture but the ships. It wants, from npm: @gltf-transform/core,
// @gltf-transform/extensions, draco3dgltf, meshoptimizer and sharp.
//
// A parcel: the length of its head (u32), the head (JSON), and the numbers.
// Of each model: `v` corners at 16 bits inside its box (`de`, `ate`), normals
// and colours at 8 (the fourth of a colour is how it shines: 0 dull, 85 metal,
// 170 glass, 255 lit), uv at 16 where it has a picture, and its triangles. Of
// one that moves: which bones, how much, the bones, and the clips at `fps`.
import {createRequire} from 'node:module'
import {writeFileSync,mkdirSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
const aqui=dirname(fileURLToPath(import.meta.url)),raiz=join(aqui,'../..')
const req=createRequire(process.env.PACOTES?join(process.env.PACOTES,'x.js'):import.meta.url)
const {NodeIO}=await import(pathToFileURL(req.resolve('@gltf-transform/core')).href),{ALL_EXTENSIONS}=await import(pathToFileURL(req.resolve('@gltf-transform/extensions')).href)
const draco=req('draco3dgltf'),{MeshoptDecoder,MeshoptSimplifier}=await import(pathToFileURL(req.resolve('meshoptimizer')).href),sharp=createRequire(join(raiz,'package.json'))('sharp')
const {PARCELAS}=await import('./lista.mjs')
const [,,pasta,...quais]=process.argv
await MeshoptDecoder.ready;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.decoder':await draco.createDecoderModule(),'meshopt.decoder':MeshoptDecoder})
const {min,max,round,hypot,abs}=Math
const srgb=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055
const mul=(a,b)=>{const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[4*c+r]=a[r]*b[4*c]+a[4+r]*b[4*c+1]+a[8+r]*b[4*c+2]+a[12+r]*b[4*c+3];return o}
const ponto=(m,p,w=1)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]*w)
const imagens=new Map()
async function pixels(tex){if(!tex)return null;if(!imagens.has(tex)){const {data,info}=await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({resolveWithObject:true});imagens.set(tex,{data,w:info.width,h:info.height})}return imagens.get(tex)}
const brilhoDe=(m,cor)=>{const n=(m.getName()||'').toLowerCase(),e=m.getEmissiveFactor();if(e[0]+e[1]+e[2]>.25||/light|glow|emis|neon|laser/.test(n)&&!/lightgrey|light_?gr[ae]y|lightmetal/.test(n))return 255;if(/glass|window|visor|screen/.test(n))return 170;return m.getMetallicFactor()>.35||/metal|steel|iron/.test(n)?85:0}

async function modelo(nome,o){
  const doc=await io.read(join(pasta,o.f)),root=doc.getRoot(),cena=root.getDefaultScene()??root.listScenes()[0],skin=o.anda?root.listSkins()[0]:null,ossos=skin?skin.listJoints():[]
  const P=[],N=[],C=[],U=[],J=[],W=[],I=[];let base=0
  const giro=(o.gira??0)*Math.PI/180,cg=Math.cos(giro),sg=Math.sin(giro),K=o.k??1,ajusta=[cg*K,0,-sg*K,0,0,K,0,0,sg*K,0,cg*K,0,0,0,0,1]
  const visita=async n=>{
    // (`pai`: what it hangs from has a say in what it is called too.)
    const mesh=n.getMesh(),nomeado=(()=>{if(!o.pai)return n.getName()+' '+mesh?.getName();let s='',p=n;while(p?.getName){s='/'+p.getName()+s;p=p.getParentNode?.()}return s})()
    if(mesh&&!(o.sem&&o.sem.test(nomeado))&&(!o.so||o.so.test(nomeado))){
      const M=skin&&n.getSkin()?null:mul(ajusta,n.getWorldMatrix()),osso=skin&&!n.getSkin()?(()=>{let p=n;while(p&&!ossos.includes(p))p=p.getParentNode?.();return p?ossos.indexOf(p):0})():-1
      for(const pr of mesh.listPrimitives()){
        const a=pr.getAttribute('POSITION'),b=pr.getAttribute('NORMAL'),uv=pr.getAttribute('TEXCOORD_0'),vc=pr.getAttribute('COLOR_0'),jo=pr.getAttribute('JOINTS_0'),we=pr.getAttribute('WEIGHTS_0'),ix=pr.getIndices(),mat=pr.getMaterial(),q=a.getCount(),img=o.foto?null:await pixels(mat?.getBaseColorTexture()),f=mat?.getBaseColorFactor()??[1,1,1,1],br=mat?brilhoDe(mat):0,troca=o.tinta?.[mat?.getName()]
        for(let i=0;i<q;i++){
          let p=a.getElement(i,[]),m=b?b.getElement(i,[]):[0,1,0]
          if(M){p=ponto(M,p);m=ponto(M,m,0)}
          else if(osso<0){/* In its bones' own pose. */}
          const l=hypot(...m)||1;P.push(...p.slice(0,3));N.push(m[0]/l,m[1]/l,m[2]/l)
          let c=troca!=null?[(troca>>16)/255,(troca>>8&255)/255,(troca&255)/255]:f.slice(0,3).map(srgb)
          if(img&&uv){const e=uv.getElement(i,[]),x=min(img.w-1,max(0,Math.floor((e[0]-Math.floor(e[0]))*img.w))),y=min(img.h-1,max(0,Math.floor((e[1]-Math.floor(e[1]))*img.h))),k=4*(y*img.w+x);c=c.map((v,j)=>v*img.data[k+j]/255)}
          if(vc&&!o.semcor){const e=vc.getElement(i,[]);c=c.map((v,j)=>v*srgb(e[j]))}
          if(o.cor)c=o.cor(c,p,mat?.getName()??'')
          C.push(...c.map(v=>max(0,min(1,v))),o.brilho?.(c,p,mat?.getName()??'')??br)
          if(o.foto)U.push(...(uv?uv.getElement(i,[]):[0,0]))
          if(skin){if(jo){J.push(...jo.getElement(i,[]));W.push(...we.getElement(i,[]))}else{J.push(max(0,osso),0,0,0);W.push(1,0,0,0)}}
        }
        const espelha=M&&(M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5]))<0,L=ix?ix.getArray():Uint32Array.from({length:q},(_,i)=>i)
        for(let i=0;i<L.length;i+=3)I.push(base+L[i],base+L[i+(espelha?2:1)],base+L[i+(espelha?1:2)]);base+=q
      }
    }
    for(const f of n.listChildren())await visita(f)
  }
  for(const n of cena.listChildren())await visita(n)
  let idx=Uint32Array.from(I)
  if(o.simples&&o.simples<1){const [r]=MeshoptSimplifier.simplifySloppy&&o.bruto?MeshoptSimplifier.simplifySloppy(idx,Float32Array.from(P),3,Math.floor(idx.length*o.simples/3)*3,.08):MeshoptSimplifier.simplify(idx,Float32Array.from(P),3,Math.floor(idx.length*o.simples/3)*3,o.erro??.03);idx=r}
  // Only the corners that are used, and each but once.
  let maior=1e-9;for(let j=0;j<3;j++){let a=1e9,b=-1e9;for(let i=j;i<P.length;i+=3){a=min(a,P[i]);b=max(b,P[i])}maior=max(maior,b-a)}const fino=max(4000,16000/maior)
  const novo=new Map(),ordem=[],out=new Uint32Array(idx.length)
  for(let k=0;k<idx.length;k++){const i=idx[k],h=[...[0,1,2].map(j=>round(P[3*i+j]*fino)),...[0,1,2].map(j=>round(N[3*i+j]*40)),...[0,1,2,3].map(j=>round(C[4*i+j]*(j<3?200:1))),...(U.length?[round(U[2*i]*8000),round(U[2*i+1]*8000)]:[]),...(J.length?J.slice(4*i,4*i+4):[])].join();let n=novo.get(h);if(n==null){n=ordem.length;novo.set(h,n);ordem.push(i)}out[k]=n}
  const n=ordem.length;let de=[1e9,1e9,1e9],ate=[-1e9,-1e9,-1e9];for(const i of ordem)for(let j=0;j<3;j++){de[j]=min(de[j],P[3*i+j]);ate[j]=max(ate[j],P[3*i+j])}
  // Standing on nought, in the middle, unless told otherwise.
  if(!skin&&o.centro!==false){const s=[(de[0]+ate[0])/2,o.meio?(de[1]+ate[1])/2:de[1],(de[2]+ate[2])/2];for(const i of ordem)for(let j=0;j<3;j++)P[3*i+j]-=s[j];de=de.map((v,j)=>v-s[j]);ate=ate.map((v,j)=>v-s[j])}
  const p16=new Uint16Array(3*n),n8=new Int8Array(4*n),c8=new Uint8Array(4*n),u16=U.length?new Uint16Array(2*n):null,j8=skin?new Uint8Array(4*n):null,w8=skin?new Uint8Array(4*n):null
  ordem.forEach((i,k)=>{for(let j=0;j<3;j++){p16[3*k+j]=round(65535*(P[3*i+j]-de[j])/((ate[j]-de[j])||1));n8[4*k+j]=round(127*N[3*i+j]);c8[4*k+j]=round(255*C[4*i+j])}c8[4*k+3]=C[4*i+3]
    if(u16){u16[2*k]=round(65535*max(0,min(1,U[2*i])));u16[2*k+1]=round(65535*max(0,min(1,U[2*i+1])))}
    if(skin){const w=[0,1,2,3].map(j=>W[4*i+j]),s=w.reduce((a,b)=>a+b,0)||1;let r=w.map(x=>round(255*x/s));r[r.indexOf(max(...r))]+=255-r.reduce((a,b)=>a+b,0);for(let j=0;j<4;j++){j8[4*k+j]=J[4*i+j];w8[4*k+j]=r[j]}}})
  const cab={n:nome,v:n,t:out.length/3,de:de.map(x=>+x.toFixed(4)),ate:ate.map(x=>+x.toFixed(4)),i32:n>65535?1:0},partes=[p16,n8,c8,...(u16?[u16]:[]),n>65535?out:Uint16Array.from(out),...(skin?[j8,w8]:[])]
  if(u16)cab.uv=1
  if(skin){
    const pai=ossos.map(b=>{let p=b.getParentNode();while(p&&!ossos.includes(p))p=p.getParentNode?.();return p?ossos.indexOf(p):-1}),inv=skin.getInverseBindMatrices()
    // What stands over the first bones, folded into them.
    const sobre=ossos.map((b,i)=>{if(pai[i]>=0)return null;let m=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],p=b.getParentNode();const c=[];while(p){c.unshift(p);p=p.getParentNode?.()}for(const q of c)m=mul(m,q.getMatrix());return mul(ajusta,m)})
    cab.ossos=ossos.map((b,i)=>({n:b.getName(),p:pai[i],t:b.getTranslation().map(x=>+x.toFixed(5)),q:b.getRotation().map(x=>+x.toFixed(5)),s:b.getScale().map(x=>+x.toFixed(4)),...(sobre[i]&&{m:sobre[i].map(x=>+x.toFixed(6))})}))
    partes.push(Float32Array.from(ossos.flatMap((_,i)=>inv.getElement(i,[]))))
    const fps=o.fps??15;cab.fps=fps;cab.clipes=[]
    const amostra=(s,t,rot)=>{const e=s.getInput().getArray(),v=s.getOutput(),passoJ=s.getInterpolation()==='STEP',cub=s.getInterpolation()==='CUBICSPLINE',g=k=>v.getElement(cub?3*k+1:k,[]);let i=0;while(i<e.length-2&&t>e[i+1])i++;if(e.length<2)return g(0);const f=passoJ?0:max(0,min(1,(t-e[i])/((e[i+1]-e[i])||1))),a=g(i),b=g(i+1);if(!rot)return a.map((x,k)=>x+(b[k]-x)*f);const d=a.reduce((r,x,k)=>r+x*b[k],0)<0?-1:1,r=a.map((x,k)=>x*(1-f)+d*b[k]*f),l=hypot(...r)||1;return r.map(x=>x/l)}
    for(const [novoN,velho] of Object.entries(o.anda)){
      const an=root.listAnimations().find(a=>a.getName()===velho)??root.listAnimations().find(a=>a.getName().endsWith(velho));if(!an){console.warn('  sem o movimento',velho,'em',nome);continue}
      const dura=max(...an.listSamplers().map(s=>s.getInput().getArray().at(-1))),q=max(2,round(dura*fps)+1),faixas=[]
      for(const c of an.listChannels()){const b=ossos.indexOf(c.getTargetNode()),que=c.getTargetPath();if(b<0||que==='scale'&&!o.escala)continue
        const L=[];for(let k=0;k<q;k++)L.push(amostra(c.getSampler(),min(dura,k/fps),que==='rotation'))
        const rep=que==='rotation'?ossos[b].getRotation():que==='translation'?ossos[b].getTranslation():ossos[b].getScale(),tol=que==='rotation'?.0015:.0012*(hypot(...ate.map((x,j)=>x-de[j]))||1)/K,move=L.some(v=>v.some((x,j)=>abs(x-L[0][j])>tol)),fora=L[0].some((x,j)=>abs(abs(x)-abs(rep[j]))>tol)
        if(!move&&!fora)continue
        const Q=move?L:[L[0]];if(que==='rotation')partes.push(Int16Array.from(Q.flat().map(x=>round(32767*max(-1,min(1,x))))));else partes.push(Float32Array.from(Q.flat()))
        faixas.push([b,que[0],Q.length])}
      cab.clipes.push({n:novoN,q,f:faixas})
    }
  }
  if(o.foto){const t=await sharp(Buffer.from(root.listTextures()[0].getImage())).resize(o.foto,o.foto,{kernel:'lanczos3'}).webp({quality:o.q??80,effort:6}).toBuffer();cab.foto=t.length;partes.push(new Uint8Array(t))}
  return {cab,partes}
}

mkdirSync(join(raiz,'art/cosmos'),{recursive:true})
for(const [parcela,itens] of Object.entries(PARCELAS)){
  if(quais.length&&!quais.includes(parcela))continue
  const cabs=[],bufs=[];let at=0,tri=0
  for(const [nome,o] of Object.entries(itens)){
    const {cab,partes}=await modelo(nome,typeof o==='string'?{f:o}:o);cab.o=at;tri+=cab.t
    for(const p of partes){const b=Buffer.from(p.buffer,p.byteOffset,p.byteLength),f=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(f));at+=b.length+f}
    cabs.push(cab);if(process.env.CONTA)console.log('  ',nome,cab.v,'v',cab.t,'t',cab.ate.map((x,i)=>+(x-cab.de[i]).toFixed(2)).join('x'),cab.clipes?.map(c=>c.n).join(' ')??'')
  }
  let h=Buffer.from(JSON.stringify(cabs));h=Buffer.concat([h,Buffer.alloc((4-h.length%4)%4,32)]);const l=Buffer.alloc(4);l.writeUInt32LE(h.length)
  const tudo=Buffer.concat([l,h,...bufs]);writeFileSync(join(raiz,'art/cosmos',parcela+'.bin'),tudo);console.log(parcela,cabs.length,'modelos',tri,'triângulos',(tudo.length/1024).toFixed(0)+' KB')
}
