// What stands in a street of Tokyo: the concrete posts and their wires, the
// lamps, the machines that sell drinks, what each shop puts by its door, the
// letter boxes, the bus stops, the way down to the underground, the red
// gates of a shrine and the good dog waiting by the station.
import {leve} from '../../leve.js'
import * as T from 'three'
import {Batch,rng} from '../../world/batch.js'
import {deepen} from '../goiania.js'
import {lamplight} from '../letreiros.js'

const LADO=leve?65:130,TAM=2*Math.PI
export function rua(ctx,d,{Y,placas,fora=()=>false}){
  const K=1/d.k,r=rng(4242),cel=new Map(),low=ctx.low,{papel,face,lojas}=placas
  // Small things by the square of ground: `p` plain, `g` off the sheet of signs.
  const celula=(x,z)=>{const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);if(!cel.has(k))cel.set(k,{p:new Batch(),g:new Batch(),alto:new Batch()});return cel.get(k)}
  const tinta=(c,glow=0)=>({color:c,kind:'paint',glow}),ferro=c=>({color:c,kind:'iron'}),pano=(c,glow=.05)=>({color:c,kind:'cloth',glow}),pedra=c=>({color:c,kind:'stone'}),luz=(c,glow=.9)=>({color:c,kind:'plain',glow}),madeira=c=>({color:c,kind:'wood'})
  const poste=(x,z,h,w=.3)=>ctx.solid(x,Y+h/2,z,w,h,w,{r:w/2,tag:'prop',grip:false,roof:false,camera:false}),bloco=(x,y,z,w,h,p,yaw=0)=>ctx.solid(x,Y+y,z,w,h,p,{yaw,tag:'prop',grip:false})
  const N=d.oyaw.length,obj=i=>({k:d.ok[2*i],v:d.ok[2*i+1],yaw:-d.oyaw[i]/1e4,x:d.ox[2*i]*K,z:d.ox[2*i+1]*K,s:d.os[i]/50})

  // --- Posts, and the wires from one to the next ------------------------------
  const postes=[],acesas=[],lampadas=[],concreto=pedra(0xb4b0a8),fio={color:0x1f2024,kind:'iron'},topo=(x,z)=>{let b=null,q=9;for(const p of postes){const e=(p.x-x)**2+(p.z-z)**2;if(e<q){q=e;b=p}}return b}
  for(let i=0;i<N;i++){const o=obj(i);if(o.k===1&&!fora(o.x,o.z))postes.push({...o,h:9.6+1.4*r(),viz:[]})}
  for(let i=0;i<d.fio.length;i+=4){const a=topo(d.fio[i]*K,d.fio[i+1]*K),b=topo(d.fio[i+2]*K,d.fio[i+3]*K);if(a&&b&&a!==b){a.viz.push(b);b.viz.push(null);if(a.rumo==null)a.rumo=b.rumo=Math.atan2(b.x-a.x,b.z-a.z)}}
  postes.forEach((o,n)=>{
    const {p:b}=celula(o.x,o.z),{alto}=celula(o.x,o.z),h=o.h,a=o.rumo??o.yaw
    alto.push(o.x,Y,o.z,a).rod([0,-.1,0],[0,h,0],.17,concreto,low?6:9,.12).box(0,h-.35,0,1.9,.10,.10,ferro(0x8d9296)).box(0,h-1.15,0,1.5,.10,.10,ferro(0x8d9296))
    if(n%3===0)alto.rod([.44,h-2.9,0],[.44,h-1.9,0],.30,ferro(0x9aa0a4),low?7:11).box(.2,h-2.4,0,.3,.08,.08,ferro(0x8d9296))
    alto.pop();for(const X of [-.85,-.3,.3,.85])b.push(o.x,Y,o.z,a).rod([X,h-.3,0],[X,h-.1,0],.05,tinta(0xf0eee6),5).pop()
    // The striped sleeve at its foot, and a plate or two.
    b.push(o.x,Y,o.z,a).rod([0,1.0,0],[0,2.1,0],.185,tinta(0xf2c21f),9).pop();for(let k=0;k<3;k++)b.push(o.x,Y,o.z,a).rod([0,1.12+k*.36,0],[0,1.28+k*.36,0],.19,tinta(0x1d1e22),9).pop()
    poste(o.x,o.z,h)
    for(const v of o.viz)if(v){
      const l=Math.hypot(v.x-o.x,v.z-o.z);if(l>62)continue
      const cx=Math.cos(a),cz=-Math.sin(a),e=celula((o.x+v.x)/2,(o.z+v.z)/2).p
      for(const [X,dy,R,q] of low?[[-.85,-.1,.022,.5],[.85,-.1,.022,.5],[0,-1.9,.045,.8]]:[[-.85,-.1,.018,.45],[-.3,-.1,.018,.5],[.3,-.1,.018,.42],[.85,-.1,.018,.48],[-.6,-1.1,.03,.6],[.1,-1.95,.05,.8],[.12,-2.35,.034,.9]]){
        const A=[o.x+cx*X,Y+o.h+dy,o.z+cz*X],B=[v.x+cx*X,Y+v.h+dy,v.z+cz*X];let p=A;for(let j=1;j<=3;j++){const u=j/3,c=[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-4*q*(l/34)*u*(1-u),A[2]+(B[2]-A[2])*u];e.rod(p,c,R,fio,3);p=c}
      }
    }
  })
  // --- Lamps --------------------------------------------------------------------
  const cinza=ferro(0x4a5058),claro=luz(0xfff0cf,.85)
  function lampada(x,z,yaw){
    const {alto:b}=celula(x,z);b.push(x,Y,z,yaw).rod([0,0,0],[0,7.2,0],.085,cinza,low?5:8,.06).rod([0,0,0],[0,.5,0],.15,cinza,8).rod([0,7.1,0],[0,7.5,1.0],.045,cinza,5).box(0,7.5,1.5,.24,.09,1.0,cinza).box(0,7.44,1.5,.18,.03,.86,claro).pop()
    lampadas.push({x,z,yaw});acesas.push([x+Math.sin(yaw)*1.5,Y+7.35,z+Math.cos(yaw)*1.5]);poste(x,z,7.2,.2);ctx.solid(x+Math.sin(yaw)*1.0,Y+7.5,z+Math.cos(yaw)*1.0,.12,.12,2.0,{yaw,tag:'barra',grip:false,camera:false})
  }
  for(let i=0;i<N;i++){const o=obj(i);if(o.k===2&&!fora(o.x,o.z))lampada(o.x,o.z,o.yaw)}
  lamplight(ctx,acesas,Y)

  // --- Machines that sell drinks: lit rows of cans behind their window ----------
  const LATAS=[0xd8322a,0x1f6fc4,0xf2c21f,0x2f8f55,0xf4f1e8,0xe2571c,0x7a3f9a,0x27b0a8,0x2b1a12],CORPO=[0xd8261c,0xf4f4f0,0x1f5fb8,0xf4f4f0,0x1f8f5a]
  function maquina(b,X,Z,c){
    b.box(X,.93,Z,.98,1.82,.70,tinta(c)).box(X,1.28,Z+.355,.86,.86,.02,luz(0xf4f8ff,.55)).box(X,.44,Z+.355,.62,.16,.02,ferro(0x17181c)).box(X+.36,.72,Z+.36,.12,.18,.02,ferro(0x9aa0a4))
    for(let j=0;j<3;j++){for(let i=0;i<6;i++)b.box(X-.34+i*.136,1.56-j*.27,Z+.375,.075,.17,.02,luz(LATAS[Math.floor(r()*9)],.75));b.box(X,1.45-j*.27,Z+.372,.82,.03,.012,luz(0xffb0a0,.5))}
  }
  for(const [x,z,yaw,n] of d.maquinas){
    if(fora(x,z))continue
    const {p:b}=celula(x,z);b.push(x,Y+.05,z,yaw);for(let k=0;k<n;k++)maquina(b,(k-(n-1)/2)*1.04,0,CORPO[Math.floor(r()*5)]);b.pop()
    bloco(x,.96,z,n*1.04,1.9,.72,yaw);ctx.glow?.(x+Math.sin(yaw)*1.2,Y+1.4,z+Math.cos(yaw)*1.2,4.5,0xdfeaff,.35)
  }

  // --- By the shops' doors ----------------------------------------------------
  const VIVAS=[0xd8261c,0x1f3f8a,0xf2a01c,0x1f7a4a,0x7a2f9a,0xe2578a,0x17181c,0x27a0b0]
  for(const l of lojas){
    if(fora(l.x,l.z))continue
    const {p:b,g}=celula(l.x,l.z),s=(l.s*7.31+l.id*.137)%1,c=VIVAS[(l.id*5+Math.floor(l.s*31))%8],W=Math.min(l.w-.5,4.4);b.push(l.x,Y+.05,l.z,l.yaw)
    if(s<.20){
      // A split curtain over the way in, on its pole.
      const n=W>3?5:4,w=Math.min(W*.62,2.6)/n;b.rod([-n*w/2-.15,2.42,.13],[n*w/2+.15,2.42,.13],.025,madeira(0x7a5a36),5);for(let k=0;k<n;k++){const X=(k-(n-1)/2)*w;b.box(X,2.02,.13,w-.03,.78,.02,pano(c,.16));b.box(X,2.02,.145,w*.42,.30,.01,pano(0xf4f1e8,.3))}
    }else if(s<.36){
      // Red paper lanterns, in a row.
      const n=Math.max(2,Math.min(5,Math.round(W/1.0))),cor=s<.31?0xe8321c:0xf4ead2;for(let k=0;k<n;k++){const X=(k-(n-1)/2)*.95;b.rod([X,2.86,.34],[X,2.95,.20],.012,ferro(0x1a1613),3).sphere(X,2.55,.34,.20,.27,.20,luz(cor,.62),low?7:10,low?5:7).rod([X,2.80,.34],[X,2.86,.34],.11,ferro(0x1a1613),8).rod([X,2.24,.34],[X,2.30,.34],.11,ferro(0x1a1613),8)}
      ctx.glow?.(l.x+Math.sin(l.yaw),Y+2.4,l.z+Math.cos(l.yaw),4.5,0xff7a3a,.5)
    }else if(s<.50){
      // An awning, striped.
      const n=Math.max(3,Math.round(W/.6)),w=W/n,q=pano(0xf4f0e6);for(let k=0;k<n;k++){const a=-W/2+k*w,e=a+w,f=k%2?q:pano(c);b.quad([a,2.42,1.15],[e,2.42,1.15],[e,2.86,.1],[a,2.86,.1],f).quad([a,2.24,1.16],[e,2.24,1.16],[e,2.43,1.16],[a,2.43,1.16],f)}
    }else if(s<.62){
      // Tall narrow flags on their poles, one each side.
      for(const X of [-W*.42,W*.42]){b.rod([X,0,.75],[X,2.55,.75],.018,ferro(0xd9dde2),4).rod([X,2.5,.75],[X,2.5,1.2],.012,ferro(0xd9dde2),3).box(X,.05,.75,.3,.1,.3,ferro(0x2b2d31));}
      b.pop();g.push(l.x,Y+.05,l.z,l.yaw);for(const X of [-W*.42,W*.42]){g.push(X,1.45,.98,Math.PI/2);face(g,'ban',l.id,.40,2.0,0,.02,true);g.pop()}g.pop();b.push(l.x,Y+.05,l.z,l.yaw)
    }else if(s<.70){
      // Machines with a claw, for soft toys.
      const n=Math.max(1,Math.min(3,Math.floor(W/1.2)));for(let k=0;k<n;k++){const X=(k-(n-1)/2)*1.15,q=[0xff6fb0,0x7a5aff,0x3fd0e0][k%3];b.box(X,.45,.55,1.0,.9,.85,tinta(q)).box(X,1.92,.55,1.0,.24,.85,luz(q,.8)).box(X,.97,.55,.96,.06,.8,tinta(0xf4f1e8));for(const a of [-.47,.47])for(const e of [.15,.95])b.box(X+a,1.4,e,.05,.85,.05,ferro(0xd9dde2));for(let j=0;j<7;j++)b.sphere(X-.32+.105*j,1.10+.06*(j%2),.35+.1*(j%4),.12,.12,.12,luz(LATAS[(j+k)%8],.45),7,5);b.rod([X,1.8,.55],[X,1.5,.55],.015,ferro(0x9aa0a4),4);b.box(X,1.45,.55,.16,.08,.16,ferro(0x9aa0a4))}
      bloco(l.x+Math.sin(l.yaw)*.55,1,l.z+Math.cos(l.yaw)*.55,n*1.15,2,.9,l.yaw);ctx.glow?.(l.x+Math.sin(l.yaw)*1.4,Y+1.6,l.z+Math.cos(l.yaw)*1.4,5,0xff9ae0,.6)
    }else if(s<.82){
      // The day's dishes on a board, and crates.
      const X=W*.34;b.push(X,0,1.0,.25).box(0,.52,0,.62,1.0,.06,ferro(0x1d2a22)).box(0,.62,.035,.50,.12,.01,tinta(0xf4f1e8,.1)).box(0,.42,.035,.42,.05,.01,tinta(0xf2c21f,.1)).box(0,.30,.035,.46,.05,.01,tinta(0xf4f1e8,.1)).pop();for(let k=0;k<3;k++)b.box(-W*.36+(k%2)*.1,.18+.33*k,.42,.62,.30,.42,tinta([0xe8b21f,0xd8322a,0x1f6fc4][(k+l.id)%3]))
    }else if(s<.90){for(const X of [-W*.4,W*.4])b.rod([X,0,.5],[X,.5,.5],.24,pedra(0x8d8880),8,.30).sphere(X,.95,.5,.40,.50,.40,{color:0x4f8a3a,kind:'leaf'},8,6)}
    b.pop()
    if(l.s<.55)ctx.glow?.(l.x+Math.sin(l.yaw)*1.6,Y+2.6,l.z+Math.cos(l.yaw)*1.6,6.5,[0xffd9a0,0xfff0d8,0xff9ac0,0xa8d8ff,0xffc07a][l.id%5],.34)
  }

  // --- The rest, each where it is --------------------------------------------------
  const vermelho=tinta(0xd8261c),torii=(b,s)=>{b.rod([-1.9*s,0,0],[-1.75*s,4.2*s,0],.20*s,vermelho,12,.17*s).rod([1.9*s,0,0],[1.75*s,4.2*s,0],.20*s,vermelho,12,.17*s).box(0,3.35*s,0,4.3*s,.24*s,.22*s,vermelho).box(0,3.78*s,0,.3*s,.62*s,.16*s,vermelho);for(let k=-4;k<=4;k++)b.box(k*.62*s,(4.36+.012*k*k)*s,0,.64*s,.30*s,.34*s,vermelho).box(k*.62*s,(4.56+.012*k*k)*s,0,.66*s,.12*s,.42*s,ferro(0x24262b));for(const X of [-1.9,1.9])b.rod([X*s,0,0],[X*s,.35*s,0],.26*s,ferro(0x24262b),12)}
  for(let i=0;i<N;i++){
    const o=obj(i);if(fora(o.x,o.z))continue
    const {x,z,yaw}=o,{p:b,g}=celula(x,z),at=(X,Z)=>[x+X*Math.cos(yaw)+Z*Math.sin(yaw),z-X*Math.sin(yaw)+Z*Math.cos(yaw)]
    b.push(x,Y+.05,z,yaw)
    if(o.k===9){b.rod([0,0,0],[0,.35,0],.10,vermelho,8).box(0,.85,0,.56,1.0,.46,vermelho).box(0,1.38,0,.60,.08,.50,vermelho).box(0,1.05,.235,.40,.05,.01,ferro(0x17181c));bloco(x,.7,z,.56,1.4,.5,yaw)}
    else if(o.k===10){const q={color:0x9cc4d4,kind:'glass',glow:.12},f=ferro(0x2f8f6a);for(const a of [-.42,.42])for(const e of [-.42,.42])b.box(a,1.1,e,.06,2.2,.06,f);b.box(0,2.28,0,.96,.18,.96,f).box(0,1.2,-.42,.8,1.8,.02,q).box(-.42,1.2,0,.02,1.8,.8,q).box(.42,1.2,0,.02,1.8,.8,q).box(0,1.25,-.28,.34,.42,.18,tinta(0x3fae5a)).box(0,2.17,0,.7,.03,.7,luz(0xfff6e0,.7));bloco(x,1.15,z,.9,2.3,.9,yaw)}
    else if(o.k===6){b.rod([0,0,0],[0,2.5,0],.04,ferro(0xd9dde2),6).rod([0,2.45,-.03],[0,2.45,.03],.30,tinta(0x1f6fc4),18).rod([0,2.45,-.035],[0,2.45,.035],.22,tinta(0xf4f1e8),18).box(0,1.35,0,.36,.6,.05,tinta(0xf4f1e8)).box(0,.06,0,.36,.12,.36,pedra(0x8d8880));if(o.v%2===0||r()<.4){for(const a of [-1.5,1.5])b.rod([a,0,-.9],[a,2.5,-.9],.045,ferro(0x5d6468),6);b.box(0,2.55,-.5,3.6,.08,1.5,{color:0x9cc4d4,kind:'glass',glow:.1}).box(0,.46,-.85,2.4,.06,.36,madeira(0xb88a56));bloco(...(([a,c])=>[a,2.55,c])(at(0,-.5)),3.6,.12,1.5,yaw)}}
    else if(o.k===7){b.box(0,.45,0,1.7,.07,.42,madeira(0xb88a56)).box(-.65,.21,0,.08,.42,.38,ferro(0x4a5058)).box(.65,.21,0,.08,.42,.38,ferro(0x4a5058));bloco(x,.25,z,1.7,.5,.42,yaw)}
    else if(o.k===13){for(let k=0;k<5;k++){const X=(k-2)*.5,c=ferro(LATAS[(k+i)%9]);for(const Z of [-.5,.5])b.rod([X-.02,.33,Z],[X+.02,.33,Z],.33,ferro(0x1b1b1e),12);b.rod([X,.33,-.5],[X,.75,-.12],.025,c,4).rod([X,.33,.5],[X,.85,.32],.025,c,4).rod([X,.75,-.12],[X,.78,.34],.025,c,4).rod([X,.33,0],[X,.75,-.12],.025,c,4).box(X,.88,-.16,.12,.05,.24,ferro(0x1b1b1e)).rod([X-.24,.98,.36],[X+.24,.98,.36],.016,ferro(0x9aa0a4),4).box(X,.82,.58,.28,.2,.24,ferro(0x9aa0a4))}bloco(x,.45,z,2.5,.9,1.6,yaw)}
    else if(o.k===16){b.rod([0,0,0],[0,.75,0],.12,vermelho,8).sphere(0,.78,0,.13,.10,.13,vermelho,8,5).rod([-.22,.5,0],[.22,.5,0],.07,vermelho,6);poste(x,z,.8,.3)}
    else if(o.k===11){
      // Down to the underground: a glass box over the stairs, its light on.
      const f=ferro(0x3a5a8a),q={color:0x9cc4d4,kind:'glass',glow:.14};for(const X of [-1.5,1.5])for(const Z of [-2.6,0,2.6])b.box(X,1.3,Z,.10,2.6,.10,f);b.box(0,2.68,0,3.5,.20,5.8,tinta(0xf4f4f0)).box(0,2.56,0,3.0,.04,5.2,luz(0xf4f8ff,.8)).box(-1.5,1.2,0,.04,1.9,5.0,q).box(1.5,1.2,0,.04,1.9,5.0,q).box(0,1.2,-2.6,2.9,1.9,.04,q).box(0,.03,0,2.8,.02,5.1,ferro(0x1a1c20));for(let k=0;k<7;k++)b.box(0,.06,2.3-k*.42,2.7,.03,.10,tinta(0xf2c21f))
      b.pop();g.push(x,Y+.05,z,yaw);g.push(0,2.95,2.72);face(g,'pub',1,2.6,.65,0,.1,true);g.pop().pop();b.push(x,Y+.05,z,yaw)
      for(const X of [-1.5,1.5]){const [a,c]=at(X,0);bloco(a,1.3,c,.16,2.6,5.3,yaw)}{const [a,c]=at(0,-2.6);bloco(a,1.3,c,3,2.6,.16,yaw)}bloco(x,2.7,z,3.5,.24,5.8,yaw)
    }else if(o.k===20){const s=o.s||.8;torii(b,s);for(const X of [-1.85,1.85]){const [a,c]=at(X*s,0);poste(a,c,4*s,.4*s)}{const [a,c]=[x,z];ctx.solid(a,Y+4.4*s,c,5.6*s,.5*s,.4*s,{yaw,tag:'prop',grip:false})}}
    else if(o.k===12&&o.v!==1){
      const m={color:o.v===2?0xa8a49a:0x5c6a56,kind:o.v===2?'stone':'iron'};b.box(0,.35,0,1.0,.7,1.0,pedra(0x8d8880))
      if(o.v===2)b.box(0,1.35,0,.8,1.3,.6,m).box(0,1.75,.34,.9,.12,.12,m).box(0,1.42,.40,.18,.42,.2,m).box(0,1.02,.34,.42,.08,.08,m);else b.rod([0,.7,0],[0,1.5,0],.16,m,9,.20).sphere(0,1.75,0,.15,.18,.15,m,9,7).rod([.2,1.42,0],[.42,1.9,.1],.05,m,6).rod([-.2,1.42,0],[-.38,1.0,.12],.05,m,6)
      bloco(x,.9,z,1,1.8,1,yaw)
    }
    b.pop()
  }
  // The dog who waits: sitting up, one ear down, on his block of stone.
  {const i=[...Array(N).keys()].find(i=>d.ok[2*i]===12&&d.ok[2*i+1]===1);if(i!=null){const o=obj(i),{p:b}=celula(o.x,o.z),m={color:0x4f5a48,kind:'iron'},yaw=2.6;b.push(o.x,Y+.05,o.z,yaw).box(0,.10,0,2.6,.2,2.6,pedra(0xb8ab98)).box(0,.85,0,1.15,1.5,1.35,pedra(0x7d726a)).box(0,1.62,0,1.25,.08,1.45,pedra(0x9a8f86)).box(0,.95,.69,.6,.3,.02,ferro(0xb8925a))
    b.push(0,1.66,0).sphere(0,.34,-.18,.30,.32,.36,m,14,9).rod([0,.42,-.05],[0,1.0,.16],.25,m,12,.19).sphere(0,1.18,.22,.21,.20,.22,m,14,9).rod([0,1.13,.34],[0,1.10,.55],.105,m,10,.075).sphere(0,1.14,.56,.04,.035,.03,ferro(0x1b1d1a),7,5)
    for(const s of [-1,1]){b.rod([s*.14,.02,.30],[s*.13,.62,.16],.062,m,8,.085).box(s*.14,.04,.36,.13,.09,.2,m).sphere(s*.24,.16,.02,.12,.17,.26,m,9,6).box(s*.24,.05,.18,.13,.10,.24,m).sphere(s*.09,1.22,.385,.026,.03,.02,ferro(0x1b1d1a),6,4)}
    b.rod([-.12,1.30,.20],[-.17,1.50,.18],.065,m,6,.015).rod([.12,1.32,.18],[.22,1.30,.26],.06,m,6,.03).rod([.1,.12,-.48],[.26,.30,-.60],.07,m,7,.05).rod([.26,.30,-.60],[.16,.50,-.56],.05,m,7,.02).pop().pop();bloco(o.x,.85,o.z,1.2,1.7,1.4,yaw);bloco(o.x,2.3,o.z,.6,1.3,.8,yaw);ctx.cachorro={x:o.x,z:o.z}}}
  // The marks for a helicopter on the high roofs.
  const giz=tinta(0xf4f4f0,.05),amarelo=tinta(0xf2b81f,.05)
  for(const [x,z,h,R] of d.helipontos){
    if(fora(x,z))continue
    const {alto:b}=celula(x,z),e=Math.max(2.6,R*.82),n=30;b.push(x,Y+h+.05,z,(x*7)%6);for(let k=0;k<n;k++){const a=k*TAM/n,c=a+TAM/n,i0=e*.86;b.quad([i0*Math.sin(a),0,i0*Math.cos(a)],[e*Math.sin(a),0,e*Math.cos(a)],[e*Math.sin(c),0,e*Math.cos(c)],[i0*Math.sin(c),0,i0*Math.cos(c)],amarelo)}
    const q=(x0,x1,z0,z1)=>b.quad([x0,.005,z1],[x1,.005,z1],[x1,.005,z0],[x0,.005,z0],giz);q(-e*.36,-e*.20,-e*.48,e*.48);q(e*.20,e*.36,-e*.48,e*.48);q(-e*.2,e*.2,-e*.08,e*.08);b.pop()
  }
  const chapa=ctx.material({name:'Rua',side:T.DoubleSide}),finos=[]
  for(const {p,g,alto} of cel.values())for(const [b,mat,R,sombra] of [[p,chapa,leve?42:low?70:125,false],[g,papel,leve?42:low?70:125,false],[alto,chapa,leve?70:low?230:380,true]]){
    if(!b.indexCount)continue
    const geo=mat===papel?b.geometry(true):deepen(b.geometry(true));geo.computeBoundingSphere();const m=new T.Mesh(geo,mat);m.name=mat===papel?'Bandeirolas':'Rua';m.castShadow=sombra;m.receiveShadow=true;ctx.scene.add(m);finos.push([m,geo.boundingSphere.center,geo.boundingSphere.radius+R])
  }
  ctx.tick(()=>{const e=ctx.camera?.position;if(e)for(const [m,c,R] of finos)m.visible=c.distanceToSquared(e)<R*R})
  return {postes,lampadas}
}
