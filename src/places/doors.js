// The ways out of Manhattan: the arena's portal and Goiânia's on two roofs
// by the summit tower, and Goiânia again at the city's own limit, the water
// all round it.
import {portals} from './portal.js'
import {travelTo} from '../map.js'


const GOIANIA=true
const ROOFS={bistro:[-63,71,-49],goiania:[-78,70,27],ponte:[-58,71,6],praca:[-60,71,-24],japao:[-79,70,-6],herois:[-76,70,-36]}
const PRACA=[962,-511]
// Up on the deck of the bridge, where the river is widest.
export const PONTE=[2094.5,1826]
export function doors(ctx,motor){
  const own=portals(ctx),back=([x,,z])=>({position:[x+5,null,z+5],yaw:0})
  const settle=at=>{const y=motor.below(at[0],at[1]+6,at[2],14)?.y;return y==null?at:[at[0],y,at[2]]}
  own.add({at:settle(ROOFS.bistro),yaw:.9,tone:[1.5,.35,.95],beam:170,label:'Portal da ARENA: entre para lutar',go:()=>travelTo('bistro',back(ROOFS.bistro))})
  if(GOIANIA)own.add({at:settle(ROOFS.goiania),yaw:1.9,tone:[.45,1.5,.3],beam:170,label:'Portal para GOIÂNIA',go:()=>travelTo('goiania',back(ROOFS.goiania))})
  const passa=(x,z,olha)=>()=>{setTimeout(()=>{document.querySelector('.portal-shade')?.classList.remove('on');for(const p of own.list)p.used=false,p.armed=0},420);ctx.viaja?.(x,z,olha)}
  own.add({at:settle(ROOFS.ponte),yaw:1.4,tone:[2,.62,.18],beam:170,label:'Portal para a PONTE: o Doutor Sucata está lá!',go:passa(...PONTE,Math.PI)})
  own.add({at:[PONTE[0],12,PONTE[1]-26],yaw:0,tone:[.4,.8,1.8],beam:60,label:'Voltar para o centro',go:passa(ROOFS.ponte[0]+7,ROOFS.ponte[2]+5)})
  own.add({at:settle(ROOFS.praca),yaw:1.4,tone:[1.6,.4,2],beam:170,label:'Portal para a TIMES SQUARE: os telões!',go:passa(...PRACA,1.81)})
  own.add({at:settle(ROOFS.japao),yaw:1.9,tone:[2,.42,.42],beam:170,label:'Portal para SHIBUYA, no Japão',go:()=>travelTo('shibuya',back(ROOFS.japao))})
  own.add({at:settle(ROOFS.herois),yaw:1.5,tone:[2,.82,.18],beam:170,label:'Portal para a CIDADE DOS HERÓIS: vilões gigantes!',go:()=>travelTo('sunset',back(ROOFS.herois))})
  own.add({at:[PRACA[0]+14,-19.2,PRACA[1]-4],yaw:-1.35,tone:[.4,.8,1.8],beam:60,label:'Voltar para o centro',go:passa(ROOFS.praca[0]+7,ROOFS.praca[2]+3)})
  let clock=0,out=0,was=false,gone=false
  return function step(dt,input){
    const p=motor.position,limit=GOIANIA&&!ctx.evento?.on&&(motor.action.boundary||motor.action.mode==='swim'||p.y<30&&!(Math.abs(p.x-PONTE[0])<40&&p.y>4)&&ctx.waterAt?.(p.x,p.z)&&motor.below(p.x,p.y+1,p.z,45)==null)
    out=limit?out+dt:0
    clock+=dt
    const ready=out>.8
    own.say(clock>7&&clock<14&&Math.hypot(p.x,p.z)<200?'Siga o raio rosa ali embaixo: é o portal da ARENA!':ready?'Fim de Manhattan! Aperte GOLPE para ir a Goiânia':null)
    if(ready&&input?.hit&&!was&&!gone){gone=true;document.querySelector('.portal-shade')?.classList.add('on');setTimeout(()=>travelTo('goiania',back(ROOFS.goiania)),650)}
    was=!!input?.hit
    own.step(dt,p)
  }
}
