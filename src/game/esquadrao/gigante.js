// The fight of the giants: the Dinotitã, thirty metres of six dinosaurs, and
// Lorde Escória grown to the same, in the middle of the city. One phone runs
// it and says how it stands; on the others it is shown a moment behind. What
// flies is worked out on each of them, and only what it does is told.
//
// Whoever is at the wheel moves the giant; the rest sit at its guns, and see
// out of them.
import * as T from 'three'
import {ALTO} from './dinos.js'
import {placa,tubo,bola,chifre,junta,dois,CHUMBO,ESCURO,LUZ,METAL} from './forma.js'
import {STREET} from '../../places/index.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,min,max,abs,hypot,atan2,exp,PI,random}=Math,clamp=(x,a,b)=>max(a,min(b,x)),gira=a=>atan2(sin(a),cos(a)),suave=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
export const ESCALA=9.4                                  // Lorde Escória, from a man's height and a half to a building's
// The seats that are not the wheel: on which joint, where, and what it is called.
export const LUGARES=[{nome:'Ombro direito',pivo:'bracoD',em:[-.5,5.6,1.6]},{nome:'Ombro esquerdo',pivo:'bracoE',em:[.4,3.6,1.6]},{nome:'Peito',pivo:'tronco',em:[0,7.2,8.4]},{nome:'Asa direita',pivo:'tronco',em:[-4.2,11.6,-2.4]},{nome:'Asa esquerda',pivo:'tronco',em:[4.2,11.6,-2.4]}]

