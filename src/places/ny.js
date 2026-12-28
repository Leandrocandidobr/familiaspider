// Places in Manhattan that can be gone into. By the street below the first
// roofs: a pizzeria, a corner market and a lobby, whose lift goes up to the
// roof and down again; and on that roof the family's own secret base. The
// first three have a front on the pavement and a room of their own, hung
// far over the city where nobody flies; the base stands where it is.
import * as T from 'three'
import {Batch} from '../world/batch.js'
import {casas} from './casas.js'
import {comum} from './lojas.js'
import {base} from './base.js'
import {STREET} from './index.js'
import {nacao,NACAO,ESTILO,PLACAS as DIZERES} from './qg/nacao.js'
import {folha as pintura,telas,peca,relevo} from './qg/comum.js'

const ALTO=640,WALL=-47.70
// By the tower where they start: the street door of the headquarters.
const PAREDE=61.68,RUA=[59.8,1.1]
export const NY=[
  {id:'pizzaria',x:-60,z:14,y:ALTO,w:13,d:12,yaw:Math.PI/2,frente:14,nome:'Pizzaria do José',placa:0,cor:0xb5281e,toldo:[0x1f7a3a,0xf4f1e8,0xc8281e]},
  {id:'mercado',x:-60,z:35,y:ALTO,w:13,d:12,yaw:Math.PI/2,frente:34.6,nome:'Mercadinho da Esquina',placa:1,cor:0x1f6a3f,toldo:[0xf2a01c,0xfff4d8]},
  {id:'saguao',x:-60,z:-12,y:ALTO,w:13,d:14,yaw:Math.PI/2,frente:5,nome:'Prédio com elevador'},
  {id:'base',x:-60.6,z:22,y:70.02,w:13,d:11,yaw:Math.PI/2},
  NACAO
]
const PLACAS=[['PIZZARIA DO JOSÉ','a melhor de Nova York','#b5281e','#fff1d0','#f2c21f'],['MERCADINHO DA ESQUINA','frutas · pão · gibis','#1f6a3f','#ffffff','#f2a01c'],['BASE DA FAMÍLIA','entrada só para heróis','#1d3f78','#ffffff','#f2c21f'],['SAGUÃO · ELEVADOR','','#23252b','#f2d79a','#c8a04a']]

