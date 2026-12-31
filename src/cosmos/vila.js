// The places of a world: a base, a nest, a market. Each is put together out of
// models when somebody comes near, one drawing for all that stands still in
// it, with its people, its pads for the ships, and its way back home.
import * as T from 'three'
import {abre,vivo} from './coisas.js'
import {em,junta,rgb,argola,tora} from './feitio.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {dado,semente} from './ruido.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,hypot,atan2,PI,min,max,exp,abs}=Math,G=PI/180
// What of each model stops a body: r round, else how much of its width; h of its height.
const DURO={modulo:[.92,1],moduloB:[.9,1],moduloC:[.86,1],estufa:[.88,.62],garagem:[.9,1],deposito:[.0,0],depositoB:[.86,.9],broca:[.7,1],modulolunar:[.72,.9],pouso:[.94,1],poste:[.12,1],telhado:[.8,.9],paineis:[.9,.4],painel:[.8,.7],jipe:[.8,.86],caminhao:[.8,.9],torreBaixa:[.66,1],torreAlta:[.66,1],turbina:[.14,1],tunel:[.8,1]}
const REDONDO=new Set(['modulo','moduloB','moduloC','estufa','garagem','pouso','modulolunar','poste','turbina','broca','torreBaixa','torreAlta'])

export function vilas({cena,tinta,u,terra,S,low,leve,monta,som=()=>{},novoBicho=()=>{}}){
  let lista=[],mundo=null,vez=0
  const luzV='varying vec2 q;varying float h;void main(){q=uv;h=position.y;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}'
  // The light that stands in a way back home.
  const feixe=(cor)=>new T.ShaderMaterial({name:'Teleporte',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{time:u.time,cor:{value:V(...rgb(cor))},forca:{value:1}},vertexShader:luzV,
    fragmentShader:'uniform float time,forca;uniform vec3 cor;varying vec2 q;varying float h;void main(){float a=q.x*6.283,s=.5+.5*sin(a*3.+h*2.6-time*4.),r=.5+.5*sin(a*5.-h*4.-time*6.);float k=(.16+.55*smoothstep(.55,.95,s)+.25*smoothstep(.7,.98,r))*(1.-smoothstep(.15,1.,q.y))*forca;gl_FragColor=vec4(cor*k*1.3,1.);}'})
  function poe(m,C,centro){
    for(const v of lista)desmonta(v);lista=[];mundo=m;const minha=++vez
    for(const l of m.lugares??[]){
      // Where on this sheet: its place is told from the middle of the world.
      const p=C.acha(centro(l),V());if(hypot(p.x,p.z)>C.R*.34)continue
      lista.push({l,x:p.x,z:p.z,y:0,r:l.r??60,feito:false,fazendo:false,gente:[],pousos:[],tele:null,grupo:null,solidos:[],luzes:[],vivos:[],guarda:[],minha})
    }
    return lista.map(v=>({x:v.x,z:v.z,r:v.l.plano??v.r*.95,R:v.l.borda??v.r*2,sobe:v.l.sobe??0}))
  }
  const assenta=()=>{for(const v of lista)v.y=terra.altura(v.x,v.z)}
  async function constroi(v){
    v.fazendo=true;const {l}=v,partes=[],esperas=[],M={},r=dado(semente(mundo.id+l.id)),giro=(l.giro??0)*G,gc=cos(giro),gs=sin(giro),onde=(x,z)=>[v.x+x*gc+z*gs,v.z-x*gs+z*gc],tomM=rgb(mundo.pedra??0xb8bccc)
    const quer=async p=>{M[p]??=await abre(p);return M[p]}
    await Promise.all((l.de??['base','mato']).map(quer));if(v.minha!==vez)return
    const acha=n=>{for(const p in M)if(M[p][n])return M[p][n];console.warn('Falta',n);return null}
    const k={l,v,r,mundo,onde,acha,junta,em,rgb,S,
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
      gente(n,x,z,g,o={}){const [a,b]=onde(x,z);v.gente.push({n,x:a,z:b,y:(o.nivel??terra.altura(a,b))+(o.y??0),yaw:g*G+giro,yaw0:g*G+giro,k:o.k??.60,...o,corpo:null,perto:false})},
      pouso(x,z,o={}){const [a,b]=onde(x,z);v.pousos.push({x:a,z:b,y:terra.altura(a,b)+(o.y??0),r:o.r??6,meu:!!o.meu,quem:null,yaw:(o.g??0)*G+giro})},
      teleporte(x,z,cor=0x6fe3ff){
        const [a,b]=onde(x,z),h=terra.altura(a,b);partes.push([tora(2.1,1.9,.28,0x3a4058,70,24),em(a,h,b)],[argola(1.72,.09,cor,255,36),em(a,h+.32,b,0,1,PI/2)])
        const mat=feixe(cor),o=new T.Mesh(new T.CylinderGeometry(1.55,1.7,5.2,28,1,true).translate(0,2.6,0),mat);o.position.set(a,h+.3,b);o.renderOrder=24;esperas.push(o);v.solidos.push(S.add({x:a,z:b,y:h,w:4,d:4,r:2,h:.28,tag:'building',grip:false}));v.tele={x:a,z:b,y:h+.28,mat}
      },
      // Those who stand guard, or lie in wait: {tipo:how many}, round (x,z).
      guarda(quem,x,z,o={}){const [a,b]=onde(x,z);v.guarda.push({quem,x:a,z:b,raio:o.raio??14,perto:o.perto??52,...o,vivos:[],espera:0,feita:false})},
      ponto(nome,x,z,y=0){const [a,b]=onde(x,z);(v.pontos??={})[nome]={x:a,z:b,y:terra.altura(a,b)+y}},
      malha(o){esperas.push(o)},anima(f){v.vivos.push(f)}
    }
    monta[l.tipo]?.(k);if(v.minha!==vez)return
    const g=new T.Group();g.name='Lugar • '+l.id
    if(partes.length){const geo=junta(partes),m=new T.Mesh(geo,v.mat=tinta.comum({nome:'Lugar '+l.tipo,lado:T.DoubleSide}));m.customDepthMaterial=DE_LONGE;marca(m);g.add(m);v.malha=m}
    for(const o of esperas)g.add(o);cena.add(g);v.grupo=g;v.feito=true;v.fazendo=false
    if(v.gente.length){const P=await abre('gente');if(v.minha!==vez||!v.feito)return;for(const p of v.gente){const m=P[p.n];if(!m)continue;const c=vivo(m,tinta.comum({nome:'Gente '+p.n,lado:T.DoubleSide}));c.malha.customDepthMaterial=DE_LONGE;marca(c.malha);c.raiz.scale.setScalar(p.k);const h=new T.Group();h.add(c.raiz);h.position.set(p.x,p.y,p.z);h.rotation.y=p.yaw;g.add(h);p.corpo=c;p.g=h;c.faz(p.ato??'parado',{ritmo:.8+.4*Math.random()});c.mix.update(Math.random()*2);if(!p.oco)v.solidos.push(S.add({x:p.x,z:p.z,y:p.y,w:.7,d:.7,r:.35,h:1.6,tag:'prop',grip:false,roof:false,camera:false}))}}
  }
  function desmonta(v){if(v.grupo){v.grupo.removeFromParent();v.malha?.geometry.dispose();v.mat?.dispose();for(const p of v.gente)p.corpo?.solta()}for(const s of v.solidos)s.away?.();for(const g of v.guarda)for(const f of g.vivos)f.some_?.();Object.assign(v,{feito:false,fazendo:false,grupo:null,malha:null,solidos:[],gente:[],pousos:[],tele:null,guarda:[],vivos:[],pontos:null})}
  return {poe,assenta,get lista(){return lista},
    limpa(){vez++;for(const v of lista)desmonta(v);lista=[]},
    // How high what is built stands over a spot, for a ship to clear.
    topo(x,z){let h=-1e9;for(const v of lista)if(v.feito&&hypot(x-v.x,z-v.z)<v.r*1.6)for(const s of v.solidos)if(x>s.minX-3&&x<s.maxX+3&&z>s.minZ-3&&z<s.maxZ+3)h=max(h,s.maxY);return h},
    acha:id=>lista.find(v=>v.l.id===id)??null,
    pertoDe(x,z,r=1e9){let b=null,m=r;for(const v of lista){const d=hypot(x-v.x,z-v.z);if(d<m){m=d;b=v}}return b},
    // `eu`: whoever is on foot, or nothing.
    passo(dt,olho,eu){
      for(const v of lista){
        const d=hypot(olho.x-v.x,olho.z-v.z);if(!v.feito){if(!v.fazendo&&d<5200&&olho.y-v.y<7000)constroi(v).catch(e=>{v.fazendo=false;console.warn('Lugar',v.l.id,e)});continue}
        if(d>7500){desmonta(v);continue}
        if(d>900)continue
        for(const f of v.vivos)f(dt,u.time.value,olho,eu)
        for(const p of v.gente){
          if(!p.corpo)continue;const q=eu?hypot(eu.x-p.x,eu.z-p.z):1e9,perto=q<7;if(perto&&!p.perto){p.corpo.faz('acena',{uma:true,passa:.2,deNovo:true});p.volta=1.7}p.perto=perto
          if(p.volta>0&&(p.volta-=dt)<=0)p.corpo.faz(p.ato??'parado',{passa:.25})
          const quer=perto?atan2(eu.x-p.x,eu.z-p.z):p.yaw0;p.yaw+=atan2(sin(quer-p.yaw),cos(quer-p.yaw))*(1-exp(-dt*4));p.g.rotation.y=p.yaw;if(d<160)p.corpo.passo(dt)
        }
      }
    }}
}