// --- How they stand --------------------------------------------------------------------------------
// By joint, turned by x, y, z; what is not said stays as in the first.
const PE_T={bracoD:[-.42,0,-.16],anteD:[-.72,0,0],espada:[.10,0,0],bracoE:[-.30,0,.20],anteE:[-.62,0,0],tronco:[0,0,0],cabeca:[0,0,0]}
const GOLPES_T={
  corte:{T:.62,bate:.46,k:[[0,{}],[.30,{bracoD:[-2.75,.2,-.10],anteD:[-.85,0,0],espada:[-.3,0,0],tronco:[-.10,-.42,0],bracoE:[-.9,0,.3]}],[.50,{bracoD:[-.85,-.25,.10],anteD:[-.12,0,0],espada:[1.05,0,0],tronco:[.24,.40,0],bracoE:[.3,0,.4]}],[.72,{bracoD:[-.55,-.3,.1],anteD:[-.15,0,0],espada:[1.1,0,0],tronco:[.2,.42,0],bracoE:[.3,0,.4]}],[1,{}]]},
  volta:{T:.62,bate:.46,k:[[0,{}],[.28,{bracoD:[-1.35,1.15,-.1],anteD:[-.5,0,0],espada:[1.2,0,0],tronco:[0,.75,0],bracoE:[-.7,0,.5]}],[.52,{bracoD:[-1.45,-1.25,-.1],anteD:[-.08,0,0],espada:[1.45,0,0],tronco:[.05,-.80,0],bracoE:[.3,0,.6]}],[.74,{bracoD:[-1.4,-1.35,-.1],anteD:[-.1,0,0],espada:[1.45,0,0],tronco:[.05,-.85,0],bracoE:[.3,0,.6]}],[1,{}]]},
  soco:{T:.54,bate:.44,k:[[0,{}],[.28,{bracoE:[.55,0,.35],anteE:[-1.9,0,0],tronco:[0,.55,0]}],[.46,{bracoE:[-1.55,-.15,0],anteE:[-.05,0,0],tronco:[.12,-.60,0],bracoD:[.2,0,-.5]}],[.70,{bracoE:[-1.5,-.15,0],anteE:[-.08,0,0],tronco:[.1,-.58,0],bracoD:[.2,0,-.5]}],[1,{}]]},
  racha:{T:.92,bate:.60,salta:11,k:[[0,{}],[.34,{bracoD:[-2.95,0,.22],anteD:[-.55,0,0],espada:[-.5,0,0],bracoE:[-2.7,0,-.2],anteE:[-.5,0,0],tronco:[-.25,0,0]}],[.52,{bracoD:[-2.95,0,.22],anteD:[-.55,0,0],espada:[-.5,0,0],bracoE:[-2.7,0,-.2],tronco:[-.25,0,0]}],[.63,{bracoD:[-.75,0,.3],anteD:[-.05,0,0],espada:[1.1,0,0],bracoE:[-.8,0,-.2],anteE:[-.2,0,0],tronco:[.42,0,0]}],[.84,{bracoD:[-.7,0,.3],anteD:[-.05,0,0],espada:[1.15,0,0],bracoE:[-.8,0,-.2],tronco:[.40,0,0]}],[1,{}]]},
  titan:{T:2.3,bate:.80,salta:30,k:[[0,{}],[.20,{bracoD:[-3.05,0,-.05],anteD:[-.05,0,0],espada:[0,0,0],bracoE:[-.6,0,1.2],anteE:[-.2,0,0],tronco:[-.14,0,0],cabeca:[-.25,0,0]}],[.70,{bracoD:[-3.05,0,-.05],anteD:[-.05,0,0],espada:[0,0,0],bracoE:[-.6,0,1.2],anteE:[-.2,0,0],tronco:[-.22,0,0],cabeca:[.1,0,0]}],[.81,{bracoD:[-.65,0,.2],anteD:[0,0,0],espada:[1.2,0,0],bracoE:[.5,0,.9],tronco:[.45,0,0]}],[.93,{bracoD:[-.6,0,.2],anteD:[0,0,0],espada:[1.2,0,0],bracoE:[.5,0,.9],tronco:[.42,0,0]}],[1,{}]]},
  arranca:{T:.6,bate:9,k:[[0,{}],[.4,{bracoD:[-1.1,0,.1],anteD:[-.4,0,0],bracoE:[-1.1,0,-.1],anteE:[-.4,0,0],tronco:[.55,0,0]}],[1,{bracoD:[-2.75,0,.34],anteD:[-.25,0,0],bracoE:[-2.75,0,-.34],anteE:[-.25,0,0],tronco:[-.08,0,0]}]]},
  joga:{T:.55,bate:.42,k:[[0,{bracoD:[-2.95,0,.3],bracoE:[-2.95,0,-.3],tronco:[-.3,0,0]}],[.42,{bracoD:[-1.35,0,.2],anteD:[-.1,0,0],bracoE:[-1.35,0,-.2],anteE:[-.1,0,0],tronco:[.38,0,0]}],[.7,{bracoD:[-1.2,0,.2],anteD:[-.1,0,0],bracoE:[-1.2,0,-.2],anteE:[-.1,0,0],tronco:[.34,0,0]}],[1,{}]]},
  esquiva:{T:.5,bate:9,k:[[0,{}],[.4,{tronco:[.16,0,.30],bracoE:[.4,0,.8],bracoD:[.3,0,-.7]}],[1,{}]]},
  dor:{T:.6,bate:9,k:[[0,{}],[.25,{tronco:[-.36,.2,0],cabeca:[-.3,0,0],bracoE:[.3,0,.9],bracoD:[.3,0,-.9]}],[1,{}]]},
  cai:{T:3.2,bate:9,k:[[0,{}],[.18,{tronco:[.5,0,0],cabeca:[.5,0,0],bracoD:[-.5,0,-.1],anteD:[-.1,0,0],bracoE:[-.5,0,.1],anteE:[-.1,0,0],espada:[1.2,0,0]}],[.80,{tronco:[.5,0,0],cabeca:[.5,0,0],bracoD:[-.5,0,-.1],anteD:[-.1,0,0],bracoE:[-.5,0,.1],anteE:[-.1,0,0],espada:[1.2,0,0]}],[1,{}]]},
  vence:{T:1,bate:9,fica:true,k:[[0,{}],[1,{bracoD:[-2.7,0,-.5],anteD:[-.15,0,0],espada:[0,0,0],bracoE:[-.5,0,.5],anteE:[-1.7,0,0],tronco:[-.08,-.3,0],cabeca:[0,.3,0]}]]}
}
const SEGURA={bracoD:[-2.75,0,.34],anteD:[-.25,0,0],bracoE:[-2.75,0,-.34],anteE:[-.25,0,0],tronco:[-.08,0,0]}
const NOMES_T=Object.keys(GOLPES_T)
export const PE_E={bracoD:[-.25,0,-.22],anteD:[-.75,0,0],arma:[.15,0,0],bracoE:[-.15,0,.30],anteE:[-.65,0,0],tronco:[.10,0,0],cabeca:[0,0,0],boca:[.05,0,0]}
// His: `aviso` is when it is seen coming.
export const GOLPES_E={
  cutelo:{T:1.35,bate:.62,k:[[0,{}],[.46,{bracoD:[-2.8,.3,-.2],anteD:[-.9,0,0],arma:[-.4,0,0],tronco:[-.22,-.5,0],boca:[.4,0,0]}],[.56,{bracoD:[-2.9,.3,-.2],anteD:[-.9,0,0],arma:[-.5,0,0],tronco:[-.25,-.52,0],boca:[.4,0,0]}],[.66,{bracoD:[-.6,-.3,.1],anteD:[-.1,0,0],arma:[1.1,0,0],tronco:[.45,.45,0]}],[.82,{bracoD:[-.55,-.3,.1],anteD:[-.1,0,0],arma:[1.1,0,0],tronco:[.42,.45,0]}],[1,{}]]},
  varre:{T:1.45,bate:.60,k:[[0,{}],[.44,{bracoD:[-1.3,1.5,-.1],anteD:[-.5,0,0],arma:[1.2,0,0],tronco:[0,1.0,0]}],[.54,{bracoD:[-1.3,1.6,-.1],anteD:[-.5,0,0],arma:[1.2,0,0],tronco:[0,1.05,0]}],[.68,{bracoD:[-1.4,-1.3,-.1],anteD:[-.05,0,0],arma:[1.45,0,0],tronco:[.1,-.95,0]}],[1,{}]]},
  cospe:{T:1.5,bate:.52,k:[[0,{}],[.44,{tronco:[-.35,0,0],cabeca:[-.45,0,0],boca:[.2,0,0],bracoE:[.5,0,.8],bracoD:[.5,0,-.8]}],[.52,{tronco:[.30,0,0],cabeca:[.1,0,0],boca:[.75,0,0],bracoE:[.7,0,.7],bracoD:[.7,0,-.7]}],[.84,{tronco:[.26,0,0],cabeca:[.1,0,0],boca:[.7,0,0],bracoE:[.7,0,.7],bracoD:[.7,0,-.7]}],[1,{}]]},
  pisa:{T:1.5,bate:.60,k:[[0,{}],[.42,{pernaD:[-1.3,0,0],canelaD:[1.2,0,0],tronco:[-.15,0,.1],bracoE:[-.4,0,1],bracoD:[-.4,0,-1]}],[.60,{pernaD:[-.2,0,0],canelaD:[.1,0,0],tronco:[.35,0,0]}],[.8,{pernaD:[-.15,0,0],canelaD:[.1,0,0],tronco:[.3,0,0]}],[1,{}]]},
  ruge:{T:2.0,bate:.35,k:[[0,{}],[.28,{tronco:[-.3,0,0],cabeca:[-.5,0,0],boca:[.8,0,0],bracoE:[-.3,0,1.3],anteE:[-1.3,0,0],bracoD:[-.3,0,-1.3],anteD:[-1.3,0,0]}],[.82,{tronco:[-.3,0,0],cabeca:[-.5,0,0],boca:[.8,0,0],bracoE:[-.3,0,1.3],anteE:[-1.3,0,0],bracoD:[-.3,0,-1.3],anteD:[-1.3,0,0]}],[1,{}]]},
  dor:{T:.62,bate:9,k:[[0,{}],[.25,{tronco:[-.42,.3,0],cabeca:[-.4,0,0],boca:[.6,0,0],bracoE:[.3,0,1],bracoD:[.3,0,-1]}],[1,{}]]},
  tonto:{T:2.6,bate:9,k:[[0,{}],[.15,{tronco:[.35,0,.2],cabeca:[.3,0,.4],boca:[.3,0,0],bracoE:[.1,0,.2],anteE:[-.1,0,0],bracoD:[.1,0,-.2],anteD:[-.1,0,0]}],[.5,{tronco:[.3,0,-.2],cabeca:[.3,0,-.4],boca:[.3,0,0],bracoE:[.1,0,.2],anteE:[-.1,0,0],bracoD:[.1,0,-.2],anteD:[-.1,0,0]}],[.85,{tronco:[.35,0,.2],cabeca:[.3,0,.4],boca:[.3,0,0],bracoE:[.1,0,.2],anteE:[-.1,0,0],bracoD:[.1,0,-.2],anteD:[-.1,0,0]}],[1,{}]]},
  morre:{T:4,bate:9,fica:true,k:[[0,{}],[.2,{tronco:[-.3,.3,0],cabeca:[-.6,0,0],boca:[.8,0,0],bracoE:[-.3,0,1.4],bracoD:[-.3,0,-1.4]}],[.6,{tronco:[-.35,-.3,0],cabeca:[-.6,0,0],boca:[.8,0,0],bracoE:[-.3,0,1.5],bracoD:[-.3,0,-1.5]}],[1,{tronco:[-.5,0,0],cabeca:[-.6,0,0],boca:[.5,0,0],bracoE:[-.2,0,1.7],bracoD:[-.2,0,-1.7]}]]}
}
const NOMES_E=Object.keys(GOLPES_E)
export function posa(j,base,G,u,mais=null){
  const k=G?.k;let a=mais??{},b=a,f=0
  if(k){let i=0;while(i<k.length-2&&u>k[i+1][0])i++;a=i||Object.keys(k[0][1]).length?k[i][1]:mais??{};b=k[i+1][1];if(i+1===k.length-1&&!Object.keys(b).length&&mais)b=mais;f=suave((u-k[i][0])/(k[i+1][0]-k[i][0]||1))}
  for(const n in base){const r=base[n],p=a[n]??r,q=b[n]??r,o=j[n].rotation;o.order='YXZ';o.set(p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f)}
  return {a,b,f}
}

