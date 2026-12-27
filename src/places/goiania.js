// Goiânia, drawn from the city's own plan: the Praça Cívica and the avenues
// that open from it like a cloak, Goiás down the middle, Araguaia and
// Tocantins at its sides, Anhanguera and Paranaíba across; the art déco of
// the centre, the towers and the lakes to the south, and ipês everywhere.
// The buildings between the landmarks are made up. North is -z.
import * as T from 'three'
import {Batch,rng} from '../world/batch.js'
import {STREET} from './index.js'
import {cars} from './cars.js'
import {lagos} from './lago.js'
import {travelTo} from '../map.js'
import {AVENUES} from './avenidas.js'
import {sidewalk} from '../world/sidewalk.js'
import {trocar} from '../letras.js'
import {parados} from './parados.js'
import {casas,LUGARES} from './casas.js'
import {plantar} from './verde.js'
import {sheet,sign,wires,corners,pitdog,orelhao,front,wares,shelter,lamplight,PIT,NEWS} from './letreiros.js'

const Y=STREET
const CIVIC=[0,124,72],BURITIS=[-250,62,84],VACA=[318,330,96],SEBBA=[-161,335,34]
const PARKS=[CIVIC,BURITIS,VACA,SEBBA,[0,-470,60],[-196,-122,30]]

function along(x,z,[,x0,z0,x1,z1]){
  const dx=x1-x0,dz=z1-z0,t=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-x0-dx*t,z-z0-dz*t)
}
const gap=(x,z)=>Math.min(...AVENUES.map(a=>along(x,z,a)-a[5]),...PARKS.map(([px,pz,r])=>Math.hypot(x-px,z-pz)-r))

const walls=[0xf1ece0,0xe8dcc4,0xdfe3e4,0xf4f1ea,0xd9c7ab,0xcfd6d2,0xe9cfb4,0xb9c4c9,0xead9d2],deco=[0xe7dfc8,0xcfdccb,0xe9d3bb,0xd6d9de,0xf0e6d2,0xd8c4b4]
const accents=[0xb5533a,0x3f6f7d,0x8a9a5b,0x5b5f6b,0xc58b4a,0x7c4f5a]

