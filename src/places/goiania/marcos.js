// What everyone in Goiânia knows, where it stands: the Praça Cívica with its
// monument to the three races, its palaces and its bandstand; the clock tower of
// the Avenida Goiás; the Teatro Goiânia, the cathedral, the stadium, the old
// station with its engine; the stops of the buses that run down the middle.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {deepen} from '../goiania.js'
import {sign,front,pitdog,PIT,NEWS,POSTO as IPE} from '../letreiros.js'
import {POSTO} from './lotes.js'

const LADO=260
const cream={color:0xf1ead6,kind:'paint'},green={color:0x7fae8c,kind:'paint'},granite={color:0x8f8a86,kind:'stone'},bronze={color:0x4c5a48,kind:'iron'},teal={color:0x3f6f7d,kind:'paint'},glass={color:0x2c3f4a,kind:'glass'},steel={color:0x9aa0a4,kind:'zinc'},stone={color:0xc9c0ae,kind:'stone'},tile={color:0xa8492a,kind:'stone'},branco={color:0xf4f1ea,kind:'paint'},preto={color:0x1d1a20}
export function marcos(ctx,d,{Y,lista,papel,placas,nome}){
  const cel=new Map(),cell=(x,z)=>{const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);if(!cel.has(k))cel.set(k,{b:new Batch(),s:new Batch(),p:new Batch()});return cel.get(k)},jets=[]
  const solid=(x,y,z,w,h,p,o={})=>ctx.solid(x,Y+y,z,w,h,p,o),K=(x,z,yaw)=>(a,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)]
  // A wall round a plan, and its flat roof.
  const prisma=(b,pts,y0,y1,style,teto)=>{
    let area=0;pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]});const l=area>0?pts:[...pts].reverse()
    l.forEach((p,i)=>{const q=l[(i+1)%l.length];b.quad([q[0],Y+y0,q[1]],[p[0],Y+y0,p[1]],[p[0],Y+y1,p[1]],[q[0],Y+y1,q[1]],style)})
    if(teto){const c=l.reduce((a,p)=>[a[0]+p[0]/l.length,a[1]+p[1]/l.length],[0,0]);l.forEach((p,i)=>{const q=l[(i+1)%l.length];b.tri([p[0],Y+y1,p[1]],[c[0],Y+y1,c[1]],[q[0],Y+y1,q[1]],teto)})}
  }

  // --- Praça Cívica ------------------------------------------------------------
  {
    const {b}=cell(0,62),cx=0,cz=62
    b.rod([cx,Y,cz],[cx,Y+.9,cz],6,granite,8).rod([cx,Y+.9,cz],[cx,Y+1.7,cz],4.2,granite,8);b.push(cx,Y+1.7,cz).beam([0,2.2,0],[1.4,13.4,0],1.5,1.5,{color:0x6d6663,kind:'stone'}).pop()
    for(let k=0;k<3;k++){const a=k*2.094+.5;b.push(cx+2.3*Math.cos(a),Y+1.7,cz+2.3*Math.sin(a),-a-Math.PI/2);b.rod([-.3,0,-.5],[-.2,1.7,0],.2,bronze,7,.24).rod([.35,0,.35],[.2,1.7,0],.2,bronze,7,.24).rod([0,1.6,0],[0,3.0,.45],.36,bronze,8,.42).sphere(0,3.55,.55,.26,.32,.27,bronze,8,6).rod([-.42,2.9,.4],[-.3,4.1,1.3],.13,bronze,6,.1).rod([.42,2.9,.4],[.3,4.3,1.3],.13,bronze,6,.1).pop()}
    solid(cx,.85,cz,8.4,1.7,8.4,{r:4.2,tag:'prop',grip:false});solid(cx+.7,8,cz,2,13,2,{tag:'prop',grip:false})
    // The two long pools, with their jets.
    for(const s of [-1,1]){const x=s*34;b.box(x,Y+.30,66,17,.5,9,stone).box(x,Y+.50,66,16,.16,8,{color:0x3f8496,kind:'plain'});solid(x,.28,66,17,.56,9,{tag:'kerb',grip:false});for(let k=-2;k<=2;k++)jets.push([x+k*3.1,66,k?3.2:5.4,.6])}
    // The bandstand.
    {const x=-40,z=6;b.rod([x,Y,z],[x,Y+1,z],5,cream,8);for(let k=0;k<8;k++){const a=k*.785;b.rod([x+4*Math.cos(a),Y+1,z+4*Math.sin(a)],[x+4*Math.cos(a),Y+4.4,z+4*Math.sin(a)],.2,cream,8);if(k!==2)b.beam([x+4*Math.cos(a),Y+1.8,z+4*Math.sin(a)],[x+4*Math.cos(a+.785),Y+1.8,z+4*Math.sin(a+.785)],.1,.1,green)}
     b.rod([x,Y+4.4,z],[x,Y+5,z],5.2,green,16).rod([x,Y+5,z],[x,Y+6.2,z],3.4,cream,16,.4);solid(x,.5,z,10,1,10,{r:5,tag:'prop',grip:false});solid(x,4.9,z,10,1.1,10,{r:5,tag:'prop',grip:false})}
    // Three flags before the palace.
    const mastro=(x,z,faz)=>{b.rod([x,Y,z],[x,Y+11,z],.09,steel,8,.05).sphere(x,Y+11.1,z,.14,.14,.14,{color:0xe0a92e,kind:'iron'},8,6);b.push(x+.05,Y+9.2,z);faz();b.pop();solid(x,5.5,z,.3,11,.3,{r:.15,tag:'prop',grip:false,roof:false,camera:false})},pano=(c,g=.1)=>({color:c,kind:'cloth',glow:g})
    const bandeira=(w,h,f)=>{const n=5;for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,o=Math.sin(u*5)*.16,p=Math.sin(v*5)*.16;f(u*w,v*w,o,p)}}
    mastro(-5,112,()=>{bandeira(2.6,1.7,(a,e,o,p)=>b.quad([a,-.1,o],[e,-.1,p],[e,1.6,p],[a,1.6,o],pano(0x1f8a43)));b.quad([1.3,.05,.24],[2.4,.75,.10],[1.3,1.45,.24],[.2,.75,.22],pano(0xf2d021));b.rod([1.3,.75,.20],[1.3,.75,.27],.40,pano(0x1f3f8a),16);b.quad([1.3,.05,-.24],[.2,.75,-.10],[1.3,1.45,-.24],[2.4,.75,-.10],pano(0xf2d021)).rod([1.3,.75,-.27],[1.3,.75,-.20],.40,pano(0x1f3f8a),16)})
    mastro(0,112,()=>{for(let k=0;k<8;k++)bandeira(2.6,1.7,(a,e,o,p)=>b.quad([a,-.1+k*.2125,o],[e,-.1+k*.2125,p],[e,.1125+k*.2125,p],[a,.1125+k*.2125,o],pano(k%2?0x1f8a43:0xf2d021)));for(const z of [.2,-.2])b.box(.48,1.16,z,.92,.84,.02,pano(0x1f4fa8))})
    mastro(5,112,()=>{bandeira(2.6,1.7,(a,e,o,p)=>b.quad([a,-.1,o],[e,-.1,p],[e,1.6,p],[a,1.6,o],pano(0x1f7a3a)));for(const z of [.2,-.2])b.box(1.3,.75,z,2.6,.3,.02,pano(0xf4f1e8)).box(1.3,.75,z,.3,1.7,.02,pano(0xf4f1e8))})
    // Lamps with two globes, and benches between them.
    for(const s of [-1,1])for(let k=0;k<5;k++){const x=s*53.4,z=42+k*13;b.rod([x,Y,z],[x,Y+4.2,z],.09,{color:0x2f3a33,kind:'iron'},8,.06).box(x,Y+4.1,z,1.5,.08,.08,{color:0x2f3a33,kind:'iron'});for(const o of [-.7,.7])b.sphere(x+o,Y+4.35,z,.24,.26,.24,{color:0xfff2d8,kind:'paint',glow:.7},10,8);solid(x,2.1,z,.24,4.2,.24,{r:.12,tag:'prop',grip:false,roof:false,camera:false})
      if(k<4){b.box(x,Y+.46,z+6.5,.6,.10,2.2,{color:0xb88a56,kind:'wood'}).box(x+s*.28,Y+.85,z+6.5,.08,.5,2.2,{color:0xb88a56,kind:'wood'});for(const o of [-.8,.8])b.box(x,Y+.22,z+6.5+o,.5,.42,.10,{color:0x2f3a33,kind:'iron'});solid(x,.26,z+6.5,.6,.52,2.2,{tag:'prop',grip:false})}}
    // The palace's own front: pilasters, a porch, a balcony.
    {const n=d.letreiros.find(l=>/ESMERALDAS/.test(l[0]));if(n){const [,x,z,yaw,l]=n;b.push(x,Y,z,yaw);for(let k=-4;k<=4;k++)b.box(k*l/9.4,4.6,.25,.55,9.2,.7,cream);b.box(0,9.5,.35,l+.6,.6,1.1,cream).box(0,4.0,2.2,9.6,.36,4.2,cream);for(const o of [-1,1])b.rod([o*4.2,0,3.8],[o*4.2,3.9,3.8],.30,cream,12);b.box(0,.10,2.6,11,.24,5.4,stone).pop();const q=K(x,z,yaw)(0,2.2);solid(q[0],3.98,q[1],9.6,.4,4.2,{yaw,tag:'prop'})}}
    // Pit dogs and news-stands on the edges of the grass.
    const {s:letras}=cell(0,62);for(const [x,z,yaw,id,c] of [[-72,22,2.4,PIT,0xd8302a],[74,22,-2.4,PIT,0xe8a01f],[-98,150,1.57,NEWS,0x1f6f4a],[98,150,-1.57,PIT,0x2f8f55]])pitdog(ctx,b,letras,x,Y+.05,z,yaw,id,c)
  }
  // --- The clock of the Avenida Goiás -------------------------------------------------
  {const x=.6,z=-52,{b:c}=cell(x,z);c.push(x,Y,z);c.box(0,.8,0,5.4,1.6,5.4,granite).box(0,7.5,0,2.6,13,2.6,cream)
   for(const s of [-1,1])c.box(s*1.45,6.6,0,.5,11.4,1.2,green).box(0,6.6,s*1.45,1.2,11.4,.5,green)
   c.box(0,14.6,0,3.6,2.8,3.6,cream).box(0,16.3,0,2.8,.6,2.8,green).box(0,17,0,1.8,.9,1.8,cream).rod([0,17.4,0],[0,20,0],.12,bronze,6,.03)
   for(const [a,b,yaw] of [[0,1.83,0],[0,-1.83,Math.PI],[1.83,0,Math.PI/2],[-1.83,0,-Math.PI/2]]){c.push(a,14.6,b,yaw).rod([0,0,-.02],[0,0,.06],1.1,{color:0xfaf6ea,kind:'paint',glow:.25},24).beam([0,-.1,.09],[0,.75,.09],.09,.04,preto).beam([-.08,0,.09],[.52,.28,.09],.11,.04,preto);for(let k=0;k<12;k++){const a=k*Math.PI/6;c.box(.92*Math.sin(a),.92*Math.cos(a),.08,.07,.13,.03,preto,0)}c.pop()}
   c.pop();solid(x,8.7,z,3.4,17.4,3.4);solid(x,.8,z,5.4,1.6,5.4,{tag:'prop',grip:false})}

  // --- A church: its nave, its aisles and its tower -------------------------------------
  // (x, z) the middle of the nave, +z its front.
  function igreja(x,z,yaw,{w,l,h,torre,cor,faixa,telha=tile,cruz=0xe0a92e}){
    const {b}=cell(x,z),A={color:cor,kind:'paint'},F={color:faixa,kind:'paint'},k=w*.36,e=.7;b.push(x,Y,z,yaw)
    b.box(0,h/2,0,w,h,l,A);const a=w/2+e,y=h-.1
    b.quad([a,y,l/2+e],[a,y,-l/2-e],[0,y+k,-l/2-e],[0,y+k,l/2+e],telha).quad([-a,y,-l/2-e],[-a,y,l/2+e],[0,y+k,l/2+e],[0,y+k,-l/2-e],telha)
    b.tri([-w/2,h,l/2],[w/2,h,l/2],[0,h+k-.3,l/2],A).tri([w/2,h,-l/2],[-w/2,h,-l/2],[0,h+k-.3,-l/2],A)
    for(const s of [-1,1]){b.box(s*(w/2+2.2),h*.31,0,4.4,h*.62,l*.86,A).box(s*(w/2+2.2),h*.63,0,4.9,.35,l*.87,telha);for(let i=0;i<8;i++){const Z=-l*.38+i*l*.108;b.box(s*(w/2+4.6),h*.28,Z,.9,h*.56,.9,F).box(s*(w/2+.08),h*.82,Z,.16,h*.22,1.5,glass)}}
    // The front: three doors under a round window.
    for(const X of [-w*.27,0,w*.27]){const H=X?3.4:4.8;b.box(X,H/2,l/2+.12,X?2.0:3.0,H,.16,{color:0x6b4226,kind:'wood'}).rod([X,H,l/2+.04],[X,H,l/2+.2],X?1.0:1.5,{color:0x6b4226,kind:'wood'},18)}
    b.box(0,h*.62,l/2+.10,w+.4,.5,.5,F).box(0,h-.1,l/2+.10,w+.4,.5,.5,F);for(const s of [-1,1])b.box(s*w*.46,h/2,l/2+.15,.9,h,.6,F)
    if(torre){
      const t=w*.30;b.box(0,torre/2,l/2-t*.3,t,torre,t,A);for(const Y1 of [h+k*.5,torre*.72,torre-.2])b.box(0,Y1,l/2-t*.3,t+.5,.45,t+.5,F);for(let q=0;q<4;q++){b.push(0,0,l/2-t*.3,q*Math.PI/2).box(0,torre*.86,t/2+.03,t*.42,torre*.17,.1,{color:0x2a2622,kind:'plain'}).box(0,torre*.62,t/2+.04,t*.34,t*.34,.08,{color:0xfaf6ea,kind:'paint',glow:.25}).pop()}
      const c=torre+t*1.15,m=t/2+.3;b.push(0,0,l/2-t*.3);for(let q=0;q<4;q++){const g=q*Math.PI/2+Math.PI/4,n=g+Math.PI/2,R=m*1.414;b.tri([R*Math.sin(g),torre,R*Math.cos(g)],[R*Math.sin(n),torre,R*Math.cos(n)],[0,c,0],telha)}b.pop()
      b.box(0,c+1.4,l/2-t*.3,.28,3.4,.28,{color:cruz,kind:'iron'}).box(0,c+2.1,l/2-t*.3,1.8,.28,.28,{color:cruz,kind:'iron'})
      const q=K(x,z,yaw)(0,l/2-t*.3);solid(q[0],torre/2,q[1],t,torre,t,{yaw});solid(q[0],torre+t*.4,q[1],t*.6,t*.8,t*.6,{yaw})
    }
    b.rod([0,h*.80,l/2+.05],[0,h*.80,l/2+.30],w*.105,F,28).rod([0,h*.80,l/2+.1],[0,h*.80,l/2+.34],w*.085,{color:0x3f7fb8,kind:'glass',glow:.25},28);for(let i=0;i<6;i++){const g=i*Math.PI/6;b.push(0,h*.80,l/2+.36).beam([-w*.085*Math.cos(g),-w*.085*Math.sin(g),0],[w*.085*Math.cos(g),w*.085*Math.sin(g),0],.10,.05,F).pop()}
    b.box(0,.18,l/2+2.6,w*.8,.36,5.2,stone).box(0,.42,l/2+1.5,w*.7,.3,3,stone).pop()
    solid(x,h/2,z,w+8.6,h*.62,l*.86,{yaw});solid(x,h/2,z,w,h,l,{yaw});solid(x,h+k*.3,z,w*.52,k*.6,l,{yaw,grip:false})
  }
  igreja(314.6,45,-.193,{w:22,l:72,h:15,torre:37,cor:0xf0e6cf,faixa:0xd9b98a});
  {const {b}=cell(352,52),yaw=-.39,x=352,z=51;b.push(x,Y,z,yaw).box(0,6,0,48,12,19,{color:0xf0e6cf,kind:'paint'});b.quad([24.6,11.9,10.3],[-24.6,11.9,10.3],[-24.6,17.6,0],[24.6,17.6,0],tile).quad([-24.6,11.9,-10.3],[24.6,11.9,-10.3],[24.6,17.6,0],[-24.6,17.6,0],tile).tri([24,12,9.5],[24,12,-9.5],[24,17.4,0],{color:0xf0e6cf,kind:'paint'}).tri([-24,12,-9.5],[-24,12,9.5],[-24,17.4,0],{color:0xf0e6cf,kind:'paint'})
   for(let i=-3;i<=3;i++)for(const s of [-1,1])b.box(i*6.4,6.4,s*9.55,1.6,6,.14,glass).box(i*6.4+3.2,5.6,s*9.9,.8,11.2,.8,{color:0xd9b98a,kind:'paint'});b.pop();solid(x,6,z,48,12,19,{yaw});solid(x,14,z,48,4,9,{yaw,grip:false})}
  {const p=d.especiais.find(e=>/Paróquia/.test(e.tipo));if(p)igreja(p.x,p.z,p.yaw-Math.PI/2,{w:13,l:34,h:9.5,torre:24,cor:0xeef1f2,faixa:0x6fa3c4,telha:{color:0x9c4a33,kind:'stone'}})}

  // --- Teatro Goiânia: a ship of a building, its bow to the corner ------------------------
  {const t=d.especiais.find(e=>e.tipo==='Teatro Goiânia'),{b,p}=cell(-380,-500),alto=12.4,pele={color:0xf0ead9,kind:'paint'};prisma(b,t.p,0,alto,pele,{color:0x9a9c9b,kind:'tar'})
   const x=-380.5,z=-517.5;b.rod([x,Y,z],[x,Y+alto+1.2,z],10.2,pele,36).rod([x,Y+alto+1.2,z],[x,Y+alto+4.6,z],7.0,pele,32).rod([x,Y+alto+4.6,z],[x,Y+alto+5.0,z],7.4,teal,32)
   for(const y of [3.7,7.6,11.6])b.rod([x,Y+y,z],[x,Y+y+.32,z],10.5,teal,36);prisma(b,t.p.map(([a,c])=>[a+(a-x)*.012,c+(c+500)*.012]),alto-.9,alto-.55,teal)
   for(let k=-4;k<=4;k++){const a=-Math.PI/2+k*.32;b.push(x+10.24*Math.cos(a),Y+5.7,z+10.24*Math.sin(a),Math.PI/2-a).box(0,0,0,1.9,2.9,.12,glass).pop()}
   b.push(x,Y,z-10.4,Math.PI).box(0,3.3,1.2,8.6,.34,3.4,teal).box(0,1.5,.2,5.6,3,.2,{color:0x6b4226,kind:'wood'}).pop();placas.placa(p,placas.casa(d.letreiros.length),x,Y+alto+2.9,z-7.12,Math.PI,8.6,2.0)
   for(let k=0;k<7;k++){const s=k%2?1:-1,q=Math.floor(k/2);b.box(-379.5+s*(17.6-q*.2),Y+6,-484-q*9,.5,8,1.3,teal)}
   for(let i=0;i<t.p.length;i++){const [a,c]=t.p[i],[e,f]=t.p[(i+1)%t.p.length];if(Math.abs((a+380)*(f+500)-(e+380)*(c+500))>.5)ctx.laje([[-380,Y+alto,-500],[a,Y+alto,c],[e,Y+alto,f]])}
   solid(-379.6,alto/2,-490,36,alto,28);solid(-380.5,alto/2,-509,24,alto,12);solid(x,(alto+4.8)/2,z,20,alto+4.8,20,{r:9.6})}

  // --- The old railway station, and the engine on show ---------------------------------------
  {const t=d.especiais.find(e=>/Ferrovi/.test(e.tipo)),x=t.x,z=t.z,{b,p}=cell(x,z),c={color:0xe9cda6,kind:'paint'};b.push(x,Y,z,t.yaw);b.box(0,4.6,2,70,9.2,16,c).box(0,9.4,2,70.6,.5,16.6,cream).box(0,9,3,10,18,11,c).box(0,18.4,3,10.6,.8,11.6,cream).box(0,20.6,3,7,3.8,7,c).box(0,22.8,3,7.6,.6,7.6,cream).rod([0,23,3],[0,27,3],.1,steel,6,.03)
   for(const s of [1,-1])b.rod([0,20.7,3+s*3.5],[0,20.7,3+s*3.68],1.4,{color:0xfaf6ea,kind:'paint',glow:.25},24);for(let i=-3;i<=3;i++)b.box(i*1.25,8.5,8.7,.38,17,.45,cream)
   for(let i=-15;i<=15;i++)if(Math.abs(i)>2)b.box(i*2.2,4.4,10.05,1.3,3.4,.12,glass).box(i*2.2+1.1,4.6,10.15,.3,9,.35,cream);b.box(0,2.2,8.6,4.4,4.4,.2,{color:0x6b4226,kind:'wood'}).box(0,4.8,10.4,8,.35,3.6,cream)
   b.box(0,5.2,-12,66,.4,10,{color:0x9b4a33,kind:'zinc'});for(let i=-5;i<=5;i++)b.rod([i*6,0,-15],[i*6,5.2,-15],.18,{color:0x4a5b50,kind:'iron'},8);b.box(0,.5,-13,68,1,11,stone).pop()
   const q=K(x,z,t.yaw);placas.placa(p,placas.casa(d.letreiros.length+1),...((a,y,c)=>{const e=q(a,c);return [e[0],Y+y,e[1]]})(0,12.4,8.98),t.yaw,8.4,1.7)
   {const a=q(0,2);solid(a[0],4.6,a[1],70,9.2,16,{yaw:t.yaw})}{const a=q(0,3);solid(a[0],12,a[1],10,24,11,{yaw:t.yaw})}{const a=q(0,-12);solid(a[0],5.2,a[1],66,.4,10,{yaw:t.yaw,tag:'prop'});}
   // The engine.
   const mx=34,mz=z+36,black={color:0x25262b,kind:'iron'},red={color:0xa83226,kind:'paint'};b.push(mx,Y+.1,mz,1.2);b.rod([0,1.9,-3.6],[0,1.9,2.6],.95,black,16).box(0,2.4,3.7,2.4,2.8,2.4,black).box(0,3.9,3.7,2.8,.2,2.9,red).rod([0,2.7,-2.9],[0,4.2,-2.9],.28,black,10,.42).rod([0,2.7,-.6],[0,3.4,-.6],.36,{color:0xc99a3c,kind:'iron'},10);for(const s of [-1,1])for(let i=0;i<4;i++)b.rod([s*.95,.75,-2.8+i*1.7],[s*1.15,.75,-2.8+i*1.7],.72,red,16);b.box(0,.9,0,1.9,.4,8.6,red);b.box(0,1.6,7.4,2.2,2,4,black).box(0,2.7,7.4,1.9,.5,3.6,{color:0x17181c,kind:'stone'});for(const s of [-1,1])b.box(s*.72,.06,2,.14,.14,18,{color:0x6d6a64,kind:'iron'});for(let k=-6;k<=11;k++)b.box(0,.0,k,2.2,.12,.3,{color:0x6b4a2a,kind:'wood'});b.pop();solid(mx,2,mz,2.8,4,14,{yaw:1.2,tag:'prop'})}

  // --- The stadium: its stands in a horseshoe round the pitch ------------------------------------
  {
    const dentro=[[-338,-1203],[-347,-1194],[-354,-1184],[-358,-1171],[-355,-1137],[-351,-1100],[-347,-1062],[-341,-1047],[-328,-1036],[-318,-1031]],fora=[[-349,-1221],[-374,-1204],[-391,-1185],[-403,-1166],[-409,-1148],[-412,-1126],[-411,-1105],[-404,-1078],[-394,-1060],[-380,-1041],[-348,-1016],[-325,-1009]]
    const corre=(l,n)=>{const c=[0];for(let i=1;i<l.length;i++)c.push(c[i-1]+Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return Array.from({length:n+1},(_,k)=>{const s=c.at(-1)*k/n;let i=1;while(i<c.length-1&&c[i]<s)i++;const u=(s-c[i-1])/(c[i]-c[i-1]);return [l[i-1][0]+(l[i][0]-l[i-1][0])*u,l[i-1][1]+(l[i][1]-l[i-1][1])*u]})}
    const N=26,A=corre(dentro,N),B=corre(fora,N),{b}=cell(-370,-1110),L=8,at=(k,u)=>[A[k][0]+(B[k][0]-A[k][0])*u,A[k][1]+(B[k][1]-A[k][1])*u],cor=[0x1f7a3a,0xf2c21f,0xf4f1e8,0x1f4fa8]
    for(let k=0;k<N;k++){
      for(let j=0;j<L;j++){const y0=1.2+j*1.5,y1=y0+1.5,[p,q,r,s]=[at(k,j/L),at(k+1,j/L),at(k+1,(j+1)/L),at(k,(j+1)/L)],c={color:cor[(Math.floor(k/3)+(j>3?1:0))%4],kind:'plain'};b.quad([q[0],Y+(j?y0:0),q[1]],[p[0],Y+(j?y0:0),p[1]],[p[0],Y+y1,p[1]],[q[0],Y+y1,q[1]],{color:0xd9d2c4,kind:'stone'}).quad([p[0],Y+y1,p[1]],[s[0],Y+y1,s[1]],[r[0],Y+y1,r[1]],[q[0],Y+y1,q[1]],c)}
      const p=B[k],q=B[k+1],h=1.2+L*1.5+1;b.quad([p[0],Y,p[1]],[q[0],Y,q[1]],[q[0],Y+h,q[1]],[p[0],Y+h,p[1]],{color:0xe4e0d4,kind:'paint'});if(k%2===0)b.beam([p[0],Y,p[1]],[p[0],Y+20,p[1]],.8,.8,{color:0xc9c6bf,kind:'stone'}).beam([p[0],Y+19.8,p[1]],[at(k,.12)[0],Y+17.2,at(k,.12)[1]],.6,.9,{color:0xc9c6bf,kind:'stone'})
      const [e,f]=[at(k,.10),at(k+1,.10)];b.quad([e[0],Y+17.2,e[1]],[p[0],Y+20.2,p[1]],[q[0],Y+20.2,q[1]],[f[0],Y+17.2,f[1]],{color:0xeef0f0,kind:'zinc'}).quad([f[0],Y+17.0,f[1]],[q[0],Y+20,q[1]],[p[0],Y+20,p[1]],[e[0],Y+17.0,e[1]],{color:0xc9cdd0,kind:'zinc'})
      // Felt in three steps, and its roof.
      const yaw=Math.atan2(at(k,1)[0]-at(k,0)[0],at(k,1)[1]-at(k,0)[1])
      for(let j=0;j<4;j++){const m=at(k,(j+.5)/4),n=at(k+1,(j+.5)/4),y=1.2+(2*j+2)*1.5,w=Math.hypot(n[0]-m[0],n[1]-m[1])+1.2,p2=Math.hypot(at(k,1)[0]-at(k,0)[0],at(k,1)[1]-at(k,0)[1])/4+.2;solid((m[0]+n[0])/2,y/2,(m[1]+n[1])/2,w,y,p2,{yaw,tag:'casa'})}
      {const m=at(k,.55),n=at(k+1,.55),w=Math.hypot(n[0]-m[0],n[1]-m[1])+2;const fundo=Math.hypot(at(k,1)[0]-at(k,.1)[0],at(k,1)[1]-at(k,.1)[1]);solid((m[0]+n[0])/2,18.58,(m[1]+n[1])/2,w,.24,fundo,{yaw,slope:3/fundo,grip:false});ctx.laje([e,p,q,f].map(([X,Z],i)=>[X,Y+(i%3?20.2:17.2),Z]))
       if(k%2===0){const g=at(k,.12),l=Math.hypot(p[0]-g[0],p[1]-g[1]),ux=-.3*(p[1]-g[1])/l,uz=.3*(p[0]-g[0])/l;ctx.laje([[g[0]+ux,Y+17.65,g[1]+uz],[p[0]+ux,Y+20.25,p[1]+uz],[p[0]-ux,Y+20.25,p[1]-uz],[g[0]-ux,Y+17.65,g[1]-uz]])}}
    }
    // The track round the pitch, in lanes.
    const [ex,ez,el,ew,eyaw]=d.campos.reduce((a,c)=>c[2]*c[3]>a[2]*a[3]?c:a),reta=42,R0=ew/2+1.5,R1=R0+8.6,volta=[];for(let i=0;i<=20;i++)volta.push([Math.sin(-Math.PI/2+i*Math.PI/20),Math.cos(-Math.PI/2+i*Math.PI/20),1]);for(let i=0;i<=20;i++)volta.push([Math.sin(Math.PI/2+i*Math.PI/20),Math.cos(Math.PI/2+i*Math.PI/20),-1]);volta.push(volta[0])
    b.push(ex,Y+.06,ez,eyaw);const at2=(p,R)=>[p[0]*R,p[1]*R+p[2]*reta];for(let i=1;i<volta.length;i++)for(const [r0,r1,c,y] of [[R0,R1,{color:0xb5482f,kind:'sand'},.012],...[0,1,2,3,4,5,6].map(k=>[R0+k*(R1-R0)/6-.05,R0+k*(R1-R0)/6+.05,{color:0xf4f1e8,kind:'paint'},.022])]){const [p,q]=[volta[i-1],volta[i]],A=at2(p,r0),B=at2(q,r0),C=at2(q,r1),D=at2(p,r1);b.quad([A[0],y,A[1]],[D[0],y,D[1]],[C[0],y,C[1]],[B[0],y,B[1]],c)}b.pop()
    // Towers of lights.
    for(const [x,z] of [[-254,-1180],[-246,-1062]]){b.rod([x,Y,z],[x,Y+31,z],.55,steel,10,.35).box(x,Y+31.6,z,1,4.4,7,{color:0x3a3e44,kind:'iron'});for(let i=0;i<12;i++)b.box(x-.55,Y+30.3+1.3*(i%3),z-2.4+1.6*Math.floor(i/3),.12,.9,1.1,{color:0xfff6dc,kind:'paint',glow:.75});solid(x,15.5,z,1.2,31,1.2,{r:.6,tag:'prop'})}
  }
  // The pitches: stripes, lines and goals.
  for(const [x,z,l,w,yaw] of d.campos){
    const {b}=cell(x,z),L=l/2-2.5,W=w/2-2,k=Math.min(1,w/66),risco={color:0xf4f4ee,kind:'paint'},linha=(x,z,w,p)=>b.box(x,.015,z,w,.03,p,risco);b.push(x,Y+.07,z,yaw);b.box(0,-.03,0,w,.04,l,{color:0x4f8a3a,kind:'leaf'});const n=Math.round(l/12);for(let i=0;i<n;i+=2)b.box(0,-.014,-l/2+(i+.5)*l/n,w-.4,.02,l/n,{color:0x5f9a44,kind:'leaf'})
    for(const s of [-1,1]){linha(s*W,0,.16,2*L);linha(0,s*L,2*W,.16);linha(0,s*(L-16*k),40*k,.16);for(const o of [-1,1]){linha(o*20*k,s*(L-8*k),.16,16*k);b.rod([o*3.66*k,0,s*L],[o*3.66*k,2.44,s*L],.07,branco,8)}b.rod([-3.66*k,2.44,s*L],[3.66*k,2.44,s*L],.07,branco,8)}
    linha(0,0,2*W,.16);for(let i=0;i<28;i++){const a=i/28*6.283,R=9.15*k;b.push(R*Math.cos(a),0,R*Math.sin(a),-a).box(0,.015,0,.16,.03,2.1*k,risco).pop()}b.pop()
  }
  // --- The stops down the middle of the avenues ----------------------------------------------------
  for(const e of d.especiais)if(e.tipo==='estacao'){
    const {x,z,l,w,n}=e,yaw=e.yaw,{b,p}=cell(x,z),W=Math.max(3.4,w),q=K(x,z,yaw),metal={color:0xe9ecec,kind:'zinc'},azul={color:0x1f6f9a,kind:'paint'},vid={color:0xb9d3d8,kind:'zinc'};b.push(x,Y,z,yaw)
    b.box(0,.42,0,l,.84,W,stone).box(0,.86,0,l-.3,.06,W-.3,{color:0xd9d2c4,kind:'stone'});const m=Math.round(l/5)
    for(let k=0;k<=m;k++)for(const s of [-1,1])b.box(-l/2+.4+k*(l-.8)/m,2.4,s*(W/2-.3),.14,3.1,.14,steel)
    for(let k=0;k<m;k++)for(const s of [-1,1])if(k%3!==1)b.box(-l/2+.4+(k+.5)*(l-.8)/m,1.42,s*(W/2-.3),(l-.8)/m-.2,1.0,.05,vid).box(-l/2+.4+(k+.5)*(l-.8)/m,1.96,s*(W/2-.3),(l-.8)/m,.06,.08,steel)
    // An arched roof.
    const R=8;for(let i=0;i<R;i++){const a=-1+2*i/R,c=-1+2*(i+1)/R,H=u=>3.95+1.1*(1-u*u)*Math.min(1,W/7),B=W/2+1.1;b.quad([-l/2-1,H(c),c*B],[l/2+1,H(c),c*B],[l/2+1,H(a),a*B],[-l/2-1,H(a),a*B],metal).quad([-l/2-1,H(a)-.12,a*B],[l/2+1,H(a)-.12,a*B],[l/2+1,H(c)-.12,c*B],[-l/2-1,H(c)-.12,c*B],{color:0xc9d2d4,kind:'zinc'})}
    for(const s of [-1,1])b.box(0,3.86,s*(W/2+1.08),l+2,.34,.12,azul);for(let k=0;k<Math.floor(l/9);k++)b.box(-l/2+6+k*9,1.35,0,2.6,.08,.5,{color:0xb88a56,kind:'wood'}).box(-l/2+6+k*9,1.1,0,2.3,.45,.12,steel);b.pop()
    const i=placas.estacao(n);if(i>=0)for(const s of [-1,1])for(const o of l>40?[-.3,.3]:[0]){const c=q(o*l,s*(W/2+1.16));placas.placa(p,i,c[0],Y+3.86,c[1],yaw+(s>0?0:Math.PI),4.4,1.1)}
    solid(x,.42,z,l,.84,W,{yaw,tag:'kerb',grip:false});solid(x,4.5,z,l+2,.9,W+1.6,{yaw,tag:'prop'});for(const s of [-1,1])for(let k=0;k<m;k++)if(k%3!==1){const c=q(-l/2+.4+(k+.5)*(l-.8)/m,s*(W/2-.3));solid(c[0],2.4,c[1],(l-.8)/m-.2,3.1,.14,{yaw,tag:'prop',grip:false,camera:false})}
  }
  // --- The two round theatres of the Martim Cererê, once water tanks -----------------------------------
  for(const [e,c] of [[d.especiais.find(e=>/Yguá/.test(e.tipo)),0xd9682a],[d.especiais.find(e=>/Pyguá/.test(e.tipo)),0x3f7fb8]])if(e){const {b}=cell(e.x,e.z);b.rod([e.x,Y,e.z],[e.x,Y+7.5,e.z],9.8,{color:0xe9d9b8,kind:'paint'},36).rod([e.x,Y+7.5,e.z],[e.x,Y+9.4,e.z],10.3,{color:0x9c4a33,kind:'stone'},36,.5);for(let k=0;k<18;k++){const a=k/18*6.283;b.push(e.x+9.84*Math.cos(a),Y+3.4,e.z+9.84*Math.sin(a),Math.PI/2-a).box(0,0,0,1.7,k%2?3.2:2,.1,{color:k%3?c:0xf2c21f,kind:'paint'}).pop()}solid(e.x,3.8,e.z,19.4,7.6,19.4,{r:9.7});solid(e.x,8.3,e.z,10,1.4,10,{r:5,grip:false})}

  // --- Filling stations -------------------------------------------------------------------------------
  for(const l of lista)if(l.t===POSTO){
    const {b,s}=cell(l.x,l.z),q=K(l.x,l.z,l.yaw),W=l.w*.62,P=l.p*.44,ver={color:0x1f7a3a,kind:'paint'},ama={color:0xf2c21f,kind:'paint'};b.push(l.x,Y,l.z,l.yaw);b.box(0,.03,0,l.w,.08,l.p,{color:0x8f8c86,kind:'stone'})
    b.box(0,5.6,l.p*.16,W,.9,P,ama).box(0,5.3,l.p*.16,W+.1,.24,P+.1,ver).box(0,6.08,l.p*.16,W-.4,.06,P-.4,{color:0xb4b8b8,kind:'zinc'});for(const X of [-W*.36,W*.36])for(const Z of [l.p*.16-P*.34,l.p*.16+P*.34])b.rod([X,0,Z],[X,5.2,Z],.16,branco,10)
    for(const X of [-W*.2,W*.2]){b.box(X,.2,l.p*.16,1.2,.24,P*.62,{color:0xe9e4d8,kind:'stone'});for(const Z of [-1,1])b.box(X,1.1,l.p*.16+Z*P*.17,.7,1.7,.5,Z>0?{color:0xc8302a,kind:'paint'}:ver).box(X,1.55,l.p*.16+Z*P*.17,.74,.4,.4,{color:0x1d2126,kind:'glass'})}
    const h=4.2,D=l.p*.24;b.box(0,h/2,-l.p/2+D/2+.3,l.w*.8,h,D,{color:0xf1ece0,kind:'paint'}).box(0,h+.2,-l.p/2+D/2+.3,l.w*.8+.4,.4,D+.4,ver).box(0,1.6,-l.p/2+D+.34,l.w*.5,2.2,.1,{color:0x35515e,kind:'glass',glow:.1}).pop()
    const c=q(0,l.p*.16+P/2+.06);sign(s,IPE,c[0],Y+5.6,c[1],l.yaw,Math.min(7,W*.6),.05,.9);const f=q(0,-l.p/2+D+.42);sign(s,IPE,f[0],Y+3.55,f[1],l.yaw,4.6,.05)
    const t=q(-l.w/2+1.4,l.p/2-1.2);b.rod([t[0],Y,t[1]],[t[0],Y+8.4,t[1]],.14,steel,8);for(const o of [0,Math.PI])sign(s,IPE,t[0]+Math.sin(l.yaw+o)*.2,Y+7.6,t[1]+Math.cos(l.yaw+o)*.2,l.yaw+o,4.2,.1)
    const g=q(0,l.p*.16);solid(g[0],5.6,g[1],W,1.0,P,{yaw:l.yaw});const e=q(0,-l.p/2+D/2+.3);solid(e[0],h/2,e[1],l.w*.8,h,D,{yaw:l.yaw});for(const X of [-W*.36,W*.36])for(const Z of [l.p*.16-P*.34,l.p*.16+P*.34]){const c=q(X,Z);solid(c[0],2.6,c[1],.34,5.2,.34,{r:.17,tag:'prop',grip:false,camera:false})}
    for(const X of [-W*.2,W*.2]){const c=q(X,l.p*.16);solid(c[0],1,c[1],1,2,P*.55,{yaw:l.yaw,tag:'prop',grip:false})}
  }
  // --- The fair in the square of the old station: awnings in rows ---------------------------------------
  for(const [x,z,k,c] of d.feira){
    const {b}=cell(x,z),a={color:[0x1f6fc4,0xf2c21f,0xd8302a,0x2f8f55,0xf4f1e8,0xe2571c,0x1f6fc4,0x7a3f9a][c],kind:'cloth'},s={color:c%2?0xf4f1e8:a.color,kind:'cloth'},y=Y+.07;for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])b.rod([x+i*1.5,y,z+j*1.5],[x+i*1.5,y+2.3,z+j*1.5],.03,steel,3)
    const q=[[-1.65,1.65],[1.65,1.65],[1.65,-1.65],[-1.65,-1.65]];for(let i=0;i<4;i++){const [e,f]=[q[i],q[(i+1)%4]];b.tri([x+e[0],y+2.3,z+e[1]],[x+f[0],y+2.3,z+f[1]],[x,y+3.3,z],i%2?s:a);b.quad([x+e[0],y+2.02,z+e[1]],[x+f[0],y+2.02,z+f[1]],[x+f[0],y+2.3,z+f[1]],[x+e[0],y+2.3,z+e[1]],a)}
    solid(x,2.6,z,3.2,.5,3.2,{tag:'prop'})
  }
  // --- The names cut over their doors --------------------------------------------------------------------
  d.letreiros.forEach(([,x,z,yaw,l,h],i)=>{const {p}=cell(x,z),w=Math.min(l*.8,h>30?16:11),y=h>30?h-3.4:Math.min(h-1.6,h>9?8.0:h-1.3);placas.placa(p,placas.casa(i),x+Math.sin(yaw)*(/ESMERALDAS/.test(d.letreiros[i][0])?.66:.10),Y+y,z+Math.cos(yaw)*(/ESMERALDAS/.test(d.letreiros[i][0])?.66:.10),yaw,w,w*.16)})

  const mat=ctx.material({name:'Marcos',side:T.DoubleSide})
  function mostra(){
    for(const c of cel.values())for(const [q,m,n] of [[c.b,mat,'Marcos'],[c.s,papel,'Letreiros'],[c.p,nome,'Placas']]){if(!q.indexCount)continue;const g=n==='Marcos'?deepen(q.geometry(true)):q.geometry(true);g.computeBoundingSphere();const o=new T.Mesh(g,m);o.name=n;o.castShadow=n==='Marcos';o.receiveShadow=true;ctx.scene.add(o)}
  }
  return {mostra,jets,cell}
}