// What he picks up and throws: a block of flats, a water tank, a bus.
function coisa(tipo,w,h,d,material){
  let g
  if(tipo==='predio'){
    const W=clamp(w*.7,8,20),H=clamp(h*.5,10,24),D=clamp(d*.7,8,20),cor=[0xb5715a,0x9aa3b4,0xc9b394,0x8a5f6e][Math.floor(abs(w*7+d*13))%4],n=max(2,min(4,Math.floor(W/3.6))),m=max(2,min(5,Math.floor(H/3.8))),l=[placa(W,H,D,cor,0,0,0,{c:.3}),placa(W+.8,.9,D+.8,0x4a4652,0,H/2,0,{c:.2}),tubo(1.4,1.4,2.2,0x8a5a3c,W*.2,H/2+1.5,-D*.15,{n:10})]
    for(let i=0;i<m;i++)for(let c=0;c<n;c++)l.push(placa(1.5,1.7,D+.25,(i+c)%3?0x27364c:0xffdf8a,-W/2+W*(c+.5)/n,-H/2+1.9+i*(H-3)/m,0,{c:.05,brilho:(i+c)%3?0:.8}))
    for(let i=0;i<6;i++)l.push(tubo(.16,.10,2+random(),0x6b6f7a,(i/5-.5)*W*.8,-H/2-.9,(i%2-.5)*D*.5,{n:5,rz:(random()-.5)*.6}));g=junta(l)
  }else if(tipo==='onibus')g=junta([placa(4.2,4.4,12,0xff8a2b,0,0,0,{c:.5}),placa(4.35,1.3,10.8,0x27364c,0,.9,0,{c:.1}),placa(4.3,.5,12.1,0xfff3dc,0,-.5,0,{c:.1}),...dois(s=>[-3.6,3.6].map(z=>tubo(.95,.95,.7,ESCURO,s*1.95,-2.1,z,{rz:PI/2,n:12})))])
  else g=junta([tubo(3.2,3.2,5.4,0x9a6b48,0,.4,0,{n:14}),...[-1.8,.3,2.3].map(y=>tubo(3.3,3.3,.3,0x4a4652,0,y+.4,0,{n:14})),chifre(3.6,2.0,0x6b4a3a,0,4.1,0,{n:14}),...[[-2,-2],[2,-2],[-2,2],[2,2]].map(([x,z])=>placa(.4,2.6,.4,0x4a4652,x,-3.4,z,{c:.05}))])
  const o=new T.Mesh(g,material);o.castShadow=true;o.frustumCulled=false;o.userData.dynamic=true;return o
}

