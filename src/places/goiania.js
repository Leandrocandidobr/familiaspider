// Goiânia, the real one: the Praça Cívica and the avenues that open from it
// like a cloak, block by block as they are, from the Setor Sul to the old
// railway station; the Bosque dos Buritis with its lakes, the Teatro
// Goiânia, the cathedral, the stadium. Streets, blocks and landmarks are
// where OpenStreetMap has them (art/places/goiania.bin, made by
// scripts/cidades/goiania); what stands between the landmarks is made up. The map
// is turned some seventeen degrees, so that the Avenida Goiás runs straight
// up it: -z. The square's own middle is by (0, 100).
import * as T from 'three'
import {Batch,rng} from '../world/batch.js'
import {STREET} from './index.js'
import {abre} from './cidade/arquivo.js'
import {predios,Lote,funda3} from './cidade/predios.js'
import {transito} from './cidade/transito.js'
import {cars} from './cars.js'
import {lagos} from './lago.js'
import {lotes,VAGA} from './goiania/lotes.js'
import {pinturas} from './goiania/ruas.js'
import {verde} from './goiania/verde.js'
import {postes} from './goiania/postes.js'
import {bandeiras} from './bandeiras.js'
import {perto} from './goiania/perto.js'
import {marcos} from './goiania/marcos.js'
import {murais} from './goiania/murais.js'
import {praca,PLANTIO,PASSEIO,cruza} from './goiania/praca.js'
import {sidewalk} from '../world/sidewalk.js'
import {trocar} from '../letras.js'
import {parados} from './parados.js'
import {casas,CORES} from './casas.js'
import {sheet,sign,nomes} from './letreiros.js'
import {travelTo} from '../map.js'
import pisos from './goiania/pisos.json'

const Y=STREET
// Colours here are picked as seen; the wash takes them deeper.
export function deepen(g,power=1.75,gain=.93){const c=g.attributes.color.array;for(let i=0;i<c.length;i++)c[i]=gain*c[i]**power;return g}

