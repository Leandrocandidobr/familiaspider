// The giant's body: the parts sculpted by scripts/people/maremoto.py on a
// skeleton of a few joints, posed by where the hips, the hands and the feet
// should be, and the solids the heroes run into, climb and stand on. All in
// metres, round the spot between his feet, down on the river bed.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Batch} from '../../world/batch.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
// How far under the water his soles are, and the water's own level.
export const FUNDO=26,AGUA=-22.2,PISO=AGUA-FUNDO
const CINTURA=104,COXA=46,CANELA=42,BRACO=42,ANTE=41,CABECA=1.22
export const SOLIDOS_ID='maremoto'

let feitas=null
export async function pecas(low){
  if(feitas)return feitas
  const r=await fetch(new URL('../../../art/people/maremoto.bin',import.meta.url));if(!r.ok)throw Error('Maremoto '+r.status)
  const file=await r.arrayBuffer(),size=new DataView(file).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,size))),lin=Float32Array.from({length:256},(_,i)=>(i/255)**2.2)
  let at=4+size;const out={}
  for(const h of head){
    const v=new Int16Array(file,at,h.n*4);at+=h.n*8;const n=new Int8Array(file,at,h.n*4);at+=h.n*4;const c=new Uint8Array(file,at,h.n*4);at+=h.n*4;const t=new Uint16Array(file,at,h.m);at+=Math.ceil(h.m/2)*4
    if(h.name.endsWith('_')!==!!low)continue
    const P=new Float32Array(3*h.n),N=new Float32Array(3*h.n),C=new Float32Array(3*h.n),S=new Float32Array(3*h.n),k=h.s/32767
    for(let i=0;i<h.n;i++){for(let j=0;j<3;j++){P[3*i+j]=v[4*i+j]*k;N[3*i+j]=n[4*i+j]/127;C[3*i+j]=Math.min(1,lin[c[4*i+j]]*1.6+.006)}S[3*i]=2;S[3*i+1]=Math.max(.05,c[4*i+3]/255);S[3*i+2]=1}
    const g=new T.BufferGeometry();for(const [name,a,m] of [['position',P,3],['normal',N,3],['uv',new Float32Array(2*h.n),2],['color',C,3],['surface',S,3]])g.setAttribute(name,new T.BufferAttribute(a,m))
    g.setIndex(new T.BufferAttribute(new Uint16Array(t),1));out[h.name.replace('_','')]=g
  }
  return feitas=out
}