export function gigantes({ctx,game,tita,material,toca,diz,golpeia,eventos}){
  // `eventos(nome,...)`: what the others have to be told of. `golpeia(n,p,k)`: what a gunner here has done, for whoever runs it.
  const {motor,suit}=game,geo=motor.geo,low=!!ctx.low
  const a=V(),b=V(),c=V(),d=V(),m4=new T.Matrix4(),q=new T.Quaternion(),s3=V(),Z=V(0,0,1),UP=V(0,1,0),lista=[]
  const S={on:false,fase:'',t:0,idade:0,p:V(),yaw:0,v:V(),y:0,vy:0,hp:1,max:1000,giga:.3,ato:null,parou:0,combo:0,comboT:0,fogo:0,esq:0,mag:0,passo:0,cai:0,carga:null,
    e:{p:V(),yaw:0,hp:1,max:1600,ato:null,t:0,espera:2,n:0,mag:0,passo:0,empurra:V(),fase:1}}
  let abala=0,tremeu=V(),trava=0,bolas=0
  const pop=(p,s)=>game.fight.ganchos.pop(p,s),flash=(p,k)=>game.fight.ganchos.flash(p,k)
  const anel=(p,r,t=.45,cor=[2.2,1.7,.5])=>suit.ring(p.clone(),r,t,cor)
  const sente=f=>ctx.brawlFeel?.(f)

  // --- What flies --------------------------------------------------------------------------------------
  const MAX=low?30:54,tiros=[],fogos=[],voam=[]
  const malhaT=new T.InstancedMesh(new T.OctahedronGeometry(1).scale(.42,.42,3.4),new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}),MAX);malhaT.setColorAt(0,new T.Color(1,1,1))
  const malhaF=new T.InstancedMesh(junta([bola(1,1,1,0xffffff,0,0,0,{brilho:1.6,n:9}),bola(.7,.7,.7,0xffffff,0,0,.45,{brilho:2.4,n:8})]),material,16);malhaF.setColorAt(0,new T.Color(1,1,1))
  for(const m of [malhaT,malhaF]){m.frustumCulled=false;m.count=0;m.visible=false;m.userData.dynamic=true;ctx.scene.add(m)}malhaT.renderOrder=28
  const COR={piloto:new T.Color(.5,2.2,2.6),arma:new T.Color(2.4,1.7,.4)}
  // `meu`: it is this phone that says what it hits.
  function atira(p,dir,dono,meu,dano=11){if(tiros.length>=MAX)tiros.shift();tiros.push({p:p.clone(),d:dir.clone().normalize(),t:0,dono,meu,dano,k:dono==='piloto'?1.5:1})}
  function fogo(id,p,v){fogos.push({id,p:p.clone(),v:v.clone(),t:0});if(fogos.length>16)fogos.shift()}
  function estouraFogo(o,forte=true){const i=fogos.indexOf(o);if(i>=0)fogos.splice(i,1);flash(o.p,2.4);ctx.quebra?.nuvem(o.p,5,.9,V(0,2,0),.7);if(forte)toca('boom',.5)}

  // --- The city gives way ---------------------------------------------------------------------------------
  const perto=(x,z,r,f)=>{const vi=new Set();lista.length=0;for(const o of [...geo.query(x-r,z-r,x+r,z+r,lista,STREET+2,STREET+ALTO)]){if(o.dynamic||o.tag!=='building'||ctx.caidos?.has(o.id))continue;const P=ctx.quebra?.predio(o,geo);if(!P||P.queda||vi.has(P))continue;vi.add(P);if(ctx.quebra.noPredio(P,x,z,r))f(P)}}
  function derruba(P,dx,dz){if(ctx.quebra.derruba(P,b.set(dx,0,dz).clone())){abala=max(abala,.8);eventos('q',Math.round(P.x),Math.round(P.z),+dx.toFixed(2),+dz.toFixed(2));return true}}
  function arrasa(p,r,forca,dx,dz){let n=0;perto(p.x,p.z,r,P=>{n++;if(P.firme){ctx.quebra.furo(a.set(P.x+clamp(p.x-P.x,-P.w/2,P.w/2),p.y,P.z+clamp(p.z-P.z,-P.d/2,P.d/2)),3.5,P);return}P.dano+=forca;P.quando=S.t;if(P.dano>=P.limite*.8)derruba(P,dx,dz);else{ctx.quebra.furo(a.set(clamp(p.x,P.x-P.w/2,P.x+P.w/2),p.y,clamp(p.z,P.z-P.d/2,P.z+P.d/2)),3.6,P);ctx.quebra.estoura(a.clone(),b.set(-dx,0,-dz).clone(),low?6:12,9)}});return n}
  // A giant's own shoulders: pushed out of a wall, which does not stand that for long.
  const pisado=new Map()
  function encosta(p,r,dt,vx,vz){
    perto(p.x,p.z,r,P=>{
      const co=cos(P.yaw),si=sin(P.yaw),X=p.x-P.x,Z_=p.z-P.z,lx=X*co-Z_*si,lz=X*si+Z_*co,ex=P.w/2+r-abs(lx),ez=P.d/2+r-abs(lz);if(ex<=0||ez<=0)return
      let nx=0,nz=0;if(ex<ez)nx=(lx<0?-1:1)*ex;else nz=(lz<0?-1:1)*ez;p.x+=nx*co+nz*si;p.z+=-nx*si+nz*co
      if(P.firme||hypot(vx,vz)<3)return;const k=(pisado.get(P)??0)+dt;pisado.set(P,k);if(k>.16+P.alto*.006){pisado.delete(P);const l=hypot(vx,vz);derruba(P,vx/l,vz/l);toca('rompe',1.2)}
    })
  }
  const LIMITE=185;let meio=V()
  function cerca(p){const x=p.x-meio.x,z=p.z-meio.z,l=hypot(x,z);if(l>LIMITE){p.x=meio.x+x/l*LIMITE;p.z=meio.z+z/l*LIMITE}}

  // --- Hurt ------------------------------------------------------------------------------------------------
  const PALAVRAS=['KABUM!','POW!','CRÁS!','TUM!','BLAM!']
  function fereE(n,p,{empurra=0,dx=0,dz=0,palavra=null,grande=false}={}){
    const e=S.e;if(S.fase!=='luta'||e.hp<=0)return
    const k=e.ato?.nome==='tonto'?1.35:1;e.hp=max(0,e.hp-n*k/e.max);S.giga=min(1,S.giga+n*.00085);if(empurra)e.empurra.set(dx*empurra,0,dz*empurra)
    if(grande){trava=.08;abala=max(abala,.9);const i=Math.floor(random()*PALAVRAS.length);marca(p,2,palavra??PALAVRAS[i]);eventos('x',Math.round(p.x),Math.round(p.y),Math.round(p.z),2,palavra??PALAVRAS[i])
      e.zonzo=(e.zonzo??0)+n;if(e.zonzo>330&&e.ato?.nome!=='tonto'){e.zonzo=0;poeE('tonto');diz('Ele tá tonto! Bate agora!',2)}else if(!e.ato||e.ato.t/GOLPES_E[e.ato.nome].T<.3)poeE('dor')}
    if(e.hp<=0){S.fase='fim';S.idade=0;poeE('morre');S.ato=null;soltaCarga();eventos('v');toca('estrondo')}
  }
  function marca(p,k,palavra){flash(p,1.5+k);if(palavra)pop(p,palavra);if(k>1){anel(p,9+3*k,.4);toca('heavy');toca('boom',.8);sente(true)}}
  function fereT(n,p,forte){
    if(S.fase!=='luta'||S.esq>0||S.cai>0)return S.esq>0&&(S.giga=min(1,S.giga+.10),pop(a.copy(S.p).setY(STREET+ALTO).clone(),'ESCAPOU!'),false)
    S.hp=max(0,S.hp-n/S.max);abala=max(abala,forte?1.1:.6);marca(p,forte?2:1,forte?'CLANG!':null);eventos('x',Math.round(p.x),Math.round(p.y),Math.round(p.z),forte?2:1,forte?'CLANG!':'');toca('clang');sente(forte)
    if(S.hp<=0){S.cai=3.2;poeT('cai');soltaCarga();diz('O Dinotitã caiu! Recarregando energia...',3);toca('scrap')}else if(forte&&(!S.ato||S.ato.nome!=='titan'))poeT('dor')
    return true
  }
  // --- The Dinotitã --------------------------------------------------------------------------------------------
  const poeT=nome=>{S.ato={nome,t:0,bateu:false}},poeE=nome=>{S.e.ato={nome,t:0,bateu:false}}
  const distE=()=>hypot(S.e.p.x-S.p.x,S.e.p.z-S.p.z)
  function mira(yaw,folga=1.15,ate=70){const w=atan2(S.e.p.x-S.p.x,S.e.p.z-S.p.z);return distE()<ate&&abs(gira(w-yaw))<folga?w:yaw}
  const CORRE=['corte','volta','soco','racha']
  function ataca(){
    if(S.cai>0||S.ato&&!(S.ato.t/GOLPES_T[S.ato.nome].T>.72&&CORRE.includes(S.ato.nome)))return
    if(S.carga)return joga();if(S.comboT<=0)S.combo=0;S.yaw=mira(S.yaw);poeT(CORRE[S.combo++%4]);S.comboT=1.5;toca('swish',.6)
  }
  const DANO={corte:58,volta:64,soco:52,racha:105,titan:330}
  function acerta(nome){
    const fx=sin(S.yaw),fz=cos(S.yaw),r=nome==='titan'?30:nome==='soco'?15:19,p=a.set(S.p.x+fx*(nome==='soco'?13:17),STREET+17,S.p.z+fz*(nome==='soco'?13:17)).clone(),perto_=distE()<(nome==='titan'?46:nome==='soco'?29:35)&&abs(gira(atan2(S.e.p.x-S.p.x,S.e.p.z-S.p.z)-S.yaw))<1.1
    arrasa(p,r*.62,nome==='titan'?9:3.4,fx,fz)
    if(nome==='racha'||nome==='titan'){const g=p.clone().setY(STREET+.4);anel(g,nome==='titan'?46:24,.7);suit.racha?.(g,nome==='titan'?14:9,UP,14);toca('quake',1.3);abala=1.3;for(let i=0;i<8;i++)ctx.quebra?.nuvem(g.clone().add(V((random()-.5)*16,1,(random()-.5)*16)),6,1.4,V((random()-.5)*9,3,(random()-.5)*9),.8);eventos('p',Math.round(g.x),Math.round(g.z),nome==='titan'?46:24)}
    if(perto_){const onde=S.e.p.clone().setY(STREET+ALTO*.62).addScaledVector(V(-fx,0,-fz),5);fereE(DANO[nome]*(.9+.2*random()),onde,{empurra:nome==='titan'?60:nome==='racha'?36:20,dx:fx,dz:fz,grande:true,palavra:nome==='titan'?'GOLPE TITÃ!':null})}
  }
  function soltaCarga(){if(!S.carga)return;const o=S.carga;S.carga=null;o.m.removeFromParent();o.m.geometry.dispose();eventos('g','')}
  function poeCarga(tipo,w=0,h=0,d_=0){if(S.carga){S.carga.m.removeFromParent();S.carga=null}if(!tipo)return;const m=coisa(tipo,w,h,d_,material);ctx.scene.add(m);S.carga={m,tipo}}
  function pega(){
    if(S.cai>0||S.ato&&S.ato.nome!=='esquiva')return;if(S.carga)return joga()
    let P=null,nota=99;const fx=sin(S.yaw),fz=cos(S.yaw)
    perto(S.p.x,S.p.z,22,o=>{if(o.firme||o.alto>70||o.w>46||o.d>46||o.alto<7)return;const x=o.x-S.p.x,z=o.z-S.p.z,l=hypot(x,z),n=l*.06-(x*fx+z*fz)/l;if(n<nota){nota=n;P=o}})
    const nosso=P&&ctx.quebra.arranca(P);let tipo='predio',w=P?.w??0,h=P?.alto??0,d_=P?.d??0
    if(nosso){S.yaw=atan2(P.x-S.p.x,P.z-S.p.z);eventos('k',Math.round(P.x),Math.round(P.z));pop(V(P.x,STREET+24,P.z),'ARRANCOU!');diz('Prédio na mão! Toque de novo pra jogar!',2.2)}else{tipo=random()<.5?'onibus':'caixa';w=h=d_=0;diz(tipo==='onibus'?'Ônibus na mão! Toque de novo pra jogar!':"Caixa-d'água na mão! Toque de novo pra jogar!",2.2)}
    poeCarga(tipo,w,h,d_);eventos('g',tipo,Math.round(w),Math.round(h),Math.round(d_));poeT('arranca');abala=max(abala,.8);toca('arranca');toca('rompe',1)
  }
  function joga(){if(!S.carga||S.ato?.nome==='joga')return;S.yaw=mira(S.yaw,2.2,150);poeT('joga');toca('swish',.5)}
  function lanca(){
    const o=S.carga;if(!o)return;S.carga=null;const p=a.set(S.p.x+sin(S.yaw)*7,STREET+S.y+ALTO+2,S.p.z+cos(S.yaw)*7).clone(),l=clamp(distE(),24,130),t=l/72,v=V(sin(S.yaw)*72,(STREET+19-p.y)/t+15*t,cos(S.yaw)*72)
    voa(o.m,o.tipo,p,v);eventos('j',...[p,v].flatMap(x=>[+x.x.toFixed(1),+x.y.toFixed(1),+x.z.toFixed(1)]))
  }
  function voa(m,tipo,p,v){m.position.copy(p);voam.push({m,tipo,p,v,t:0,w:V(2+2*random(),random()*2,random()*3-1.5)});toca('roar')}
  function dispara(){
    if(S.fogo>0||S.cai>0||S.ato?.nome==='titan')return;S.fogo=.30;S.boca=!S.boca
    const w=mira(S.yaw,.9,170);tita.tita.j.anteE.updateWorldMatrix(true,false);b.set(0,-8.5,0).applyMatrix4(tita.tita.j.anteE.matrixWorld);const p=S.boca?b.clone():a.set(S.p.x+cos(S.yaw)*5+sin(S.yaw)*5,STREET+S.y+26,S.p.z-sin(S.yaw)*5+cos(S.yaw)*5).clone()
    const alvo=distE()<190&&abs(gira(atan2(S.e.p.x-S.p.x,S.e.p.z-S.p.z)-S.yaw))<.9?c.copy(S.e.p).setY(STREET+ALTO*.55+(random()-.5)*8):c.set(p.x+sin(w)*100,STREET+14,p.z+cos(w)*100);d.subVectors(alvo,p).normalize()
    atira(p,d,'piloto',true);flash(p,1.3);toca('laserzao',.5);eventos('t',+p.x.toFixed(1),+p.y.toFixed(1),+p.z.toFixed(1),+d.x.toFixed(3),+d.y.toFixed(3),+d.z.toFixed(3))
  }
  // Who it is against (viloes.js): set before anything begins.
  let vilao=null
  const api={S,atira,LUGARES,get vilao(){return vilao},set vilao(v){if(vilao&&vilao!==v)vilao.some();vilao=v},
    get on(){return S.on},get tonto(){return S.cai>0},
    comeca(ondeT,ondeE,{gente=1}={}){
      Object.assign(S,{on:true,fase:'luta',t:0,idade:0,hp:1,giga:.35,ato:null,combo:0,fogo:0,esq:0,cai:0,y:0,vy:0,max:900});S.p.copy(ondeT).setY(STREET);S.v.set(0,0,0);meio.copy(ondeT).lerp(ondeE,.4)
      const e=S.e;e.p.copy(ondeE).setY(STREET);e.hp=1;e.max=1250+420*(gente-1);e.ato=null;e.espera=1.2;e.n=0;e.zonzo=0;e.empurra.set(0,0,0);S.yaw=atan2(e.p.x-S.p.x,e.p.z-S.p.z);e.yaw=S.yaw+PI;tiros.length=fogos.length=0;if(ctx.quebra)ctx.quebra.volta=40;poeE('ruge');toca('roar')
    },
    // One step, where it is run. `i`: what whoever is at the wheel does; `w`: where they look.
    passo(dt,i,w){
      S.t+=dt;S.idade+=dt;if(trava>0){trava-=dt;return}
      S.fogo-=dt;S.comboT-=dt;S.esq=max(0,S.esq-dt);const e=S.e
      if(S.fase==='fim'){S.v.multiplyScalar(exp(-6*dt));if(S.idade>1.4&&S.ato?.nome!=='vence'){S.yaw=atan2(S.p.x-e.p.x,S.p.z-e.p.z)*1;poeT('vence')}if(S.ato)S.ato.t+=dt;e.ato.t+=dt;return}
      // At the wheel.
      if(S.cai>0){S.cai-=dt;S.hp=min(.55,S.hp+dt*.19);if(S.cai<=0){diz('Energia de volta! Vamos lá!',2);toca('carga');anel(S.p.clone().setY(STREET+10),20)}}
      const livre=S.cai<=0;let mx=0,mz=0,mag=0
      if(livre&&i){
        mag=min(1,hypot(i.x||0,i.y||0));if(mag>.12){const fx=-sin(w),fz=-cos(w);mx=(-fz*i.x+fx*i.y)/mag;mz=(fx*i.x+fz*i.y)/mag}else mag=0
        if(i.hit&&!api.era.hit)ataca();else if(i.hit&&S.ato&&S.ato.t/GOLPES_T[S.ato.nome].T>.72)ataca();if(i.cord)dispara();if(i.grip&&!api.era.grip)pega()
        if(i.dive&&!api.era.dive&&S.esq<=0&&!S.ato){S.esq=.55;const l=mag||1,ex=mag?mx:cos(S.yaw),ez=mag?mz:-sin(S.yaw);S.v.set(ex/l*64*l,0,ez/l*64*l);poeT('esquiva');toca('voa');anel(S.p.clone().setY(STREET+9),11,.3,[2.2,.6,1.5])}
        if(i.jump&&!api.era.jump&&S.y<=0&&!S.ato){S.vy=33;toca('foguete');toca('voa');anel(S.p.clone().setY(STREET+1),15,.4,[2.2,.6,1.5]);for(let k=0;k<5;k++)ctx.quebra?.nuvem(S.p.clone().add(V((random()-.5)*10,1,(random()-.5)*10)),5,1.1,V((random()-.5)*12,1,(random()-.5)*12),.8)}
      }
      api.era={hit:!!i?.hit,grip:!!i?.grip,dive:!!i?.dive,jump:!!i?.jump}
      const preso=S.ato&&S.ato.nome!=='esquiva',ar=S.y>0;S.mag+=((preso?0:mag)-S.mag)*min(1,dt*7)
      if(S.esq<=0){const vel=(S.carga?14:19)*(ar?1.5:1);if(mag&&!preso){S.yaw+=gira(atan2(mx,mz)-S.yaw)*min(1,dt*6);S.v.x+=(mx*vel*mag-S.v.x)*min(1,dt*5);S.v.z+=(mz*vel*mag-S.v.z)*min(1,dt*5)}else{const k=exp(-7*dt);S.v.x*=k;S.v.z*=k}}else{const k=exp(-3.4*dt);S.v.x*=k;S.v.z*=k}
      // Up on its wings: held, it comes down slowly.
      if(ar||S.vy>0){S.vy-=(i?.jump&&S.vy<0?16:46)*dt;if(i?.jump)S.vy=max(S.vy,-9);S.y+=S.vy*dt;if(S.y<=0){const f=-S.vy;S.y=S.vy=0;abala=max(abala,min(1.2,f*.03));toca('pouso',1.2);const g=S.p.clone().setY(STREET+.4);anel(g,18,.5);suit.racha?.(g,8,UP,10);eventos('p',Math.round(g.x),Math.round(g.z),18);if(distE()<22)fereE(45,e.p.clone().setY(STREET+14),{empurra:26,dx:sin(S.yaw),dz:cos(S.yaw),grande:true})}}
      if(S.ato){
        const nome=S.ato.nome,G=GOLPES_T[nome];S.ato.t+=dt;const u=S.ato.t/G.T
        if(nome==='corte'||nome==='volta'||nome==='soco'){if(u<.5&&distE()>20){S.p.x+=sin(S.yaw)*26*dt;S.p.z+=cos(S.yaw)*26*dt}}else if((nome==='racha'||nome==='titan')&&u>.2&&u<G.bate&&distE()>18){const v=nome==='titan'?52:36;S.p.x+=sin(S.yaw)*v*dt;S.p.z+=cos(S.yaw)*v*dt}
        if(!S.ato.bateu&&u>=G.bate){S.ato.bateu=true;nome==='joga'?lanca():acerta(nome)}
        if(u>=1&&!G.fica)S.ato=null
      }
      S.p.addScaledVector(S.v,dt);
      // --- His turn ---
      e.espera-=dt;e.p.addScaledVector(e.empurra,dt);e.empurra.multiplyScalar(exp(-4*dt));const dx=S.p.x-e.p.x,dz=S.p.z-e.p.z,l=hypot(dx,dz)||1,rumo=atan2(dx,dz)
      let anda=0;if(e.ato){
        const g=GOLPES_E[e.ato.nome];e.ato.t+=dt;const u=e.ato.t/g.T;if(u<.45&&!['dor','tonto'].includes(e.ato.nome))e.yaw+=gira(rumo-e.yaw)*min(1,dt*3.2)
        if(!e.ato.bateu&&u>=g.bate){e.ato.bateu=true;golpeE(e.ato.nome,l)}if(u>=1)e.ato=null
      }else{
        e.yaw+=gira(rumo-e.yaw)*min(1,dt*2.6);if(l>25){anda=1;e.p.x+=sin(e.yaw)*12.5*dt;e.p.z+=cos(e.yaw)*12.5*dt}
        if(e.espera<=0){e.n++;const bravo=e.hp<.5;e.espera=(bravo?.9:1.5)+random()*.7;if(bravo&&e.fase===1){e.fase=2;poeE('ruge');diz(vilao.nome+' ficou uma fera!',2.4);toca('roar')}else poeE(l>40?(e.n%4===3?'pisa':'cospe'):['cutelo','varre','cospe','cutelo','pisa'][e.n%5])}
      }
      e.mag+=(anda-e.mag)*min(1,dt*6)
      // Neither walks through the other, nor for long through a building.
      if(l<15&&S.y<8){const k=(15-l)/2/l;S.p.x+=dx*k;S.p.z+=dz*k;e.p.x-=dx*k;e.p.z-=dz*k}
      if(S.y<6)encosta(S.p,6.2,dt,S.v.x+(preso?sin(S.yaw)*12:0),S.v.z+(preso?cos(S.yaw)*12:0));encosta(e.p,6.6,dt,anda?sin(e.yaw)*12:e.empurra.x,anda?cos(e.yaw)*12:e.empurra.z);cerca(S.p);cerca(e.p)
    },era:{},
    titan(){if(S.giga<1||S.cai>0||S.fase!=='luta'||S.ato?.nome==='titan')return false;S.giga=0;soltaCarga();S.yaw=atan2(S.e.p.x-S.p.x,S.e.p.z-S.p.z);poeT('titan');S.esq=2.2;toca('arremate');toca('carga');eventos('y');return true},
    // What a gunner elsewhere says they hit.
    tiroDeFora(n,x,y,z){fereE(clamp(n,0,80),V(x,y,z))},apaga(id){const o=fogos.find(f=>f.id===id);if(o){estouraFogo(o);eventos('n',id);S.giga=min(1,S.giga+.03)}},
    // --- Everything that is the same wherever it is seen -------------------------------------------------
    move(dt,roda){
      const e=S.e;abala=max(0,abala-dt*1.9)
      for(let i=tiros.length-1;i>=0;i--){
        const o=tiros[i];o.t+=dt;const v=165*dt;let fim=o.t>1.7
        const noE=p=>hypot(p.x-e.p.x,p.z-e.p.z)<7.5&&p.y<STREET+ALTO+4&&p.y>STREET
        for(let k=0;k<3&&!fim;k++){o.p.addScaledVector(o.d,v/3)
          const f=fogos.find(f=>f.p.distanceTo(o.p)<4.6);if(f){fim=true;if(o.meu)roda?api.apaga(f.id):golpeia('n',f.id);estouraFogo(f);break}
          if(e.hp>0&&noE(o.p)){fim=true;flash(o.p,1);if(o.meu){const n=o.dono==='piloto'?17:o.dano;roda?fereE(n,o.p):golpeia('d',n,o.p)}break}
          if(o.p.y<STREET+.5){fim=true;ctx.quebra?.nuvem(o.p,2.5,.6,V(0,2,0),.6)}}
        if(!fim&&!low&&(o.q=(o.q??0)+1)%3===0){const l=geo.cast(o.p,c.copy(o.p).addScaledVector(o.d,4),.2,false);if(l<4){fim=true;ctx.quebra?.furo(o.p,2.2);ctx.quebra?.estoura(o.p,b.copy(o.d).negate().clone(),4,7)}}
        if(fim)tiros.splice(i,1)
      }
      for(const o of [...fogos]){o.t+=dt;o.v.y-=6*dt;o.p.addScaledVector(o.v,dt);if(!low&&random()<dt*14)ctx.quebra?.nuvem(o.p,2.2,.5,V(0,1,0),.4,.6)
        const noT=hypot(o.p.x-S.p.x,o.p.z-S.p.z)<7&&o.p.y<STREET+S.y+ALTO+1&&o.p.y>STREET+S.y;if(noT||o.p.y<STREET+1||o.t>4){estouraFogo(o);if(roda){if(noT)fereT(42,o.p.clone(),false);else arrasa(o.p,9,2.4,o.v.x/40,o.v.z/40)}}}
      for(let i=voam.length-1;i>=0;i--){const o=voam[i];o.t+=dt;o.v.y-=30*dt;o.p.addScaledVector(o.v,dt);o.m.position.copy(o.p);o.m.rotation.x+=o.w.x*dt;o.m.rotation.y+=o.w.y*dt;o.m.rotation.z+=o.w.z*dt
        const nele=e.hp>0&&hypot(o.p.x-e.p.x,o.p.z-e.p.z)<12&&o.p.y<STREET+ALTO+6;if(nele||o.p.y<STREET+3||o.t>4){const g=o.p.clone();anel(g,o.tipo==='predio'?24:15,.5);flash(g,4);ctx.quebra?.estoura(g,V(0,1,0),low?18:34,16);for(let k=0;k<7;k++)ctx.quebra?.nuvem(g.clone().add(V((random()-.5)*12,(random()-.5)*8,(random()-.5)*12)),7,1.6,V((random()-.5)*10,3,(random()-.5)*10),.9);toca('estrondo');abala=max(abala,1.2)
          if(roda){const h=hypot(o.v.x,o.v.z)||1;if(nele)fereE(o.tipo==='predio'?175:115,g,{empurra:42,dx:o.v.x/h,dz:o.v.z/h,grande:true,palavra:o.tipo==='predio'?'PRÉDIO NA CARA!':o.tipo==='onibus'?'OLHA O ÔNIBUS!':'TCHIBUM!'});else arrasa(g,13,6,o.v.x/h,o.v.z/h)}o.m.removeFromParent();o.m.geometry.dispose();voam.splice(i,1)}}
      if(S.fase==='fim'&&random()<dt*7&&S.idade<3.6){const g=e.p.clone().add(V((random()-.5)*18,4+random()*26,(random()-.5)*18));flash(g,4);anel(g,12,.35,[2.4,1.2,.3]);toca('boom',.6);ctx.quebra?.nuvem(g,7,1.2,V(0,3,0),.9)}
      let n=0;for(const o of tiros){const k=o.k*min(1,o.t*20+.2);malhaT.setMatrixAt(n,m4.compose(o.p,q.setFromUnitVectors(Z,o.d),s3.set(k,k,k)));malhaT.setColorAt(n++,COR[o.dono==='piloto'?'piloto':'arma'])}malhaT.count=n;malhaT.visible=n>0;if(n){malhaT.instanceMatrix.needsUpdate=true;malhaT.instanceColor.needsUpdate=true}
      n=0;for(const o of fogos){const k=2.3+.25*sin(o.t*30);malhaF.setMatrixAt(n++,m4.compose(o.p,q.setFromUnitVectors(Z,d.copy(o.v).normalize()),s3.set(k,k,k*1.25)));malhaF.setColorAt(n-1,vilao.bola)}malhaF.count=n;malhaF.visible=n>0;if(n){malhaF.instanceMatrix.needsUpdate=true;malhaF.instanceColor.needsUpdate=true}
      api.desenha(dt)
    },
    // The two of them as they stand now.
    desenha(dt){
      const e=S.e,j=tita.tita.j,G=S.ato&&GOLPES_T[S.ato.nome],u=S.ato?min(1,S.ato.t/G.T):0
      S.passo+=dt*4.3*S.mag;const s=sin(S.passo),k=S.mag
      posa(j,PE_T,G,u,S.carga?SEGURA:null);j.pernaE.rotation.x=-s*.50*k;j.pernaD.rotation.x=s*.50*k;j.canelaE.rotation.x=max(0,sin(S.passo+1.1))*.62*k;j.canelaD.rotation.x=max(0,-sin(S.passo+1.1))*.62*k
      let y=S.y,dobra=0;if(S.y>0){j.pernaE.rotation.x=-.35;j.canelaE.rotation.x=.75;j.pernaD.rotation.x=.12;j.canelaD.rotation.x=.45}
      if(G?.salta)y+=G.salta*sin(PI*clamp(u/G.bate,0,1))*(S.ato.nome==='titan'?1:.8)
      if(S.ato?.nome==='cai'){const h=suave(u/.16)*(1-suave((u-.82)/.18));dobra=6.6*h;j.pernaE.rotation.x=-1.35*h;j.canelaE.rotation.x=1.5*h;j.pernaD.rotation.x=.35*h;j.canelaD.rotation.x=1.75*h}
      if(!S.ato&&!k&&S.y<=0)j.tronco.rotation.x+=.012*sin(S.t*1.8)
      j.quadril.position.y=14.6-dobra+abs(cos(S.passo))*.55*k;const r=tita.tita.raiz;S.alt=y;r.position.set(S.p.x,STREET+y,S.p.z);r.rotation.y=S.yaw;r.rotation.x=S.y>0?.10:0;tita.passo(dt);
      if(k>.3&&(s>=0)!==api.pe&&S.y<=0){api.pe=s>=0;const f=S.passo;void f;b.set(S.p.x+cos(S.yaw)*(s>=0?-3:3),STREET+.3,S.p.z-sin(S.yaw)*(s>=0?-3:3));toca('pouso',.7);abala=max(abala,.22);suit.racha?.(b.clone(),3.6,UP,5);ctx.quebra?.nuvem(b.clone(),3.4,.9,V(0,1,0),.5)}
      if(S.carga){j.tronco.updateWorldMatrix(true,false);S.carga.m.position.set(0,S.carga.tipo==='predio'?22:18,2.5).applyMatrix4(j.tronco.matrixWorld);S.carga.m.rotation.set(0,S.yaw,0)}
      const g=e.ato&&GOLPES_E[e.ato.nome],w=e.ato?min(1,e.ato.t/g.T):0;e.passo+=dt*3.3*e.mag;const z=sin(e.passo),m=e.mag;vilao.posa({S,e,w,z,m,dt});if(m>.3&&(z>=0)!==api.peE){api.peE=z>=0;toca('pouso',.6);abala=max(abala,.22*max(0,1-distE()/90));ctx.quebra?.nuvem(a.set(e.p.x,STREET+.5,e.p.z),4,1,V(0,1,0),.5)}
    },
    // The guns with nobody at them are seen to by the rest of the squad: not as well, and not as often.
    sozinhos(dt,livres,roda){
      const e=S.e;if(S.fase!=='luta'||S.cai>0||distE()>150)return;S.auto??=LUGARES.map((_,i)=>.6+i*.37)
      for(const i of livres)if((S.auto[i]-=dt)<0){S.auto[i]=1.1+random()*.9;api.boca(i,a);const f=fogos.find(f=>f.p.distanceTo(a)<60&&random()<.5);d.copy(f?f.p:c.set(e.p.x+(random()-.5)*7,STREET+12+random()*14,e.p.z+(random()-.5)*7)).sub(a).normalize();atira(a.addScaledVector(d,3),d,'arma',roda,5);if(i%2)toca('zap',.25)}
    },
    // --- Shown from elsewhere ------------------------------------------------------------------------------
    diz(){const e=S.e,f=x=>+x.toFixed(2),ato=(o,N,G)=>o?[N.indexOf(o.nome),f(o.t)]:0;return [S.fase==='fim'?1:0,f(S.p.x),f(S.p.z),f(S.y),f(S.yaw),f(S.mag),f(S.hp),f(S.giga),ato(S.ato,NOMES_T),f(e.p.x),f(e.p.z),f(e.yaw),f(e.mag),f(e.hp),ato(e.ato,NOMES_E)]},
    ouve(m,primeira){
      const [fim,x,z,y,yaw,mag,hp,giga,at,ex,ez,ey,em,eh,ae]=m;if(![x,z,y,yaw,mag,hp,giga,ex,ez,ey,em,eh].every(Number.isFinite))return
      if(primeira){Object.assign(S,{on:true,t:0,idade:0});S.p.set(x,STREET,z);S.e.p.set(ex,STREET,ez);S.yaw=yaw;S.e.yaw=ey;if(ctx.quebra)ctx.quebra.volta=40}
      if(fim&&S.fase!=='fim'){S.fase='fim';S.idade=0}else if(!fim)S.fase='luta'
      S.la={x,z,y,yaw,ex,ez,ey};S.mag=mag;S.hp=hp;S.giga=giga;S.e.mag=em;S.e.hp=eh
      const le=(o,a_,N)=>{if(!Array.isArray(a_)||!N[a_[0]])return null;const nome=N[a_[0]];return o?.nome===nome&&abs(o.t-a_[1])<.35?o:{nome,t:+a_[1]||0,bateu:true}};S.ato=le(S.ato,at,NOMES_T);S.e.ato=le(S.e.ato,ae,NOMES_E)
    },
    segue(dt){
      const o=S.la,e=S.e;S.t+=dt;S.idade+=dt;if(!o)return;const k=1-exp(-9*dt);S.p.x+=(o.x-S.p.x)*k;S.p.z+=(o.z-S.p.z)*k;S.y+=(o.y-S.y)*(1-exp(-14*dt));S.yaw+=gira(o.yaw-S.yaw)*k;e.p.x+=(o.ex-e.p.x)*k;e.p.z+=(o.ez-e.p.z)*k;e.yaw+=gira(o.ey-e.yaw)*k
      for(const [q_,G] of [[S,GOLPES_T],[e,GOLPES_E]])if(q_.ato){q_.ato.t+=dt;if(q_.ato.t>G[q_.ato.nome].T&&!G[q_.ato.nome].fica)q_.ato=null}
    },
    evento(nome,x){
      if(nome==='q'||nome==='k'){let P=null;for(const o of geo.query(x[0]-1,x[1]-1,x[0]+1,x[1]+1,[],STREET+2,STREET+40))if(!o.dynamic&&o.tag==='building'){const p=ctx.quebra?.predio(o,geo);if(p&&!p.queda){P=p;break}}if(P)nome==='q'?ctx.quebra.derruba(P,V(x[2],0,x[3])):ctx.quebra.arranca(P)}
      else if(nome==='x'){marca(V(x[0],x[1],x[2]),x[3],String(x[4]??'').slice(0,20));abala=max(abala,.7)}else if(nome==='p'){const g=V(x[0],STREET+.4,x[1]);anel(g,min(50,x[2]),.6);suit.racha?.(g,9,UP,10);toca('quake',1);abala=max(abala,.9)}
      else if(nome==='t')atira(V(x[0],x[1],x[2]),V(x[3],x[4],x[5]),'piloto',false);else if(nome==='f')fogo(x[0],V(x[1],x[2],x[3]),V(x[4],x[5],x[6]));else if(nome==='n'){const o=fogos.find(f=>f.id===x[0]);if(o)estouraFogo(o)}
      else if(nome==='g')poeCarga(['predio','onibus','caixa'].includes(x[0])?x[0]:'',x[1],x[2],x[3]);else if(nome==='j'&&S.carga){const o=S.carga;S.carga=null;voa(o.m,o.tipo,V(x[0],x[1],x[2]),V(x[3],x[4],x[5]))}else if(nome==='y'){toca('arremate');toca('carga')}else if(nome==='v'){S.fase='fim';S.idade=0;toca('estrondo')}
    },
    // --- Seen ------------------------------------------------------------------------------------------------
    // From behind its shoulder, or through its eyes; or from one of its guns.
    olha(camera,{yaw,pitch,lugar=null,dentro=false}){
      const j=tita.tita.j,tr=abala*abala;tremeu.set((random()-.5)*tr,(random()-.5)*tr,(random()-.5)*tr)
      if(lugar!=null||dentro){
        const L=lugar!=null?LUGARES[lugar]:{pivo:'cabeca',em:[0,2.1,2.9]},o=j[L.pivo];o.updateWorldMatrix(true,false);a.fromArray(L.em).applyMatrix4(o.matrixWorld);camera.position.copy(a).addScaledVector(tremeu,.35)
        camera.rotation.set(clamp(-pitch,-1.1,.9),yaw,0,'YXZ');return 66
      }
      const r=47-8*clamp(pitch,-.2,.6),fx=-sin(yaw),fz=-cos(yaw);b.set(S.p.x+cos(yaw)*13,STREET+(S.alt??0)*.8+24,S.p.z-sin(yaw)*13);a.set(b.x-fx*r,b.y+10+r*sin(clamp(pitch,-.2,.9)),b.z-fz*r);
      // (A tower in the way: nearer, and over the shoulder.)
      const l=b.distanceTo(a),k=geo.cast(b,a,1.2,false);if(k<l)a.lerp(b,1-max(16,k-1)/l);api.longe=api.longe==null?1:api.longe;camera.position.copy(a).addScaledVector(tremeu,1.1);c.set(S.p.x+cos(yaw)*5+fx*30,STREET+(S.alt??0)*.8+16,S.p.z-sin(yaw)*5+fz*30);camera.up.set(0,1,0);camera.lookAt(c);return 58
    },
    boca(lugar,out){const L=LUGARES[lugar],o=tita.tita.j[L.pivo];o.updateWorldMatrix(true,false);return out.fromArray(L.em).applyMatrix4(o.matrixWorld)},
    some(){S.on=false;S.fase='acabou';soltaCargaQuieto();vilao?.some();tita.some();tiros.length=fogos.length=0;malhaT.visible=malhaF.visible=false;for(const o of voam){o.m.removeFromParent();o.m.geometry.dispose()}voam.length=0;S.la=null;pisado.clear();if(ctx.quebra)ctx.quebra.volta=48},
    abala(k){abala=max(abala,k)},arrasa
  }
  function soltaCargaQuieto(){if(S.carga){S.carga.m.removeFromParent();S.carga.m.geometry.dispose();S.carga=null}}
  function golpeE(nome,l){
    const e=S.e,fx=sin(e.yaw),fz=cos(e.yaw),certo=abs(gira(atan2(S.p.x-e.p.x,S.p.z-e.p.z)-e.yaw))
    if(nome==='cutelo'||nome==='varre'){const p=a.set(e.p.x+fx*16,STREET+14,e.p.z+fz*16).clone();arrasa(p,12,4,fx,fz);if(nome==='cutelo'){anel(p.clone().setY(STREET+.5),16,.4,[2.2,.8,.3]);toca('quake',.9);abala=max(abala,.7);eventos('p',Math.round(p.x),Math.round(p.z),16)}else toca('swish',.4);if(l<31&&certo<(nome==='varre'?1.3:.75)&&S.y<(nome==='varre'?9:14)){const g=S.p.clone().setY(STREET+18);if(fereT(nome==='cutelo'?105:85,g,true))S.v.set(fx*34,0,fz*34)}}
    else if(nome==='pisa'){const p=e.p.clone().setY(STREET+.5);anel(p,34,.8,[2.4,.9,.3]);anel(p,22,.5,[2.4,1.6,.4]);toca('quake',1.5);abala=max(abala,1.1);eventos('p',Math.round(p.x),Math.round(p.z),34);if(l<36&&S.y<2)fereT(60,S.p.clone().setY(STREET+5),true)}
    else if(nome==='ruge'){toca('roar');toca('rugidao');abala=max(abala,.6)}
    else if(nome==='cospe'){const n=e.hp<.5?4:3;for(let i=0;i<n;i++){const t=l/46+i*.12,p=V(e.p.x+fx*5,STREET+25,e.p.z+fz*5),alvo=V(S.p.x+S.v.x*.4+(i-(n-1)/2)*7,STREET+15,S.p.z+S.v.z*.4),v=alvo.sub(p).divideScalar(t);v.y+=3*t;const id=++bolas;fogo(id,p,v);eventos('f',id,...[p,v].flatMap(x=>[+x.x.toFixed(1),+x.y.toFixed(1),+x.z.toFixed(1)]))}toca('rugidao');toca(vilao.cospe)}
  }
  return api
}
// The gun before a gunner's eyes.
export function canhao(material){
  const g=junta([...dois(s=>[tubo(.085,.11,1.9,METAL,s*.52,-.46,-1.55,{rx:PI/2,n:10}),tubo(.13,.13,.30,CHUMBO,s*.52,-.46,-2.45,{rx:PI/2,n:10}),tubo(.07,.07,.33,LUZ,s*.52,-.46,-2.47,{rx:PI/2,n:8,brilho:1.8}),tubo(.15,.17,.6,0xffc22e,s*.52,-.46,-.85,{rx:PI/2,n:10}),placa(.07,.05,1.0,LUZ,s*.52,-.33,-1.4,{brilho:1.2,c:.01})]),placa(1.5,.22,.5,ESCURO,0,-.72,-.8,{c:.06}),placa(.34,.14,.3,CHUMBO,0,-.56,-.95,{c:.04}),placa(.22,.03,.2,LUZ,0,-.48,-.95,{brilho:1.4,c:.01})])
  const m=new T.Mesh(g,material);m.frustumCulled=false;m.visible=false;m.userData.dynamic=true;return m
}
