import {surfaceOffset} from './offset.js'
import * as T from 'three'
import {aerial} from './aerial.js'
import {shadowCode} from './shadows.js'
import {paper} from './paper.js'
import {frameBlock} from './frame.js'
import {leve} from '../leve.js'
import {mapName} from '../map.js'
import vert from './wash.vert?raw'
import tinta from './wash.frag?raw'

// How much lighter the shade is in the two cities of tall buildings (wash.frag).
const frag=/^(manhattan|sunset)$/.test(mapName)?tinta.replace('CLARO=0.','CLARO=.85'):tinta

export function paintStudio(ctx) {
  const u=ctx.u
  // A stage that already has the sheet (a worker's stand-in) keeps it.
  u.strokeSheet??={value:paper()}
  const array=()=>Array.from({length:6},()=>new T.Vector4())
  u.lightCount={value:0}
  u.furo={value:Array.from({length:12},()=>new T.Vector4(0,-1e4,0,0))};u.cai={value:Array.from({length:8},()=>new T.Vector4())};u.furos={value:0};u.quedas={value:0};u.corte={value:Array.from({length:6},()=>new T.Vector4(0,-1e4,0,0))};u.cortes={value:0}
  // The city's lights put out, but for where they are: x, z, how far round
  // (game/alianca; render/finish.frag).
  u.luzes={value:Array.from({length:4},()=>new T.Vector4())};u.apagao={value:0}
  // How far the city is under snow; the same four places say where it thawed.
  u.gelo={value:0}
  u.lantern={value:array()}
  if(leve)u.pisa={value:Array.from({length:2},()=>new T.Vector4(0,-1e4,0,0))}
  u.flare={value:array()}
  const lights=[]
  ctx.light=(x,y,z,radius,color,intensity=1)=>{
    const c=new T.Color(color).convertLinearToSRGB()
    lights.push({p:new T.Vector3(x,y,z),radius,c,intensity,rank:0})
    ctx.glow(x,y,z,Math.max(6.1,radius*1.78),color,intensity*.57)
  }
  // One for a while, moved and put out by whoever lit it: a fire's.
  ctx.lamp=(p,radius,color,intensity=1)=>{const s={p:p.clone(),radius,c:new T.Color(color).convertLinearToSRGB(),intensity,rank:0,off(){const i=lights.indexOf(s);if(i>=0)lights.splice(i,1)}};lights.push(s);return s}
  // Only the six nearest lights reach the shader. Keep them in order as the
  // list is read, instead of sorting every light in the city each frame.
  const nearest=[],most=leve?2:6,aceso=(x,z)=>{const k=u.apagao.value;if(!k)return 1;let l=0;for(const q of u.luzes.value)if(q.z>0)l=Math.max(l,1-Math.min(1,Math.max(0,(Math.hypot(x-q.x,z-q.y)-q.z+14)/14)));return 1-k*(1-l)}
  ctx.tick((t,dt,camera,p)=>{
    if(leve){
      const [um,dois]=u.pisa.value,r=ctx.actor?.root,s=ctx.segundo?.()
      if(r)um.set(r.position.x,r.position.y,r.position.z,r.visible?.72:0)
      dois.set(s?.x??0,s?.y??-1e4,s?.z??0,s?.72:0)
    }
    nearest.length=0
    for(const s of lights){
      const rank=s.rank=s.p.distanceToSquared(p)/(s.radius+.2)
      if(nearest.length===most&&rank>=nearest[most-1].rank)continue
      let i=Math.min(nearest.length,most-1)
      while(i>0&&nearest[i-1].rank>rank){nearest[i]=nearest[i-1];i--}
      nearest[i]=s
    }
    const n=u.lightCount.value=nearest.length
    for(let i=0;i<n;i++){
      const {c,intensity,p,radius}=nearest[i]
      u.lantern.value[i].set(p.x,p.y,p.z,1/(radius*radius))
      u.flare.value[i].set(c.r,c.g,c.b,intensity*aceso(p.x,p.z))
    }
  })
  // The values every surface shares go to the graphics card once a frame
  // in one block. A capture build can keep the plain uniforms (?plain) to
  // compare the two pictures; so does a driver that fails the block's test.
  const plain=typeof __CAPTURE__!=='undefined'&&__CAPTURE__&&typeof location!=='undefined'&&
    new URLSearchParams(location.search).has('plain')
  const block=ctx.frame=plain?null:frameBlock(ctx)
  if(ctx.look)ctx.look.shared=block?block.units?2:1:0
  const fragmentShader=frag.replace('/* aerial */',aerial).replace('/* shadows */',shadowCode)
  // A surface that may be knocked through or come down (game/quebra) can leave
  // pixels out, and a phone's card then has to finish shading each before it
  // knows what stands behind it: it paints the same pixel two and three times.
  // So the largest surfaces are drawn whole, without any of it, until
  // something is broken, and go back to that once all is mended. inteira(m):
  // m is one of them; nunca: nothing of it ever breaks (the ground, the far
  // city). racha(on): whether something is broken now.
  const podem=new Set();let rachada=false
  ctx.inteira=(m,nunca=false)=>{
    if(!m?.isShaderMaterial||m.defines.IN_MOTION)return m
    m.defines.INTEIRA=1
    if(!nunca)podem.add(m)
    return m
  }
  ctx.racha=on=>{
    if(on===rachada)return false
    rachada=on
    for(const m of podem){if(on)delete m.defines.INTEIRA;else m.defines.INTEIRA=1;m.needsUpdate=true}
    return true
  }
  ctx.material=({side=T.DoubleSide,map,transparent=false,depthWrite=!transparent,aerial:override,
    alphaTest=.42,opacity=1,bendDecl='',bend='',finish='',dynamic=false,uniforms={},name=''}={})=>{
    const defines={FACETS:1}
    if (dynamic)defines.IN_MOTION=1
    if (leve)defines.LEVE=1
    if(map){
      defines.CARD=1
      if(transparent)defines.CARD_TRANSPARENT=1
      if(map.anisotropy===1)map.anisotropy=ctx.low?2:4
    }
    if(u.weave)defines.SURFACES=1
    const mat=new T.ShaderMaterial({
      name,defines,side,depthWrite,transparent,vertexColors:true,
      uniforms:{...u,card:{value:map},cutoff:{value:alphaTest},coverage:{value:opacity},...uniforms},
      vertexShader:vert.replace('/* bend declarations */',bendDecl).replace('/* bend */',bend),
      fragmentShader:(override?frag.replace('/* aerial */',override).replace('/* shadows */',shadowCode):fragmentShader)
        .replace('/* finish */',()=>finish)
    })
    // A surface that brings its own value for a shared name keeps them all.
    if(block&&!Object.keys(uniforms).some(key=>block.names.has(key))){
      mat.onBeforeCompile=block.compile
      mat.onBeforeRender=block.before
    }
    mat.userData.cutoutMap=map
    mat.userData.cutoff=alphaTest
    return mat
  }
}

