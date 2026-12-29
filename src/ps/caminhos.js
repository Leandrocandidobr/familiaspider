// Where one can walk in a map, worked out from what is solid (fisica.js), and
// the way from one place to another: what the bots go by. Half a metre to a
// square; a square may be stood on at more than one height.
import {ALTO} from './fisica.js'
const {min,max,abs,floor,hypot}=Math
const P=.5,VIZ=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]

export function caminhos(M,{x:LX,z:LZ,nasce}){
  const NX=floor(LX/P),NZ=floor(LZ/P),em=Array.from({length:NX*NZ},()=>null),nx=[],ny=[],nz=[]
  // What is no higher than a step is no hindrance.
  const cabe=(x,y,z,l=.27)=>M.cabe(x,y+.5,z,ALTO-.5,l)
  const cx=i=>(i+.5)*P,novo=(i,j,y)=>{const k=nx.length;nx.push(cx(i));ny.push(y);nz.push(cx(j));(em[j*NX+i]??=[]).push(k);return k}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
    let ate=4.2;for(let v=0;v<4;v++){const p=M.chao(cx(i),cx(j),ate,.12);if(p.y<-3)break;const y=p.y;if(cabe(cx(i),y,cx(j)))novo(i,j,y);ate=y-.05}
  }
  const n=nx.length,liga=Array.from({length:n},()=>[]),custo=new Float32Array(n)
  for(let k=0;k<n;k++){
    const i=floor(nx[k]/P),j=floor(nz[k]/P);let muro=0
    for(const [a,b] of VIZ){
      const x=i+a,z=j+b,L=x<0||z<0||x>=NX||z>=NZ?null:em[z*NX+x];let achou=false
      if(L)for(const q of L){
        const d=ny[q]-ny[k];if(d>1.12||d<-3.2)continue
        if(a&&b){ // corners are not cut
          const u=em[j*NX+x]?.some(w=>abs(ny[w]-ny[k])<.55),w=em[z*NX+i]?.some(w=>abs(ny[w]-ny[k])<.55);if(!u||!w)continue}
        if(abs(d)<.55){achou=true;liga[k].push(q,a&&b?1.414:1)}
        else if(!(a&&b)){if(d<0){if(cabe(nx[q],ny[k],nz[q]))liga[k].push(q,2.4+abs(d))}else if(M.teto(nx[k],ny[k]+1.7,nz[k])>ny[q]+ALTO+.02)liga[k].push(q,7)}
      }
      if(!achou)muro++
    }
    custo[k]=muro?1.1+.18*muro:0
  }
  // The squares next to one by a wall cost a little too.
  const c2=custo.slice();for(let k=0;k<n;k++)for(let e=0;e<liga[k].length;e+=2)c2[k]=max(c2[k],custo[liga[k][e]]*.45)
  // Only what is reached from where people begin.
  const vale=new Uint8Array(n),perto=(x,y,z,so=true)=>{let m=-1,d=1e9;const i=floor(x/P),j=floor(z/P);for(let r=0;r<9&&(m<0||r<2);r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(max(abs(a),abs(b))!==r)continue;const u=i+a,w=j+b,L=u<0||w<0||u>=NX||w>=NZ?null:em[w*NX+u];if(L)for(const q of L){if(so&&!vale[q])continue;const e=hypot(nx[q]-x,nz[q]-z)+abs(ny[q]-y)*1.6;if(e<d){d=e;m=q}}}return m}
  {const f=[];for(const q of [...nasce.ataque,...nasce.defesa]){const k=perto(q[0],0,q[1],false);if(k>=0&&!vale[k]){vale[k]=1;f.push(k)}}while(f.length){const k=f.pop();for(let e=0;e<liga[k].length;e+=2)if(!vale[liga[k][e]]){vale[liga[k][e]]=1;f.push(liga[k][e])}}}

  const g=new Float32Array(n),de=new Int32Array(n),visto=new Int32Array(n);let vez=0
  const hN=new Int32Array(n*4+16),hF=new Float32Array(n*4+16)
  // The way from a to b, as places {x,y,z,pula}. `medo(k)`: what a square
  // costs besides, for those who would rather not be seen there.
  function rota(a,b,medo=null){
    const s=perto(a.x,a.y,a.z),t=perto(b.x,b.y??0,b.z);if(s<0||t<0)return null
    vez++;let m=0;const sobe=(k,f)=>{let i=m++;while(i){const p=(i-1)>>1;if(hF[p]<=f)break;hF[i]=hF[p];hN[i]=hN[p];i=p}hF[i]=f;hN[i]=k},tira=()=>{const r=hN[0],k=hN[--m],f=hF[m];let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&hF[c+1]<hF[c])c++;if(hF[c]>=f)break;hF[i]=hF[c];hN[i]=hN[c];i=c}hF[i]=f;hN[i]=k;return r}
    const H=k=>hypot(nx[k]-nx[t],nz[k]-nz[t])/P;visto[s]=vez;g[s]=0;de[s]=-1;sobe(s,H(s));let volta=0
    const fechado=marcaF;fvez++
    while(m){
      const k=tira();if(fechado[k]===fvez)continue;fechado[k]=fvez;if(k===t)break;if(++volta>26000)return null
      const L=liga[k];for(let e=0;e<L.length;e+=2){const q=L[e];if(fechado[q]===fvez)continue;const c=g[k]+L[e+1]*(1+c2[q]*.5)+(medo?medo(q):0);if(visto[q]!==vez||c<g[q]-1e-4){visto[q]=vez;g[q]=c;de[q]=k;if(m<hN.length-1)sobe(q,c+H(q))}}
    }
    if(visto[t]!==vez||fechado[t]!==fvez)return null
    const r=[];for(let k=t;k>=0;k=de[k])r.push(k);r.reverse()
    // Straight where straight will do.
    const o=[r[0]];let i=0;while(i<r.length-1){let j=min(r.length-1,i+22);for(;j>i+1;j--)if(reto(r[i],r[j]))break;o.push(r[j]);i=j}
    return o.map((k,i)=>({x:nx[k],y:ny[k],z:nz[k],pula:i>0&&ny[k]-ny[o[i-1]]>.55&&hypot(nx[k]-nx[o[i-1]],nz[k]-nz[o[i-1]])<1}))
  }
  const marcaF=new Int32Array(n);let fvez=0
  // Whether one walks from a square to another in a line, on floor all the way.
  function reto(a,b){
    const dx=nx[b]-nx[a],dz=nz[b]-nz[a],l=hypot(dx,dz),q=Math.ceil(l/.24);let y=ny[a]
    for(let i=1;i<=q;i++){const x=nx[a]+dx*i/q,z=nz[a]+dz*i/q,p=M.chao(x,z,y+.5,.05);if(abs(p.y-y)>.34)return false;y=p.y;if(!cabe(x,y,z,.36))return false}
    return abs(y-ny[b])<.3
  }
  // Somewhere within a rectangle, or about a place.
  function sorte(x0,z0,x1,z1,acaso=Math.random){for(let i=0;i<40;i++){const x=x0+(x1-x0)*acaso(),z=z0+(z1-z0)*acaso(),L=em[floor(z/P)*NX+floor(x/P)];const q=L?.find(k=>vale[k]);if(q!==undefined)return {x:nx[q],y:ny[q],z:nz[q]}}return null}
  return {n,rota,perto,reto,sorte,vale,nx,ny,nz,liga,lugar:k=>({x:nx[k],y:ny[k],z:nz[k]}),P}
}
