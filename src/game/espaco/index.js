// Out past the sky: the clouds and the city under them go on falling away,
// without a break, until there is the whole Earth, to go round with the stick
// or a finger. Each place of the game has its flag on it; the one ahead
// lights up, and the great button dives down to it: its country, its coast,
// its streets, through the clouds, to come out high over that city.
//
// While it is open this draws the frame in place of the game (main.js): a
// scene of its own, with the hero in it, on a target of its own.
import './espaco.css'
import * as T from 'three'
import {nave,vaca} from '../brawl/bichos.js'
import {travelTo,mapName} from '../../map.js'
import {icone} from '../ui/icones.js'
import {avisa,doCeu,CEU} from './chegada.js'
import {planeta,METRO} from './planeta.js'
import {SOLO,NORTE,tons} from './ceu.js'

const BANDEIRA={
  brasil:'<rect width="60" height="60" fill="#1f9a4c"/><path d="M30 9L56 30 30 51 4 30z" fill="#ffd21f"/><circle cx="30" cy="30" r="11.500" fill="#23408f"/><path d="M19.500 27.500q11-3 21 5" stroke="#fff" stroke-width="3" fill="none"/>',
  eua:'<rect width="60" height="60" fill="#fff"/>'+[0,1,2,3,4,5,6].map(i=>`<rect y="${i*9.23}" width="60" height="4.620" fill="#c9283e"/>`).join('')+'<rect width="32" height="32.300" fill="#2b3f8c"/>'+[[6,6],[16,6],[26,6],[11,12],[21,12],[6,18],[16,18],[26,18],[11,24],[21,24]].map(([x,y])=>`<circle cx="${x}" cy="${y+1}" r="2" fill="#fff"/>`).join(''),
  europa:'<rect width="60" height="60" fill="#22439c"/>'+Array.from({length:12},(_,i)=>`<circle cx="${(30+18*Math.sin(i*Math.PI/6)).toFixed(1)}" cy="${(30-18*Math.cos(i*Math.PI/6)).toFixed(1)}" r="3" fill="#ffd21f"/>`).join(''),
  australia:'<rect width="60" height="60" fill="#1c2f7c"/><path d="M0 0l30 22M30 0L0 22" stroke="#fff" stroke-width="5"/><path d="M0 0l30 22M30 0L0 22" stroke="#d8263c" stroke-width="2"/><path d="M15 0v22M0 11h30" stroke="#fff" stroke-width="7"/><path d="M15 0v22M0 11h30" stroke="#d8263c" stroke-width="4"/>'+[[15,41,6],[45,13,3.4],[37,27,3.4],[52,25,3.4],[45,47,3.6]].map(([x,y,r])=>`<path fill="#fff" d="M${Array.from({length:14},(_,i)=>{const k=i%2?r*.45:r,a=i*Math.PI/7;return (x+k*Math.sin(a)).toFixed(1)+' '+(y-k*Math.cos(a)).toFixed(1)}).join('L')}z"/>`).join(''),
  japao:'<rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="16" fill="#d8263c"/>'
}
export const DESTINOS=[
  {id:'goiania',pais:'Brasil',nome:'Goiânia',lat:-16.68,lon:-49.26,regiao:60,bandeira:'brasil'},
  {id:'manhattan',pais:'Estados Unidos',nome:'Nova York',lat:40.75,lon:-73.98,regiao:120,bandeira:'eua'},
  {id:'sunset',pais:'Austrália',nome:'Cidade dos Heróis',lat:-33.87,lon:151.21,regiao:180,bandeira:'australia'},
  {id:'bistro',pais:'Europa',nome:'Arena',lat:48.86,lon:2.35,regiao:180,bandeira:'europa'},
  {id:'shibuya',pais:'Japão',nome:'Shibuya',lat:35.66,lon:139.7,regiao:240,bandeira:'japao'}
]

const R=400,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rad=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),suave=x=>x*x*(3-2*x)
const lugar=(lat,lon,r=1,out=V())=>out.set(Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)).multiplyScalar(r)
const wrap=x=>((x+180)%360+360)%360-180
// Where they come down in each city.
const pouso=id=>{const c=CEU[id];return [c?.[0]??0,c?.[2]??0]}

