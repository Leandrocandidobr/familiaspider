// What is only seen from near, put up a little at a time in the squares of
// ground round the eye and taken down again behind it: the painted fronts of
// the shops with their boards, awnings and goods; gates, doors and gardens;
// balconies; the wires from post to post; the blue plates at the corners.
import * as T from 'three'
import {Batch,rng} from '../../world/batch.js'
import {deepen} from '../goiania.js'
import {sign,front,wares,shelter,orelhao,QUANTAS} from '../letreiros.js'
import {LOJA,DECO,MEDIO,TORRE,VIDRO,CASA,GALPAO,VAGA,FUNDO,ACENTOS} from './lotes.js'

const LADO=84,FORA=new Set([1,7,20,21,22,49,53,95,96,97,98,99,100]),ESCOLHAS=Array.from({length:QUANTAS},(_,i)=>i).filter(i=>!FORA.has(i))
export function perto(ctx,d,{Y,lista,filas,papel,placas,nome}){
  const low=ctx.low,R=low?104:205,cells=new Map(),at=(x,z)=>{const k=Math.floor(x/LADO)+','+Math.floor(z/LADO);let c=cells.get(k);if(!c)cells.set(k,c={x:(Math.floor(x/LADO)+.5)*LADO,z:(Math.floor(z/LADO)+.5)*LADO,lotes:[],vaos:[],placas:[],paradas:[],feira:[],bancos:[],carrinhos:[],malhas:null,obra:null});return c}
  for(const l of lista)if(l.t!==FUNDO)at(l.x,l.z).lotes.push(l)
  for(const f of filas)for(let i=1;i<f.length;i++){const a=f[i-1],b=f[i];if(Math.hypot(a.x-b.x,a.z-b.z)<62)at((a.x+b.x)/2,(a.z+b.z)/2).vaos.push([a,b])}
  for(const p of d.placas)at(p[0],p[1]).placas.push(p)
  d.paradas.forEach((p,i)=>at(p[0],p[1]).paradas.push([...p,i]));for(const k of ['feira','bancos','carrinhos'])for(const p of d[k])at(p[0],p[1])[k].push(p)
  const branco={color:0xf6f2e8,kind:'paint'},vidro={color:0x35515e,kind:'glass'},steel={color:0x9aa0a4,kind:'zinc'}
  const em=(l,a,b)=>[l.x+a*Math.cos(l.yaw)+b*Math.sin(l.yaw),l.z-a*Math.sin(l.yaw)+b*Math.cos(l.yaw)]

  // The shops along one side of a building, a door to every two of its bays.
  function* lojas(o,l,r){
    const lados=[[l.w,l.p/2,0,0,1]];if(l.lados&1)lados.push([l.p,l.w/2,Math.PI/2,1]);if(l.lados&2)lados.push([l.p,l.w/2,-Math.PI/2,-1]);if(l.lados&4)lados.push([l.w,l.p/2,Math.PI,2])
    let antes=-1
    for(const [len,meio,giro] of lados){
      const n=Math.max(1,Math.round(len/6.2)),W=len/n,yaw=l.yaw+giro,ux=Math.cos(yaw),uz=-Math.sin(yaw),nx=Math.sin(yaw),nz=Math.cos(yaw),cx=l.x+nx*meio,cz=l.z+nz*meio
      for(let k=0;k<n;k++){
        const e=(k-(n-1)/2)*W,x=cx+ux*e,z=cz+uz*e,wide=Math.min(W*.96,6.4);let id;do id=ESCOLHAS[Math.floor(r()*ESCOLHAS.length)];while(id===antes);antes=id
        if(r()<.07)continue
        front(o.fino,id,x,Y+.06,z,yaw,wide,.20,r()<.40);sign(o.signs,id,x+nx*.24,Y+3.02+wide*.125,z+nz*.24,yaw,wide,low?0:.06)
        if(r()<(low?.16:.36))wares(o.fino,Math.floor(r()*4),x+nx*.75,Y+.06,z+nz*.75,yaw,r)
        yield
      }
    }
  }
  function* casa(o,l,r){
    const b=o.fino,{h:hy,cor,portao,porta}=l.muro,{W,P,b:zb}=l.corpo,fz=zb+P/2,f=l.p/2-.12,um=a=>a[Math.floor(r()*a.length)],wood={color:um([0x6b4226,0x3f5f7a,0x4d6b4a,0x8a5a33]),kind:'wood'},iron={color:um([0x24262b,0xf1efe8,0x5a3a26,0x2f6a4a]),kind:'iron'}
    b.push(l.x,Y+.05,l.z,l.yaw)
    b.box(-W*.18,1.05,fz+.04,.95,2.1,.08,wood).box(-W*.18,2.16,fz+.05,1.15,.08,.12,branco)
    for(const X of [W*.10,-W*.40]){b.box(X,1.65,fz+.03,1.45,1.15,.06,vidro).box(X,1.02,fz+.08,1.7,.1,.2,branco);for(const s of [-1,1])b.box(X+s*.92,1.65,fz+.05,.36,1.18,.05,wood);if(!low)for(let k=-2;k<=2;k++)b.box(X+k*.29,1.65,fz+.10,.03,1.15,.03,branco)}
    // The yard: grass, a path, the car's way in; the gates.
    b.box(0,.05,(fz+f)/2,l.w-.5,.05,f-fz-.1,{color:0x5f8a40,kind:'leaf'}).box(porta,.07,(fz+f)/2,1.1,.05,f-fz,{color:0xb8ab98,kind:'stone'}).box(portao,.07,(fz+f)/2,2.7,.05,f-fz,{color:0xa79c8c,kind:'stone'})
    for(let k=0;k<(low?5:9);k++)b.box(portao-1.4+k*(low?.7:.35),hy/2,f,.05,hy,.05,iron);b.box(portao,hy-.1,f,2.95,.08,.06,iron).box(portao,.2,f,2.95,.08,.06,iron)
    for(let k=0;k<4;k++)b.box(porta-.5+k*.34,.95,f,.045,1.9,.045,iron);b.box(porta,1.9,f,1.2,.07,.06,iron)
    for(let k=0;k<(low?1:3);k++)b.sphere(-l.w/2+.9+k*1.3,.5,f-.9-k*.3,.55,.48,.55,{color:um([0x4f7f35,0xd84f88,0x6f9d44,0xe2571c]),kind:'leaf'},7,5)
    // Broken glass or a cactus along the top? A letter box and a number, here.
    b.box(porta+.85,1.35,f+.12,.26,.2,.1,{color:0xc8402c,kind:'paint'});b.pop();yield
  }
  function* torre(o,l,r){
    const {b:zb,W,P}=l.corpo,b=o.fino,base=l.base,vid=r()<.6,cor=vid?{color:0x9fc0c8,kind:'glass'}:{color:l.acento,kind:'paint'},n=Math.floor((l.h-base-1)/3)
    b.push(l.x,Y,l.z,l.yaw)
    for(let k=0;k<n;k++){const y=base+3*k+3;for(const s of [1,-1]){const z=zb+s*(P/2+.62);b.box(0,y,z,W*.60,.16,1.24,{color:0xf2efe8,kind:'paint'}).box(0,y+.60,zb+s*(P/2+1.22),W*.60,.95,.07,cor)}if(k%6===5)yield}
    if(l.jardim){
      // Its garden behind a railing, the porter's lodge by the gate.
      const f=l.p/2-.15,iron={color:0x2b2d31,kind:'iron'};for(let x=-l.w/2+.2;x<l.w/2;x+=low?1.6:.8)if(Math.abs(x-l.w*.3)>2)b.box(x,1.1,f,.05,2.2,.05,iron);b.box(-l.w*.12,2.1,f,l.w*.72,.07,.07,iron).box(-l.w*.12,.3,f,l.w*.72,.5,.2,{color:l.acento,kind:'paint'})
      b.box(l.w*.3-3.2,1.4,f-1.4,2.4,2.8,2.4,{color:0xf1ece0,kind:'paint'}).box(l.w*.3-3.2,1.7,f-.18,1.8,1,.06,vidro).box(l.w*.3-3.2,2.88,f-1.4,3.2,.16,3.2,{color:l.acento,kind:'paint'})
      b.box(0,.06,(zb+P/2+f)/2,l.w-.6,.05,f-zb-P/2-.2,{color:0x5f8a40,kind:'leaf'}).box(l.w*.3,.08,(zb+P/2+f)/2,3.4,.05,f-zb-P/2-.2,{color:0xb8ab98,kind:'stone'})
      for(const X of [-l.w*.38,-l.w*.2,-.6])b.sphere(X,.65,f-1.6,.8,.62,.8,{color:0x4f7f35,kind:'leaf'},8,6)
    }
    b.pop();yield
  }
  function* predio(o,l,r){
    // Boxes of cold air under the windows, and a rail of clothes now and then.
    const b=o.fino;b.push(l.x,Y,l.z,l.yaw);const n=Math.floor((l.h-4.5)/3.05);for(let k=0;k<n*(low?1:3);k++){const y=4.6+3.05*Math.floor(r()*n),x=(r()-.5)*(l.w-2);b.box(x,y,l.p/2+.22,.78,.52,.42,{color:0xdfe0dd,kind:'zinc'})}b.pop();yield
  }
  const poste={color:0x5d6468,kind:'iron'},arame={color:0x24252a,kind:'iron'},iso=[[-1.05,9.5,.012],[-.45,9.5,.012],[.45,9.5,.012],[1.05,9.5,.012],[.12,7.35,.035],[.12,7.0,.045],[-.1,6.75,.028]]
  function* monta(c){
    const o={fino:new Batch(),signs:new Batch(),placas:new Batch()}
    for(const l of c.lotes){
      const r=rng(77+l.i*13)
      if(l.t===LOJA||l.t===DECO||l.t===MEDIO||l.t===VIDRO&&l.m>7||l.t===TORRE&&l.m>7&&l.base||l.t===GALPAO&&l.m===15)yield* lojas(o,l,r)
      if(l.t===CASA)yield* casa(o,l,r);else if(l.t===TORRE)yield* torre(o,l,r);else if(l.t===MEDIO)yield* predio(o,l,r)
      else if(l.t===VAGA){const [x,z]=em(l,-l.w/2+3.1,l.p/2-.1);o.fino.push(x,Y,z,l.yaw).rod([-1.7,0,0],[-1.7,4.4,0],.07,poste,6).rod([1.7,0,0],[1.7,4.4,0],.07,poste,6).pop();sign(o.signs,49,x+Math.sin(l.yaw)*.1,Y+3.9,z+Math.cos(l.yaw)*.1,l.yaw,3.9,.1);sign(o.signs,49,x-Math.sin(l.yaw)*.1,Y+3.9,z-Math.cos(l.yaw)*.1,l.yaw+Math.PI,3.9);yield}
    }
    let n=0
    for(const [a,b] of c.vaos){
      const r=rng(Math.floor(a.x*7+a.z*3)),ponta=(p,[u,y])=>[p.x+u*Math.cos(p.giro),Y+y,p.z-u*Math.sin(p.giro)],N=low?3:6
      for(const w of iso){
        if(low&&w[2]<.02&&w[0]<0)continue
        const p0=ponta(a,w),p1=ponta(b,w),sag=(w[1]<8?.62:.42)*(.8+.4*r());let p=p0
        for(let j=1;j<=N;j++){const u=j/N,q=[p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u-4*sag*u*(1-u),p0[2]+(p1[2]-p0[2])*u];o.fino.rod(p,q,Math.max(.016,w[2]),arame,3);p=q}
      }
      if(b.n%4===2){const p=ponta(b,[.42,0]);o.fino.rod([p[0],Y+6.9,p[2]],[p[0],Y+7.9,p[2]],.33,{color:0x8d9296,kind:'zinc'},10)}
      if(b.n%9===4&&!low)orelhao(ctx,o.fino,b.x+Math.sin(b.yaw)*2.2,Y+.06,b.z+Math.cos(b.yaw)*2.2,b.giro+Math.PI/2,false)
      if(n++%3===2)yield
    }
    for(const [x,z,a,ya,b,yb] of c.placas){
      o.fino.rod([x,Y,z],[x,Y+3.5,z],.045,poste,6)
      for(const [i,w,y] of [[a,ya,3.3],[b,yb,2.95]])for(const f of [0,Math.PI])placas.placa(o.placas,i,x+Math.sin(w)*.72,Y+y,z+Math.cos(w)*.72,w-Math.PI/2+f,1.36)
    }
    for(const [x,z,yaw,i] of c.paradas){shelter(ctx,o.fino,o.signs,ESCOLHAS[i*9%ESCOLHAS.length],x,Y+.06,z,yaw,false);yield}
    // Benches in the shade; a cart with its umbrella; what the fair sells.
    const ripa={color:0xb88a56,kind:'wood'},ferro={color:0x2f3a33,kind:'iron'}
    for(const [x,z,yaw] of c.bancos){o.fino.push(x,Y+.06,z,yaw);for(const v of [-.16,0,.16])o.fino.box(0,.46,v,1.9,.05,.12,ripa);for(const v of [.66,.86])o.fino.box(0,v,-.26,1.9,.12,.04,ripa);for(const u of [-.75,.75])o.fino.box(u,.23,0,.07,.46,.46,ferro).box(u,.66,-.25,.06,.5,.05,ferro);o.fino.pop()}
    if(c.bancos.length)yield
    for(const [x,z,yaw,k] of c.carrinhos){
      const cor=[0xd8302a,0xf2c21f,0x1f8a4a,0x1f6fc4,0xe2571c,0xe86fa0][k],b=o.fino;b.push(x,Y+.06,z,yaw).box(0,.62,0,1.7,.62,.85,{color:cor,kind:'paint'}).box(0,.96,0,1.8,.06,.95,{color:0xd9dadd,kind:'zinc'}).box(0,1.22,-.30,1.5,.46,.05,{color:0xcfe4e8,kind:'glass'});for(const u of [-.62,.62])b.rod([u,.28,-.5],[u,.28,-.42],.28,{color:0x1b1b1e,kind:'cloth'},12).rod([u,.28,.42],[u,.28,.5],.28,{color:0x1b1b1e,kind:'cloth'},12)
      b.rod([.0,.96,0],[0,2.35,0],.03,steel,6);const n=8,claro={color:0xf4f1e8,kind:'cloth'},pano={color:cor,kind:'cloth'};for(let i=0;i<n;i++){const a=i/n*6.283,e=(i+1)/n*6.283;b.tri([1.35*Math.cos(e),2.12,1.35*Math.sin(e)],[1.35*Math.cos(a),2.12,1.35*Math.sin(a)],[0,2.66,0],i%2?claro:pano)}
      for(let i=0;i<9;i++)b.sphere(-.6+.3*(i%5),1.07,-.12+.24*Math.floor(i/5),.11,.10,.11,{color:[0x6f9d44,0xf2c21f,0xe8791c,0x8a5a2c,0xd8321f,0xf4e6b0][k],kind:'plain'},7,5);b.pop();yield
    }
    let barraca=0;for(const [x,z,k,cor] of c.feira){
      const r=rng(Math.floor(x*31+z*17)),b=o.fino,s=k?1:-1;b.push(x,Y+.07,z,s>0?0:Math.PI).box(0,.74,.55,2.7,.05,.9,ripa).box(0,.40,.98,2.7,.68,.03,{color:[0xf4f1e8,0x1f6fc4,0xd8302a][cor%3],kind:'cloth'})
      const tipo=Math.floor(r()*3);if(tipo===0)for(let i=0;i<9;i++)b.box(-1.15+.29*i,1.55,-.5,.05,.85,.44,{color:[0xe23a7a,0x1f6fc4,0xf2c21f,0x2f8f55,0xf4f1e8,0xe2571c,0x6a3f8a][Math.floor(r()*7)],kind:'cloth'});else if(tipo===1)for(let i=0;i<14;i++)b.sphere(-1.15+.38*(i%7),.86,.32+.36*Math.floor(i/7),.13,.11,.13,{color:[0xe8791c,0xd8321f,0xf2c21f,0x5f9a2f,0x8a2f5a][Math.floor(r()*5)],kind:'plain'},7,5);else for(let i=0;i<8;i++)b.box(-1.1+.32*i,.88,.5+.15*Math.sin(i*3),.24,.22+.16*r(),.24,{color:[0xd8302a,0x1f8a4a,0xf2c21f,0x1f4fa8,0xe86fa0][Math.floor(r()*5)],kind:'paint'})
      b.pop();if(barraca++%4===3)yield
    }
    c.malhas=[]
    for(const [k,m,nome_] of [['fino',fino,'Perto'],['signs',papel,'Letreiros'],['placas',nome,'Placas']]){
      const q=o[k];if(!q.indexCount)continue
      const g=k==='fino'?deepen(q.geometry(true)):q.geometry(true);g.computeBoundingSphere();const e=new T.Mesh(g,m);e.name=nome_;e.castShadow=false;e.receiveShadow=true;e.matrixAutoUpdate=false;c.malhas.push(e);yield
      ctx.scene.add(e);yield
    }
  }
  const fino=ctx.material({name:'Perto',side:T.DoubleSide}),vivos=new Set()
  let obra=null
  const larga=c=>{if(c.malhas)for(const m of c.malhas){ctx.scene.remove(m);m.geometry.dispose()}c.malhas=null;c.it=null;vivos.delete(c)}
  // `ms`: how long it may take of this frame.
  function passo(ms){
    const e=ctx.camera?.position;if(!e)return false
    const longe=Math.max(0,e.y-Y-30)
    for(const c of vivos)if(Math.hypot(c.x-e.x,c.z-e.z)+longe*.7>R+LADO*1.35){if(obra===c)obra=null;larga(c)}
    if(!obra){
      let best=null,b=R+LADO*.55
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const c=cells.get((Math.floor(e.x/LADO)+i)+','+(Math.floor(e.z/LADO)+j));if(!c||vivos.has(c))continue;const q=Math.hypot(c.x-e.x,c.z-e.z)+longe*.7;if(q<b){b=q;best=c}}
      if(!best)return false
      obra=best;vivos.add(best);best.it=monta(best)
    }
    const t0=performance.now()
    do{if(obra.it.next().done){obra.it=null;obra=null;break}}while(performance.now()-t0<ms)
    return true
  }
  ctx.tick(()=>{passo(low?1.6:2.4)})
  // Before play begins, all of what is round the start.
  return {pronto(x,y,z){const c=ctx.camera,antes=c?.position.clone();if(c)c.position.set(x,y,z);for(let i=0;i<60&&passo(50);i++);if(c)c.position.copy(antes)},vivos}
}
