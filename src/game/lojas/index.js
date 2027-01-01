// The shops of a city: stalls in its squares, each with somebody behind the
// counter. Nothing is bought anywhere else (mundo/lojas.js says what each
// keeps). They are drawn while somebody is near, and marked on the map.
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {LOJAS} from '../../mundo/lojas.js'
import {ONDE} from './onde.js'

const {sin,cos,hypot,abs,PI}=Math,G=PI/180,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const LARGO=4.4,FUNDO=2.9
const GENTE={atelie:[8,.98,{1:0xe23a7a,3:0x22252c,7:0xf2ba8e,8:0x3b2519}],treino:[12,1.02,{1:0xffc23a,2:0xd8322a,7:0x8a4f2e,8:0x17110f}],bichos:[8,.94,{1:0x62d79a,2:0xf4f1e8,7:0xd9a06e,8:0x17110f}],oficina:[15,1,{1:0x2f6fe0,3:0x2f4a74,7:0xc98656,8:0x17110f}]}
const claro=(c,k=.45)=>new T.Color(c).lerp(new T.Color(0xffffff),k).getHex()

// A stall, its front to +z, its foot at the origin.
function barraca(id){
  const b=new Batch(),L=LOJAS[id],cor=parseInt(L.cor.slice(1),16),pau={color:0x8a5a36,kind:'wood'},est=c=>({color:c}),W=LARGO,D=FUNDO
  b.box(0,.06,0,W+.3,.12,D+.3,est(0x6d6a72));for(const s of [-1,1])for(const z of [-D/2+.12,D/2-.12])b.box(s*(W/2-.1),1.45,z,.14,2.7,.14,pau)
  // Counter, back wall, shelves with goods on them.
  b.box(0,.62,D/2-.38,W-.1,1.0,.5,est(cor));b.box(0,1.15,D/2-.36,W+.06,.08,.66,est(0xfff3dc));b.box(0,1.5,-D/2+.1,W-.2,2.5,.1,est(claro(cor,.7)));for(const y of [1.25,1.95])b.box(0,y,-D/2+.34,W-.5,.06,.42,pau)
  const T_=[0xff5a6a,0xffc23a,0x5fc8ff,0x62d79a,0xc08aff,0xfff3dc]
  for(const y of [1.28,1.98])for(let i=0;i<7;i++){const x=-W/2+.55+i*(W-1.1)/6,c=T_[(i+(y>1.5?2:0))%6];if(id==='bichos')b.sphere(x,y+.17,-D/2+.34,.17,.17,.17,est(c),8,6);else if(id==='oficina')b.rod([x,y,-D/2+.34],[x,y+.34,-D/2+.34],.13,est(c),8);else if(id==='treino')b.box(x,y+.18,-D/2+.34,.26,.34,.26,{color:c,glow:.5});else b.box(x,y+.16,-D/2+.34,.36,.30,.26,est(c))}
  // The awning, in stripes, and the board over it.
  for(let i=0;i<8;i++){const x=-W/2+(i+.5)*W/8,w=W/16+.01,c=est(i%2?0xfff3dc:cor);b.quad([x-w,2.86,-D/2-.1],[x-w,2.52,D/2+.75],[x+w,2.52,D/2+.75],[x+w,2.86,-D/2-.1],c);b.quad([x-w,2.52,D/2+.75],[x-w,2.28,D/2+.76],[x+w,2.28,D/2+.76],[x+w,2.52,D/2+.75],c)}
  b.box(0,3.22,D/2-.1,W*.94,.80,.12,est(0x241c3a));for(const s of [-1,1])b.box(s*W*.36,2.84,D/2-.16,.09,.5,.09,pau)
  for(const s of [-1,1])b.sphere(s*(W/2-.3),2.34,D/2+.2,.12,.12,.12,{color:0xffe6a8,glow:2.2},8,6)
  return b.geometry(true)
}
function letreiro(id,low){
  const L=LOJAS[id],c=document.createElement('canvas');c.width=low?512:768;c.height=c.width/6;const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=low?2:4
  const pinta=()=>{const x=c.getContext('2d'),W=c.width,H=c.height;x.fillStyle='#241c3a';x.fillRect(0,0,W,H);let k=H*.92;x.textAlign='center';x.textBaseline='middle';const f=()=>{x.font='italic 900 '+k+'px "Barlow Condensed",Impact,sans-serif'};f();while(x.measureText(L.placa).width>W*.94&&k>20){k-=3;f()}x.fillStyle=L.cor;x.fillText(L.placa,W/2,H*.54);t.needsUpdate=true}
  pinta();document.fonts?.load?.('italic 900 80px "Barlow Condensed"').then(pinta).catch(()=>{})
  const o=new T.Mesh(new T.PlaneGeometry(LARGO*.92,LARGO*.92/6),new T.MeshBasicMaterial({map:t,toneMapped:false}));o.position.set(0,3.22,FUNDO/2-.03);return o
}