async function letras(ctx){
  const W=ctx.low?256:512,H=W/4,c=document.createElement('canvas'),face="'Barlow Condensed',sans-serif";c.width=W;c.height=H*4;const g=c.getContext('2d')
  await Promise.race([document.fonts?.load('800 60px '+face).catch(()=>{}),new Promise(go=>setTimeout(go,1500))])
  g.textAlign='center';g.textBaseline='middle'
  PLACAS.forEach(([name,sub,ground,ink,line],i)=>{g.save();g.translate(0,i*H);g.scale(W/512,W/512);g.fillStyle=ground;g.fillRect(0,0,512,128);g.fillStyle=line;g.fillRect(0,0,512,8);g.fillRect(0,120,512,8)
    const put=(t,px,y,w)=>{g.font=`800 ${px}px ${face}`;const m=g.measureText(t).width;g.save();g.translate(256,y);if(m>w)g.scale(w/m,1);g.fillText(t,0,0);g.restore()}
    g.fillStyle=ink;put(name,64,sub?54:66,472);if(sub){g.fillStyle=line;put(sub,28,99,430)}g.restore()})
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=ctx.low?2:4;return t
}
export async function dentro(ctx){
  const novo=()=>({trim:new Batch(),fino:new Batch(),signs:new Batch()}),salas=new Map(NY.map(l=>[l.id,novo()])),rua=novo(),[folha,sede]=await Promise.all([letras(ctx),pintura(ctx,'nacao',{placas:DIZERES,lider:'TherezinhaX · Líder da aliança',estilo:ESTILO})])
  // The alliance's headquarters: what is alive in it is moved by game/alianca.
  const qg=ctx.qg={id:'nacao',x:NACAO.x,y:NACAO.y,z:NACAO.z,tela:telas(ctx,'nacao',sede),rua:{x:RUA[0]-.2,y:STREET+.4,z:RUA[1]-3.4,yaw:Math.PI}}
  // Its house, and the three roofs its first mission is played on, stay up
  // whatever is thrown at them (game/quebra).
  ctx.guarda=[[NACAO.x,NACAO.z,34],[101.4,-141.2,26],[-54.6,-96.2,26],[-13.6,147.5,26]]
  const cell=(x,z)=>salas.get((NY.find(l=>Math.hypot(l.x-x,l.z-z)<3)??NY[3]).id)
  casas(ctx,{cell,sign:()=>{},facade:()=>{},lugares:NY,outras:kit=>salas_(kit)})
  subida()
  const mostra=(b,name,map)=>{if(!b.indexCount)return null;const g=b.geometry(true),c=g.attributes.color.array;for(let i=0;i<c.length;i++)c[i]=.93*c[i]**1.75;g.computeBoundingSphere();const m=new T.Mesh(g,ctx.material({name,side:T.DoubleSide,...map&&{map}}));m.name=name;m.castShadow=!map;ctx.scene.add(m);return m}
  // Each is drawn only from where it can be seen.
  const vistas=[]
  for(const l of NY){const s=salas.get(l.id),R=l.id==='base'?230:0;if(l===NACAO){for(const [k,b] of Object.entries(s)){const m=mostra(b,'QG '+k,k==='signs'?sede:null);if(m)vistas.push([m,l,k==='fino'?88:k==='signs'?420:1500])}continue}for(const [k,b] of Object.entries(s)){const m=mostra(b,'Sala '+l.id,k==='signs'?folha:null);if(m){m.visible=false;m.castShadow=!!R;vistas.push([m,l,k==='fino'&&R?70:R])}}}
  for(const [k,b] of Object.entries(rua)){const m=mostra(b,'Fachadas',k==='signs'?folha:null);if(m)vistas.push([m,{x:WALL,z:14,y:STREET},150])}
  ctx.tick(()=>{const e=ctx.camera?.position;if(e)for(const [m,l,R] of vistas)m.visible=R?Math.hypot(e.x-l.x,e.y-l.y,e.z-l.z)<R:e.y>ALTO-60&&Math.hypot(e.x-l.x,e.z-l.z)<14})

  // The way up to it from the pavement, and the great panel on that wall.
  function subida(){
    const s=salas.get('nacao'),b=s.trim,[x,z]=RUA,ouro={color:0xe0b44a,kind:'iron',glow:.25},navy={color:0x231d33,kind:'paint',glow:.10},X=PAREDE
    b.push(X,STREET+.2,z,-Math.PI/2).box(0,1.55,.10,4.4,3.0,.2,navy).box(0,1.4,.22,2.6,2.7,.08,{color:0xffd9a0,kind:'glass',glow:.7});for(const q of [-1,1])b.box(q*1.36,1.45,.26,.14,2.9,.16,ouro).box(q*2.2,1.55,.18,.14,3.0,.30,ouro);b.box(0,1.4,.28,.08,2.7,.06,ouro).box(0,2.84,.26,2.9,.14,.18,ouro).pop()
    // On the edge of the awning over that door: the words, and the emblem.
    b.push(57.92,STREET+4.0,z,-Math.PI/2).box(0,0,-.06,5.0,1.1,.14,navy);for(const q of [-1,1])b.box(0,q*.56,0,5.1,.09,.2,ouro).box(q*2.52,0,0,.09,1.2,.2,ouro);b.pop()
    peca(s.signs,'f',57.80,STREET+4.0,z,-Math.PI/2,4.8,{glow:.6});relevo(b,'nacao',58.2,STREET+5.75,z,-Math.PI/2,2.3,{glow:.4})
    ctx.casas.portas.push({x,y:STREET+.2,z,yaw:-Math.PI/2,nome:'Subir pro QG da Nação Profética',casa:'qg',leva:qg.topo})
    const [px,py,pz,w,h]=[X-.62,47.6,-9.8,19.6,11.0];b.push(px+.14,py,pz,-Math.PI/2).box(0,0,-.16,w+1,h+1,.34,navy);for(const q of [-1,1])b.box(0,q*(h/2+.36),.02,w+1.1,.3,.34,ouro).box(q*(w/2+.36),0,.02,.3,h+1.1,.34,ouro);b.pop();qg.tela.poe(px-.08,py,pz,-Math.PI/2,w,h,{raio:420})
    ctx.solid(px+.2,py,pz,.7,h+1,w+1,{tag:'building',grip:true})
  }
  function placa(b,i,x,y,z,yaw,w){const u=.004,v1=1-(i+.02)/4,v0=1-(i+.98)/4,h=w/4;b.push(x,y,z,yaw).quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],{color:0xffffff,kind:'paint',glow:.2},[[u,v0],[1-u,v0],[1-u,v1],[u,v1]]).pop()}
  // A shop's front laid over the wall as it is: x along it, z out.
  function fachada(l){
    const b=rua.trim,f=rua.fino,tinta=(color,glow=.05)=>({color,kind:'paint',glow}),w=7.2,Y=STREET+.15
    b.push(WALL,Y,l.frente,Math.PI/2);f.push(WALL,Y,l.frente,Math.PI/2)
    b.box(0,4.35,.12,w,1.75,.26,tinta(l.cor)).box(0,3.42,.20,w+.1,.14,.42,tinta(0xf4efe4)).box(0,5.26,.20,w+.2,.16,.44,tinta(0xf4efe4));for(const s of [-1,1])b.box(s*(w/2-.18),1.72,.14,.36,3.4,.30,tinta(l.cor))
    // The door in the middle and a lit window at each side.
    b.box(0,1.72,.06,w-.7,3.3,.10,{color:0xffd9a0,kind:'glass',glow:.5});for(const x of [-2.9,-1.0,1.0,2.9])b.box(x,1.72,.13,.12,3.3,.14,tinta(l.cor));b.box(0,2.62,.13,w-.7,.12,.14,tinta(l.cor));for(const s of [-1,1])b.box(s*1.95,.38,.14,1.8,.76,.18,tinta(l.cor));b.box(.72,1.35,.22,.06,.6,.06,{color:0xe0b44a,kind:'iron',glow:.1})
    const n=12,t=l.toldo;for(let k=0;k<n;k++){const a=-w/2+k*w/n,c=a+w/n,q={color:t[k%t.length],kind:'cloth',glow:.06};b.quad([a,2.78,1.75],[c,2.78,1.75],[c,3.38,.30],[a,3.38,.30],q).quad([c,2.77,1.75],[a,2.77,1.75],[a,3.37,.30],[c,3.37,.30],q).quad([a,2.52,1.76],[c,2.52,1.76],[c,2.79,1.76],[a,2.79,1.76],q)}
    if(l.id==='pizzaria')for(const s of [-1,1]){f.rod([s*1.95,1.9,.13],[s*1.95,1.9,.16],.62,{color:0xe0a24a,kind:'paint',glow:.3},24).rod([s*1.95,1.9,.16],[s*1.95,1.9,.175],.54,{color:0xffd860,kind:'paint',glow:.35},24);for(let i=0;i<7;i++)f.sphere(s*1.95+.34*Math.cos(i*.9),1.9+.34*Math.sin(i*.9),.18,.09,.09,.015,{color:0xc8281e,kind:'paint',glow:.3},10,6)}
    else for(const s of [-1,1]){const cs=[0xe8412c,0xf2a01c,0x6aa84a,0xf2d21f,0x8a3f8a];b.box(s*1.95,.92,.62,1.7,.10,.7,{color:0xa8783f,kind:'wood'}).box(s*1.95,.46,.62,1.6,.9,.6,{color:0x8a5a33,kind:'wood'});for(let k=0;k<4;k++)for(let j=0;j<8;j++)f.sphere(s*1.95-.62+.41*k+.10*(j%3-1),1.03+.05*(j%2),.42+.13*(j>>1),.075,.07,.075,{color:cs[(k+(s>0?2:0))%5],kind:'paint',glow:.12},8,6);ctx.solid(WALL+.62,STREET+.6,l.frente-s*1.95,.7,1.0,1.7,{tag:'prop',grip:false,camera:false})}
    b.pop();f.pop();placa(rua.signs,l.placa,WALL+.262,Y+4.35,l.frente,Math.PI/2,5.6)
  }
  function salas_(kit){
    const {obra,mobilia,tinta,madeira,pano,metal,vidro,out}=kit,{gente,balcao,liso,luzir,pedra}=comum(kit),F=.12
    // A closed room: its floor, walls and ceiling, and the way back out by the
    // door in the front wall.
    function sala(l,{piso,cor,teto=0xfaf7ee,H=3.8,janelas=true}){
      const o=obra(l),{b}=o,X=l.w/2-.2,Z=l.d/2-.2,m=mobilia(o,F),D=tinta(cor,.46);o.begin()
      const n=Math.round(X),q=Math.round(Z);for(let i=0;i<n;i++)for(let j=0;j<q;j++)b.box(-X+(i+.5)*2*X/n,.11,-Z+(j+.5)*2*Z/q,2*X/n-.01,.02,2*Z/q-.01,{color:piso[(i+j)%piso.length],kind:piso.tipo??'stone',glow:.10})
      b.box(0,0,0,2*X+.6,.2,2*Z+.6,pedra(0x8a8a8a)).box(0,H+F+.1,0,2*X+.6,.2,2*Z+.6,tinta(teto,.46));o.solid(0,-.4,0,2*X+2,1.04,2*Z+2,{tag:'kerb'});o.solid(0,H+F+.5,0,2*X+2,1,2*Z+2,{tag:'casa'})
      for(const s of [-1,1]){b.box(s*(X+.1),H/2+F,0,.2,H,2*Z+.4,D).box(0,H/2+F,s*(Z+.1),2*X+.4,H,.2,D).box(s*(X-.02),F+.09,0,.05,.18,2*Z,liso(0xf4f0e6)).box(0,F+.09,s*(Z-.02),2*X,.18,.05,liso(0xf4f0e6));o.solid(s*(X+.5),2,0,1,6,2*Z+3,{tag:'casa',grip:false});o.solid(0,2,s*(Z+.5),2*X+3,6,1,{tag:'casa',grip:false})}
      // The street, in the glass of the door and the windows.
      const vista=(x,w)=>{b.box(x,F+1.55,Z-.02,w+.24,2.9,.08,liso(0x3a2a20)).box(x,F+1.55,Z-.07,w,2.7,.02,luzir(0xbfe0f4,.7));for(let k=0;k<Math.round(w/.5);k++){const u=x-w/2+.25+k*.5,h=.8+1.2*((k*.618+x)%1+1)%1;b.box(u,F+.25+h/2,Z-.085,.42,h,.01,luzir([0x8f9fc0,0xb08f8a,0x7f93b0][k%3],.5))}b.box(x,F+.32,Z-.09,w,.14,.01,luzir(0x5a5f70,.4))}
      vista(0,2.0);b.box(0,F+1.45,Z-.10,.08,2.8,.06,liso(0x3a2a20)).box(.22,F+1.3,Z-.13,.05,.5,.05,metal(0xe0b44a)).box(-.22,F+1.3,Z-.13,.05,.5,.05,metal(0xe0b44a));if(janelas)for(const s of [-1,1])vista(s*X*.62,2.6)
      const fim=()=>{o.end();out.comodos.push({x:l.x,z:l.z,yaw:l.yaw,w:2*X+.6,d:2*Z+.6,y0:o.Y-.8,y1:o.Y+H+.6})}
      return {o,b,f:o.fino,m,X,Z,H,fim}
    }
    // From the pavement in, and from inside out again.
    function vaievem(l,o,Z){
      const fora=WALL+1.55,rua0={x:fora,y:STREET+.2,z:l.frente,yaw:l.yaw,nome:l.nome,casa:l.id},p=o.at(0,Z-1.2),dentro0=o.at(0,Z-2.6)
      rua0.leva={x:dentro0[0],y:o.Y+F+.05,z:dentro0[1],yaw:l.yaw+Math.PI,dentro:true};out.portas.push(rua0)
      out.portas.push({x:p[0],y:o.Y+F,z:p[1],yaw:l.yaw,nome:'Sair para a rua',casa:l.id,leva:{x:fora+1.7,y:STREET+.25,z:l.frente+1.6,yaw:l.yaw}})
    }
    return {
      pizzaria(l){
        fachada(l);const {o,b,f,m,X,Z,H,fim}=sala(l,{piso:[0xf2ead8,0xb5281e],cor:0xffe6c0})
        const pizza=(x,y,z,r,k=0)=>{f.rod([x,y,z],[x,y+.03,z],r,liso(0xd9954a,.2),20).rod([x,y+.03,z],[x,y+.04,z],r*.87,liso(0xffd456,.25),20);for(let i=0;i<6;i++)f.sphere(x+r*.55*Math.cos(i*1.05+k),y+.045,z+r*.55*Math.sin(i*1.05+k),r*.16,.012,r*.16,liso(k%2?0x3f8a3a:0xc8281e,.25),8,5)}
        balcao(o,b,-1.2,-Z+2.5,7.4,0x8a2a1c);for(let k=0;k<7;k++)pizza(-4.3+k*1.05,1.19,-Z+2.55,.36,k)
        // The oven, its fire going, and the wood beside it.
        b.box(-1.4,.6,-Z+.7,2.6,1.2,1.2,{color:0xa8553a,kind:'brick',glow:.05});f.sphere(-1.4,1.2,-Z+.7,1.25,1.15,.75,{color:0xb5633f,kind:'brick',glow:.08},22,12);f.rod([-1.4,1.55,-Z+1.32],[-1.4,1.55,-Z+1.47],.52,liso(0x2a1a14),22).sphere(-1.4,1.42,-Z+1.42,.40,.26,.08,luzir(0xff7a1f,1),14,9).sphere(-1.3,1.38,-Z+1.47,.22,.17,.06,luzir(0xffd23a,1),12,8);f.rod([-1.4,2.2,-Z+.6],[-1.4,H+F,-Z+.6],.2,metal(0x3a3d42),14);o.solid(-1.4,1.1,-Z+.7,2.6,2.2,1.3,{camera:false});o.luz(-1.4,1.6,-Z+2,5,.8,0xff9a4a)
        for(let k=0;k<9;k++)f.rod([.5+.22*(k%3)+.05*Math.floor(k/3),.24+.2*Math.floor(k/3),-Z+.25],[.5+.22*(k%3)+.05*Math.floor(k/3),.24+.2*Math.floor(k/3),-Z+1.0],.095,madeira(0x7a4e2c),9);for(let k=0;k<6;k++)f.push(2.0,F+.06+k*.07,-Z+.7,.06*(k%3)).box(0,0,0,.62,.06,.62,liso(k%2?0xf4f1e8:0xe0a24a,.15)).pop()
        f.rod([2.9,1.0,-Z+.4],[2.9,2.6,-Z+.4],.03,madeira(0x9a6a3e),6);f.box(2.9,2.75,-Z+.4,.42,.5,.03,madeira(0xc9954a))
        for(const [x,z] of [[-4.2,1.0],[-.6,.6],[3.4,1.0],[3.6,-2.4]]){b.rod([x,F,z],[x,F+.72,z],.06,metal(0x2a2c32),10).rod([x,F+.72,z],[x,F+.77,z],.62,pano(0xf4f1e8,.12),24).rod([x,F+.73,z],[x,F+.765,z],.64,pano(0xc8281e,.12),24);o.solid(x,.5,z,1.0,.8,1.0,{camera:false});pizza(x,F+.78,z,.34,x>0?1:0);for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])m.cadeira(x-1.0*Math.sin(a),z-1.0*Math.cos(a),a,0xc8281e);f.rod([x+.42,F+.77,z+.2],[x+.42,F+.99,z+.2],.045,liso(0x3f8a4a,.2),10,.02)}
        m.quadro(X-.03,2.2,1.2,-Math.PI/2,2.0,1.3,(b,h)=>{b.box(0,h,.03,1.94,1.24,.004,liso(0xf08a5a,.3)).box(0,h-.4,.032,1.94,.44,.004,liso(0x3a4f7a,.2));for(let i=0;i<8;i++)b.box(-.85+i*.24,h-.2+.12*(i%3),.034,.18,.5+.24*(i%3),.004,liso(0x2a3a5f,.2));b.sphere(.5,h+.32,.03,.16,.16,.008,liso(0xffe07a,.5),14,9)})
        m.quadro(-X+.03,2.2,-.6,Math.PI/2,1.7,1.2,(b,h)=>{b.box(0,h,.03,1.64,1.14,.004,liso(0x2a3a2f,.1));for(let k=0;k<5;k++)b.box(-.3,h+.4-k*.19,.034,.8-.1*(k%2),.05,.004,liso(0xf4f1e8,.3)).box(.58,h+.4-k*.19,.034,.24,.05,.004,liso(0xffd23a,.4))})
        m.planta(5.6,4.7,1.2);m.planta(-5.6,4.7,1.2,0xb5281e);for(const x of [-4,0,3.6])m.lustre(x,.8,H+F);gente(o,-3.2,-Z+1.5,0,'pizza');vaievem(l,o,Z);fim()
      },
      mercado(l){
        fachada(l);const {o,b,f,m,X,Z,H,fim}=sala(l,{piso:[0xd6d0bf,0xa9bfa6],cor:0xd8e6c4}),cs=[0xe23a2c,0x1f6fe0,0xffcf2e,0x2fa85a,0xff8a1f,0x9a4fd0,0xf4f1e8,0x3fc8d8]
        const gondola=(x,z,a,w,dois=true)=>{f.push(x,F,z,a);for(const s of dois?[-1,1]:[1])for(let j=0;j<4;j++){const y=.14+j*.46,q=s*.26;f.box(0,y,q,w,.04,.44,metal(0xaab4b8));let u=-w/2+.14,k=j*5+(s>0?2:0);while(u<w/2-.12){const c=liso(cs[(k*3+j)%8],.18),t=Math.floor((k+j)/4)%3;if(t===0){f.rod([u,y+.02,q],[u,y+.26,q],.075,c,10).rod([u,y+.10,q],[u,y+.19,q],.077,liso(cs[(k*3+j+3)%8],.18),10);u+=.17}else if(t===1){f.box(u+.03,y+.18,q,.19,.32,.26,c).box(u+.03,y+.2,q+s*.132,.13,.12,.004,liso(0xfffbe8,.3));u+=.23}else{f.rod([u,y+.02,q],[u,y+.24,q],.055,c,8).rod([u,y+.24,q],[u,y+.33,q],.055,c,8,.02);u+=.14}k++}}
          f.box(0,1.0,0,w,2.0,.05,metal(0x5f8f78)).pop();const t=Math.abs(Math.sin(a))>.5;o.solid(x,1,z,t?(dois?1:.5):w,2,t?w:(dois?1:.5),{camera:false})}
        gondola(-1.9,-1.6,Math.PI/2,5.0);gondola(1.2,-1.6,Math.PI/2,5.0);gondola(0,-Z+.3,0,6.0,false)
        // The cold cabinets, lit, along one wall.
        for(let k=0;k<3;k++){const z=-3.6+k*1.9;f.push(-X+.42,F,z,Math.PI/2).box(0,1.15,-.1,1.8,2.3,.6,metal(0xe9ebee)).box(0,1.15,.21,1.66,2.05,.02,luzir(0xdff4ff,.6)).box(0,2.2,.24,1.8,.24,.06,luzir([0xd8322a,0x1f6fc4,0x2f8f55][k],.6));for(let j=0;j<4;j++)for(let i=0;i<9;i++)f.rod([-.68+i*.17,.24+j*.47,.27],[-.68+i*.17,.52+j*.47,.27],.055,liso(cs[(i*2+j*3+k)%8],.3),8,.035);f.pop();o.solid(-X+.4,1.15,z,.7,2.3,1.8,{camera:false})}
        // Fruit in crates; the till; comics on their rack; sweets.
        for(const [z,l2] of [[-3.4,0],[-1.6,3],[.2,5]]){f.push(X-.75,F,z,-Math.PI/2);for(let j=0;j<2;j++)for(let i=0;i<2;i++){f.push(-.42+i*.84,.55+.3*j,.25-.5*j).box(0,0,0,.80,.18,.5,madeira(0xb98a55));for(let n=0;n<12;n++)f.sphere(-.3+.2*(n%4),.12+.03*(n%2),-.16+.16*Math.floor(n/4),.09,.085,.09,liso([0xe23a2c,0xf28a1c,0x6aa84a,0xf2d21f,0x8a3f8a,0xc8e05a,0xd84f88,0xb5633f][(l2+i+2*j)%8],.16),8,6);f.pop()}f.box(0,.28,0,1.7,.55,.9,madeira(0x8a5a33)).pop();o.solid(X-.75,.5,z,.95,1,1.7,{camera:false})}
        balcao(o,b,3.4,3.1,2.6,0x1f6a3f,0xf4efe4,false);f.box(3.0,1.40,3.1,.5,.42,.4,metal(0x2a2c32)).box(3.0,1.46,2.88,.4,.22,.01,luzir(0x7ff0a0,.6));for(let k=0;k<10;k++)f.sphere(3.6+.12*(k%5),1.24+.05*(k>>2),3.0+.12*(k>>2),.05,.05,.05,liso(cs[k%8],.3),7,5)
        f.push(-4.6,F,3.4,Math.PI/2+.5);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const c=cs[(i*3+j*2)%8];f.box(-.51+i*.34,.45+j*.42,-.12*j+.1,.30,.38,.02,luzir(c,.3)).box(-.51+i*.34,.52+j*.42,-.12*j+.114,.24,.10,.004,liso(0xfffbe8,.4)).box(-.51+i*.34,.38+j*.42,-.12*j+.114,.09,.16,.004,liso(cs[(i+j*3+4)%8],.3))}f.box(0,.95,-.32,1.5,1.9,.05,metal(0x9aa0a6)).pop();o.solid(-4.6,1,3.4,1.0,1.9,1.0,{camera:false})
        for(const x of [-3.6,-.3,3])for(const z of [-2.6,1.6]){f.box(x,H+F-.06,z,.22,.05,2.2,luzir(0xffffff,1));if(z>0)o.luz(x,H-.4,z,5,.22,0xf4faff)}
        m.planta(1.9,5.1,1.0);gente(o,3.5,4.1,Math.PI,'mercado');vaievem(l,o,Z);fim()
      },
      saguao(l){
        const {o,b,f,m,X,Z,H,fim}=sala(l,{piso:[0xf0e8d8,0x3a4a4f],cor:0xe8d4ac,H:4.6,janelas:true}),ouro={color:0xd9a93f,kind:'iron',glow:.22}
        // Three lifts in brass, in a wall of green marble, a clock over them.
        b.box(0,H/2+F,-Z+.10,2*X,H,.16,{color:0x2f6a5a,kind:'stone',glow:.12});for(const x of [-3.6,0,3.6]){b.box(x,F+1.35,-Z+.2,1.9,2.8,.10,ouro).box(x,F+1.3,-Z+.27,1.6,2.55,.04,{color:0xb8863a,kind:'iron',glow:.2}).box(x,F+1.3,-Z+.30,.03,2.55,.02,liso(0x2a1c10));for(const s of [-1,1])for(let k=0;k<5;k++)f.push(x+s*.4,F+.5+k*.45,-Z+.30,0).box(0,0,0,.5-.07*k,.05,.02,ouro).pop();f.rod([x,F+2.98,-Z+.24],[x,F+2.98,-Z+.30],.30,liso(0xfff1d0,.4),24);f.push(x,F+2.98,-Z+.31,0).box(.08,.05,0,.2,.02,.01,liso(0xc8281e,.3)).pop();b.box(x,F+3.4,-Z+.24,1.9,.08,.12,ouro)}
        for(let k=0;k<17;k++){const a=Math.PI*(k/16);f.tri([0,H-.9,-Z+.21],[2.6*Math.cos(a)-.05,H-.9+.95*Math.sin(a),-Z+.21],[2.6*Math.cos(a)+.05,H-.9+.95*Math.sin(a),-Z+.21],ouro)}
        for(const s of [-1,1])for(const z of [-2.2,2.6]){b.rod([s*(X-.9),F,z],[s*(X-.9),H+F,z],.32,{color:0x2f6a5a,kind:'stone',glow:.12},20).rod([s*(X-.9),F,z],[s*(X-.9),F+.3,z],.42,ouro,20).rod([s*(X-.9),H-.25,z],[s*(X-.9),H+F,z],.42,ouro,20);o.solid(s*(X-.9),2,z,.7,4,.7,{camera:false})}
        balcao(o,b,-3.4,1.2,3.0,0x5a3216,0x2f6a5a,false);f.rod([-4.3,1.2,1.2],[-4.3,1.55,1.2],.03,ouro,8).rod([-4.3,1.5,1.2],[-4.3,1.74,1.2],.20,luzir(0x6ac08a,.7),16,.08);f.sphere(-2.6,1.24,1.1,.07,.05,.07,ouro,10,6)
        m.tapete(0,1.0,2.2,8.0,0x8a1f2a,0xe0b44a);m.sofa(4.2,1.4,-Math.PI/2,2.4,0x8a1f2a,[0xe0b44a]);m.centro(2.7,1.4,.6,1.2);m.planta(5.3,5.4,1.6,0x2f6a5a);m.planta(-5.3,5.4,1.6,0x2f6a5a)
        for(const z of [-2.6,2.2]){f.rod([0,H+F,z],[0,H-.6,z],.02,ouro,6);for(let k=0;k<10;k++){const a=k*.628;f.rod([.7*Math.cos(a),H-.95,z+.7*Math.sin(a)],[.7*Math.cos(a),H-.62,z+.7*Math.sin(a)],.045,luzir(0xffe9bf,1),8);f.rod([0,H-.62,z],[.7*Math.cos(a),H-.95,z+.7*Math.sin(a)],.012,ouro,5)}o.luz(0,H-1,z,9,.9)}
        gente(o,-3.4,.2,0,'porteiro');vaievem(l,o,Z)
        // The middle lift: to the roof with the portals, and back down.
        const p=o.at(0,-Z+1.5),q=o.at(0,-Z+3.4),T0={x:-53.6,y:70.12,z:-4}
        out.portas.push({x:p[0],y:o.Y+F,z:p[1],yaw:l.yaw,nome:'Elevador: subir até o telhado',casa:'saguao',leva:{x:T0.x-2.6,y:T0.y+.2,z:T0.z+.6,yaw:-Math.PI/2}})
        out.portas.push({...T0,yaw:0,nome:'Elevador: descer para o saguão',casa:'saguao',leva:{x:q[0],y:o.Y+F+.05,z:q[1],yaw:l.yaw,dentro:true}})
        // Its little house on the roof.
        {const c=salas.get('base').trim;c.push(-51.6,70.0,-4,-Math.PI/2).box(0,1.5,0,3.2,3.0,2.6,{color:0xb5633f,kind:'brick'}).box(0,3.1,0,3.5,.2,2.9,{color:0xe9e2d2,kind:'paint'}).box(0,1.25,1.32,1.7,2.4,.06,ouro).box(0,1.25,1.36,.03,2.3,.02,liso(0x2a1c10)).box(0,2.7,1.36,.9,.22,.04,luzir(0xffcf6a,.9)).pop();ctx.solid(-51.6,71.5,-4,2.6,3,3.2,{tag:'building',grip:true})}
        fim()
      },
      base:base(kit,(x,y,z,yaw,w)=>placa(salas.get('base').signs,2,x,y,z,yaw,w)),
      nacao:nacao(kit,{signs:salas.get('nacao').signs,tela:qg.tela,viva:qg})
    }
  }
}
