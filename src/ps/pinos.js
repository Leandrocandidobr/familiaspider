// The places that matter, pinned in the match itself: A and B, the bomb on the
// floor or on whoever of ours carries it, and the one planted, seen through
// whatever stands before them, with how far they are. What one has to go to
// waits at the edge of the screen when it is out of the view, and points there.
import * as T from 'three'
import {arma} from './hud.js'
import {porId} from './elenco.js'
const {min,max,abs,hypot,atan2,PI}=Math
export const metros=d=>Math.round(d)+' m'
// Where a pin stands on a screen of w by h: x,y in pixels, whether it had to be
// brought in, and which way it points then (0 up, clockwise). p: as the camera
// projects it; atras: behind it. What is out waits on an oval about the middle,
// clear of the fingers' buttons and of the clock.
export function naTela(p,atras,w,h){
  const pe=w<h,rx=w*(pe?.37:.27),ry=h*(pe?.21:.29),cy=h*(pe?.40:.49);let x=p.x*w/2,y=h/2-p.y*h/2-cy
  if(atras){x=-x;y=-y;if(abs(y)<h*.2)y=h*.2}
  const k=hypot(x/rx,y/ry),fora=atras||k>1;if(fora){x/=k;y/=k}
  return {x:w/2+x,y:cy+y,fora,rumo:atan2(x,-y)}
}
export function pinos({palco,G}){
  const no=document.createElement('div');no.className='ps-pinos';no.setAttribute('aria-hidden','true');palco.prepend(no)
  const novo=(c,dentro)=>{const n=document.createElement('div');n.className='ps-pino '+c;n.innerHTML=`<u></u><i>${dentro}</i><small></small>`;n.hidden=true;no.append(n);return {n,s:n.lastChild,u:n.firstChild,on:false,c,x:-1,y:-1}}
  const P={};for(const q in G.map.bombas)P[q]=novo('sitio',q);P.bomba=novo('lata',arma('bomba'))
  const v=new T.Vector3(),meio={};for(const q in G.map.bombas){const b=G.map.bombas[q];meio[q]={x:(b.x0+b.x1)/2,y:b.y,z:(b.z0+b.z1)/2,r:max(b.x1-b.x0,b.z1-b.z0)/2}}
  let fora=[]
  const some=o=>{if(o.on){o.on=false;o.n.hidden=true}}
  // `preso`: waits at the edge when it is out of the view.
  function poe(o,p,cam,{alto=2.1,classe='',texto=null,preso=false,perto=0}){
    const W=innerWidth,H=innerHeight,d=hypot(p.x-cam.position.x,p.z-cam.position.z);if(d<perto)return some(o)
    v.set(p.x,p.y+alto,p.z).applyMatrix4(cam.matrixWorldInverse);const atras=v.z>-.05;v.applyMatrix4(cam.projectionMatrix)
    const s=naTela(v,atras,W,H),vista=!atras&&abs(v.x)<1&&abs(v.y)<1;if(s.fora&&!preso){if(!vista)return some(o);s.x=(v.x*.5+.5)*W;s.y=(.5-v.y*.5)*H;s.fora=false}
    // Two that wait at the same spot: one under the other.
    if(s.fora){for(const q of fora)if(abs(q.x-s.x)<44&&abs(q.y-s.y)<52)s.y=q.y+(s.y<q.y?-52:52);fora.push(s)}
    // Whoever aims sees whom they aim at.
    const m=s.fora?1:min(1,.28+hypot(s.x-W/2,s.y-H/2)/(min(W,H)*.34)),x=s.x.toFixed(1),y=s.y.toFixed(1),t=texto??metros(d)
    if(!o.on){o.on=true;o.n.hidden=false}if(o.x!==x||o.y!==y){o.x=x;o.y=y;o.n.style.transform=`translate(${x}px,${y}px)`}
    const op=m.toFixed(2);if(o.op!==op)o.n.style.opacity=o.op=op
    const c='ps-pino '+o.c+(s.fora?' fora':'')+(classe?' '+classe:'');if(o.k!==c)o.n.className=o.k=c
    if(o.t!==t)o.s.textContent=o.t=t
    if(s.fora){const a=(s.rumo*180/PI).toFixed(0);if(o.a!==a)o.u.style.transform=`rotate(${o.a=a}deg)`}
  }
  function passo(cam,vista,eu){
    const B=G.bomba,vale=G.modo==='bomba'&&(G.fase==='joga'||G.fase==='compra')&&!(vista===eu&&eu.zoom>0);if(!vale){for(const k in P)some(P[k]);return}
    fora=[];const ataca=G.ataque===eu.time,quem=B.onde==='mao'?G.acha(B.quem):null,minha=ataca&&quem===vista
    for(const q in meio){if(B.onde==='plantada'){some(P[q]);continue}poe(P[q],meio[q],cam,{classe:minha?'vai':ataca?'':'guarda',preso:minha,perto:minha?1.2:meio[q].r*.8})}
    if(B.onde==='plantada')poe(P.bomba,B,cam,{alto:.8,classe:'acesa',texto:Math.ceil(max(0,B.resta))+' s',preso:true,perto:1.4})
    else if(ataca&&B.onde==='chao')poe(P.bomba,B,cam,{alto:.7,classe:'caida',preso:true,perto:.6})
    else if(ataca&&quem&&quem!==vista&&quem.vivo)poe(P.bomba,{x:quem.c.x,y:quem.c.y,z:quem.c.z},cam,{alto:(porId[quem.heroi]?.olho??1.6)+.92-quem.baixo*.56,classe:'dele',texto:''})
    else some(P.bomba)
  }
  return {passo,mostra(on){no.hidden=!on},fim(){no.remove()}}
}
