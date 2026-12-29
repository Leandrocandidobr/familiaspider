// The figures of "Baixa" (leve.js): whoever is in the scene with a body of
// tens of thousands of triangles (a hero, a leader, a villain) is drawn from
// about a third of them, worked out once a body in the worker that thins the
// figures' shadows (player/shade-worker.js). They keep every vertex, and with
// them their clothes, their colours and the way they move.
const MUITOS=9000,PARTE={share:.36,error:.005}

export function figurasLeves(ctx){
  const feitas=new WeakSet(),espera=new Map()
  let worker=null,n=0,falhou=false,ultima=-Infinity
  function afina(geometry){
    const index=geometry.index,position=geometry.getAttribute('position')
    feitas.add(geometry)
    if(!index?.array?.length||!position?.array?.length||position.isInterleavedBufferAttribute||position.itemSize!==3)return
    try{
      worker??=new Worker(new URL('../player/shade-worker.js',import.meta.url),{type:'module'})
    }catch{falhou=true;return}
    worker.onmessage??=({data})=>{
      espera.get(data.id)?.(data.index);espera.delete(data.id)
      if(!espera.size){worker.terminate();worker=null}
    }
    const id=n++,T=index.constructor,A=index.array.constructor
    espera.set(id,small=>{
      // Dressed in another body meanwhile, or not to be thinned: as it was.
      if(geometry.index!==index||!(small?.length>300)||small.length>.9*index.count)return
      geometry.setIndex(new T(A.from(small),1))
    })
    const i=Uint32Array.from(index.array),p=Float32Array.from(position.array)
    worker.postMessage({id,index:i,position:p,options:PARTE},[i.buffer,p.buffer])
  }
  ctx.tick(t=>{
    if(falhou||t-ultima<.7&&t>=ultima)return
    ultima=t
    let mais=1
    ctx.scene.traverse(o=>{
      if(!mais||!o.isSkinnedMesh||!o.visible)return
      const g=o.geometry
      if(g?.index&&!g.groups.length&&g.index.count/3>MUITOS&&!feitas.has(g)){mais--;afina(g)}
    })
  })
}
