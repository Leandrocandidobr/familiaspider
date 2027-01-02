// New Year's Eve, over the great cities: from six in the evening of the 31st
// until the 1st is over, fireworks go up round whoever plays; at midnight, by
// the clock on the wall, the count goes down and the year is written in the
// sky. Five boxes of rockets stand about the streets, to be lit by hand.
import * as T from 'three'
import {conta} from '../../mundo/conta.js'
const SONS=Object.values(import.meta.glob('../../../art/fogos/*.mp3',{eager:true,query:'?url',import:'default'}))
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,sin,cos,PI,sqrt,floor,ceil,hypot,abs}=Math
const KEY='familia-anonovo',CAIXAS=5,VIRADA=150

// Whether it is on at a moment, which year comes or has come, and how many seconds are left to it.
export function hora(d=new Date()){
  const m=d.getMonth(),dia=d.getDate(),vem=m===11&&dia===31,foi=m===0&&dia===1,ano=d.getFullYear()+(vem?1:0),zero=new Date(ano,0,1).getTime()
  return {on:vem&&d.getHours()>=18||foi,ano,falta:(zero-d.getTime())/1000}
}
// Where the sparks of one go: a ball, a ring, a weeping willow, a heart, a star.
export const FORMAS=['bola','bola','dupla','anel','chorao','coracao','estrela']
export function rumo(forma,i,n,r=random){
  const w=i/n*PI*2
  if(forma==='anel'){const a=w+.02*r();return [cos(a),.22*sin(a*2)*.3+.04*(r()-.5),sin(a)]}
  if(forma==='coracao'){const k=.0588;return [16*sin(w)**3*k,(13*cos(w)-5*cos(2*w)-2*cos(3*w)-cos(4*w))*k,.05*(r()-.5)]}
  if(forma==='estrela'){const q=w/(PI*2)*10,j=floor(q),f=q-j,p=k=>{const a=k*PI/5+PI/2,R=k%2?.42:1;return [cos(a)*R,sin(a)*R]},[a,b]=p(j),[c,d]=p(j+1);return [a+(c-a)*f,b+(d-b)*f,.04*(r()-.5)]}
  // (Evenly round a ball, by the golden angle.)
  const y=1-2*(i+.5)/n,s=sqrt(max(0,1-y*y)),a=i*2.39996,k=forma==='dupla'&&i%3===0?.48:.86+.16*r();return [cos(a)*s*k,y*k,sin(a)*s*k]
}
const CORES=[0xff4a3a,0xffc23a,0x4affa0,0x4ab8ff,0xc86aff,0xff6ac0,0xfff0c8,0xff8a2b]
const VERT=`attribute vec4 semente;attribute vec3 rumo;uniform vec4 centro[N],cor[N],outra[N];uniform float agora,alto;varying vec4 c;
void main(){
  int b=int(semente.x+.5);vec4 C=centro[b];float tipo=outra[b].a,cauda=semente.z,t=agora-C.w-cauda*(tipo>1.5?.10:.065),R=cor[b].a;vec3 p;float a=0.,s=1.,s_=1.;
  float chega=1.15;
  if(t<0.){
    // On its way up: a thread of sparks behind a light.
    float u=(t-semente.y*.30*step(.5,cauda+semente.w))/chega+1.;
    if(semente.w>.16||u<0.||C.w<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    p=C.xyz-vec3(0.,1.,0.)*(1.-u)*(1.-u)*R*2.6;p.xz+=.25*(semente.yy-.5)*(1.-u);a=.9*(1.-.2*cauda)*(1.-semente.y*.7);s=.55;c.rgb=vec3(1.,.82,.5);
  }else{
    float L=tipo>1.5?3.5:2.3;
    if(t>L||C.w<0.){gl_Position=vec4(2.,2.,2.,1.);return;}
    p=C.xyz+rumo*R*(1.-exp(-(tipo>1.5?1.9:2.7)*t));p.y-=(tipo>1.5?2.5:1.15)*t*t;
    a=1.-smoothstep(L*.45,L*(.75+.25*semente.y),t);a*=1.-.23*cauda;s_=1.-.16*cauda;
    float pisca=step(.62,semente.w)*smoothstep(.9,1.5,t);a*=1.-pisca*.75*step(.5,fract(t*9.+semente.y*7.));
    c.rgb=mix(mix(vec3(1.4),cor[b].rgb,smoothstep(0.,.22,t)),outra[b].rgb,smoothstep(L*.30,L*.62,t));s=(1.25-.55*t/L)*(1.+2.2*exp(-11.*t));
  }
  vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(s*s_*(.017*R+.34)*alto*projectionMatrix[1][1]/max(1.,-v.z),2.2,44.);c.a=a;
}`
const LETRA=`attribute vec4 semente;attribute vec3 rumo;uniform vec3 onde,lado;uniform float agora,alto,nasceu,R;varying vec4 c;
void main(){float t=agora-nasceu-semente.y*.5;if(t<0.||t>8.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float k=1.-exp(-3.4*t);vec3 p=onde+(lado*rumo.x+vec3(0.,1.,0.)*rumo.y)*R*k;p.y-=.9*max(0.,t-5.)*max(0.,t-5.)*(.6+semente.w);
  float a=1.-smoothstep(5.2,7.8,t);a*=.72+.28*sin(agora*11.+semente.w*40.);c=vec4(mix(vec3(1.5),semente.z>.5?vec3(1.,.78,.25):vec3(.55,.85,1.),smoothstep(0.,.5,t)),a);
  vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(1.15*alto*projectionMatrix[1][1]/max(1.,-v.z),2.5,22.);}`
