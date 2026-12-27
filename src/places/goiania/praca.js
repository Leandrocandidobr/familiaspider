// What makes the square a place to be in and not only to cross: beds of
// flowers under tall palms on both sides of the way, strings of lamps between
// them, the city's name in letters taller than a man, water that jumps out
// of the floor, a playground, tables in the shade, balloons, and pigeons
// that fly off when someone runs at them.
import * as T from 'three'
import {Batch,rng} from '../../world/batch.js'
import {deepen} from '../goiania.js'

const FLOR=[0xf2b81f,0xe0567f,0xe2571c,0x9a4fb0,0xf4f1e8],pedra={color:0xd3cabb,kind:'stone'},ferro={color:0x2f3a33,kind:'iron'},branco={color:0xf4f1ea,kind:'paint'},ripa={color:0xb88a56,kind:'wood'}
// The beds: [x, z, half their length], in pairs along the way.
const LEITO=11,CANTEIROS=[[-3.5,5.5],[10.5,5.5],[24,5.5],[79,5.5],[94.5,5.5]].flatMap(([z,m])=>[[-13,z,m],[13,z,m]])
const PALMAS=CANTEIROS.flatMap(([x,z])=>[[x,z-3.1],[x,z+3.1]])
// For verde.js: the palms, and the flowers at their feet.
export const PLANTIO={palmas:PALMAS.map(([x,z],i)=>[x,z,1.22+.1*((i*7)%4)/4]),
  flores:CANTEIROS.flatMap(([x,z,m],k)=>Array.from({length:12},(_,i)=>[x+(i%2?.95:-.95),z-m+.95+(2*m-1.9)*Math.floor(i/2)/5,.92+.12*((i*5)%3),i*1.7+k,FLOR[(k>>1)%5+(i%4===3?1:0)]??FLOR[0]]))}
// Who walks there: [x, z, towards (x, z), how far, 1, how wide]. The ways the
// map gives through what now are beds give place to these.
export const cruza=([x,z,ux,uz,l])=>{for(let s=0;s<=l;s+=1)for(const [cx,cz,m] of CANTEIROS)if(Math.abs(x+ux*s-cx)<2.6&&Math.abs(z+uz*s-cz)<m+.4)return true;return false}
export const PASSEIO=[[-9.9,-9,0,1,46,1,.5],[9.9,34,0,-1,43,1,.5],[-18.2,4,0,1,32,1,.8],[18.4,36,0,-1,32,1,.8],[-38,32,1,0,76,1,.8],[30,53.5,-1,0,60,1,.9],[-46,75,1,0,36,1,1],[46,75,-1,0,36,1,1],[-8.6,72,0,1,34,1,.6],[8.6,106,0,-1,34,1,.6],[-20,70,0,1,34,1,.8],[20,104,0,-1,34,1,.8]]

const arco=(cx,cy,rx,ry,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)*Math.PI/180;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)]})
// Letters as strokes, a letter one high: [how wide, its strokes].
const A=[[[0,0],[.35,1],[.70,0]],[[.13,.35],[.57,.35]]]
const LETRA={E:[.50,[[[.5,1],[0,1],[0,0],[.5,0]],[[0,.52],[.42,.52]]]],U:[.62,[[[0,1],...arco(.31,.31,.31,.31,180,360,8),[.62,1]]]],G:[.72,[[...arco(.36,.5,.36,.5,42,325,14),[.70,.46],[.42,.46]]]],O:[.74,[arco(.37,.5,.37,.5,0,360,18)]],I:[0,[[[0,0],[0,1]]]],A:[.70,A],'Â':[.70,[...A,[[.17,1.24],[.35,1.40],[.53,1.24]]]],N:[.62,[[[0,0],[0,1],[.62,0],[.62,1]]]]}
const CORES=[0x2f74c8,0xe8742a,0,0xf0a81c,0x2f9e57,0x2f74c8,0xe05a2a,0xd9447f,0x2a9fb0,0x8a4aa0]

