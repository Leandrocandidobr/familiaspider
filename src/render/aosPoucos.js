// What is about to be seen for the first time, sent to the card a little a
// frame. Drawn straight away, a figure's paintings would be decoded and sent
// all in the frame that shows it, on the page's own thread: a phone stops for
// a quarter of a second. Here each is decoded off that thread and sent in a
// frame of its own, before whoever wears it is shown.

import {Sphere,Vector3} from 'three'

const quadro=()=>new Promise(f=>typeof requestAnimationFrame==='function'&&!globalThis.document?.hidden?requestAnimationFrame(()=>f()):setTimeout(f,16))
export const espera=ms=>new Promise(f=>setTimeout(f,ms))

// Every painting the meshes under `root` wear, once each.
export function pinturas(root){
  const todas=new Set()
  root.traverse(o=>{
    for(const m of [o.material].flat()){
      if(!m)continue
      for(const v of Object.values(m))if(v?.isTexture)todas.add(v)
      for(const u of Object.values(m.uniforms??{}))if(u?.value?.isTexture)todas.add(u.value)
    }
  })
  return [...todas]
}

// A picture that came through an image element, decoded off the page's
// thread as the card will take it: what the renderer asks of the driver for
// an element (which way up, whose colours) is asked here instead.
async function decodifica(t){
  const im=t.image
  if(typeof HTMLImageElement==='undefined'||!(im instanceof HTMLImageElement)||!im.src||t.premultiplyAlpha)return
  try{
    const bytes=await(await fetch(im.src)).blob()
    const pronta=await createImageBitmap(bytes,{imageOrientation:t.flipY?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'})
    // Changed or sent while it was being decoded: left as it is.
    if(t.image!==im||pronta.width!==im.naturalWidth||pronta.height!==im.naturalHeight){pronta.close();return}
    t.image=pronta;t.flipY=false;t.needsUpdate=true
  }catch{/* As it was: decoded as it is sent. */}
}

// A skinned figure that is never left out of the view still needs a middle to
// be sorted by. Without one the renderer works it out from every vertex, each
// moved by its bones, the first time it draws it: a stop of its own.
export function meio(root){
  root.traverse(o=>{if(o.isSkinnedMesh&&!o.frustumCulled&&!o.boundingSphere)o.boundingSphere=new Sphere(new Vector3(0,1,0),3)})
}

export async function mandaAntes({renderer},root){
  meio(root)
  if(!renderer?.initTexture)return
  const ja=t=>!!renderer.properties?.get(t).__webglTexture
  // Two textures of one picture share it: that picture stays an element.
  const lista=pinturas(root).filter(t=>t.image&&!ja(t)&&!t.isRenderTargetTexture&&!t.isDepthTexture),donos=new Map()
  for(const t of lista)donos.set(t.source,(donos.get(t.source)??0)+1)
  for(const t of lista){
    if(donos.get(t.source)===1)await decodifica(t)
    await quadro()
    if(!ja(t))renderer.initTexture(t)
  }
}

// The programs of `lista`, one object's at a time, with a pause between them
// for the frames to go on.
export async function compilaAosPoucos(ctx,lista,{pausa=180}={}){
  const r=ctx.renderer
  for(const o of lista){
    const era=r.getRenderTarget(),alvo=ctx.stand?.()??null;let feito
    try{r.setRenderTarget(alvo);feito=r.compileAsync(o,ctx.camera,ctx.scene)}finally{r.setRenderTarget(era)}
    try{await feito}catch{/* Made when it is first drawn. */}
    alvo?.dispose()
    await espera(pausa)
  }
}