const FRAG=`varying vec4 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float a=c.a*(pow(1.-r,1.6)+.5*smoothstep(.22,0.,r));gl_FragColor=vec4(c.rgb*1.55*a,a);}`
const material=(vertexShader,uniforms,defines)=>new T.ShaderMaterial({name:'Fogos',vertexShader,fragmentShader:FRAG,uniforms,defines:defines??{},transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})

// The lights themselves. `estoura` sends one up, to go off at a place.
export function fogos(ctx,{pouco=ctx.low}={}){
  const N=pouco?7:12,S=pouco?72:150,K=pouco?3:4,total=N*S*K,sem=new Float32Array(total*4),rum=new Float32Array(total*3),vec=(w=0)=>Array.from({length:N},()=>new T.Vector4(0,0,0,w))
  const u={centro:{value:vec(-1)},cor:{value:vec()},outra:{value:vec()},agora:{value:0},alto:{value:800}}
  for(let b=0,i=0;b<N;b++)for(let s=0;s<S;s++){const y=random(),w=random();for(let k=0;k<K;k++,i++)sem.set([b,y,k,w],4*i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(total*3),3));g.setAttribute('semente',new T.BufferAttribute(sem,4));const aR=new T.BufferAttribute(rum,3).setUsage(T.DynamicDrawUsage);g.setAttribute('rumo',aR)
  const luzes=new T.Points(g,material(VERT,u,{N}));luzes.name='Fogos';luzes.frustumCulled=false;luzes.renderOrder=5;luzes.userData.dynamic=true;luzes.visible=false;ctx.scene.add(luzes)
  let t=0,vez=0,ate=-1,letras=null,uL=null;const sons=[],fila=[]
  function estoura(p,{forma=FORMAS[floor(random()*FORMAS.length)],R=17+14*random(),c1=CORES[floor(random()*CORES.length)],c2=random()<.5?c1:CORES[floor(random()*CORES.length)],olho=null,sobe=1.15}={}){
    const b=vez++%N,n=S*K,a=new T.Color(),plano=forma==='coracao'||forma==='estrela',w=plano&&olho?Math.atan2(olho.x-p.x,olho.z-p.z):forma==='anel'?random()*6:0,cw=cos(w),sw=sin(w),incl=forma==='anel'?.3+.9*random():0,ci=cos(incl),si=sin(incl)
    for(let s=0;s<S;s++){let [x,y,z]=rumo(forma,s,S);if(incl){const q=y*ci-z*si;z=y*si+z*ci;y=q}const X=x*cw+z*sw,Z=-x*sw+z*cw;for(let k=0;k<K;k++)rum.set([X,y,Z],3*(b*n+s*K+k))}
    aR.addUpdateRange(b*n*3,n*3);aR.needsUpdate=true
    const T0=t+sobe;u.centro.value[b].set(p.x,p.y,p.z,T0);a.set(c1);u.cor.value[b].set(a.r,a.g,a.b,R);a.set(forma==='chorao'?0xffb84a:c2);u.outra.value[b].set(a.r,a.g,a.b,forma==='chorao'?2:1);ate=max(ate,T0+3.7);luzes.visible=true
    const d=olho?olho.distanceTo(p):80;fila.push({em:T0+min(.9,d/340),d,R})
  }
  // Words in the sky: each letter in points, turned to whoever looks.
  function escreve(texto,p,olho,R=46){
    const c=document.createElement('canvas');c.width=640;c.height=300;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';const L=texto.split('\n');L.forEach((l,i)=>{x.font=`900 ${i?170:96}px "Barlow Condensed",Impact,sans-serif`;x.fillText(l,320,i?205:62)})
    const d=x.getImageData(0,0,640,300).data,tudo=[];for(let j=0;j<300;j+=5)for(let i=0;i<640;i+=5)if(d[4*(j*640+i)+3]>120)tudo.push([(i-320)/320,(150-j)/320,j<118?0:1])
    const most=pouco?700:1500;while(tudo.length>most)tudo.splice(floor(random()*tudo.length),1)
    letras?.geometry.dispose();const n=tudo.length,g=new T.BufferGeometry(),a=new Float32Array(4*n),r=new Float32Array(3*n);tudo.forEach(([x,y,k],i)=>{a.set([0,random(),k,random()],4*i);r.set([x,y,0],3*i)});g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*n),3));g.setAttribute('semente',new T.BufferAttribute(a,4));g.setAttribute('rumo',new T.BufferAttribute(r,3))
    if(!letras){uL={onde:{value:V()},lado:{value:V(1,0,0)},agora:u.agora,alto:u.alto,nasceu:{value:0},R:{value:R}};letras=new T.Points(g,material(LETRA,uL));letras.name='Ano novo';letras.frustumCulled=false;letras.renderOrder=6;letras.userData.dynamic=true;ctx.scene.add(letras)}else letras.geometry=g
    const w=Math.atan2(olho.x-p.x,olho.z-p.z);uL.onde.value.copy(p);uL.lado.value.set(cos(w),0,-sin(w));uL.nasceu.value=t;uL.R.value=R;letras.visible=true;ate=max(ate,t+9)
  }
  const tampao=new Map();let tocando=0
  const pede=(ac,url)=>{let o=tampao.get(url);if(!o){o={b:null};tampao.set(url,o);fetch(url).then(r=>r.arrayBuffer()).then(a=>ac.decodeAudioData(a)).then(b=>{o.b=b}).catch(()=>tampao.delete(url))}return o.b}
  function som({d,R}){if(tocando>6)return;ctx.brawlSound?.((ac,out)=>{for(const s of SONS)pede(ac,s);const b=pede(ac,SONS[floor(random()*SONS.length)]);if(!b)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.playbackRate.value=.62+.3*random()-.006*(R-14);f.type='lowpass';f.frequency.value=max(500,5200-20*d);g.gain.value=.34/(1+d/110);s.connect(f).connect(g).connect(out);tocando++;s.onended=()=>{tocando--};s.start()})}
  return {estoura,escreve,get on(){return t<ate},get t(){return t},
    passo(dt,camera){
      if(!luzes.visible&&!letras?.visible&&!fila.length)return void(t+=dt);t+=dt;u.agora.value=t;u.alto.value=(ctx.renderer?.domElement??ctx.canvas).height*.5
      for(let i=fila.length-1;i>=0;i--)if(t>=fila[i].em){som(fila[i]);fila.splice(i,1)}
      if(t>ate){luzes.visible=false;if(letras)letras.visible=false}
    },
    fora(){for(const o of [luzes,letras])if(o){o.removeFromParent();o.geometry.dispose();o.material.dispose()}}}
}