// Stripes of cloth on a pole.
function sombrinha(b,x,y,z,r,cor){const n=10,claro={color:0xf6f3ea,kind:'cloth'},pano={color:cor,kind:'cloth'};b.rod([x,y,z],[x,y+2.7,z],.035,{color:0x9aa0a4,kind:'zinc'},6)
  for(let i=0;i<n;i++){const a=i/n*6.283,e=(i+1)/n*6.283,c=i%2?claro:pano,p=[x+r*Math.cos(a),y+2.15,z+r*Math.sin(a)],q=[x+r*Math.cos(e),y+2.15,z+r*Math.sin(e)];b.tri(q,p,[x,y+2.78,z],c).quad([p[0],y+1.93,p[2]],p,q,[q[0],y+1.93,q[2]],c)}}

export function praca(ctx,d,{Y,brilha}){
  const b=new Batch(),low=ctx.low,solid=(x,y,z,w,h,p,o={})=>ctx.solid(x,Y+y,z,w,h,p,o),jets=[],r=rng(4242)
  // --- The beds, the seats before them, the lamps strung across ---
  for(const [x,z,m] of CANTEIROS){
    b.box(x,Y+.22,z,4,.44,2*m,pedra).box(x,Y+.45,z,4.2,.08,2*m+.2,{color:0xe6ddcd,kind:'stone'}).box(x,Y+.47,z,3.5,.08,2*m-.5,{color:0x4f7a33,kind:'leaf'})
    solid(x,.25,z,4.2,.5,2*m+.2,{tag:'kerb',grip:false});const s=Math.sign(x);d.bancos.push([x-s*2.75,z,-s*Math.PI/2])
  }
  const fio={color:0x2a2b30,kind:'iron'},luz=[0xffd98a,0xff8a5c,0x9fe08a,0x8fc7ff,0xffd98a]
  for(let i=0;i<PALMAS.length;i+=4){const zs=[PALMAS[i][1],PALMAS[i+1][1]];for(const z of zs){let p=null;const N=low?8:14;for(let k=0;k<=N;k++){const u=k/N,q=[-13+26*u,Y+8.0-2.3*4*u*(1-u),z+(k%2?.02:-.02)];if(p)b.rod(p,q,.018,fio,3);if(k&&k<N)b.box(q[0],q[1]-.13,q[2],.17,.21,.17,{color:luz[(k+i)%5],kind:'light',glow:1.15});p=q}}}

  // --- EU ♥ GOIÂNIA ---
  {
    const H=2.0,R=.185,z=1.2,vao=.27,texto=[...'EU♥GOIÂNIA'],larg=c=>c==='♥'?.95:LETRA[c][0],extra=i=>i===1||i===2?.20:0
    let W=0;texto.forEach((c,i)=>{W+=larg(c)+(i<texto.length-1?vao+extra(i):0)});W*=H;let x=-W/2
    b.box(0,Y+.24,z,W+1.5,.48,1.5,branco).box(0,Y+.10,z,W+1.9,.20,1.9,pedra).box(0,Y+.36,z+.76,W+1.3,.10,.03,{color:0x2f9e57,kind:'paint'}).box(0,Y+.36,z-.76,W+1.3,.10,.03,{color:0x2f9e57,kind:'paint'})
    solid(0,.24,z,W+1.5,.48,1.5,{tag:'kerb',grip:false});const y0=Y+.48+R
    const L=new Batch()
    texto.forEach((c,i)=>{
      const w=larg(c)*H
      if(c==='♥'){
        // The heart: its outline swept front to back, and both its faces.
        const cor={color:0xe0262f,kind:'paint',glow:.13},n=low?22:36,p=Array.from({length:n},(_,k)=>{const t=k/n*Math.PI*2;return [x+w/2+w*.031*16*Math.sin(t)**3,y0+H*.53+H*.031*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]}),m=[x+w/2,y0+H*.52]
        for(let k=0;k<n;k++){const a=p[k],e=p[(k+1)%n],f=.30,g=.22,i2=q=>[m[0]+(q[0]-m[0])*.86,m[1]+(q[1]-m[1])*.86],A2=i2(a),E2=i2(e)
          for(const s of [1,-1]){const A3=[A2[0],A2[1],z+s*f],E3=[E2[0],E2[1],z+s*f],a3=[a[0],a[1],z+s*g],e3=[e[0],e[1],z+s*g],M=[m[0],m[1],z+s*f];s>0?L.tri(M,E3,A3,cor).quad(a3,A3,E3,e3,cor):L.tri(M,A3,E3,cor).quad(e3,E3,A3,a3,cor)}
          L.quad([a[0],a[1],z-g],[a[0],a[1],z+g],[e[0],e[1],z+g],[e[0],e[1],z-g],cor)}
        solid(x+w/2,.48+H*.5,z,w*.8,H,.6,{tag:'prop',grip:false})
      }else{
        const cor={color:CORES[i],kind:'paint',glow:.13},n=low?7:10
        for(const t of LETRA[c][1]){const q=t.map(([u,v])=>[x+u*H,y0+v*(H-2*R*.4),z]);for(let k=0;k<q.length;k++){if(k)L.rod(q[k-1],q[k],R,cor,n);L.sphere(...q[k],R,R,R,cor,n,6)}}
        solid(x+w/2,.48+H*.5+.1,z,w+2*R,H+2*R,.44,{tag:'prop',grip:false})
      }
      x+=w+(vao+extra(i))*H
    })
    const g=deepen(L.geometry(true),1.45,1),e=new T.Mesh(g,brilha(ctx.material({name:'Letras',side:T.DoubleSide})));g.computeBoundingSphere();e.name='Letras';e.castShadow=true;ctx.scene.add(e)
  }

  // --- Water out of the floor ---
  const x5=(i,z)=>i*3.5+(z>12?.9:-.9)
  // Low before the letters, where one can run through it; tall behind them.
  {b.box(0,Y+.04,11.5,17.5,.09,9,{color:0xa9a298,kind:'stone'}).box(0,Y+.04,-2.6,21,.09,2.2,{color:0xa9a298,kind:'stone'});const bico=(x,z,h,k)=>{b.rod([x,Y+.02,z],[x,Y+.10,z],.28,{color:0x4a4c50,kind:'iron'},12);jets.push([x,z,-h,k,.12])};for(let i=-2;i<=2;i++)for(const z of [9.4,13.6])bico(x5(i,z),z,1.15,.30);for(let i=-3;i<=3;i++)bico(i*3.1,-2.6,5.2-.45*Math.abs(i),.50)}

  // --- Tables in the shade, carts, balloons ---
  const MESA=[[-44.4,46.5],[-38.4,47.6],[-43.8,54.4],[-37.8,55.6]],PANO=[0xd8302a,0x1f8a4a,0xf2a81f,0x1f6fc4]
  MESA.forEach(([x,z],i)=>{b.rod([x,Y+.72,z],[x,Y+.77,z],.78,branco,18).rod([x,Y,z],[x,Y+.72,z],.05,ferro,8).rod([x,Y,z],[x,Y+.05,z],.34,ferro,12);sombrinha(b,x,Y+.1,z,1.75,PANO[i]);for(let k=0;k<4;k++){const a=k*1.571+.5+i,X=x+1.22*Math.cos(a),Z=z+1.22*Math.sin(a);b.rod([X,Y+.42,Z],[X,Y+.47,Z],.21,{color:PANO[(i+1)%4],kind:'paint'},12);for(let e=0;e<3;e++)b.rod([X+.16*Math.cos(e*2.09),Y,Z+.16*Math.sin(e*2.09)],[X+.1*Math.cos(e*2.09),Y+.43,Z+.1*Math.sin(e*2.09)],.018,ferro,4)}
    b.rod([x+.3,Y+.77,z],[x+.3,Y+.93,z],.045,{color:[0xf2a81f,0x8a2f5a,0x5f9a2f,0xe2571c][i],kind:'glass'},8).rod([x-.25,Y+.77,z+.2],[x-.25,Y+.80,z+.2],.14,{color:0xe6b06a,kind:'plain'},10);solid(x,.39,z,1.56,.78,1.56,{r:.78,tag:'prop',grip:false})})
  for(const [x,z,yaw,k] of [[-49.2,50.2,1.57,1],[-41,42.3,3.14,2],[-34.2,50.5,-1.57,0],[21.5,19,-1.2,4],[-21.5,17,1.2,5],[22,82,-1.57,3]]){d.carrinhos.push([x,z,yaw,k]);solid(x,.5,z,1.7,1,.9,{yaw,tag:'prop',grip:false})}
  const balao=(x,z,n)=>{const maos=[x,Y+1.15,z];b.box(x,Y+.5,z,.5,.9,.5,{color:0xe86fa0,kind:'paint'}).rod([x,Y+.95,z],maos,.04,ferro,6);for(let i=0;i<n;i++){const a=i*2.4,R=.95*Math.sqrt((i+.5)/n),h=3.05+.95*(1-R)+.34*r(),p=[x+R*Math.cos(a),Y+h,z+R*Math.sin(a)];b.rod(maos,[p[0],p[1]-.30,p[2]],.007,{color:0xf4f1e8,kind:'cloth'},3).sphere(...p,.27,.33,.27,{color:[0xe0344a,0xf2c21f,0x2f8fe0,0x2fa35a,0xe86fa0,0x8a4aa0,0xf07a2a][i%7],kind:'paint',glow:.06},low?8:12,low?6:8)}solid(x,.5,z,.6,1,.6,{tag:'prop',grip:false})}
  balao(15,35.8,19);balao(32.6,57.2,13)

  // --- The playground ---
  const PX=40.4,PZ=51
  {
    const chao=(x,z,R,c,y)=>b.rod([PX+x,Y+.01,PZ+z],[PX+x,Y+y+.068,PZ+z],R,{color:c,kind:'cloth'},30)
    b.box(PX,Y+.045,PZ,13.4,.09,13,{color:0x3f86c9,kind:'cloth'});chao(-3.4,-2.8,3.0,0xf0923a,.032);chao(3.0,3.4,2.7,0xf2c83a,.032);chao(3.1,-3.2,2.9,0x57b06a,.034);chao(-3.3,3.6,2.3,0xe86f9a,.034)
    const cano=(a,c,R,cor)=>b.rod([PX+a[0],Y+a[1],PZ+a[2]],[PX+c[0],Y+c[1],PZ+c[2]],R,{color:cor,kind:'paint'},8),caixa=(x,y,z,w,h,p,cor,k='paint')=>b.box(PX+x,Y+y,PZ+z,w,h,p,{color:cor,kind:k})
    // The slide's little house.
    for(const a of [-.8,.8])for(const c of [-.8,.8])cano([-4.4+a,0,-2.8+c],[-4.4+a,3.3,-2.8+c],.075,0xf2c21f)
    caixa(-4.4,1.62,-2.8,1.8,.12,1.8,0xd8302a);for(const s of [-1,1])caixa(-4.4,2.05,-2.8+s*.82,1.6,.62,.06,0x2f8fe0);const T0=[PX-4.4,Y+4.35,PZ-2.8],q=[[-1.05,-1.05],[1.05,-1.05],[1.05,1.05],[-1.05,1.05]].map(([a,c])=>[PX-4.4+a,Y+3.25,PZ-2.8+c]);for(let k=0;k<4;k++)b.tri(q[(k+1)%4],q[k],T0,{color:k%2?0xe0344a:0xf07a2a,kind:'paint'})
    for(let k=0;k<6;k++)cano([-5.62+.06*k,.28*k+.2,-3.15],[-5.62+.06*k,.28*k+.2,-2.45],.03,0xf4f1e8);for(const s of [-1,1])cano([-5.7,0,-2.8+s*.36],[-5.2,2.3,-2.8+s*.36],.035,0xf4f1e8)
    // Its chute, bowing out at the foot.
    {const P=[[-3.5,1.68],[-2.4,1.02],[-1.4,.52],[-.7,.30],[-.05,.26]],ama={color:0xf2c21f,kind:'paint'},bor={color:0xe8901a,kind:'paint'};for(let i=1;i<P.length;i++){const [a,h]=P[i-1],[c,k]=P[i],z0=PZ-3.2,z1=PZ-2.4,X0=PX+a,X1=PX+c;b.quad([X0,Y+h,z1],[X1,Y+k,z1],[X1,Y+k,z0],[X0,Y+h,z0],ama).quad([X0,Y+h-.05,z0],[X1,Y+k-.05,z0],[X1,Y+k-.05,z1],[X0,Y+h-.05,z1],bor);for(const z of [z0,z1])b.beam([X0,Y+h+.10,z],[X1,Y+k+.10,z],.07,.24,bor);solid((X0+X1)/2,(h+k)/4,PZ-2.8,c-a,(h+k)/2,.9,{tag:'kerb',grip:false})}}
    solid(PX-4.4,.84,PZ-2.8,1.8,1.68,1.8,{tag:'prop',grip:false})
    // The swings' frame, the pivots of what turns.
    for(const s of [-1,1])for(const c of [-1,1])cano([3.1+s*2.2,2.55,-3.2],[3.1+s*2.45,0,-3.2+c*1.0],.06,0xe0344a);cano([.85,2.55,-3.2],[5.35,2.55,-3.2],.06,0xe0344a);cano([3.0,0,3.4],[3.0,.62,3.4],.13,0x2f8fe0);cano([-3.3,0,3.6],[-3.3,.95,3.6],.07,0xf4f1e8)
    for(const s of [-1,1])solid(PX+3.1+s*2.3,1.25,PZ-3.2,.4,2.5,1.6,{tag:'prop',grip:false,roof:false,camera:false})
    // Spring horses along the edge, and a post of its colour at each corner.
    for(const [x,c] of [[-.9,0x8a4aa0],[.9,0x2fa35a]]){const z=5.4;cano([x,0,z],[x,.42,z],.09,0x3a3d44);b.sphere(PX+x,Y+.62,PZ+z,.20,.20,.42,{color:c,kind:'paint'},10,7).sphere(PX+x,Y+.98,PZ+z+.42,.12,.17,.19,{color:c,kind:'paint'},9,6);cano([x-.28,.88,z+.26],[x+.28,.88,z+.26],.025,0xf4f1e8);caixa(x,.84,z-.1,.22,.05,.3,0xf4f1e8)}
    for(const [x,z,c] of [[-6.6,-6.4,0xe0344a],[6.6,-6.4,0xf2c21f],[6.6,6.4,0x2f8fe0],[-6.6,6.4,0x2fa35a]]){cano([x,0,z],[x,1.0,z],.12,c);b.sphere(PX+x,Y+1.12,PZ+z,.19,.19,.19,{color:0xf6f2e8,kind:'paint'},9,6)}
  }
  const g=deepen(b.geometry(true),1.55,.98);g.computeBoundingSphere();const malha=new T.Mesh(g,ctx.material({name:'Praça',side:T.DoubleSide}));malha.name='Praça';malha.castShadow=true;malha.receiveShadow=true;ctx.scene.add(malha)

  // What swings, tips and turns there.
  const vivo=ctx.material({name:'Praça viva',side:T.DoubleSide,dynamic:true}),peca=(x,y,z,f)=>{const e=new Batch();f(e);const m=new T.Mesh(deepen(e.geometry(true),1.55,.98),vivo);m.position.set(PX+x,Y+y,PZ+z);m.name='Parquinho';m.castShadow=true;m.userData.dynamic=true;ctx.scene.add(m);return m}
  const balanco=[-1.05,1.05].map((o,i)=>peca(3.1+o,2.55,-3.2,e=>{for(const s of [-1,1])e.rod([s*.24,0,0],[s*.24,-1.98,0],.014,{color:0x8d9296,kind:'zinc'},4);e.box(0,-2.0,0,.58,.06,.26,{color:i?0xf2c21f:0x2f8fe0,kind:'paint'})}))
  const gangorra=peca(3.0,.66,3.4,e=>{e.box(0,0,0,3.6,.09,.30,{color:0xe0344a,kind:'paint'});for(const s of [-1,1])e.box(s*1.55,.07,0,.42,.06,.34,{color:0xf2c21f,kind:'paint'}).rod([s*1.22,.04,0],[s*1.22,.34,0],.022,ferro,5).rod([s*1.22,.33,-.18],[s*1.22,.33,.18],.022,ferro,5)})
  const gira=peca(-3.3,.30,3.6,e=>{e.rod([0,-.04,0],[0,.04,0],1.45,{color:0x2f8fe0,kind:'paint'},26);for(let k=0;k<6;k++){const a=k*1.047,c=Math.cos(a),s=Math.sin(a);e.box(1.0*c,.045,1.0*s,.5,.012,.5,{color:k%2?0xf2c21f:0xf4f1e8,kind:'paint'},-a);e.rod([.12*c,.66,.12*s],[1.3*c,.66,1.3*s],.024,{color:0xf4f1e8,kind:'paint'},5).rod([1.3*c,0,1.3*s],[1.3*c,.66,1.3*s],.024,{color:0xf4f1e8,kind:'paint'},5)}});solid(PX-3.3,.17,PZ+3.6,2.8,.34,2.8,{r:1.42,tag:'kerb',grip:false})
  const moveis=[...balanco,gangorra,gira]
  ctx.tick(t=>{
    const e=ctx.camera?.position;if(!e)return;const l=(e.x-PX)**2+(e.z-PZ)**2,v=l<120**2&&e.y<Y+90;malha.visible=(e.x)**2+(e.z-45)**2<(low?420:640)**2
    if(moveis[0].visible!==v)for(const m of moveis)m.visible=v;if(!v)return
    balanco[0].rotation.x=.62*Math.sin(t*2.15);balanco[1].rotation.x=.40*Math.sin(t*2.15+1.9);gangorra.rotation.z=.25*Math.sin(t*1.25);gira.rotation.y=t*.75
  })
  pombos(ctx,{Y})
  return {jets}
}