export async function build(ctx,progress){
  ctx.chefes=[{id:'pequi',at:[-62,Y,64],raio:16}]
  trocar({BROOKLYN:'GOIÂNIA','NEW YORK':'GOIÁS',NYC:'GYN','N Y C':'G Y N',NY:'GO'})
  const letras=sheet(ctx),d=await abre(new URL('../../art/places/goiania.bin',import.meta.url));await progress?.(.25)
  const [x0,z0,x1,z1]=d.limites,K=1/d.k,low=ctx.low,LT=lotes(ctx,d,{Y}),r=rng(1933)
  const {mat}=predios(ctx,d,{Y,brasil:true,lado:260,perto:low?220:340,mais:LT.faz,base:[x0-70,z0-70,x1+70,z1+70],terra:[],pisa:[x0,z0,x1,z1],ladrilho:520,meio:0xf0ece2,
    camadas:[[0x4d4e54,12,.012,20],[0xc9bfae,2,.055,30],[0xcfc9bb,2,.06,17],[0x5f8a40,10,.05,23],[0x3f8496,0,.03,24],[0xb07a52,13,.04,25],[0xe8c02c,3,.075,26],[0xf1efe8,3,.016,27],[0xf2b820,3,.018,28],[0xa89d8b,2,.045,34],[0xd9cbb4,2,.065,33]]})
  pinturas(ctx,d,{Y,mat});await progress?.(.45)
  verde(ctx,d,{Y,...PLANTIO});await progress?.(.55)
  const {filas,lista:colunas}=postes(ctx,d,{Y})
  // Flags on every few posts of the centre, out over the street.
  {const C=['brasil','goias','brasil','original'];let n=0;bandeiras(ctx,colunas.filter(o=>!o.tipo&&o.n%(low?5:4)===1&&o.x*o.x+o.z*o.z<760*760).map(o=>({x:o.x,z:o.z,yaw:Math.atan2(-Math.cos(o.giro),Math.sin(o.giro)),k:C[n++%4]})),{Y})}

  // --- The lettering: the shops', the streets', the landmarks' ---------------------
  const placas=nomes(ctx,d.nomes,[...new Set([...d.letreiros.map(l=>l[0]),'TEATRO GOIÂNIA','ESTAÇÃO FERROVIÁRIA',...d.especiais.filter(e=>e.tipo==='estacao').map(e=>e.n.toUpperCase())])])
  const brilha=m=>{if(!m.fragmentShader.includes('float glow=vSurface.y;'))throw Error('The wash changed: glow');m.fragmentShader=m.fragmentShader.replace('float glow=vSurface.y;','float glow=vSurface.y*(1.+3.6*night);');return m}
  const papel=brilha(ctx.material({name:'Letreiros',map:await letras,side:T.FrontSide,alphaTest:0})),nome=brilha(ctx.material({name:'Placas',map:placas.textura,side:T.FrontSide,alphaTest:0}))
  const M=marcos(ctx,d,{Y,lista:LT.lista,papel,placas,nome});M.mostra();await progress?.(.65)
  murais(ctx,{Y,lista:LT.lista});const P=praca(ctx,d,{Y,brilha});dentro(ctx,d,{mat,papel})
  for(const [x,z,yaw] of d.paradas){const c=Math.cos(yaw),s=Math.sin(yaw);ctx.solid(x-s*.6,Y+1.36,z-c*.6,4.4,2.6,.2,{yaw,tag:'prop',grip:false});ctx.solid(x,Y+2.66,z,4.8,.14,1.9,{yaw,tag:'prop',grip:false})}
  const detalhes=perto(ctx,d,{Y,lista:LT.lista,filas,papel,placas,nome})
  // What the landmarks show to be stood on and no wall of theirs holds.
  for(const [x,y,z,w,h,q,yaw,slope] of pisos)ctx.solid(x,y,z,w,h,q,slope?{yaw,slope,grip:false}:{yaw,tag:'prop',grip:false})
  await progress?.(.75)

  // --- On the road: they drive on the right, the long red buses in lanes of their own ---
  const rede=ctx.rede=transito(ctx,d,{Y,mao:1,raio:low?360:500}),parked=[]
  for(let i=0;i<d.qa.length;i++)if(i%(low?3:2)||Math.hypot(d.qx[2*i]*K,d.qx[2*i+1]*K)<260&&!low)parked.push([d.qx[2*i]*K,d.qx[2*i+1]*K,d.qa[i]/1e4,d.qk[i]])
  // In the car parks, in their rows.
  for(const l of LT.lista)if(l.t===VAGA&&l.p>15){const c=Math.cos(l.yaw),s=Math.sin(l.yaw);for(const b of [-l.p/2+3.2,-l.p/2+13.6])if(b<l.p/2-6)for(let a=-l.w/2+2.2;a<l.w/2-1.6;a+=2.9)if(r()<.62)parked.push([l.x+a*c+b*s,l.z-a*s+b*c,l.yaw+(b<-l.p/2+5?0:Math.PI),Math.floor(r()*255)|1])}
  cars(ctx,[],[],r,{rede,parados:parked,povo:'br',mistura:(grande,k,alta)=>grande?k<.70?'car':k<.80?'truck':k<.955?'moto':'onibus':k<.76?'car':k<.85?'truck':'moto'})
  const barcos=d.lagos.filter(l=>l[2]>30).map(([x,z,R])=>[x,z,R-5]);lagos(ctx,barcos);ctx.beiras=d.lagos
  // Whether they stand on the water of one, for a way down from there (cosmos/mergulho.js).
  ctx.lagoEm=(x,y,z)=>y<-17.8&&barcos.some(([a,b,R])=>(x-a)**2+(z-b)**2<(R*.9)**2)
  {const antes=ctx.movers;ctx.movers=(t,o)=>{const l=antes?antes(t,o):[],m=ctx.pedalinhos(t,o);return m.length?l.concat(m):l}}
  spray(ctx,[...barcos.map(([x,z],i)=>[x+6,z+9,i?30:16,1]),...M.jets,...P.jets])

  // --- Those on foot ------------------------------------------------------------------
  ctx.pavements={lines:Array.from({length:d.gu.length},(_,i)=>{const a=d.gu[i]/1e4;return [d.ga[2*i]*K,d.ga[2*i+1]*K,Math.cos(a),Math.sin(a),d.gl[2*i]/50,1,d.gl[2*i+1]/50]}).filter(l=>!cruza(l)).concat(PASSEIO),squares:[[0,44,9],[-26.5,50,5],[24,51,6],[0,107,8]]}
  ctx.mapBlocks={near:()=>[]};ctx.sidewalkGuests=[];ctx.crowdTiers=low=>low?[5,8,8]:[8,12,16]
  ctx.multidao=[0,0];ctx.povo={quantos:[230,430],raio:[95,140],roupa:'br',parados:.40,rodas:[[7,37],[24,51],[0,107]]}
  sidewalk(ctx)
  // Never waited for: they are there when they come.
  parados(ctx,{stops:d.paradas,lines:ctx.pavements.lines.filter((_,i)=>i%2),Y:Y+.07,low,lado:0}).catch(e=>console.warn('Gente',e))
  return {bounds:[x0,z0,x1,z1],near:[-150,-150,150,150],top:150,sun:[38],anda:true,
    start:{position:[5,Y+.1,47],yaw:.11,look:.11},
    portal:{at:[27,Y,40],yaw:-2.2,tone:[.45,1.5,.3],beam:140,label:'Portal para MANHATTAN',near:16},
    ready(door){
      door.add({at:[-27,Y,40],yaw:2.2,tone:[1.5,.35,.95],beam:140,label:'Portal da ARENA: entre para lutar',near:16,go:()=>travelTo('bistro')});door.add({at:[0,Y,88],yaw:Math.PI,tone:[2,.42,.42],beam:140,label:'Portal para SHIBUYA, no Japão',near:13,go:()=>travelTo('shibuya')})
      detalhes.pronto(5,Y+3,47)
    }}
}

