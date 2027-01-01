// The places of a world: a base, a nest, a market. Each is put together out of
// models when somebody comes near, one drawing for all that stands still in
// it, with its people, its pads for the ships, and its way back home.
import * as T from 'three'
import {abre,vivo} from './coisas.js'
import {em,junta,rgb,argola,tora} from './feitio.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {dado,semente} from './ruido.js'
import {bicho} from './bichario.js'
import {CHAPEUS} from './chapeus.js'
import {feira} from './barraca.js'
import {placa} from './porto.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,hypot,atan2,PI,min,max,exp,abs}=Math,G=PI/180
// What of each model stops a body: r round, else how much of its width; h of its height.
const DURO={modulo:[1.03,1],moduloB:[1.12,1],moduloC:[1.05,1],estufa:[.88,.62],garagem:[1.1,1],deposito:[.0,0],depositoB:[.86,.9],broca:[.7,1],modulolunar:[.9,.9],pouso:[.94,1],poste:[.12,1],telhado:[.8,.9],paineis:[.9,.4],painel:[.8,.7],jipe:[.8,.86],caminhao:[.8,.9],torreBaixa:[.66,1],torreAlta:[.66,1],turbina:[.14,1],tunel:[.8,1]}
const REDONDO=new Set(['modulo','moduloB','moduloC','estufa','garagem','pouso','modulolunar','poste','turbina','broca','torreBaixa','torreAlta'])