// Spots of deep shade where soles and ironwork meet the roof.
export function contacts(ctx){
  const spots=[],spotGeo=new T.PlaneGeometry(2,2).rotateX(-Math.PI*.5)
  const cast=new T.ShaderMaterial({
    depthWrite:false, transparent:true, ...surfaceOffset(ctx),
    vertexShader:`
      varying vec2 disc;varying float density;
      attribute float weight;
      void main(){
        density=weight;
        disc=uv*2.-1.;
        gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 disc; varying float density;
      void main(){
        float a=1.-smoothstep(.03,1.,dot(disc,disc));
        gl_FragColor=vec4(.043,.025,.102,density*a*a);
      }`
  })
  ctx.contact=(x,y,z,w,d,alpha=.45,yaw=0)=>{spots.push({x,y,z,w,d,alpha,yaw})}
  const mat=new T.Matrix4(),scale=new T.Vector3()
  function set(mesh,i,x,y,z,w,d,angle){
    mat.makeRotationY(angle).scale(scale.set(w,1,d)).setPosition(x,y+.007,z)
    mesh.setMatrixAt(i,mat)
  }
  // A map that builds its ground in pieces after the load lays each
  // piece's resting shade the same way: seven numbers a spot, x, y, z,
  // w, d, alpha and yaw. The mesh is the caller's to add and dispose.
  ctx.restingShade=list=>{
    const n=list.length/7,geo=new T.PlaneGeometry(2,2).rotateX(-Math.PI*.5)
    const mesh=new T.InstancedMesh(geo,cast,n),weight=new Float32Array(n)
    for(let i=0;i<n;i++){
      const [x,y,z,w,d,alpha,yaw]=list.subarray(7*i,7*i+7)
      set(mesh,i,x,y,z,w,d,yaw)
      weight[i]=alpha
    }
    geo.setAttribute('weight',new T.InstancedBufferAttribute(weight,1))
    mesh.renderOrder=-1
    mesh.computeBoundingSphere()
    return mesh
  }
  return ()=>{
    const feetGeo=spotGeo.clone()
    const mesh=new T.InstancedMesh(spotGeo,cast,spots.length)
    mesh.name='Resting shade'
    const weight=new Float32Array(spots.length)
    spots.forEach(({x,y,z,w,d,alpha,yaw},i)=>{
      set(mesh,i,x,y,z,w,d,yaw)
      weight[i]=alpha
    })
    spotGeo.setAttribute('weight',new T.InstancedBufferAttribute(weight,1))
    mesh.renderOrder=-1
    if(spots.length)ctx.scene.add(mesh)
    spots.length=0
    const prints=new T.InstancedMesh(feetGeo,cast,3)
    prints.name='Foot contacts'
    const pressure=new T.InstancedBufferAttribute(new Float32Array(3),1)
    feetGeo.setAttribute('weight',pressure)
    prints.frustumCulled=false
    ctx.scene.add(prints)
    return actor=>{
      prints.visible=!!actor && actor.root.visible && (actor.action==null || ['land','ground'].includes(actor.action.mode))
      if(!prints.visible)return
      const pos=actor.root.position,angle=actor.root.rotation.y
      set(prints,0,pos.x,pos.y,pos.z,.6,.42,angle)
      pressure.setX(0,.37)
      for(let i=0;i<2;i++){
        const {x,y,z}=actor.feet[i]
        set(prints,1+i,x,pos.y,z,.128,.26,angle)
        pressure.setX(1+i,.84*Math.max(.07,1.-Math.abs(y-pos.y)*7))
      }
      pressure.needsUpdate=prints.instanceMatrix.needsUpdate=true
    }
  }
}
