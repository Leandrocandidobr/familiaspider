// Shibuya, in Tokyo, as it is: every street, kerb and crossing, and every
// building by its own measure, from open data (art/places/shibuya.bin, made
// by scripts/cidades from Project PLATEAU and OpenStreetMap through
// jeantimex/tokyo). The shops, their signs and the great screens are made
// up. The ground, which has its hills, is laid flat. North is -z, the middle
// of the great crossing by (4, -6).
import {bandeiras} from './bandeiras.js'
import * as T from 'three'
import {STREET} from './index.js'
import {abre} from './cidade/arquivo.js'
import {predios} from './cidade/predios.js'
import {placas} from './cidade/placas.js'
import {rua} from './cidade/rua.js'
import {plantar} from './verde.js'
import {transito} from './cidade/transito.js'
import {expressa,passarelas,ferrovia} from './cidade/altos.js'
import {cars} from './cars.js'
import {rng,Batch} from '../world/batch.js'
import {casas} from './casas.js'
import {base} from './base.js'
import {deepen} from './goiania.js'
import {sidewalk} from '../world/sidewalk.js'
import {travelTo} from '../map.js'

const Y=STREET
export async function build(ctx,progress){
  // He waits in the middle of the great crossing.
  ctx.chefes=[{id:'lagarto',at:[5,Y,-3],raio:20}]
  const d=await abre(new URL('../../art/places/shibuya.bin',import.meta.url));await progress?.(.3)
  predios(ctx,d,{Y,terra:[],pisa:[-560,-560,560,480]})
  await progress?.(.5)
  const papeis=await placas(ctx,d,{Y,url:new URL('../../art/places/shibuya-placas.webp',import.meta.url),telao:new URL('../../art/places/shibuya-telao.webp',import.meta.url)})
  const {lampadas}=rua(ctx,d,{Y,placas:papeis});{const C=['japao','spider','festa'];let n=0;bandeiras(ctx,lampadas.filter((o,i)=>i%(ctx.low?3:2)===0).map(o=>({...o,k:C[n++%3]})),{Y})};await progress?.(.65)
  verde(ctx,d)
  // Overhead, and on the road: they drive on the left.
  const altas=expressa(ctx,d,{Y});passarelas(ctx,d,{Y});const trens=ferrovia(ctx,d,{Y});await progress?.(.75)
  const K=1/d.k,praca=d.grupos.reduce((m,g,i)=>{const q=Math.min(...g.map(([x,z])=>Math.hypot(x-4,z+6)));return q<m[0]?[q,i]:m},[1e9,-1])[1],rede=transito(ctx,d,{Y,praca,altas,raio:ctx.low?210:270,fechado:()=>ctx.chefaoLigado,zona:{x:3,z:-4,r:17}}),parados=[]
  for(let i=0;i<d.oyaw.length;i++)if(d.ok[2*i]===15)parados.push([d.ox[2*i]*K,d.ox[2*i+1]*K,-d.oyaw[i]/1e4,d.ok[2*i+1]])
  cars(ctx,[],[],rng(1932),{rede,parados,quantos:ctx.low?340:600,povo:'jp',cores:[0xf4f4f2,0xf4f4f2,0x1c1d21,0x8d9299,0xd9dadd,0x2f4f7a,0x7a1f24,0xc9cdd2,0x2b2d33]})
  {const antes=ctx.movers;ctx.movers=(t,p)=>{const l=antes(t,p),m=trens.solidos(t,p);return m.length?l.concat(m):l}}
  // Everyone's crossing: its corners [x, z, along, across, cos, sin], and how
  // long they have left to go over.
  ctx.travessia={meio:[4,-3],total:25,livre:()=>rede.atravessa(rede.t),cantos:[[25,13.6,9,2,1,.04],[0,-19,6,2.4,.97,-.26],[29,-10,4.4,2.2,.80,.60],[-27,-17.6,9,1.8,.99,.1],[-22,8.4,6,2.4,.82,.57]]}
  ctx.rede=rede;ctx.multidao=[0,0];ctx.povo={quantos:[380,680],raio:[92,135],roupa:'jp',cantos:.45,parados:.42,rodas:[[21,18.6],[20,32],[-58,-60]]}
  ctx.pavements={lines:d.gente.map(([x,z,ux,uz,l,w])=>[x,z,ux,uz,l,1,w]),squares:[[18,46,16]]}
  dentro(ctx,papeis)
  ctx.mapBlocks={near:()=>[]};ctx.sidewalkGuests=[];ctx.crowdTiers=low=>low?[5,14,34]:[8,28,84]
  sidewalk(ctx)
  return {bounds:[-560,-560,560,480],near:[-160,-160,160,160],top:150,sun:[38],
    start:{position:[23,Y+.1,25],yaw:.44,look:.44},
    portal:{at:[50,Y,28],yaw:-1.2,tone:[.45,1.5,.3],beam:150,label:'Portal para MANHATTAN',near:16},
    ready(door){
      door.add({at:[50,Y,41],yaw:-1.57,tone:[.45,1.5,.3],beam:150,label:'Portal para GOIÂNIA',near:14,go:()=>travelTo('goiania')})
      door.add({at:[48,Y,54],yaw:-2.0,tone:[1.5,.35,.95],beam:150,label:'Portal da ARENA: entre para lutar',near:14,go:()=>travelTo('bistro')})
    }}
}