export function espaco({ctx,game,ui,toca}){
  const {renderer}=ctx,cena=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.2,9000),alvo=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:ctx.low?0:4,depthTexture:new T.DepthTexture(1,1,renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType)})
  const luz=V(.52,.42,.74).normalize(),mundo=new T.Group(),universo=new T.Group(),universoFixo=new T.Group();universo.add(mundo);cena.add(universo,universoFixo)
  // Whoever flies is drawn over it all, by a view of their own.
  const palco=new T.Scene(),frente=new T.PerspectiveCamera(56,1,.2,400)
  // Far over the city, out of the shade of everything in it.
  frente.position.set(0,3000,0);frente.updateMatrixWorld(true)
  // They stand on this, which leans as the view of them asks.
  const base=new T.Group();palco.add(base)
  const carrega=(url,cor)=>new Promise((ok,no)=>new T.TextureLoader().load(url,t=>{t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;if(cor==='mapa'){t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false}ok(t)},undefined,no))
  const u={time:{value:0},luz:{value:luz},terra:{value:null},nuvens:{value:null},regioes:{value:null},sel:{value:0},perto:{value:0}}

  // --- The Earth -----------------------------------------------------------------
  // Drawn whole by planeta.js; and, for the moon and the rest to pass behind
  // it, a ball that only fills in the depth.
  const T_=planeta(u,ctx.low),P=T_.uni;universoFixo.add(T_.folha)
  {const o=new T.Mesh(new T.SphereGeometry(R*.997,96,64),new T.MeshBasicMaterial({colorWrite:false,transparent:true}));o.renderOrder=3;mundo.add(o)}

  // --- What is round it --------------------------------------------------------------
  const fundo=new T.Mesh(new T.SphereGeometry(6000,40,24),new T.ShaderMaterial({name:'Fundo',side:T.BackSide,depthWrite:false,uniforms:u,
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform float time;
      float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){
        vec3 D=normalize(d);float faixa=exp(-pow(dot(D,normalize(vec3(.35,.86,.36)))*3.1,2.)),a=n(D*5.)*.6+n(D*11.)*.4;
        vec3 c=mix(vec3(.018,.014,.055),vec3(.055,.030,.135),.5+.5*D.y);c+=faixa*(vec3(.20,.10,.36)*smoothstep(.32,.82,a)+vec3(.05,.12,.26)*smoothstep(.42,.9,n(D*7.+4.)));c+=vec3(.26,.10,.22)*pow(faixa,3.)*smoothstep(.55,.9,a);
        gl_FragColor=vec4(c,1.);}`}))
  universo.add(fundo)
  {
    const n=ctx.low?1100:2200,p=new Float32Array(3*n),k=new Float32Array(4*n),d=V()
    for(let i=0;i<n;i++){d.set(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize();if(i%3===0){const e=V(.35,.86,.36).normalize();d.addScaledVector(e,-d.dot(e)*.86).normalize()}d.multiplyScalar(5200);p.set([d.x,d.y,d.z],3*i);const c=[[1,1,1],[.75,.86,1],[1,.88,.66],[1,.74,.78]][Math.floor(Math.random()**1.6*4)];k.set([...c,1.1+2.9*Math.random()**4],4*i)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,4))
    const m=new T.Points(g,new T.ShaderMaterial({name:'Estrelas',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...u,px:{value:1}},vertexShader:'attribute vec4 k;uniform float time,px;varying vec3 c;varying float g;void main(){c=k.rgb;g=k.w;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=px*k.w*(1.7+.45*sin(time*(1.+k.w)+position.x));gl_Position=projectionMatrix*v;}',
      fragmentShader:'varying vec3 c;varying float g;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q),s=max(1.-r,0.)*max(1.-r,0.),x=max(0.,1.-abs(q.x*q.y)*22.)*max(0.,1.-r)*smoothstep(2.6,3.6,g);gl_FragColor=vec4(c*(s*1.5+x*.8),1.);}'}))
    m.frustumCulled=false;universo.add(m);u.px=m.material.uniforms.px
  }
  const cor=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(3*n);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],3*i);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
  // Painted in three tones, by the light of this place.
  const tinta=(extra='')=>new T.ShaderMaterial({name:'Coisas do espaço',transparent:true,vertexColors:true,side:T.DoubleSide,uniforms:u,vertexShader:'attribute vec3 surface;varying vec3 c,n;varying float g;void main(){c=color;g=surface.y;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 luz;varying vec3 c,n;varying float g;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float d=dot(N,luz),l=.34+.34*smoothstep(-.1,.02,d)+.36*smoothstep(.35,.44,d);vec3 k=pow(c,vec3(.4545));gl_FragColor=vec4(mix(k*vec3(.34,.38,.70),k,l)*(.55+.55*l)+k*g*.5,1.);}'+extra})
  // The moon, going slowly round.
  const lua=(()=>{const g=new T.IcosahedronGeometry(62,24),p=g.attributes.position,n=p.count,c=new Float32Array(3*n),s=new Float32Array(3*n),v=V(),cr=Array.from({length:26},()=>({d:V(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize(),r:.08+.24*Math.random()**2}))
    for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).normalize();let k=.80,h=0;for(const o of cr){const a=v.angleTo(o.d)/o.r;if(a<1){k=.62+.10*a;h-=.020}else if(a<1.16){k=.92;h+=.012}}v.multiplyScalar(62*(1+h));p.setXYZ(i,v.x,v.y,v.z);c.set([k*k,k*k*.985,k*k*.94],3*i)}
    g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('surface',new T.BufferAttribute(s,3));const m=new T.Mesh(g,tinta());mundo.add(m);m.renderOrder=5;return m})()
  // And, going about their business: the saucer with the cow under it, and a
  // satellite.
  const disco=(()=>{const q=nave(),g=new T.Group(),m=tinta();g.add(new T.Mesh(q.casco,m),new T.Mesh(q.piloto,m));q.luzes.forEach((p,i)=>{const l=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:[0xff5a6a,0xffe35a,0x6ad6ff,0xa6ff6a][i%4],toneMapped:false}));l.position.copy(p);g.add(l)});g.add(new T.Mesh(q.vidro,new T.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.2,depthWrite:false})));const v=new T.Mesh(vaca(),m);v.scale.setScalar(1.7);v.position.set(0,-6.5,0);g.add(v);g.scale.setScalar(3.1);g.userData.vaca=v;g.traverse(o=>{o.renderOrder=o.material?.depthWrite===false?7:6;if(o.material)o.material.transparent=true});mundo.add(g);return g})()
  const satelite=(()=>{const g=new T.Group(),box=(w,h,d,x,y,z,hex,glow=0)=>{const b=cor(new T.BoxGeometry(w,h,d).translate(x,y,z),new T.Color(hex)),n=b.attributes.position.count,s=new Float32Array(3*n);for(let i=0;i<n;i++)s[3*i+1]=glow;b.setAttribute('surface',new T.BufferAttribute(s,3));g.add(new T.Mesh(b,tinta()))}
    box(3,3,5,0,0,0,0xe9e2d0);box(3.2,.6,5.2,0,.6,0,0xe0a92e);for(const s of [-1,1]){box(2,.3,.3,s*2.4,0,0,0x9aa3b4);for(let i=0;i<3;i++)box(3,.14,4,s*(5+i*3.2),0,0,i%2?0x2f5fb8:0x3a74d8)}box(.3,2,.3,0,2.4,0,0x9aa3b4);box(.7,.7,.7,0,3.6,0,0xff5a4a,1);g.scale.setScalar(2.1);g.traverse(o=>{o.renderOrder=6});mundo.add(g);return g})()

  // --- The flags on it ------------------------------------------------------------------
  const pagina=document.createElement('div');pagina.id='espaco';pagina.hidden=true
  pagina.innerHTML='<div class="veu"></div><div class="calor"></div><div class="pinos"></div><button type="button" class="volta" aria-label="Voltar pra cidade">'+icone('voltar')+'</button><p class="titulo">Pra onde vamos?</p>'+
    '<div class="base"><button type="button" class="descer">'+icone('mergulho')+'<span><b></b><i></i></span></button><div class="lugares"></div></div>'
  document.body.append(pagina)
  const $=q=>pagina.querySelector(q),veu=$('.veu'),calor=$('.calor'),bandeira=k=>`<svg viewBox="0 0 60 60" aria-hidden="true"><defs></defs>${BANDEIRA[k]}</svg>`
  const pinos=DESTINOS.map(d=>{
    const p=document.createElement('button'),b=document.createElement('button');p.type=b.type='button';p.className='pino'+(d.breve?' breve':'');b.className=d.breve?'breve':''
    p.innerHTML=`<i>${bandeira(d.bandeira)}</i><b>${d.nome}</b>`;b.innerHTML=`<i>${bandeira(d.bandeira)}</i><b>${d.pais.replace('Estados Unidos','EUA')}</b>`;p.setAttribute('aria-label',d.nome+', '+d.pais);b.setAttribute('aria-label',d.pais)
    for(const e of [p,b])e.addEventListener('click',()=>{if(fase!=='livre')return;if(e===p&&mira===d){desce();return}rumo={lat:d.lat,lon:d.lon,t:0,de:{lat,lon}};toca('psi')})
    $('.pinos').append(p);$('.lugares').append(b);return {d,p,b,at:lugar(d.lat,d.lon,R*1.012)}
  })
  $('.descer').addEventListener('click',()=>desce());$('.volta').addEventListener('click',()=>volta())
  // A finger turns it.
  let dedo=null,vlat=0,vlon=0
  pagina.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;dedo={id:e.pointerId,x:e.clientX,y:e.clientY};pagina.setPointerCapture?.(e.pointerId);rumo=null})
  pagina.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!==dedo.id)return;const k=.16*((alt+R)/(R*2.6));vlon=-(e.clientX-dedo.x)*k*14;vlat=(e.clientY-dedo.y)*k*12;lon=wrap(lon-(e.clientX-dedo.x)*k);lat=clamp(lat+(e.clientY-dedo.y)*k*.85,-72,72);dedo.x=e.clientX;dedo.y=e.clientY})
  for(const k of ['pointerup','pointercancel'])pagina.addEventListener(k,e=>{if(dedo?.id===e.pointerId)dedo=null})

  // --- Being there -----------------------------------------------------------------------
  // `alt`: how high, in units of the planet's; the way up and the way down go
  // by its logarithm, so that everything falls away, or comes, at one pace.
  let on=false,fase='',t=0,relogio=0,lat=0,lon=0,alt=640,cheio=640,mira=null,rumo=null,casa=null,sobra=0,giro=0,subiu=0,pronto=null,antes=null,alvoD=null,ini=null,tombo=0,norte=0,fov=60,fovF=60,tomboF=-.085
  const DIA=[V(1,1,1),V(.6,.73,.9)],SOBE=6.4,DESCE=4.8,CHAO=2400*METRO
  const pos=V(),vel=V(),pose={kind:'voo',w:0,u:0,t:0,phase:0,side:1,aim:V(0,0,-1)},mix=(a,b,k)=>a+(b-a)*k,trecho=(a,b,x)=>suave(clamp((x-a)/(b-a),0,1))
  const carregado=()=>pronto??=Promise.all([carrega(new URL('../../../art/espaco/terra.webp',import.meta.url).href),carrega(new URL('../../../art/espaco/nuvens.webp',import.meta.url).href),carrega(new URL('../../../art/espaco/regioes.webp',import.meta.url).href,'mapa'),T_.pronto]).then(([a,b,c])=>{u.terra.value=a;u.nuvens.value=b;u.regioes.value=c}).catch(e=>{pronto=null;throw e})
  const daqui=()=>DESTINOS.find(x=>x.id===mapName)??DESTINOS[1]
  // Asked for on the way up, so that nobody waits at the top.
  function prepara(){const c=daqui();return Promise.all([carregado(),T_.lugar(c.id,c.lat,c.lon)])}
  function mede(){
    const w=ctx.canvas.width,h=ctx.canvas.height;if(alvo.width!==w||alvo.height!==h)alvo.setSize(w,h)
    camera.aspect=frente.aspect=w/h;fovF=w<h?60:46;tomboF=w<h?-.085:-.04;u.px.value=Math.max(1,h/760)
    // Far enough for all of it to be in the picture.
    const meio=Math.min(fovF*.5*rad,Math.atan(Math.tan(fovF*.5*rad)*camera.aspect));cheio=R/Math.sin(meio*(w<h?.94:.80))-R
  }
  // The sun of the city, for whoever flies, as it stands to the view.
  const solC=V(),solE=V(.45,.62,.64).normalize()
  const olho=V(),qc=new T.Quaternion(),q0=new T.Quaternion(),q1=new T.Quaternion()
  // Which way the ground of a city lies: its east and its north.
  const eixos=id=>{const n=NORTE[id]??[0,-1];return {n,l:[-n[1],n[0]]}}
  const onde=(d,x,z)=>{const {n,l}=eixos(d.id),k=METRO/R/rad;return [d.lat+(x*n[0]+z*n[1])*k,d.lon+(x*l[0]+z*l[1])*k/Math.cos(d.lat*rad)]}
  async function entra({voando=false}={}){
    if(on||fase==='abrindo')return
    fase='abrindo'
    // From where nothing is over the roofs, the clouds close first.
    if(!voando){pagina.hidden=false;pagina.className='abrindo';toca('voa')}
    await Promise.all([prepara(),voando?0:new Promise(r=>setTimeout(r,650))]).catch(()=>{fase='erro'})
    if(fase==='erro'){fase='';pagina.hidden=true;game.fight?.tell?.('O espaço não abriu. Tenta de novo!',2.5);return}
    casa=daqui();mede();t=0;fase='sobe';on=true;mira=null;rumo=null;vlat=vlon=0;sobra=0;giro=subiu=0;pagina.hidden=false
    document.body.classList.add('no-espaco')
    const r=game.actor.root,c=ctx.camera;antes={pai:r.parent,pos:r.position.clone(),rot:r.rotation.y,blow:game.actor.blow,limits:game.actor.limits,sol:ctx.u.sun.value.clone()}
    // Just as they were in the last picture of the city: the same view of the
    // same body, over the same ground.
    c.updateMatrixWorld(true);c.getWorldDirection(olho);const {n,l}=eixos(casa.id)
    ini=voando?{alt:Math.max(.3,(c.position.y-SOLO)*METRO),tombo:Math.PI/2-Math.asin(clamp(-olho.y,-1,1)),norte:Math.atan2(olho.x*l[0]+olho.z*l[1],olho.x*n[0]+olho.z*n[1]),fov:c.fov,pos:r.position.clone().sub(c.position).applyQuaternion(qc.copy(c.quaternion).invert()),q:qc.clone().multiply(r.quaternion).multiply(new T.Quaternion().setFromAxisAngle(Y,-Math.PI))}
      :{alt:CHAO,tombo:.72,norte:0,fov:fovF,pos:V(0,-6,-9),q:new T.Quaternion().setFromAxisAngle(X,.7)}
    solC.copy(antes.sol).applyQuaternion(q0.copy(c.quaternion).invert());if(!voando)solC.copy(solE)
    ;[lat,lon]=voando?onde(casa,c.position.x,c.position.z):[casa.lat,casa.lon];ini.lat=lat;ini.lon=lon;alt=ini.alt;tombo=ini.tombo;norte=ini.norte;fov=ini.fov
    if(voando)relogio=ctx.u.time.value;{const n=(ctx.u.dusk??ctx.u.night).value*(1-ctx.u.mist.value.z);P.noite.value=n;P.tarde.value=voando?Math.max(0,1-ctx.u.mist.value.z-n):0;if(voando)tons(ctx.u,P.claro.value,P.escuro.value)}
    base.add(r);r.position.set(0,0,0);r.rotation.set(0,Math.PI,0);game.actor.limits=null;game.motor.velocity.set(0,0,0);pagina.className='sobe';ctx.ceu?.esconde(false);toca('estrondo')
  }
  function solta(){
    const r=game.actor.root;antes?.pai?.add(r);if(antes){r.position.copy(antes.pos);r.rotation.set(0,antes.rot,0);game.actor.blow=antes.blow;game.actor.limits=antes.limits;ctx.u.sun.value.copy(antes.sol)}antes=null
    on=false;fase='';pagina.className='';pagina.hidden=true;document.body.classList.remove('no-espaco')
  }
  const volta=()=>{if(fase==='livre'){mira=casa;desce()}}
  function desce(){
    if(fase!=='livre'||!mira)return
    if(mira.breve){pagina.classList.remove('nao');void pagina.offsetWidth;pagina.classList.add('nao');$('.titulo').textContent=mira.nome+' chega já já!';toca('vazio');return}
    const [a,b]=onde(mira,...pouso(mira.id));fase='desce';t=0;alvoD={de:alt,lat0:lat,lon0:lon,id:mira.id,lat:a,lon:b};T_.lugar(mira.id,mira.lat,mira.lon);toca('voa');pagina.classList.add('desce')
  }
  function chega(){
    const id=alvoD.id
    if(id!==mapName){avisa(id);travelTo(id);fase='indo';return}
    solta();doCeu(game,ctx,2400)
    // The arena has no sky to come down through: only its clouds, opening.
    if(!ctx.ceu){pagina.hidden=false;pagina.className='chega';setTimeout(()=>{if(!on&&fase==='')pagina.hidden=true},1000)}
  }
  const eixo=new T.Quaternion(),q2=new T.Quaternion(),p=V(),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),m4=new T.Matrix4()
  // Away with the pace they came with, and to rest at the end of it.
  const ritmo=(k,m)=>(k*k*k-2*k*k+k)*m+(3*k*k-2*k*k*k)
  function anda(dt){
    relogio+=dt;t+=dt
    const i=ui.read?.()??{};let x=i.x||0,y=i.y||0
    if(fase==='sobe'){
      const k=clamp(t/SOBE,0,1),L0=Math.log(ini.alt),L1=Math.log(cheio);alt=Math.exp(mix(L0,L1,ritmo(k,.44)));
      // The eyes go up to the edge of the world as it bends away, and back to
      // the ball of it when it is whole.
      const La=Math.log(alt);tombo=mix(mix(ini.tombo,1.03,trecho(Math.log(.7),Math.log(5),La)),tomboF,trecho(Math.log(48),Math.log(cheio*.9),La));norte=mix(ini.norte,0,trecho(Math.log(2),Math.log(cheio*.6),Math.log(alt)));fov=mix(ini.fov,fovF,trecho(0,.6,k));const cl=Math.min(1,dt*(alt>3?1.5:.15));P.noite.value*=1-cl;P.tarde.value*=1-cl;P.claro.value.lerp(DIA[0],cl);P.escuro.value.lerp(DIA[1],cl)
      const v=trecho(Math.log(30),Math.log(cheio),Math.log(alt));lat=mix(ini.lat,casa.lat,v);lon=mix(ini.lon,casa.lon,v)
      if(k>=1){fase='livre';pagina.className='livre';ctx.ceu?.esconde(true)}x=y=0
    }
    if(fase==='desce'){
      const k=clamp(t/DESCE,0,1),s=suave(clamp(t/1.5,0,1));lat=mix(alvoD.lat0,alvoD.lat,s);lon=wrap(alvoD.lon0+wrap(alvoD.lon-alvoD.lon0)*s);alt=Math.exp(mix(Math.log(alvoD.de),Math.log(CHAO),1-ritmo(1-k,.42)))
      tombo=mix(tomboF,0,trecho(0,.22,k))+.47*trecho(.66,1,k);norte=0;P.tarde.value=0;P.claro.value.copy(DIA[0]);P.escuro.value.copy(DIA[1]);fov=mix(fovF,Math.max(fovF,80),trecho(.35,.95,k));P.noite.value=0;ctx.ceu?.esconde(false)
      calor.style.opacity=(.74*trecho(Math.log(200),Math.log(46),Math.log(alt))*(1-trecho(Math.log(9),Math.log(2.2),Math.log(alt)))).toFixed(3);veu.style.opacity=alvoD.id===mapName?0:trecho(.90,.985,k).toFixed(3);x=y=0
      if(k>=1){chega();return}
    }else{calor.style.opacity=0;veu.style.opacity=fase==='sobe'?clamp((ini.pos.y<-5?1-t/.9:.30-t/1.1),0,1):0}
    ctx.ceu?.mostra(alt/METRO*mix(1,3.32,trecho(0,Math.log(80),Math.log(alt/.5))))
    if(fase==='livre'){
      alt+=(cheio-alt)*Math.min(1,3*dt);tombo+=(tomboF-tombo)*Math.min(1,4*dt);norte=0;fov=fovF
      if(Math.hypot(x,y)>.15)rumo=null
      if(rumo){rumo.t+=dt;const s=suave(clamp(rumo.t/1.25,0,1));lat=rumo.de.lat+(rumo.lat-rumo.de.lat)*s;lon=wrap(rumo.de.lon+wrap(rumo.lon-rumo.de.lon)*s);if(rumo.t>=1.25)rumo=null;vlat=vlon=0}
      else{
        const k=1-Math.exp(-dt*(Math.hypot(x,y)>.15?4:2.2));vlon+=((Math.hypot(x,y)>.15?x*62:0)-vlon)*k;vlat+=((Math.hypot(x,y)>.15?y*48:0)-vlat)*k
        if(!dedo){lon=wrap(lon+vlon*dt);lat=clamp(lat+vlat*dt,-72,72)}
      }
      if((i.jump||i.hit||i.dive)&&!anda.era&&mira)desce()
    }
    anda.era=!!(i.jump||i.hit||i.dive)
    // The nearest of them to the middle of the view.
    if(fase==='livre'){
      const c=lugar(lat,lon);let best=null,l=.80;for(const o of pinos){const a=c.dot(lugar(o.d.lat,o.d.lon,1,p));if(a>l){l=a;best=o.d}}
      if(best!==mira){mira=best;if(best){toca('pronto');T_.pega(best.id+'-2');T_.pega(best.id+'-3');T_.pega(best.id+'-4');T_.pega(best.id+'-1')}for(const o of pinos){o.p.classList.toggle('sim',o.d===best);o.b.classList.toggle('sim',o.d===best)}$('.titulo').textContent=best?best.pais:'Pra onde vamos?';$('.descer').hidden=!best;if(best){$('.descer b').textContent=best.breve?'Em breve':best.id===mapName?'Voltar':'Descer';$('.descer i').textContent=best.nome;$('.descer').classList.toggle('breve',!!best.breve)}}
      u.sel.value=mira?.regiao??0
    }
    // The hero.
    const vx=fase==='livre'?clamp(vlon/62,-1,1):0,vy=fase==='livre'?clamp(vlat/48,-1,1):0;giro+=(vx-giro)*Math.min(1,5*dt);subiu+=(vy-subiu)*Math.min(1,5*dt)
    const a=game.actor,r=a.root,kd=fase==='desce'?clamp(t/DESCE,0,1):0,s=fase==='sobe'?suave(clamp(t/(SOBE*.72),0,1)):1
    pos.set(giro*.9,-2.55+.10*Math.sin(relogio*1.3)+subiu*.35+1.9*trecho(.05,.5,kd),-9.4-5*trecho(.05,.45,kd)+3.4*trecho(.7,1,kd));q1.setFromAxisAngle(X,(Math.PI/2-tombo)*trecho(.02,.16,kd))
    if(s<1){pos.lerpVectors(ini.pos,pos,s);pos.y+=.35*Math.sin(Math.PI*s);q0.copy(ini.q).slerp(q1,s);q1.copy(q0)}
    base.position.copy(pos).add(frente.position);base.quaternion.copy(q1);r.position.set(0,0,0);r.rotation.set(0,Math.PI-giro*.75,0);base.updateMatrixWorld(true);ctx.u.sun.value.lerpVectors(solC,solE,s).normalize()
    // Up, as they came; then lying on the way; head first on the way down.
    const sobeV=fase==='sobe'?1-trecho(.45,.95,clamp(t/SOBE,0,1)):0,cai=fase==='desce'?trecho(0,.12,kd):0;vel.set(giro*30,subiu*20+46*sobeV-5*cai,-8-42*cai-6*(1-sobeV)*(1-s));pose.w=fase==='livre'?.18+.72*Math.min(1,Math.hypot(vx,vy)):.95;pose.t=relogio;pose.phase=giro;pose.aim.set(giro*.6,sobeV*1.4-.10+subiu*.7,-1+.8*sobeV).normalize()
    sobra+=dt;let n=0;while(sobra>1/60&&n++<4){sobra-=1/60;a.blow=pose;a.update(game.t+relogio,1/60,0,false,{...game.motor.action,mode:'air',move:'',anchor:null,wall:null,runWall:null,velocity:vel,clearance:500,age:9})}
  }
  function desenha(){
    // The world turns under the view, and the view stays where it is.
    const giraTerra=(la,lo,q)=>q.setFromAxisAngle(X,la*rad).multiply(q2.setFromAxisAngle(Y,-lo*rad))
    giraTerra(lat,lon,universo.quaternion);universo.position.set(0,0,-R-alt);fundo.position.set(0,0,0)
    for(const c of [camera,frente])if(c.fov!==fov){c.fov=fov;c.updateProjectionMatrix()}
    if(camera.projectionMatrix.elements[0]*camera.aspect!==camera.projectionMatrix.elements[5]){camera.updateProjectionMatrix();frente.updateProjectionMatrix()}
    camera.position.set(0,0,0);camera.quaternion.setFromAxisAngle(Z,-norte).multiply(eixo.setFromAxisAngle(X,tombo));camera.updateMatrixWorld(true)
    u.time.value=relogio;P.alto.value=alt;P.tela.value.set(Math.tan(fov*.5*rad)*camera.aspect,Math.tan(fov*.5*rad));P.cam.value.setFromMatrix4(m4.makeRotationFromQuaternion(camera.quaternion));P.geo.value.setFromMatrix4(m4.makeRotationFromQuaternion(universo.quaternion)).transpose()
    const C=fase==='desce'?DESTINOS.find(o=>o.id===alvoD.id):casa;if(C)P.aqui.value.setFromMatrix4(m4.makeRotationFromQuaternion(giraTerra(C.lat,C.lon,qc)))
    const m=relogio*.05;lua.position.set(Math.sin(m+1.9)*R*2.05,R*.42,Math.cos(m+1.9)*R*2.05);lua.rotation.y=m*2
    const o=relogio*.16;disco.position.set(Math.sin(o)*R*1.24,R*.34*Math.sin(o*.7+1),Math.cos(o)*R*1.24);disco.rotation.set(.18*Math.sin(relogio),relogio*.8,.15*Math.cos(relogio*.8));disco.userData.vaca.rotation.set(relogio*.7,relogio*.4,0)
    const s=-relogio*.11+2;satelite.position.set(Math.sin(s)*R*1.16*.8,R*1.16*.6*Math.sin(s*1.3),Math.cos(s)*R*1.16*.8);satelite.rotation.set(relogio*.2,relogio*.3,.3)
    lua.visible=disco.visible=satelite.visible=alt>14
    const was=renderer.getRenderTarget(),auto=renderer.autoClear;renderer.info.reset();renderer.autoClear=false;renderer.setRenderTarget(alvo);renderer.setClearColor(0x05040f,1);renderer.clear();renderer.render(cena,camera);renderer.clearDepth();renderer.render(palco,frente);renderer.autoClear=true;renderer.setRenderTarget(null);renderer.render(folha,plana);renderer.setRenderTarget(was);renderer.autoClear=auto
    // The flags, over it.
    const w=innerWidth,h=innerHeight
    for(const {d:x,p:el,at} of pinos){
      p.copy(at).applyQuaternion(universo.quaternion);const face=p.clone().normalize().dot(V(0,0,1));p.add(universo.position);const vis=(fase==='livre'||fase==='sobe'&&t>SOBE*.86)&&face>.26&&p.z<0;p.project(camera)
      el.style.opacity=vis?clamp((face-.26)*5,0,1):0;el.style.pointerEvents=vis?'auto':'none';if(vis)el.style.transform=`translate(${((p.x*.5+.5)*w).toFixed(1)}px,${((.5-p.y*.5)*h).toFixed(1)}px)`
    }
  }
  const plana=new T.OrthographicCamera(-1,1,1,-1,0,1),folha=new T.Scene();{
    const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Revelar o espaço',depthTest:false,depthWrite:false,uniforms:{cor:{value:alvo.texture}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D cor;varying vec2 q;void main(){vec3 c=max(texture2D(cor,q).rgb,0.);vec2 v=q*(1.-q)*4.;c*=1.-.30*(1.-pow(max(0.,v.x*v.y),.32));vec2 p=mat2(.765,.644,-.644,.765)*gl_FragCoord.xy;float g=dot(c,vec3(.3,.55,.15)),t=1.-smoothstep(.16,.34,length(fract(p*.16)-.5));c+=(t-.22)*.030*smoothstep(.10,.30,g)*(1.-smoothstep(.5,.85,g));vec3 x=max(vec3(0.),c-.729);gl_FragColor=vec4(min(c,vec3(.729))+x/(1.+x*2.2),1.);}'}))
    m.frustumCulled=false;folha.add(m)
  }
  return {entra,solta,prepara,get alt(){return alt},get on(){return on},get fase(){return fase},get mira(){return mira?.id??null},vai(id){const x=DESTINOS.find(o=>o.id===id);if(x&&fase==='livre'){rumo={lat:x.lat,lon:x.lon,t:0,de:{lat,lon}}}},desce,
    tamanho:mede,frame(dt){if(!on)return;anda(Math.min(.1,dt));if(on&&fase!=='indo')desenha()}}
}
