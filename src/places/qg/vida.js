// The headquarters of the Aliança Vida Nova: a garden in the air over the
// great crossing of Shibuya, on a deck of its own above the corner building.
// A tree in flower with a seat all round it, a pond, a swing; and behind them
// an open house of white and wood under a roof of grass, with the nursery
// where the seeds of light are grown. In its own metres: x along the front,
// z out to the crossing, y up.
import {comum} from '../lojas.js'
import {peca,relevo,facho,vaso,canteiro,mastro,computador,HEROIS} from './comum.js'

export const VIDA={id:'vida',x:-5.6,z:-43.6,y:33.6,w:32,d:26,yaw:.12}
export const ESTILO={placa:['#0f6048','#08352c'],pano:['#14a872','#0a5f45'],disco:['#12805c','#08352c']}
export const PLACAS=['Estufa das sementes','Chá e suco','Mesa das ideias','Descanso','Jardim da luz','Suba pro jardim']
const {PI,sin,cos,sqrt,abs}=Math,F=.12
const mundo=(X,Z)=>[VIDA.x+X*cos(VIDA.yaw)+Z*sin(VIDA.yaw),VIDA.z-X*sin(VIDA.yaw)+Z*cos(VIDA.yaw)]
const ARVORE=[0,5.4],VASOS=[[-5.2,1.9],[5.2,1.9],[-5.2,9.6],[5.2,9.6]]
// Those that stand with the trees of the streets (shibuya.js, verde): which
// kind, and where: one great cherry, and small ones at the corners.
export const arvores=()=>[[1,...ARVORE,1.14,.6],[2,-14.2,10.9,.62,1.1],[2,14.6,-.2,.60,2.2],[1,-14.4,.2,.58,.4]].map(([k,X,Z,s,a])=>{const [x,z]=mundo(X,Z);return [k,[x,VIDA.y+.1+(s>1?.45:.62),z,s,a]]})

