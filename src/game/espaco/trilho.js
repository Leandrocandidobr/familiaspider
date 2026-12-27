// The two rides through the sky that anyone can take, whether their suit
// flies or not: up from wherever they are to where space begins, and down
// from there to over the roofs. The motor hands the body over (motor.trilho)
// until `passo` says that the ride is done. The higher, the faster, as in
// flight (motion/voo.js).
import {SOLO,TOPO} from './ceu.js'
const {min,max,exp}=Math,clamp=(x,a,b)=>max(a,min(b,x))

function lado(dt,input,yaw,v,k){
  // The stick still leans them one way or the other.
  const x=input.x||0,y=input.y||0,s=Math.sin(yaw),c=Math.cos(yaw),q=1-exp(-dt*2.4);v.x+=((-s*y+c*x)*k-v.x)*q;v.z+=((-c*y-s*x)*k-v.z)*q
}
// `ar`: the way they seem to go, for the body to lie on: down through the air
// they lie flat over the city, as one who glides.
export function sobe(ctx){
  let t=0,fim=0
  return {on:true,modo:'sobe',ar:null,passo(dt,input,p,v,yaw){
    t+=dt;const h=p.y-SOLO,q=min(1,t/1.1);lado(dt,input,yaw,v,14)
    v.y+=((fim?46:62*q*q*(1+clamp((h-120)/88,0,28)))-v.y)*(1-exp(-dt*(fim?1.5:5)));p.addScaledVector(v,dt)
    if(h>TOPO-140&&!fim){fim=t;ctx.subiu({voando:true})}
    // Nothing opened up there: let go.
    return !(fim&&t-fim>9)
  }}
}
// Down to `ate` metres over the street, where they have the controls again,
// falling at `v` metres a second.
export function desce(ctx,{ate=170,fica=30}={}){
  let t=0
  const r={on:true,modo:'desce',espera:false,ar:{x:0,y:-5,z:-44},passo(dt,input,p,v,yaw){
    t+=dt;const h=p.y-SOLO,resta=h-ate,k=clamp(resta/90,0,1);lado(dt,input,yaw,v,16)
    r.ar.x=-Math.sin(yaw)*(8+36*k)+v.x*.5;r.ar.z=-Math.cos(yaw)*(8+36*k)+v.z*.5;r.ar.y=-5
    const quer=-max(fica,min(58*(1+clamp((h-120)/88,0,28)),resta*1.15+fica));v.y+=(quer-v.y)*(1-exp(-dt*(t<.3||r.espera?20:6)));if(!r.espera)p.addScaledVector(v,dt)
    return resta>0
  }}
  return r
}
