// What comes with the giant: the door he comes through, standing in the river;
// the sky wound up over it; the water he pushes aside, throws up and sheds;
// the wave he sends; and the light of his eyes.
import * as T from 'three'
import {AGUA} from './corpo.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0)
const RUIDO='float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17;}'

export function efeitos(ctx){
  const cena=ctx.scene,time=ctx.u.time,low=ctx.low,feitos=[]
  const mesh=(g,m,ordem=0,nome='')=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=ordem;o.visible=false;o.name=nome;o.userData.dynamic=true;cena.add(o);feitos.push(o);return o}
  const chapa='varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'

  // --- The door ------------------------------------------------------------------
  const PORTA=132
  const porta=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Portal do Maremoto',transparent:true,side:T.DoubleSide,uniforms:{t:time,k:{value:0},forte:{value:1}},vertexShader:chapa,
    fragmentShader:RUIDO+`uniform float t,k,forte;varying vec2 q;void main(){float r=length(q)*1.12;if(r>1.12)discard;float a=atan(q.y,q.x),dente=.03*sin(a*9.+t*2.1)+.02*sin(a*23.-t*3.7)+.035*(n(vec2(a*4.,t*1.5))-.5),B=1.+dente;
      if(r>B+.10)discard;float giro=a+2.6*log(r+.06)-t*.75,braco=.5+.5*sin(giro*3.),f=fb(vec2(giro*1.4,r*5.-t*.55));
      vec3 fundo=mix(vec3(.03,.01,.09),vec3(.10,.03,.26),f),c=mix(fundo,vec3(.10,.62,.72),braco*braco*f*1.05*smoothstep(.05,.8,r));c+=vec3(.85,1.,1.)*pow(max(0.,1.-r*3.2),2.)*.8;
      float est=step(.988,h(floor(vec2(giro*14.,r*26.-t*1.3))));c+=est*vec3(.8,.9,1.)*(1.-r);
      float borda=smoothstep(B-.13,B-.02,r)*(1.-smoothstep(B-.01,B+.10,r)),raio=smoothstep(.80,.99,n(vec2(a*7.+t*5.,t*9.)))*borda;c=mix(c,vec3(.32,1.5,1.35),borda)+raio*vec3(1.3,1.5,1.6);
      float alfa=r<B-.02?1.:borda;gl_FragColor=vec4(c*forte,alfa);if(alfa<.02)discard;}`}),3,'Portal do Maremoto')
  // The clouds, wound up over it.
  const nuvens=mesh(new T.CircleGeometry(1,48),new T.ShaderMaterial({name:'Redemoinho de nuvens',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:time,k:{value:0},clarao:{value:0}},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:RUIDO+`uniform float t,k,clarao;varying vec2 q;void main(){float r=length(q);float a=atan(q.y,q.x)+3.4*(1.-r)+t*.045;vec2 p=vec2(cos(a),sin(a))*r;float f=fb(p*4.6+t*.012),g=fb(p*11.-t*.02);float olho=smoothstep(.02,.13,r),d=smoothstep(.30,.72,f*.75+g*.35+.10)*olho*(1.-smoothstep(.62,1.,r));
      vec3 c=mix(vec3(.09,.08,.17),vec3(.30,.27,.42),smoothstep(.35,.8,g));c+=vec3(.16,.75,.78)*pow(max(0.,1.-r*2.7),2.)*.85;c+=clarao*vec3(.55,.75,.95)*smoothstep(.45,.75,f)*(1.-r);
      gl_FragColor=vec4(c,d*k*.94);if(gl_FragColor.a<.01)discard;}`}),2,'Redemoinho')
  nuvens.rotation.x=Math.PI/2

  // --- Puffs of water, thrown up ----------------------------------------------------
  const MAX=low?90:170,vida=new T.InstancedBufferAttribute(new Float32Array(MAX*4),4),folha=new T.PlaneGeometry(2,2);folha.setAttribute('vida',vida);vida.setUsage(T.DynamicDrawUsage)
  const agua=new T.InstancedMesh(folha,new T.ShaderMaterial({name:'Respingos',transparent:true,depthWrite:false,uniforms:{night:ctx.u.night},
    vertexShader:'attribute vec4 vida;varying vec2 k;varying vec4 w;varying float perto;void main(){k=uv*2.-1.;w=vida;vec3 c=instanceMatrix[3].xyz;float r=length(instanceMatrix[0].xyz),e=length(instanceMatrix[1].xyz);vec4 p=viewMatrix*vec4(c,1.);float s=sin(vida.z),t=cos(vida.z);p.xy+=vec2(position.x*r,position.y*e)*mat2(t,s,-s,t);perto=clamp((-p.z-1.5)/7.,0.,1.);gl_Position=projectionMatrix*p;}',
    fragmentShader:RUIDO+'uniform float night;varying vec2 k;varying vec4 w;varying float perto;void main(){float r=length(k);if(r>1.)discard;float c=fb(k*2.3+w.y*9.);float a=smoothstep(1.,.15,r+.85*(c-.5))*w.x*perto;if(a<.012)discard;float luz=.78+.34*(k.y*.7-k.x*.2)+.35*(c-.5);vec3 q=mix(vec3(.90,.98,1.),vec3(.42,.74,.82),w.w)*luz;gl_FragColor=vec4(q*mix(1.,.52,night),a);}'}),MAX)
  agua.name='Respingos';agua.frustumCulled=false;agua.renderOrder=6;agua.count=0;agua.visible=false;agua.userData.dynamic=true;agua.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(agua);feitos.push(agua)
  const gotas=[]
  // `s` how large, `v` where to, `peso` how heavy it falls.
  function gota(p,s,tempo,v,{forte=.9,fundo=.3,peso=0,alto=1}={}){gotas.push({p:p.clone(),v:v?.clone()??V(),s,tempo,age:0,forte,fundo,peso,alto,seed:Math.random()*6.28});if(gotas.length>MAX)gotas.shift()}
  const a=V(),b=V(),c=V()
  // A column of it, where something that size meets the river.
  function coluna(p,k=1){
    const n=Math.round((low?13:24)*Math.min(1.4,k));for(let i=0;i<n;i++){const w=Math.random()*6.28,r=(3+10*Math.random())*k;a.set(p.x+Math.sin(w)*r,AGUA+1,p.z+Math.cos(w)*r);b.set(Math.sin(w)*(5+13*Math.random())*k,(17+30*Math.random())*Math.sqrt(k),Math.cos(w)*(5+13*Math.random())*k);gota(a,(4.2+5*Math.random())*k,1.7+1.1*Math.random(),b,{peso:24,fundo:.12+.4*Math.random(),alto:1.35})}
    anel(p,8*k,62*k,2.8,.9);anel(p,4*k,38*k,2.1,.7)
  }

  // --- Rings on the water --------------------------------------------------------------
  const ANEIS=low?8:14,dados=new T.InstancedBufferAttribute(new Float32Array(ANEIS*4),4),disco=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);disco.setAttribute('dado',dados);dados.setUsage(T.DynamicDrawUsage)
  const aneis=new T.InstancedMesh(disco,new T.ShaderMaterial({name:'Espuma',transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{t:time,night:ctx.u.night},
    vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;varying float R;void main(){q=uv*2.-1.;w=dado;R=length(instanceMatrix[0].xyz);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:RUIDO+'uniform float t,night;varying vec2 q;varying vec4 w;varying float R;void main(){float r=length(q);if(r>1.)discard;vec2 p=q*R*.11+w.y*17.;float f=fb(p+vec2(t*.13,-t*.1)),larga=w.z,a=smoothstep(1.-larga,1.-larga*.35,r)*(1.-smoothstep(.93,1.,r));a*=smoothstep(.34,.60,f+.18);gl_FragColor=vec4(mix(vec3(.88,.97,1.),vec3(.40,.56,.66),night),a*w.x);if(gl_FragColor.a<.01)discard;}'}),ANEIS)
  aneis.name='Espuma';aneis.frustumCulled=false;aneis.renderOrder=3;aneis.count=0;aneis.visible=false;aneis.userData.dynamic=true;cena.add(aneis);feitos.push(aneis)
  const rodas=[]
  function anel(p,r0,r1,tempo,forte=.8,larga=.42,y=AGUA+.28){rodas.push({x:p.x,y,z:p.z,r0,r1,tempo,age:0,forte,larga,seed:Math.random()});if(rodas.length>ANEIS)rodas.shift()}

  // --- Water running off him -------------------------------------------------------------
  const FIOS=low?9:16,fio=new T.PlaneGeometry(1,1,1,6).translate(0,-.5,0),caudal=new T.InstancedBufferAttribute(new Float32Array(FIOS*4),4);fio.setAttribute('dado',caudal);caudal.setUsage(T.DynamicDrawUsage)
  const cascata=new T.InstancedMesh(fio,new T.ShaderMaterial({name:'Cascatas',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:time,night:ctx.u.night},
    vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;void main(){q=uv;w=dado;vec3 c=instanceMatrix[3].xyz;vec3 lado=normalize(cross(vec3(0.,1.,0.),cameraPosition-c));float v=1.-uv.y;vec3 p=c+lado*position.x*dado.x*(.55+.75*v)+vec3(0.,position.y*dado.y,0.);p+=lado*sin(v*5.+dado.z*9.)*dado.x*.10;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:RUIDO+'uniform float t,night;varying vec2 q;varying vec4 w;void main(){float v=1.-q.y,L=w.y;float f=fb(vec2(q.x*w.x*.75+w.z*31.,v*L*.085-t*(1.7+v*1.1))),g=n(vec2(q.x*w.x*1.7,v*L*.05-t*2.6)+w.z);float beira=smoothstep(0.,.22,q.x)*smoothstep(1.,.78,q.x),a=smoothstep(.36,.66,f+.22*g)*beira*w.w*(1.-.55*v)*smoothstep(0.,.05,v);gl_FragColor=vec4(mix(vec3(.62,.88,.95),vec3(1.),smoothstep(.5,.8,f+.2*v))*mix(1.,.55,night),a*.88);if(gl_FragColor.a<.012)discard;}'}),FIOS)
  cascata.name='Cascatas';cascata.frustumCulled=false;cascata.renderOrder=5;cascata.count=0;cascata.visible=false;cascata.userData.dynamic=true;cena.add(cascata);feitos.push(cascata)
  const m=new T.Matrix4(),q=new T.Quaternion(),s=V(1,1,1)
  // `lista`: [point, width, length, how much] of each.
  function escorre(lista){let n=0;for(const [p,larg,comp,k] of lista){if(n>=FIOS||k<.03)continue;cascata.setMatrixAt(n,m.makeTranslation(p.x,p.y,p.z));caudal.setXYZW(n,larg,Math.max(2,Math.min(comp,p.y-AGUA)),(n*.37)%1,k);n++}cascata.count=n;cascata.visible=n>0;cascata.instanceMatrix.needsUpdate=true;caudal.needsUpdate=true}

  // --- The wave ----------------------------------------------------------------------------
  const perfil=(()=>{
    // Across it (x -1..1), and along its back, up and over the crest.
    const N=low?26:44,M=14,P=[],U=[],I=[];const corte=[[-1.5,0],[-1.15,.05],[-.85,.17],[-.60,.36],[-.40,.58],[-.22,.80],[-.06,.95],[.10,1.0],[.26,.96],[.36,.84],[.34,.70],[.25,.55],[.22,.36],[.30,.16],[.52,0]]
    for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){const x=i/N*2-1,[z,y]=corte[j];P.push(x,y,z);U.push(i/N,j/M)}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=i*(M+1)+j;I.push(p,p+M+1,p+1,p+1,p+M+1,p+M+2)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g})()
  const onda=mesh(perfil,new T.ShaderMaterial({name:'Onda gigante',transparent:true,side:T.DoubleSide,uniforms:{t:time,k:{value:1},night:ctx.u.night},
    vertexShader:RUIDO+'uniform float t;varying vec2 q;varying float alto;void main(){q=uv;vec3 p=position;float b=1.-pow(abs(p.x),3.);float o=.80+.30*n(vec2(p.x*5.+3.,t*.7));p.y*=b*o;p.z+=.35*(n(vec2(p.x*4.,t*.5))-.5)-.55*p.x*p.x;alto=p.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:RUIDO+'uniform float t,k,night;varying vec2 q;varying float alto;void main(){float f=fb(vec2(q.x*26.,q.y*7.-t*1.9)),g=fb(vec2(q.x*60.,q.y*3.+t*2.4));vec3 c=mix(vec3(.03,.20,.30),vec3(.10,.52,.58),alto*.9+.25*f);float esp=smoothstep(.52,.72,f*.7+smoothstep(.42,.62,q.y)*(1.-smoothstep(.74,.86,q.y))*.55+.18*g)+smoothstep(.10,.0,alto)*.8*step(.5,q.y);c=mix(c,vec3(.92,.99,1.),clamp(esp,0.,1.));float a=k*smoothstep(0.,.05,alto+.03)*smoothstep(0.,.03,q.x)*smoothstep(1.,.97,q.x);gl_FragColor=vec4(c*mix(1.,.62,night),a);if(a<.02)discard;}'}),4,'Onda gigante')

  // --- The light of the eyes --------------------------------------------------------------
  const tubo=new T.CylinderGeometry(1,1,1,14,1,true).translate(0,.5,0)
  const matRaio=new T.ShaderMaterial({name:'Laser dos olhos',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:time,k:{value:1}},
    vertexShader:'varying vec2 q;varying vec3 nor,e;void main(){q=uv;vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);nor=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(normal.x,0.,normal.z)/max(.001,length(instanceMatrix[0].xyz)));e=normalize(cameraPosition-p.xyz);gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:RUIDO+'uniform float t,k;varying vec2 q;varying vec3 nor,e;void main(){float f=pow(abs(dot(normalize(nor),e)),1.4),r=.75+.35*fb(vec2(q.x*9.,q.y*26.-t*14.));vec3 c=mix(vec3(1.4,.28,.05),vec3(1.6,1.25,.75),smoothstep(.45,.95,f*r));gl_FragColor=vec4(c*f*r*k,1.);}'})
  const raios=new T.InstancedMesh(tubo,matRaio,4);raios.name='Laser dos olhos';raios.frustumCulled=false;raios.renderOrder=7;raios.visible=false;raios.userData.dynamic=true;cena.add(raios);feitos.push(raios)
  const clarao=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Onde o laser bate',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time,k:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;vec4 p=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.);float R=min(length(modelMatrix[0].xyz),-p.z*.24);p.xy+=position.xy*R;p.z+=min(2.5,R*.6);gl_Position=projectionMatrix*p;}',fragmentShader:RUIDO+'uniform float t,k;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x);if(r>1.)discard;float s=.55+.45*n(vec2(a*5.,t*17.));gl_FragColor=vec4((vec3(1.7,.55,.12)*pow(1.-r,1.7)*s+vec3(1.5,1.3,.9)*pow(max(0.,1.-r*2.6),2.))*k,1.);}'}),8,'Clarão')
  function feixe(i,de,ate,r){c.subVectors(ate,de);const l=c.length();q.setFromUnitVectors(up,c.divideScalar(l||1));raios.setMatrixAt(2*i,m.compose(de,q,s.set(r,l,r)));raios.setMatrixAt(2*i+1,m.compose(de,q,s.set(r*2.6,l,r*2.6)))}
  function laser(on,o0,o1,ate,k=1,r=1.15){
    raios.visible=on;clarao.visible=on;if(!on)return
    feixe(0,o0,ate,r*(.85+.15*Math.sin(performance.now()*.05)));feixe(1,o1,ate,r);raios.instanceMatrix.needsUpdate=true;matRaio.uniforms.k.value=k
    clarao.position.copy(ate);clarao.scale.setScalar(9*r*(.9+.2*Math.random()));clarao.material.uniforms.k.value=k*.85
  }
  // Where a hand will come down, or the way of the wave.
  const alvo=mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Alvo gigante',transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{k:{value:0},t:time},vertexShader:chapa,
    fragmentShader:'varying vec2 q;uniform float k,t;void main(){float r=length(q);if(r>1.)discard;float e=smoothstep(.90,.925,r)*(1.-smoothstep(.975,1.,r)),c=1.05-.95*k,g=smoothstep(c-.07,c-.03,r)*(1.-smoothstep(c,c+.02,r)),a=atan(q.y,q.x),s=step(.5,fract(a*3.8197+t*.5))*smoothstep(.72,.74,r)*(1.-smoothstep(.82,.84,r));gl_FragColor=vec4(mix(vec3(1.,.24,.10),vec3(1.,.85,.3),g),max(max(e,g*.9),max(s*.8,.16+.16*k)));}'}),3,'Alvo gigante')

  function step(dt){
    for(let i=gotas.length-1;i>=0;i--){const o=gotas[i];o.age+=dt;if(o.age>o.tempo||o.p.y<AGUA-2&&o.v.y<0&&o.peso){gotas.splice(i,1);continue}o.v.y-=o.peso*dt;o.v.multiplyScalar(Math.exp(-(o.peso?.35:1.1)*dt));o.p.addScaledVector(o.v,dt)}
    for(let i=rodas.length-1;i>=0;i--){const o=rodas[i];o.age+=dt;if(o.age>o.tempo)rodas.splice(i,1)}
  }
  function draw(){
    let n=0;for(const o of gotas){const k=o.age/o.tempo,g=o.s*(.45+1.1*(1-(1-k)**2));agua.setMatrixAt(n,m.compose(o.p,q.identity(),s.set(g,g*o.alto,g)));vida.setXYZW(n++,o.forte*Math.min(1,k*9)*(1-k)**1.15,o.seed,o.seed*.12+k*.3,o.fundo)}
    agua.count=n;agua.visible=n>0;agua.instanceMatrix.needsUpdate=true;vida.needsUpdate=true
    n=0;for(const o of rodas){const k=o.age/o.tempo,r=o.r0+(o.r1-o.r0)*(1-(1-k)**1.7);aneis.setMatrixAt(n,m.compose(a.set(o.x,o.y+.02*n,o.z),q.identity(),s.set(r,1,r)));dados.setXYZW(n++,o.forte*Math.min(1,k*8)*(1-k),o.seed,o.larga,0)}
    aneis.count=n;aneis.visible=n>0;aneis.instanceMatrix.needsUpdate=true;dados.needsUpdate=true
  }
  function limpa(){gotas.length=rodas.length=0;for(const o of feitos)o.visible=false}
  function dispose(){for(const o of feitos){cena.remove(o);o.geometry.dispose();o.material.dispose()}}
  return {PORTA,porta,nuvens,gota,coluna,anel,escorre,onda,laser,alvo,step,draw,limpa,dispose}
}
