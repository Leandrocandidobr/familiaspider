// What grows in Goiânia: mango trees, ipês in pink and in yellow, palms, and
// the grass of the planted middles and the squares. The crowns are clusters
// of leaves drawn on cards, set round a few boughs and lit as one round mass;
// the grass stands only near the eye.
import {leve} from '../leve.js'
import * as T from 'three'
import {Batch,rng} from '../world/batch.js'
import {STREET} from './index.js'

// Four drawings, all in greys, the colour being the tree's: leaves, blossom,
// a palm's leaflets, blades of grass; and a corner of plain white for wood.
function folhas(ctx){
  const S=ctx.low?256:512,c=document.createElement('canvas');c.width=c.height=S*2;const g=c.getContext('2d'),r=rng(77)
  const grey=(v,a=1)=>`rgba(${v},${v},${v},${a})`,at=(i,f)=>{g.save();g.translate(i%2*S,Math.floor(i/2)*S);g.beginPath();g.rect(0,0,S,S);g.clip();g.scale(S/256,S/256);f();g.restore()}
  const leaf=(x,y,a,l,w,v)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=grey(v);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,-w,l,0);g.quadraticCurveTo(l*.4,w,0,0);g.fill();g.fillStyle=grey(Math.max(0,v-34));g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.4,w,l,0);g.quadraticCurveTo(l*.5,w*.2,0,0);g.fill();g.restore()}
  at(0,()=>{for(let k=0;k<230;k++){const u=k/230,q=104*Math.sqrt(1-u*.96)*(.75+.25*r()),a=r()*6.283,x=128+q*.84*Math.cos(a),y=128+q*.84*Math.sin(a);leaf(x,y,a+(r()-.5)*1.7,26+14*r(),7+3*r(),Math.floor(128+100*u+26*r()))}})
  at(1,()=>{for(let k=0;k<150;k++){const u=k/150,q=108*Math.sqrt(1-u*.96)*(.7+.3*r()),a=r()*6.283,x=128+q*.86*Math.cos(a),y=128+q*.86*Math.sin(a),s=8+5*r(),v=Math.floor(112+112*u+26*r());for(let j=0;j<5;j++){const b=a+j*1.257;g.fillStyle=grey(Math.min(255,v-(j%2)*16));g.beginPath();g.arc(x+s*.75*Math.cos(b),y+s*.75*Math.sin(b),s*.62,0,7);g.fill()}g.fillStyle=grey(v-70);g.beginPath();g.arc(x,y,s*.26,0,7);g.fill()}})
  at(2,()=>{g.fillStyle=grey(255);g.fillRect(0,0,40,40);g.fillStyle=grey(190);g.fillRect(48,126,204,5);for(let k=0;k<30;k++){const x=50+k*6.6,l=(96-1.9*Math.abs(k-11))*(.9+.2*r());for(const s of [-1,1])leaf(x,128,s*(1.12-.012*k),Math.max(26,l),4.6,Math.floor(150+80*r()))}})
  at(3,()=>{for(let k=0;k<34;k++){const x=18+220*r(),h=(110+130*r())*(1-.35*Math.abs(x-128)/128),b=(r()-.5)*70+(x-128)*.25,w=5+4*r(),v=Math.floor(140+100*r());g.fillStyle=grey(v);g.beginPath();g.moveTo(x-w,256);g.quadraticCurveTo(x-w*.4+b*.2,256-h*.6,x+b,256-h);g.quadraticCurveTo(x+w*.6+b*.2,256-h*.6,x+w,256);g.fill()}})
  // Its edges bleed grey, not black.
  const d=g.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]<8){p[i]=p[i+1]=p[i+2]=175;p[i+3]=0}
  const t=new T.DataTexture(new Uint8Array(p.buffer),c.width,c.height);t.flipY=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ctx.low?1:4;t.needsUpdate=true
  return t
}
const quadro=i=>{const u=i%2*.5,v=.5-Math.floor(i/2)*.5,e=.004;return [[u+e,v+e],[u+.5-e,v+e],[u+.5-e,v+.5-e],[u+e,v+.5-e]]}
const BRANCO=[[.02,.48],[.03,.48],[.03,.49],[.02,.49]]
const VENTO='float alto=max(0.,position.y-1.);float onda=sin(time*1.3+wp.x*.11+wp.z*.09),miudo=sin(time*4.6+wp.x*1.9+wp.z*2.3+wp.y*1.4);wp+=vec3(.8,.0,.5)*(.012*onda*alto*(.4+wind)+.010*miudo*step(1.8,position.y));'