// Colours here are picked as seen; the wash takes them deeper.
export function deepen(g,power=1.75,gain=.93){const c=g.attributes.color.array;for(let i=0;i<c.length;i++)c[i]=gain*c[i]**power;return g}
function show(ctx,batch,name,{shadow=true,side=T.FrontSide}={}){
  const g=deepen(batch.geometry(true));g.computeBoundingSphere()
  const m=new T.Mesh(g,ctx.material({name,side}));m.name=name;m.castShadow=shadow;ctx.scene.add(m);return m
}
// Kept for the houses that can be gone into (casas.js): x, z, width, depth, turn.
const RESERVA=[...LUGARES.map(l=>[l.x,l.z,l.w,l.d,l.yaw]),[-44,162,36,17],[44,162,36,17],[0,212,60,18]]
export async function build(ctx,progress){
  ctx.chefes=[{id:'pequi',at:[-24,Y,103],raio:16}]
  const r=rng(1933),pick=a=>a[Math.floor(r()*a.length)]
  const cells=new Map(),cell=(x,z)=>{const k=Math.floor(x/180)+','+Math.floor(z/180);if(!cells.has(k))cells.set(k,{walls:new Batch(),trim:new Batch(),fino:new Batch(),signs:new Batch(),face:[]});return cells.get(k)}
  const land=new Batch(),low=ctx.low,lettering=sheet(ctx)
  trocar({BROOKLYN:'GOIÂNIA','NEW YORK':'GOIÁS',NYC:'GYN','N Y C':'G Y N',NY:'GO'})

  // --- The ground -----------------------------------------------------------
  land.quad([-3000,Y-.14,3000],[3000,Y-.14,3000],[3000,Y-.14,-3000],[-3000,Y-.14,-3000],{color:0x7d8a63,kind:'plain'})
  land.box(0,Y-.06,40,1160,.1,1160,{color:0x4a4b50,kind:'asphalt'})
  for(const [,x0,z0,x1,z1,w,mid] of AVENUES){
    const l=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(x1-x0,z1-z0)
    land.push((x0+x1)/2,Y,(z0+z1)/2,yaw)
    land.box(0,-.02,0,2*w,.05,l,{color:0x3d3e44,kind:'asphalt'})
    if(mid){land.box(0,.06,0,2*mid,.2,l-26,{color:0xc9c2b4,kind:'stone'});land.box(0,.12,0,2*mid-.8,.14,l-27,{color:0x5c8640,kind:'leaf'})}
    else for(let z=-l/2+10;z<l/2-10;z+=9)land.box(0,.008,z,.16,.012,4,{color:0xe8c04a,kind:'paint'})
    for(const s of [-1,1])for(let z=-l/2+8;z<l/2-8;z+=8)land.box(s*(mid+(w-mid)/2),.008,z,.13,.012,3.2,{color:0xe9e6dc,kind:'paint'})
    land.pop()
  }
  // Where people walk (game/brawl/walkers.js): the pavements, cut at the
  // corners, and round the squares.
  ctx.pavements={lines:[],squares:[[CIVIC[0],CIVIC[1],66],[0,-470,52]]}
  for(const a of AVENUES)for(const s of [-1,1]){
    const [,x0,z0,x1,z1,w]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,ox=x0-uz*s*(w+2.9),oz=z0+ux*s*(w+2.9)
    let from=null
    for(let t=0;t<=l+3;t+=3){
      const x=ox+ux*t,z=oz+uz*t,ok=t<=l&&gap(x,z)>2.2
      if(ok&&from===null)from=t
      if(!ok&&from!==null){if(t-from>14){
        const len=t-3-from;ctx.pavements.lines.push([ox+ux*from,oz+uz*from,ux,uz,len,s])
        // Paved, with a pale kerb and the joints between its slabs.
        land.push(ox+ux*(from+len/2)-uz*s*1.9,Y,oz+uz*(from+len/2)+ux*s*1.9,Math.atan2(ux,uz))
        land.box(0,-.02,0,9.2,.13,len+2,{color:0xb3aa9f,kind:'stone'}).box(0,-.03,0,9.6,.13,len+2.4,{color:0xf7f5ef,kind:'paint'})
        // The joints, and a red band by the wall.
        const guide={color:0xc49a4a,kind:'stone'},slab={color:0x857b70,kind:'stone'},L2=(len+2)/2
        const line=(x0,x1,z0,z1,c)=>land.quad([x0,.052,z1],[x1,.052,z1],[x1,.052,z0],[x0,.052,z0],c)
        for(let z=-L2;z<L2;z+=low?3:1.8)line(-4.6,4.6,z,z+.045,slab)
        for(const x of low?[-1.5,1.5]:[-2.8,-.95,.95,2.8])line(x-.022,x+.022,-L2,L2,slab)
        line(s>0?1.6:-1.82,s>0?1.82:-1.6,-L2,L2,guide)
        land.pop()
      }from=null}
    }
  }
  const disc=(x,z,R,h,style,seg=48)=>land.rod([x,Y-.1,z],[x,Y+h,z],R,style,seg)
  const stone={color:0xa89c8c,kind:'stone'},lawn={color:0x5f8a40,kind:'leaf'}

  // --- Trees: ipês in flower, mango trees, palms -----------------------------
  const flores=[],trees=[[],[],[],[]],tree=(kind,x,z,s=1)=>{trees[kind].push([x,Y+.1,z,s*(.85+.4*r()),r()*6.28]);if(kind<3)ctx.solid(x,Y+1.4,z,.5*s,2.8,.5*s,{r:.28*s,tag:'prop',grip:false,roof:false,camera:false})}
  for(const a of AVENUES){
    const [,x0,z0,x1,z1,w,mid]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l
    for(let t=18;t<l-14;t+=mid?(low?9.5:7.6):low?13:9.6){
      const x=x0+ux*t,z=z0+uz*t
      const other=AVENUES.some(b=>b!==a&&along(x,z,b)<b[5]+3)||PARKS.some(([px,pz,R])=>Math.hypot(x-px,z-pz)<R+1)
      if(other)continue
      if(mid){if(Math.round(t/7.6)%4===2)tree(3,x,z,.95);else tree(r()<.34?1:r()<.5?2:0,x+(r()-.5)*mid,z,.9+.3*r());if(!low||r()<.5){const [fx,fz]=[x+ux*3.4,z+uz*3.4];flores.push([fx,Y+.16,fz,1.05,r()*3,[0xe0567f,0xf2b81f,0xe2571c,0xf4f1e8,0x9a4fb0][Math.floor(r()*5)]])}}
      else for(const s of [-1,1])if(r()<.78)tree(r()<.24?1:r()<.3?2:0,x-uz*s*(w+1.7),z+ux*s*(w+1.7),.8)
    }
  }

  // --- The blocks -------------------------------------------------------------
  const PITCH=58,LOT=22
  // Every footprint so far, so that no two stand in each other.
  const rects=RESERVA.map(([x,z,w,d,yaw=0])=>({x,z,w,d,yaw}));ctx.planta=rects
  const free=(x,z,w,d,yaw,room=.6)=>{
    const c=Math.cos(yaw),s=Math.sin(yaw),R=Math.hypot(w,d)/2
    for(const r of rects){
      const dx=r.x-x,dz=r.z-z,Q=Math.hypot(r.w,r.d)/2;if(dx*dx+dz*dz>(R+Q+room)**2)continue
      const C=Math.cos(r.yaw),S=Math.sin(r.yaw);let apart=false
      for(const [ax,az] of [[c,-s],[s,c],[C,-S],[S,C]]){
        const mine=Math.abs(ax*c-az*s)*w/2+Math.abs(ax*s+az*c)*d/2,theirs=Math.abs(ax*C-az*S)*r.w/2+Math.abs(ax*S+az*C)*r.d/2
        if(Math.abs(dx*ax+dz*az)>mine+theirs+room){apart=true;break}
      }
      if(!apart)return false
    }
    return true
  }
  // What the mission needs left open (game/missao).
  const open=(x,z,R)=>[[20,-20],[-60,124],[60,124],[0,150],[9,84],[21.5,38]].every(([a,b])=>Math.hypot(x-a,z-b)>R)
  const put=(x,z,w,d,h,yaw,style,color,seed)=>{
    // A face carries its own metres, for the windows (facade below).
    const c=cell(x,z),b=c.walls,bay=[3.3,2.9,1.7][style]*(.92+.16*seed)
    b.push(x,Y,z,yaw)
    const col={color,kind:style===2?'zinc':'paint'}
    for(const [ax,az,bx,bz] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){
      const len=ax===bx?d:w,n=Math.max(1,Math.round(len/bay))
      b.quad([ax*w/2,0,az*d/2],[bx*w/2,0,bz*d/2],[bx*w/2,h,bz*d/2],[ax*w/2,h,az*d/2],col,[[0,0],[n,0],[n,h],[0,h]])
      for(let i=0;i<4;i++)c.face.push(style,seed,h,len)
    }
    b.pop()
    rects.push({x,z,w,d,yaw})
    c.trim.push(x,Y,z,yaw).box(0,h+.02,0,w,.06,d,{color:style===1?0xa89a88:0x8d8f92,kind:'tar'})
    ctx.solid(x,Y+h/2,z,w,h,d,{yaw})
    return c.trim
  }
  const crown=(t,w,d,h,color,tower,x,z,yaw=0)=>{
    if(x!=null){const c=Math.cos(yaw),s=Math.sin(yaw),X=w*.12,Z=-d*.1;ctx.solid(x+X*c+Z*s,Y+h+1.6,z-X*s+Z*c,w*.34,3.2,d*.3,{yaw})}
    // Parapet, lift house, the blue water tanks of every roof here.
    const rim={color,kind:'paint'}
    for(const s of [-1,1]){t.box(0,h+.5,s*(d/2-.12),w,1,.24,rim);t.box(s*(w/2-.12),h+.5,0,.24,1,d-.48,rim)}
    t.box(w*.12,h+1.6,-d*.1,w*.34,3.2,d*.3,rim)
    if(tower){t.box(w*.12,h+4.2,-d*.1,w*.2,2,d*.18,{color:0x9aa0a4,kind:'zinc'});t.rod([w*.12,h+5.2,-d*.1],[w*.12,h+13,-d*.1],.08,{color:0xc23b2e,kind:'iron'},5,.03)}
    else for(let i=0;i<2;i++)t.rod([-w*.25+i*2.4,h,d*.22],[-w*.25+i*2.4,h+1.5,d*.22],.95,{color:0x3f7fb8,kind:'paint'},12,.8)
  }
  // Gives the width and depth of its street floor.
  const block=(x,z,w,d,h,style,yaw=0)=>{
    let foot=[w,d]
    const seed=r(),color=pick(style===1?deco:walls),accent=pick(accents)
    if(style===1){
      // Art déco: a stepped crown, fins over the door, a streamlined band.
      const t=put(x,z,w,d,h,yaw,1,color,seed),k=.74,h2=h+3.4
      for(const y of [h-.5,h-1.3,4.2])t.box(0,y,0,w+.35,.28,d+.35,{color:accent,kind:'paint'})
      t.pop();put(x,z,w*k,d*k,h2,yaw,1,color,seed).pop();t.push(x,Y,z,yaw)
      for(let i=-1;i<=1;i++)for(const s of [-1,1])t.box(i*1.5,h*.5+2.6,s*(d/2+.22),.5,h+5.2-Math.abs(i)*1.6,.44,{color:0xf3ead6,kind:'paint'})
      t.pop();cell(x,z).trim.push(x,Y,z).rod([0,h2,0],[0,h2+6,0],.12,{color:0xd9d4c8,kind:'iron'},6,.03).pop()
    }else if(h>30){
      // A tower on its garage, with the balconies of the south side.
      const base=6.4+3.2*r();foot=[Math.min(LOT,w+5),Math.min(LOT,d+5)];const pt=put(x,z,Math.min(LOT*1.0,w+5),Math.min(LOT*1.0,d+5),base,yaw,2,0xc9c6bf,seed)
      pt.box(0,base+.5,0,Math.min(LOT,w+5),1,.2,{color:accent,kind:'paint'});pt.pop()
      const t=put(x,z,w,d,h,yaw,style,color,seed),front=r()<.5?1:-1
      if(style===0)for(let y=base+3.05;y<h-1.5;y+=3.05){
        for(const s of [front,-front]){
          t.box(0,y,s*(d/2+.8),w*.62,.16,1.6,{color:0xf2efe8,kind:'paint'})
          t.box(0,y+.62,s*(d/2+1.56),w*.62,1.0,.07,seed<.5?{color:0x8fb3bd,kind:'glass'}:{color:accent,kind:'paint'})
        }
      }
      ctx.solid(x,Y+(base+h)/2,z,w*.62,h-base,d+3.2,{yaw})
      for(const s of [-1,1])t.box(s*(w/2+.06),h/2,0,.14,h,d*.28,{color:accent,kind:'paint'})
      crown(t,w,d,h,color,h>70,x,z,yaw);t.pop()
    }else{const t=put(x,z,w,d,h,yaw,style,color,seed);crown(t,w,d,h,color,false,x,z,yaw);if(r()<.6)t.box(0,2.9,d/2+.8,w*.9,.14,1.6,{color:accent,kind:'cloth'});t.pop()}
    return foot
  }
  // Shops in shuffled turns, so none stands by its twin.
  const q2=rng(44),deck=[]
  const shop=()=>{if(!deck.length){for(let i=0;i<53;i++)deck.push(i);for(let i=52;i>0;i--){const j=Math.floor(q2()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}}return deck.pop()}
  let n=0
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)for(const a of [-1,1])for(const b of [-1,1]){
    const x=i*PITCH+a*(LOT/2+.6),z=20+j*PITCH+b*(LOT/2+.6)
    if(Math.abs(x)>535||z<-520||z>560)continue
    const room=Math.min(gap(x,z),gap(x-9,z-9),gap(x+9,z-9),gap(x-9,z+9),gap(x+9,z+9))
    if(room<4.5||!free(x,z,LOT,LOT,0,0))continue
    land.box(x,Y+.03,z,LOT+3.6,.2,LOT+3.6,{color:0xb9b0a2,kind:'stone'})
    const centre=z<60&&Math.abs(x)<300,lake=Math.hypot(x-VACA[0],z-VACA[1])<190,south=z>190,edge=Math.max(Math.abs(x)/535,Math.abs(z-20)/540)
    let h,style
    const q=r()
    if(lake){h=78+70*r();style=q<.7?0:2}
    else if(south){h=q<.42?48+66*r():9+14*r();style=q<.32?0:q<.42?2:r()<.4?1:0}
    else if(centre){h=q<.38?10+9*r():q<.86?20+24*r():46+22*r();style=q<.5?1:q<.9?0:2}
    else{h=q<.22?38+30*r():7+13*r();style=q<.3?0:r()<.4?1:0}
    h*=1.08-.3*edge
    const w=h>30?14+3*r():17+4*r(),d=h>30?13+3*r():17+4*r()
    if(!lake&&!centre&&r()<.07){for(let k=0;k<3;k++)tree(r()<.4?1:0,x-6+6*k,z+(r()-.5)*10);continue}
    const kind=h>30&&style===1?0:style,foot=block(x,z,w,d,h,kind);n++
    // Trees along the side streets too.
    for(const [fx,fz] of [[a,0],[0,b]])if(q2()<(low?.22:.5)){const o=(q2()-.5)*15,X=x+fx*(LOT/2+1.1)+(fx?0:o),Z=z+fz*(LOT/2+1.1)+(fx?o:0);if(gap(X,Z)>2.5)tree(q2()<.2?1:q2()<.2?2:0,X,Z,.55+.25*q2())}
    // The shops of its two street sides, each under its own painted front.
    for(const [fx,fz] of [[a,0],[0,b]]){
      const len=fx?foot[1]:foot[0],out=(fx?foot[0]:foot[1])/2+(kind===1?.52:.2),X=x+fx*out,Z=z+fz*out,road=gap(X+fx*5,Z+fz*5)<10
      const units=Math.max(2,Math.round(len/6.3)),W=len/units
      for(let k=0;k<units;k++){
        if(q2()>(road?.9:low?.3:.5))continue
        const o=(k-(units-1)/2)*W,wide=Math.min(W*.95,6.2)*(kind===1?.9:1),id=shop()
        const wx=x+fx*(fx?foot[0]:foot[1])/2+(fx?0:o),wz=z+fz*(fx?foot[0]:foot[1])/2+(fx?o:0),face=Math.atan2(fx,fz),deep=out-(fx?foot[0]:foot[1])/2
        if(road||!low&&q2()<.55)front(cell(x,z).fino,id,wx,Y+.13,wz,face,wide,deep-.02,q2()<(road?.42:.25))
        if(road&&q2()<(low?.22:.4))wares(cell(x,z).fino,Math.floor(q2()*4),wx+fx*(deep+.7),Y+.13,wz+fz*(deep+.7),face,q2)
        sign(cell(x,z).signs,id,X+(fx?0:o),Y+3.05+wide*.125,Z+(fx?o:0),Math.atan2(fx,fz),wide,road&&!low?.18:0)
      }
    }
  }
  // --- The avenues' own fronts --------------------------------------------------
  // Shoulder to shoulder along both pavements, squared to the avenue however
  // it runs, wherever the blocks leave room.
  const q3=rng(712),any=a=>a[Math.floor(q3()*a.length)]
  for(const a of AVENUES)for(const s of [-1,1]){
    const [,x0,z0,x1,z1,w]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,nx=-uz*s,nz=ux*s,yaw=Math.atan2(-nx,-nz)
    for(let t=8;t<l-8;){
      const W=10+7*q3();let done=false
      for(const D of [15,12,9]){
        const o=w+10+D/2,x=x0+ux*(t+W/2)+nx*o,z=z0+uz*(t+W/2)+nz*o
        if(Math.abs(x)>560||z<-545||z>585)break
        let room=1e9;for(const i of [-1,0,1])for(const j of [-1,1])room=Math.min(room,gap(x+ux*i*W/2+nx*j*D/2,z+uz*i*W/2+nz*j*D/2))
        if(room<8.6||!open(x,z,11)||!free(x,z,W,D,yaw,.25))continue
        const centre=z<60&&Math.abs(x)<300,q=q3(),tall=W>12&&D>11&&q<(z>190?.34:centre?.24:.14),h=tall?34+44*q3():q<.66?5.6+4*q3():11+13*q3(),kind=tall?0:q3()<(centre?.55:.25)?1:0
        land.push(x,Y,z,yaw).box(0,.03,0,W+.6,.2,D+1.4,{color:0xb9b0a2,kind:'stone'}).pop()
        block(x,z,tall?W-1.5:W-.3,tall?D-1.5:D,h,kind,yaw);n++
        const units=Math.max(1,Math.round(W/6)),deep=kind===1?.52:.2
        for(let k=0;k<units;k++){
          if(q3()<.08)continue
          const e=(k-(units-1)/2)*(W/units),fx=x+ux*e*1-nx*(D/2),fz=z+uz*e*1-nz*(D/2),wide=Math.min(W/units*.95,6.2)*(kind===1?.9:1),id=shop()
          front(cell(x,z).fino,id,fx,Y+.13,fz,yaw,wide,deep-.02,q3()<.45)
          if(q3()<(low?.2:.42))wares(cell(x,z).fino,Math.floor(q3()*4),fx-nx*(deep+.7),Y+.13,fz-nz*(deep+.7),yaw,q3)
          sign(cell(x,z).signs,id,fx-nx*deep,Y+3.05+wide*.125,fz-nz*deep,yaw,wide,low?0:.18)
        }
        done=true;break
      }
      t+=done?W+.35:3.5
    }
  }
  // --- Houses ---------------------------------------------------------------------
  // Low ones under red tiles, each behind its wall and gate, in what is left.
  const tile=[0xb5532f,0xa8492a,0xc0603a,0x9c4a33],wallc=[0xf1ead8,0xf3d9a4,0xbfd8d0,0xf0c0a0,0xe4e4dc,0xd9c3e0,0xcfe0b4,0xf5efe2]
  const casa=(x,z,W,D,yaw)=>{
    const t=cell(x,z).trim,c={color:any(wallc),kind:'paint'},roof={color:any(tile),kind:'stone'},white={color:0xf6f2e8,kind:'paint'},wood={color:any([0x6b4226,0x3f5f7a,0x4d6b4a,0x8a5a33]),kind:'wood'},h=3.3+.3*q3(),w=W-1.8,d=D*.62,z0=-D/2+d/2+.3
    rects.push({x,z,w:W,d:D,yaw});t.push(x,Y+.1,z,yaw)
    t.box(0,h/2,z0,w,h,d,c)
    // A hipped roof with wide eaves.
    const e=.7,a=w/2+e,b=d/2+e,rh=1.5+.5*q3(),r0=Math.max(.4,a-b),y=h-.02,A=[-a,y,z0+b],B=[a,y,z0+b],C=[a,y,z0-b],E=[-a,y,z0-b],P=[-r0,y+rh,z0],Q=[r0,y+rh,z0]
    t.quad(A,B,Q,P,roof).quad(C,E,P,Q,roof).tri(B,C,Q,roof).tri(E,A,P,roof).quad(E,C,B,A,white)
    t.box(0,y+rh+.05,z0,2*r0+.2,.16,.26,{color:0x8c3f26,kind:'stone'})
    const fz=z0+d/2;t.box(-w*.22,1.05,fz+.03,.95,2.1,.08,wood)
    for(const X of [w*.2,-w*.42]){t.box(X,1.75,fz+.02,1.35,1.1,.06,{color:0x35515e,kind:'glass'}).box(X,1.12,fz+.08,1.6,.1,.18,white);for(let k=-2;k<=2;k++)t.box(X+k*.27,1.75,fz+.09,.03,1.1,.03,white)}
    // The front yard: grass, a path, a shrub or two, the wall, the gate.
    const f=D/2;t.box(0,.06,(fz+f)/2,W-.3,.1,f-fz-.1,{color:0x5f8a40,kind:'leaf'}).box(-w*.22,.1,(fz+f)/2,1.1,.08,f-fz,{color:0xb8ab98,kind:'stone'})
    const m={color:q3()<.5?c.color:0xefe8da,kind:'paint'},gx=-w*.22,hy=1.5+.7*q3()
    for(const [p,q] of [[-W/2,gx-.75],[gx+.75,W/2-3]])if(q-p>.3)t.box((p+q)/2,hy/2,f,q-p,hy,.18,m).box((p+q)/2,hy+.04,f,q-p+.08,.09,.28,roof)
    for(const s of [-1,1])t.box(s*W/2,hy/2,0,.18,hy,D,m)
    t.box(0,hy/2,-f,W,hy,.18,m)
    const iron={color:any([0x24262b,0xf1efe8,0x5a3a26]),kind:'iron'};for(let k=0;k<9;k++)t.box(W/2-2.85+k*.34,hy/2,f,.05,hy,.05,iron);t.box(W/2-1.5,hy-.1,f,2.9,.07,.06,iron).box(W/2-1.5,.2,f,2.9,.07,.06,iron)
    for(let k=0;k<4;k++)t.box(gx-.55+k*.36,.9,f,.05,1.8,.05,iron)
    t.rod([w*.3,h,z0-d*.2],[w*.3,h+1.9,z0-d*.2],.55,{color:0x3f7fb8,kind:'paint'},10,.5)
    for(let k=0;k<2;k++)t.sphere(W/2-.9-k*1.6,.55,f-1.2-k*.4,.6,.5,.6,{color:any([0x4f7f35,0xd84f88,0x6f9d44,0xe2571c]),kind:'leaf'},7,5)
    t.pop()
    const cc=Math.cos(yaw),ss=Math.sin(yaw),at=(X,Z)=>[x+X*cc+Z*ss,z-X*ss+Z*cc]
    let p=at(0,z0);ctx.solid(p[0],Y+.1+h/2,p[1],w,h,d,{yaw});ctx.solid(p[0],Y+.1+h+rh*.35,p[1],w*.7,rh*.7,d*.5,{yaw,grip:false})
    for(const [X,Z,ww,dd] of [[(-W/2+gx-.75)/2,f,gx-.75+W/2,.2],[(gx+.75+W/2-3)/2,f,W/2-3-gx-.75,.2],[-W/2,0,.2,D],[W/2,0,.2,D],[0,-f,W,.2]])if(ww>.15){p=at(X,Z);ctx.solid(p[0],Y+hy/2,p[1],ww,hy,dd,{yaw,tag:'prop',grip:false})}
    p=at(W/2-1.5,f);ctx.solid(p[0],Y+hy/2,p[1],2.9,hy,.12,{yaw,tag:'prop',grip:false,camera:false})
    if(q3()<.6){p=at(W/2-1.2,-f+1.2);if(gap(...p)>2)tree(q3()<.4?1:q3()<.5?2:0,p[0],p[1],.6)}
  }
  // A tower's walls between two heights, with the same windows as the rest.
  const facade=({x,z,yaw},w,d,y0,y1,color,seed)=>{
    const c=cell(x,z),b=c.walls,bay=3.3*(.92+.16*seed);b.push(x,Y+.1,z,yaw)
    for(const [ax,az,bx,bz] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){const len=ax===bx?d:w,k=Math.max(1,Math.round(len/bay));b.quad([ax*w/2,y0,az*d/2],[bx*w/2,y0,bz*d/2],[bx*w/2,y1,bz*d/2],[ax*w/2,y1,az*d/2],{color,kind:'paint'},[[0,y0],[k,y0],[k,y1],[0,y1]]);for(let i=0;i<4;i++)c.face.push(0,seed,y1,len)}
    b.pop()
  }
  for(const l of LUGARES)land.push(l.x,Y,l.z,l.yaw).box(0,.02,0,l.w+1.2,.16,l.d+1.2,{color:0xb9b0a2,kind:'stone'}).pop()
  casas(ctx,{cell,sign,facade})
  let homes=0
  for(let x=-548;x<=548;x+=6)for(let z=-530;z<=574;z+=6){
    // The lanes between the blocks stay lanes.
    const mx=((x%PITCH)+PITCH)%PITCH,mz=(((z-20)%PITCH)+PITCH)%PITCH
    const W=10.5+2.5*q3(),D=13
    if(mx>PITCH/2-6.4-W/2+5&&mx<PITCH/2+6.4+W/2-5||mz>PITCH/2-6.4-D/2+5&&mz<PITCH/2+6.4+D/2-5)continue
    const yaw=[0,Math.PI,Math.PI/2,-Math.PI/2][Math.floor(q3()*4)],[ww,dd]=Math.abs(Math.sin(yaw))>.5?[D,W]:[W,D]
    let room=1e9;for(const i of [-1,1])for(const j of [-1,1])room=Math.min(room,gap(x+i*ww/2,z+j*dd/2));room=Math.min(room,gap(x,z))
    if(room<10||!open(x,z,12)||!free(x,z,W,D,yaw,.5))continue
    casa(x,z,W,D,yaw);homes++
  }
  ctx.contagem={blocos:n,casas:homes}
  await progress?.(.35)

  // --- Praça Cívica --------------------------------------------------------------
  const [cx,cz,cr]=CIVIC,L=cell(cx,cz).trim
  disc(cx,cz,cr-6,.06,stone);disc(cx,cz,cr-10,.10,{color:0xb8a48c,kind:'stone'});for(let k=0;k<3;k++)disc(cx,cz,34-9*k,.12+.02*k,{color:k%2?0xb8a48c:0x9a5c48,kind:'stone'},64)
  for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8,x=cx+42*Math.cos(a),z=cz+42*Math.sin(a);if(Math.abs(x-cx)<17&&z<cz)continue;disc(x,z,11,.24,lawn,24);tree(k%2?1:2,x,z,1.3);tree(0,x+5,z+3,.8)}
  // Monumento às Três Raças: three figures raising a shaft of granite.
  const granite={color:0x8f8a86,kind:'stone'},bronze={color:0x4c5a48,kind:'iron'}
  L.rod([cx,Y,cz],[cx,Y+.9,cz],6,granite,8).rod([cx,Y+.9,cz],[cx,Y+1.7,cz],4.2,granite,8)
  L.push(cx,Y+1.7,cz).beam([0,2.2,0],[1.4,13.4,0],1.5,1.5,{color:0x6d6663,kind:'stone'}).pop()
  for(let k=0;k<3;k++){
    const a=k*2.094+.5
    L.push(cx+2.3*Math.cos(a),Y+1.7,cz+2.3*Math.sin(a),-a-Math.PI/2)
    L.rod([-.3,0,-.5],[-.2,1.7,0],.2,bronze,7,.24).rod([.35,0,.35],[.2,1.7,0],.2,bronze,7,.24).rod([0,1.6,0],[0,3.0,.45],.36,bronze,8,.42).sphere(0,3.55,.55,.26,.32,.27,bronze,8,6)
    L.rod([-.42,2.9,.4],[-.3,4.1,1.3],.13,bronze,6,.1).rod([.42,2.9,.4],[.3,4.3,1.3],.13,bronze,6,.1).pop()
  }
  ctx.solid(cx,Y+.85,cz,8.4,1.7,8.4,{r:4.2,tag:'prop',grip:false});ctx.solid(cx+.7,Y+8,cz,2,13,2,{tag:'prop',grip:false})
  // Palácio das Esmeraldas, green and low, and the state's tall one behind it.
  const green={color:0x7fae8c,kind:'paint'},cream={color:0xf1ead6,kind:'paint'}
  const palace=(x,z,w,d,h,color,style=1)=>{const t=put(x,z,w,d,h,0,style,color,.4);for(const y of [h-.4,h-1.2])t.box(0,y,0,w+.5,.3,d+.5,cream);return t}
  let t=palace(-44,cz+38,34,15,10.5,0x8fbd9b);for(let i=-4;i<=4;i++)t.box(i*2.1,4.6,-7.9,.55,9.2,.8,cream);t.box(0,9.4,-8.2,20,.6,1.6,cream).pop()
  t=palace(44,cz+38,34,15,10.5,0xe6d3b4);for(let i=-3;i<=3;i++)t.box(i*2.7,4.6,-7.9,.6,9.2,.8,cream);t.pop()
  t=palace(0,cz+88,58,15,46,0xe9ebea,0);for(let i=-9;i<=9;i++)t.box(i*3.1,24,-7.8,.35,44,.7,{color:0xffffff,kind:'paint'});t.box(0,3,-10,30,.6,6,cream);crown(t,58,15,46,0xe9ebea,true,0,cz+88);t.pop()
  // The bandstand.
  L.rod([cx,Y,cz-40],[cx,Y+1,cz-40],5,cream,8);for(let k=0;k<8;k++){const a=k*.785;L.rod([cx+4*Math.cos(a),Y+1,cz-40+4*Math.sin(a)],[cx+4*Math.cos(a),Y+4.4,cz-40+4*Math.sin(a)],.2,cream,8)}
  L.rod([cx,Y+4.4,cz-40],[cx,Y+5,cz-40],5.2,green,16).rod([cx,Y+5,cz-40],[cx,Y+6.2,cz-40],3.4,cream,16,.4)
  ctx.solid(cx,Y+.5,cz-40,10,1,10,{r:5,tag:'prop',grip:false});ctx.solid(cx,Y+4.9,cz-40,10,1.1,10,{r:5,tag:'prop',grip:false})

  // --- Avenida Goiás: the clock tower --------------------------------------------
  {const z=26,c=cell(0,z).trim;c.push(0,Y,z);c.box(0,.8,0,5.4,1.6,5.4,granite).box(0,7.5,0,2.6,13,2.6,cream)
   for(const s of [-1,1]){c.box(s*1.45,6.6,0,.5,11.4,1.2,green).box(0,6.6,s*1.45,1.2,11.4,.5,green)}
   c.box(0,14.6,0,3.6,2.8,3.6,cream).box(0,16.3,0,2.8,.6,2.8,green).box(0,17,0,1.8,.9,1.8,cream).rod([0,17.4,0],[0,20,0],.12,bronze,6,.03)
   for(const [x,zz,yaw] of [[0,1.83,0],[0,-1.83,Math.PI],[1.83,0,Math.PI/2],[-1.83,0,-Math.PI/2]]){c.push(x,14.6,zz,yaw).rod([0,0,-.02],[0,0,.06],1.1,{color:0xfaf6ea,kind:'paint',glow:.25},24).beam([0,-.1,.09],[0,.75,.09],.09,.04,{color:0x1d1a20}).beam([-.08,0,.09],[.52,.28,.09],.11,.04,{color:0x1d1a20});for(let k=0;k<12;k++){const a=k*Math.PI/6;c.box(.92*Math.sin(a),.92*Math.cos(a),.08,.07,.13,.03,{color:0x1d1a20},0)}c.pop()}
   c.pop();ctx.solid(0,Y+8.7,z,3.4,17.4,3.4,{});ctx.solid(0,Y+.8,z,5.4,1.6,5.4,{tag:'prop',grip:false})}

  // --- Teatro Goiânia: a ship of a building at its corner --------------------------
  {const [x,z]=[-198,-122];t=palace(x,z,26,24,11,0xf0ead9);t.rod([13,0,0],[13,11,0],9,cream,32).rod([13,11,0],[13,14,0],6.4,cream,32)
   for(const y of [3.6,7.2,10.4])t.rod([13,y,0],[13,y+.3,0],9.25,{color:0x3f6f7d,kind:'paint'},32);for(let k=-3;k<=3;k++){const a=k*.36;t.box(13+9.05*Math.cos(a),5.4,9.05*Math.sin(a),.2,2.6,1.7,{color:0x2c3f4a,kind:'glass'},-a)}
   t.pop();ctx.solid(x+13,Y+5.5,z,18,11,18,{r:9})}
  // --- The old railway station at the end of Goiás ----------------------------------
  {const z=-470;disc(0,z,56,.08,stone);t=palace(0,z,46,14,9,0xe9cda6);t.box(0,9,0,9,18,9,{color:0xe9cda6,kind:'paint'}).box(0,18.4,0,9.6,.8,9.6,cream).box(0,20.4,0,6.6,3.6,6.6,{color:0xe9cda6,kind:'paint'}).box(0,22.6,0,7.1,.6,7.1,cream)
   t.rod([0,20.5,3.3],[0,20.5,3.45],1.3,{color:0xfaf6ea,kind:'paint',glow:.25},24);for(let i=-3;i<=3;i++)t.box(i*1.1,8.5,4.6,.35,17,.4,cream)
   t.box(0,4.4,-12,60,.4,8,{color:0x9b4a33,kind:'zinc'});for(let i=-4;i<=4;i++)t.rod([i*7,0,-14],[i*7,4.4,-14],.18,{color:0x4a5b50,kind:'iron'},8);t.pop()
   // The old engine, on show.
   const m=cell(22,z+22).trim;m.push(24,Y,z+24,.3);const black={color:0x25262b,kind:'iron'},red={color:0xa83226,kind:'paint'};m.rod([0,1.9,-3.6],[0,1.9,2.6],.95,black,16).box(0,2.4,3.7,2.4,2.8,2.4,black).box(0,3.9,3.7,2.8,.2,2.9,red).rod([0,2.7,-2.9],[0,4.2,-2.9],.28,black,10,.42).rod([0,2.7,-.6],[0,3.4,-.6],.36,{color:0xc99a3c,kind:'iron'},10);for(const s of [-1,1])for(let i=0;i<4;i++)m.rod([s*.95,.75,-2.8+i*1.7],[s*1.15,.75,-2.8+i*1.7],.72,red,16);m.box(0,.9,0,1.9,.4,8.6,red).pop();ctx.solid(24,Y+1.8,z+24,2.8,3.6,9,{yaw:.3,tag:'prop'})}

  // --- Bosque dos Buritis: the lake, its jet, and the palms ----------------------------
  const lake=(x,z,R,jet)=>{disc(x,z,R,.10,lawn,64);disc(x,z,R*.52,.16,stone,56);water.rod([x,Y+.1,z],[x,Y+.2,z],R*.52-.8,{color:0x3f8496,kind:'plain'},56);jets.push([x,z,jet])}
  const water=new Batch(),jets=[]
  lake(...BURITIS,36);lake(...VACA,14)
  for(const [px,pz,R] of [BURITIS,VACA])for(let k=0;k<52;k++){const a=r()*6.283,q=R*(.6+.36*r());tree(px<0&&k%2?3:r()<.2?1:r()<.3?2:0,px+q*Math.cos(a),pz+q*Math.sin(a),px<0?1.15:.9)}
  // --- Viaduto Latif Sebba: the red arch and its cables over Avenida 85 -------------------
  {const [x,z,R]=SEBBA,c=cell(x,z).trim,red={color:0xc23a2c,kind:'paint'},wire={color:0xe8e4da,kind:'iron'},p=[]
   disc(x,z,R-13,.12,lawn,40)
   for(let i=0;i<=20;i++){const a=Math.PI*i/20;p.push([x-26*Math.cos(a),Y+46*Math.sin(a),z+4*Math.sin(a*2)])}
   for(let i=0;i<20;i++){c.beam(p[i],p[i+1],2.1,2.1,red);if(i>1&&i<18)c.rod(p[i],[x+(i-10)*1.3,Y+.2,z],.06,wire,4)
    const mx=(p[i][0]+p[i+1][0])/2,my=(p[i][1]+p[i+1][1])/2;ctx.solid(mx,my,z,Math.abs(p[i][0]-p[i+1][0])+1.6,Math.abs(p[i][1]-p[i+1][1])+1.6,2.4,{tag:'bridge',camera:false})}}
  // --- Out past the map: low roofs, towers in the haze, the Morro do Mendanha -----------
  const far=new Batch(),longe=new Batch(),janelas=[]
  for(let i=0;i<520;i++){
    const a=r()*6.283,q=720+1500*r()**1.4,x=q*Math.cos(a),z=40+q*Math.sin(a),tall=r()<.2,h=tall?30+80*r():5+12*r(),w=tall?16:24+30*r()
    const d=w*(.7+.6*r()),cor=tall?pick(walls):pick([0xb9a08a,0xc7b49c,0xa9654a,0xd2c7b4])
    if(!tall){far.box(x,Y+h/2,z,w,h,d,{color:cor,kind:'paint'});continue}
    const semente=r();longe.push(x,Y,z,r()*3)
    for(const [ax,az,bx,bz] of [[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]]){const l=ax===bx?d:w,k=Math.max(1,Math.round(l/3.3));longe.quad([ax*w/2,0,az*d/2],[bx*w/2,0,bz*d/2],[bx*w/2,h,bz*d/2],[ax*w/2,h,az*d/2],{color:cor,kind:'paint'},[[0,0],[k,0],[k,h],[0,h]]);for(let i=0;i<4;i++)janelas.push(0,semente,h,l)}
    longe.pop();far.box(x,Y+h+1.4,z,w*.4,2.8,w*.3,{color:cor,kind:'paint'})
  }
  const hill=(x,z,R,h)=>{for(let k=0;k<7;k++)far.rod([x,Y-1+h*k/7,z],[x,Y+h*(k+1)/7,z],R*(1-k/7.6),{color:[0x5d7a3e,0x64823f,0x6c8944][k%3],kind:'leaf'},26,R*(1-(k+1)/7.6),true)}
  hill(-1250,-330,430,130);hill(-1650,60,380,90);hill(1700,-700,520,80);hill(900,1500,480,60)
  for(let k=0;k<4;k++)far.rod([-1290+k*34,Y+100,-330+k*9],[-1290+k*34,Y+190-k*12,-330+k*9],3,{color:k%2?0xe8e4da:0xc23a2c,kind:'iron'},5,.5)
  await progress?.(.5)

  // --- The street's own things: posts and wires, plates, pit dogs ------------------------
  const street=new Batch(),plaques=new Batch()
  lamplight(ctx,wires(ctx,street,{Y,gap,r:q2}),Y);corners(ctx,street,plaques,{Y,parks:PARKS.map(([x,z,R])=>[x,z,R-4]),ground:land})
  for(const [a,id,colour] of [[-2.5,PIT,0xd8302a],[-.62,PIT,0xe8a01f],[-2.02,NEWS,0x1f6f4a],[-1.12,NEWS,0x2a5fa8]]){const x=cx+57*Math.cos(a),z=cz+57*Math.sin(a);pitdog(ctx,street,plaques,x,Y+.06,z,Math.atan2(-Math.cos(a),-Math.sin(a)),id,colour)}
  pitdog(ctx,street,plaques,-34,Y+.08,-436,.5);pitdog(ctx,street,plaques,34,Y+.08,-436,-.5,PIT,0x2f8f55)
  let stop=0;const stops=[]
  for(const [x,z,ux,uz,l,s] of ctx.pavements.lines)if(l>70){const t=l*(.3+.3*q2()),X=x+ux*t+uz*s*1.1,Z=z+uz*t-ux*s*1.1;stops.push([X,Z,Math.atan2(uz*s,-ux*s)]);shelter(ctx,street,plaques,stop++*9%53,X,Y+.1,Z,Math.atan2(uz*s,-ux*s))}
  for(const [x,z,ux,uz,l,s] of ctx.pavements.lines)if(l>60&&q2()<.6){const t=12+q2()*(l-24);orelhao(ctx,street,x+ux*t+uz*s*1.7,Y+.1,z+uz*t-ux*s*1.7,Math.atan2(-uz*s,ux*s))}
  show(ctx,street,'Posts and wires',{side:T.DoubleSide})

  // --- Everything to the scene -------------------------------------------------------------
  const facing=facades(ctx)
  const paper=ctx.material({name:'Letreiros',map:await lettering,side:T.FrontSide,alphaTest:0})
  // Lit from inside after dark.
  if(!paper.fragmentShader.includes('float glow=vSurface.y;'))throw Error('The wash changed: glow')
  paper.fragmentShader=paper.fragmentShader.replace('float glow=vSurface.y;','float glow=vSurface.y*(1.+3.6*night);')
  const signed=batch=>{if(!batch.indexCount)return;const g=batch.geometry(true);g.computeBoundingSphere();const m=new T.Mesh(g,paper);m.name='Letreiros';m.castShadow=false;ctx.scene.add(m)}
  signed(plaques)
  {const g=deepen(longe.geometry(true));g.setAttribute('place',new T.BufferAttribute(new Float32Array(janelas),4));g.computeBoundingSphere();const m=new T.Mesh(g,facing);m.name='Horizon towers';m.castShadow=false;ctx.scene.add(m)}
  const finos=[];ctx.tick(()=>{const e=ctx.camera?.position;if(e)for(const [m,c,R] of finos)m.visible=c.distanceToSquared(e)<R*R})
  for(const c of cells.values()){
    signed(c.signs)
    if(c.face.length){
      const g=deepen(c.walls.geometry(true));g.setAttribute('place',new T.BufferAttribute(new Float32Array(c.face),4));g.computeBoundingSphere()
      const m=new T.Mesh(g,facing);m.name='Goiânia walls';m.castShadow=m.receiveShadow=true;ctx.scene.add(m)
    }
    if(c.trim.indexCount)show(ctx,c.trim,'Goiânia trim',{side:T.DoubleSide})
    // Shop fronts, goods and furniture, only from as near as they can be made out.
    if(c.fino.indexCount){const m=show(ctx,c.fino,'Goiânia detail',{side:T.DoubleSide}),s=m.geometry.boundingSphere;finos.push([m,s.center,s.radius+(low?95:210)])}
  }
  show(ctx,land,'Goiânia ground',{shadow:false});show(ctx,far,'Horizon',{shadow:false});show(ctx,water,'Lakes',{shadow:false})
  // Where grass stands, and how high the ground is there.
  const meios=AVENUES.filter(a=>a[6]).map(([,x0,z0,x1,z1,,mid])=>{const l=Math.hypot(x1-x0,z1-z0);return {x0,z0,l,mid:mid-.65,ux:(x1-x0)/l,uz:(z1-z0)/l}}),canteiros=[]
  for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8,x=cx+42*Math.cos(a),z=cz+42*Math.sin(a);if(!(Math.abs(x-cx)<17&&z<cz))canteiros.push([x,z,10.6,.24])}
  for(const [x,z,R] of [BURITIS,VACA])canteiros.push([x,z,R-.5,.10,R*.52+.5]);canteiros.push([SEBBA[0],SEBBA[1],SEBBA[2]-13.4,.12])
  const gramado=(x,z)=>{
    for(const [a,b,R,h,dentro=0] of canteiros){const d=(x-a)**2+(z-b)**2;if(d<R*R&&d>dentro*dentro)return Y+h}
    for(const m of meios){const dx=x-m.x0,dz=z-m.z0,t=dx*m.ux+dz*m.uz;if(t>14&&t<m.l-14&&Math.abs(dx*m.uz-dz*m.ux)<m.mid)return Y+.19}
    return null
  }
  plantar(ctx,trees,{low,gramado,flores})
  spray(ctx,jets)
  await progress?.(.75)
  cars(ctx,AVENUES,PARKS,r)
  lagos(ctx,[BURITIS,VACA].map(([x,z,R])=>[x,z,R*.52-.8]))
  {const antes=ctx.movers;ctx.movers=(t,o)=>{const l=antes?antes(t,o):[],m=ctx.pedalinhos(t,o);return m.length?l.concat(m):l}}
  // Those who walk are walkers.js's, in the clothes of the other city's.
  ctx.mapBlocks={near:()=>[]};ctx.sidewalkGuests=[];ctx.crowdTiers=low=>low?[5,14,30]:[8,26,64]
  sidewalk(ctx)
  // Never waited for: they are there when they come.
  parados(ctx,{stops,lines:ctx.pavements.lines,Y:Y+.1,low}).catch(e=>console.warn('Gente',e))
  return {bounds:[-540,-520,540,580],near:[-150,-60,150,240],top:150,sun:[38],
    start:{position:[21.5,Y+.05,38],yaw:.42,look:.42},
    portal:{at:[22,Y,cz-14],yaw:.5,tone:[.45,1.5,.3],beam:140,label:'Portal para MANHATTAN',near:18},
    ready(door){door.add({at:[-24,Y,cz-10],yaw:-.5,tone:[1.5,.35,.95],beam:140,label:'Portal da ARENA: entre para lutar',near:18,go:()=>travelTo('bistro')});door.add({at:[0,Y,cz-24],yaw:0,tone:[2,.42,.42],beam:140,label:'Portal para SHIBUYA, no Japão',near:13,go:()=>travelTo('shibuya')})}}
}