// Trees along the streets: zelkovas, cherries in flower and ginkgos in gold;
// and grass in the parks.
function verde(ctx,d){
  const K=1/d.k,r=rng(909),trees=[[],[],[],[]],tri=[];let v=0,t=0
  for(let i=0;i<d.gc.length;i++){
    if(d.gc[i]===3)for(let k=0;k<3*d.gnt[i];k+=3){const p=[0,1,2].map(j=>{const q=2*(v+d.gi[t+k+j]);return [d.gv[q]*K,d.gv[q+1]*K]});tri.push([Math.min(p[0][0],p[1][0],p[2][0]),Math.min(p[0][1],p[1][1],p[2][1]),Math.max(p[0][0],p[1][0],p[2][0]),Math.max(p[0][1],p[1][1],p[2][1]),p])}
    v+=d.gnv[i];t+=3*d.gnt[i]
  }
  const gramado=(x,z)=>{for(const [a,b,c,e,p] of tri){if(x<a||x>c||z<b||z>e)continue;const s=(i,j)=>(p[j][0]-p[i][0])*(z-p[i][1])-(p[j][1]-p[i][1])*(x-p[i][0]),A=s(0,1),B=s(1,2),C=s(2,0);if(A>=0&&B>=0&&C>=0||A<=0&&B<=0&&C<=0)return Y+.03}return null}
  for(let i=0;i<d.oyaw.length;i++)if(d.ok[2*i]===0){
    // Whole streets of one kind, as they are planted there.
    const x=d.ox[2*i]*K,z=d.ox[2*i+1]*K,q=(Math.sin(Math.floor(x/90)*12.9+Math.floor(z/90)*78.2)*43758.5)%1,w=Math.abs(q),kind=w<.62?0:w<.82?1:2,s=(kind?.86:1.02)*(.82+.4*r());trees[kind].push([x,Y+.05,z,s,r()*6.28]);ctx.solid(x,Y+1.4,z,.5*s,2.8,.5*s,{r:.28*s,tag:'prop',grip:false,roof:false,camera:false})
  }
  plantar(ctx,trees,{low:ctx.low,gramado,flores:[]})
}

// The family's secret base, on the roof across from the station with the
// whole crossing under it, and the door in the street that goes up to it.
export const BASE={id:'base',x:-49.1,z:25.6,y:Y+29.84,w:13,d:11,yaw:1.4036}
function dentro(ctx,papeis){
  const sala={trim:new Batch(),fino:new Batch(),signs:new Batch()},{face,papel}=papeis,l=BASE
  const placa=(x,y,z,yaw,w)=>{sala.signs.push(x,y,z,yaw);face(sala.signs,'pub',5,w,w/4,0,.05);sala.signs.pop()}
  const casa=casas(ctx,{cell:()=>sala,sign:()=>{},facade:()=>{},lugares:[l],outras:kit=>({base:base(kit,placa)})})
  // In the wall that faces the station: up, and down again.
  const at=(X,Z)=>[l.x+X*Math.cos(l.yaw)+Z*Math.sin(l.yaw),l.z-X*Math.sin(l.yaw)+Z*Math.cos(l.yaw)],cima=at(4.6,8.6),pisa=at(1.4,8.8),rua=[-35.2,30.6],b=sala.trim,o={color:0x1d3f78,kind:'paint',glow:.05},ouro={color:0xf2c21f,kind:'paint',glow:.3}
  b.push(-37.0,Y,30.9,1.40).box(0,1.45,.02,2.3,2.9,.16,o).box(0,1.35,.12,1.8,2.6,.06,{color:0x9cc4d4,kind:'glass',glow:.4}).box(0,1.35,.16,.06,2.6,.04,ouro).box(0,2.86,.10,2.5,.12,.3,ouro);for(const s of [-1,1])b.box(s*1.18,1.45,.10,.12,2.9,.3,ouro);b.pop();placa(-36.85+.16,Y+3.35,30.9,1.40,2.6)
  casa.portas.push({x:rua[0],y:Y+.1,z:rua[1],yaw:1.40,nome:'Subir para a base secreta',casa:'familia',feixe:true,leva:{x:pisa[0],y:l.y+.3,z:pisa[1],yaw:l.yaw+Math.PI}})
  casa.portas.push({x:cima[0],y:l.y+.03,z:cima[1],yaw:l.yaw,nome:'Descer para a rua',casa:'familia',leva:{x:rua[0]+2.2,y:Y+.25,z:rua[1]+1.2,yaw:1.40}})
  // On that roof already; the mark there leads down, not here.
  for(const p of casa.portas)if(p.nome==='Base da família')p.feixe=false
  for(const [k,m] of [['trim','Base'],['fino','Base'],['signs','Letreiros']]){const q=sala[k];if(!q.indexCount)continue;const g=k==='signs'?q.geometry(true):deepen(q.geometry(true));g.computeBoundingSphere();const o=new T.Mesh(g,k==='signs'?papel:ctx.material({name:m,side:T.DoubleSide}));o.name=m;o.castShadow=k==='trim';ctx.scene.add(o);const c=new T.Vector3(l.x,l.y,l.z),R=k==='fino'?80:260;ctx.tick(()=>{const e=ctx.camera?.position;if(e)o.visible=c.distanceToSquared(e)<R*R})}
}