// `grande`: over a whole city: the trees that are drawn go with the eye.
export function plantar(ctx,lists,{low,gramado,flores=[],grande=false}){
  const map=folhas(ctx),up=new T.Vector3(0,1,0),groves=[],reach=(low?72:115)**2
  const mat=(name,side,bend,alphaTest=.36)=>{const m=ctx.material({name,map,side,alphaTest,bend});m.fragmentShader=m.fragmentShader.replace('if(!gl_FrontFacing)N=-N;','');return m}
  const copa=mat('Trees',T.DoubleSide,VENTO)
  // One card, `s` wide, at p, turned to face n; lit along l.
  const pos=[],nor=[],uv=[],col=[],sur=[],idx=[];const limpa=()=>{for(const a of [pos,nor,uv,col,sur,idx])a.length=0}
  const n=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),v=new T.Vector3(),C=new T.Color()
  const card=(p,face,luz,w,h,giro,desenho,cor,claro)=>{
    n.copy(face).normalize();x.crossVectors(up,n);if(x.lengthSq()<.01)x.set(1,0,0);x.normalize();y.crossVectors(n,x);const c=Math.cos(giro),s=Math.sin(giro),i=pos.length/3
    C.set(cor).convertLinearToSRGB()
    for(const [a,b] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){const X=(a*c-b*s)*w,Yy=(a*s+b*c)*h;pos.push(p.x+x.x*X+y.x*Yy,p.y+x.y*X+y.y*Yy,p.z+x.z*X+y.z*Yy);nor.push(luz.x,luz.y,luz.z);col.push(C.r*claro,C.g*claro,C.b*claro);sur.push(10,0,1)}
    for(const q of quadro(desenho))uv.push(...q);idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  // A limb, tapering, in the plain white corner of the drawing.
  const galho=(a,b,ra,rb,lados,cor)=>{
    const d=v.fromArray(b).sub(n.fromArray(a)).normalize().clone(),i=pos.length/3;x.crossVectors(d,Math.abs(d.y)>.9?new T.Vector3(1,0,0):up).normalize();y.crossVectors(d,x);C.set(cor).convertLinearToSRGB()
    for(let k=0;k<=lados;k++){const q=k/lados*6.283,cx=Math.cos(q),sx=Math.sin(q),N=[x.x*cx+y.x*sx,x.y*cx+y.y*sx,x.z*cx+y.z*sx];for(const [o,R,l] of [[a,ra,.82],[b,rb,1]]){pos.push(o[0]+N[0]*R,o[1]+N[1]*R,o[2]+N[2]*R);nor.push(...N);col.push(C.r*l,C.g*l,C.b*l);sur.push(6,0,1);uv.push(...BRANCO[0])}}
    for(let k=0;k<lados;k++){const j=i+k*2;idx.push(j,j+1,j+3,j,j+3,j+2)}
  }
  const feito=()=>{const g=new T.BufferGeometry();for(const [k,a] of [['position',pos],['normal',nor],['color',col],['surface',sur]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(a),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));g.setIndex([...idx]);return g}

  // Mango: a wide, dark, closed dome. Ipês: open, on bare boughs, all flower.
  const TIPOS=[{cor:[0x5a9238,0x6ca846,0x86ba52],raio:2.45,alto:1.95,meio:4.55,carta:1.75,n:78,tronco:1.9,casca:0x6b5443,des:0},{cor:[0xd96aa2,0xee93bf,0xf7b3d2],raio:2.2,alto:1.55,meio:4.9,carta:1.35,n:66,tronco:2.4,casca:0x7a6a5c,des:1},{cor:[0xe8b41c,0xffd23f,0xffe267],raio:2.2,alto:1.6,meio:4.9,carta:1.35,n:66,tronco:2.4,casca:0x7a6a5c,des:1}]
  function arvore(k,perto){
    limpa();const t=TIPOS[k],r=rng(91+k*7),p=new T.Vector3(),q=new T.Vector3(),f=new T.Vector3()
    galho([0,-.1,0],[.08,t.tronco,0],.23,.16,perto?7:4,t.casca)
    const pontas=[];for(let i=0;i<5;i++){const a=i*1.257+.3,R=t.raio*(.52+.14*r()),h=t.meio-.35+.7*r(),e=[.08+R*Math.cos(a),h,R*Math.sin(a)];pontas.push(e);if(perto||i%2===0){galho([.08,t.tronco-.12,0],[.08+R*.55*Math.cos(a+.15),t.tronco+(h-t.tronco)*.62,R*.55*Math.sin(a+.15)],.12,.075,perto?5:3,t.casca);if(perto)galho([.08+R*.55*Math.cos(a+.15),t.tronco+(h-t.tronco)*.62,R*.55*Math.sin(a+.15)],e,.075,.03,4,t.casca)}}
    pontas.push([.1,t.meio+t.alto*.55,0])
    const N=perto?t.n:26,s=perto?t.carta:t.carta*1.62
    for(let i=0;i<N;i++){
      // Spread over the dome, bunched towards the boughs' ends.
      const h=1-1.42*(i+.5)/N,a=i*2.39996+r()*.5,R=Math.sqrt(Math.max(0,1-h*h)),shell=perto?.62+.38*Math.sqrt(r()):.72
      p.set(t.raio*R*Math.cos(a)*shell,t.alto*h*shell,t.raio*R*Math.sin(a)*shell)
      const e=pontas[i%pontas.length];if(perto)p.lerp(q.set(e[0],e[1]-t.meio,e[2]),.24)
      q.copy(p).divide(f.set(t.raio,t.alto,t.raio)).normalize();const luz=q.clone();luz.y+=.35;luz.normalize()
      const sombra=.56+.30*Math.min(1,(p.y+t.alto)/(1.7*t.alto))+.22*Math.min(1,p.length()/t.raio)
      f.copy(q).add(v.set(r()-.5,(r()-.5)*.8,r()-.5).multiplyScalar(1.15));p.y+=t.meio;p.x+=.08
      const w=s*(.82+.4*r());card(p,f,luz,w,w,r()*6.28,t.des,t.cor[Math.floor(r()*3)],sombra)
    }
    // A few green leaves among the blossom.
    if(k&&perto)for(let i=0;i<8;i++){const a=i*2.4,h=t.meio-.55-.35*r();p.set(1.5*Math.cos(a),h,1.5*Math.sin(a));card(p,f.set(Math.cos(a),-.2,Math.sin(a)),new T.Vector3(Math.cos(a)*.7,.6,Math.sin(a)*.7),1.0,1.0,r()*6,0,0x6a9a44,.8)}
    return feito()
  }
  function palmeira(perto){
    limpa();const lados=perto?9:5,cor=0x9a8a74,p=new T.Vector3()
    const H=[[0,-.1,.32],[.02,.8,.23],[.06,4.8,.19],[.02,8.6,.165],[0,9.5,.20]];for(let i=1;i<5;i++)galho([H[i-1][0],H[i-1][1],0],[H[i][0],H[i][1],0],H[i-1][2],H[i][2],lados,i===4?0x7d9a4a:cor)
    const n0=perto?17:9;for(let i=0;i<n0;i++){
      const a=i*2.4,sobe=1.05-1.5*i/n0,c=Math.cos(a),s=Math.sin(a),cor=[0x5c8a3a,0x6f9d44,0x4c7a34][i%3],seg=perto?4:2,L=3.5;let o=[0,9.45],ang=sobe
      // A frond in a few lengths, bowing with its weight, folded along its rib.
      for(let j=0;j<seg;j++){const l=L/seg,e=[o[0]+l*Math.cos(ang),o[1]+l*Math.sin(ang)],k=pos.length/3,u=quadro(2),u0=.095+.40*(j/seg),u1=.095+.40*((j+1)/seg),W=.62
        C.set(cor).convertLinearToSRGB();const m=.8+.3*(j/seg)
        for(const lado of [-1,1]){const k=pos.length/3;for(const [q,U,wd] of [[o,u0,0],[e,u1,0],[e,u1,1],[o,u0,1]]){const W1=W*wd;pos.push(c*q[0]-s*W1*lado,q[1]-.22*wd*W,s*q[0]+c*W1*lado);nor.push(-s*lado*.35+c*.15,.92,c*lado*.35+s*.15);col.push(C.r*m,C.g*m,C.b*m);sur.push(10,0,1);uv.push(U,.25+wd*lado*.235)}idx.push(k,k+1,k+2,k,k+2,k+3)}
        o=e;ang-=perto?.42:.8}
    }
    return feito()
  }
  // A round bed of flowers: a low cushion of leaves, the blossom on top.
  const cama=flor=>{limpa();const r=rng(31),p=new T.Vector3(),f=new T.Vector3(),luz=new T.Vector3();for(let i=0;i<(flor?13:8);i++){const a=i*2.4,R=flor?.60*Math.sqrt(i/13):.52,c=Math.cos(a),e=Math.sin(a);p.set(R*c,flor?.50-.22*R+.08*r():.20,R*e);f.set(c+(r()-.5),flor?.45:.25,e+(r()-.5));luz.set(c*.5,1,e*.5).normalize();const w=flor?.46+.14*r():.78;card(p,f,luz,w,w*(flor?1:.8),r()*6,flor?1:0,flor?0xffffff:0x4f8a35,flor?.86+.2*r():.80)}return feito()}
  const m=new T.Matrix4(),q=new T.Quaternion(),tint=new T.Color()
  if(flores.length)for(const flor of [0,1]){
    const mesh=new T.InstancedMesh(cama(flor),copa,flores.length)
    flores.forEach(([x,y,z,s,a,cor],i)=>{mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),new T.Vector3(s,s,s)));if(flor)tint.set(cor).convertLinearToSRGB();else tint.setRGB(1,1,1);mesh.setColorAt(i,tint)})
    mesh.name='Flores';mesh.castShadow=false;mesh.computeBoundingSphere();ctx.scene.add(mesh)
  }
  // "Baixa" (leve.js) has the light ones alone, by wider squares: a draw is dear there.
  const LOTE=leve?170:60
  if(grande)rondar(ctx,lists,[0,1,2].map(k=>[arvore(k,true),arvore(k,false)]).concat([[palmeira(true),palmeira(false)]]),copa,low)
  else lists.forEach((list,k)=>{
    if(!list.length)return
    const formas=k<3?[arvore(k,true),arvore(k,false)]:[palmeira(true),palmeira(false)],plots=new Map(),r=rng(5+k)
    for(const o of list){const key=Math.floor(o[0]/LOTE)+','+Math.floor(o[2]/LOTE);if(!plots.has(key))plots.set(key,[]);plots.get(key).push(o)}
    for(const plot of plots.values()){
      const tons=plot.map(()=>[.86+.26*r(),.9+.2*r(),.84+.26*r()])
      const pair=(leve?formas.slice(1):formas).map(shape=>{
        const mesh=new T.InstancedMesh(shape,copa,plot.length)
        plot.forEach(([x,y,z,s,a],i)=>{const e=k<3?.92+.2*((i*7)%5)/5:1;mesh.setMatrixAt(i,m.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,a),new T.Vector3(s,s*e,s)));mesh.setColorAt(i,tint.setRGB(...tons[i]))})
        mesh.name='Trees';mesh.castShadow=true;mesh.computeBoundingSphere();ctx.scene.add(mesh);return mesh
      })
      if(leve)continue
      pair[0].visible=false;groves.push([pair,plot.reduce((c,o)=>[c[0]+o[0]/plot.length,c[1]+o[2]/plot.length],[0,0])])
    }
  })

  // --- Grass ------------------------------------------------------------------------
  // A tuft: three cards crossed. They follow the eye over the lawns.
  limpa();{const p=new T.Vector3(),luz=new T.Vector3(0,1,0);for(let i=0;i<3;i++){const a=i*1.047;p.set(0,.17,0);card(p,new T.Vector3(Math.cos(a),0,Math.sin(a)),luz,.62,.36,0,3,0xffffff,1)}}
  const tufo=feito(),R=low?17:30,PASSO=low?.72:.60,MAX=low?1500:6200,passos=new Map()
  {const c=tufo.attributes.color.array,p=tufo.attributes.position.array;for(let i=0;i<c.length;i+=3){const l=p[i+1]>.2?1.12:.62;c[i]=c[i+1]=c[i+2]=l}}
  const relva=mat('Grass',T.DoubleSide,`vec3 pe=instanceMatrix[3].xyz;float longe=distance(pe.xz,cameraPosition.xz);float some=1.-smoothstep(${(R*.62).toFixed(1)},${R.toFixed(1)},longe);wp.y=pe.y+(wp.y-pe.y)*some;float dobra=max(0.,position.y)*2.6;wp.xz+=vec2(.8,.45)*dobra*dobra*(.10*sin(time*1.9+pe.x*.5+pe.z*.4)+.05*sin(time*5.+pe.x*3.))*(.4+wind);`,.34)
  const campo=new T.InstancedMesh(tufo,relva,MAX);campo.name='Grass';campo.castShadow=false;campo.receiveShadow=true;campo.frustumCulled=false;campo.count=0;campo.setColorAt(0,tint.setRGB(1,1,1));ctx.scene.add(campo)
  const LADO=6
  // The tufts of one square of ground, the same every time.
  const trecho=(i,j)=>{
    const key=i+','+j;let t=passos.get(key);if(t)return t
    t=[];const r=rng(i*7919+j*104729),N=Math.round(LADO/PASSO)
    for(let a=0;a<N;a++)for(let b=0;b<N;b++){const x=(i+(a+r())/N)*LADO,z=(j+(b+r())/N)*LADO,y=gramado(x,z),s=.75+.6*r(),giro=r()*6.28,c=r();if(y===null)continue;const m=new T.Matrix4().compose(new T.Vector3(x,y-.02,z),new T.Quaternion().setFromAxisAngle(up,giro),new T.Vector3(s,s*(.75+.5*c),s));const seco=c>.93;t.push([m.elements,(seco?.72:.38)+.10*c,(seco?.70:.66)+.10*r(),(seco?.34:.20)+.04*c])}
    passos.set(key,t);if(passos.size>900)passos.delete(passos.keys().next().value)
    return t
  }
  let ci=1e9,cj=1e9
  ctx.tick(()=>{
    const e=ctx.camera?.position;if(!e)return
    for(const [[near,far],[x,z]] of groves){const close=(x-e.x)**2+(z-e.z)**2+(e.y-STREET)**2<reach;if(near.visible!==close){near.visible=close;far.visible=!close}}
    campo.visible=e.y<STREET+26;if(!campo.visible)return
    const i=Math.floor(e.x/LADO),j=Math.floor(e.z/LADO);if(i===ci&&j===cj)return
    ci=i;cj=j;let n=0;const k=Math.ceil(R/LADO),M=campo.instanceMatrix.array,K=campo.instanceColor.array
    for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++){if(Math.hypot(a,b)*LADO>R+LADO)continue;for(const t of trecho(i+a,j+b)){if(n>=MAX)break;M.set(t[0],n*16);K[n*3]=t[1];K[n*3+1]=t[2];K[n*3+2]=t[3];n++}}
    campo.count=n;campo.instanceMatrix.needsUpdate=campo.instanceColor.needsUpdate=true
  })
}