// Pigeons, in flocks. They peck about; when someone comes at them they go
// up all together, round, and come down somewhere else in the square.
function pombos(ctx,{Y}){
  const PONTOS=[[3.2,36.5],[-17,58],[20,60],[-20,38],[4,20],[-6,78],[22,46],[-24,24],[30,79],[6,-12]],N=ctx.low?6:9,BANDOS=3,n=N*BANDOS,S=1.5
  const c=new Batch(),cinza={color:0x9aa2b2,kind:'cloth'},escuro={color:0x59606e,kind:'cloth'},pe={color:0xd0564a,kind:'plain'}
  c.sphere(0,.13,0,.078,.075,.145,cinza,9,6).sphere(0,.225,.115,.042,.05,.05,{color:0x4f7a74,kind:'cloth'},8,5).sphere(0,.19,.09,.045,.06,.05,{color:0x6a5f8a,kind:'cloth'},8,5).box(0,.222,.172,.018,.016,.035,{color:0x3a3532,kind:'plain'}).box(0,.12,-.185,.075,.014,.12,escuro);for(const s of [-1,1])c.rod([s*.03,0,.01],[s*.03,.08,.01],.008,pe,4)
  const w=new Batch();w.quad([0,0,.075],[.17,.012,.055],[.17,.012,-.075],[0,0,-.085],cinza).quad([.17,.012,.055],[.36,0,-.035],[.34,0,-.10],[.17,.012,-.075],escuro)
  const mat=ctx.material({name:'Pombos',side:T.DoubleSide,dynamic:true}),faz=(b,k)=>{const m=new T.InstancedMesh(deepen(b.geometry(true),1.4,1),mat,k);m.name='Pombos';m.frustumCulled=false;m.castShadow=false;m.userData.dynamic=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(m);return m}
  const corpo=faz(c,n),asa=faz(w,2*n),r=rng(77),M=new T.Matrix4(),L=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s1=new T.Vector3(S,S,S),s2=new T.Vector3(),J=new T.Vector3()
  const bandos=Array.from({length:BANDOS},(_,i)=>({de:PONTOS[i],para:PONTOS[i],t0:-99,dur:0,prox:22+17*i,aves:Array.from({length:N},(_,k)=>{const a=k*2.4+i,R=.7+1.9*Math.sqrt(k/N);return {x:R*Math.cos(a),z:R*Math.sin(a),f:r()*6.28,v:.7+.6*r(),alto:.8+.4*r(),atraso:.35*r(),yaw:r()*6.28}})}))
  let fim=0
  ctx.tick((t,dt,cam,heroi)=>{
    const o=ctx.camera?.position;if(!o)return;const v=o.x*o.x+(o.z-45)**2<150**2;corpo.visible=asa.visible=v;if(!v)return
    const ms=dt||Math.min(.1,Math.max(0,t-fim));fim=t
    bandos.forEach((g,i)=>{
      let voando=t<g.t0+g.dur
      if(!voando){
        g.de=g.para;const h=heroi?Math.hypot(heroi.x-g.de[0],heroi.z-g.de[1]):99,susto=h<6.5&&heroi.y<Y+7
        if(susto||t>g.prox&&g.prox>0){
          // Somewhere no one is, and no other flock.
          let best=g.de,b=-1;for(const P of PONTOS){if(bandos.some(k=>k!==g&&k.para===P)||P===g.de)continue;const l=Math.min(heroi?Math.hypot(heroi.x-P[0],heroi.z-P[1]):40,34)+14*r();if(l>b){b=l;best=P}}
          g.para=best;g.t0=t;g.dur=4.6+Math.hypot(best[0]-g.de[0],best[1]-g.de[1])*.055;g.prox=t+g.dur+24+26*r();g.lado=r()<.5?-1:1;voando=true
        }
      }
      const dx=g.para[0]-g.de[0],dz=g.para[1]-g.de[1],l=Math.hypot(dx,dz)||1
      g.aves.forEach((a,k)=>{
        const j=i*N+k,u=Math.min(1,Math.max(0,(t-g.t0-a.atraso)/(g.dur-.4)));let abre=0,bate=0,pitch=0,yaw=a.yaw
        if(u>0&&u<1){
          const m=u*u*(3-2*u),alto=9.5*a.alto*Math.sin(Math.PI*Math.min(1,u*1.06))**.8,curva=g.lado*Math.sin(Math.PI*u)*9,f=(1-Math.abs(2*u-1))*1.4+1
          J.copy(p);p.set(g.de[0]+dx*m-dz/l*curva+a.x*f,Y+alto,g.de[1]+dz*m+dx/l*curva+a.z*f)
          const m2=Math.min(1,u+.02),k2=m2*m2*(3-2*m2),c2=g.lado*Math.sin(Math.PI*m2)*9;yaw=Math.atan2(dx*(k2-m)-dz/l*(c2-curva),dz*(k2-m)+dx/l*(c2-curva));a.yaw=yaw
          abre=1;bate=Math.sin(t*(u<.35?34:24)+a.f)*(u>.85?.9:.75);pitch=u<.25?-.5:u>.85?-.35:-.08
        }else{
          // On the ground: a step, a peck, a step.
          const q1=t*a.v*.35+a.f,passo=Math.sin(q1*1.7)*.5,O=voando&&u<=0?g.de:g.para;p.set(O[0]+a.x+passo*Math.cos(a.f),Y,O[1]+a.z+passo*Math.sin(a.f));yaw=a.f+Math.sin(q1)*1.3;const b=Math.sin(t*a.v*2.6+a.f);pitch=b>.45?(b-.45)*1.7:0
        }
        p.y+=.02;corpo.setMatrixAt(j,M.compose(p,q.setFromEuler(e.set(pitch,yaw,0,'YXZ')),s1))
        for(const s of [0,1]){const S1=s?-1:1;J.set(S1*(abre?.05:.068),abre?.165:.165,.02);s2.set(S1*(abre?1:.22),1,abre?1:1.25);L.compose(J,q.setFromEuler(e.set(0,0,S1*(abre?bate:-1.15),'YXZ')),s2);asa.setMatrixAt(2*j+s,L.premultiply(M))}
      })
    })
    corpo.instanceMatrix.needsUpdate=asa.instanceMatrix.needsUpdate=true
  })
  ctx.pombos={bandos}
}
