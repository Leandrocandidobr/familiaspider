// The cockpit, seen by whoever flies: drawn over the picture of the world, on
// a sheet of its own, so that it is the same over the city and among the
// stars. Eyes at nought, the nose of the ship to -z, metres.
import * as T from 'three'
import {Batch} from '../world/batch.js'
import {luzes,tintas,cor} from './tinta.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,PI,abs,min,max,exp,random}=Math,clamp=(x,a,b)=>max(a,min(b,x))
const ESCURO=0x2b2638,MEDIO=0x453d58,CLARO=0x6b6284,AMARELO=0xf2b51f,OSSO=0xe9e2d2,PRETO=0x15121d,VERMELHO=0xe2402f

export function cabine(renderer,{low,leve}={}){
  const cena=new T.Scene(),camera=new T.PerspectiveCamera(70,1,.03,60),u=luzes(),{material}=tintas(u,{sombra:false}),dentro=new T.Group(),alvo=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:low?0:4})
  cena.add(dentro);u.luzCeu.value.set(.42,.44,.62);u.luzChao.value.set(.30,.26,.36);u.luzSol.value.set(1.02,.95,.84)
  const mat=material({name:'Cabine',side:T.DoubleSide})

  // --- What it is built of -------------------------------------------------------
  const b=new Batch(),liso=(c,ao=1)=>({color:c,kind:0,ao}),metal=(c,ao=1)=>({color:c,kind:4,ao}),luz=(c)=>({color:c,kind:0,glow:1})
  const quad=(p,q,r,s,e)=>b.tri(p,q,r,e).tri(p,r,s,e)
  // A slab between two outlines of the same number of corners.
  const bloco=(A,B,e)=>{const n=A.length;for(let i=1;i<n-1;i++){b.tri(A[0],A[i+1],A[i],e);b.tri(B[0],B[i],B[i+1],e)}for(let i=0;i<n;i++){const j=(i+1)%n;quad(A[i],A[j],B[j],B[i],e)}}
  // The hood over the instruments, in three bends, and the face of them.
  const canto=[[-1.02,-.30,-.36],[-.92,-.31,-.72],[-.46,-.315,-1.02],[.46,-.315,-1.02],[.92,-.31,-.72],[1.02,-.30,-.36]],beira=[[-.80,-.335,-.34],[-.72,-.345,-.60],[-.36,-.35,-.80],[.36,-.35,-.80],[.72,-.345,-.60],[.80,-.335,-.34]],pe=[[-.70,-.80,-.20],[-.60,-.78,-.42],[-.30,-.76,-.56],[.30,-.76,-.56],[.60,-.78,-.42],[.70,-.80,-.20]]
  for(let i=0;i<5;i++){const lift=p=>[p[0],p[1]+.014,p[2]+.006];quad(canto[i],canto[i+1],lift(beira[i+1]),lift(beira[i]),liso(ESCURO));quad(lift(beira[i]),lift(beira[i+1]),beira[i+1],beira[i],liso(AMARELO));quad(beira[i],beira[i+1],pe[i+1],pe[i],liso(MEDIO,.72))
    quad([canto[i][0],canto[i][1]-.5,canto[i][2]-.02],[canto[i+1][0],canto[i+1][1]-.5,canto[i+1][2]-.02],canto[i+1],canto[i],metal(ESCURO))}
  // On the face of them: frames, rows of keys, levers.
  const face=(i,s,t,o=.006)=>{const p=beira[i],q=beira[i+1],r=pe[i],w=pe[i+1],x=[0,1,2].map(k=>(p[k]+(q[k]-p[k])*s)*(1-t)+(r[k]+(w[k]-r[k])*s)*t),e=V(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),f=V(r[0]-p[0],r[1]-p[1],r[2]-p[2]).normalize(),n=V().crossVectors(e,f).normalize();if(n.z<0)n.negate();return {x:V(...x).addScaledVector(n,o),e,f:V().crossVectors(n,e),n}}
  const folha=(i,s,t,w,h,e,o)=>{const {x,e:E,f:F}=face(i,s,t,o),c=(a,d)=>x.clone().addScaledVector(E,a*w/2).addScaledVector(F,d*h/2);quad(c(-1,-1),c(1,-1),c(1,1),c(-1,1),e)}
  const tecla=(i,s,t,w,h,e,alto=.012)=>{const {x,e:E,f:F,n}=face(i,s,t,.001),c=(a,d,o)=>x.clone().addScaledVector(E,a*w/2).addScaledVector(F,d*h/2).addScaledVector(n,o).toArray(),A=[c(-1,-1,0),c(1,-1,0),c(1,1,0),c(-1,1,0)],B=[c(-.8,-.8,alto),c(.8,-.8,alto),c(.8,.8,alto),c(-.8,.8,alto)];bloco(A,B,e)}
  const TELAS=[[2,.5,.36,.34,.225],[1,.52,.36,.30,.20],[3,.48,.36,.30,.20]]
  for(const [i,s,t,w,h] of TELAS){folha(i,s,t,w+.03,h+.03,metal(PRETO),.004)}
  for(let i=1;i<4;i++)for(let r=0;r<2;r++)for(let k=0;k<7;k++){const c=[AMARELO,OSSO,0x4fb6e0,VERMELHO,0x62c46a,OSSO,CLARO][(k*3+r+i)%7],lit=(k*5+r*3+i)%4===0;tecla(i,.13+.123*k,.80+.11*r,.032,.022,lit?luz(c):liso(c))}
  for(const s of [.07,.93])for(let k=0;k<3;k++)tecla(2,s,.18+.17*k,.034,.034,metal(k?CLARO:VERMELHO),.02)
  // The nose beyond the glass.
  bloco([[-.62,-.62,-1.10],[.62,-.62,-1.10],[.62,-.95,-1.10],[-.62,-.95,-1.10]],[[-.20,-.86,-3.5],[.20,-.86,-3.5],[.16,-1.0,-3.5],[-.16,-1.0,-3.5]],metal(OSSO));bloco([[-.17,-.60,-1.12],[.17,-.60,-1.12],[.17,-.66,-1.12],[-.17,-.66,-1.12]],[[-.07,-.835,-3.3],[.07,-.835,-3.3],[.07,-.87,-3.3],[-.07,-.87,-3.3]],liso(AMARELO))
  // The frame of the canopy.
  const viga=(p,q,l,e,h=l)=>{const d=V(...q).sub(V(...p)).normalize(),s=V().crossVectors(d,V(0,0,1)).normalize(),n=V().crossVectors(s,d),c=(o,a,k)=>V(...o).addScaledVector(s,a*l/2).addScaledVector(n,k*h/2).toArray();bloco([c(p,-1,-1),c(p,1,-1),c(p,1,1),c(p,-1,1)],[c(q,-1,-1),c(q,1,-1),c(q,1,1),c(q,-1,1)],e)}
  for(const s of [-1,1]){viga([s*.88,-.31,-.90],[s*.50,.60,-.74],.062,metal(ESCURO));viga([s*.895,-.29,-.88],[s*.515,.605,-.72],.016,liso(AMARELO));viga([s*.50,.60,-.74],[s*.46,.74,.30],.08,metal(ESCURO));viga([s*1.02,-.28,-.36],[s*.98,-.20,.60],.12,metal(MEDIO));viga([s*.98,-.24,-.10],[s*.60,.60,-.10],.06,metal(ESCURO));quad([s*1.05,-.24,-.50],[s*1.05,-.24,.70],[s*.95,-1.1,.70],[s*.95,-1.1,-.50],liso(ESCURO,.6))}
  viga([-.50,.60,-.74],[.50,.60,-.74],.060,metal(ESCURO));viga([-.50,.578,-.72],[.50,.578,-.72],.012,liso(AMARELO))
  // Floor and pedals, out of the light.
  quad([-1,-1.12,.6],[1,-1.12,.6],[1,-1.12,-1],[-1,-1.12,-1],liso(PRETO,.4))
  const casco=new T.Mesh(b.geometry(true),mat);casco.frustumCulled=false;dentro.add(casco)

  // --- The stick --------------------------------------------------------------------
  const m=new Batch(),manche=new T.Group();m.rod([0,-.40,0],[0,-.02,0],.022,metal(CLARO),10).rod([0,-.02,0],[0,.02,0],.034,metal(PRETO),12);for(const s of [-1,1]){m.rod([0,0,0],[s*.125,.018,.01],.016,metal(PRETO),10).rod([s*.135,-.062,.018],[s*.150,.072,-.006],.019,liso(PRETO),12).rod([s*.150,.072,-.006],[s*.151,.082,-.008],.021,liso(VERMELHO),12)}m.rod([0,.0,.03],[0,.0,.042],.022,luz(AMARELO),14)
  manche.add(new T.Mesh(m.geometry(true),mat));manche.position.set(0,-.44,-.455);manche.rotation.x=.22;dentro.add(manche)

  // --- The capybara on the dash, whose head never stops -------------------------------
  const pe_=new Batch(),cab=new Batch(),pelo={color:0x9a6a42,kind:0},pelo2={color:0x7c5232,kind:0}
  pe_.rod([0,0,0],[0,.010,0],.040,metal(AMARELO),18).sphere(0,.038,.004,.034,.030,.042,pelo,12,8);for(const s of [-1,1]){pe_.sphere(s*.020,.016,-.030,.010,.012,.014,pelo2,8,6).sphere(s*.022,.016,.030,.012,.012,.016,pelo2,8,6)}pe_.rod([0,.060,-.018],[0,.078,-.022],.007,metal(OSSO),8)
  cab.sphere(0,.022,0,.026,.024,.030,pelo,12,9).sphere(0,.013,-.032,.020,.016,.020,pelo2,10,8);for(const s of [-1,1]){cab.sphere(s*.019,.044,.010,.006,.008,.005,pelo2,8,6).sphere(s*.0195,.028,-.020,.0045,.0045,.0045,{color:0x120d0a,kind:0},8,6).sphere(s*.007,.018,-.050,.003,.003,.003,{color:0x2a1a12,kind:0},6,5)}
  // Goggles of a pilot.
  for(const s of [-1,1])cab.sphere(s*.012,.041,-.018,.011,.008,.009,{color:0x5fc0ff,kind:8},10,7);cab.rod([-.026,.040,-.004],[.026,.040,-.004],.005,liso(PRETO),8)
  const capi=new T.Group(),cabeca=new T.Group();capi.add(new T.Mesh(pe_.geometry(true),mat));cabeca.add(new T.Mesh(cab.geometry(true),mat));cabeca.position.set(0,.078,-.022);capi.add(cabeca);capi.position.set(.205,-.300,-.835);capi.rotation.y=PI+.35;capi.scale.setScalar(1.25);dentro.add(capi)

  // --- Ribbons hung from the frame, for luck -------------------------------------------
  const fitas=[[-.030,0x2fa84f],[0,0xf2c21f],[.030,0x2f6fe0]].map(([x,c],i)=>{const g=new T.PlaneGeometry(.018,.15,1,8);g.translate(0,-.075,0);const n=g.attributes.position.count,k=cor(c),co=new Float32Array(3*n),su=new Float32Array(3*n);for(let j=0;j<n;j++){co.set([k.x,k.y,k.z],3*j);su[3*j+2]=1}g.setAttribute('color',new T.BufferAttribute(co,3));g.setAttribute('surface',new T.BufferAttribute(su,3));const o=new T.Mesh(g,mat);o.position.set(.27+x,.57,-.72);o.frustumCulled=false;dentro.add(o);return {o,base:g.attributes.position.array.slice(),a:0,v:0,b:0,w:0,i}})

  // --- Screens ----------------------------------------------------------------------------
  const telas=TELAS.map(([i,s,t,w,h],k)=>{
    const c=document.createElement('canvas');c.width=k?192:256;c.height=k?128:170;const tex=new T.CanvasTexture(c);tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
    const {x,e,f,n}=face(i,s,t,.0085),o=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({name:'Tela da cabine',uniforms:{t:{value:tex},ruim:{value:0},time:u.time},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D t;uniform float ruim,time;varying vec2 q;void main(){vec2 p=q;float l=floor(q.y*46.),g=fract(sin(l*12.98+floor(time*24.)*3.7)*43758.5);p.x+=(g-.5)*.16*ruim*step(.55,g);vec3 c=texture2D(t,p).rgb*(.90+.14*sin(q.y*300.));c+=ruim*vec3(.5,.10,.04)*step(.90,g);gl_FragColor=vec4(c*1.12,1.);}'}))
    o.position.copy(x);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(e,f.clone().multiplyScalar(f.y>0?1:-1),n));dentro.add(o);return {c,x:c.getContext('2d'),tex,o}})
  // --- Fire on the glass, and the white of the clouds ----------------------------------------
  const chama={value:0},foco={value:new T.Vector2(0,-.1)},nevoa={value:0},aspecto={value:1},tomC={value:V(1,1,1)}
  const fogo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Fogo no vidro',transparent:true,depthTest:false,depthWrite:false,uniforms:{time:u.time,chama,foco,nevoa,aspecto,tomC},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 q;uniform float time,chama,nevoa,aspecto;uniform vec2 foco;uniform vec3 tomC;
      float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
      float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){
        vec2 p=(q-foco)*vec2(aspecto,1.);float r=length(p);vec2 d=p/max(r,1e-3);vec3 c=vec3(0.);float a=0.;
        if(chama>.003){
          // Tongues of it, torn from the nose outwards.
          float t=time*3.4,z=log(r+.08)*2.1;float w=n(vec3(d*2.3,z*1.2-t*.7)),f=n(vec3(d*(3.4+w*1.5),z*1.7-t*1.5))*.55+n(vec3(d*8.5,z*3.6-t*2.7))*.30+n(vec3(d*19.,z*6.-t*4.4))*.15;
          float borda=smoothstep(.05,1.15,r+.22*max(0.,-p.y)),e=f+borda*.56-1.02+chama*.56,l=smoothstep(.0,.62,e);
          c=mix(vec3(.72,.10,.02),vec3(1.,.42,.06),smoothstep(.05,.45,l));c=mix(c,vec3(1.,.80,.34),smoothstep(.50,.90,l));c=mix(c,vec3(1.15,1.05,.78),smoothstep(.93,1.,l)*.8);
          a=l*min(1.,chama*1.5);
          // Sparks.
          float s=n(vec3(d*46.,z*9.-t*7.));s=smoothstep(.86,.93,s)*smoothstep(.1,.5,r)*chama;c=mix(c,vec3(1.3,1.0,.55),s);a=max(a,s);
          c=mix(c,vec3(1.,.40,.10),(1.-a)*.8);a=max(a,chama*.20*(.6+.8*borda));
        }
        if(nevoa>.003){float f=n(vec3(d*2.,log(r+.1)*1.6-time*2.2))*.6+n(vec3(d*5.,log(r+.1)*3.-time*3.6))*.4,k=clamp(nevoa*1.35-(1.-f)*.5*(1.-nevoa),0.,1.);c=mix(c,tomC*(.90+.14*f),k);a=max(a,k);}
        gl_FragColor=vec4(c*a,a);
      }`,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}))
  fogo.frustumCulled=false;fogo.renderOrder=-5
  const antes=new T.Scene();antes.add(fogo)
  // --- Laid over the picture ----------------------------------------------------------------
  const plana=new T.OrthographicCamera(-1,1,1,-1,0,1),folha_=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Cabine por cima',transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:alvo.texture},some:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;uniform float some;varying vec2 q;void main(){vec4 c=texture2D(t,q);vec3 x=max(vec3(0.),c.rgb-.8*c.a);gl_FragColor=vec4(min(c.rgb,vec3(.8*c.a))+x/(1.+x*1.8),c.a)*some;}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})),porCima=new T.Scene()
  folha_.frustumCulled=false;porCima.add(folha_)

  const treme=V(),tremeR=V(),onda=(t,f,s)=>sin(t*f+s)*.6+sin(t*f*1.73+s*2.1)*.4,estado={olharX:0,olharY:0}
  let t=0,tela=0,molaX=0,molaV=0,molaZ=0,molaW=0
  return {cena,camera,u,dentro,manche,alvo,chama,foco,nevoa,tomC,estado,fov:70,
    // The pilot's own body goes in here (index.js).
    tamanho(w,h){if(alvo.width!==w||alvo.height!==h)alvo.setSize(w,h);camera.aspect=aspecto.value=w/h;this.fov=w<h?80:58;camera.fov=w<h?100:66;camera.updateProjectionMatrix()},
    // `s`: how the ship goes: {tremor, vira, sobe, gx, gy, calor, solL}.
    passo(dt,s,desenhaTelas){
      t+=dt;u.time.value=t;const k=s.tremor
      treme.set(onda(t,47,0)*.010,onda(t,61,2)*.013,onda(t,39,4)*.008).multiplyScalar(k);tremeR.set(onda(t,53,1)*.012,onda(t,43,3)*.009,onda(t,31,5)*.020).multiplyScalar(k)
      // The cockpit lags behind the way it is turned, and leans.
      dentro.position.set(-s.vira*.018,s.sobe*.012,s.empurra*.03).add(treme);dentro.rotation.set(tremeR.x-s.sobe*.012,tremeR.y+s.vira*.018,tremeR.z)
      manche.rotation.set(.22-s.sobe*.20+tremeR.x*2,0,-s.vira*.42+tremeR.z*2)
      camera.position.set(-treme.x*.5,-treme.y*.5,0);camera.rotation.set(estado.olharY,estado.olharX,-s.vira*.03+tremeR.z*.6,'YXZ')
      molaV+=(-molaX*210-molaV*2.4+s.vira*-26+onda(t,37,2)*k*90)*dt;molaX+=molaV*dt;molaW+=(-molaZ*240-molaW*2.2+s.sobe*22+onda(t,41,7)*k*110-s.empurra*30)*dt;molaZ+=molaW*dt;molaX=clamp(molaX,-.6,.6);molaZ=clamp(molaZ,-.6,.6);cabeca.rotation.set(molaZ,molaX*.6,molaX)
      for(const f of fitas){f.v+=(-f.a*70-f.v*2.6-s.vira*13+onda(t,29+f.i*3,f.i)*k*60)*dt;f.a+=f.v*dt;f.w+=(-f.b*70-f.w*2.6+s.empurra*16+onda(t,33+f.i*2,f.i+3)*k*46)*dt;f.b+=f.w*dt;const p=f.o.geometry.attributes.position,B=f.base;for(let i=0;i<p.count;i++){const y=B[3*i+1],q=-y/.15;p.array[3*i]=B[3*i]*cos(f.a*q)+y*-sin(f.a*q);p.array[3*i+1]=y*cos(f.a*q);p.array[3*i+2]=y*-sin(f.b*q)+.004*sin(q*7+t*3+f.i)}p.needsUpdate=true}
      const ruim=clamp(s.calor*1.1-.25,0,1);for(const q of telas)q.o.material.uniforms.ruim.value=ruim
      tela-=dt;if(tela<0&&desenhaTelas){tela=leve?.25:.12;telas.forEach((q,i)=>{desenhaTelas(q.x,q.c.width,q.c.height,i);q.tex.needsUpdate=true})}
      if(s.solL)u.sol.value.copy(s.solL)
      // The fire outside lights it from the glass.
      const L=u.lampada.value[0];if(s.calor>.02){L.set(0,.1,-1.5,1/9);u.lampadaCor.value[0].set(1.5,.62,.18).multiplyScalar(s.calor*(.8+.25*onda(t,23,1)))}else L.w=0
    },
    desenha(destino=null,some=1){
      const w=renderer.getRenderTarget(),au=renderer.autoClear;renderer.autoClear=false;renderer.setRenderTarget(alvo);renderer.setClearColor(0,0);renderer.clear();if(chama.value>.003||nevoa.value>.003)renderer.render(antes,plana);renderer.clearDepth();renderer.render(cena,camera);folha_.material.uniforms.some.value=some;renderer.setRenderTarget(destino);renderer.render(porCima,plana);renderer.setRenderTarget(w);renderer.autoClear=au
    }}
}