export function vida(kit,{signs:s,tela,viva}){
  const {obra,mobilia,tinta,madeira,pano,metal,out}=kit,{liso,luzir,pedra}=comum(kit)
  return l=>{
    const o=obra(l),{b,fino:f}=o,H=4.7,X=16,Z=13,m=mobilia(o,F)
    const BR=tinta(0xfbfcf6,.14),CLARO=tinta(0xf6fbf0,.44),PAU=madeira(0xd9b27a,.10),PAU2=madeira(0xc2935a,.08),VERDE=tinta(0x12a06c,.16),LUZ=luzir(0x9af5b0,1),SOL=luzir(0xffe07a,1),OURO={color:0xf2c53d,kind:'iron',glow:.2},verde=c=>({color:c,kind:'leaf',glow:.10}),AGUA={color:0x4fc3e8,kind:'glass',glow:.45}
    const r=k=>abs((sin(k*127.1+3.7)*43758.5453)%1)
    o.begin();s.push(l.x,o.Y,l.z,l.yaw)
    const placa=(n,x,y,z,yaw,w,mais)=>peca(s,n,x,y,z,yaw,w,mais),duas=(n,x,y,z,yaw,w,mais)=>{for(const q of [0,PI])placa(n,x+.03*sin(yaw+q),y,z+.03*cos(yaw+q),yaw+q,w,mais)}
    const anel=(q,x,y,z,r,e,c,n=36,h=0)=>{for(let k=0;k<n;k++){const a=k/n*2*PI,d=(k+1)/n*2*PI;q.beam([x+r*sin(a),y,z+r*cos(a)],[x+r*sin(d),y,z+r*cos(d)],2*e,h||2*e,c,[0,1,0])}}

    // --- The deck in the air ------------------------------------------------------
    b.box(0,-.30,0,2*X+.8,.66,2*Z+.8,BR).box(0,-.66,0,2*X-1.2,.16,2*Z-1.2,tinta(0xcfe0d2,.10));for(const q of [-1,1])b.box(0,-.30,q*(Z+.43),2*X+.9,.14,.06,LUZ).box(q*(X+.43),-.30,0,.06,.14,2*Z+.9,LUZ);o.solid(0,-.28,0,2*X+.8,.72,2*Z+.8,{tag:'building',grip:true})
    for(const [x,z,u,v] of [[-11,Z,-11.6,Z-3.4],[0,Z,0,Z-1.4],[11,Z,10,Z-3.6],[X,4,X-7,3],[X,-6,X-7,-6],[-X,-6,-X+5,-6],[-X,3,-X+4,1]])b.beam([x*.985,-.6,z*.985],[u,-4.4,v],.34,.34,BR)
    // What hangs down from its edges.
    for(let k=0;k<96;k++){const u=k/96*(4*X+4*Z),lado=u<2*X?0:u<4*X?1:u<4*X+2*Z?2:3,x=lado===0?u-X:lado===1?u-3*X:lado===2?X+.45:-X-.45,z=lado===0?Z+.46:lado===1?-Z-.46:lado===2?u-4*X-Z:u-4*X-3*Z,h=.5+1.9*r(k);f.rod([x,-.05,z],[x+.1*(r(k+.3)-.5),-h,z],.018,verde(0x3f7f3a),4);for(let j=0;j<Math.round(h*4.4);j++)f.sphere(x+.13*(r(k+j*.7)-.5),-.1-j*.23,z+.11*(r(k+j*.9)-.5),.105,.075,.10,verde([0x4f9a44,0x67b254,0x85c86a][(k+j)%3]),5,4);if(k%4===0)f.sphere(x,-h-.05,z,.09,.09,.09,{color:[0xffffff,0xffe07a,0xf59ac0][k/4%3],kind:'paint',glow:.3},6,4)}
    // Boards to walk on; two lawns; a round court of pale stone.
    for(let i=0;i<20;i++)b.box(-X+.8+i*1.6,.06,Z/2-.4,1.57,.06,Z+.7,i%2?PAU:madeira(0xe2c08c,.10))
    const disco=(x,z,a,c,y,h,cor,n=40)=>{for(let k=0;k<n;k++){const p=k/n*2*PI,q=(k+1)/n*2*PI,P=[x+a*sin(p),y+h,z+c*cos(p)],Q=[x+a*sin(q),y+h,z+c*cos(q)];b.tri([x,y+h+.02,z],P,Q,cor).quad([P[0],y,P[2]],[Q[0],y,Q[2]],Q,P,cor)}}
    disco(-10.1,6.2,5.5,5.9,.07,.12,verde(0x6cb352));disco(10.3,6.2,5.2,5.9,.07,.12,verde(0x6cb352));for(const x of [-10.1,10.3])o.solid(x,.1,6.2,10.4,.18,10.6,{r:5.3,tag:'kerb'})
    for(let k=0;k<150;k++){const q=k%2?1:-1,a=k*2.4,R=sqrt(r(k))*4.9,x=(q>0?10.3:-10.1)+R*cos(a),z=6.2+R*1.05*sin(a);if(q<0&&((x+10.4)/3.6)**2+((z-6.3)/2.8)**2<1.25)continue;f.rod([x,.18,z],[x+.05*(r(k+.2)-.5),.36+.14*r(k+.6),z],.05,verde(k%3?0x5aa446:0x83c766),4,.004);if(k%5===0){f.sphere(x+.1,.40,z,.075,.055,.075,liso([0xffffff,0xffd84a,0xf59ac0,0xb79af5][k/5%4],.35),6,4)}}
    b.rod([0,.07,5.4],[0,.14,5.4],4.35,pedra(0xf0ece0,.10),44);anel(b,0,.15,5.4,4.2,.05,VERDE,40,.03);anel(b,0,.15,5.4,3.5,.03,OURO,40,.03);o.solid(0,.08,5.4,8.6,.12,8.6,{r:4.3,tag:'kerb'})
    for(let k=0;k<8;k++){const t=k/7,x=12.0-t*7.4+.35*(k%2?1:-1),z=11.2-t*2.0;b.rod([x,.08,z],[x,.13,z],.48+.08*r(k),pedra(0xdad6c8,.08),9)}

    // The tree: its bed, and the seat that goes round it.
    {const [x,z]=ARVORE;b.rod([x,.14,z],[x,.52,z],1.35,BR,30,1.42).rod([x,.50,z],[x,.56,z],1.28,verde(0x5a9a44),26);for(let k=0;k<22;k++){const a=k*2.4,q=.55+.62*sqrt(r(k));f.sphere(x+q*cos(a),.60,z+q*sin(a),.13,.09,.13,verde(k%2?0x67b254:0x4f9a44),6,4).sphere(x+q*cos(a),.70,z+q*sin(a),.06,.05,.06,liso([0xffffff,0xffe07a,0xf7b3d2][k%3],.4),6,4)}
      anel(b,x,.50,z,1.95,.30,PAU2,24,.10);for(let k=0;k<12;k++){const a=k*PI/6;b.box(x+1.95*sin(a),.30,z+1.95*cos(a),.10,.36,.46,BR,a)}o.solid(x,.34,z,4.4,.5,4.4,{r:2.2,camera:false});o.solid(x,2,z,.8,4,.8,{r:.36,camera:false});for(let k=0;k<8;k++){const a=k*PI/4+PI/8;o.assento(x+1.98*sin(a),.56,z+1.98*cos(a),a,'sentar','Sentar na sombra')}
      const p=o.at(x,z);viva.arvore={x:p[0],y:o.Y,z:p[1]};o.luz(x+2.4,3.2,z+2.2,9,.7,0xffe6c0)}
    // Four round pots wait for the seeds of light (game/alianca).
    viva.vasos=VASOS.map(([x,z])=>{b.rod([x,.08,z],[x,.72,z],.62,BR,24,.84).rod([x,.70,z],[x,.78,z],.88,OURO,24).rod([x,.74,z],[x,.80,z],.76,{color:0x5a3f28,kind:'tar',glow:.03},20);anel(b,x,.30,z,.72,.03,LUZ,24);o.solid(x,.42,z,1.6,.8,1.6,{r:.8,camera:false});const p=o.at(x,z);return {x:p[0],y:o.Y+.80,z:p[1]}})

    // The pond, with stones round it, lilies, and a bridge over.
    {const x=-10.4,z=6.3;disco(x,z,3.5,2.7,.17,.05,pedra(0xb9b4a4,.05),36);disco(x,z,3.15,2.36,.20,.04,AGUA,36);for(let k=0;k<30;k++){const a=k/30*2*PI,q=.24+.16*r(k);b.sphere(x+3.35*sin(a),.26,z+2.55*cos(a),q,q*.72,q,pedra([0xb8b3a6,0xa39f94,0xcac6b8][k%3],.05),7,5)}
      for(const [u,v,q] of [[-1.7,.6,.36],[-1.1,1.1,.26],[1.7,-.9,.34],[2.1,-.2,.24],[-.4,-1.5,.30]]){f.rod([x+u,.255,z+v],[x+u,.265,z+v],q,verde(0x4f9a44),12);if(q>.28)for(let k=0;k<6;k++){const a=k*1.047;f.sphere(x+u+.09*cos(a),.32,z+v+.09*sin(a),.075,.06,.05,liso(0xf9a8cf,.4),6,4)}}
      // Water that comes down over the rocks.
      for(const [u,h,v,q] of [[-3.1,.55,-1.8,.8],[-2.5,.35,-2.4,.6],[-3.7,.4,-1.1,.6],[-3.2,1.05,-2.1,.5]])b.sphere(x+u,h,z+v,q,q*.8,q,pedra(0xa8a498,.06),9,7);f.quad([x-3.2,1.40,z-1.75],[x-2.8,1.40,z-2.05],[x-2.15,.28,z-1.35],[x-2.75,.28,z-.9],luzir(0xcaf2ff,.8));o.solid(x-3,.7,z-1.9,1.6,1.4,1.6,{r:.8,camera:false})
      const n=9;for(let k=0;k<n;k++){const u=k/(n-1)*2-1,y=.34+.52*(1-u*u);b.box(x+.6,y,z+u*3.2,1.3,.08,.74,PAU2)}for(const q of [-1,1])for(let k=0;k<n-1;k++){const u=k/(n-1)*2-1,v=(k+1)/(n-1)*2-1,g=t=>.34+.52*(1-t*t);b.beam([x+.6+q*.66,g(u)+.62,z+u*3.2],[x+.6+q*.66,g(v)+.62,z+v*3.2],.07,.07,VERDE,[0,1,0]);if(k%2===0)b.box(x+.6+q*.66,g(u)+.32,z+u*3.2,.06,.62,.06,VERDE)}
      for(let k=0;k<5;k++){const u=k/4*2-1;o.solid(x+.6,.16+.52*(1-u*u)*.98,z+u*2.9,1.3,.44,1.5,{tag:'kerb',camera:false})}
      const p=o.at(x,z);viva.lago={x:p[0],y:o.Y+.25,z:p[1],a:2.6,b:1.9,yaw:l.yaw}}
    // The swing under its arch of flowers, and a hammock.
    {const x=10.6,z=7.4;for(const q of [-1,1]){b.rod([x+q*1.9,.1,z],[x+q*1.9,2.75,z],.09,BR,10);for(let k=0;k<12;k++)f.sphere(x+q*1.9+.1*(r(k)-.5),.4+k*.2,z+.1*(r(k+.4)-.5),.15,.12,.15,verde(k%2?0x5aa446:0x74bb5e),6,4)}
      for(let k=0;k<=14;k++){const a=k/14*PI,u=x-1.9*cos(a),y=2.75+.85*sin(a);if(k<14){const c=(k+1)/14*PI;b.rod([u,y,z],[x-1.9*cos(c),2.75+.85*sin(c),z],.08,BR,7)}f.sphere(u,y,z,.21,.18,.21,verde(k%2?0x5aa446:0x74bb5e),6,5).sphere(u+.1,y+.12,z+.14,.09,.08,.09,liso([0xf59ac0,0xffffff,0xffe07a][k%3],.4),6,4).sphere(u-.1,y+.05,z-.15,.08,.07,.08,liso([0xffffff,0xffe07a,0xf59ac0][k%3],.4),6,4)}
      b.box(x,.62,z,2.2,.09,.62,PAU2).box(x,1.0,z-.30,2.2,.62,.08,PAU2);for(const q of [-1,1])for(const v of [-.24,.24])f.rod([x+q*1.02,.66,z+v],[x+q*1.02,3.35,z],.014,metal(0xc8ccd2),5);f.box(x,.70,z+.02,2.1,.08,.56,pano(0xffe07a,.2)).box(x-.7,.90,z-.18,.4,.34,.12,pano(0x12a06c,.2)).box(x+.7,.90,z-.18,.4,.34,.12,pano(0xf59ac0,.2));o.solid(x,.5,z-.05,2.2,.5,.6,{camera:false});for(const q of [-.55,.55])o.assento(x+q,.74,z+.05,0,'sentar','Sentar no balanço')
      const u=8.0,v=3.0;for(const q of [-1,1])b.rod([u+q*1.75,.1,v],[u+q*1.9,1.75,v],.08,PAU2,9);for(let k=0;k<10;k++){const c=k/10*2-1,d=(k+1)/10*2-1,y=t=>.62+.72*t*t*t*t+.12*t*t;f.quad([u+c*1.55,y(c),v-.42*(1-.5*c*c)],[u+d*1.55,y(d),v-.42*(1-.5*d*d)],[u+d*1.55,y(d),v+.42*(1-.5*d*d)],[u+c*1.55,y(c),v+.42*(1-.5*c*c)],pano([0x12a06c,0xffffff,0xffe07a][k%3],.2))}for(const q of [-1,1])f.rod([u+q*1.55,1.44,v],[u+q*1.88,1.66,v],.02,PAU,5);o.assento(u,.60,v,PI/2,'deitar','Deitar na rede')}
    // The rail, flowers along it, lanterns, strings of paper lights.
    const corrimao=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/2.7);for(let k=0;k<=n;k++){const u=k/n;b.box(x0+(x1-x0)*u,.56,z0+(z1-z0)*u,.09,1.05,.09,BR)}b.beam([x0,1.10,z0],[x1,1.10,z1],.09,.20,PAU2,[0,1,0]);for(const y of [.36,.72])f.beam([x0,y,z0],[x1,y,z1],.03,.03,VERDE,[0,1,0]);const deep=x0===x1;o.solid((x0+x1)/2,.6,(z0+z1)/2,deep?.12:L,1.1,deep?L:.12,{camera:false})}
    corrimao(-X,Z,X,Z);corrimao(-X,-1.2,-X,Z);corrimao(X,-1.2,X,Z)
    for(const [x,w] of [[-10.6,8.6],[-1,5.4],[8.4,5.4]]){canteiro(b,x,.09,Z-.62,w,.8,{caixa:0xfbfcf6,flores:[0xffffff,0xffd84a,0xf59ac0]});o.solid(x,.3,Z-.62,w,.5,.8,{camera:false})}
    for(const [x,z] of [[-3.4,.2],[3.4,.2],[-6.2,11.4],[13.9,5.0]]){b.rod([x,.08,z],[x,.30,z],.30,pedra(0xd6d2c4,.08),8,.24).rod([x,.30,z],[x,.92,z],.12,pedra(0xd6d2c4,.08),8).box(x,1.02,z,.52,.12,.52,pedra(0xd6d2c4,.08)).box(x,1.28,z,.36,.40,.36,luzir(0xffe7a8,1)).rod([x,1.48,z],[x,1.80,z],.50,pedra(0xc6c2b4,.08),4,.06);for(const [i,j] of [[-1,-1],[-1,1],[1,-1],[1,1]])b.box(x+i*.2,1.28,z+j*.2,.07,.42,.07,pedra(0xd6d2c4,.08));o.solid(x,.9,z,.6,1.8,.6,{camera:false});o.luz(x,1.5,z,6,.5,0xffdc9a)}
    for(const [i,x] of [-13,-6.5,6.5,13].entries()){b.rod([x,.1,Z-.2],[x,4.0,Z-.2],.06,BR,8);const n=11;for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n,g=t=>[x+(x*.72-x)*t,4.0+1.0*t-1.1*4*t*(1-t)*.5,Z-.2+(-1.5-Z+.2)*t],A=g(u),B=g(v);f.rod(A,B,.010,metal(0x5a6a60),4);if(k)f.sphere(A[0],A[1]-.20,A[2],.17,.20,.17,luzir([0xfff6dc,0xffe07a,0xb8f5c0,0xffc4dc][(k+i)%4],.95),9,6)}}
    for(const [x,z] of [[-14.2,10.9],[14.6,-.2],[-14.4,.2]]){b.rod([x,.08,z],[x,.66,z],.62,BR,18,.78).rod([x,.62,z],[x,.68,z],.70,{color:0x5a3f28,kind:'tar',glow:.03},16);o.solid(x,.4,z,1.5,.7,1.5,{r:.75,camera:false})}
    // The lift: a white pod.
    {const x=14.0,z=10.4;b.rod([x,.08,z],[x,2.9,z],1.25,BR,24).sphere(x,2.9,z,1.25,.7,1.25,VERDE,22,10).rod([x,2.86,z],[x,2.98,z],1.32,OURO,24);b.push(x-1.16,1.4,z,-PI/2).box(0,0,0,1.3,2.5,.24,OURO).box(0,-.02,.10,1.1,2.36,.10,luzir(0xdffbe8,.7)).box(0,-.02,.16,.05,2.36,.02,VERDE).pop();o.solid(x,1.6,z,2.4,3.2,2.4,{r:1.2,tag:'building',grip:true});const p=o.at(x-2.7,z),q=o.at(x-4.9,z-1.6);out.portas.push({x:p[0],y:o.Y+.12,z:p[1],yaw:l.yaw-PI/2,nome:'Descer para a rua',casa:'qg',leva:viva.rua});viva.topo={x:q[0],y:o.Y+.35,z:q[1],yaw:l.yaw+PI+.5}}

    // --- The house ------------------------------------------------------------------
    const FZ=-1.6,cz=(FZ-Z)/2,D=Z+FZ;for(let i=0;i<16;i++)b.box(-X+1+i*2,.09,cz,1.97,.08,D,madeira(i%2?0xf0d9b0:0xe8cda0,.16));o.solid(0,.06,cz,2*X,.12,D,{tag:'kerb'})
    // The roof: a long low arch, white below, grass above.
    const arco=x=>H+.35+1.55*(1-(x/X)*(x/X)),n=16
    for(let i=0;i<n;i++){const x0=-X-.5+i*(2*X+1)/n,x1=x0+(2*X+1)/n,y0=arco(x0*.97),y1=arco(x1*.97),a=FZ+1.3,c=-Z-.4;b.quad([x0,y0,c],[x1,y1,c],[x1,y1,a],[x0,y0,a],CLARO).quad([x0,y0+.42,a],[x1,y1+.42,a],[x1,y1+.42,c],[x0,y0+.42,c],verde(i%2?0x7cc062:0x71b658)).quad([x0,y0,a],[x1,y1,a],[x1,y1+.46,a],[x0,y0+.46,a],BR).quad([x1,y1,c],[x0,y0,c],[x0,y0+.46,c],[x1,y1+.46,c],BR);b.beam([x0,y0+.05,a+.03],[x1,y1+.05,a+.03],.08,.05,LUZ,[0,1,0]);const xm=(x0+x1)/2,ym=(y0+y1)/2;o.solid(xm,ym+.22,(a+c)/2,(2*X+1)/n+.05,.44,a-c,{tag:'building',grip:true})}
    for(const q of [-1,1])b.box(q*(X+.42),arco(X)+.2,(FZ+1.3-Z-.4)/2,.24,.5,Z-.4+FZ+1.3+.2,BR)
    for(let k=0;k<120;k++){const x=(r(k)*2-1)*(X-.6),z=FZ+.8-r(k+.5)*(D+.4),y=arco(x)+.42;f.sphere(x,y+.10,z,.16,.13,.16,verde(k%2?0x5aa446:0x8acb6e),5,4);if(k%2)f.sphere(x+.05,y+.25,z,.08,.06,.08,liso([0xffffff,0xffd84a,0xf59ac0,0xb79af5][k%4],.35),6,4)}
    // Walls: a hedge from end to end behind, slats of wood at the sides.
    for(let i=0;i<n;i++){const u=2*X/n,x=-X+(i+.5)*u,h=arco(x)-.02;b.box(x,h/2,-Z+.02,u+.01,h,.24,CLARO).box(x,(h-.5)/2+.36,-Z+.17,u+.01,h-.84,.08,verde(0x2f6a34))}o.solid(0,3,-Z+.05,2*X+.4,6,.4,{tag:'casa'});for(let x=-15;x<=15;x+=2.5)b.box(x,arco(x)-.09,(FZ+1.3-Z)/2,.16,.16,Z+FZ+1.2,PAU)
    for(const q of [-1,1]){for(let k=0;k<13;k++)b.box(q*(X-.06),2.45,-Z+.6+k*.88,.14,4.9,.20,k%2?PAU:PAU2);b.box(q*(X-.06),.24,cz,.2,.4,D,BR);o.solid(q*(X-.05),2.4,cz,.3,4.9,D-.2,{tag:'casa'})}
    for(let k=0;k<760;k++){const u=(r(k)*2-1)*(X-.4),y=.55+r(k+.37)*5.6;if(abs(u)<4.2&&y>1.1&&y<5.7||y>arco(u)-.45)continue;b.sphere(u,y,-Z+.24,.34+.12*r(k+.1),.27,.15,verde([0x4f9a44,0x67b254,0x3f8a3c,0x7cc062][k%4]),6,4);if(k%7===0)f.sphere(u+.1,y+.06,-Z+.42,.10,.10,.06,liso([0xffffff,0xf59ac0,0xffe07a][k/7%3],.45),6,4)}
    // White posts that branch like trees, to hold the roof.
    for(const x of [-14.6,-7.6,7.6,14.6]){const z=FZ+.2;b.rod([x,.1,z],[x,2.5,z],.20,BR,12,.15);for(const [u,v] of [[-1.7,.6],[1.7,.6],[-1.0,-2.2],[1.0,-2.2]]){const X1=Math.max(-X+.4,Math.min(X-.4,x+u));b.rod([x,2.45,z],[X1,arco(X1)+.05,z+v],.11,BR,8,.07)}b.rod([x,.1,z],[x,.3,z],.34,OURO,14);o.solid(x,2,z,.4,4,.4,{r:.2,camera:false,tag:'casa'})}
    // The name over the front, and the emblem on top of the roof.
    {const z=FZ+1.42,arco=()=>H+2.5;b.box(0,arco(0)+.98,z,13.2,1.9,.22,tinta(0x0c4a39,.12));for(const q of [-1,1])b.box(0,arco(0)+.98+q*.98,z,13.4,.10,.30,OURO).box(q*6.65,arco(0)+.98,z,.10,2.0,.30,OURO);placa('nome',0,arco(0)+.98,z+.13,0,12.7,{glow:.55});o.solid(0,arco(0)+1,z,13.3,2,.4,{tag:'building',grip:true})
      relevo(b,'vida',0,arco(0)+5.1,z-.1,0,6.0,{glow:.36});o.solid(0,arco(0)+5,z-.1,5.4,5.6,1.1,{tag:'building',grip:true});for(const q of [-1,1])b.beam([q*1.1,arco(0)+1.9,z-.1],[q*.8,arco(0)+2.4,z-.1],.2,.2,OURO);const p=o.at(0,z-.1);viva.facho=facho(kit.ctx,p[0],o.Y+arco(0)+8,p[1],0x8affb0,{k:.55})}

    // The screen in the hedge, the family's pictures on each side.
    {const y=3.42,w=7.6,h=4.28;b.box(0,y,-Z+.38,w+.6,h+.6,.3,BR);for(const q of [-1,1])b.box(0,y+q*(h/2+.16),-Z+.52,w+.5,.10,.14,LUZ).box(q*(w/2+.16),y,-Z+.52,.10,h+.4,.14,LUZ);const p=o.at(0,-Z+.56);tela.poe(p[0],o.Y+y,p[1],l.yaw,w,h,{raio:120})
      HEROIS.forEach(([q],i)=>{const e=i<3?-1:1,x=e*(5.75+(i<3?i:i-3)*1.62);b.box(x,3.25,-Z+.42,1.50,1.98,.16,PAU);placa('heroi-'+q,x,3.25,-Z+.51,0,1.34,{glow:.42})})}
    // Round the low table: cushions, and what floats over it.
    {const z=-7.0;b.rod([0,.13,z],[0,.15,z],3.5,pano(0xdff3dc,.16),40).rod([0,.15,z],[0,.155,z],3.2,pano(0x12a06c,.16),40).rod([0,.155,z],[0,.16,z],3.05,pano(0xf4fbee,.16),40);b.rod([0,.12,z],[0,.52,z],.55,PAU2,18,.8).rod([0,.52,z],[0,.62,z],1.55,BR,34).rod([0,.62,z],[0,.63,z],.80,luzir(0x9af5b0,.95),24);anel(b,0,.60,z,1.55,.04,PAU2,34);o.solid(0,.36,z,3.0,.55,3.0,{r:1.5,camera:false});for(let k=0;k<6;k++){const a=k*PI/3+PI/6,x=2.35*sin(a),q=z+2.35*cos(a);b.rod([x,.14,q],[x,.46,q],.42,pano([0x12a06c,0xffe07a,0xffffff][k%3],.2),18,.38);o.assento(x,.47,q,a+PI,'sentar','Sentar no banquinho')}const p=o.at(0,z);viva.mesa={x:p[0],y:o.Y+.72,z:p[1]};for(const [u,v,h] of [[0,0,1.2],[-1.0,.8,1.6],[1.0,.7,1.9]]){f.rod([u,arco(u),z+v],[u,arco(u)-h,z+v],.012,PAU2,4).sphere(u,arco(u)-h-.24,z+v,.30,.26,.30,luzir(0xfff6dc,1),12,8)}o.luz(0,3.9,z,9,.8,0xfff0cc)}
    computador({o,f,x:4.4,y:F,z:-7.6,yaw:-.75,liso,luzir})
    // The nursery, on the left: shelves of seedlings under a rosy light, tubes
    // of water with plants in them, jars where seeds of light wait.
    {const x0=-X+.95;for(const z of [-11.4,-8.6]){const x=x0+3.4;for(const u of [-1,1])b.box(x+u*1.9,1.35,z,.08,2.6,.7,BR);for(let j=0;j<4;j++){b.box(x,.36+j*.72,z,3.8,.06,.72,PAU);if(j)f.box(x,.30+j*.72,z,3.5,.04,.12,luzir(0xffa8e4,1));for(let k=0;k<8;k++){const u=x-1.6+k*.46,y=.39+j*.72;f.rod([u,y,z],[u,y+.14,z],.09,liso([0xffffff,0xe0a070,0xffe07a][(k+j)%3],.15),9,.115);const h=.10+.05*((k*3+j)%5);f.rod([u,y+.12,z],[u,y+.14+h,z],.014,verde(0x67b254),4);for(const e of [-1,1])f.sphere(u+e*.07,y+.16+h,z,.075,.035,.05,verde((k+j)%2?0x7ed067:0x5aa446),6,4)}}o.solid(x,1.4,z,3.9,2.7,.75,{camera:false})}
      for(let k=0;k<5;k++){const z=-11.8+k*1.35,x=x0-.25;f.rod([x,.12,z],[x,.34,z],.30,BR,16).rod([x,.34,z],[x,3.2,z],.24,{color:0x8fe8d8,kind:'glass',glow:.55},16).rod([x,3.2,z],[x,3.4,z],.30,BR,16);for(let j=0;j<6;j++){const a=j*2.1+k;f.sphere(x+.24*cos(a),.75+j*.42,z+.24*sin(a),.15,.11,.15,verde(j%2?0x7ed067:0x4f9a44),6,5)}o.solid(x,1.7,z,.6,3.3,.6,{r:.3,camera:false})}
      const x=x0+3.6,z=-4.9;b.box(x,.86,z,3.6,.08,1.0,BR);for(const u of [-1,1])b.box(x+u*1.6,.44,z,.10,.8,.86,PAU2);o.solid(x,.5,z,3.6,.9,1.0,{camera:false});for(let k=0;k<4;k++){const u=x-1.2+k*.8;f.rod([u,.90,z],[u,1.30,z],.16,{color:0xd8fbe6,kind:'glass',glow:.4},14).rod([u,1.30,z],[u,1.36,z],.17,OURO,14).sphere(u,1.06,z,.085,.11,.085,luzir([0xffe07a,0x9af5b0,0xffc4dc,0xbfe8ff][k],1),9,6)}f.push(x+1.35,.90,z+.1,.4).box(0,.02,0,.24,.05,.32,metal(0x2a3a34)).rod([0,.04,-.1],[0,.36,-.1],.03,metal(0xc8d0cc),8).beam([0,.40,-.14],[0,.24,.10],.07,.07,metal(0x2a3a34)).pop()
      duas('a',x0+3.4,3.9,-3.2,0,3.2,{glow:.5});f.rod([x0+2,4.12,-3.2],[x0+2,arco(x0+2),-3.2],.012,PAU2,4).rod([x0+4.8,4.12,-3.2],[x0+4.8,arco(x0+4.8),-3.2],.012,PAU2,4);o.luz(x0+3,3.0,-8,8,.8,0xffc4ec)}
    // Tea and juice, on the right: sofas, a bar with fruit on it.
    {m.tapete(11.2,-5.0,5.6,4.4,0x12a06c,0xf4fbee);m.sofa(14.5,-5.0,-PI/2,3.4,0xf4f6ee,[0x12a06c,0xffe07a]);m.sofa(11.0,-2.65,PI,3.0,0xf4f6ee,[0xf59ac0,0x12a06c]);m.centro(11.4,-5.0,.9,1.5);m.planta(14.9,-2.4,1.4,0xffffff);m.planta(8.6,-3.0,1.2,0xffe07a)
      const x=11.4,z=-9.2,L=5.6;b.box(x,.60,z,L,.96,.72,PAU).box(x,1.10,z,L+.2,.07,.92,BR);for(let k=0;k<14;k++)f.box(x-L/2+.2+k*.4,.60,z+.38,.05,.9,.04,PAU2);o.solid(x,.65,z,L,1.1,.8,{camera:false});for(let k=0;k<4;k++)m.banqueta(x-1.95+k*1.3,z+1.1,PI)
      const y=1.14,frutas=[0xff8a2a,0xe2404c,0x8fd05a,0xffd84a,0x9a4fb0];f.rod([x-1.7,y,z],[x-1.7,y+.12,z],.20,PAU2,16,.40);for(let k=0;k<12;k++){const a=k*2.4,q=.26*sqrt(r(k));f.sphere(x-1.7+q*cos(a),y+.20+.10*(k>7?1:0),z+q*sin(a),.10,.10,.10,liso(frutas[k%5],.2),8,6)}for(let k=0;k<3;k++){const u=x-.2+k*.62;f.rod([u,y,z],[u,y+.50,z],.15,liso(frutas[k],.4),14).rod([u,y+.50,z],[u,y+.58,z],.16,OURO,14).box(u,y+.12,z+.18,.05,.06,.10,OURO)}for(let k=0;k<4;k++)f.rod([x+1.75+.17*(k%2),y,z-.12+.2*(k>>1)],[x+1.75+.17*(k%2),y+.20,z-.12+.2*(k>>1)],.055,liso(frutas[(k+1)%5],.35),9,.068)
      f.sphere(x+2.4,y+.16,z,.19,.16,.19,liso(0x12a06c,.2),14,8).rod([x+2.4,y+.30,z],[x+2.4,y+.36,z],.06,OURO,8);f.beam([x+2.56,y+.14,z],[x+2.76,y+.26,z],.05,.05,liso(0x12a06c,.2))
      for(let j=0;j<2;j++){b.box(x,2.0+j*.62-.55,-Z+.52,5.2,.06,.42,PAU2);for(let k=0;k<11;k++)f.rod([x-2.3+k*.46,1.49+j*.62,-Z+.52],[x-2.3+k*.46,1.75+j*.62+.04*(k%3),-Z+.52],.08,liso([0xffffff,0x12a06c,0xffe07a,0xf59ac0][(k+j)%4],.25),10,.06)}
      duas('b',11.0,3.9,-1.9,0,2.8,{glow:.5});for(const u of [9.9,12.1])f.rod([u,4.12,-1.9],[u,arco(u),-1.9],.012,PAU2,4);for(const [u,v,h] of [[9.8,-9.0,1.1],[12.8,-8.8,1.3],[11.6,-4.6,1.2]])f.rod([u,arco(u),v],[u,arco(u)-h,v],.012,PAU2,4).sphere(u,arco(u)-h-.22,v,.27,.24,.27,luzir([0xfff6dc,0xffe07a,0xb8f5c0][Math.round(u)%3],1),12,8);o.luz(11.4,3.2,-8,8,.7);o.luz(11.4,3.0,-4.4,8,.7)}
    for(const [x,z] of [[-5.4,-2.6],[5.4,-2.6]]){vaso(b,x,F,z,1.05,{pote:0xfbfcf6,faixa:0xf2c53d,forma:'bola',cor:0x4f9a44});o.solid(x,.7,z,.8,1.4,.8,{r:.4,camera:false})}
    for(const q of [-1,1])mastro(b,s,'flamula',q*15.4,.1,Z-.5,0,{alto:6.4,w:2.1})
    s.pop();o.end()
    out.comodos.push({x:l.x,z:l.z,yaw:l.yaw,w:2*X-.4,d:D-.2,cz:cz-.1,y0:o.Y-.6,y1:o.Y+H+1.6,zoom:3.9,qg:'vida'})
    const lugar=(x,y,z,yaw)=>{const p=o.at(x,z);return {x:p[0],y:o.Y+y,z:p[1],yaw:l.yaw+yaw}}
    viva.lugares={lider:lugar(-1.3,F,-10.4,.12),vice:lugar(1.4,F,-10.5,-.12),porta:lugar(0,.1,1.2,PI),salao:lugar(0,F,-4.0,PI),terraco:lugar(0,.1,11.0,0),liderFora:lugar(-1.2,.1,.3,0),viceFora:lugar(1.2,.1,.3,0),centro:lugar(3.6,.1,8.4,0),computador:lugar(4.4,F,-7.6,-.75)}
    return o
  }
}