// The family's building, the houses and the shops that can be gone into.
function dentro(ctx,d,{mat,papel}){
  const cel=new Map(),cell=(x,z)=>{const k=Math.floor(x/120)+','+Math.floor(z/120);if(!cel.has(k))cel.set(k,{trim:new Batch(),fino:new Batch(),signs:new Batch()});return cel.get(k)},torre=new Lote(256),low=ctx.low
  // A tower's walls between two heights, with the same windows as the rest.
  const facade=({x,z,yaw},w,p,y0,y1,color,seed)=>{
    const c=funda3(color),co=Math.cos(yaw),si=Math.sin(yaw),q=[[-w/2,p/2],[w/2,p/2],[w/2,-p/2],[-w/2,-p/2]].map(([a,b])=>[x+a*co+b*si,z-a*si+b*co]),n=[[si,co],[co,-si],[-si,-co],[-co,si]];torre.cabe(16,24)
    for(let k=0;k<4;k++){const A=q[k],B=q[(k+1)%4],b=Math.max(1,Math.round((k%2?p:w)/3.3)),m=k%2?0:1,i=torre.v(A[0],Y+.1+y0,A[1],n[k][0]*127,0,n[k][1]*127,0,y0,c,3,m,seed,y1,3.05);torre.v(B[0],Y+.1+y0,B[1],n[k][0]*127,0,n[k][1]*127,b,y0,c,3,m,seed,y1,3.05);torre.v(B[0],Y+.1+y1,B[1],n[k][0]*127,0,n[k][1]*127,b,y1,c,3,m,seed,y1,3.05);torre.v(A[0],Y+.1+y1,A[1],n[k][0]*127,0,n[k][1]*127,0,y1,c,3,m,seed,y1,3.05);torre.tri(i,i+1,i+2);torre.tri(i,i+2,i+3)}
  }
  let n=0;const lugares=d.lugares.map(l=>{const id=l.id.replace(/\d/,'');return id==='casa'?{...l,...CORES[n++],id}:{...l,id}})
  casas(ctx,{cell,sign,facade,lugares})
  ctx.guarda=[[0,62,14],[.6,-52,10],[-40,6,8],[0,165,42],...lugares.map(l=>[l.x,l.z,Math.max(l.w,l.d)*.62])]
  const m=torre.mesh(mat,'Prédio da família');if(m)ctx.scene.add(m)
  const finos=[],trim=ctx.material({name:'Casas',side:T.DoubleSide})
  for(const c of cel.values())for(const [k,R] of [['trim',0],['fino',low?95:190],['signs',0]]){const q=c[k];if(!q.indexCount)continue;const g=k==='signs'?q.geometry(true):deepen(q.geometry(true));g.computeBoundingSphere();const o=new T.Mesh(g,k==='signs'?papel:trim);o.name=k==='signs'?'Letreiros':'Casas';o.castShadow=k==='trim';o.receiveShadow=true;ctx.scene.add(o);if(R)finos.push([o,g.boundingSphere.center,g.boundingSphere.radius+R])}
  ctx.tick(()=>{const e=ctx.camera?.position;if(e)for(const [o,c,R] of finos)o.visible=c.distanceToSquared(e)<R*R})
}

// Jets of water: [x, z, how high, how wide the drops].
function spray(ctx,jets){
  const PER=ctx.low?40:80,geo=new T.PlaneGeometry(1,1),mesh=new T.InstancedMesh(geo,new T.ShaderMaterial({name:'Jet',transparent:true,depthWrite:false,uniforms:{time:ctx.u.time},
    vertexShader:'attribute vec4 drop;uniform float time;varying vec2 q;varying float a;void main(){q=uv*2.-1.;float u=fract(drop.x+time*drop.y),h=4.*u*(1.-u),A=drop.w<0.?-drop.w*(.42+.58*abs(sin(time*.55+instanceMatrix[3].x*.22+instanceMatrix[3].z*.5))):drop.w;vec3 c=vec3(instanceMatrix[3])+vec3(cos(drop.z)*u*A*.13,h*A,sin(drop.z)*u*A*.13);a=(1.-u)*.75+.1;vec4 v=viewMatrix*vec4(c,1.);v.xy+=q*(.35+(drop.w<0.?.7:1.5)*u)*(.5+A*.022)*instanceMatrix[0].x;gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying vec2 q;varying float a;void main(){float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(.88,.95,1.,(1.-r)*a*.5);}'}),PER*jets.length),d=new Float32Array(4*PER*jets.length),m=new T.Matrix4()
  jets.forEach(([x,z,h,k=1,y0=k<1?.6:.2],j)=>{for(let i=0;i<PER;i++){const n=j*PER+i;m.makeScale(k,k,k).setPosition(x,STREET+y0,z);mesh.setMatrixAt(n,m);const H=Math.abs(h),v=H<9?1/(2*Math.sqrt(2*H/9.8)):.24;d.set([Math.random(),v*(.96+.1*Math.random()),Math.random()*6.283,h*(.75+.3*Math.random())],4*n)}})
  geo.setAttribute('drop',new T.InstancedBufferAttribute(d,4));mesh.name='Jets';mesh.frustumCulled=false;mesh.renderOrder=2;ctx.scene.add(mesh)
}