export function anoNovo({ctx,game,teste=null}){
  const F=fogos(ctx),agora=()=>teste?new Date(teste+performance.now()):new Date(),p=V(),f=V(),m=game.motor
  let H=hora(agora()),proxima=3,conta_=99,festa=0,ve=0,disse=false,caixas=null,rajada=[]
  const lido=()=>{try{return JSON.parse(localStorage.getItem(KEY)??'{}')}catch{return {}}},guarda=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{/* This visit only. */}}
  const S=lido()[H.ano]??{caixas:[],virou:false},salva=()=>guarda({[H.ano]:S})
  // Somewhere over the city, most of them before whoever looks.
  function lugar(cam,perto=false){
    cam.getWorldDirection(f);const w=Math.atan2(f.x,f.z)+(random()<.78?(random()-.5)*1.5:random()*6.28),d=perto?75+40*random():115+120*random();return V(cam.position.x+sin(w)*d,max(cam.position.y-22,0)+18+d*(.30+.36*random()),cam.position.z+cos(w)*d)
  }
  const solta=(cam,o={},perto=false)=>F.estoura(lugar(cam,perto),{olho:cam.position,...o})
  function grande(cam){festa=VIRADA;cam.getWorldDirection(f);f.y=0;f.normalize();F.escreve('FELIZ\n'+H.ano,V(cam.position.x+f.x*95,cam.position.y+62,cam.position.z+f.z*95),cam.position,30);for(let i=0;i<8;i++)rajada.push({em:.25*i,o:{}})}
  // --- The five boxes -----------------------------------------------------------------------------
  function poeCaixas(){
    caixas=[];const o=V().copy(m.position),y0=o.y,passo=ctx.low?22:22
    for(let k=0;k<CAIXAS;k++)for(let j=0;j<26;j++){
      const w=k*PI*2/CAIXAS+.5+(j%5-2)*.22,d=34+k*11+j*3.2,x=o.x+sin(w)*d,z=o.z+cos(w)*d,c=m.below(x,y0+4,z,9);if(!c||abs(c.y-y0)>2.6||ctx.waterAt?.(x,z)||ctx.beiras?.some(([a,b,r])=>hypot(x-a,z-b)<r+2)||caixas.some(q=>hypot(q.p.x-x,q.p.z-z)<passo))continue
      if(!m.clear?.(x,c.y+.1,z))continue
      caixas.push({k,p:V(x,c.y,z),g:caixa(),acesa:S.caixas.includes(k),t:0});break
    }
    for(const c of caixas){c.g.position.copy(c.p);c.facho=facho();c.facho.position.copy(c.p);ctx.scene.add(c.g,c.facho);c.facho.visible=!c.acesa}
  }
  const tinta=h=>new T.MeshBasicMaterial({color:h}),M={verm:tinta(0xd83a2e),ouro:tinta(0xffc93f),esc:tinta(0x3a2030),pav:tinta(0xf6f3ea)}
  const gC=new T.BoxGeometry(1.1,.55,.8).translate(0,.275,0),gF=new T.BoxGeometry(1.14,.12,.84).translate(0,.3,0),gT=new T.CylinderGeometry(.09,.09,.5,8).translate(0,.72,0),gP=new T.ConeGeometry(.11,.2,8).translate(0,1.06,0)
  function caixa(){const g=new T.Group();g.add(new T.Mesh(gC,M.verm),new T.Mesh(gF,M.ouro));for(let i=0;i<6;i++){const a=new T.Mesh(gT,i%2?M.pav:M.esc),b=new T.Mesh(gP,i%2?M.verm:M.ouro);a.position.set(-.34+.34*(i%3),0,i<3?-.17:.17);b.position.copy(a.position);g.add(a,b)}g.traverse(o=>{o.userData.dynamic=true});return g}
  const gL=new T.CylinderGeometry(.55,.75,26,18,1,true).translate(0,13,0),mL=new T.ShaderMaterial({name:'Facho',uniforms:{t:ctx.u.time},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t;void main(){float a=pow(1.-q.y,2.2)*(.34+.10*sin(q.y*22.-t*5.));gl_FragColor=vec4(vec3(1.,.62,.24)*a,a);}'})
  const facho=()=>{const o=new T.Mesh(gL,mL);o.renderOrder=4;o.userData.dynamic=true;return o}
  function acende(c,cam){
    c.acesa=true;c.facho.visible=false;S.caixas.push(c.k);salva();const n=S.caixas.length;game.suit.som?.('pronto');for(let i=0;i<7;i++)rajada.push({em:.5+.32*i,de:c.p})
    if(n>=CAIXAS){conta.fez('anonovo');setTimeout(()=>grande(cam),3200);game.fight.tell('As 5 acesas! Olha pro céu!',3.4)}else game.fight.tell(`Fogos acesos! ${n} de ${CAIXAS}`,2.4)
  }
  function tick(t,dt,camera){
    dt=min(.1,dt||0);const cam=camera??game.lens?.camera;if(!cam)return;F.passo(dt,cam)
    if((ve-=dt)<=0){ve=.1
      H=hora(agora());if(game.sky)game.sky.festa=H.on&&!ctx.evento?.on&&(h=>h>=18||h<6)(new Date(agora()).getHours())?{night:1,day:0}:null
      // The count, by the clock on the wall.
      if(H.on){const s=ceil(H.falta);if(s!==conta_){const de=conta_;conta_=s;if(s===60||s===30)game.fight.tell(`Faltam ${s} segundos!`,2.6);else if(s>0&&s<=10){game.fight.tell(String(s),.95);game.suit.som?.('bipe')}else if(s<=0&&s>-240&&de!==99&&!S.virou||s<=0&&s>-240&&!S.virou){S.virou=true;salva();game.fight.tell(`FELIZ ${H.ano}!`,6);grande(cam)}}}
    }
    for(let i=rajada.length-1;i>=0;i--)if((rajada[i].em-=dt)<=0){const r=rajada.splice(i,1)[0];if(r.de)F.estoura(V(r.de.x+(random()-.5)*16,r.de.y+30+14*random(),r.de.z+(random()-.5)*16),{olho:cam.position,R:9+6*random()});else solta(cam,r.o,i%3===0)}
    if(!H.on)return
    // (Once they stand in the street: many begin on top of a building.)
    if(!disse&&t>6&&m.position.y<9&&(m.action.mode==='ground'||m.action.mode==='land')){disse=true;poeCaixas();if(S.caixas.length<CAIXAS&&caixas.length)setTimeout(()=>game.fight.tell('Ano novo! Acenda as caixas de fogos nos fachos de luz',4.2),4000)}
    festa=max(0,festa-dt)
    if((proxima-=dt)<=0){const perto=H.falta>0&&H.falta<600||H.falta<=0&&H.falta>-1800;proxima=festa>0?(ctx.low?.55:.30)+.4*random():perto?.9+1.3*random():1.8+3.4*random();solta(cam);if(random()<.22)rajada.push({em:.2,o:{}},{em:.42,o:{}})
      if(festa>0&&festa<VIRADA-30&&random()<.035)grande(cam),festa=max(0,festa-25)}
    p.copy(m.position);for(const c of caixas??[])if(!c.acesa&&hypot(p.x-c.p.x,p.z-c.p.z)<2.3&&abs(p.y-c.p.y)<2.6)acende(c,cam)
  }
  return {tick,F,grande,get caixas(){return caixas},get estado(){return {H,festa,S,disse}}}
}