// Trees by the thousand. Each mesh is filled again as the eye moves or turns:
// whole ones near it, lighter ones as far as leaves can be told, and beyond
// that a crown of a dozen faces, which is always there. Their shadows are
// cast by meshes of their own, that are never seen.
function rondar(ctx,lists,formas,copa,low){
  const R0=leve?20:low?58:104,R1=leve?105:low?240:420,LADO=60,GRANDE=leve?260:520,MEIO=260,up=new T.Vector3(0,1,0),q=new T.Quaternion(),m=new T.Matrix4(),p=new T.Vector3(),s3=new T.Vector3(),tint=new T.Color(),cells=new Map(),blocos=new Map(),sombras=new Map(),r=rng(5)
  lists.forEach((list,k)=>{for(const [i,o] of list.entries()){
    const [x,y,z,s,a]=o,e=k<3?.92+.2*((i*7)%5)/5:1,t={k,x,z,m:new Float32Array(m.compose(p.set(x,y,z),q.setFromAxisAngle(up,a),s3.set(s,s*e,s)).elements),c:[.86+.26*r(),.9+.2*r(),.84+.26*r()]},j=Math.floor(x/LADO)+','+Math.floor(z/LADO),g=Math.floor(x/GRANDE)+','+Math.floor(z/GRANDE)
    if(!cells.has(j))cells.set(j,[]);cells.get(j).push(t);if(!blocos.has(g))blocos.set(g,[]);blocos.get(g).push(t)
    const h=Math.floor(x/MEIO)+','+Math.floor(z/MEIO);if(!sombras.has(h))sombras.set(h,[]);sombras.get(h).push(t)
  }})
  // The crown from far off, and what a palm is from there.
  const bola=(n,R,H,y,sobe)=>{const pos=[0,y+H,0],nor=[0,1,0],idx=[];for(let i=0;i<n;i++){const a=i/n*6.283;pos.push(R*Math.cos(a),y+sobe,R*Math.sin(a));nor.push(Math.cos(a)*.86,.5,Math.sin(a)*.86)}pos.push(0,y-H*.62,0);nor.push(0,-1,0);for(let i=0;i<n;i++){const a=1+i,b=1+(i+1)%n;idx.push(0,b,a,n+1,a,b)}const g=new T.BufferGeometry(),c=pos.length/3;g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(nor),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*c).fill(1),3));const su=new Float32Array(3*c);for(let i=0;i<c;i++)su.set([10,0,1],3*i);g.setAttribute('surface',new T.BufferAttribute(su,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*c),2));g.setIndex(idx);return g}
  const LONGE=[bola(6,2.6,1.75,4.6,-.1),bola(5,2.5,.9,9.2,-.25)],massa=ctx.material({name:'Copas ao longe',side:T.FrontSide,bend:`vec2 ate=instanceMatrix[3].xz-cameraPosition.xz;float alto=cameraPosition.y+${(-STREET).toFixed(1)};wp.y-=step(dot(ate,ate)+alto*alto*.6,${(R1*R1).toFixed(1)})*5000.;`})
  const TOM=[[.105,.255,.055],[.70,.20,.40],[.80,.50,.04],[.14,.27,.07]]
  const TIPO=[[0,[0,1,2]],[1,[3]]]
  for(const l of blocos.values())for(const [tipo,ks] of TIPO){
    const mine=l.filter(t=>ks.includes(t.k));if(!mine.length)continue
    const far=new T.InstancedMesh(LONGE[tipo],massa,mine.length)
    mine.forEach((t,i)=>{far.setMatrixAt(i,m.fromArray(t.m));const c=TOM[t.k];far.setColorAt(i,tint.setRGB(c[0]*t.c[0],c[1]*t.c[1],c[2]*t.c[2]))})
    far.name='Copas ao longe';far.castShadow=false;far.computeBoundingSphere();ctx.scene.add(far)
  }
  for(const l of sombras.values())for(const [tipo,ks] of TIPO){
    const mine=l.filter(t=>ks.includes(t.k));if(!mine.length)continue
    const o=new T.InstancedMesh(low?LONGE[tipo]:formas[tipo?3:0][1],low?massa:copa,mine.length);mine.forEach((t,i)=>o.setMatrixAt(i,m.fromArray(t.m)));o.name='Sombra das árvores';o.castShadow=true;o.computeBoundingSphere();o.layers.set(5);ctx.scene.add(o)
  }
  const CAP=[leve?14:low?90:360,leve?160:low?560:2300],malhas=formas.map(par=>par.map((g,j)=>{const o=new T.InstancedMesh(g,copa,CAP[j]);o.name='Trees';o.frustumCulled=false;o.castShadow=false;o.count=0;o.setColorAt(0,tint.setRGB(1,1,1));for(const a of [o.instanceMatrix,o.instanceColor])a.setUsage(T.DynamicDrawUsage);ctx.scene.add(o);return o}))
  const era=new T.Vector3(1e9,0,0),rumo=new T.Vector3(),dir=new T.Vector3(),f=new T.Vector3()
  ctx.tick(()=>{
    const cam=ctx.camera,e=cam?.position;if(!e)return
    cam.getWorldDirection(dir);if(e.distanceToSquared(era)<64&&dir.dot(rumo)>.988)return
    era.copy(e);rumo.copy(dir)
    const n=malhas.map(()=>[0,0]),alto=(e.y-STREET)**2,plano=Math.hypot(dir.x,dir.z),fx=dir.x/(plano||1),fz=dir.z/(plano||1),tan=Math.min(6,1/(cam.projectionMatrix.elements[0]||1)*1.18+.12),corta=Math.abs(dir.y)<.62
    if(alto<R1*R1){
      const a=Math.floor((e.x-R1)/LADO),b=Math.floor((e.x+R1)/LADO),c=Math.floor((e.z-R1)/LADO),d=Math.floor((e.z+R1)/LADO)
      for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){
        const l=cells.get(i+','+j);if(!l)continue
        // Nothing for what is behind, or well to one side.
        const X=(i+.5)*LADO-e.x,Z=(j+.5)*LADO-e.z,F=X*fx+Z*fz,S=Math.abs(X*fz-Z*fx);if(corta&&F<-50)continue;if(corta&&S>(F+70)*tan+60)continue
        for(const t of l){const dx=t.x-e.x,dz=t.z-e.z,D=dx*dx+dz*dz+alto*.6;if(D>R1*R1)continue;const j=D<R0*R0?0:1,o=malhas[t.k][j],k=n[t.k][j];if(k>=CAP[j])continue;o.instanceMatrix.array.set(t.m,16*k);o.instanceColor.array.set(t.c,3*k);n[t.k][j]++}
      }
    }
    malhas.forEach((par,k)=>par.forEach((o,j)=>{o.count=n[k][j];o.visible=o.count>0;if(!o.count)return;o.instanceMatrix.clearUpdateRanges();o.instanceMatrix.addUpdateRange(0,16*o.count);o.instanceMatrix.needsUpdate=true;o.instanceColor.clearUpdateRanges();o.instanceColor.addUpdateRange(0,3*o.count);o.instanceColor.needsUpdate=true}))
  })
}
