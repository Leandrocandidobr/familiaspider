// Coming out of the clouds over a city, down from space (index.js): kept
// apart from it, for the page that is opened that way has no use for the rest.
import {mapName} from '../../map.js'
import {desce} from './trilho.js'

const CHAVE='familia-ceu'
// Over what there is to see in each, how high the fall ends, [x, y, z], and
// how fast they are still going then.
export const CEU={goiania:[9,170,42,30],manhattan:[-44,330,0,30],sunset:[95,185,295,30],bistro:[34,-3,51,5],shibuya:[12,190,120,30]}
export const avisa=id=>{try{sessionStorage.setItem(CHAVE,id)}catch{/* It comes out at the usual place. */}}
// Whether this page was opened so, once.
export function desceu(){try{const s=sessionStorage.getItem(CHAVE);sessionStorage.removeItem(CHAVE);return s===mapName}catch{return false}}
// `alto`: from how many metres over the street; out of the middle of the
// clouds, for a page that has only now been opened.
export function doCeu(game,ctx,alto=1330){
  const c=CEU[mapName];if(!c)return
  if(!ctx?.ceu){
    game.reset({position:c.slice(0,3),heading:Math.PI,start:game.t,view:{yaw:0,pitch:.62,zoom:6}})
    if(game.motor.power?.fly){game.motor.voo.entra();game.motor.velocity.set(0,-c[3],-c[3]*.35)}else game.motor.velocity.set(0,-Math.min(12,c[3]),-4)
    return
  }
  ctx.ceu.ja()
  game.reset({position:[c[0],alto-19.2,c[2]],heading:Math.PI,start:game.t,view:{yaw:0,pitch:1.1,zoom:6}})
  const r=game.motor.trilho=desce(ctx,{ate:c[1]+19.2,fica:c[3]});game.motor.velocity.set(0,-(alto-150)*.5,0)
  // The view and the body find their places before anyone sees them.
  r.espera=true;for(let i=0;i<46;i++)game.step({x:0,y:0,quiet:true},{dx:0,dy:0,zoom:0,span:1})
  // Held there, in the white, until the clouds are ready to be left.
  Promise.race([ctx.ceu.carregado(),new Promise(k=>setTimeout(k,2500))]).then(()=>{r.espera=false})
}
