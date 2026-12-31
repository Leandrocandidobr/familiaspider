// What one wears on one's head under so much sun, over one's own clothes (traje.js, `chapeu`): the leather hat of the
// cowboys of the backlands, one of straw, an explorer's with its goggles, and so many metres of blue cloth.
//
// `p(shape,x,y,z,turn,size,tilt,roll)` puts a piece on the head, told in half its width from where a hat sits.
import * as T from 'three'
import {forma,tora,bola,argola,caixa,em} from './feitio.js'

const {sin,cos,PI,max,abs,pow}=Math,TAU=PI*2
// Where it sits: over the ears, as wide as the head without its hair.
export function base(M){const p=M.pele,h=p[3]-p[2],w=max(p[1]-p[0],(p[5]-p[4])*.94)/2;return {x:(p[0]+p[1])/2,y:p[2]+h*.70,z:(p[4]+p[5])/2-w*.05,r:w*1.10}}
export function chapeia(O,M,faz){const b=base(M);faz((g,x=0,y=0,z=0,giro=0,k=1,rx=0,rz=0)=>O.peca(g,new T.Matrix4().makeTranslation(b.x,b.y,b.z).multiply(new T.Matrix4().makeScale(b.r,b.r,b.r)).multiply(em(x,y,z,giro,k,rx,rz)),'Head'))}
const estrela=(R,cor)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?R*.42:R;i?s.lineTo(cos(a)*r,sin(a)*r):s.moveTo(cos(a)*r,sin(a)*r)}return forma(new T.ExtrudeGeometry(s,{depth:R*.25,bevelEnabled:false}),cor,85)}
// A dome, `h` high.
const cupula=(r,h,cor,b=0)=>forma(new T.SphereGeometry(r,26,9,0,TAU,0,PI/2).scale(1,h/r,1.06),cor,b)
// A sheet round the head, from -A to A of a turn: f(u,v) tells how far out and how high.
function folha(A,f,cor,giro=0,n=26,m=5){const g=new T.PlaneGeometry(1,1,n,m),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=p.getY(i)+.5,[R,y]=f(u,v),w=u*A+giro;p.setXYZ(i,sin(w)*R,y,cos(w)*R*1.06)}g.computeVertexNormals();return forma(g,cor)}
export const CHAPEUS={
  couro(p){
    const C=0xa8642f,E=0x74401e,CR=0xf4dcae;p(cupula(1.06,.80,C),0,-.02,0);p(tora(1.075,1.065,.17,E,0,26),0,-.02,0,0,[1,1,1.06]);for(let i=0;i<22;i++)p(bola(.030,CR,0,6),sin(i/22*TAU)*1.08,.065,cos(i/22*TAU)*1.145)
    // Its brim is turned up, before and behind, like a half moon.
    const aba=(H,k)=>(u,v)=>[1.10+.34*v*k+.02,-.04+v*H*pow(max(0,cos(u*PI*.49)),.62)];p(folha(1.42,aba(1.06,1),C));p(folha(1.42,(u,v)=>{const [R,y]=aba(1.06,1)(u,.90+.12*v);return [R+.012,y]},CR,0,26,1));p(folha(1.30,aba(.80,1),C,PI));p(folha(1.30,(u,v)=>{const [R,y]=aba(.80,1)(u,.88+.14*v);return [R+.012,y]},CR,PI,26,1))
    for(const [w,y,r] of [[0,.52,.25],[-.52,.44,.17],[.52,.44,.17]])p(estrela(r,0xf2c24a),sin(w)*1.32,y,cos(w)*1.41,w,1,-.30);for(const w of [-.27,.27])p(bola(.055,0xe8483a,60,8),sin(w)*1.33,.40,cos(w)*1.42)
  },
  palha(p){
    const C=0xf2d283,E=0xd8ae58;p(forma(new T.LatheGeometry([[1.0,.0],[1.30,.02],[1.70,.055],[2.02,.13],[2.05,.15],[1.70,.08],[1.30,.045],[1.0,.03]].map(([x,y])=>new T.Vector2(x,y)),34),(x,y,z)=>(Math.floor(Math.hypot(x,z)*9)%2)?E:C),0,0,0);p(tora(1.05,.90,.62,C,0,26),0,.0,0,0,[1,1,1.05]);p(forma(new T.SphereGeometry(.90,24,6,0,TAU,0,PI/2).scale(1,.16,1.05),E),0,.61,0);p(tora(1.075,1.03,.20,0xe8483a,0,26),0,.03,0,0,[1,1,1.05]);p(tora(1.082,1.062,.06,0xffd23f,0,26),0,.10,0,0,[1,1,1.05])
    for(let i=0;i<6;i++)p(bola(.10,0xffffff,0,8),.86+cos(i*TAU/6)*.11,.16+sin(i*TAU/6)*.13,.76-cos(i*TAU/6)*.10,.85,[1,1,.5]);p(bola(.085,0xffb52e,20,8),.92,.16,.82)
  },
  // The cap of who commands (aerea.js).
  quepe(p){
    const C=0x1f2f5a,E=0x131c38;p(tora(1.05,1.06,.34,E,0,26),0,.0,0,0,[1,1,1.06]);p(tora(1.06,1.42,.30,C,0,28),0,.32,-.02,0,[1,1,1.06],-.06);p(forma(new T.SphereGeometry(1.42,28,6,0,TAU,0,PI/2).scale(1,.16,1.06),C),0,.61,-.04,0,1,-.06);p(argola(1.42,.035,0xffd23f,60,34),0,.62,-.03,0,[1,1.06,1],PI/2-.06);p(tora(1.075,1.075,.07,0xffd23f,60,26),0,.05,0,0,[1,1,1.06])
    p(folha(.92,(u,v)=>[1.06+.52*(1-v)*pow(max(0,cos(u*PI*.48)),.5),.05-.16*(1-v)],0x0d1220,0,24,3));p(estrela(.21,0xffd23f),0,.30,1.24,0,1,.18)
  },
  safari(p){
    const C=0xe6d3a4,E=0x8a6238;p(cupula(1.10,.98,C),0,.0,0);p(forma(new T.LatheGeometry([[1.02,.06],[1.34,.03],[1.60,-.06],[1.68,-.11],[1.58,-.09],[1.30,-.01],[1.02,.0]].map(([x,y])=>new T.Vector2(x,y)),32),C),0,.02,0,0,[1,1,1.10]);p(tora(1.125,1.115,.20,E,0,26),0,.02,0,0,[1,1,1.06]);p(bola(.13,E,20,10),0,1.02,0,0,[1,.5,1]);for(let i=0;i<4;i++)p(argola(1.08,.022,0xd0b980,0,30),0,.0,0,i*PI/4,[1,.91,1])
    // Goggles, pushed up.
    p(argola(1.15,.045,0x3a2a22,0,30),0,.30,0,0,[1,1.06,1],PI/2);for(const s of [-1,1]){p(tora(.25,.25,.16,0x5a4632,60,18),s*.33,.34,1.08,s*.28,1,PI/2-.25);p(tora(.20,.20,.18,0x5fe0f0,170,18),s*.33,.345,1.09,s*.28,1,PI/2-.25)}p(caixa(.18,.07,.08,0x5a4632,60),0,.33,1.22)
  },
  turbante(p){
    const C=0x2f55c8,E=0x2442a0;p(cupula(.98,.74,E),0,.10,0);for(let i=0;i<5;i++)p(argola(1.0-.075*i,.215-.012*i,i%2?E:C,0,28),.02*sin(i*2),.02+.185*i,.02*cos(i*3),i*.5,1,PI/2+.16*sin(i*2.1),.12*cos(i*1.7));p(argola(.98,.20,C,0,28),0,.24,.03,0,1,PI/2-.52);
    p(estrela(.17,0xf2c24a),0,.40,1.20,0,1,-.12);p(bola(.085,0x5ff0c8,170,10),0,.40,1.26)
    // Its end hangs down behind, over a shoulder.
    p(folha(.34,(u,v)=>[1.10+.06*sin(v*9+u*2)+.10*(1-v),.10-2.1*(1-v)],C,PI-.75,8,12));p(folha(.34,(u,v)=>[1.11+.06*sin((v*.10)*9+u*2)+.10*(1-v*.10),.10-2.1*(1-v*.10)],0xf2c24a,PI-.75,8,1))
  }
}
void abs
