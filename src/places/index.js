// The small places: each built whole, with none of the streamed city's
// machinery. A place gives its bounds, its solids and where play begins.
import * as T from 'three'
import {fit} from '../render/shadows.js'
import {mapName,travelTo,arrival} from '../map.js'
import {leve} from '../leve.js'
import {runner} from '../island/perf/runs.js'
import {chunk} from '../island/perf/chunks.js'
import {vigia} from '../island/perf/perto.js'
import {portals} from './portal.js'
import {raised} from '../island/look/index.js'

export const STREET=-19.2
const builders={bistro:()=>import('./bistro.js'),goiania:()=>import('./goiania.js'),shibuya:()=>import('./shibuya.js')}

// The surfaces that cover most of a place, drawn whole while nothing in it is
// broken (render/light.js). Both ways of drawing them go to the driver now:
// the one for broken walls is wanted in the very moment of a blow.
async function inteiras(ctx,quantas=6){
  if(!ctx.inteira)return
  const peso=new Map()
  ctx.scene.traverse(o=>{
    const m=o.material,g=o.geometry
    if(!o.isMesh||!m?.isShaderMaterial||!m.defines?.FACETS||m.defines.IN_MOTION||m.defines.CARD||m.transparent||!m.fragmentShader.includes('INTEIRA'))return
    peso.set(m,(peso.get(m)??0)+(g.index?g.index.count:g.attributes.position.count)*(o.isInstancedMesh?o.count:1))
  })
  for(const [m] of [...peso].sort((a,b)=>b[1]-a[1]).slice(0,quantas))ctx.inteira(m)
  if(!ctx.racha(true))return
  await ctx.warm?.();ctx.racha(false);await ctx.warm?.()
}

// "Baixa" (leve.js): what is spread over all of the place in one mesh is drawn
// by squares of ground, those in view and near enough for what it is, and the
// city painted beyond the edge, which the haze has taken, not at all.
function enxuga(ctx){
  const fora=[];ctx.scene.traverse(o=>{if(o.name==='Horizonte')fora.push(o)})
  for(const o of fora){o.removeFromParent();o.geometry.dispose()}
  const runs=runner(ctx.renderer?.getContext(),ctx.split)
  if(runs.mode==='view')chunk(ctx.scene,{triangles:1200,margin:3,runs,square:mapName==='bistro'?24:80,only:o=>!o.material?.transparent&&o.name!=='Evening sky'})
  // What was cut is drawn by its squares, and not looked at at all where none
  // of it is in view: each knows its own bounds (chunks.js).
  ctx.scene.traverse(o=>{if(o.userData.runs&&o.geometry?.boundingSphere)o.frustumCulled=true})
  vigia(ctx)
}

export async function place(ctx,progress){
  const {build}=await builders[mapName]()
  ctx.course=false
  ctx.placedSounds=false
  ctx.crossing=true
  ctx.waterAt=()=>false
  ctx.readbacks=null
  const made=await build(ctx,progress)
  // A higher sun than the city's, to reach the ground between close walls.
  if(made.sun)ctx.u.sun.value.copy(raised(ctx.u.sun.value,...made.sun))
  const [x0,z0,x1,z1]=made.bounds,top=made.top??40
  ctx.edges=made.edges??[['x',x0,1],['x',x1,-1],['z',z0,1],['z',z1,-1]]
  // No canyon of towers here: the streets keep the sky's light.
  ctx.towers=[]
  const u=ctx.u,all=()=>fit(new T.Vector3(x0-10,STREET-3,z0-10),new T.Vector3(x1+10,STREET+top,z1+10),u)
  const near=made.near??[x0,z0,x1,z1]
  // "Baixa" (leve.js) has one drawing of its shadows, of all of it, made once.
  if(leve)ctx.shadowFrame=()=>({core:made.anda?{...all(),rows:2048}:all()})
  else if(made.anda){
    // A city too wide for one sharp drawing of its shadows: the nearer ones go
    // with whoever plays, drawn again as they travel.
    const longe=new T.Vector3(...made.start.position),junto=longe.clone();let toda=true,deve=''
    const volta=(c,R,alto)=>fit(new T.Vector3(c.x-R,STREET-3,c.z-R),new T.Vector3(c.x+R,STREET+alto,c.z+R),u)
    ctx.shadowFrame=()=>{const city=toda?{...all(),rows:2048}:null;toda=false;return {city,core:volta(longe,470,top),roofs:volta(junto,ctx.low?95:135,Math.min(top,70))}}
    ctx.tick(()=>{
      const p=ctx.actor?.root?.position??ctx.camera?.position;if(!p)return
      if(deve){const q=deve;deve='';ctx.rebake?.(q);return}
      if(Math.hypot(p.x-longe.x,p.z-longe.z)>240){longe.set(Math.round(p.x/32)*32,0,Math.round(p.z/32)*32);deve='core'}
      else if(Math.hypot(p.x-junto.x,p.z-junto.z)>(ctx.low?55:75)){junto.set(Math.round(p.x/16)*16,0,Math.round(p.z/16)*16);deve='roofs'}
    })
  }else ctx.shadowFrame=()=>({city:{...all(),rows:2048},core:all(),roofs:fit(new T.Vector3(near[0],STREET-2,near[1]),new T.Vector3(near[2],STREET+Math.min(top,60),near[3]),u)})
  ctx.summit=made.start
  const door=portals(ctx)
  if(made.portal)ctx.exit=door.add({...made.portal,go:()=>travelTo('manhattan')})
  made.ready?.(door)
  if(leve)enxuga(ctx)
  await inteiras(ctx)
  await ctx.prime?.()
  await progress?.(1)
  await ctx.step('baked')
  ctx.finish()
}
export {arrival}
