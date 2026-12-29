// The things of a call for help: the fire engine, a balcony at a window, a
// cat, a kite, a balloon, a handbag, the ring on the ground where whoever is
// carried is set down, a shaft of light over it, and the bubble a hero is
// kept in.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {veiculos} from './veiculos.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const tinta=(color,glow=0)=>({color,kind:'paint',glow}),ferro=(color,glow=0)=>({color,kind:'iron',glow}),liso=(color,glow=.1)=>({color,kind:'plain',glow}),luz=color=>({color,kind:'light',glow:1}),vidro={color:0x2b3f4c,kind:'glass',glow:.05}

export function coisas(ctx){
  const cena=ctx.scene,time=ctx.u.time
  const mat=ctx.material({name:'Chamados',side:T.DoubleSide,dynamic:true})
  const malha=(b,nome,sombra=true)=>{const m=new T.Mesh(b.geometry(true),mat);m.name=nome;m.castShadow=sombra;m.receiveShadow=true;m.userData.dynamic=true;return m}
  const texto=(linhas,w,h,{fundo=null,cor='#fff',fonte='900 92px "Barlow Condensed",system-ui,sans-serif'}={})=>{
    const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');if(fundo){g.fillStyle=fundo;g.fillRect(0,0,c.width,c.height)}
    g.font=fonte;g.textAlign='center';g.textBaseline='middle';g.fillStyle=cor;linhas.forEach((t,i)=>g.fillText(t,c.width/2,c.height*(i+.54)/linhas.length,c.width*.94))
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.userData.dynamic=true
    return new T.ShaderMaterial({name:'Letras do caminhão',side:T.DoubleSide,uniforms:{t:{value:t},night:ctx.u.night,sun:ctx.u.sun},vertexShader:'varying vec2 q;varying vec3 n;void main(){q=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D t;uniform float night;uniform vec3 sun;varying vec2 q;varying vec3 n;void main(){vec4 c=texture2D(t,q);if(c.a<.5)discard;float k=mix(.72,1.05,smoothstep(-.1,.3,dot(n,sun)));gl_FragColor=vec4(c.rgb*k*mix(1.,.55,night),0.);}'})
  }

  // --- The fire engine: its nose to +z, eight metres and a half of it ---------
  let motorro=null
  function caminhao(){
    if(motorro)return motorro.clone(true)
    const b=new Batch(),V1=tinta(0xd0201c),V2=tinta(0xa81614),B=tinta(0xf3efe6),A=tinta(0xf4c52b),P=ferro(0x1b1c20),C=ferro(0xb9bec4),W=1.24
    // The frame, and the wheels under it.
    b.box(0,.62,-.1,2.1,.22,8.3,P)
    for(const z of [2.75,-1.55,-2.75])for(const s of [-1,1]){
      b.rod([s*(W-.30),.50,z],[s*(W+.02),.50,z],.50,{color:0x17171a,kind:'cloth'},20).rod([s*(W+.01),.50,z],[s*(W+.05),.50,z],.27,C,14).rod([s*(W+.04),.50,z],[s*(W+.09),.50,z],.09,A,10)
      for(let k=0;k<6;k++){const a=k*Math.PI/6,c=Math.cos(a),q=Math.sin(a);b.quad([s*(W+.012),.50+.60*q,z+.60*c],[s*(W+.012),.50+.60*Math.sin(a+Math.PI/6),z+.60*Math.cos(a+Math.PI/6)],[s*(W+.012),.50+.53*Math.sin(a+Math.PI/6),z+.53*Math.cos(a+Math.PI/6)],[s*(W+.012),.50+.53*q,z+.53*c],P)}
    }
    // The cab: a high forehead of glass.
    const z0=1.75,z1=4.05;b.box(0,1.16,(z0+z1)/2,2*W,1.00,z1-z0,V1).box(0,2.72,(z0+z1)/2-.02,2*W,.26,z1-z0-.10,V1)
    b.quad([-W,1.66,z1],[W,1.66,z1],[W-.04,2.62,z1-.16],[-W+.04,2.62,z1-.16],vidro)
    for(const s of [-1,1]){
      b.quad(s>0?[W,1.66,z1]:[-W,1.66,z0],s>0?[W,1.66,z0]:[-W,1.66,z1],s>0?[W-.02,2.62,z0]:[-W+.02,2.62,z1-.16],s>0?[W-.02,2.62,z1-.16]:[-W+.02,2.62,z0],vidro)
      for(const z of [z0+.06,(z0+z1)/2-.02])b.box(s*(W-.02),2.14,z,.09,.98,.12,V1);b.beam([s*(W-.05),1.64,z1-.02],[s*(W-.07),2.64,z1-.18],.13,.13,V1)
      // The mirror, the handle, the step.
      b.box(s*(W+.20),2.16,z1-.10,.10,.42,.22,P).rod([s*W,2.34,z1-.16],[s*(W+.20),2.30,z1-.10],.025,P,6).box(s*(W+.015),1.46,z0+.42,.03,.05,.26,C).box(s*(W-.06),.62,z0+.7,.28,.08,.9,C)
      b.box(s*.88,1.02,z1+.02,.42,.24,.06,P).sphere(s*.88,1.02,z1+.05,.115,.10,.06,luz(0xfff1c8),12,8).box(s*1.12,1.02,z1+.03,.10,.18,.05,luz(0xff9a2a))
    }
    b.box(0,.74,z1+.12,2.5,.34,.26,B).box(0,1.02,z1+.03,1.12,.30,.05,P);for(let k=-2;k<=2;k++)b.box(0,1.02+k*.055,z1+.06,1.06,.02,.02,C)
    b.box(0,1.36,z1+.01,2*W+.01,.16,.03,B)
    // The body: lockers with shutters, a white band all round, chequers at its foot.
    const y0=.86,y1=2.70,d0=-4.10,d1=1.62;b.box(0,(y0+y1)/2,(d0+d1)/2,2*W,y1-y0,d1-d0,V1).box(0,y1+.05,(d0+d1)/2,2*W+.06,.10,d1-d0+.04,V2)
    for(const s of [-1,1]){
      b.box(s*(W+.008),1.42,(d0+d1)/2,.02,.20,d1-d0,B).box(s*(W+.010),1.29,(d0+d1)/2,.02,.045,d1-d0,A)
      for(let k=0;k<4;k++){const z=d1-.78-k*1.38;b.box(s*(W+.012),2.10,z,.03,.98,1.20,C);for(let j=0;j<7;j++)b.box(s*(W+.030),1.69+.14*j,z,.012,.020,1.16,ferro(0x878d94));b.box(s*(W+.036),1.70,z,.02,.05,.24,P)}
      b.box(s*(W-.10),.92,(d0+d1)/2,.22,.05,d1-d0-.2,ferro(0x9aa0a6))
      for(const z of [d0+.12])b.box(s*(W-.16),1.10,z-.14,.20,.34,.05,luz(0xff3020)).box(s*(W-.16),1.44,z-.14,.20,.16,.05,luz(0xff9a2a))
    }
    for(let k=0;k<8;k++)b.box(-1.05+.30*k,1.05,d0-.03,.30,.18,.03,k%2?V1:B);b.box(0,1.95,d0-.03,1.5,1.2,.04,C);for(let j=0;j<8;j++)b.box(0,1.44+.145*j,d0-.055,1.46,.02,.02,ferro(0x878d94))
    // The ladder on its back, two hose reels, the bar of lights.
    const e=ferro(0xd9dde0),Y=y1+.36;for(const x of [-.42,-.30,.30,.42])b.box(x,Y+(Math.abs(x)>.4?0:.16),-1.0,.06,.12,6.3,e);for(let k=0;k<17;k++)b.rod([-.42,Y,-4.0+k*.37],[.42,Y,-4.0+k*.37],.028,e,6);for(const z of [-3.4,.9])b.box(0,y1+.18,z,1.1,.26,.16,P)
    for(const s of [-1,1]){b.rod([s*.88,y1+.34,-2.7],[s*.88,y1+.34,-2.05],.27,tinta(0xf0e2b8),16).rod([s*.88,y1+.34,-2.74],[s*.88,y1+.34,-2.70],.33,P,16).rod([s*.88,y1+.34,-2.05],[s*.88,y1+.34,-2.01],.33,P,16)}
    b.box(0,2.92,z1-.9,1.7,.12,.34,P)
    const o=new T.Group();o.name='Caminhão dos bombeiros';o.add(malha(b,'Caminhão'))
    // Its lamps go round: one side, then the other.
    for(const s of [-1,1]){const l=new Batch();l.box(s*.46,3.05,z1-.9,.72,.19,.28,luz(s>0?0xff2a1c:0x3a7bff));const m=malha(l,'Giroflex',false);m.userData.lado=s;o.add(m)}
    const nome=texto(['BOMBEIROS'],4.0,.62),tel=texto(['193'],1.0,.5)
    for(const s of [-1,1]){const p=new T.Mesh(new T.PlaneGeometry(3.7,.50),nome);p.position.set(s*(W+.045),2.48,-1.2);p.rotation.y=s*Math.PI/2;p.userData.dynamic=true;p.position.y=1.085;p.scale.set(.9,.72,1);o.add(p);const n=new T.Mesh(new T.PlaneGeometry(.8,.4),tel);n.position.set(s*(W+.03),1.12,2.55);n.rotation.y=s*Math.PI/2;n.userData.dynamic=true;o.add(n)}
    const f=new T.Mesh(new T.PlaneGeometry(1.8,.34),nome);f.position.set(0,2.745,z1-.055);f.userData.dynamic=true;o.add(f)
    motorro=o;return o.clone(true)
  }

  // --- A balcony, its floor's top at 0, its back to the wall at z=0 ------------------
  let sacada=null
  function varanda(){
    if(!sacada){const b=new Batch(),L=2.5,F=1.25,p=tinta(0xe9e3d6),i=ferro(0x2b2d33);b.box(0,-.09,F/2,L,.18,F,p).box(0,-.03,F+.01,L+.06,.07,.08,tinta(0xc9c2b2));for(const s of [-1,1])b.beam([s*.95,-.16,F*.85],[s*.95,-.62,.05],.12,.12,p)
      for(let k=0;k<=8;k++)b.box(-L/2+.05+k*(L-.10)/8,.48,F-.05,.035,.96,.035,i);for(const s of [-1,1])for(let k=0;k<3;k++)b.box(s*(L/2-.05),.48,.18+k*.42,.035,.96,.035,i);b.box(0,.98,F-.05,L,.06,.07,i);for(const s of [-1,1])b.box(s*(L/2-.05),.98,F/2,.07,.06,F-.06,i)
      sacada=b.geometry(true)}
    const m=new T.Mesh(sacada,mat);m.name='Varanda do resgate';m.castShadow=m.receiveShadow=true;m.userData.dynamic=true;return m
  }

  // --- A painter's scaffold: hung by the top of its near frame, which is its middle ----
  let prancha=null
  function andaime(alto){
    if(!prancha){
      const b=new Batch(),L=4.2,Y=-1.25,m={color:0xb98a52,kind:'wood'},a=ferro(0xf0b429,.05),c=ferro(0x8d939a);for(let k=0;k<4;k++)b.box(L/2,Y,-.27+.18*k,L+.3,.06,.165,m);for(const x of [.1,L/2,L-.1])b.box(x,Y-.06,0,.10,.07,.80,c)
      for(const x of [0,L]){for(const z of [-.36,.36])b.rod([x,Y,z],[x,-.12,z*.55],.028,a,6);b.rod([x,-.12,-.2],[x,-.12,.2],.028,a,6).rod([x,-.12,0],[x,.02,0],.035,c,6)}
      for(const z of [-.36,.36]){for(const h of [.48,.92])b.rod([0,Y+h,z*(1-.36*h)],[L,Y+h,z*(1-.36*h)],.022,a,6);b.rod([L/2,Y,z],[L/2,Y+.92,z*.67],.022,a,6)}
      // A pail of paint that has tipped over, tied on; a roller; the end of the rope that broke.
      const t=tinta(0x2f7fd8,.08);b.rod([1.1,Y+.05,.08],[1.1,Y+.33,.08],.13,ferro(0xd7dbe0),12,.15).rod([1.1,Y+.31,.08],[1.1,Y+.335,.08],.135,t,12).rod([1.7,Y+.06,-.1],[2.3,Y+.09,.12],.018,m,6).rod([2.26,Y+.09,-.02],[2.36,Y+.09,.26],.05,t,8)
      b.rod([L,.02,0],[L+.05,.42,.03],.020,{color:0xe9e0c8,kind:'cloth'},6).rod([L+.05,.42,.03],[L+.16,.60,.10],.012,{color:0xe9e0c8,kind:'cloth'},5).rod([L+.05,.42,.03],[L-.05,.62,-.04],.010,{color:0xe9e0c8,kind:'cloth'},5);prancha=b.geometry(true)
    }
    const o=new T.Group(),t=new T.Group(),m=new T.Mesh(prancha,mat),r=new Batch();o.name='Andaime';m.castShadow=m.receiveShadow=true;m.userData.dynamic=true;t.add(m);r.rod([0,0,0],[0,alto,0],.022,{color:0xe9e0c8,kind:'cloth'},6);const corda=malha(r,'Corda do andaime');o.add(t,corda);Object.assign(o.userData,{tabua:t,corda});return o
  }
  // The arm on the roof one of its ropes comes down from; on one, what is left of it.
  function braco(solta){
    const b=new Batch(),c=ferro(0xf0b429,.05);b.box(0,0,-.75,.12,.14,1.7,c).box(0,-.14,-1.35,.5,.16,.5,ferro(0x5b6068)).rod([0,.0,.02],[0,-.12,.02],.05,ferro(0x8d939a),8);if(solta)b.rod([0,-.1,.02],[.05,-.9,.05],.020,{color:0xe9e0c8,kind:'cloth'},6).rod([.05,-.9,.05],[.16,-1.35,.02],.014,{color:0xe9e0c8,kind:'cloth'},5)
    return malha(b,'Braço do andaime')
  }
  // --- Animals: a body that breathes, a head that turns, a tail that goes -------------------
  const peles={pacoca:{a:0xe8973c,b:0xf8e7cd,c:0xb9621f},mochi:{a:0xf4efe6,b:0xffffff,c:0x4a4a52},pipoca:{a:0xf6f0e4,b:0xffffff,c:0x9a5a2c}}
  function bicho(tipo='gato',pele='pacoca'){
    const {a,b:B,c}=peles[pele]??peles.pacoca,A=liso(a),M=liso(B),C=liso(c),preto=liso(0x17141a,.02),rosa=liso(0xf08a8a),o=new T.Group(),k=tipo==='gato'
    const corpo=new Batch();corpo.sphere(0,.26,-.02,.125,.13,.22,A,14,10).sphere(0,.23,.10,.10,.115,.10,M,12,8)
    for(const s of [-1,1])for(const z of [.12,-.14])corpo.rod([s*.075,.22,z],[s*.080,.02,z+.01],.038,A,8,.032).sphere(s*.080,.025,z+.025,.042,.028,.055,M,8,6)
    if(k)for(const z of [-.12,-.03,.06])corpo.box(0,.375,z,.13,.035,.035,C);else corpo.sphere(.05,.33,-.10,.09,.075,.10,C,10,7)
    const cabeca=new Batch();cabeca.sphere(0,0,0,.125,.112,.108,A,14,10).sphere(0,-.035,.085,k?.058:.062,.042,k?.045:.075,M,10,7).sphere(0,-.018,k?.128:.158,.018,.013,.012,k?rosa:preto,8,6)
    for(const s of [-1,1]){
      cabeca.sphere(s*.050,.018,.092,.021,.026,.014,preto,8,6).sphere(s*.044,.028,.104,.006,.007,.004,liso(0xffffff,.8),6,5)
      if(k){cabeca.rod([s*.075,.075,0],[s*.095,.185,-.01],.045,A,8,.004).rod([s*.076,.080,.012],[s*.092,.160,.004],.026,rosa,6,.003);for(const y of [-.03,-.045])cabeca.rod([s*.05,y,.10],[s*.17,y*1.4+.01,.10],.0035,M,4)}
      else cabeca.sphere(s*.118,-.005,-.01,.030,.085,.050,C,8,7)
    }
    if(k)for(const x of [-.035,0,.035])cabeca.box(x,.098,.035,.014,.02,.07,C)
    else cabeca.rod([0,-.075,.115],[0,-.10,.135],.022,rosa,8,.018)
    const rabo=new Batch();let p=[0,0,0];const N=k?7:4;for(let i=1;i<=N;i++){const u=i/N,q=k?[0,.05*i-.008*i*i*.5,-.055*i+.0045*i*i]:[0,.055*i,-.035*i];rabo.rod(p,q,k?.026-.010*u:.028-.014*u,i%2||!k?A:C,8,k?.026-.010*u:.028-.014*(u+.2));p=q}
    const mc=malha(corpo,'Bicho'),mh=malha(cabeca,'Cabeça'),mr=malha(rabo,'Rabo');mh.position.set(0,.40,.20);mr.position.set(0,.31,-.21);o.add(mc,mh,mr);o.name=tipo
    // `calmo`: 0 frightened, 1 at ease.
    o.userData.passo=(t,calmo=0)=>{mr.rotation.z=(k?.35:.9)*Math.sin(t*(k?2.2:13));mr.rotation.x=k?-.25+.18*Math.sin(t*1.3):.2;mh.rotation.y=.45*Math.sin(t*(calmo?.7:2.1));mh.rotation.x=calmo?.05:-.12+.06*Math.sin(t*3);mc.scale.y=1+.025*Math.sin(t*(calmo?2.2:9));mh.position.y=.40+.006*Math.sin(t*(calmo?2.2:9))}
    return o
  }
  // --- Lost up there: a kite, a balloon, a ball; and a bag --------------------------------
  function pipa(){
    const b=new Batch(),c=[0xe8332a,0xf5c62c,0x2f7fd8,0x35a45a].map(x=>({color:x,kind:'paper',glow:.12})),pau={color:0xc9a06a,kind:'wood'},H=.62,L=.52,y0=.18
    b.tri([0,H,0],[-L,y0,0],[0,y0,0],c[0]).tri([0,H,0],[0,y0,0],[L,y0,0],c[1]).tri([-L,y0,0],[0,-H,0],[0,y0,0],c[2]).tri([L,y0,0],[0,y0,0],[0,-H,0],c[3])
    b.rod([0,H,.012],[0,-H,.012],.010,pau,5).rod([-L,y0,.012],[L,y0,.012],.010,pau,5)
    const rab=new Batch();for(let i=0;i<9;i++){const y=-.14*i,x=.06*Math.sin(i*1.1),x2=.06*Math.sin((i+1)*1.1);rab.rod([x,y,0],[x2,y-.14,0],.007,pau,4);const k=c[i%4];rab.tri([x2,y-.14,0],[x2-.10,y-.09,0],[x2-.10,y-.19,0],k).tri([x2,y-.14,0],[x2+.10,y-.09,0],[x2+.10,y-.19,0],k)}
    const o=new T.Group(),m=malha(b,'Pipa'),r=malha(rab,'Rabiola');r.position.y=-H;o.add(m,r);o.name='pipa';o.userData.mao=.50;o.userData.passo=t=>{m.rotation.set(-.25+.06*Math.sin(t*2.1),.12*Math.sin(t*1.3),.10*Math.sin(t*1.7));r.rotation.set(.25*Math.sin(t*2.7),0,.30*Math.sin(t*2.0))};return o
  }
  function balao(cor=0xe8332a){
    const b=new Batch(),c={color:cor,kind:'ceramic',glow:.16};b.sphere(0,.52,0,.34,.42,.34,c,22,16).rod([0,.11,0],[0,.05,0],.020,c,8,.050);for(let i=0;i<8;i++)b.rod([.03*Math.sin(i*.9),.05-.13*i,.02*Math.cos(i)],[.03*Math.sin((i+1)*.9),.05-.13*(i+1),.02*Math.cos(i+1)],.006,liso(0xf6f2e8),4)
    const o=new T.Group();o.add(malha(b,'Balão'));o.name='balao';o.userData.mao=.62;o.userData.passo=t=>{o.children[0].rotation.set(.08*Math.sin(t*1.3),0,.10*Math.sin(t*1.7))};return o
  }
  function bolsa(cor=0xb8234a){
    const b=new Batch(),c={color:cor,kind:'cloth',glow:.10},d=ferro(0xe2b33c,.2);b.box(0,.17,0,.46,.32,.17,c).box(0,.34,0,.40,.06,.13,c).box(0,.24,.09,.44,.14,.02,{color:0x8c1636,kind:'cloth',glow:.08}).box(0,.17,.105,.08,.08,.02,d)
    let p=null;for(let i=0;i<=10;i++){const a=Math.PI*i/10,q=[.17*Math.cos(a),.36+.22*Math.sin(a),0];if(p)b.rod(p,q,.016,{color:0x8c1636,kind:'cloth'},6);p=q}
    const o=new T.Group();o.add(malha(b,'Bolsa'));o.name='bolsa';o.userData.mao=-.57;o.userData.passo=()=>{};return o
  }

  // --- Signs: where to go, whom to fetch ------------------------------------------------------------
  // The ring they are set down in, on the ground: `icone` 0 a cross, 1 a heart.
  function roda(raio=4.2,cor=[.25,1.,.42],icone=0){
    const m=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),ctx.mark(new T.ShaderMaterial({name:'Roda de entrega',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{t:time,cor:{value:new T.Vector3(...cor)},k:{value:1},icone:{value:icone}},
      vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float t,k,icone;uniform vec3 cor;varying vec2 q;
        float cora(vec2 p){p*=1.25;p.y=-p.y+.12;p.x=abs(p.x);float a=atan(p.x,p.y)/3.1416;float r=length(p),h=abs(a),d=(13.*h-22.*h*h+10.*h*h*h)/(6.-5.*h);return smoothstep(-.02,.02,d*1.05-r);}
        void main(){float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x),w=fwidth(r)+.002,u=fract(t*.55);
          float fora=smoothstep(.88-w,.88,r)*(1.-smoothstep(.97,.97+w,r)),onda=smoothstep(.10,.0,abs(r-u*.9))*(1.-u)*step(r,.9),traco=smoothstep(.72,.72+w,r)*(1.-smoothstep(.78,.78+w,r))*step(.42,fract(a*1.9099+t*.18));
          float s=icone<.5?max(step(abs(q.x),.09)*step(abs(q.y),.27),step(abs(q.y),.09)*step(abs(q.x),.27)):cora(q*3.1);
          float A=max(max(fora,traco*.8),max(onda*.55,max(s*.95,.16)));vec3 c=mix(cor,vec3(1.),max(s*.75,fora*.25));gl_FragColor=vec4(c*1.15,A*k*.92);}`})))
    m.scale.setScalar(raio);m.renderOrder=3;m.userData.dynamic=true;m.name='Roda de entrega';m.frustumCulled=false;return m
  }
  const cone=new T.CylinderGeometry(.55,1.0,90,20,1,true).translate(0,45,0)
  // A shaft of light, seen from far, gone from near.
  function farol(cor=[.35,1.3,.55],largo=1){
    const m=new T.Mesh(cone,new T.ShaderMaterial({name:'Farol do chamado',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:time,cor:{value:new T.Vector3(...cor)},k:{value:1}},
      vertexShader:'varying vec2 q;varying float near;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);near=smoothstep(7.,30.,distance(p.xz,cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader:'uniform float t,k;uniform vec3 cor;varying vec2 q;varying float near;void main(){float a=(.06+.94*near)*(1.-q.y)*(1.-q.y)*(.7+.3*sin(q.y*46.-t*5.));gl_FragColor=vec4(cor*a*.5*k,1.);}'}))
    m.scale.set(largo,1,largo);m.frustumCulled=false;m.renderOrder=4;m.userData.dynamic=true;m.name='Farol do chamado';return m
  }
  // Over whoever is waiting: an arrow that hops.
  let ponta=null
  function seta(cor=0xffd23c){
    if(!ponta){const b=new Batch(),c=liso(0xffffff,.55);b.rod([0,.02,0],[0,.40,0],.02,c,14,.27).rod([0,.40,0],[0,.66,0],.105,c,12,.105);ponta=b.geometry(true)}
    const m=new T.Mesh(ponta,new T.ShaderMaterial({name:'Seta do resgate',uniforms:{cor:{value:new T.Color(cor)}},vertexShader:'varying vec3 n;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform vec3 cor;varying vec3 n;void main(){float k=.72+.38*smoothstep(-.4,.5,n.y+.5*n.x);gl_FragColor=vec4(cor*k*1.15,0.);}'}))
    m.userData.dynamic=true;m.name='Seta do resgate';m.renderOrder=2;return m
  }
  // The bubble: a skin of light with a web of sparks, that a blow cannot open
  // while those who made it stand.
  function bolha(raio=1.75,cor=[.30,1.15,.45]){
    const o=new T.Group(),u={t:time,cor:{value:new T.Vector3(...cor)},k:{value:1},bate:{value:0}}
    const m=new T.Mesh(new T.IcosahedronGeometry(1,5),ctx.beam(new T.ShaderMaterial({name:'Bolha de energia',side:T.DoubleSide,uniforms:u,
      vertexShader:'uniform float t,bate;varying vec3 n,e,p;void main(){p=position;vec3 P=position*(1.+.018*sin(t*3.+position.y*6.)+bate*.05*sin(t*40.+position.x*12.));vec4 w=modelMatrix*vec4(P,1.);n=normalize(mat3(modelMatrix)*normal);e=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:`uniform float t,k,bate;uniform vec3 cor;varying vec3 n,e,p;
        float h(vec2 a){return fract(sin(dot(a,vec2(12.9,78.2)))*43758.5);}
        void main(){float f=pow(1.-abs(dot(normalize(n),e)),2.2);vec3 a=abs(p);vec2 s=vec2(atan(p.z,p.x)*3.2,p.y*4.2);vec2 g=vec2(s.x+mod(floor(s.y),2.)*.5,s.y);vec2 c=fract(g)-.5;float x=max(abs(c.x)*.866+abs(c.y)*.5,abs(c.y)),teia=smoothstep(.40,.48,x);
          float pisca=.5+.5*sin(t*4.+h(floor(g))*6.28),A=clamp(f*.75+teia*(.22+.20*pisca)+.05+bate*.3,0.,1.)*k;gl_FragColor=vec4(cor*A*1.1,A);}`})))
    m.scale.setScalar(raio);m.renderOrder=5;m.frustumCulled=false;m.userData.dynamic=true;o.add(m)
    const aro=new T.TorusGeometry(raio*1.10,.045,8,48),am=ctx.beam(new T.ShaderMaterial({name:'Aros da bolha',uniforms:u,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 cor;uniform float k;void main(){gl_FragColor=vec4(cor*1.3*k,k*.9);}'}))
    for(let i=0;i<3;i++){const r=new T.Mesh(aro,am);r.userData={dynamic:true,i};r.renderOrder=5;r.frustumCulled=false;o.add(r)}
    o.name='Bolha de energia';o.userData.u=u;o.userData.passo=t=>{for(const r of o.children)if(r.userData.i!=null){const i=r.userData.i;r.rotation.set(t*(.9+.2*i)+i*2.1,t*.7*(i%2?1:-1)+i,0)}u.bate.value*=.92};return o
  }
  const poe=o=>{cena.add(o);return o},tira=o=>{if(o)cena.remove(o)}
  // The lamps on the engine's roof, in turn.
  function pisca(o,t){const k=Math.floor(t*4.6)%2?1:-1;for(const m of o.children)if(m.userData.lado)m.visible=m.userData.lado===k}
  return {mat,malha,texto,caminhao,varanda,andaime,braco,bicho,pipa,balao,bolsa,roda,farol,seta,bolha,poe,tira,pisca,V,...veiculos({malha,texto})}
}
