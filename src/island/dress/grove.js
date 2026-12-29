// The island's street trees, drawn by the city's own tree studies: the
// same sixteen grown specimens, painted sprays, bark and wind as the home
// map's avenues. The tiles only say where a tree stands, which study, how
// tall and which colour; here the nearest few hundred are drawn in full
// detail and the rest of the near tiles' trees as painted elevations, two
// draws each, refilled as the player moves.
import {BufferAttribute,BufferGeometry,Color,DynamicDrawUsage,InstancedBufferAttribute,InstancedMesh,Matrix4,Vector3} from 'three'
import {grow,bend,flutter,hues} from '../../world/trees.js'
import {studies,nearby} from '../../world/trees/specimens.js'
import {sprays} from '../../world/trees/sprays.js'
import {barkPrint} from '../../world/trees/bark.js'
import {sightline,transition,print,border,overlap} from '../../world/trees/profiles.js'
import {leve} from '../../leve.js'

// Metres: full detail inside NEAR, elevations past it. In "Baixa" (leve.js)
// only the trees one walks among are full, and none is drawn past FIM.
export const NEAR = leve ? 22 : 130
const FOLGA = leve ? 10 : 40, TROCA = leve ? 8 : overlap, FIM = leve ? 300 : Infinity

// Three crossed planes per tree, in fractions of its study's box; which
// plane in `plane`.
function elevations() {
  const pos = [], plane = [], index = []
  const quad = (k,corners) => {
    const base = pos.length/3
    for (const c of corners) { pos.push(...c); plane.push(k) }
    index.push(base,base+1,base+2,base,base+2,base+3)
  }
  quad(0,[[0,0,.5],[1,0,.5],[1,1,.5],[0,1,.5]])
  quad(1,[[.5,0,0],[.5,0,1],[.5,1,1],[.5,1,0]])
  quad(2,[[0,1,0],[1,1,0],[1,1,1],[0,1,1]])
  const g = new BufferGeometry()
  g.setAttribute('position',new BufferAttribute(new Float32Array(pos),3))
  g.setAttribute('plane',new BufferAttribute(new Float32Array(plane),1))
  const n = pos.length/3
  g.setAttribute('normal',new BufferAttribute(new Float32Array(3*n).fill(0).map((_,k) => k%3 === 1 ? 1 : 0),3))
  g.setAttribute('color',new BufferAttribute(new Float32Array(3*n).fill(1),3))
  g.setAttribute('surface',new BufferAttribute(new Float32Array(3*n).map((_,k) => [10,.065,1][k%3]),3))
  g.setAttribute('uv',new BufferAttribute(new Float32Array(2*n),2))
  g.setIndex(index)
  return g
}

