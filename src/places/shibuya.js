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
import {vida,VIDA,ESTILO,PLACAS,arvores} from './qg/vida.js'
import {folha,telas,peca,relevo} from './qg/comum.js'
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
  const {lampadas}=rua(ctx,d,{Y,placas:papeis});{const C=['japao','original','festa'];let n=0;bandeiras(ctx,lampadas.filter((o,i)=>i%(ctx.low?3:2)===0).map(o=>({...o,k:C[n++%3]})),{Y})};await progress?.(.65)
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
  dentro(ctx,papeis,await folha(ctx,'vida',{placas:PLACAS,lider:'Higinex · Líder da aliança',estilo:ESTILO}))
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
  for(const [k,a] of arvores())trees[k].push(a)
  plantar(ctx,trees,{low:ctx.low,gramado,flores:[]})
}

// The family's secret base, on the roof across from the station with the
// whole crossing under it, and the door in the street that goes up to it.
export const BASE={id:'base',x:-49.1,z:25.6,y:Y+29.84,w:13,d:11,yaw:1.4036}
function dentro(ctx,papeis,sede){
  const sala={trim:new Batch(),fino:new Batch(),signs:new Batch()},jardim={trim:new Batch(),fino:new Batch(),signs:new Batch()},{face,papel}=papeis,l=BASE
  // The garden of the Aliança Vida Nova, over the corner by the crossing: what
  // is alive in it is moved by game/alianca.
  const at2=(X,Z)=>[VIDA.x+X*Math.cos(VIDA.yaw)+Z*Math.sin(VIDA.yaw),VIDA.z-X*Math.sin(VIDA.yaw)+Z*Math.cos(VIDA.yaw)],desce=at2(6.4,15.4),sobe=at2(4.2,14.3),qg=ctx.qg={id:'vida',x:VIDA.x,y:VIDA.y,z:VIDA.z,tela:telas(ctx,'vida',sede),rua:{x:desce[0]+1.4,y:Y+.3,z:desce[1]+1.6,yaw:VIDA.yaw}}
  ctx.guarda=[[-48.6,28.7,16],[VIDA.x,VIDA.z,22]]
  const placa=(x,y,z,yaw,w)=>{sala.signs.push(x,y,z,yaw);face(sala.signs,'pub',5,w,w/4,0,.05);sala.signs.pop()}
  const casa=casas(ctx,{cell:(x,z)=>Math.hypot(x-VIDA.x,z-VIDA.z)<3?jardim:sala,sign:()=>{},facade:()=>{},lugares:[l,VIDA],outras:kit=>({base:base(kit,placa),vida:vida(kit,{signs:jardim.signs,tela:qg.tela,viva:qg})})})
  // In the wall that faces the station: up, and down again.
  const at=(X,Z)=>[l.x+X*Math.cos(l.yaw)+Z*Math.sin(l.yaw),l.z-X*Math.sin(l.yaw)+Z*Math.cos(l.yaw)],cima=at(4.6,8.6),pisa=at(1.4,8.8),rua=[-35.2,30.6],b=sala.trim,o={color:0x1d3f78,kind:'paint',glow:.05},ouro={color:0xf2c21f,kind:'paint',glow:.3}
  b.push(-37.0,Y,30.9,1.40).box(0,1.45,.02,2.3,2.9,.16,o).box(0,1.35,.12,1.8,2.6,.06,{color:0x9cc4d4,kind:'glass',glow:.4}).box(0,1.35,.16,.06,2.6,.04,ouro).box(0,2.86,.10,2.5,.12,.3,ouro);for(const s of [-1,1])b.box(s*1.18,1.45,.10,.12,2.9,.3,ouro);b.pop();placa(-36.85+.16,Y+3.35,30.9,1.40,2.6)
  casa.portas.push({x:rua[0],y:Y+.1,z:rua[1],yaw:1.40,nome:'Subir para a base secreta',casa:'familia',feixe:true,leva:{x:pisa[0],y:l.y+.3,z:pisa[1],yaw:l.yaw+Math.PI}})
  casa.portas.push({x:cima[0],y:l.y+.03,z:cima[1],yaw:l.yaw,nome:'Descer para a rua',casa:'familia',leva:{x:rua[0]+2.2,y:Y+.25,z:rua[1]+1.2,yaw:1.40}})
  // Its door in the street, all leaves; and its panel on the wall above.
  {const c=jardim.trim,s=jardim.signs,W=12.42,[px,pz]=at2(4.2,W),br={color:0xfbfcf6,kind:'paint',glow:.16},ouro2={color:0xf2c53d,kind:'iron',glow:.25},folhas=[0x4f9a44,0x67b254,0x85c86a]
    c.push(px,Y,pz,VIDA.yaw).box(0,1.6,.10,4.2,3.2,.24,br).box(0,1.45,.24,2.5,2.8,.08,{color:0xdffbe8,kind:'glass',glow:.75}).box(0,1.45,.29,.07,2.8,.04,ouro2).box(0,3.9,.16,4.6,1.0,.3,{color:0x0c4a39,kind:'paint',glow:.12});for(let k=0;k<46;k++){const u=k/45,a=Math.PI*u,x=-2.1*Math.cos(a)*(1+.05*Math.sin(k*7)),y=u<.12||u>.88?.3+(u<.12?u:1-u)*22:3.0+.55*Math.sin(a);c.sphere(x,y,.32+.06*Math.sin(k*3.1),.27,.24,.20,{color:folhas[k%3],kind:'leaf',glow:.12},7,5);if(k%3===0)c.sphere(x*1.03,y+.10,.52,.10,.10,.07,{color:[0xffffff,0xf59ac0,0xffe07a][k/3%3],kind:'paint',glow:.4},7,5)}c.pop()
    const [sx,sz]=at2(4.2,W+.36);peca(s,'f',sx,Y+3.92,sz,VIDA.yaw,4.4,{glow:.6});relevo(c,'vida',...(([a,b])=>[a,Y+5.7,b])(at2(4.2,W+.3)),VIDA.yaw,2.2,{glow:.4,verso:false})
    casa.portas.push({x:sobe[0],y:Y+.1,z:sobe[1],yaw:VIDA.yaw,nome:'Subir pro jardim da Vida Nova',casa:'qg',leva:qg.topo})
    const w=15.4,h=8.7,y=24.0,[tx,tz]=at2(1.5,W+.42);c.push(tx,y,tz,VIDA.yaw).box(0,0,-.16,w+.9,h+.9,.34,br);for(const q of [-1,1])c.box(0,q*(h/2+.30),.02,w+1,.22,.34,ouro2).box(q*(w/2+.30),0,.02,.22,h+1,.34,ouro2);c.pop();const [ux,uz]=at2(1.5,W+.50);qg.tela.poe(ux,y,uz,VIDA.yaw,w,h,{raio:420});ctx.solid(tx,y,tz,w+.9,h+.9,.5,{yaw:VIDA.yaw,tag:'building',grip:true});ctx.tapado?.push({x:tx,y,z:tz,nx:Math.sin(VIDA.yaw),nz:Math.cos(VIDA.yaw),w:w/2+.5,h:h/2+.5})
    for(const [k,b] of Object.entries(jardim)){const g=k==='signs'?b.geometry(true):deepen(b.geometry(true));g.computeBoundingSphere();const o=new T.Mesh(g,ctx.material({name:'QG '+k,side:T.DoubleSide,...k==='signs'&&{map:sede}}));o.name='QG '+k;o.castShadow=k==='trim';ctx.scene.add(o);const m=new T.Vector3(VIDA.x,VIDA.y,VIDA.z),R=k==='fino'?80:k==='signs'?420:900;ctx.tick(()=>{const e=ctx.camera?.position;if(e)o.visible=m.distanceToSquared(e)<R*R})}}
  // On that roof already; the mark there leads down, not here.
  for(const p of casa.portas)if(p.nome==='Base da família')p.feixe=false
  for(const [k,m] of [['trim','Base'],['fino','Base'],['signs','Letreiros']]){const q=sala[k];if(!q.indexCount)continue;const g=k==='signs'?q.geometry(true):deepen(q.geometry(true));g.computeBoundingSphere();const o=new T.Mesh(g,k==='signs'?papel:ctx.material({name:m,side:T.DoubleSide}));o.name=m;o.castShadow=k==='trim';ctx.scene.add(o);const c=new T.Vector3(l.x,l.y,l.z),R=k==='fino'?80:260;ctx.tick(()=>{const e=ctx.camera?.position;if(e)o.visible=c.distanceToSquared(e)<R*R})}
}
