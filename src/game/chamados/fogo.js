// Fire in a building: the windows it has got into, black with soot and red
// inside; flames in a few flat colours, as a comic draws them; the smoke that
// shows from the other side of the city where it is; sparks; and the water
// that puts it out.
import * as T from 'three'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),{random,sin,cos,min,max,PI}=Math
const RUIDO='float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.58+n(p*2.1+3.)*.28+n(p*4.3+7.)*.14;}'

export function fogo(ctx){
  const cena=ctx.scene,time=ctx.u.time,low=ctx.low,feitos=[]
  // A stack of cards, each with four numbers of its own.
  function cartas(nome,max,geo,mat,ordem){
    const dado=new T.InstancedBufferAttribute(new Float32Array(4*max),4);dado.setUsage(T.DynamicDrawUsage);geo.setAttribute('dado',dado)
    const m=new T.InstancedMesh(geo,mat,max);m.name=nome;m.frustumCulled=false;m.renderOrder=ordem;m.count=0;m.visible=false;m.userData.dynamic=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(m);feitos.push(m);return {m,dado,max}
  }
  const fecha=(c,n)=>{c.m.count=n;c.m.visible=n>0;if(n){c.m.instanceMatrix.needsUpdate=true;c.dado.needsUpdate=true}}
  const u={t:time,night:ctx.u.night,sun:ctx.u.sun}

  // --- The window: a hole burnt black, embers inside, soot up the wall -------------
  const JANELAS=18,janela=cartas('Janelas queimadas',JANELAS,new T.PlaneGeometry(2,2),ctx.mark(new T.ShaderMaterial({name:'Janelas queimadas',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:u,
    vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;void main(){q=uv*2.-1.;w=dado;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:RUIDO+`uniform float t,night;varying vec2 q;varying vec4 w;void main(){
      // The opening is the middle of the card, a third of the way up.
      vec2 p=vec2(q.x*1.9,q.y*3.1+1.05);float r=n(p*2.3+w.y*31.)-.5,d=max(abs(p.x)-.98,abs(p.y)-1.12)+r*.10,b=fb(vec2(p.x*1.5+w.y*9.,p.y*1.1));
      float fora=clamp(1.-d*1.2,0.,1.),sobe=smoothstep(3.1,.3,p.y)*smoothstep(1.55+.35*max(0.,p.y),.55,abs(p.x)+.35*(b-.5)),fuligem=max(smoothstep(.55,.0,d)*.92,step(.0,p.y)*sobe*(.50+.55*b))*smoothstep(1.85,1.4,abs(p.x));
      float dentro=smoothstep(.02,-.02,d),brasa=fb(vec2(p.x*1.4+w.y*5.,p.y*1.2-t*1.1)),k=smoothstep(.42,.62,brasa+.28*(-p.y))*w.x,k2=smoothstep(.60,.72,brasa+.28*(-p.y))*w.x;
      vec3 c=mix(vec3(.050,.034,.040),vec3(.95,.24,.05),k);c=mix(c,vec3(1.35,.78,.18),k2);c=mix(vec3(.055,.043,.050),c,dentro);float A=max(dentro,fuligem*fora*.95);gl_FragColor=vec4(c,A*w.z);if(gl_FragColor.a<.01)discard;}`})),2)

  // --- Flames: always turned to the eye, standing on their foot -------------------------
  const MAX=low?34:56,chama=cartas('Chamas',MAX,new T.PlaneGeometry(2,1).translate(0,.5,0),new T.ShaderMaterial({name:'Chamas',side:T.DoubleSide,uniforms:u,
    vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;varying float R;void main(){q=vec2(uv.x*2.-1.,uv.y);w=dado;vec3 c=instanceMatrix[3].xyz;float L=length(instanceMatrix[0].xyz),H=length(instanceMatrix[1].xyz);R=H/max(.2,L);vec3 v=cameraPosition-c;v.y=0.;v=normalize(v+vec3(1e-4,0.,0.));vec3 lado=vec3(v.z,0.,-v.x);vec3 p=c+lado*position.x*L+vec3(0.,position.y*H,0.)+v*.25;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader:RUIDO+`uniform float t;varying vec2 q;varying vec4 w;varying float R;void main(){
      float y=q.y,T=t*(1.15+.3*w.y)+w.y*37.;vec2 p=vec2(q.x*1.35+.22*sin(y*4.-T*3.2)*y,y*R*.95);
      float f=fb(vec2(p.x*1.9+w.y*11.,p.y*1.7-T*1.75)),g=n(vec2(p.x*4.2-w.y*5.,p.y*3.2-T*2.9));
      float lados=1.-abs(q.x)*(1.02+.55*y),d=lados*(1.12-y)*1.35+(f-.5)*(.45+1.5*y)+(g-.5)*.42*y-.10*y;d*=w.x;
      if(d<.30)discard;vec3 c=d<.37?vec3(.45,.05,.03):d<.52?vec3(1.02,.23,.04):d<.76?vec3(1.18,.50,.06):d<1.02?vec3(1.28,.86,.20):vec3(1.34,1.22,.72);gl_FragColor=vec4(c,1.);}`}),5)

  // --- Their light, thrown on the wall and on the air ----------------------------------------
  const brilho=cartas('Clarão do fogo',JANELAS+4,new T.PlaneGeometry(2,2),ctx.beam(new T.ShaderMaterial({name:'Clarão do fogo',uniforms:u,vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;void main(){q=uv*2.-1.;w=dado;vec3 c=instanceMatrix[3].xyz;vec4 p=viewMatrix*vec4(c,1.);p.xy+=position.xy*length(instanceMatrix[0].xyz);p.z+=.6;gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float t,night;varying vec2 q;varying vec4 w;void main(){float r=length(q);if(r>1.)discard;float a=pow(1.-r,2.2)*w.x*(.82+.18*sin(t*13.+w.y*40.)*sin(t*7.7+w.y*9.))*mix(.30,.62,night);gl_FragColor=vec4(vec3(1.25,.46,.10)*a,a);}'})),6)

  // --- Smoke, steam and dust: puffs with a lit side and a dark one --------------------------------
  const FUMO=low?46:84,fumo=cartas('Fumaça',FUMO,new T.PlaneGeometry(2,2),ctx.mark(new T.ShaderMaterial({name:'Fumaça',uniforms:u,
    vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;varying float perto;void main(){w=dado;vec3 c=instanceMatrix[3].xyz;float r=length(instanceMatrix[0].xyz);vec4 p=viewMatrix*vec4(c,1.);float a=dado.y*6.283,s=sin(a),k=cos(a);q=uv*2.-1.;p.xy+=mat2(k,s,-s,k)*position.xy*r;perto=smoothstep(.6,1.,-p.z/(r*2.4+2.));q=mat2(k,s,-s,k)*q;gl_Position=projectionMatrix*p;}',
    fragmentShader:RUIDO+`uniform float t,night;varying vec2 q;varying vec4 w;varying float perto;void main(){float r=length(q);if(r>1.)discard;float f=fb(q*2.1+w.y*23.+t*.06),b=smoothstep(1.,.52,r+.95*(f-.5));float A=b*w.x*perto;if(A<.015)discard;
      // w.z: 0 black smoke, 1 white steam; w.w: how much of the fire is on it.
      float luz=q.y*.62-q.x*.22+1.25*(f-.5);vec3 e=mix(vec3(.085,.075,.095),vec3(.62,.67,.74),w.z),m=mix(vec3(.20,.18,.21),vec3(.86,.90,.95),w.z),a=mix(vec3(.36,.33,.36),vec3(1.05),w.z);
      vec3 c=luz<-.10?e:luz<.26?m:a;c=mix(c,vec3(1.05,.36,.08),w.w*smoothstep(.35,-.6,luz));c*=mix(1.,.50,night*(1.-w.w));gl_FragColor=vec4(c,A);}`})),6)
  const nuvens=[]
  // `s0`..`s1` how large, `v` where to; `branca` steam; `quente` lit from below.
  function nuvem(p,s0,s1,tempo,v,{forte=.9,branca=0,quente=0,vento=.35}={}){nuvens.push({p:p.clone(),v:v.clone(),s0,s1,tempo,age:0,forte,branca,quente,vento,y:random()});if(nuvens.length>FUMO)nuvens.shift()}

  // --- Sparks ---------------------------------------------------------------------------------------
  const FAGULHAS=low?26:54,fagulha=cartas('Fagulhas',FAGULHAS,new T.PlaneGeometry(2,2),ctx.beam(new T.ShaderMaterial({name:'Fagulhas',uniforms:u,vertexShader:'attribute vec4 dado;varying vec2 q;varying float a;void main(){q=uv*2.-1.;a=dado.x;vec4 p=viewMatrix*vec4(instanceMatrix[3].xyz,1.);p.xy+=position.xy*max(length(instanceMatrix[0].xyz),-p.z*.0016);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 q;varying float a;void main(){float r=length(q);if(r>1.)discard;float k=(1.-r)*a;gl_FragColor=vec4(vec3(1.9,.85,.22)*k,min(1.,k));}'})),7),brasas=[]
  function faisca(p,v,tempo=1.4){if(brasas.length<FAGULHAS)brasas.push({p:p.clone(),v:v.clone(),age:0,tempo,s:random()*6.28})}

  // --- Water: drops along an arc from the nozzle to where it is aimed --------------------------------
  const GOTAS=low?90:200,agua=cartas('Água da mangueira',GOTAS,new T.PlaneGeometry(2,2),ctx.mark(new T.ShaderMaterial({name:'Água da mangueira',uniforms:u,
    vertexShader:'attribute vec4 dado;varying vec2 q;varying vec4 w;void main(){q=uv*2.-1.;w=dado;vec3 c=instanceMatrix[3].xyz;float r=length(instanceMatrix[0].xyz);vec3 d=normalize(instanceMatrix[1].xyz);vec4 p=viewMatrix*vec4(c,1.);vec2 e=(viewMatrix*vec4(d,0.)).xy;float l=length(e);e=l>.001?e/l:vec2(0.,1.);vec2 f=vec2(e.y,-e.x);p.xy+=f*position.x*r+e*position.y*r*(1.+dado.z*l);gl_Position=projectionMatrix*p;}',
    fragmentShader:'uniform float night;varying vec2 q;varying vec4 w;void main(){float r=length(q);if(r>1.)discard;float a=smoothstep(1.,.55,r)*w.x;vec3 c=mix(vec3(.62,.86,1.),vec3(1.),smoothstep(.75,.2,length(q-vec2(-.2,.25))));gl_FragColor=vec4(c*mix(1.,.6,night),a*.86);}'})),6),jatos=new Map(),gotas=[]
  // One hose, by name: from `de` onto `ate`; null shuts it.
  function jato(id,de,ate){if(!de)return jatos.delete(id);const o=jatos.get(id)??{resto:0};o.de=de.clone();o.ate=ate.clone();jatos.set(id,o)}

  const m=new T.Matrix4(),q=new T.Quaternion(),s=V(1,1,1),a=V(),b=V(),c=V(),X=V(),Y=V(),Z=V()
  // The fires there are: {p, n (out of the wall) or null on a roof, w, h, k how
  // strong, queima: with its window}.
  const fogos=[]
  function acende(p,{n=null,w=1.5,h=2.6,k=1,queima=!!n,coluna=0,z=0}={}){
    const o={p:p.clone(),n:n?.clone()??null,w,h,k:0,quer:k,queima,coluna,y:random(),solta:random(),apagado:0,luz:null,fuligem:0,z};fogos.push(o)
    if(ctx.lamp&&(coluna||!fogos.some(f=>f.luz)||fogos.filter(f=>f.luz).length<3)){a.copy(p);if(n)a.addScaledVector(n,1.1);a.y+=1;o.luz=ctx.lamp(a,9.5,0xff8a35,0)}
    return o
  }
  let venta=0
  function passo(dt,olho){
    venta+=dt;const wx=.85+.35*sin(venta*.23),wz=.35*sin(venta*.31+1)
    for(let i=fogos.length-1;i>=0;i--){
      const o=fogos[i];o.k+=(o.quer-o.k)*min(1,dt*(o.quer>o.k?1.1:1.5));o.fuligem+=((o.some?0:1)-o.fuligem)*min(1,dt*(o.some?.9:2.2))
      if(o.luz)o.luz.intensity=1.25*o.k*(.82+.18*sin(venta*13+o.y*40)*sin(venta*7.7+o.y*9))
      if(o.some&&o.fuligem<.02){o.luz?.off();fogos.splice(i,1);continue}
      const D=olho?olho.distanceTo(o.p):0
      // Out of a window a thin smoke goes up the wall; off the roof a column.
      o.solta-=dt*(o.coluna?1:.8)
      if(o.solta<0){
        const v=o.k<.25;o.solta=o.coluna?(low?.62:.36):(low?1.5:.85)+.4*random()
        if(o.k>.25||o.vapor>0){
          a.copy(o.p);if(o.n)a.addScaledVector(o.n,.6);a.x+=(random()-.5)*o.w*1.4;a.z+=(random()-.5)*o.w*1.4;a.y+=o.h*.55
          if(o.coluna)nuvem(a,2.2+1.6*random(),7.5+4*random(),8.5+2.5*random(),b.set(wx*1.1,6.2+1.8*random(),wz),{forte:.94*min(1,o.k+.4*(o.vapor>0)),quente:v?0:.75,branca:v?.9:0,vento:.9})
          else if(D<130)nuvem(a,.7+.4*random(),2.4+1.2*random(),2.6+random(),b.set(wx*.5+(o.n?.x??0)*.7,3.2+random(),wz*.5+(o.n?.z??0)*.7),{forte:.62,quente:v?0:.6,branca:v?.9:.05})
        }
        if(o.vapor>0)o.vapor-=1
      }
      if(D<70&&random()<dt*5*o.k){a.copy(o.p);if(o.n)a.addScaledVector(o.n,.5);a.x+=(random()-.5)*o.w;a.z+=(random()-.5)*o.w;a.y+=o.h*(.3+.5*random());faisca(a,b.set((random()-.5)*2+wx,2.5+3*random(),(random()-.5)*2+wz),1+random())}
    }
    for(let i=nuvens.length-1;i>=0;i--){const o=nuvens[i];o.age+=dt;if(o.age>o.tempo){nuvens.splice(i,1);continue}o.v.multiplyScalar(Math.exp(-.10*dt));o.v.x+=wx*o.vento*dt;o.v.z+=wz*o.vento*dt;o.p.addScaledVector(o.v,dt)}
    for(let i=brasas.length-1;i>=0;i--){const o=brasas[i];o.age+=dt;if(o.age>o.tempo){brasas.splice(i,1);continue}o.p.addScaledVector(o.v,dt);o.p.x+=sin(venta*6+o.s)*dt*1.4;o.p.z+=cos(venta*5+o.s)*dt*1.4}
    // Water: as many drops a second as keep the arc whole.
    for(const o of jatos.values()){
      o.resto+=dt*(low?46:88);b.subVectors(o.ate,o.de);const L=b.length(),T_=max(.45,min(1.35,L/21)),g=13
      while(o.resto>1){o.resto--;if(gotas.length>=GOTAS)gotas.shift();const e=.35+L*.012;gotas.push({p:o.de.clone(),v:V(b.x/T_+(random()-.5)*e,b.y/T_+.5*g*T_+(random()-.5)*e,b.z/T_+(random()-.5)*e),age:-random()*.02,T:T_*(.94+.12*random()),g,r:.05+.05*random(),bateu:false})}
    }
    for(let i=gotas.length-1;i>=0;i--){const o=gotas[i];o.age+=dt;o.v.y-=o.g*dt;o.p.addScaledVector(o.v,dt);if(!o.bateu&&o.age>o.T){o.bateu=true;o.T=o.age+.28;o.v.set((random()-.5)*4,1.5*random(),(random()-.5)*4);if(random()<.10)nuvem(o.p,.5,1.7,.9,a.set(0,1.6,0),{forte:.5,branca:1})}else if(o.bateu&&o.age>o.T)gotas.splice(i,1)}
  }
  function pinta(){
    let i=0,j=0,l=0
    for(const o of fogos){
      if(o.queima&&o.n&&i<JANELAS){Z.copy(o.n);X.crossVectors(up,Z).normalize();m.makeBasis(X,up,Z).scale(s.set(1.9,3.1,1));a.copy(o.p).addScaledVector(o.n,.05+o.z);a.y+=2.05;m.setPosition(a);janela.m.setMatrixAt(i,m);janela.dado.setXYZW(i++,o.k,o.y,o.fuligem,0)}
      if(o.k>.06){
        // Two or three tongues to each, never in step.
        const N=o.coluna?4:2;for(let e=0;e<N&&j<MAX;e++){const w=o.w*(e?.62:1)*(.75+.25*o.k),h=o.h*(e?.66:1)*(.45+.55*o.k)*(.93+.07*sin(venta*5+e*2+o.y*9));a.copy(o.p);if(o.n){X.crossVectors(up,o.n);a.addScaledVector(X,(e?(e%2?1:-1)*.42*o.w:0)).addScaledVector(o.n,.10+.14*e+o.z)}else a.set(a.x+(e?sin(e*2.4+o.y*6)*o.w*.8:0),a.y,a.z+(e?cos(e*2.4+o.y*6)*o.w*.8:0));a.y+=o.n?.02:-.05;chama.m.setMatrixAt(j,m.compose(a,q.identity(),s.set(w,h,1)));chama.dado.setXYZW(j++,min(1.1,.55+.55*o.k),(o.y+e*.37)%1,0,0)}
        if(l<brilho.max){a.copy(o.p);if(o.n)a.addScaledVector(o.n,.5);a.y+=o.h*.42;brilho.m.setMatrixAt(l,m.compose(a,q.identity(),s.set(o.w*3.4+o.coluna*2,1,1)));brilho.dado.setXYZW(l++,o.k,o.y,0,0)}
      }
    }
    fecha(janela,i);fecha(chama,j);fecha(brilho,l)
    let k=0;for(const o of nuvens){const f=o.age/o.tempo,r=o.s0+(o.s1-o.s0)*(1-(1-f)**1.6);fumo.m.setMatrixAt(k,m.compose(o.p,q.identity(),s.set(r,r,r)));fumo.dado.setXYZW(k++,o.forte*min(1,f*9)*(1-f)**.8,o.y,o.branca,o.quente*max(0,1-f*3.2))}fecha(fumo,k)
    k=0;for(const o of brasas){const f=o.age/o.tempo;fagulha.m.setMatrixAt(k,m.compose(o.p,q.identity(),s.setScalar(.045)));fagulha.dado.setXYZW(k++,(1-f)*(.6+.4*sin(o.age*30+o.s)),0,0,0)}fecha(fagulha,k)
    k=0;for(const o of gotas){if(o.age<0)continue;c.copy(o.v).normalize();X.set(1,0,0);m.makeBasis(a.set(o.r*(o.bateu?1.6:1),0,0),c,b.set(0,0,1));m.setPosition(o.p);agua.m.setMatrixAt(k,m);agua.dado.setXYZW(k++,o.bateu?max(0,1-(o.age-o.T+.28)/.28):1,0,o.bateu?0:5.5,0)}fecha(agua,k)
  }
  function limpa(){for(const o of fogos)o.luz?.off();fogos.length=nuvens.length=brasas.length=gotas.length=0;jatos.clear();pinta()}
  function dispose(){limpa();for(const o of feitos){cena.remove(o);o.geometry.dispose();o.material.dispose()}}
  void PI;void Y
  return {malhas:feitos,fogos,acende,apaga(o,vapor=5){o.quer=0;o.vapor=vapor},some(o){o.some=true;o.quer=0},nuvem,faisca,jato,passo,pinta,limpa,dispose,get vazio(){return !fogos.length&&!nuvens.length&&!gotas.length}}
}