// ctx: the stage; find(): the near tiles' tree meshes (instanced, their
// colours holding study, hue and light); capacity of each layer.
export function grove(ctx,find,{near = leve ? 60 : 600,far = leve ? 1800 : 7000} = {}) {
  const models = studies(grow,true,true)
  const palette = {bend,flutter,map:sprays(true),grain:barkPrint(),partCanopy:sightline(ctx)}
  const fill = nearby(ctx,models,palette,near,transition(NEAR,true,TROCA))
  // The far layer: one painted elevation sheet for all sixteen studies.
  const tile = ctx.low ? 64 : 96, h = border/tile, N = models.length
  const sheet = print(models,palette.map.image,tile)
  const boxes = models.map(m => m.box)
  const geometry = elevations()
  const study = new InstancedBufferAttribute(new Float32Array(far),1).setUsage(DynamicDrawUsage)
  geometry.setAttribute('study',study)
  const material = ctx.material({name:'Island trees · elevations',map:sheet,alphaTest:.2,
    bendDecl:`attribute float plane; attribute float study; uniform vec3 boxLow[${N}], boxHigh[${N}];`,
    bend:`
      int s = int(study+.5);
      vec3 lo = boxLow[s], hi = boxHigh[s];
      vec3 f = position;
      vec3 local = plane < .5 ? vec3(mix(lo.x,hi.x,f.x),f.y*hi.y,0.) :
        plane < 1.5 ? vec3(0.,f.y*hi.y,mix(lo.z,hi.z,f.z)) : vec3(mix(lo.x,hi.x,f.x),.73*hi.y,mix(lo.z,hi.z,f.z));
      world = m*vec4(local,1.);
      wp = world.xyz;
      vec2 g = plane < .5 ? f.xy : plane < 1.5 ? f.zy : f.xz;
      float row = plane;
      float edge = ${h.toFixed(5)};
      vUv = vec2((float(s)+edge+g.x*(1.-2.*edge))/${N}., 1.-(row+1.-edge)/3.+g.y*(1.-2.*edge)/3.);
      norm = normalize(basis*(plane < .5 ? vec3(0.,0.,1.) : plane < 1.5 ? vec3(1.,0.,0.) : vec3(0.,1.,0.)));
    `+bend,
    finish:transition(NEAR,false,TROCA),
    uniforms:{boxLow:{value:boxes.map(b => new Vector3(b.min.x,0,b.min.z))},boxHigh:{value:boxes.map(b => b.max.clone())}}})
  const mesh = new InstancedMesh(geometry,material,far)
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(3*far),3).setUsage(DynamicDrawUsage)
  mesh.count = 0
  mesh.frustumCulled = false
  mesh.name = 'Island trees · elevations'
  mesh.userData.dynamic = true
  ctx.scene.add(mesh)

  const pool = Array.from({length:near},() => ({model:0,matrix:new Matrix4(),color:new Color()}))
  const list = [], M = new Matrix4(), S = new Matrix4(), seen = new Vector3(Infinity,0,0)
  let signature = '', last = -1, frames = 0
  // Every tree of the near tiles, how far it is and where its place is kept,
  // in stores that stay from one look to the next: a district has thousands,
  // looked at again every few metres of a flight.
  let away = new Float32Array(2048), spot = new Int32Array(2048), owner = new Uint16Array(2048)
  const close = [], past = [], sources = []
  const nearest = (u,v) => away[u]-away[v]
  function refill(p) {
    let count = 0
    sources.length = close.length = past.length = 0
    for (const m of find()) {
      const a = m.instanceMatrix.array, c = m.instanceColor?.array
      if (!a || !c) continue
      if (count+m.count > away.length) {
        const cap = Math.max(2*away.length,count+m.count), grown = [new Float32Array(cap),new Int32Array(cap),new Uint16Array(cap)]
        grown.forEach((to,i) => to.set([away,spot,owner][i]));
        [away,spot,owner] = grown
      }
      const who = sources.push([a,c])-1
      for (let k = 0; k < m.count; k++) {
        const x = a[16*k+12]-p.x, z = a[16*k+14]-p.z, d = Math.sqrt(x*x+z*z)
        away[count] = d
        spot[count] = k
        owner[count] = who
        if (d < NEAR+FOLGA) close.push(count)
        if (d > NEAR-FOLGA && d < FIM) past.push(count)
        count++
      }
    }
    // The nearest are drawn first; of the rest only which, when too many.
    close.sort(nearest)
    if (past.length > far) past.sort(nearest)
    list.length = 0
    for (let i = 0; i < close.length && i < near; i++) {
      const [a,c] = sources[owner[close[i]]], k = spot[close[i]]
      const model = Math.min(N-1,Math.round(c[3*k]))
      // The tile gives the height in metres on y: the study is 1 tall here.
      const tint = hues[Math.round(c[3*k+1])%hues.length], light = c[3*k+2], tree = pool[i]
      tree.model = model
      tree.matrix.multiplyMatrices(M.fromArray(a,16*k),S.makeScale(1,1/models[model].size.y,1))
      tree.color.setRGB(tint[0]*light,tint[1]*light,tint[2]*light)
      list.push(tree)
    }
    const places = mesh.instanceMatrix.array, colours = mesh.instanceColor.array
    let n = 0
    for (let i = 0; i < past.length && n < far; i++, n++) {
      const [a,c] = sources[owner[past[i]]], k = spot[past[i]]
      const model = Math.min(N-1,Math.round(c[3*k])), tall = 1/models[model].size.y
      for (let j = 0; j < 16; j++) places[16*n+j] = j > 3 && j < 8 ? a[16*k+j]*tall : a[16*k+j]
      const tint = hues[Math.round(c[3*k+1])%hues.length], light = c[3*k+2]
      colours[3*n] = tint[0]*light; colours[3*n+1] = tint[1]*light; colours[3*n+2] = tint[2]*light
      study.array[n] = model
    }
    fill(list)
    mesh.count = n
    for (const attribute of [mesh.instanceMatrix,mesh.instanceColor,study]) {
      attribute.clearUpdateRanges()
      if (n) { attribute.addUpdateRange(0,n*attribute.itemSize); attribute.needsUpdate = true }
    }
  }
  ctx.tick((t,dt,camera,p) => {
    // Four times a second, or every fifteen frames for a held clock.
    if (!p || (t-last < .25 && t >= last && ++frames < 15)) return
    last = t
    frames = 0
    const meshes = find()
    const now = meshes.map(m => m.name).join('|')
    if (now === signature && seen.distanceToSquared(p) < 12*12) return
    signature = now
    seen.copy(p)
    refill(p)
  })
  return {models,refill}
}
