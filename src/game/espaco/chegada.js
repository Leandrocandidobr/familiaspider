// Coming out of the clouds over a city, down from space (index.js): kept
// apart from it, for the page that is opened that way has no use for the rest.
import {mapName} from '../../map.js'

const CHAVE='familia-ceu'
// Where in the sky of each, over what there is to see, and how fast they come
// down there.
export const CEU={goiania:[0,250,46,34],manhattan:[-44,330,0,34],bistro:[34,-3,51,5],shibuya:[12,290,120,34]}
export const avisa=id=>{try{sessionStorage.setItem(CHAVE,id)}catch{/* It comes out at the usual place. */}}
// Whether this page was opened so, once.
export function desceu(){try{const s=sessionStorage.getItem(CHAVE);sessionStorage.removeItem(CHAVE);return s===mapName}catch{return false}}
export function doCeu(game){
  const c=CEU[mapName];if(!c)return
  game.reset({position:c.slice(0,3),heading:Math.PI,start:game.t,view:{yaw:0,pitch:.62,zoom:6}})
  if(game.motor.power?.fly){game.motor.voo.entra();game.motor.velocity.set(0,-c[3],-c[3]*.35)}else game.motor.velocity.set(0,-Math.min(12,c[3]),-4)
}
