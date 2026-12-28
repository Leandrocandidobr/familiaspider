// Flags on the lamp posts of a city: each on a short pole out over the
// street, strong enough to hang from. The nearest ones move in the wind, a
// point at a time; the rest are one still shape, drawn many times over.
import * as T from 'three'

// The drawings, painted side by side on one sheet, 224 by 156 each.
const VERDE='#1a8f3c',AMARELO='#ffd21c',AZUL='#1c3f94',BRANCO='#f8f6ee',VERMELHO='#dc262c',LX=224,LY=156
const estrela=(g,x,y,r,cor)=>{g.fillStyle=cor;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.42:r;g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}g.fill()}
const listras=(g,cores)=>cores.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*LY/cores.length,LX,LY/cores.length+1)})
const DESENHOS={
  brasil(g){g.fillStyle=VERDE;g.fillRect(0,0,LX,LY);g.fillStyle=AMARELO;g.beginPath();g.moveTo(14,78);g.lineTo(112,14);g.lineTo(210,78);g.lineTo(112,142);g.fill()
    g.save();g.beginPath();g.arc(112,78,38,0,7);g.clip();g.fillStyle=AZUL;g.fillRect(0,0,LX,LY);g.strokeStyle=BRANCO;g.lineWidth=9;g.beginPath();g.arc(92,170,102,-2.2,-.4);g.stroke();for(const [x,y,r] of [[92,94,3.4],[108,98,2.6],[122,104,3],[100,106,2.4],[134,92,2.4],[112,58,3]])estrela(g,x,y,r+1,BRANCO);g.restore()},
  goias(g){listras(g,[VERDE,AMARELO,VERDE,AMARELO,VERDE,AMARELO,VERDE,AMARELO]);g.fillStyle=AZUL;g.fillRect(0,0,90,LY/2);for(const [x,y] of [[20,17],[70,17],[45,39],[20,61],[70,61]])estrela(g,x,y,11,BRANCO)},
  original(g){g.fillStyle=VERMELHO;g.fillRect(0,0,LX,LY);g.fillStyle='#1c57c9';g.fillRect(0,118,LX,38);g.fillStyle=AMARELO;g.fillRect(0,110,LX,9);estrela(g,112,58,44,AMARELO);g.strokeStyle='#2a1636';g.lineWidth=5;g.stroke()},
  japao(g){g.fillStyle=BRANCO;g.fillRect(0,0,LX,LY);g.fillStyle='#c8102e';g.beginPath();g.arc(112,78,46,0,7);g.fill()},
  festa(g){listras(g,['#f39bb8',BRANCO,'#6fc7e0',BRANCO,'#f39bb8']);estrela(g,112,78,40,AMARELO)}
}
const NOMES=Object.keys(DESENHOS)
function folha(low){
  const c=document.createElement('canvas');c.width=NOMES.length*(LX+8)+24;c.height=LY+8;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  NOMES.forEach((n,i)=>{g.save();g.translate(4+i*(LX+8),4);g.beginPath();g.rect(-3,-3,LX+6,LY+6);g.clip();DESENHOS[n](g);g.restore()})
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;t.userData={w:c.width,h:c.height};return t
}
const W=1.62,H=1.13,SAI=.42,NU=8,NV=5
// Where a point of the cloth is at `t`: hung from the pole, blown to a side.
const onda=(o,u,v,lift,t,s)=>{const f=v*(.55+.45*v),x=(.17*Math.sin(u*4.2-t*3.4+s)+.09*Math.sin(u*8.1+v*3-t*5.7+s*2.1)+.10)*f;o[0]=x+lift;o[1]=-H*v*(1-.10*f)+.02*Math.sin(u*5-t*3+s)*v;o[2]=SAI+W*u-.05*f*Math.sin(t*1.7+s);return o}

