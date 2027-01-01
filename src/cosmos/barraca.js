// The stall of each world: where whoever lives there sells a little of
// everything (mundo/lojas.js). It is put where there is room for it by the
// square, facing the middle of it.
import {caixa,tora,bola,junta,em} from './feitio.js'
import {LOJAS} from '../mundo/lojas.js'

const {sin,cos,hypot,atan2,PI,abs}=Math,PAU=0x8a5a36,CREME=0xfff3dc,G=180/PI
const quad=(cor)=>{const l=[];for(let i=0;i<8;i++)l.push([caixa(.56,.06,2.9,i%2?CREME:cor),em(-1.96+i*.56,2.62,.28,0,1,.13)],[caixa(.56,.26,.05,i%2?CREME:cor),em(-1.96+i*.56,2.20,1.70)]);return l}
// The whole of it, its front to +z.
export function geo(cor){
  const B=[0xff5a6a,0xffc23a,0x5fc8ff,0x62d79a,0xc08aff];return junta([
    [caixa(4.7,.14,3.1,0x6d6a72),em(0,-.06,0)],...[-1,1].flatMap(s=>[-1,1].map(z=>[tora(.07,.07,2.66,PAU,0,6),em(s*2.1,0,z*1.3)])),
    [caixa(4.3,1.0,.5,cor,10),em(0,.08,1.02)],[caixa(4.5,.08,.66,CREME),em(0,1.08,1.04)],[caixa(4.2,2.4,.1,0xd9c8a8),em(0,.1,-1.3)],[caixa(3.9,.06,.42,PAU),em(0,1.2,-1.04)],[caixa(3.9,.06,.42,PAU),em(0,1.85,-1.04)],
    ...[1.26,1.91].flatMap((y,j)=>Array.from({length:7},(_,i)=>[i%2?bola(.16,B[(i+j)%5],20,8):caixa(.32,.30,.26,B[(i+j)%5],20),em(-1.6+i*.53,y+(i%2?.16:0),-1.04)])),
    ...quad(cor),[caixa(4.2,.84,.12,0x241c3a),em(0,2.92,1.3)],...[-1,1].map(s=>[bola(.11,0xffe6a8,255,8),em(s*1.8,2.1,1.5)])])
}
// Stands it at (x,z) of a place, turned g degrees, with its keeper: {n, quem, nome, falas, chapeu}.
export function barraca(k,placa,x,z,g,qual,dono,o={}){
  const L=LOJAS[qual],cor=parseInt(L.cor.slice(1),16),h=o.nivel??k.altura(x,z),w=g/G;k.forma(geo(cor),x,z,0,{g,nivel:h});k.solido(x,z,{w:4.5,d:2.9,h:2.6,g,nivel:h})
  const s=placa(L.placa,{larg:4.0,alto:.8,brilho:L.cor}),[a,b]=k.onde(x+sin(w)*1.39,z+cos(w)*1.39),gira=k.l.giro??0;s.position.set(a,h+3.34,b);s.rotation.y=w+gira/G;k.malha(s)
  // (Before the counter: that is where they can be talked to.)
  if(dono)k.gente(dono.n,x+sin(w)*1.1+cos(w)*2.9,z+cos(w)*1.1-sin(w)*2.9,g,{...dono,loja:qual,nomeLoja:L.nome,nivel:h,falas:dono.falas})
}
// Where there is room: no wall, no pad, hardly a slope.
export function cabe(k,{de=17,ate=52}={}){
  const {v}=k;for(let r=de;r<ate;r+=3)for(let i=0;i<20;i++){
    const w=i/20*PI*2+r,x=sin(w)*r,z=cos(w)*r,g=atan2(-x,-z),y=k.altura(x,z);let ok=!k.mundo.mar||y>.6
    for(const [i_,j] of [[0,0],[-3.4,-2],[3.4,-2],[-3.4,2],[3.4,2],[0,4.6],[-2,4.6],[2,4.6]]){if(!ok)break;const X=x+i_*cos(g)+j*sin(g),Z=z-i_*sin(g)+j*cos(g),[a,b]=k.onde(X,Z);if(abs(k.altura(X,Z)-y)>.45){ok=false;break}
      for(const s of v.solidos)if(a>s.minX-.9&&a<s.maxX+.9&&b>s.minZ-.9&&b<s.maxZ+.9&&s.maxY>y+.1){ok=false;break}
      for(const p of v.pousos)if(hypot(a-p.x,b-p.z)<p.r+4.5){ok=false;break}}
    if(ok)return {x,z,g:g*G}
  }
  return null
}
const DONOS=[{n:'abelha',nome:'Dona Pechincha',falas:['Aqui tem de tudo um pouco! E um pouco de tudo.','Olha sem compromisso. Mas olha com carinho!']},{n:'panda',nome:'Seu Troco',falas:['Hoje tá barato. Amanhã também. Eu não sei fazer conta.','Leva dois! Um pra usar e um pra perder.']},{n:'flamingo',nome:'Madame Vitrine',falas:['Meu bem, essa cor te chama pelo nome!','Chegou coisa nova da Terra hoje de manhã.']},{n:'sapo',nome:'Zé Barganha',falas:['Não abaixo mais nada! Tá, abaixo um pouquinho.','Garantia de um pulo. Se pular e quebrar, a gente conversa.']}]
export function feira(k,placa,n){const l=cabe(k);if(l)barraca(k,placa,l.x,l.z,l.g,'feira',{...DONOS[n%DONOS.length],quem:'feira',vende:'Roupas, naves, bichinhos, armas e mais'});return !!l}