// `abre(aba,which)`: the page of one of them.
export function lojas({ctx,game,map,abre}){
  const m=game.motor,mat=ctx.material({name:'Lojas',side:T.DoubleSide,dynamic:true}),lista=(ONDE[map]??[]).map(([id,x,z,g,y=null])=>({id,...LOJAS[id],x,z,y,yaw:g*G,g:null,quem:null,solido:null}))
  const botao=document.createElement('button');botao.type='button';botao.className='casa-botao';botao.hidden=true;botao.textContent='Ver a loja';document.body.append(botao)
  let quer=false,perto=null,vez=0,disse=null
  for(const k of ['pointerdown','touchstart','mousedown'])botao.addEventListener(k,e=>{e.stopPropagation();if(k==='pointerdown'){e.preventDefault();quer=true}},{passive:false});botao.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)quer=true})
  addEventListener('keydown',e=>{if((e.code==='Enter'||e.code==='KeyF')&&!botao.hidden&&!e.repeat&&!e.target.matches?.('input,textarea')&&!document.querySelector('[aria-modal="true"],dialog[open]')){quer=true;e.preventDefault()}})
  // On the ground under it, once the city is there.
  function monta(l){
    const y=l.y??m.below(l.x,m.position.y+30,l.z,90)?.y;if(y==null)return;l.y=y
    const g=new T.Group(),o=new T.Mesh(barraca(l.id),mat);o.castShadow=o.receiveShadow=true;g.add(o,letreiro(l.id,ctx.low));g.position.set(l.x,y,l.z);g.rotation.y=l.yaw;g.name='Loja • '+l.id;g.traverse(q=>{q.userData.dynamic=true});ctx.scene.add(g);l.g=g
    l.solido??=ctx.standing?.add?.({x:l.x,y:y+1.4,z:l.z,w:LARGO,h:2.8,d:FUNDO,yaw:l.yaw,tag:'prop',grip:false})??null
  }
  function atende(l){
    const rua=game.fight.street;if(!rua?.fixa||l.quem&&rua.people.includes(l.quem))return
    const [d,t,c]=GENTE[l.id]??GENTE.atelie;l.quem=rua.fixa(V(l.x-sin(l.yaw)*.25,l.y+.12,l.z-cos(l.yaw)*.25),t,d,c);l.quem.yaw=l.yaw;l.quem.loja=true
  }
  const api={lista,
    // The way to one of them, or to the nearest.
    marca(qual){const p=m.position,l=lista.filter(l=>!qual||l.id===qual).sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0];if(!l)return game.fight.tell('Nesse mapa não tem loja. Procure em Manhattan, Goiânia ou Shibuya!',3);ctx.marcador?.poe({x:l.x+sin(l.yaw)*3.4,z:l.z+cos(l.yaw)*3.4,y:l.y,nome:l.nome,icon:'loja',cor:l.cor})},
    tick(t,dt){
      const p=m.position;if((vez-=dt||0)<=0){vez=.4;for(const l of lista){const d=hypot(l.x-p.x,l.z-p.z);if(!l.g&&d<260)monta(l);if(l.g){l.g.visible=d<300;if(d<44&&abs(p.y-l.y)<14)atende(l)}}}
      perto=null;if(!m.trilho&&!ctx.casa?.perto&&!ctx.nave?.dentro&&!ctx.nave?.la&&!ctx.carro?.dentro)for(const l of lista){if(!l.g||abs(p.y-l.y)>2.4)continue;const dx=p.x-l.x,dz=p.z-l.z,u=dx*cos(l.yaw)-dz*sin(l.yaw),v=dx*sin(l.yaw)+dz*cos(l.yaw);if(abs(u)<LARGO/2+.9&&v>0&&v<FUNDO/2+2.6)perto=l}
      if(botao.hidden===!!perto)botao.hidden=!perto;if(perto&&disse!==perto){disse=perto;botao.textContent=perto.nome}else if(!perto)disse=null
      if(quer){quer=false;if(perto)abre(null,perto.id)}
    }}
  return api
}
