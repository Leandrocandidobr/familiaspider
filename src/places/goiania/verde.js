// Goiânia is said to have more trees than any other of the country's great
// cities: along its pavements, down the middle of its avenues, and the wood of
// the Bosque dos Buritis; and grass wherever the ground is green.
import {rng} from '../../world/batch.js'
import {plantar} from '../verde.js'

export function verde(ctx,d,{Y,palmas=[],flores:mais=[]}){
  const K=1/d.k,r=rng(909),trees=[[],[],[],[]]
  for(let i=0;i<d.at.length;i++){
    const k=d.at[i],x=d.ax[2*i]*K,z=d.ax[2*i+1]*K,s=d.as[i]/100;trees[k].push([x,Y+.05,z,s,r()*6.28])
    if(k<3)ctx.solid(x,Y+1.4,z,.5*s,2.8,.5*s,{r:.26*s,tag:'prop',grip:false,roof:false,camera:false});else ctx.solid(x,Y+3.5,z,.5,7,.5,{r:.2,tag:'prop',grip:false,roof:false,camera:false})
  }
  // The tall palms of the square.
  for(const [x,z,s] of palmas){trees[3].push([x,Y+.40,z,s,r()*6.28]);ctx.solid(x,Y+4.8,z,.55,9.6,.55,{r:.26,tag:'prop',grip:false,roof:false,camera:false})}
  // Every green triangle, by the square of ground it lies on.
  const LADO=24,mapa=new Map();let v=0,t=0
  for(let i=0;i<d.gc.length;i++){
    if(d.gc[i]===3)for(let k=0;k<3*d.gnt[i];k+=3){
      const p=[0,1,2].map(j=>{const q=2*(v+d.gi[t+k+j]);return [d.gv[q]*K,d.gv[q+1]*K]}),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),o=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),p]
      for(let a=Math.floor(o[0]/LADO);a<=Math.floor(o[2]/LADO);a++)for(let b=Math.floor(o[1]/LADO);b<=Math.floor(o[3]/LADO);b++){const j=a+','+b;if(!mapa.has(j))mapa.set(j,[]);mapa.get(j).push(o)}
    }
    v+=d.gnv[i];t+=3*d.gnt[i]
  }
  const gramado=(x,z)=>{const l=mapa.get(Math.floor(x/LADO)+','+Math.floor(z/LADO));if(l)for(const [a,b,c,e,p] of l){if(x<a||x>c||z<b||z>e)continue;const s=(i,j)=>(p[j][0]-p[i][0])*(z-p[i][1])-(p[j][1]-p[i][1])*(x-p[i][0]),A=s(0,1),B=s(1,2),C=s(2,0);if(A>=0&&B>=0&&C>=0||A<=0&&B<=0&&C<=0)return Y+.05}return null}
  const flores=[],COR=[0xe0567f,0xf2b81f,0xe2571c,0xf4f1e8,0x9a4fb0]
  // Round beds of flowers in the square, along the esplanade.
  for(let k=0;k<12;k++)for(const s of [-1,1])flores.push([s*(56.5+(k%2)*.8),Y+.10,41+k*4.7,1.05,k,COR[(k+(s>0?2:0))%5]])
  for(const [x,z,s,a,c] of mais)flores.push([x,Y+.46,z,s,a,c])
  plantar(ctx,trees,{low:ctx.low,gramado,flores,grande:true})
  return {gramado}
}
