// The small places: each built whole, with none of the streamed city's
// machinery. A place gives its bounds, its solids and where play begins.
import * as T from 'three'
import {fit} from '../render/shadows.js'
import {mapName,travelTo,arrival} from '../map.js'
import {portals} from './portal.js'
import {raised} from '../island/look/index.js'

export const STREET=-19.2
const builders={bistro:()=>import('./bistro.js'),goiania:()=>import('./goiania.js'),shibuya:()=>import('./shibuya.js')}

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
  ctx.shadowFrame=()=>({city:{...all(),rows:2048},core:all(),roofs:fit(new T.Vector3(near[0],STREET-2,near[1]),new T.Vector3(near[2],STREET+Math.min(top,60),near[3]),u)})
  ctx.summit=made.start
  const door=portals(ctx)
  if(made.portal)ctx.exit=door.add({...made.portal,go:()=>travelTo('manhattan')})
  made.ready?.(door)
  await ctx.prime?.()
  await progress?.(1)
  await ctx.step('baked')
  ctx.finish()
}
export {arrival}
