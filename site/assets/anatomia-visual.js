// Cria uma variante local sem mexer no corpo compartilhado pelo pacote.
import {T} from './three-module-qM286T2Q.js'
const cache=new WeakMap()
const curva=(v,c,r)=>Math.exp(-(((v-c)/r)**2))
export function anatomia(body,n){
 const mesh=body.b.malha,src=body.d.geometria
 if(n<6||n>8){mesh.geometry=src;return}
 if(cache.has(src)){mesh.geometry=cache.get(src);return}
 const g=src.clone(),{position:p,tipo:k,cor:c}=g.attributes
 const ids=[],idx=g.index.array
 for(let j=0;j<idx.length;j+=3){
   const i=idx[j],t=k.getX(i),red=c.array[4*i]
   if(t===5&&(n===6?red===41||red===219:red!==26))continue
   ids.push(idx[j],idx[j+1],idx[j+2])
 }
 g.setIndex(ids)
 if(n!==6){
   // Suaviza os cantos da silhueta sem separar as costuras duplicadas.
   const pontos=[],map=new Map(),referencias=[]
   for(let i=0;i<p.count;i++){
     if(k.getX(i)!==0)continue
     const v=new T.Vector3().fromBufferAttribute(p,i),key=v.toArray().join('/')
     if(!map.has(key)){
       const item={v,ids:[],adj:new Set(),peso:Math.min(1,Math.max(0,(Math.abs(v.x)-.19)*12))*curva(v.y,1.55,.34)*(1-Math.min(1,Math.max(0,(Math.abs(v.x)-.89)*10)))}
       pontos.push(item);map.set(key,item)
     }
     referencias[i]=map.get(key);referencias[i].ids.push(i)
   }
   for(let j=0;j<ids.length;j+=3)for(let t=0;t<3;t++){
     const a=referencias[ids[j+t]],b=referencias[ids[j+(t+1)%3]]
     if(a&&b){a.adj.add(b);b.adj.add(a)}
   }
   for(let pass=0;pass<5;pass++){
     for(const a of pontos){
       if(!a.peso||!a.adj.size)continue
       const avg=new T.Vector3()
       for(const b of a.adj)avg.add(b.v)
       a.next=a.v.clone().lerp(avg.divideScalar(a.adj.size),.51*a.peso)
     }
     for(const a of pontos)if(a.next)a.v=a.next
   }
   for(const a of pontos)for(const i of a.ids)p.setXYZ(i,a.v.x,a.v.y,a.v.z)
   // Escultura em pose de referência: peitorais, abdômen, deltoide, bíceps e antebraço.
   for(let i=0;i<p.count;i++){
     if(k.getX(i)!==0)continue
     let X=p.getX(i),x=Math.abs(X),y=p.getY(i),z=p.getZ(i)
     const front=Math.min(1,Math.max(0,z/.11))
     const pec=curva(x,.148,.116)*curva(y,1.462,.092)
     const ab=curva(x,.064,.066)*[1.326,1.224,1.126].reduce((a,b)=>a+curva(y,b,.048),0)
     z+=front*(pec*.075+ab*.037-.018*curva(x,0,.019)*curva(y,1.33,.25))
     if(x>.28&&y>1.24){
       const arm=curva(x,.515,.115),shoulder=curva(x,.386,.09),fore=curva(x,.79,.095)
       y+=(y-1.56)*(.30*arm+.18*shoulder+.14*fore)
       z+=(z+.10)*(.21*arm+.24*shoulder+.11*fore)
     }
     p.setXYZ(i,X,y,z)
   }
   // Normais contínuas também nas bordas de UV duplicadas.
   g.deleteAttribute('normal');g.computeVertexNormals()
   const a=g.attributes.normal,groups=new Map()
   for(let i=0;i<p.count;i++){
     const key=[k.getX(i),p.getX(i),p.getY(i),p.getZ(i)].join('/')
     if(!groups.has(key))groups.set(key,[])
     groups.get(key).push(i)
   }
   for(const group of groups.values()){
     const v=new T.Vector3()
     for(const i of group)v.add(new T.Vector3().fromBufferAttribute(a,i))
     v.normalize()
     for(const i of group)a.setXYZ(i,v.x,v.y,v.z)
   }
 }
 cache.set(src,g);mesh.geometry=g
}
