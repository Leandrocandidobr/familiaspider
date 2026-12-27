// Out past the sky: the city falls away, and there is the whole Earth, to go
// round with the stick or a finger. Each place of the game has its flag on
// it; the one ahead lights up, and the great button dives down to it,
// through the clouds, to come out high over that city.
//
// While it is open this draws the frame in place of the game (main.js): a
// scene of its own, with the hero in it, on a target of its own.
import './espaco.css'
import * as T from 'three'
import {nave,vaca} from '../brawl/bichos.js'
import {travelTo,mapName} from '../../map.js'
import {icone} from '../ui/icones.js'
import {avisa,doCeu} from './chegada.js'

const BANDEIRA={
  brasil:'<rect width="60" height="60" fill="#1f9a4c"/><path d="M30 9L56 30 30 51 4 30z" fill="#ffd21f"/><circle cx="30" cy="30" r="11.500" fill="#23408f"/><path d="M19.500 27.500q11-3 21 5" stroke="#fff" stroke-width="3" fill="none"/>',
  eua:'<rect width="60" height="60" fill="#fff"/>'+[0,1,2,3,4,5,6].map(i=>`<rect y="${i*9.23}" width="60" height="4.620" fill="#c9283e"/>`).join('')+'<rect width="32" height="32.300" fill="#2b3f8c"/>'+[[6,6],[16,6],[26,6],[11,12],[21,12],[6,18],[16,18],[26,18],[11,24],[21,24]].map(([x,y])=>`<circle cx="${x}" cy="${y+1}" r="2" fill="#fff"/>`).join(''),
  europa:'<rect width="60" height="60" fill="#22439c"/>'+Array.from({length:12},(_,i)=>`<circle cx="${(30+18*Math.sin(i*Math.PI/6)).toFixed(1)}" cy="${(30-18*Math.cos(i*Math.PI/6)).toFixed(1)}" r="3" fill="#ffd21f"/>`).join(''),
  japao:'<rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="16" fill="#d8263c"/>'
}
export const DESTINOS=[
  {id:'goiania',pais:'Brasil',nome:'Goiânia',lat:-16.68,lon:-49.26,regiao:60,bandeira:'brasil'},
  {id:'manhattan',pais:'Estados Unidos',nome:'Nova York',lat:40.75,lon:-73.98,regiao:120,bandeira:'eua'},
  {id:'bistro',pais:'Europa',nome:'Arena',lat:48.86,lon:2.35,regiao:180,bandeira:'europa'},
  {id:'shibuya',pais:'Japão',nome:'Shibuya',lat:35.66,lon:139.7,regiao:240,bandeira:'japao',breve:true}
]

const R=400,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rad=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),suave=x=>x*x*(3-2*x)
const lugar=(lat,lon,r=1,out=V())=>out.set(Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)).multiplyScalar(r)
const wrap=x=>((x+180)%360+360)%360-180

