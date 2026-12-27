// Painted on the blank sides of buildings, as all over Goiânia: the family,
// the ipê, the macaw, the pequi, the viola. Each goes where a wall stands well
// clear of its neighbour's roof, and none by its twin.
import * as T from 'three'
import {MEDIO,DECO,CASA,TORRE,VIDRO,GALPAO} from './lotes.js'

const QUANTOS=8
export function murais(ctx,{Y,lista}){
  const LADO=40,grade=new Map(),chave=(x,z)=>Math.floor(x/LADO)+','+Math.floor(z/LADO);for(const l of lista){const k=chave(l.x,l.z);if(!grade.has(k))grade.set(k,[]);grade.get(k).push(l)}
  // How high whatever stands at a point is.
  const alto=(x,z,eu)=>{let h=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of grade.get(chave(x+i*LADO,z+j*LADO))??[]){if(o===eu)continue;const X=x-o.x,Z=z-o.z,c=Math.cos(o.yaw),s=Math.sin(o.yaw);if(Math.abs(X*c-Z*s)<o.w/2+.3&&Math.abs(X*s+Z*c)<o.p/2+.3)h=Math.max(h,o.t===CASA?o.h+2:o.t===GALPAO?o.cume??o.h:o.h)}return h}
  const cand=[]
  for(const l of lista){
    if(l.t!==MEDIO&&!(l.t===DECO&&l.h>13)||!l.cego||l.p<11)continue
    for(const s of [1,-1]){
      if(l.lados&(s>0?1:2))continue
      const c=Math.cos(l.yaw),n=Math.sin(l.yaw);let viz=0;for(const b of [-.3,0,.3]){const a=s*(l.w/2+2.6),q=b*l.p;viz=Math.max(viz,alto(l.x+a*c+q*n,l.z-a*n+q*c,l))}
      const livre=l.h-viz-1.3;if(livre<8.5)continue
      const H=Math.min(livre,(l.p-1.6)*1.5,27);cand.push({l,s,H,W:H/1.5,nota:H*(1.4-.4*Math.min(1,Math.hypot(l.x,(l.z+300)*.7)/700))*(l.eixo?1.25:1)})
    }
  }
  cand.sort((a,b)=>b.nota-a.nota);const feitos=[],pos=[],nor=[],uv=[],col=[],sur=[],idx=[],quantos=ctx.low?20:34
  for(const q of cand){
    if(feitos.length>=quantos)break
    if(feitos.some(o=>Math.hypot(o.l.x-q.l.x,o.l.z-q.l.z)<82))continue
    // The first are the family's; no two of a kind within sight.
    let m=feitos.length%QUANTOS;for(let k=0;k<QUANTOS&&feitos.some(o=>o.m===m&&Math.hypot(o.l.x-q.l.x,o.l.z-q.l.z)<330);k++)m=(m+3)%QUANTOS
    q.m=m;feitos.push(q);const {l,s,H,W}=q,c=Math.cos(l.yaw),n=Math.sin(l.yaw),a=s*(l.w/2+.05),y1=Y+l.h-.75,i=pos.length/3,ponta=b=>[l.x+a*c+b*n,l.z-a*n+b*c]
    // Seen from outside, left to right.
    for(const [b,y,u,v] of [[s*W/2,y1-H,0,0],[-s*W/2,y1-H,1,0],[-s*W/2,y1,1,1],[s*W/2,y1,0,1]]){const p=ponta(b);pos.push(p[0],y,p[1]);nor.push(s*c,0,-s*n);uv.push((m+.004+u*.992)/QUANTOS,.004+v*.992);col.push(1,1,1);sur.push(3,.04,1)}
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  if(!idx.length)return feitos
  const g=new T.BufferGeometry();for(const [k,v] of [['position',pos],['normal',nor],['color',col],['surface',sur]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(v),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex(idx);g.computeBoundingSphere()
  new T.TextureLoader().loadAsync(new URL('../../../art/places/goiania-murais.webp',import.meta.url).href).then(t=>{t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=ctx.low?2:4;const m=new T.Mesh(g,ctx.material({name:'Murais',map:t,side:T.FrontSide,alphaTest:0}));m.name='Murais';m.castShadow=false;m.receiveShadow=true;ctx.scene.add(m)}).catch(e=>console.warn('Murais',e))
  return feitos
}
