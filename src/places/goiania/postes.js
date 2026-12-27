// The posts of the streets: concrete, with their crossarms, transformers and
// lamps, and the lamps on steel down the middle of the avenues. They go with
// the eye, as the trees do; the wires between them are hung in perto.js.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {deepen} from '../goiania.js'
import {lamplight} from '../letreiros.js'

export function postes(ctx,d,{Y}){
  const K=1/d.k,low=ctx.low,lista=[],filas=[];let q=0
  for(let f=0;f<d.tn.length;f++){const l=[];for(let i=0;i<d.tn[f];i++,q++){const p={x:d.tx[2*q]*K,z:d.tx[2*q+1]*K,yaw:d.ta[q]/1e4,s:d.ts[q]?1:-1,tipo:0,n:i};l.push(p);lista.push(p)}filas.push(l)}
  for(const [x,z,yaw] of d.luminarias)lista.push({x,z,yaw,s:1,tipo:1,n:0})
  const steel={color:0x9aa0a4,kind:'zinc'},conc={color:0xa7a299,kind:'stone'},pau={color:0x7d776c,kind:'wood'}
  // Along +z runs the street; the road is to -x of it.
  const concreto=perto=>{
    const b=new Batch();b.rod([0,-.1,0],[0,9.6,0],.17,conc,perto?8:4,.11)
    for(const y of [9.3,8.6])if(perto)b.box(0,y,0,2.3,.11,.09,pau);else b.quad([-1.15,y-.06,0],[1.15,y-.06,0],[1.15,y+.06,0],[-1.15,y+.06,0],pau)
    if(perto)for(const o of [-1.05,-.45,.45,1.05])b.rod([o,9.35,0],[o,9.52,0],.045,{color:0x6d4a38,kind:'iron'},5)
    let p=[0,7.2,0];for(let i=1;i<=(perto?4:2);i++){const u=i/(perto?4:2),e=[-2.7*u,7.2+1.25*Math.sin(u*1.5),0];b.rod(p,e,.045,steel,perto?5:3);p=e}
    b.box(p[0]-.25,p[1],0,.70,.11,.26,steel);if(perto)b.box(p[0]-.25,p[1]-.07,0,.5,.04,.2,{color:0xfff2cf,kind:'paint',glow:.8})
    return b.geometry(true)
  }
  const duplo=perto=>{
    const b=new Batch();b.rod([0,0,0],[0,9.4,0],.12,{color:0x3f4a44,kind:'iron'},perto?8:4,.08)
    for(const s of [-1,1]){b.rod([0,9.2,0],[s*2.1,9.7,0],.05,{color:0x3f4a44,kind:'iron'},perto?5:3);b.box(s*2.35,9.7,0,.8,.10,.28,{color:0x3f4a44,kind:'iron'});if(perto)b.box(s*2.35,9.63,0,.6,.04,.2,{color:0xfff2cf,kind:'paint',glow:.8})}
    return b.geometry(true)
  }
  const mat=ctx.material({side:T.DoubleSide,name:'Postes'}),R0=low?70:120,R1=low?230:420,LADO=80,cells=new Map(),up=new T.Vector3(0,1,0),m=new T.Matrix4(),quat=new T.Quaternion(),p=new T.Vector3(),um=new T.Vector3(1,1,1),lit=[]
  for(const o of lista){
    // The arm reaches over the road: to the left of the way it runs, or the right.
    const giro=o.yaw+(o.s>0?Math.PI:0);o.giro=giro;o.m=new Float32Array(m.compose(p.set(o.x,Y+.05,o.z),quat.setFromAxisAngle(up,giro),um).elements)
    const k=Math.floor(o.x/LADO)+','+Math.floor(o.z/LADO);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o)
    const c=Math.cos(giro),s=Math.sin(giro);for(const a of o.tipo?[-2.35,2.35]:[-2.95])lit.push([o.x+a*c,Y+(o.tipo?9.6:8.4),o.z-a*s])
    ctx.solid(o.x,Y+4.8,o.z,.34,9.6,.34,{r:.17,tag:'prop',grip:false,roof:false,camera:false})
    if(o.tipo)ctx.solid(o.x,Y+9.7,o.z,.12,.12,5.4,{yaw:Math.atan2(c,-s),tag:'barra',grip:false,camera:false});else ctx.solid(o.x-1.75*c,Y+8.3,o.z+1.75*s,.12,.12,2.6,{yaw:Math.atan2(c,-s),tag:'barra',grip:false,camera:false})
  }
  lamplight(ctx,lit,Y)
  const malha=(g,n)=>{const o=new T.InstancedMesh(deepen(g),mat,n);o.name='Postes';o.frustumCulled=false;o.castShadow=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(o);return o}
  const M=[[malha(concreto(true),180),malha(concreto(false),900)],[malha(duplo(true),60),malha(duplo(false),240)]],era=new T.Vector3(1e9,0,0)
  ctx.tick(()=>{
    const e=ctx.camera?.position;if(!e||e.distanceToSquared(era)<100)return
    era.copy(e);const n=[[0,0],[0,0]],alto=(e.y-Y)**2*.5
    if(alto<R1*R1)for(let i=Math.floor((e.x-R1)/LADO);i<=Math.floor((e.x+R1)/LADO);i++)for(let j=Math.floor((e.z-R1)/LADO);j<=Math.floor((e.z+R1)/LADO);j++)for(const o of cells.get(i+','+j)??[]){
      const D=(o.x-e.x)**2+(o.z-e.z)**2+alto;if(D>R1*R1)continue;const l=D<R0*R0?0:1,k=n[o.tipo][l],t=M[o.tipo][l];if(k>=t.instanceMatrix.count)continue;t.instanceMatrix.array.set(o.m,16*k);n[o.tipo][l]++}
    M.forEach((par,a)=>par.forEach((o,b)=>{o.count=n[a][b];o.visible=o.count>0;if(o.count){o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,16*o.count);o.instanceMatrix.needsUpdate=true}}))
  })
  return {filas,lista}
}