export function espaco({ctx,game,ui,toca}){
  const {renderer}=ctx,cena=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.2,9000),alvo=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:ctx.low?0:4,depthTexture:new T.DepthTexture(1,1,renderer.capabilities.reversedDepthBuffer?T.FloatType:T.UnsignedIntType)})
  const luz=V(.52,.42,.74).normalize(),mundo=new T.Group(),universo=new T.Group();universo.add(mundo);cena.add(universo)
  const carrega=(url,cor)=>new Promise((ok,no)=>new T.TextureLoader().load(url,t=>{t.colorSpace=T.NoColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;if(cor==='mapa'){t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false}ok(t)},undefined,no))
  const u={time:{value:0},luz:{value:luz},terra:{value:null},nuvens:{value:null},regioes:{value:null},sel:{value:0},perto:{value:0}}

  // --- The Earth -----------------------------------------------------------------
  // The sphere's own turn: longitude 0 looks along +z.
  const esfera=(r,a=96,b=64)=>{const g=new T.SphereGeometry(r,a,b);g.rotateY(-Math.PI/2);return g}
  const terra=new T.Mesh(esfera(R),new T.ShaderMaterial({name:'Terra',uniforms:u,
    vertexShader:'varying vec2 q;varying vec3 n,p;void main(){q=uv;n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform sampler2D terra,nuvens,regioes;uniform vec3 luz;uniform float time,sel,perto;varying vec2 q;varying vec3 n,p;
      void main(){
        vec3 N=normalize(n),E=normalize(cameraPosition-p),c=texture2D(terra,q).rgb;
        // Towards the poles the sheet is drawn out thin: plain ice there.
        float polo=abs(q.y-.5)*2.;c=mix(c,vec3(.90,.95,.985),smoothstep(.915,.965,polo));
        float mar=smoothstep(.06,.22,c.b-max(c.r,c.g)*.92),d=dot(N,luz);
        // Cut into planes of light, as everything here is.
        float l=.30+.34*smoothstep(-.10,.06,d)+.24*smoothstep(.28,.40,d)+.16*smoothstep(.62,.74,d);
        float s=sel<1.?0.:1.-smoothstep(10.,20.,abs(texture2D(regioes,q).r*255.-sel)),w=fwidth(s);
        c=mix(c,vec3(1.,.90,.30),s*(.30+.20*sin(time*5.)));c=mix(c,vec3(1.,.97,.75),smoothstep(.02,.4,w)*.9);
        vec2 v=vec2(time*.0016,0.);
        float sombra=texture2D(nuvens,q+v+vec2(.006,.004)).r,nuv=smoothstep(.10,.75,texture2D(nuvens,q+v).r)*(1.-smoothstep(.80,.93,polo));
        c*=1.-.38*smoothstep(.2,.8,sombra);
        c=mix(c*vec3(.30,.38,.72),c,l)*(.62+.52*l);
        vec3 H=normalize(luz+E);float br=dot(N,H)+.010*sin(q.x*900.)*sin(q.y*700.);c+=mar*vec3(.60,.78,.9)*(.34*smoothstep(.978,.990,br)+.12*smoothstep(.93,.965,br));
        c=mix(c,vec3(.97,.98,1.)*(.50+.52*l),nuv*(.93-.35*s)*(1.-perto*.4));
        float f=1.-max(0.,dot(N,E));c=mix(c,vec3(.42,.74,1.)*(.35+.75*l),.85*pow(f,2.6));
        gl_FragColor=vec4(c,1.);
      }`}))
  mundo.add(terra)
  const ar=new T.Mesh(esfera(R*1.075,64,48),new T.ShaderMaterial({name:'Ar',uniforms:u,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform vec3 luz;varying vec3 n,p;void main(){vec3 N=normalize(n),E=normalize(cameraPosition-p);float f=clamp(-dot(N,E),0.,1.),k=pow(smoothstep(0.,.42,f),2.2)*(.30+.80*smoothstep(-.35,.5,dot(N,luz)));gl_FragColor=vec4(vec3(.25,.60,1.)*k*1.05,1.);}'}))
  mundo.add(ar)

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
  const tinta=(extra='')=>new T.ShaderMaterial({name:'Coisas do espaço',vertexColors:true,side:T.DoubleSide,uniforms:u,vertexShader:'attribute vec3 surface;varying vec3 c,n;varying float g;void main(){c=color;g=surface.y;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 luz;varying vec3 c,n;varying float g;void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float d=dot(N,luz),l=.34+.34*smoothstep(-.1,.02,d)+.36*smoothstep(.35,.44,d);vec3 k=pow(c,vec3(.4545));gl_FragColor=vec4(mix(k*vec3(.34,.38,.70),k,l)*(.55+.55*l)+k*g*.5,1.);}'+extra})
  // The moon, going slowly round.
  const lua=(()=>{const g=new T.IcosahedronGeometry(62,24),p=g.attributes.position,n=p.count,c=new Float32Array(3*n),s=new Float32Array(3*n),v=V(),cr=Array.from({length:26},()=>({d:V(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize(),r:.08+.24*Math.random()**2}))
    for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).normalize();let k=.80,h=0;for(const o of cr){const a=v.angleTo(o.d)/o.r;if(a<1){k=.62+.10*a;h-=.020}else if(a<1.16){k=.92;h+=.012}}v.multiplyScalar(62*(1+h));p.setXYZ(i,v.x,v.y,v.z);c.set([k*k,k*k*.985,k*k*.94],3*i)}
    g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('surface',new T.BufferAttribute(s,3));const m=new T.Mesh(g,tinta());mundo.add(m);return m})()
  // And, going about their business: the saucer with the cow under it, and a
  // satellite.
  const disco=(()=>{const q=nave(),g=new T.Group(),m=tinta();g.add(new T.Mesh(q.casco,m),new T.Mesh(q.piloto,m));q.luzes.forEach((p,i)=>{const l=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:[0xff5a6a,0xffe35a,0x6ad6ff,0xa6ff6a][i%4],toneMapped:false}));l.position.copy(p);g.add(l)});g.add(new T.Mesh(q.vidro,new T.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.2,depthWrite:false})));const v=new T.Mesh(vaca(),m);v.scale.setScalar(1.7);v.position.set(0,-6.5,0);g.add(v);g.scale.setScalar(3.1);g.userData.vaca=v;mundo.add(g);return g})()
  const satelite=(()=>{const g=new T.Group(),box=(w,h,d,x,y,z,hex,glow=0)=>{const b=cor(new T.BoxGeometry(w,h,d).translate(x,y,z),new T.Color(hex)),n=b.attributes.position.count,s=new Float32Array(3*n);for(let i=0;i<n;i++)s[3*i+1]=glow;b.setAttribute('surface',new T.BufferAttribute(s,3));g.add(new T.Mesh(b,tinta()))}
    box(3,3,5,0,0,0,0xe9e2d0);box(3.2,.6,5.2,0,.6,0,0xe0a92e);for(const s of [-1,1]){box(2,.3,.3,s*2.4,0,0,0x9aa3b4);for(let i=0;i<3;i++)box(3,.14,4,s*(5+i*3.2),0,0,i%2?0x2f5fb8:0x3a74d8)}box(.3,2,.3,0,2.4,0,0x9aa3b4);box(.7,.7,.7,0,3.6,0,0xff5a4a,1);g.scale.setScalar(2.1);mundo.add(g);return g})()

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
  pagina.addEventListener('pointermove',e=>{if(!dedo||e.pointerId!==dedo.id)return;const k=.16*(d/(R*2.6));vlon=-(e.clientX-dedo.x)*k*14;vlat=(e.clientY-dedo.y)*k*12;lon=wrap(lon-(e.clientX-dedo.x)*k);lat=clamp(lat+(e.clientY-dedo.y)*k*.85,-72,72);dedo.x=e.clientX;dedo.y=e.clientY})
  for(const k of ['pointerup','pointercancel'])pagina.addEventListener(k,e=>{if(dedo?.id===e.pointerId)dedo=null})

  // --- Being there -----------------------------------------------------------------------
  let on=false,fase='',t=0,relogio=0,lat=0,lon=0,d=R*2,longe=R*2.6,mira=null,rumo=null,casa=null,sobra=0,giro=0,subiu=0,pronto=null,antes=null,alvoD=null
  const heroi=V(),vel=V(),pose={kind:'voo',w:0,u:0,t:0,phase:0,side:1,aim:V(0,0,-1)}
  const carregado=()=>pronto??=Promise.all([carrega(new URL('../../../art/espaco/terra.webp',import.meta.url).href),carrega(new URL('../../../art/espaco/nuvens.webp',import.meta.url).href),carrega(new URL('../../../art/espaco/regioes.webp',import.meta.url).href,'mapa')]).then(([a,b,c])=>{u.terra.value=a;u.nuvens.value=b;u.regioes.value=c}).catch(e=>{pronto=null;throw e})
  function mede(){
    const w=ctx.canvas.width,h=ctx.canvas.height;if(alvo.width!==w||alvo.height!==h)alvo.setSize(w,h)
    camera.aspect=w/h;camera.fov=w<h?60:46;camera.updateProjectionMatrix();u.px.value=Math.max(1,h/760)
    // Far enough for all of it to be in the picture.
    const meio=Math.min(camera.fov*.5*rad,Math.atan(Math.tan(camera.fov*.5*rad)*camera.aspect));longe=R/Math.sin(meio*(w<h?.94:.80))
  }
  async function entra(){
    if(on||fase==='abrindo')return
    fase='abrindo';pagina.hidden=false;pagina.className='abrindo';toca('voa')
    // The clouds close over the city.
    await Promise.all([carregado(),new Promise(r=>setTimeout(r,650))]).catch(()=>{fase='erro'})
    if(fase==='erro'){fase='';pagina.hidden=true;game.fight?.tell?.('O espaço não abriu. Tenta de novo!',2.5);return}
    casa=DESTINOS.find(x=>x.id===mapName)??DESTINOS[1];lat=casa.lat;lon=casa.lon;mede();d=R*1.05;t=0;fase='sobe';on=true;mira=null;rumo=null;vlat=vlon=0;sobra=0
    document.body.classList.add('no-espaco')
    const r=game.actor.root;antes={pai:r.parent,pos:r.position.clone(),rot:r.rotation.y,blow:game.actor.blow,limits:game.actor.limits};cena.add(r);game.actor.limits=null
    pagina.className='sobe';toca('estrondo')
  }
  function solta(){
    const r=game.actor.root;antes?.pai?.add(r);if(antes){r.position.copy(antes.pos);r.rotation.set(0,antes.rot,0);game.actor.blow=antes.blow;game.actor.limits=antes.limits}antes=null
    on=false;fase='';pagina.className='';pagina.hidden=true;document.body.classList.remove('no-espaco')
  }
  const volta=()=>{if(fase==='livre'){mira=casa;desce(true)}}
  function desce(){
    if(fase!=='livre'||!mira)return
    if(mira.breve){pagina.classList.remove('nao');void pagina.offsetWidth;pagina.classList.add('nao');$('.titulo').textContent=mira.nome+' chega já já!';toca('vazio');return}
    fase='desce';t=0;alvoD={de:d,lat0:lat,lon0:lon,...mira};toca('voa');pagina.classList.add('desce')
  }
  function chega(){
    const id=alvoD.id
    if(id!==mapName){avisa(id);travelTo(id);fase='indo';return}
    solta();doCeu(game);pagina.hidden=false;pagina.className='chega';setTimeout(()=>{if(!on&&fase==='')pagina.hidden=true},1000)
  }
  const eixo=new T.Quaternion(),q2=new T.Quaternion(),p=V(),X=V(1,0,0),Y=V(0,1,0)
  function anda(dt){
    relogio+=dt;t+=dt
    const i=ui.read?.()??{};let x=i.x||0,y=i.y||0
    if(fase==='sobe'){const k=clamp(t/2.6,0,1);d=R*1.05+(longe-R*1.05)*suave(k)**1.25;if(k>=1){fase='livre';pagina.className='livre'}x=y=0}
    if(fase==='desce'){
      const k=clamp(t/2.7,0,1),e=clamp(t/1.1,0,1),s=suave(e);lat=alvoD.lat0+(alvoD.lat-alvoD.lat0)*s;lon=wrap(alvoD.lon0+wrap(alvoD.lon-alvoD.lon0)*s)
      d=alvoD.de+(R*1.012-alvoD.de)*k**3.2;calor.style.opacity=clamp((k-.52)*4,0,1)*(1-clamp((k-.90)*10,0,1));veu.style.opacity=clamp((k-.86)*7.5,0,1);x=y=0
      if(k>=1){chega();return}
    }else{calor.style.opacity=0;veu.style.opacity=fase==='sobe'?clamp(1-t/.8,0,1):0}
    if(fase==='livre'){
      d+=(longe-d)*Math.min(1,3*dt)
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
      if(best!==mira){mira=best;if(best)toca('pronto');for(const o of pinos){o.p.classList.toggle('sim',o.d===best);o.b.classList.toggle('sim',o.d===best)}$('.titulo').textContent=best?best.pais:'Pra onde vamos?';$('.descer').hidden=!best;if(best){$('.descer b').textContent=best.breve?'Em breve':best.id===mapName?'Voltar':'Descer';$('.descer i').textContent=best.nome;$('.descer').classList.toggle('breve',!!best.breve)}}
      u.sel.value=mira?.regiao??0
    }
    // The hero.
    const vx=fase==='livre'?clamp(vlon/62,-1,1):0,vy=fase==='livre'?clamp(vlat/48,-1,1):0;giro+=(vx-giro)*Math.min(1,5*dt);subiu+=(vy-subiu)*Math.min(1,5*dt)
    const a=game.actor,r=a.root,fundoH=fase==='desce'?clamp(t/.6,0,1):0,entraH=fase==='sobe'?suave(clamp((t-.5)/1.6,0,1)):1
    heroi.set(giro*.9,-2.55-(1-entraH)*5+.10*Math.sin(relogio*1.3)+subiu*.35,-9.4-fundoH*suave(clamp(t/2.2,0,1))*16);r.position.copy(heroi);r.rotation.set(0,Math.PI-giro*.75,0)
    vel.set(giro*30,subiu*20,-8-40*fundoH-26*(1-entraH));pose.w=fase==='livre'?.18+.72*Math.min(1,Math.hypot(vx,vy)):.95;pose.t=relogio;pose.phase=giro;pose.aim.set(giro*.6,fase==='sobe'?.75:-.10+subiu*.7-fundoH*.25,-1).normalize()
    sobra+=dt;let n=0;while(sobra>1/60&&n++<4){sobra-=1/60;a.blow=pose;a.update(game.t+relogio,1/60,0,false,{...game.motor.action,mode:'air',move:'',anchor:null,wall:null,runWall:null,velocity:vel,clearance:500,age:9})}
  }
  function desenha(){
    // The world turns under the view, and the view stays where it is.
    eixo.setFromAxisAngle(X,lat*rad);q2.setFromAxisAngle(Y,-lon*rad);universo.quaternion.copy(eixo).multiply(q2);universo.position.set(0,0,-d);fundo.position.set(0,0,0)
    camera.position.set(0,0,0);camera.quaternion.identity();const portrait=camera.aspect<1;camera.rotation.set((portrait?-.085:-.04)*clamp((d-R)/(longe-R),0,1),0,0);camera.updateMatrixWorld(true)
    u.time.value=relogio;u.perto.value=clamp(1.6-(d-R)/(R*.5),0,1)
    const m=relogio*.05;lua.position.set(Math.sin(m+1.9)*R*2.05,R*.42,Math.cos(m+1.9)*R*2.05);lua.rotation.y=m*2
    const o=relogio*.16;disco.position.set(Math.sin(o)*R*1.24,R*.34*Math.sin(o*.7+1),Math.cos(o)*R*1.24);disco.rotation.set(.18*Math.sin(relogio),relogio*.8,.15*Math.cos(relogio*.8));disco.userData.vaca.rotation.set(relogio*.7,relogio*.4,0)
    const s=-relogio*.11+2;satelite.position.set(Math.sin(s)*R*1.16*.8,R*1.16*.6*Math.sin(s*1.3),Math.cos(s)*R*1.16*.8);satelite.rotation.set(relogio*.2,relogio*.3,.3)
    const was=renderer.getRenderTarget(),auto=renderer.autoClear;renderer.info.reset();renderer.autoClear=true;renderer.setRenderTarget(alvo);renderer.setClearColor(0x05040f,1);renderer.clear();renderer.render(cena,camera);renderer.setRenderTarget(null);renderer.render(folha,plana);renderer.setRenderTarget(was);renderer.autoClear=auto
    // The flags, over it.
    const w=innerWidth,h=innerHeight
    for(const {d:x,p:el,at} of pinos){
      p.copy(at).applyQuaternion(universo.quaternion);const face=p.clone().normalize().dot(V(0,0,1));p.add(universo.position);const vis=(fase==='livre'||fase==='sobe'&&t>1.8)&&face>.26&&p.z<0;p.project(camera)
      el.style.opacity=vis?clamp((face-.26)*5,0,1):0;el.style.pointerEvents=vis?'auto':'none';if(vis)el.style.transform=`translate(${((p.x*.5+.5)*w).toFixed(1)}px,${((.5-p.y*.5)*h).toFixed(1)}px)`
    }
  }
  const plana=new T.OrthographicCamera(-1,1,1,-1,0,1),folha=new T.Scene();{
    const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Revelar o espaço',depthTest:false,depthWrite:false,uniforms:{cor:{value:alvo.texture}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:'uniform sampler2D cor;varying vec2 q;void main(){vec3 c=max(texture2D(cor,q).rgb,0.);vec2 v=q*(1.-q)*4.;c*=1.-.30*(1.-pow(max(0.,v.x*v.y),.32));vec2 p=mat2(.765,.644,-.644,.765)*gl_FragCoord.xy;float g=dot(c,vec3(.3,.55,.15)),t=1.-smoothstep(.16,.34,length(fract(p*.16)-.5));c+=(t-.22)*.030*smoothstep(.10,.30,g)*(1.-smoothstep(.5,.85,g));vec3 x=max(vec3(0.),c-.729);gl_FragColor=vec4(min(c,vec3(.729))+x/(1.+x*2.2),1.);}'}))
    m.frustumCulled=false;folha.add(m)
  }
  return {entra,solta,get on(){return on},get fase(){return fase},get mira(){return mira?.id??null},vai(id){const x=DESTINOS.find(o=>o.id===id);if(x&&fase==='livre'){rumo={lat:x.lat,lon:x.lon,t:0,de:{lat,lon}}}},desce,
    tamanho:mede,frame(dt){if(!on)return;anda(Math.min(.1,dt));if(on&&fase!=='indo')desenha()}}
}