// Windows, balconies' shade and shop fronts, by the metre, on plain walls.
function facades(ctx){
  const m=ctx.material({name:'Goiânia façades',side:T.FrontSide,bendDecl:'attribute vec4 place;flat out vec4 vFace;',bend:'vFace=place;'})
  const change=(a,b)=>{if(!m.fragmentShader.includes(a))throw Error('The wash changed: '+a);m.fragmentShader=m.fragmentShader.replace(a,b)}
  m.fragmentShader=`flat in vec4 vFace;
float dice(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float band(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
`+m.fragmentShader
  change('vec3 base=vTint;',`vec3 base=vTint;float pane=0.,lamp=0.;
  {vec2 q=vCard;float H=3.05,style=vFace.x,seed=vFace.y,top=vFace.z;
   vec2 id=vec2(floor(q.x),floor(q.y/H)),f=vec2(fract(q.x),fract(q.y/H)),w=max(vec2(.002),fwidth(vec2(q.x,q.y/H)));
   float far=clamp(max(w.x,w.y)*1.6-.25,0.,1.);w=min(w,vec2(.3));
   float rnd=dice(id+seed*91.);vec3 glass=mix(vec3(.05,.10,.15),vec3(.20,.31,.38),dice(id*1.7+seed*13.)*.7+.3*f.y);
   if(q.y<H*1.25){
     // The street floor: shutters and glass; the signs are letreiros.js's.
     float shop=band(f.x,.07,.93,w.x)*band(q.y,.2,2.75,.05);
     vec3 door=rnd<.45?mix(vec3(.55,.57,.6),vec3(.4,.42,.46),step(.5,fract(q.y*6.))):glass*1.3;
     base=mix(base,door,shop*.92);pane=shop*step(.45,rnd);
     lamp=pane*step(.6,rnd);
   }else if(q.y<top-.9){
     float open=0.;
     if(style<.5){float wide=step(.5,fract(id.x*.5+floor(seed*2.)*.5));open=mix(band(f.x,.26,.74,w.x)*band(f.y,.34,.80,w.y),band(f.x,.08,.92,w.x)*band(f.y,.10,.86,w.y),wide);
       base*=1.-.10*band(f.y,.0,.05,w.y);}
     else if(style<1.5){open=band(f.x,.20,.80,w.x)*band(f.y,.28,.84,w.y);float bar=1.-.55*band(abs(f.x-.5),-.1,.025,w.x)*(1.-far);glass*=bar;
       base*=1.-.16*band(f.x,.0,.09,w.x);base=mix(base,base*vec3(1.12,1.08,1.),band(f.y,.86,.98,w.y));}
     else{open=band(f.x,.05,.95,w.x)*band(f.y,.07,.95,w.y);glass=mix(glass,vec3(.18,.34,.42)*(.7+.6*seed),.55);}
     // Air conditioners under some of the windows.
     if(style<1.5)base=mix(base,vec3(.80,.80,.77)*(.82+.18*step(.5,fract(f.y*60.))),band(f.x,.34,.66,w.x)*band(f.y,.10,.24,w.y)*step(.74,dice(id*3.1+seed*7.))*(1.-far));
     // From far off, the average of wall and window.
     open=mix(open,style<.5?.34:style<1.5?.32:.78,far);
     base=mix(base,glass,open*.94);pane=open;lamp=open*step(.58,rnd);
   }}`)
  change('float glow=vSurface.y;','float glow=max(vSurface.y,lamp*night*.95);base=mix(base,mix(vec3(1.,.72,.38),vec3(.75,.88,1.),step(.86,dice(floor(vCard)))),lamp*night*.9);')
  change('float glass=k==8?1.:0.;','float glass=max(k==8?1.:0.,pane*.42);')
  return m
}