export function bandeiras(ctx,lista,{Y,alto=5.62}){
  if(!lista.length)return
  const low=ctx.low,PERTO=low?5:10,feitos={},branco=[1,1,1],ferro=(()=>{const c=new T.Color(0x8d9296);return [c.r**.4545,c.g**.4545,c.b**.4545]})(),ouro=(()=>{const c=new T.Color(0xf2b632);return [c.r**.4545,c.g**.4545,c.b**.4545]})()
  const pano=folha(low),{w:TW,h:TH}=pano.userData,mat=ctx.material({name:'Bandeiras',map:pano,side:T.DoubleSide,dynamic:true,alphaTest:0}),mats=ctx.material({name:'Bandeiras paradas',map:pano,side:T.DoubleSide,alphaTest:0})
  // The pole they hang from: six-sided, with a gold ball.
  const pau=[],pauI=[];{const n=6,z0=-.12,z1=SAI+W+.16;for(const z of [z0,z1])for(let i=0;i<n;i++){const a=i/n*6.2832;pau.push([.035*Math.cos(a),.035*Math.sin(a),z,ferro])}for(let i=0;i<n;i++){const e=(i+1)%n;pauI.push(i,e,n+e,i,n+e,n+i)}
    const b=pau.length;for(const [x,y,z] of [[.075,0,z1],[-.075,0,z1],[0,.075,z1],[0,-.075,z1],[0,0,z1+.075],[0,0,z1-.075]])pau.push([x,y,z,ouro]);for(const [i,j,k] of [[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])pauI.push(b+i,b+j,b+k)}
  // The cloth of each: a grid, and where it is on the sheet.
  NOMES.forEach((k,f)=>{const V=[],I=[];for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++)V.push([i/NU,j/NV,(4+f*(LX+8)+LX*i/NU)/TW,1-(4+LY*j/NV)/TH]);for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i;I.push(a,a+1,a+NU+2,a,a+NU+2,a+NU+1)}feitos[k]={V,I,n:V.length+pau.length,m:I.length+pauI.length}})
  const q=[0,0,0]
  function escreve(P,C,U,I,v0,i0,k,t,s,m){
    const d=feitos[k];let v=v0
    const poe=(x,y,z,c,a,b)=>{if(m){P[3*v]=m[0]*x+m[2]*z+m[3];P[3*v+1]=y+m[4];P[3*v+2]=m[5]*x+m[6]*z+m[7]}else{P[3*v]=x;P[3*v+1]=y;P[3*v+2]=z}if(C){C.set(c,3*v);U[2*v]=a;U[2*v+1]=b}v++}
    for(const [a,b,x,y] of d.V){onda(q,a,b,0,t,s);poe(q[0],q[1],q[2],branco,x,y)}for(const [x,y,z,c] of pau)poe(x,y,z,c,1-8/TW,.5)
    if(I){let i=i0;for(const e of d.I)I[i++]=v0+e;for(const e of pauI)I[i++]=v0+d.V.length+e}
  }
  const veste=(n,P,C,U,I)=>{const g=new T.BufferGeometry(),sur=new Float32Array(3*n);for(let i=0;i<n;i++)sur.set([3,.12,1],3*i);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('surface',new T.BufferAttribute(sur,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));g.computeVertexNormals();return g}
  // Still ones, by drawing.
  const parados={}
  for(const k of new Set(lista.map(o=>o.k))){const d=feitos[k],P=new Float32Array(3*d.n),C=new Float32Array(3*d.n),U=new Float32Array(2*d.n),I=new Uint16Array(d.m);escreve(P,C,U,I,0,0,k,.7,0,null);const o=new T.InstancedMesh(veste(d.n,P,C,U,I),mats,lista.filter(e=>e.k===k).length);o.name='Bandeiras';o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(o);parados[k]=o}
  // Those that move: one mesh, written afresh each frame.
  const maxV=Math.max(...Object.values(feitos).map(d=>d.n))*PERTO,maxI=Math.max(...Object.values(feitos).map(d=>d.m))*PERTO
  const P=new Float32Array(3*maxV),C=new Float32Array(3*maxV),U=new Float32Array(2*maxV),I=new Uint16Array(maxI),viva=new T.Mesh(veste(maxV,P,C,U,I),mat);viva.name='Bandeiras ao vento';viva.frustumCulled=false;viva.userData.dynamic=true;ctx.scene.add(viva);viva.geometry.setDrawRange(0,0)
  const m4=new T.Matrix4(),qu=new T.Quaternion(),up=new T.Vector3(0,1,0),um=new T.Vector3(1,1,1),p=new T.Vector3(),era=new T.Vector3(1e9,0,0)
  lista.forEach((o,i)=>{o.s=i*2.39%6.28;const c=Math.cos(o.yaw),s=Math.sin(o.yaw);o.m=[c,0,s,o.x,Y+alto,-s,c,o.z];o.inst=new Float32Array(m4.compose(p.set(o.x,Y+alto,o.z),qu.setFromAxisAngle(up,o.yaw),um).elements);ctx.solid(o.x+s*1.12,Y+alto,o.z+c*1.12,.12,.12,2.1,{yaw:o.yaw,tag:'barra',grip:false,camera:false})})
  let perto=[],conta=0
  ctx.tick(t=>{
    const e=ctx.camera?.position;if(!e)return
    if(e.distanceToSquared(era)>36){
      era.copy(e);const alcance=low?190:340,vis=[];for(const o of lista){const d=(o.x-e.x)**2+(o.z-e.z)**2+(e.y-Y)**2*.4;if(d<alcance*alcance)vis.push([d,o])}
      vis.sort((a,b)=>a[0]-b[0]);const novos=vis.slice(0,PERTO).filter(([d])=>d<75*75).map(v=>v[1]),n={};for(const k in parados)n[k]=0
      vis.forEach(([,o])=>{if(novos.includes(o))return;const M=parados[o.k];M.instanceMatrix.array.set(o.inst,16*n[o.k]);n[o.k]++})
      for(const k in parados){const M=parados[k];M.count=n[k];M.visible=n[k]>0;M.instanceMatrix.needsUpdate=true}
      if(novos.length!==perto.length||novos.some((o,i)=>o!==perto[i])){perto=novos;let v=0,i=0;for(const o of perto){escreve(P,C,U,I,v,i,o.k,t??0,o.s,o.m);v+=feitos[o.k].n;i+=feitos[o.k].m}viva.geometry.setDrawRange(0,i);viva.geometry.index.needsUpdate=viva.geometry.attributes.color.needsUpdate=viva.geometry.attributes.uv.needsUpdate=true}
    }
    viva.visible=perto.length>0;if(!perto.length||low&&(conta++&1))return
    let v=0;for(const o of perto){escreve(P,null,null,null,v,0,o.k,t??0,o.s,o.m);v+=feitos[o.k].n}
    viva.geometry.attributes.position.needsUpdate=true;viva.geometry.computeVertexNormals();viva.geometry.attributes.normal.needsUpdate=true
  })
}