// A lighthouse that came up with him, its lamp still going round.
function farol(){
  const b=new Batch(),branco={color:0xf0ebdf,kind:'stone',glow:.05},verm={color:0xc4372c,kind:'stone',glow:.05},ferro={color:0x33404a,kind:'iron'}
  for(let i=0;i<9;i++)b.push(Math.sin(i*.698)*6.4,-1+.9*(i%3),Math.cos(i*.698)*6.4,i*1.3).box(0,0,0,5.4,4.6,4.8,{color:[0x35505c,0x43626c,0x2b434e][i%3],kind:'stone'}).pop()
  for(let i=0;i<5;i++)b.rod([0,i*4.6,0],[0,(i+1)*4.6,0],4.1-.34*i,i%2?verm:branco,18,3.76-.34*i)
  b.rod([0,23,0],[0,23.7,0],3.7,ferro,18).rod([0,23.7,0],[0,27.4,0],1.9,{color:0xffe7a0,kind:'light',glow:1},14).rod([0,27.4,0],[0,28.1,0],2.5,ferro,16).rod([0,28.1,0],[0,31.2,0],2.4,verm,16,.2).rod([0,31.2,0],[0,33.4,0],.16,ferro,6)
  for(let i=0;i<12;i++){const a=i*.5236;b.rod([3.5*Math.sin(a),23.7,3.5*Math.cos(a)],[3.5*Math.sin(a),24.9,3.5*Math.cos(a)],.09,ferro,5)}
  for(const [y,a] of [[4,.2],[11,-.5],[18,.3]])b.push(0,y,0,a).box(0,0,3.9-.075*y,1.0,1.7,.3,{color:0x24313a,kind:'glass'}).pop()
  return b.geometry(true)
}
// Crystals: a bunch of them, points out along +z.
const LADOS=[[0,0,1,0,0],[.52,.30,.72,.42,.26],[-.50,.34,.66,-.44,.24],[.10,-.58,.70,.05,-.46],[-.42,-.36,.56,-.36,-.34],[.50,-.30,.52,.44,-.22],[-.06,.62,.60,-.04,.50]]
function cristal(i){
  const [x,y,k,ax,ay]=LADOS[i],s=[];for(let j=0;j<6;j++)s.push(j*Math.PI/3)
  const P=[],anel=(r,z)=>s.map(a=>[r*Math.cos(a),r*Math.sin(a),z]),A=anel(.30,-.5),B=anel(.42,.62),C=[[.05,.03,1.35]]
  for(let j=0;j<6;j++){const n=(j+1)%6;P.push(A[j],A[n],B[n],A[j],B[n],B[j],B[j],B[n],C[0])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.scale(k,k,k).rotateY(ax*.9).rotateX(-ay*.9).translate(x*.75,y*.75,0);g.computeVertexNormals()
  const n=g.attributes.position.count;g.setAttribute('quem',new T.Float32BufferAttribute(new Float32Array(n).fill(i/LADOS.length),1));return g
}
const matCristal=u=>new T.ShaderMaterial({name:'Cristais do Maremoto',uniforms:{time:u.time,vida:{value:1},dor:{value:0},ativo:{value:0}},side:T.DoubleSide,
  vertexShader:'attribute float quem;varying vec3 n,e,q;varying float w;void main(){w=quem;q=position;vec4 p=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);e=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'uniform float time,vida,dor,ativo;varying vec3 n,e,q;varying float w;void main(){if(w>.02&&w>vida*1.02)discard;vec3 E=normalize(e),N=normalize(n);if(dot(N,E)<0.)N=-N;float f=pow(1.-dot(N,E),2.2),l=.5+.5*dot(N,normalize(vec3(.4,.8,.45)));float v=.5+.5*sin(time*(2.4+3.*(1.-vida))+w*17.+q.z*2.);vec3 c=mix(vec3(.42,.02,.30),vec3(1.05,.12,.62),l);c=mix(c,vec3(1.35,.62,1.05),f*.85+.35*smoothstep(.4,1.3,q.z));c*=.62+.55*v*ativo+.35*ativo;c=mix(c*.55,c,ativo);c+=dor*vec3(1.2,.9,1.1);gl_FragColor=vec4(c,1.);}'})

export function corpo(ctx,G){
  const material=ctx.material({side:T.DoubleSide,dynamic:true,name:'Maremoto'}),root=new T.Group();root.name='Maremoto';root.visible=false;ctx.scene.add(root)
  const mesh=(g,pai=root,m=material)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;o.userData.dynamic=true;pai.add(o);return o}
  const no=(pai,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);pai.add(g);return g}
  const quadril=no(root),tronco=no(quadril),pesco=no(tronco,0,62,7),queixo=no(pesco,0,6*CABECA,2*CABECA);pesco.scale.setScalar(1);quadril.rotation.order=tronco.rotation.order=pesco.rotation.order='YXZ'
  mesh(G.quadril,quadril);mesh(G.torso,tronco);{const c=mesh(G.cabeca,pesco);c.scale.setScalar(CABECA);const j=mesh(G.queixo,queixo);j.scale.setScalar(CABECA)}
  const conchas=[1,-1].map(s=>{const g=no(tronco,s*40,53,5);g.rotation.z=-s*.12;const m=mesh(G.concha,g);m.scale.x=s;return g})
  const nav=mesh(G.navio,tronco);nav.position.set(46,77,3);nav.rotation.set(-.20,.55,.15,'YXZ')
  const luz=no(tronco,-45,69,-1);luz.rotation.set(.05,0,.13);mesh(farol(),luz)
  // Its two beams.
  const facho=mesh((()=>{const g=new T.CylinderGeometry(1.3,17,150,20,1,true).translate(0,-75,0).rotateX(-Math.PI/2).rotateX(.05);return mergeGeometries([g,g.clone().rotateY(Math.PI)])})(),luz,new T.ShaderMaterial({name:'Facho do farol',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:1}},vertexShader:'varying vec2 q;varying vec3 n,e;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform float k;varying vec2 q;varying vec3 n,e;void main(){float a=q.y*q.y*pow(abs(dot(normalize(n),e)),1.6);gl_FragColor=vec4(vec3(1.,.86,.50)*a*.34*k,1.);}'}));facho.position.y=25.5;facho.renderOrder=5
  const lado=s=>({s,upper:mesh(G.braco),fore:mesh(G.ante),mao:mesh(G.mao),at:V(s*50,80,30),to:V(s*50,80,30),F:V(0,-.4,1).normalize(),Fto:V(0,-.4,1).normalize(),D:V(0,1,.2).normalize(),Dto:V(0,1,.2).normalize(),ombro:V(),cotovelo:V(),punho:V(),rate:4,fora:V(s,.15,-.9)})
  const perna=s=>({s,upper:mesh(G.coxa),fore:mesh(G.canela),pe:mesh(G.pe),at:V(s*21,0,0),to:V(s*21,0,0),quadril:V(),joelho:V(),tornozelo:V(),yaw:s*.22})
  const bracos=[lado(1),lado(-1)],pernas=[perna(1),perna(-1)];for(const k of [...bracos,...pernas])for(const m of [k.upper,k.fore,k.mao??k.pe])m.scale.x=k.s

  // --- The crystals ------------------------------------------------------------
  const geoC=mergeGeometries(LADOS.map((_,i)=>cristal(i)))
  const joia=(pai,x,y,z,k,rx=0,ry=0)=>{const m=mesh(geoC,pai,matCristal(ctx.u));m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.scale.set(k,k,k*1.05);return m}
  const cristais={
    joelho:{m:joia(pernas[0].fore,0,2.4,12.6,4.9),raio:6.2},
    mao:{m:joia(bracos[1].mao,0,6.2,8,4.5,-Math.PI/2),raio:5.6},
    peito:{m:joia(tronco,0,39,18.8,6.8),raio:8},
    testa:{m:joia(pesco,0,22.6,17.8,4.7,-.30),raio:5.4}}
  for(const c of Object.values(cristais))c.ponta=V()
  // A soft light about each eye and the crystal that counts.
  const halo=(cor)=>{const m=mesh(new T.PlaneGeometry(2,2),root,new T.ShaderMaterial({name:'Halo',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0},cor:{value:new T.Color(...cor)},t:ctx.u.time},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;vec4 p=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);float R=length(modelMatrix[0].xyz);p.xy+=position.xy*R;p.z+=R*.3;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float k,t;uniform vec3 cor;varying vec2 q;void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),s=.75+.25*sin(a*6.+t*1.7)*sin(a*4.-t);gl_FragColor=vec4(cor*(pow(1.-r,2.4)*1.1+.28*pow(1.-r,1.2)*s)*k,1.);}'}));m.renderOrder=6;m.visible=false;return m}
  const olhos=[halo([1.6,.62,.14]),halo([1.6,.62,.14])],brilho=halo([1.35,.22,.85])

  // --- The pose ------------------------------------------------------------------
  const a=V(),b=V(),c=V(),d=V(),e=V(),X=V(),Y=V(),Z=V(),M=new T.Matrix4(),inv=new T.Matrix4(),q=new T.Quaternion()
  // What is asked of him, and where he is with it.
  const quer={qx:0,qy:-9,qz:0,qp:.04,qr:0,tp:.16,ty:0,tr:0,hy:0,hp:0,hr:0,boca:.06,rate:3},tem={...quer}
  const monta=(m,topo,eixo,frente)=>{Y.copy(eixo);Z.copy(frente).addScaledVector(Y,-frente.dot(Y)).normalize();X.crossVectors(Y,Z);m.position.copy(topo);m.quaternion.setFromRotationMatrix(M.makeBasis(X,Y,Z))}
  // Two bones between two points, the joint out to the side of `para`.
  function dobra(de,ate,l1,l2,para,meio,fim){
    d.subVectors(ate,de);const L=clamp(d.length(),Math.abs(l1-l2)+2,l1+l2-.25);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(Math.max(0,l1*l1-x*x))
    e.copy(para).addScaledVector(d,-para.dot(d)).normalize();meio.copy(de).addScaledVector(d,x).addScaledVector(e,y);fim.copy(de).addScaledVector(d,L);return e
  }
  const local=(no,x,y,z,out)=>out.set(x,y,z).applyMatrix4(no.matrixWorld).applyMatrix4(inv)
  function posa(dt,seco=false){
    const k=seco?1:1-Math.exp(-quer.rate*dt);for(const n in tem)if(n!=='rate')tem[n]+=(quer[n]-tem[n])*k
    quadril.position.set(tem.qx,CINTURA+tem.qy,tem.qz);quadril.rotation.set(tem.qp,0,tem.qr);tronco.rotation.set(tem.tp,tem.ty,tem.tr);pesco.rotation.set(tem.hp,tem.hy,tem.hr);queixo.rotation.x=tem.boca
    root.updateMatrixWorld(true);inv.copy(root.matrixWorld).invert()
    for(const l of pernas){
      l.at.lerp(l.to,seco?1:1-Math.exp(-14*dt));local(quadril,l.s*16,-10,0,l.quadril);l.tornozelo.copy(l.at).y+=9
      const o=dobra(l.quadril,b.copy(l.tornozelo),COXA,CANELA,c.set(l.s*.22,.05,1),l.joelho,l.tornozelo).clone()
      monta(l.upper,l.quadril,a.subVectors(l.quadril,l.joelho).normalize(),o);monta(l.fore,l.joelho,a.subVectors(l.joelho,l.tornozelo).normalize(),o)
      l.pe.position.copy(l.tornozelo).y-=1;l.pe.rotation.set(clamp((l.at.y)*.02,0,.5),l.yaw,0)
    }
    for(const m of bracos){
      const r=seco?1:1-Math.exp(-m.rate*dt);m.at.lerp(m.to,r);m.F.lerp(m.Fto,r).normalize();m.D.lerp(m.Dto,r).normalize();local(tronco,m.s*38,50,5,m.ombro)
      const o=dobra(m.ombro,b.copy(m.at),BRACO,ANTE,m.fora,m.cotovelo,m.punho).clone().negate()
      monta(m.upper,m.ombro,a.subVectors(m.ombro,m.cotovelo).normalize(),o);monta(m.fore,m.cotovelo,a.subVectors(m.cotovelo,m.punho).normalize(),o)
      Z.copy(m.F);Y.copy(m.D).addScaledVector(Z,-m.D.dot(Z)).normalize();X.crossVectors(Y,Z);m.mao.position.copy(m.punho);m.mao.quaternion.setFromRotationMatrix(M.makeBasis(X,Y,Z))
    }
    root.updateMatrixWorld(true)
    for(const [n,o] of Object.entries(cristais))o.ponta.set(0,0,.75).applyMatrix4(o.m.matrixWorld)
    facho.rotation.y+=dt*.75
    for(const [i,s] of [1,-1].entries())olhos[i].position.copy(local(pesco,s*6.7*CABECA,12.4*CABECA,17.5*CABECA,a))
  }
  const olho=(i,out)=>out.set((i?-1:1)*6.7*CABECA,12.4*CABECA,15.5*CABECA).applyMatrix4(pesco.matrixWorld)
  const mundo=(p,out)=>out.copy(p).applyMatrix4(root.matrixWorld),dentro=(p,out)=>out.copy(p).applyMatrix4(b_.copy(root.matrixWorld).invert()),b_=new T.Matrix4()

  // --- What can be touched -----------------------------------------------------
  // Upright limbs are piles of drums, lying ones a ramp to run up.
  const lista=[],antes=new Map();let ultimo=-1
  function pilha(id,A,B,ra,rb,n){
    const h=Math.abs(A.y-B.y)/n;for(let i=0;i<n;i++){const u=(i+.5)/n;a.lerpVectors(A,B,u);poe(id+i,{x:a.x,y:a.y,z:a.z,r:ra+(rb-ra)*u,h:h+.05})}
  }
  function membro(id,A,B,ra,rb,n){
    const dy=Math.abs(A.y-B.y),L=A.distanceTo(B),run=Math.hypot(A.x-B.x,A.z-B.z)
    if(dy/L>.80||run<4)return pilha(id,A,B,ra*.93,rb*.93,n)
    const [lo,hi]=A.y<B.y?[A,B]:[B,A];a.lerpVectors(A,B,.5);const r=(ra+rb)/2,h=Math.min(26,2*r*L/run*.86);poe(id+'r',{x:a.x,y:a.y,z:a.z,w:r*1.55,d:run,h,yaw:Math.atan2(hi.x-lo.x,hi.z-lo.z),slope:(hi.y-lo.y)/run})
  }
  function poe(id,o){
    const p=antes.get(id);o.id=SOLIDOS_ID+id;o.tag='gigante';o.grip=true;o.vivo=true;o.camera=true
    if(p&&p.quando===ultimo){const k=60;o.vx=(o.x-p.x)*k;o.vz=(o.z-p.z)*k;o.vy=(o.y-p.y)*k;const v=Math.hypot(o.vx,o.vy,o.vz);if(v>38){o.player=false;o.vx=o.vy=o.vz=0}}
    antes.set(id,{x:o.x,y:o.y,z:o.z,quando:tique});lista.push(o)
  }
  let tique=0
  const W0=V(),W1=V(),W2=V(),W3=V()
  function solidos(){
    lista.length=0;tique++
    pernas.forEach((l,i)=>{mundo(l.quadril,W0);mundo(l.joelho,W1);mundo(l.tornozelo,W2);membro('p'+i,W0,W1,13.5,11,4);membro('c'+i,W1,W2,11.5,10,4)})
    const yaw=root.rotation.y+tem.ty
    for(const [i,[h,w,p,z,t]] of [[-10,50,34,0,16],[6,46,34,1,14],[19,56,40,1,14],[32,66,43,2,14],[46,84,36,2,16]].entries()){(h<0?quadril:tronco).localToWorld(a.set(0,h,z));poe('t'+i,{x:a.x,y:a.y,z:a.z,w,d:p,h:t+Math.abs(tem.tp)*12,yaw})}
    conchas.forEach((g,i)=>{g.localToWorld(a.set(i?-5:5,8.5,0));poe('s'+i,{x:a.x,y:a.y,z:a.z,r:20,h:18})})
    pesco.localToWorld(a.set(0,12*CABECA,2));poe('h',{x:a.x,y:a.y,z:a.z,r:15,h:33});pesco.localToWorld(a.set(0,30*CABECA,2));poe('h1',{x:a.x,y:a.y,z:a.z,r:7.5,h:15})
    luz.localToWorld(a.set(0,12,0));poe('f',{x:a.x,y:a.y,z:a.z,r:3.9,h:25});nav.localToWorld(a.set(0,-.4,-2));poe('n',{x:a.x,y:a.y,z:a.z,w:10,d:30,h:6.4,yaw:root.rotation.y+tem.ty+nav.rotation.y})
    bracos.forEach((m,i)=>{
      mundo(m.ombro,W0);mundo(m.cotovelo,W1);mundo(m.punho,W2);membro('u'+i,W0,W1,11,9.4,4);membro('a'+i,W1,W2,11.4,9.4,4)
      W3.copy(m.F).transformDirection(root.matrixWorld);a.copy(W2).addScaledVector(W3,11);const plana=Math.abs(W3.y)<.55;poe('m'+i,{x:a.x,y:a.y,z:a.z,w:plana?20:18,d:plana?25:18,h:plana?9.6:26,yaw:Math.atan2(W3.x,W3.z)})
    })
    ultimo=tique;return lista
  }
  function some(){root.visible=false;antes.clear();lista.length=0}
  return {root,quadril,tronco,pesco,queixo,bracos,pernas,cristais,olhos,brilho,quer,tem,posa,olho,mundo,dentro,solidos,some,facho,material}
}