// The lakes' jets.
function spray(ctx,jets){
  const PER=90,geo=new T.PlaneGeometry(1,1),mesh=new T.InstancedMesh(geo,new T.ShaderMaterial({name:'Jet',transparent:true,depthWrite:false,uniforms:{time:ctx.u.time},
    vertexShader:'attribute vec4 drop;uniform float time;varying vec2 q;varying float a;void main(){q=uv*2.-1.;float u=fract(drop.x+time*drop.y),h=4.*u*(1.-u);vec3 c=vec3(instanceMatrix[3])+vec3(cos(drop.z)*u*drop.w*.13,h*drop.w,sin(drop.z)*u*drop.w*.13);a=(1.-u)*.75+.1;vec4 v=viewMatrix*vec4(c,1.);v.xy+=q*(.35+1.5*u)*(.5+drop.w*.022);gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying vec2 q;varying float a;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(.88,.95,1.,(1.-r)*a*.5);}'}),PER*jets.length),d=new Float32Array(4*PER*jets.length),m=new T.Matrix4()
  jets.forEach(([x,z,h],j)=>{for(let i=0;i<PER;i++){const n=j*PER+i;mesh.setMatrixAt(n,m.makeTranslation(x,STREET+.2,z));d.set([Math.random(),.24+.05*Math.random(),Math.random()*6.283,h*(.75+.3*Math.random())],4*n)}})
  geo.setAttribute('drop',new T.InstancedBufferAttribute(d,4));mesh.name='Jets';mesh.frustumCulled=false;mesh.renderOrder=2;ctx.scene.add(mesh)
}
