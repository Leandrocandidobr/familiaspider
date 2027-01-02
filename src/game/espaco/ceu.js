// The way up. Over the roofs there are clouds to fly among, higher a sea of
// them to break through, and from above it the city lies small in the land
// round it, under a sky going dark. All of it is in the city's own picture:
// flying up is one flight, from the pavement to where space begins (index.js).
//
// Heights are metres over the street.
import './ceu.css'
import * as T from 'three'
import {mapName} from '../../map.js'

export const SOLO=-19.2,TOPO=2600,MAR=[1180,1400]
// Where each city's pictures from above are laid: [middle x, z, metres across].
export const FOTOS={goiania:{1:[0,-640,3200],2:[0,0,12000]},shibuya:{1:[0,-20,1240],2:[0,0,12000]},manhattan:{1:[0,0,9000]},sunset:{2:[0,0,12000]},bistro:{2:[0,0,12000]}}
// Which way north is on the ground of each.
export const NORTE={manhattan:[1,0]}
const url={
  nuvem:new URL('../../../art/espaco/nuvem.webp',import.meta.url).href,flocos:new URL('../../../art/espaco/flocos.webp',import.meta.url).href,
  goiania2:new URL('../../../art/espaco/chao/goiania-2.webp',import.meta.url).href,shibuya2:new URL('../../../art/espaco/chao/shibuya-2.webp',import.meta.url).href
}
const {min,max,abs,exp,sin,cos,PI,round}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}
export const carrega=(u,{liso=false,repete=true,cor=T.NoColorSpace}={})=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.colorSpace=cor;t.wrapS=t.wrapT=repete?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=8;if(liso){t.generateMipmaps=false;t.minFilter=T.LinearFilter}ok(t)},undefined,no))

// The colours of a cloud by the hour: its lit side and its shade.
const HORA={dia:[[1.02,1.01,.99],[.60,.73,.90]],tarde:[[1.10,.80,.64],[.54,.42,.66]],noite:[[.34,.40,.62],[.10,.13,.28]],chuva:[[.66,.69,.74],[.36,.39,.47]]}
export function tons(u,claro,escuro){
  const m=u.mist.value,dia=m.z,noite=(u.dusk??u.night).value*(1-m.z),tarde=max(0,1-dia-noite),w=clamp(m.w,0,1)
  for(let i=0;i<3;i++){const f=k=>(HORA.dia[k][i]*dia+HORA.tarde[k][i]*tarde+HORA.noite[k][i]*noite)*(1-w)+HORA.chuva[k][i]*w*(1-.55*noite);claro.setComponent(i,f(0));escuro.setComponent(i,f(1))}
}

// How thick the sea of clouds is over a point of the ground, in metres, from
// 0 to 1. The same in the city's sky and seen from space (index.js).
export const DENSO=`
float denso(sampler2D n,vec2 p,float t,float fino){
  vec2 a=(p+vec2(t*7.,t*2.5))*(1./2700.);float g=texture2D(n,a).b,m=texture2D(n,vec2(a.x*.8-a.y*.6,a.x*.6+a.y*.8)*.31+.37).r,s=texture2D(n,vec2(a.x*.6+a.y*.8,a.y*.6-a.x*.8)*4.3).g;
  return g*.56+m*.44+(s-.5)*fino;
}
// The same, and how much of it falls away towards the light.
vec2 densoLuz(sampler2D n,vec2 p,float t,float fino,vec2 para){
  vec2 a=(p+vec2(t*7.,t*2.5))*(1./2700.);float g=texture2D(n,a).b,e=texture2D(n,a+para*(1./2700.)).b,m=texture2D(n,vec2(a.x*.8-a.y*.6,a.x*.6+a.y*.8)*.31+.37).r,s=texture2D(n,vec2(a.x*.6+a.y*.8,a.y*.6-a.x*.8)*4.3).g;
  return vec2(g*.56+m*.44+(s-.5)*fino,(g-e)*.56);
}`