export function vilas({cena,tinta,u,terra,S,low,leve,monta,som=()=>{},diz=()=>{},po=null}){
  let lista=[],mundo=null,vez=0
  const luzV='varying vec2 q;varying float h;void main(){q=uv;h=position.y;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}'
  // The light that stands in a way back home.
  const feixe=(cor)=>new T.ShaderMaterial({name:'Teleporte',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:u.time,cor:{value:V(...rgb(cor))},forca:{value:1}},vertexShader:luzV,
    fragmentShader:'uniform float time,forca;uniform vec3 cor;varying vec2 q;varying float h;void main(){float a=q.x*6.283,s=.5+.5*sin(a*3.+h*2.6-time*4.),r=.5+.5*sin(a*5.-h*4.-time*6.);float k=(.16+.55*smoothstep(.55,.95,s)+.25*smoothstep(.7,.98,r))*(1.-smoothstep(.15,1.,q.y))*forca;gl_FragColor=vec4(cor*k*1.3,1.);}'})
  // A skin that holds the air in, at the bottom of the sea: its edge shines, and the light goes over it.
  const domo=(cor,forte)=>new T.ShaderMaterial({name:'Domo',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:u.time,rede:u.rede,nevoa:u.nevoa,luzSol:u.luzSol,cor:{value:V(...rgb(cor)).multiplyScalar(forte)}},
    vertexShader:'varying vec3 P,N;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;N=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D rede;uniform float time;uniform vec4 nevoa;uniform vec3 cor,luzSol;varying vec3 P,N;void main(){vec3 V=cameraPosition-P;float d=length(V);V/=d;float f=1.-abs(dot(normalize(N),V)),b=texture2D(rede,P.xz*.021+vec2(P.y*.03,time*.008)).r*texture2D(rede,P.zx*.034-vec2(time*.011,P.y*.02)).r;float k=(.022+.62*f*f*f*f+.30*b*(.12+f*f))*exp(-d*nevoa.x*.011)*smoothstep(.2,2.,d);gl_FragColor=vec4(cor*k,1.);}'})
  // What shines from afar, through all the water there is between.
  const brilho=new T.ShaderMaterial({name:'Clarao',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{nevoa:u.nevoa,time:u.time},
    vertexShader:'attribute vec4 lugar;attribute vec3 tinta;uniform vec4 nevoa;uniform float time;varying vec2 q;varying vec3 c;void main(){q=position.xy;vec4 p=viewMatrix*vec4(lugar.xyz,1.);float d=length(p.xyz),r=lugar.w;c=tinta*exp(-d*nevoa.x*.0095)*smoothstep(r*.12,r*.75,d)*(.93+.07*sin(time*2.+lugar.x));p.xyz*=1.-min(r*.55,d*.5)/max(d,.01);p.xy+=position.xy*r*(1.-min(r*.55,d*.5)/max(d,.01));gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec2 q;varying vec3 c;void main(){float k=max(0.,1.-length(q));gl_FragColor=vec4(c*k*k*(.42+.9*k*k*k),1.);}'})
  function claroes(l){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('lugar',new T.InstancedBufferAttribute(Float32Array.from(l.flatMap(o=>o.slice(0,4))),4));g.setAttribute('tinta',new T.InstancedBufferAttribute(Float32Array.from(l.flatMap(o=>o.slice(4))),3));g.instanceCount=l.length;const m=new T.Mesh(g,brilho);m.frustumCulled=false;m.renderOrder=25;m.name='Claroes';m.userData.solto=true;return m}
  const matSolto=tinta.comum({nome:'Solto',lado:T.DoubleSide})
  // An animal that talks, in the words of those who are made of bones (coisas.js, vivo). `usa`: what it has on.
  function falante(p){
    const mat=tinta.comum({nome:'Fala '+p.n,lado:T.DoubleSide,def:{BICHO:1,SOLO:1},extra:{jeito:{value:new T.Vector4(.3,.02,0,.6)},passada:{value:new T.Vector4(0,0,0,.37)}}}),malha=new T.Mesh(bicho(p.n).geo,mat),raiz=new T.Group();mat.uniforms.tom.value.set(...rgb(p.tom??0xffffff));malha.frustumCulled=false;raiz.add(malha);if(p.usa){const u=new T.Mesh(p.usa,matSolto);u.userData.solto=true;u.customDepthMaterial=DE_LONGE;marca(u);raiz.add(u)}let t=0,a=0
    return {raiz,malha,mix:{update(){}},faz(n){a=n==='acena'?1:0},passo(dt){t+=dt;const q=mat.uniforms.passada.value;q.z+=(a*(.35+.35*sin(t*9))-q.z)*min(1,dt*8)},solta(){mat.dispose()}}
  }
  // A hat (chapeus.js) on one of those who are made of bones: [which, how wide, how much lower].
  function cobre(c,m,[qual,larg=1,desce=0]){
    const i=m.ossos.findIndex(o=>o.n==='Head'),P=m.geo.attributes.position,S_=m.geo.attributes.skinIndex,W_=m.geo.attributes.skinWeight,B=new T.Box3(),a=V();if(i<0)return
    for(let v=0;v<P.count;v++)for(let k=0;k<4;k++)if(W_.getComponent(v,k)>.5&&S_.getComponent(v,k)===i)B.expandByPoint(a.fromBufferAttribute(P,v));if(B.isEmpty())return
    const t=B.getSize(V()),r=t.x*.5*larg,base=new T.Matrix4().makeTranslation((B.min.x+B.max.x)/2,B.max.y-t.y*desce,(B.min.z+B.max.z)/2).multiply(new T.Matrix4().makeScale(r,r,r)).premultiply(m.inv[i]),l=[];CHAPEUS[qual]((g,x=0,y=0,z=0,giro=0,k=1,rx=0,rz=0)=>l.push([g,base.clone().multiply(em(x,y,z,giro,k,rx,rz))]));const o=new T.Mesh(junta(l),matSolto);o.userData.solto=true;o.frustumCulled=false;o.customDepthMaterial=DE_LONGE;marca(o);c.ossos[i].add(o)
  }
  function poe(m,C,centro){
    for(const v of lista)desmonta(v);lista=[];mundo=m;const minha=++vez
    for(const l of m.lugares??[]){
      // Where on this sheet: its place is told from the middle of the world.
      const p=C.acha(centro(l),V());if(hypot(p.x,p.z)>C.R*3.1)continue
      lista.push({l,x:p.x,z:p.z,y:0,r:l.r??60,feito:false,fazendo:false,gente:[],pousos:[],tele:null,grupo:null,solidos:[],luzes:[],vivos:[],guarda:[],minha})
    }
    return lista.map(v=>({x:v.x,z:v.z,r:v.l.plano??v.r*.95,R:v.l.borda??v.r*2,sobe:v.l.sobe??0}))
  }
  const assenta=()=>{for(const v of lista)v.y=terra.altura(v.x,v.z)}
  async function constroi(v){
    v.fazendo=true;const {l}=v,partes=[],esperas=[],halos=[],M={},r=dado(semente(mundo.id+l.id)),giro=(l.giro??0)*G,gc=cos(giro),gs=sin(giro),onde=(x,z)=>[v.x+x*gc+z*gs,v.z-x*gs+z*gc],tomM=rgb(mundo.pedra??0xb8bccc)
    const quer=async p=>{M[p]??=await abre(p);return M[p]}
    await Promise.all((l.de??['base','mato']).map(quer));if(v.minha!==vez)return
    const acha=n=>{for(const p in M)if(M[p][n])return M[p][n];console.warn('Falta',n);return null}
    const k={l,v,r,u,tinta,mundo,onde,acha,junta,em,rgb,S,som,diz,po,leve,
      altura(x,z){const [a,b]=onde(x,z);return terra.altura(a,b)},
      // A model, `g` degrees round, `t` as large, `y` over the ground.
      peca(n,x,z,g=0,t=1,y=0,{solido=true,tom=tomM,tomba=0,vira=0}={}){
        const m=acha(n);if(!m)return;const [a,b]=onde(x,z),h=terra.altura(a,b)+y;partes.push([m.geo,em(a,h,b,g*G+giro,t,tomba*G,vira*G),tom])
        if(solido){const s=DURO[n]??[.84,.92],w=m.tam.x*t*s[0],d=m.tam.z*t*s[0],H=m.tam.y*t*s[1];if(H>.05)v.solidos.push(REDONDO.has(n)?S.add({x:a,z:b,y:h,w:min(w,d),d:min(w,d),r:min(w,d)/2,h:H,tag:'building',grip:true}):S.add({x:a,z:b,y:h,w,d,h:H,yaw:g*G+giro,tag:'building',grip:true}))}
        return h
      },
      // A shape of our own (feitio.js), likewise.
      forma(g,x,z,y=0,o={}){const [a,b]=onde(x,z),h=(o.nivel??terra.altura(a,b))+y;partes.push([g,em(a,h,b,(o.g??0)*G+giro,o.t??1,(o.tomba??0)*G,(o.vira??0)*G),o.tom??tomM]);return h},
      solido(x,z,o){const [a,b]=onde(x,z),h=o.nivel??terra.altura(a,b);const s=S.add({x:a,z:b,tag:'building',grip:true,...o,y:h+(o.y??0),yaw:(o.g??0)*G+giro});v.solidos.push(s);return s},
      // A floor that goes up, from (x0,z0) at y0 to (x1,z1) at y1, w wide: what stairs are to whoever walks.
      rampa(x0,z0,y0,x1,z1,y1,w,{nivel=0}={}){const [a,b]=onde(x0,z0),[c,d]=onde(x1,z1),L=hypot(c-a,d-b),h=.4,s=S.add({x:(a+c)/2,z:(b+d)/2,y:nivel+(y0+y1)/2-h,w,d:L,h,yaw:atan2(c-a,d-b),slope:(y1-y0)/L,tag:'building',grip:false});v.solidos.push(s);return s},
      gente(n,x,z,g,o={}){const [a,b]=onde(x,z);v.gente.push({k:.60,...o,n,x:a,z:b,y:(o.nivel??terra.altura(a,b))+(o.y??0),yaw:g*G+giro,yaw0:g*G+giro,corpo:null,perto:false})},
      pouso(x,z,o={}){const [a,b]=onde(x,z);v.pousos.push({x:a,z:b,y:terra.altura(a,b)+(o.y??0),r:o.r??6,meu:!!o.meu,quem:null,yaw:(o.g??0)*G+giro,sai:o.sai??null})},
      teleporte(x,z,cor=0x6fe3ff,{nivel=null}={}){
        const [a,b]=onde(x,z),h=nivel??terra.altura(a,b);(v.pisos??=[]).push({x:a,z:b,r:2.3});partes.push([tora(2.1,1.9,.28,0x3a4058,70,24),em(a,h,b)],[argola(1.72,.09,cor,255,36),em(a,h+.32,b,0,1,PI/2)])
        const mat=feixe(cor),o=new T.Mesh(new T.CylinderGeometry(1.55,1.7,5.2,28,1,true).translate(0,2.6,0),mat);o.position.set(a,h+.3,b);o.renderOrder=24;esperas.push(o);v.solidos.push(S.add({x:a,z:b,y:h,w:4,d:4,r:2,h:.28,tag:'building',grip:false}));v.tele={x:a,z:b,y:h+.28,mat}
      },
      // Those who stand guard, or lie in wait: {tipo:how many}, round (x,z).
      guarda(quem,x,z,o={}){const [a,b]=onde(x,z);v.guarda.push({quem,x:a,z:b,y:terra.altura(a,b),raio:o.raio??14,perto:o.perto??52,...o,vivos:[],espera:0,feita:false})},
      ponto(nome,x,z,y=0){const [a,b]=onde(x,z);(v.pontos??={})[nome]={x:a,z:b,y:terra.altura(a,b)+y}},
      malha(o){esperas.push(o)},anima(f){v.vivos.push(f)},
      // A dome full of air (nado.js, secos), and air with no skin to it, for a passage.
      domo(x,z,r,{y=0,nivel=null,cor=0x7fe8ff,forte=1}={}){const [a,b]=onde(x,z),h=(nivel??terra.altura(a,b))+y,o=new T.Mesh(new T.SphereGeometry(r,leve?28:56,leve?10:20,0,PI*2,0,PI/2),domo(cor,forte));o.position.set(a,h,b);o.renderOrder=21;o.userData.solto=true;esperas.push(o);(v.secos??=[]).push({x:a,y:h,z:b,r})},
      seco(x,z,r,y){const [a,b]=onde(x,z);(v.secos??=[]).push({x:a,y,z:b,r})},
      halo(x,z,y,r,cor,nivel=null){const [a,b]=onde(x,z);halos.push([a,(nivel??terra.altura(a,b))+y,b,r,...rgb(cor)])},
      // A lamp that lights what is round it, r metres off at the most.
      // (`dentro`: all within it, alike.)
      luz(x,z,y,r,cor,nivel=null,dentro=false){const [a,b]=onde(x,z);v.luzes.push({x:a,y:(nivel??terra.altura(a,b))+y,z:b,r,dentro,cor:V(...cor)})},
      // Something that moves by itself (`anima`).
      solto(g,x,z,y,{nivel=null}={}){const [a,b]=onde(x,z),o=new T.Mesh(g,matSolto);o.position.set(a,(nivel??terra.altura(a,b))+y,b);o.userData.y=o.position.y;o.userData.solto=true;o.customDepthMaterial=DE_LONGE;marca(o);esperas.push(o);return o}
    }
    monta[l.tipo]?.(k);if(v.minha!==vez)return
    // Where people live there is somebody selling (barraca.js).
    if((l.casa||l.x===0&&l.z===0)&&!l.mal&&!mundo.fundo&&!mundo.estacao&&!v.gente.some(g=>g.loja))feira(k,placa,floor_(semente(mundo.id)))
    const g=new T.Group();g.name='Lugar • '+l.id
    if(partes.length){const geo=junta(partes),m=new T.Mesh(geo,v.mat=tinta.comum({nome:'Lugar '+l.tipo,lado:T.DoubleSide}));m.customDepthMaterial=DE_LONGE;marca(m);g.add(m);v.malha=m}
    // (On a weak phone the widest are left out: they cover the whole picture.)
    const h=leve?halos.filter(o=>o[3]<18):halos;if(h.length)esperas.push(claroes(h));for(const o of esperas)g.add(o);cena.add(g);v.grupo=g;v.feito=true;v.fazendo=false
    if(v.gente.length||!mundo.fundo){const P=await abre('gente');if(v.minha!==vez||!v.feito)return;povoa(v);for(const p of v.gente){const m=p.bicho?{}:P[p.n];if(!m)continue;const c=p.bicho?falante(p):vivo(m,tinta.comum({nome:'Gente '+p.n,lado:T.DoubleSide}));c.malha.customDepthMaterial=DE_LONGE;marca(c.malha);c.raiz.scale.setScalar(p.k);if(p.chapeu)cobre(c,m,p.chapeu);const h=new T.Group();h.add(c.raiz);h.position.set(p.x,p.y,p.z);h.rotation.y=p.yaw;g.add(h);p.corpo=c;p.g=h;c.faz(p.ato??'parado',{ritmo:.8+.4*Math.random()});c.mix.update(Math.random()*2);if(!p.oco)v.solidos.push(S.add({x:p.x,z:p.z,y:p.y,w:.7,d:.7,r:.35,h:1.6,tag:'prop',grip:false,roof:false,camera:false}))}}
  }
  // --- Those who live there, and are always on their way somewhere ------------------------------------
  // They go from one free spot to another, straight, where nothing stands between; have a rest; and go on.
  const NOMES=['Bento','Zuleide','Tião','Marlene','Juca','Dalva','Nino','Cida','Tonho','Ivete','Beto','Neusa'],PAPO=[['Tô atrasado! Quer dizer, sempre tô.','Se correr, chego. Se andar, chego também.'],['Dia bonito pra andar, né?','Já dei três voltas hoje. Meu médico vai chorar de alegria.'],['Tô procurando meu lanche. Alguém viu um pão com asa?','O segredo é não parar. Parou, te dão serviço.'],['Vi tua nave chegando. Que barulhão bonito!','Um dia eu ainda piloto uma daquelas.'],['Levei a manhã toda pra lembrar o que eu vim fazer.','Agora lembrei! Era andar mesmo.'],['Aqui nunca fica parado, olha o movimento!','Chega nave, sai nave, e eu no meio.']]
  function livre(v,x,z,r=.7){const y=terra.altura(x,z);if(abs(y-v.y)>14||mundo.mar&&!mundo.fundo&&y<.4)return null;for(const s of v.solidos)if(s.maxY>y+.35&&s.minY<y+1.7&&x>s.minX-r&&x<s.maxX+r&&z>s.minZ-r&&z<s.maxZ+r)return null;for(const p of v.pousos)if(hypot(x-p.x,z-p.z)<p.r+1.5)return null;return y}
  function daPraIr(v,a,x,z){const d=hypot(x-a.x,z-a.z),n=max(1,Math.ceil(d/1.1));let y0=a.y;for(let i=1;i<=n;i++){const y=livre(v,a.x+(x-a.x)*i/n,a.z+(z-a.z)*i/n);if(y===null||abs(y-y0)>.75)return false;y0=y}return true}
  function destina(v,p){for(let i=0;i<14;i++){const w=Math.random()*PI*2,r=6+Math.random()*(i<7?30:14),x=p.x+sin(w)*r,z=p.z+cos(w)*r;if(hypot(x-v.x,z-v.z)<v.anda&&daPraIr(v,p,x,z)){p.vai={x,z};return true}}p.vai=null;return false}
  function povoa(v){
    const {l}=v;v.anda=l.gira??min(v.r*.9,70);if(l.mal||mundo.fundo||l.quieto)return;const q=leve?3:(l.casa||l.gira||l.x===0&&l.z===0)?8:5
    for(let i=0;i<q;i++){let em=null;for(let n=0;n<40&&!em;n++){const w=Math.random()*PI*2,r=Math.sqrt(Math.random())*v.anda,x=v.x+sin(w)*r,z=v.z+cos(w)*r,y=livre(v,x,z);if(y!==null)em={x,y,z}}if(!em)continue
      const n=['sapo','panda','abelha','flamingo'][(i+floor_(v.x+v.z))%4],w=Math.random()*PI*2;v.gente.push({k:.52+.10*Math.random(),n,...em,yaw:w,yaw0:w,corpo:null,perto:false,andante:true,oco:true,vai:null,espera:Math.random()*4,passo:1.25+.6*Math.random(),nome:NOMES[(i*5+floor_(v.x))%12],quem:'morador'+i,falas:PAPO[(i+floor_(v.z))%6]})}
  }
  const floor_=x=>abs(Math.floor(x))
  function caminha(v,p,dt,perto){
    if(perto||p.volta>0)return p.anda_&&(p.anda_=false,p.volta>0||p.corpo.faz('parado',{passa:.2}))
    if(!p.vai){if((p.espera-=dt)>0)return;if(!destina(v,p)){p.espera=2+3*Math.random();return}}
    const dx=p.vai.x-p.x,dz=p.vai.z-p.z,d=hypot(dx,dz);if(d<.4){p.vai=null;p.espera=Math.random()<.35?3+5*Math.random():.1;if(p.espera>1&&p.anda_){p.anda_=false;p.corpo.faz('parado',{passa:.25})}return}
    if(!p.anda_){p.anda_=true;p.corpo.faz('anda',{passa:.2,ritmo:p.passo*.8})}
    p.yaw0=atan2(dx,dz);const k=min(1,max(0,cos(p.yaw0-p.yaw)))*p.passo*dt/d;p.x+=dx*k;p.z+=dz*k;p.y+=(terra.altura(p.x,p.z)-p.y)*min(1,dt*10);p.g.position.set(p.x,p.y,p.z)
  }
  function desmonta(v){if(v.grupo){v.grupo.removeFromParent();v.grupo.traverse(o=>{if(o.userData.solto){o.geometry.dispose();if(o.material.name==='Domo'||o.material.name==='Holograma')o.material.dispose()}});v.malha?.geometry.dispose();v.mat?.dispose();for(const p of v.gente)p.corpo?.solta()}for(const s of v.solidos)s.away?.();for(const g of v.guarda)for(const f of g.vivos)f.some_?.();Object.assign(v,{feito:false,fazendo:false,grupo:null,malha:null,solidos:[],gente:[],pousos:[],tele:null,guarda:[],vivos:[],luzes:[],secos:null,pontos:null})}
  const semLuz=new T.Vector4(0,0,0,0)
  let secos=[],quantas=-1
  return {poe,assenta,get lista(){return lista},
    limpa(){vez++;for(const v of lista)desmonta(v);lista=[];for(const l of u.lampada.value)l.copy(semLuz)},
    // Wherever there is air, under water.
    get secos(){let n=0;for(const v of lista)n+=v.secos?.length??0;if(n!==quantas||n&&secos[0]!==lista.find(v=>v.secos)?.secos[0]){quantas=n;secos=lista.flatMap(v=>v.secos??[])}return secos},
    // The lamps nearest to where somebody is (tinta.js has room for so many).
    acende(p){const l=[];for(const v of lista)for(const o of v.luzes){const d=hypot(o.x-p.x,o.y-p.y,o.z-p.z)-o.r;if(d<(o.dentro?230:90))l.push([o.dentro?d-1e3:d,o])}l.sort((a,b)=>a[0]-b[0]);u.lampada.value.forEach((q,i)=>{const o=l[i]?.[1];if(!o)return void q.copy(semLuz);q.set(o.x,o.y,o.z,(o.dentro?-1:1)/(o.r*o.r));u.lampadaCor.value[i].copy(o.cor)})},
    // How high what is built stands over a spot, for a ship to clear.
    topo(x,z){let h=-1e9;for(const v of lista)if(v.feito&&hypot(x-v.x,z-v.z)<v.r*1.6)for(const s of v.solidos)if(x>s.minX-3&&x<s.maxX+3&&z>s.minZ-3&&z<s.maxZ+3)h=max(h,s.maxY);return h},
    acha:id=>lista.find(v=>v.l.id===id)??null,
    // Put together anew, where something of it has changed (base/obras.js).
    async refaz(id){const v=lista.find(v=>v.l.id===id);if(!v||v.fazendo)return;const quem=v.pousos.map(p=>p.quem);desmonta(v);await constroi(v);v.pousos.forEach((p,i)=>{if(quem[i])p.quem=quem[i]})},
    pertoDe(x,z,r=1e9){let b=null,m=r;for(const v of lista){const d=hypot(x-v.x,z-v.z);if(d<m){m=d;b=v}}return b},
    // `eu`: whoever is on foot, or nothing.
    passo(dt,olho,eu){
      for(const v of lista){
        const d=hypot(olho.x-v.x,olho.z-v.z);if(!v.feito){if(!v.fazendo&&d<5200&&olho.y-v.y<7000)constroi(v).catch(e=>{v.fazendo=false;console.warn('Lugar',v.l.id,e)});continue}
        if(d>7500){desmonta(v);continue}
        // Through so much water nothing is seen of it but its lights.
        if(mundo.fundo&&v.malha)v.malha.visible=d<v.r+270;if(leve&&v.l.perto&&v.grupo)v.grupo.visible=hypot(d,olho.y-v.y)<v.l.perto;if(d>900)continue
        for(const f of v.vivos)f(dt,u.time.value,olho,eu)
        for(const p of v.gente){
          if(!p.corpo)continue;const q=eu?hypot(eu.x-p.x,eu.z-p.z):1e9,perto=q<7;if(perto&&!p.perto){p.corpo.faz('acena',{uma:true,passa:.2,deNovo:true});p.volta=1.7;p.anda_=false}p.perto=perto
          if(p.volta>0&&(p.volta-=dt)<=0)p.corpo.faz(p.ato??'parado',{passa:.25});if(p.andante&&d<420)caminha(v,p,dt,q<4.2)
          const quer=perto&&!p.anda_?atan2(eu.x-p.x,eu.z-p.z):p.yaw0;p.yaw+=atan2(sin(quer-p.yaw),cos(quer-p.yaw))*(1-exp(-dt*4));p.g.rotation.y=p.yaw;if(d<160)p.corpo.passo(dt)
        }
      }
    }}
}