export function ceu(ctx){
  // Among the towers of Manhattan it all begins higher up.
  const {scene,u}=ctx,low=ctx.low,TETO=mapName==='manhattan'?300:70,grupo=new T.Group();grupo.name='Céu alto';grupo.visible=false;scene.add(grupo)
  const claro=new T.Vector3(1,1,1),escuro=new T.Vector3(.6,.7,.9),nuvem={value:null},time=u.time,k={value:0}
  const comum={claro:{value:claro},escuro:{value:escuro},nuvem,time,k,sol:u.sun}
  let pronto=null,mar=null,flocos=null,chao=null,dentro=0

  // --- The land round the city ---------------------------------------------------
  // Drawn where nothing else was, by where each line of sight meets it.
  function terreno(){
    const F=FOTOS[mapName]?.[2];if(!url[mapName+'2']||!F)return
    const m=ctx.mark(new T.ShaderMaterial({name:'Terra em volta',side:T.BackSide,uniforms:{foto:{value:null},tem:{value:0},onde:{value:new T.Vector3(...F)},plano:{value:new T.Vector3()},night:u.dusk,mist:u.mist,tarde:{value:0},time},
      vertexShader:`varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;
        #ifdef USE_REVERSED_DEPTH_BUFFER
        gl_Position.z=0.;
        #endif
      }`,
      fragmentShader:`uniform sampler2D foto;uniform float tem,night,tarde;uniform vec3 onde,plano;uniform vec4 mist;varying vec3 d;
        float sorte(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
        void main(){
          vec3 r=normalize(d);float h=cameraPosition.y+${(.16-SOLO).toFixed(2)};const float R=1.92e6;float b=-r.y*(R+h),c=h*(2.*R+h),q=b*b-c;if(b<=0.||q<=0.||h<=0.)discard;
          float t=c/(b+sqrt(q));vec2 p=cameraPosition.xz+r.xz*t,v=vec2(p.x-onde.x,onde.y-p.y)/onde.z+.5;
          float alto=smoothstep(35.,150.,h),dentro=smoothstep(.5,.46,max(abs(v.x-.5),abs(v.y-.5)));
          vec3 f=texture2D(foto,v).rgb;vec3 campo=vec3(.50,.60,.33)*(.86+.28*sorte(floor(p/420.)));
          // The picture was taken through the same print it is seen by now: its
          // tint of the distance is taken off, for that to be put on once.
          float g=dot(f,vec3(.3,.59,.11));f=mix(f,max(vec3(0.),(f-.42*vec3(.60,.74,.92)*(.55+.6*g))/.58),mist.z*(1.-mist.w))*1.06;
          vec3 col=mix(plano*(.93+.12*sorte(floor(p*.09))),mix(campo,f,dentro),alto*tem);
          // By the hour, and at night with its lamps lit.
          float cinza=1.-smoothstep(.10,.26,max(f.r,max(f.g,f.b))-min(f.r,min(f.g,f.b)));
          col*=mix(mix(vec3(1.),vec3(1.02,.76,.66)*.86,tarde),vec3(.17,.21,.38),night);col+=night*alto*dentro*cinza*step(.80,sorte(floor(p/19.)))*vec3(1.,.72,.36)*.55;
          col=mix(col,col*vec3(.62,.67,.74),mist.w);
          // Out into the sky's own haze.
          float L=mix(1400.,8800.,smoothstep(80.,1500.,h));
          gl_FragColor=vec4(col,exp(-t/L)*(1.-smoothstep(14000.,40000.,t)));
        }`}))
    m.blending=T.CustomBlending
    const o=new T.Mesh(new T.SphereGeometry(10,40,22),m);o.name='Terra em volta';o.frustumCulled=false;o.renderOrder=-20;scene.add(o);chao=o
    const c=new T.Color(mapName==='shibuya'?0x8d8f8c:0x9a9488);m.uniforms.plano.value.set(c.r,c.g,c.b).multiplyScalar(1.05);for(const i of ['x','y','z'])m.uniforms.plano.value[i]=Math.pow(m.uniforms.plano.value[i],.62)
  }
  terreno()

  // --- The sea of clouds -----------------------------------------------------------
  // Sheets one over the other, each with less left of it than the one under.
  function monta(){
    const n=low?3:6,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3));g.setIndex([0,2,1,0,3,2]);
    const f=new Float32Array(n+2),ordem=new T.InstancedBufferAttribute(f,1);ordem.setUsage(T.DynamicDrawUsage);g.setAttribute('f',ordem);g.instanceCount=n+2
    mar=new T.Mesh(g,ctx.mark(new T.ShaderMaterial({name:'Mar de nuvens',side:T.DoubleSide,uniforms:{...comum,night:u.dusk,mist:u.mist},
      vertexShader:`attribute float f;varying vec3 w;varying float g;void main(){g=f;float y=f<-.5?16.:f>1.5?2060.:mix(${MAR[0].toFixed(1)},${MAR[1].toFixed(1)},f);w=vec3(cameraPosition.x+position.x*15000.,y${SOLO.toFixed(1)},cameraPosition.z+position.z*15000.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:`uniform sampler2D nuvem;uniform vec3 claro,escuro,sol;uniform float time,k,night;uniform vec4 mist;varying vec3 w;varying float g;${DENSO}
        void main(){
          vec2 p=w.xz;float r=length(p-cameraPosition.xz),perto=smoothstep(3.,46.,abs(cameraPosition.y-w.y)),longe=1.-smoothstep(6500.,14500.,r);
          if(g>1.5){
            // High and thin, combed by the wind.
            float a=texture2D(nuvem,(p+vec2(time*16.,0.))*vec2(1./9400.,1./1500.)).b*.6+texture2D(nuvem,p*vec2(1./3100.,1./620.)).g*.4;a=smoothstep(.52,.92,a)*.34*k*perto*longe;if(a<.004)discard;gl_FragColor=vec4(mix(escuro,claro,.86),a);return;
          }
          float D=length(vec3(p.x,w.y,p.y)-cameraPosition),fino=.16*(1.-.72*smoothstep(500.,4200.,D));vec2 s=normalize(sol.xz+.0001);
          if(g<-.5){float d=denso(nuvem,p+s*620.,time,.08),a=smoothstep(.49,.60,d)*.40*k*smoothstep(260.,900.,cameraPosition.y)*longe*(1.-.6*night)*(1.-mist.w);if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.07,.11,.26),vec3(.02,.03,.08),night),a);return;}
          vec2 dl=densoLuz(nuvem,p,time,fino,s*110.);float d=dl.x,lim=mix(.500,.735,pow(g,1.35));
          float a=smoothstep(lim,lim+.05+.05*(1.-g),d);if(a<.004)discard;
          float luz=clamp(.30+.58*g+dl.y*2.6+(d-lim)*.35,0.,1.);
          vec3 c=mix(escuro,claro,luz);
          // Into the haze of the distance.
          c=mix(c,mix(escuro,claro,.62),smoothstep(1500.,9000.,r)*.75);
          gl_FragColor=vec4(c,a*k*perto*longe*(g<.01?.92:.86));
        }`})))
    mar.name='Mar de nuvens';mar.frustumCulled=false;mar.renderOrder=20;mar.userData.dynamic=true;grupo.add(mar);mar.userData.f=[-1,...Array.from({length:n},(_,i)=>i/(n-1)),2]

    // --- Tufts to fly among, and shreds that tear past inside ----------------------
    const N=low?26:44,M=low?14:24,q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3])
    const A=new T.InstancedBufferAttribute(new Float32Array(4*(N+M)),4),B=new T.InstancedBufferAttribute(new Float32Array(4*(N+M)),4);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);q.setAttribute('a',A);q.setAttribute('b',B);q.instanceCount=0
    flocos=new T.Mesh(q,ctx.mark(new T.ShaderMaterial({name:'Flocos de nuvem',side:T.DoubleSide,uniforms:{...comum,folha:{value:null}},
      vertexShader:`attribute vec4 a,b;varying vec2 v;varying float o,r;void main(){vec4 p=viewMatrix*vec4(a.xyz,1.);r=-p.z;vec2 q=position.xy;p.xy+=vec2(q.x*(b.x<0.?-1.:1.),q.y*abs(b.x))*a.w;v=(q*.5+.5)*.5+vec2(mod(b.y,2.),1.-floor(b.y*.5))*.5;o=b.z;gl_Position=projectionMatrix*p;}`,
      fragmentShader:'uniform sampler2D folha;uniform vec3 claro,escuro;varying vec2 v;varying float o,r;void main(){vec4 t=texture2D(folha,v);float a=t.a*o;if(a<.004)discard;gl_FragColor=vec4(mix(escuro,claro,clamp(t.r*1.12-.04,0.,1.)),a);}'})))
    flocos.name='Flocos de nuvem';flocos.frustumCulled=false;flocos.renderOrder=22;flocos.userData.dynamic=true;grupo.add(flocos)
    const s=(i,j)=>{const x=sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)}
    flocos.userData.lista=Array.from({length:N+M},(_,i)=>i<N?{x:(s(i,1)-.5)*3400,z:(s(i,2)-.5)*3400,y:i%3===0?2080*0+430+220*s(i,3):i%3===1?690+330*s(i,3):980+190*s(i,3),r:(i%3===0?70:110)+130*s(i,4)*(i%3===2?1.4:1),e:.52+.20*s(i,5),q:Math.floor(s(i,6)*4),v:s(i,7)<.5?-1:1}
      :{perto:true,x:(s(i,1)-.5)*46,z:(s(i,2)-.5)*46,y:s(i,3)*150,r:9+15*s(i,4),e:.45+.3*s(i,5),q:Math.floor(s(i,6)*4),v:s(i,7)<.5?-1:1})
  }
  const carregado=()=>pronto??=(monta(),Promise.all([carrega(url.nuvem),carrega(url.flocos,{repete:false}),chao?carrega(url[mapName+'2'],{repete:false}):null]).then(([a,b,c])=>{nuvem.value=a;flocos.material.uniforms.folha.value=b;if(c){chao.material.uniforms.foto.value=c;chao.userData.abre=0}ligado=true}).catch(e=>{pronto=null;console.warn('Céu',e)}))
  let ligado=false

  // --- White, on the way through; and how high ---------------------------------------
  const veu=document.createElement('div');veu.id='ceu-veu';veu.innerHTML='<i></i><i></i>';document.body.append(veu)
  const placa=document.createElement('div');placa.id='altura';placa.setAttribute('aria-hidden','true');placa.hidden=true;placa.innerHTML='<b></b><i></i>';document.body.append(placa);const num=placa.firstChild,uni=placa.lastChild
  let dito='',branco=0,far0=0
  function mostra(m){
    // Metres, then kilometres.
    const l=m<1000;const a=l?String(round(m/10)*10):m<10000?(m/1000).toFixed(1).replace('.',','):round(m/1000).toLocaleString('pt-BR');const s=a+(l?' m':' km');if(s!==dito){dito=s;num.textContent=a;uni.textContent=l?'m':'km'}
  }
  const estado={
    // How far the view stands back, up there, and how much it looks down.
    longe:0,alto:0,voa:()=>true,get dentro(){return dentro},altura:0,mostra,placa,carregado,grupo,
    // Straight there, with no wait for it to fade in.
    ja(){carregado();if(chao)chao.userData.ja=true},
    esconde(v){placa.hidden=v},veu(x){branco=max(branco,x)}
  }
  const lista=[];let antes=0
  ctx.tick((t,dt)=>{
    const c=ctx.camera;if(!c)return
    const h=c.position.y-SOLO;dt=min(.1,dt??0)
    estado.altura=h;estado.alto=passo(TETO+50,TETO+830,h);estado.longe=.45*passo(TETO+110,TETO+1030,h)
    if(h>55&&!pronto)carregado()
    k.value=passo(TETO,TETO+130,h)
    // As far as there is to see from up there.
    const far=h>90?26000:far0||(far0=c.far);if(h<=90)far0=c.far=min(c.far,far0);else if(c.far<far){far0=min(far0||c.far,c.far);c.far=far;c.updateProjectionMatrix()}
    if(h<80&&c.far!==far0){c.far=far0;c.updateProjectionMatrix()}
    if(chao){const U=chao.material.uniforms,o=chao.userData;if(o.abre!=null){o.abre=o.ja?1:min(1,o.abre+dt*1.5);U.tem.value=o.abre}const m=u.mist.value;U.tarde.value=max(0,1-m.z-u.dusk.value*(1-m.z))}
    // No rain over the clouds it falls from.
    if(u.mist.value.w>0)u.mist.value.w*=1-passo(MAR[0]-30,MAR[1]+40,h)
    const v=ctx.action?.velocity?.y??0
    dentro=passo(MAR[0]-90,MAR[0]+20,h)*(1-passo(MAR[1]-20,MAR[1]+110,h))
    const alvo=max(dentro*.94,0);branco+=(alvo-branco)*min(1,(alvo>branco?9:5)*dt);const b=branco<.004?0:branco
    if(b!==antes){antes=b;veu.style.opacity=b.toFixed(3);veu.style.display=b?'block':'none';if(b){veu.style.setProperty('--claro',`rgb(${[claro.x,claro.y,claro.z].map(x=>round(255*min(1,x*.97))).join()})`);veu.style.setProperty('--escuro',`rgb(${[claro.x*.72+escuro.x*.28,claro.y*.72+escuro.y*.28,claro.z*.72+escuro.z*.28].map(x=>round(255*min(1,x))).join()})`)}}
    if(b){const s=(t*(.35+min(2.2,abs(v)/260))*(v<0?-1:1))%1;veu.style.setProperty('--vai',((s+1)%1).toFixed(3))}
    const ver=h>230&&estado.voa()&&!document.body.classList.contains('no-espaco');if(placa.hidden===ver)placa.hidden=!ver;if(ver)mostra(h)
    if(!ligado||k.value<=.001){grupo.visible=false;return}
    grupo.visible=true;tons(u,claro,escuro)
    // From the farthest sheet to the nearest: which side they are seen from.
    {const a=mar.geometry.attributes.f,f=mar.userData.f,n=f.length,sobe=h>(MAR[0]+MAR[1])/2;for(let i=0;i<n;i++)a.array[i]=sobe||!i?f[i]:f[n-i];a.needsUpdate=true}
    const L=flocos.userData.lista,A=flocos.geometry.attributes.a,B=flocos.geometry.attributes.b,wx=t*5,roda=(x,l)=>((x+l/2)%l+l)%l-l/2;lista.length=0
    for(const o of L){
      let x,y,z,a;const e=c.position
      if(o.perto){if(h<260)continue;x=e.x+roda(o.x-e.x,46);z=e.z+roda(o.z-e.z,46);y=e.y+roda(o.y-e.y,150);const r=Math.hypot(x-e.x,z-e.z,y-e.y);a=(.10+.62*dentro)*passo(4,13,r)*(1-passo(46,74,r))*passo(260,420,h)*(h>MAR[1]+300?.25:1)}
      else{x=e.x+roda(o.x+wx-e.x,3400);z=e.z+roda(o.z-e.z,3400);y=o.y+SOLO;const r=Math.hypot(x-e.x,z-e.z,y-e.y);a=.96*passo(o.r*.35,o.r*1.5,r)*(1-passo(1250,1680,max(abs(x-e.x),abs(z-e.z))))*k.value}
      if(a<.01)continue
      const m=c.matrixWorld.elements,f=-(m[8]*(x-e.x)+m[9]*(y-e.y)+m[10]*(z-e.z));if(f<-o.r)continue
      lista.push({x,y,z,a,f,o})
    }
    lista.sort((p,q)=>q.f-p.f);let i=0;for(const {x,y,z,a,o} of lista){A.setXYZW(i,x,y,z,o.r);B.setXYZW(i++,o.e*o.v,o.q,a,0)}
    flocos.geometry.instanceCount=i;flocos.visible=i>0;for(const w of [A,B]){w.clearUpdateRanges();w.addUpdateRange(0,4*i);w.needsUpdate=true}
  })
  return estado
}
