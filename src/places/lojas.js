// The shops of Avenida Goiás that can be gone into, in a row by the bakery:
// the pamonharia, Leandro's barber shop, the Big José toy shop, Bruna's
// atelier, and the studio where the family makes its games. All share one
// shell, open to the street; what is in them is each one's own. In the
// shop's metres: x along the front, z out to the street, y from the floor.
import {STREET} from './index.js'

export const LOJAS=[
  {id:'pamonharia',x:-34,z:-21.6,w:12.4,d:12.6,yaw:Math.PI/2},
  {id:'barbearia',x:-34,z:-34.8,w:12.4,d:12.6,yaw:Math.PI/2},
  {id:'brinquedos',x:-34,z:-48,w:12.4,d:12.6,yaw:Math.PI/2},
  {id:'atelie',x:-34,z:-82,w:12.4,d:12.6,yaw:Math.PI/2},
  {id:'estudio',x:-34,z:-95.2,w:12.4,d:12.6,yaw:Math.PI/2}
]
const F=.12,H=3.9

// What every shop is put together with, here and in Manhattan (ny.js).
export function comum({obra,mobilia,tinta,madeira,pano,metal,vidro,out,cell,sign}){
  const liso=(c,glow=.12)=>({color:c,kind:'paint',glow}),luzir=(c,glow=.9)=>({color:c,kind:'plain',glow}),pedra=(c,glow=.08)=>({color:c,kind:'stone',glow})
  function casca(lugar,{piso,dentro,fora,atras,toldo,placa,nome}){
    const o=obra(lugar),{b}=o,X=lugar.w/2-.15,Z=lugar.d/2-.3,m=mobilia(o,F),D=tinta(dentro,.46),A=tinta(fora,.03),B=tinta(atras,.02)
    o.begin()
    b.box(0,.05,0,2*X+.2,.14,2*Z+.2,pedra(0xb8ab98,0));for(let i=0;i<10;i++)for(let j=0;j<10;j++)b.box(-X+(i+.5)*X/5,.125,-Z+(j+.5)*Z/5,X/5-.01,.02,Z/5-.01,{color:piso[(i+j)%piso.length],kind:piso.tipo??'stone',glow:.10})
    b.box(0,H+F,0,2*X,.03,2*Z,tinta(0xfaf7ee,.46));o.solid(0,.06,0,2*X+.2,.12,2*Z+.2,{tag:'kerb'})
    o.parede(-X,Z,X,Z,F,H,[D,A],[[X*.72,3.6,0,2.9],[X*1.62,2.6,.6,2.9]],{t:.24,tag:'casa'});o.parede(-X,-Z,X,-Z,F,H,[B,D],[],{t:.2,tag:'casa'});o.parede(-X,-Z,-X,Z,F,H,[B,D],[],{t:.2,tag:'casa'});o.parede(X,-Z,X,Z,F,H,[D,B],[],{t:.2,tag:'casa'})
    b.box(0,H+.35,0,2*X+.3,.4,2*Z+.3,B).box(0,H+.95,Z+.02,2*X+.3,1.2,.22,A);for(const s of [-1,1])b.box(s*X,H+.8,0,.2,.9,2*Z,B);b.box(0,H+.8,-Z,2*X,.9,.2,B);o.solid(0,H+.35,0,2*X+.3,.4,2*Z+.3,{tag:'building',grip:true});o.solid(0,H+1,Z,2*X+.3,1,.3,{tag:'parapet',grip:false})
    for(let k=0;k<14;k++){const a=-X+k*2*X/14,c=a+2*X/14,q=pano(toldo[k%2]);b.quad([a,2.75,Z+1.7],[c,2.75,Z+1.7],[c,3.25,Z+.12],[a,3.25,Z+.12],q).quad([c,2.74,Z+1.7],[a,2.74,Z+1.7],[a,3.24,Z+.12],[c,3.24,Z+.12],q).quad([a,2.5,Z+1.71],[c,2.5,Z+1.71],[c,2.76,Z+1.71],[a,2.76,Z+1.71],q)}
    return {o,b,f:o.fino,m,X,Z,fim(){
      o.end();sign(cell(lugar.x,lugar.z).signs,placa,...(([x,z])=>[x,STREET+H+1.05,z])(o.at(0,Z+.16)),lugar.yaw,4.6,.10)
      out.comodos.push({x:lugar.x,z:lugar.z,yaw:lugar.yaw,w:2*X,d:2*Z,y0:o.Y-.6,y1:o.Y+H})
      o.porta(-X*.28,.14,Z+1.2,{nome,casa:lugar.id})
    }}
  }
  // Somebody behind the counter, for game/casa to stand there.
  const gente=(o,X,Z,turn,como)=>{const p=o.at(X,Z);(out.gente??=[]).push({x:p[0],y:o.Y+F,z:p[1],yaw:turn,como})}
  const balcao=(o,b,x,z,w,c,tampo=0xf4efe4,vitrine=true)=>{b.box(x,.62,z,w,1.0,.8,madeira(c)).box(x,1.15,z,w+.1,.06,.9,pedra(tampo));if(vitrine)b.box(x,1.48,z+.36,w,.6,.03,vidro).box(x,1.80,z+.1,w,.04,.55,vidro);o.solid(x,.95,z,w,1.7,.85,{camera:false})}
  const milho=(b,x,y,z,a=0,s=1)=>{b.push(x,y,z,a).rod([-.13*s,0,0],[.13*s,0,0],.05*s,liso(0xffcf2e,.2),8,.03*s);for(const k of [-1,1])b.quad([-.22*s,-.02*s,k*.02*s],[-.02*s,-.03*s,k*.10*s],[.04*s,.05*s,k*.07*s],[-.16*s,.05*s,k*.02*s],{color:0x7fae3f,kind:'leaf',glow:.1});b.pop()}

  return {casca,gente,balcao,milho,liso,luzir,pedra}
}
export function lojas(kit){
  const {mobilia,tinta,madeira,pano,metal,vidro,out}=kit,{casca,gente,balcao,milho,liso,luzir,pedra}=comum(kit)
  return {
    // ---- Pamonharia da Vovó -------------------------------------------------
    pamonharia(lugar){
      const {o,b,f,m,X,Z,fim}=casca(lugar,{piso:[0xf6ecd0,0xd9a441],dentro:0xfff0c0,fora:0xf4c21f,atras:0xf3e2bf,toldo:[0x1f7a3a,0xfff4d0],placa:0,nome:'Pamonharia da Vovó: pode entrar'})
      const cz=-Z+2.4;balcao(o,b,-.8,cz,7.2,0x2f7a42)
      for(let k=0;k<7;k++){const u=-3.9+k*.98;if(k%2){f.rod([u,1.18,cz+.05],[u,1.24,cz+.05],.26,liso(0xf4f1e8),18);for(let j=0;j<5;j++)f.push(u-.12+.06*j,1.28+.05*(j%2),cz+.05,j*.7).box(0,0,0,.20,.07,.10,{color:0xb9c95a,kind:'leaf',glow:.15}).box(0,.01,0,.03,.075,.105,liso(0xf4e9c8)).pop()}else for(let j=0;j<6;j++)milho(f,u-.2+.09*j,1.22+.07*(j%2),cz+.02*j,j*.9)}
      // The stove and its great copper pots, bubbling.
      f.box(-1.4,.5,-Z+.6,5.2,.9,.8,pedra(0xb0553a)).box(-1.4,.98,-Z+.6,5.3,.06,.86,pedra(0x3a3d42));o.solid(-1.4,.7,-Z+.6,5.2,1.3,.8,{camera:false})
      for(const [k,c] of [[0,0xf2c84a],[1,0xf6e2a0],[2,0xf2c84a]]){const u=-3.1+k*1.7;f.box(u,.42,-Z+1.01,.7,.34,.02,luzir(0xff7a22)).rod([u,1.02,-Z+.6],[u,1.48,-Z+.6],.42,metal(0xc8703a),20,.52).rod([u,1.44,-Z+.6],[u,1.455,-Z+.6],.49,liso(c,.3),20);for(let j=0;j<5;j++)f.sphere(u+.25*Math.cos(j*2.4),1.47,-Z+.6+.25*Math.sin(j*2.4),.06,.03,.06,liso(0xfff2c0,.3),7,4);f.rod([u+.2,1.4,-Z+.6],[u+.55,2.1,-Z+.7],.025,madeira(0x9a6a3e),6)}
      for(let j=0;j<2;j++){f.box(-1.4,2.35+j*.62,-Z+.3,6.4,.05,.36,madeira(0xb98a55));for(let k=0;k<11;k++){const u=-4.3+k*.58;(k+j)%3?f.rod([u,2.38+j*.62,-Z+.3],[u,2.70+j*.62,-Z+.3],.12,liso([0xf2a71f,0x8ac24a,0xd8322a,0xf6e2a0][(k*3+j)%4]),12).rod([u,2.70+j*.62,-Z+.3],[u,2.75+j*.62,-Z+.3],.13,liso(0xf4f1e8),12):milho(f,u,2.45+j*.62,-Z+.32,.3,1.3)}}
      // Sacks of corn by the wall.
      for(const [x,z,s] of [[4.6,-4.9,1],[5.3,-4.1,.9],[4.5,-3.9,.8]]){f.rod([x,F,z],[x,F+.75*s,z],.42*s,pano(0xc9a86a),14,.36*s).sphere(x,F+.76*s,z,.34*s,.16*s,.34*s,liso(0xffcf2e,.2),12,6);for(let j=0;j<5;j++)milho(f,x+.16*Math.cos(j*2),F+.92*s,z+.16*Math.sin(j*2),j*1.3);o.solid(x,.5,z,.7*s,.9*s,.7*s,{camera:false})}
      // Long tables with checked cloths, and benches.
      for(const x of [-3.7,.1,3.9]){b.box(x,F+.73,1.9,1.1,.06,3.4,madeira(0x9a6a3e));for(const q of [-1,1])b.box(x,F+.36,1.9+q*1.4,.8,.70,.10,madeira(0x7a4e2c));o.solid(x,.5,1.9,1.1,.8,3.4,{camera:false})
        for(let i=0;i<4;i++)for(let j=0;j<12;j++)f.box(x-.45+i*.3,F+.765,1.9-1.60+j*.29,.30,.008,.29,pano((i+j)%2?0xd8302a:0xfaf6ea,.14))
        for(const s of [-1,1]){b.box(x+s*.92,F+.44,1.9,.34,.06,3.3,madeira(0x9a6a3e));for(const q of [-1,1])b.box(x+s*.92,F+.21,1.9+q*1.35,.28,.42,.08,madeira(0x7a4e2c));o.solid(x+s*.92,.3,1.9,.34,.5,3.3,{camera:false});for(const z of [.9,2.0,3.1])o.assento(x+s*.92,F+.48,z,-s*Math.PI/2)}
        for(const z of [1.0,2.3]){f.rod([x+.2,F+.77,z],[x+.2,F+.79,z],.16,liso(0xf4f1e8),16).push(x+.2,F+.83,z,.4).box(0,0,0,.22,.07,.11,{color:0xb9c95a,kind:'leaf',glow:.15}).pop().rod([x-.25,F+.77,z+.2],[x-.25,F+.92,z+.2],.05,liso(0xfff6dc,.2),10,.06)}}
      // Husks strung across the room, with little flags.
      for(let k=0;k<30;k++){const u=k/29,x=-5.7+11.4*u,y=3.65-1.6*u*(1-u);f.tri([x-.13,y,.2],[x+.13,y,.2],[x,y-.30,.2],pano([0xd8322a,0xf2c21f,0x2f8f55,0x1f6fc4][k%4],.2)).tri([x+.13,y,.19],[x-.13,y,.19],[x,y-.30,.19],pano([0xd8322a,0xf2c21f,0x2f8f55,0x1f6fc4][k%4],.2))}
      m.quadro(-X+.13,2.1,1.6,Math.PI/2,1.9,1.1,(b,h)=>{b.box(0,h,.03,1.84,1.04,.004,liso(0x274a35,.1));for(let k=0;k<5;k++)b.box(-.35,h+.36-k*.18,.034,.8-.12*(k%2),.05,.004,liso(0xf4f1e8,.3)).box(.62,h+.36-k*.18,.034,.24,.05,.004,liso(0xffd23a,.4))})
      m.planta(5.4,5.2,1.2);for(const x of [-3.7,.1,3.9])m.lustre(x,1.9,H+F);m.lustre(-.8,cz+.3,H+F,0xfff4dc);gente(o,-1.6,cz-1.0,0,'vovo');fim()
    },
    // ---- Barbearia do Leandro --------------------------------------------------
    barbearia(lugar){
      const {o,b,f,m,X,Z,fim}=casca(lugar,{piso:[0x23242a,0xf2f0ea],dentro:0xe9dcc8,fora:0x17171a,atras:0xcfc8bb,toldo:[0xc4201f,0xf4f1e8],placa:20,nome:'Barbearia do Leandro: pode entrar'})
      // The pole by the door, and one more inside.
      for(const [x,z] of [[-5.4,Z+.45],[X-.35,Z-.5]]){f.rod([x,1.0,z],[x,2.3,z],.15,liso(0xf8f8f6,.2),16).rod([x,.92,z],[x,1.02,z],.21,metal(0xc8ccd2),16).rod([x,2.28,z],[x,2.40,z],.21,metal(0xc8ccd2),16).sphere(x,2.52,z,.15,.15,.15,luzir(0xfff3d8,.7),12,9);for(let k=0;k<22;k++){const y=1.04+k*.057,a=k*.55;for(const [q,c] of [[0,0xd8201f],[Math.PI,0x1f4fb8]])f.push(x+.151*Math.sin(a+q),y,z+.151*Math.cos(a+q),a+q).box(0,0,0,.10,.075,.012,liso(c,.25)).pop()}}
      // Three chairs before three lit mirrors, on the wall to the right.
      b.box(X-.45,F+.86,-1.4,.55,.08,7.4,pedra(0x2b2d33));o.solid(X-.45,.55,-1.4,.55,.95,7.4,{camera:false});b.box(X-.40,F+.42,-1.4,.42,.80,7.2,madeira(0x5a3216))
      for(const z of [-4,-1.4,1.2]){
        b.box(X-.12,F+1.85,z,.04,1.65,1.6,madeira(0x5a3216)).box(X-.15,F+1.85,z,.02,1.48,1.42,{color:0xbfd8e2,kind:'glass',glow:.42});for(let k=0;k<7;k++)for(const s of [-1,1])f.sphere(X-.17,F+1.2+k*.22,z+s*.76,.05,.05,.05,luzir(0xfff0c8,1),8,6)
        for(let k=0;k<6;k++)f.rod([X-.42,F+.90,z-.55+k*.13],[X-.42,F+1.08+.05*(k%3),z-.55+k*.13],.04,liso([0x1f6fc4,0xd8322a,0xf4f1e8,0x2f8f55,0xe0a92e,0x8a4aa0][k],.2),8);f.box(X-.5,F+.93,z+.4,.18,.04,.30,metal(0x9aa0a6)).box(X-.5,F+.97,z+.4,.06,.05,.22,metal(0x17181c))
        const x=X-1.75,c=pano(0xb01f1c,.08),i=metal(0xc8ccd2);f.push(x,F,z,Math.PI/2).rod([0,0,0],[0,.05,0],.36,i,20).rod([0,.05,0],[0,.36,0],.08,i,12).box(0,.44,.02,.62,.16,.60,c).box(0,.92,-.28,.58,.86,.14,c).box(0,1.44,-.31,.34,.24,.12,c).box(0,.20,.50,.44,.05,.22,i).rod([0,.3,.28],[0,.2,.5],.03,i,6);for(const s of [-1,1])f.box(s*.35,.66,.02,.08,.06,.52,c).box(s*.35,.54,.02,.05,.22,.06,i);f.pop()
        o.solid(x,F+.3,z,.62,.6,.62,{camera:false});o.assento(x+.06,F+.52,z,Math.PI/2,'sentar','Fazer a barba');m.plafon(X-1.6,z,H+F,.6)
      }
      gente(o,X-2.7,.1,Math.PI/2+.4,'barbeiro')
      // The wait: a leather sofa, the television, the game and the magazines.
      m.sofa(-X+.75,-.6,Math.PI/2,3.1,0x3a2418,[0xb01f1c]);m.sofa(-3.2,-Z+.75,0,2.5,0x3a2418,[0xe0a92e]);m.centro(-3.4,-.6,.8,1.3);for(const [k,c] of [[0,0xd8322a],[1,0x1f6fc4],[2,0xf2c21f]])f.push(-3.5+.12*k,F+.40+.012*k,-.9+.35*k,k).box(0,0,0,.24,.012,.32,liso(c,.2)).pop();m.tapete(-3.3,-.6,2.6,2.6,0x7a1f1c,0xe9d7b0)
      m.tv(-.6,-Z+.35,0,1.8)
      // A cabinet from the arcades.
      f.push(2.0,F,-Z+.55,0).box(0,.9,0,.8,1.8,.7,madeira(0x1f3f8a)).box(0,1.35,.32,.66,.52,.10,luzir(0x12203a,.2)).box(0,.98,.42,.74,.08,.36,liso(0x17181c)).box(0,1.72,.36,.80,.22,.06,luzir(0xffcf2e,.8)).rod([-.18,1.0,.45],[-.18,1.14,.45],.015,metal(0xc8ccd2),6).sphere(-.18,1.16,.45,.035,.035,.035,liso(0xd8322a,.3),8,6);for(const [x,y,c] of [[-.18,1.42,0xd8322a],[.05,1.30,0x7ff0a0],[.2,1.45,0xf2c21f],[-.05,1.22,0x5fc0ff]])f.box(x,y,.375,.09,.09,.01,luzir(c));for(let k=0;k<3;k++)f.rod([.08+k*.1,1.02,.47],[.08+k*.1,1.04,.47],.03,luzir([0xd8322a,0xf2c21f,0x3f9a3a][k],.6),10);f.pop();o.solid(2,.9,-Z+.55,.8,1.8,.7,{camera:false})
      // Pictures of cuts, and the shelf of trophies.
      for(const [z,c] of [[2.4,0xf0c39c],[3.6,0x8a5a3a],[4.8,0xd9a06e]])m.quadro(-X+.13,2.1,z,Math.PI/2,.8,1.05,(b,h)=>{b.box(0,h,.03,.76,1.0,.004,liso(0x2f5f7a,.2)).sphere(0,h-.02,.03,.20,.25,.012,liso(c,.2),14,10).box(0,h+.20,.036,.40,.18,.012,liso(0x1a120e,.05)).box(0,h-.20,.036,.30,.12,.012,liso(0x1a120e,.05)).box(0,h-.42,.034,.54,.16,.01,liso(0xf4f1e8,.2))})
      m.planta(-5.3,5.3,1.3,0x17171a);m.lustre(-2.6,2.4,H+F);m.lustre(-2.8,-1.8,H+F);fim()
    },
    // ---- Big José Brinquedos -----------------------------------------------------
    brinquedos(lugar){
      const cs=[0xe23a2c,0x1f6fe0,0xffcf2e,0x2fa85a,0xff8a1f,0x9a4fd0,0xff6fa8,0x3fc8d8]
      const {o,b,f,m,X,Z,fim}=casca(lugar,{piso:[0xffd84a,0x5fc0f0,0xff8a7a,0x8fdc7a],dentro:0xd6ecff,fora:0x1f6fe0,atras:0xc8d8ea,toldo:[0xe23a2c,0xffd84a],placa:22,nome:'Big José Brinquedos: pode entrar'})
      // Shelves on three walls, crammed.
      const prateleira=(x,z,a,w)=>{f.push(x,F,z,a);f.box(0,1.25,-.16,w,2.5,.03,liso(0xffffff,.25));for(let j=0;j<5;j++){const y=.12+j*.56;f.box(0,y,0,w,.05,.38,liso(0xffffff,.25));let u=-w/2+.2,k=j*3;while(u<w/2-.2){const c=cs[(k*5+j)%8],c2=cs[(k*3+j+4)%8],t=(k+j)%6
          if(t===0){f.sphere(u,y+.19,0,.16,.16,.16,liso(c,.2),12,9).rod([u-.161,y+.19,0],[u+.161,y+.19,0],.05,liso(c2,.2),8);u+=.42}
          else if(t===1){f.box(u,y+.2,0,.30,.34,.24,liso(c,.2)).box(u,y+.22,.122,.22,.18,.006,luzir(c2,.35));u+=.38}
          else if(t===2){f.box(u,y+.14,0,.34,.12,.18,liso(c,.2)).box(u-.02,y+.24,0,.18,.10,.16,liso(0xdff2ff,.3));for(const s of [-1,1])f.rod([u+s*.1,y+.08,-.1],[u+s*.1,y+.08,.1],.06,liso(0x17181c),10);u+=.46}
          else if(t===3){f.box(u,y+.13,0,.07,.18,.09,liso(c,.2)).box(u,y+.30,0,.15,.16,.09,liso(c2,.2)).sphere(u,y+.44,0,.07,.075,.07,liso([0xf0c39c,0x8a5a3a][k%2],.2),10,8);for(const s of [-1,1])f.box(u+s*.1,y+.29,0,.04,.16,.05,liso(c2,.2));f.quad([u-.09,y+.38,-.05],[u-.14,y+.1,-.09],[u+.14,y+.1,-.09],[u+.09,y+.38,-.05],pano(c,.2));u+=.34}
          else if(t===4){f.sphere(u,y+.15,0,.12,.13,.10,pano(0xa8713f,.15),10,8).sphere(u,y+.33,0,.10,.095,.09,pano(0xa8713f,.15),10,8);for(const s of [-1,1])f.sphere(u+s*.08,y+.41,0,.04,.04,.03,pano(0x8a5a30,.15),7,5).sphere(u+s*.09,y+.07,.07,.05,.05,.07,pano(0x8a5a30,.15),7,5);u+=.36}
          else {f.rod([u,y+.06,0],[u,y+.36,0],.07,liso(0xf4f4f4,.25),12).rod([u,y+.36,0],[u,y+.48,0],.07,liso(c,.2),12,.005);for(let q=0;q<3;q++)f.push(u,y+.1,0,q*2.09).box(0,0,.09,.015,.14,.08,liso(c,.2)).pop();u+=.30}
          k++}}for(const s of [-1,1])f.box(s*w/2,1.25,0,.05,2.5,.40,liso(0x1f6fe0,.2));f.pop()
        const t=Math.abs(Math.sin(a))>.5;o.solid(x,1.25,z,t?.4:w,2.5,t?w:.4,{camera:false})}
      prateleira(-X+.35,-.6,Math.PI/2,8.4);prateleira(X-.35,-1.6,-Math.PI/2,7.4);prateleira(-1.6,-Z+.35,0,6.6)
      // A bear bigger than everyone, to sit in the lap of.
      {const p=pano(0xb87a42,.16),q=pano(0xe6c08a,.16);f.push(3.6,F,-4.3,-.45).sphere(0,.95,0,.92,1.0,.80,p,20,14).sphere(0,.86,.36,.62,.72,.50,q,16,12).sphere(0,2.25,.05,.66,.60,.58,p,20,14).sphere(0,2.12,.52,.30,.23,.20,q,14,10).sphere(0,2.22,.70,.10,.08,.06,liso(0x1a120e),10,8);for(const s of [-1,1])f.sphere(s*.50,2.74,0,.23,.23,.13,p,12,9).sphere(s*.50,2.74,.08,.14,.14,.08,q,10,8).sphere(s*.24,2.38,.52,.065,.08,.04,liso(0x1a120e),9,7).sphere(s*.94,1.25,.25,.28,.56,.30,p,12,10).sphere(s*.55,.30,.95,.32,.32,.62,p,14,10).sphere(s*.55,.34,1.52,.24,.24,.08,q,12,8);f.box(0,1.70,.46,.55,.20,.10,pano(0xd8322a,.2)).pop();o.solid(3.6,1.1,-4.3,1.7,2,1.3,{camera:false,turn:-.45});const s=Math.sin(-.45),c=Math.cos(-.45);o.assento(3.6+1.0*s,F+.62,-4.3+1.0*c,-.45,'sentar','Abraçar o urso')}
      // The little railway, round a hill, on its table.
      {const x0=-1.4,z0=.5;b.box(x0,F+.62,z0,3.6,.10,2.6,madeira(0xe9c98a)).box(x0,F+.68,z0,3.5,.03,2.5,{color:0x6aa84a,kind:'leaf',glow:.12});for(const p of [-1,1])for(const q of [-1,1])b.box(x0+p*1.6,F+.3,z0+q*1.1,.14,.6,.14,madeira(0x1f6fe0));o.solid(x0,.45,z0,3.6,.75,2.6,{camera:false})
        const at=t=>[x0+1.4*Math.cos(t),z0+.95*Math.sin(t)];for(let k=0;k<44;k++){const t=k/44*6.283,[x,z]=at(t);f.push(x,F+.70,z,Math.atan2(-1.4*Math.sin(t),.95*Math.cos(t))).box(0,0,0,.20,.02,.05,madeira(0x7a4e2c));for(const s of [-1,1])f.box(s*.06,.02,0,.018,.02,.19,metal(0x9aa0a6));f.pop()}
        for(let k=0;k<5;k++){const t=1.2-k*.235,[x,z]=at(t);f.push(x,F+.73,z,Math.atan2(-1.4*Math.sin(t),.95*Math.cos(t)));if(!k)f.box(0,.08,-.04,.13,.10,.24,liso(0xe23a2c,.25)).rod([0,.12,0],[0,.12,.14],.05,liso(0xe23a2c,.25),10).box(0,.19,-.10,.14,.12,.11,liso(0x1f6fe0,.25)).rod([0,.16,.10],[0,.25,.10],.022,liso(0x17181c),8,.03);else f.box(0,.08,0,.13,.10,.22,liso(cs[k+1],.25)).box(0,.15,0,.10,.05,.18,liso(cs[k+3],.25));f.pop()}
        f.sphere(x0-.1,F+.68,z0,.62,.42,.42,{color:0x5a9a3f,kind:'leaf',glow:.12},16,9);for(const [x,z,c] of [[-.35,.05,0xe23a2c],[.15,-.1,0xffcf2e],[.3,.18,0xf4f1e8]])f.box(x0+x,F+1.08-.6*Math.abs(x+.1),z0+z,.16,.14,.14,liso(c,.25)).push(x0+x,F+1.19-.6*Math.abs(x+.1),z0+z,Math.PI/4).rod([0,-.04,0],[0,.08,0],.14,liso(0xb5532f,.2),4,.01).pop()}
      // A pool of balls in the corner, two scooters, balloons at the ceiling.
      {const x0=3.9,z0=3.4;for(const [x,z,w,d] of [[0,-1.1,2.6,.2],[0,1.1,2.6,.2],[-1.2,0,.2,2.2],[1.2,0,.2,2.2]]){b.box(x0+x,F+.28,z0+z,w,.56,d,pano(0xe23a2c,.18));o.solid(x0+x,.35,z0+z,w,.5,d,{camera:false})}for(let k=0;k<150;k++)f.sphere(x0-1+((k*.618)%1)*2,F+.20+.14*((k*.37)%1),z0-.92+((k*.755)%1)*1.84,.10,.10,.10,liso(cs[k%8],.25),7,5);o.assento(x0,F+.32,z0,0,'sentar','Mergulhar nas bolinhas')}
      for(let k=0;k<26;k++){const x=-5.4+((k*.618)%1)*10.8,z=-5+((k*.414)%1)*10,c=liso(cs[k%8],.3);f.sphere(x,H-.18-.12*(k%3),z,.20,.25,.20,c,12,9).rod([x,H-.42-.12*(k%3),z],[x+.05,H-1.3,z],.005,liso(0xffffff,.3),4)}
      balcao(o,b,-3.9,4.0,2.0,0xffcf2e,0xffffff,false);f.box(-3.6,1.40,4.0,.5,.42,.4,metal(0x2a2c32)).box(-3.6,1.46,3.78,.4,.22,.01,luzir(0x7ff0a0,.6));gente(o,-4.0,4.9,Math.PI,'brinquedos')
      for(const x of [-2.6,2.6])for(const z of [-2.6,2.2])m.plafon(x,z,H+F,.8);fim()
    },
    // ---- Ateliê da Bruna ------------------------------------------------------------
    atelie(lugar){
      const tons=[0xf4a8c4,0xe23a7a,0xf6f1e4,0x7fc8c0,0xf2c84a,0x8a6fc0,0x2f5fa8,0xd8322a,0x9ac46a]
      const {o,b,f,m,X,Z,fim}=casca(lugar,{piso:Object.assign([0xd9b088,0xcfa37a],{tipo:'wood'}),dentro:0xfce6ee,fora:0xf0b8cc,atras:0xe6d2d8,toldo:[0xe88ab0,0xfff6fa],placa:21,nome:'Ateliê da Bruna: pode entrar'})
      // A mannequin in a dress (`capa`: a hero's cape instead).
      const manequim=(x,z,a,c,capa)=>{const p=liso(0xe9dccb,.2),q=pano(c,.14);f.push(x,F,z,a).rod([0,0,0],[0,.04,0],.24,madeira(0x5a3a22),16).rod([0,.04,0],[0,.95,0],.025,metal(0xc8a04a),8)
        if(capa)f.rod([0,.86,0],[0,1.06,0],.15,q,16,.125).rod([0,1.06,0],[0,1.36,0],.125,q,16,.19).rod([0,1.36,0],[0,1.47,0],.19,q,16,.07).quad([-.17,1.45,-.10],[-.36,.35,-.30],[.36,.35,-.30],[.17,1.45,-.10],pano(capa,.16)).quad([.17,1.45,-.11],[.36,.35,-.31],[-.36,.35,-.31],[-.17,1.45,-.11],pano(capa,.16))
        else{f.rod([0,1.06,0],[0,1.36,0],.115,q,18,.18).rod([0,1.36,0],[0,1.45,0],.18,q,18,.09);for(let k=0;k<14;k++){const t=k/14*6.283,u=(k+1)/14*6.283,R=k%2?.46:.40,S=(k+1)%2?.46:.40;f.quad([.115*Math.sin(t),1.06,.115*Math.cos(t)],[R*Math.sin(t),.28,R*Math.cos(t)],[S*Math.sin(u),.28,S*Math.cos(u)],[.115*Math.sin(u),1.06,.115*Math.cos(u)],q)}f.box(0,1.06,.0,.25,.05,.25,pano(0xffffff,.2))}
        f.rod([0,1.45,0],[0,1.56,0],.05,p,12).sphere(0,1.58,0,.055,.03,.055,madeira(0x5a3a22),10,6).pop();o.solid(x,.8,z,.45,1.5,.45,{camera:false})}
      manequim(2.6,4.6,.2,0xe23a7a);manequim(3.9,4.6,0,0xf2c84a);manequim(5.1,4.4,-.3,0x7fc8c0);manequim(-5.2,-1.0,Math.PI/2,0xf6f1e4,0xf08a1f);manequim(-5.2,.2,Math.PI/2,0xc4262b,0x1f4fa0)
      // Rolls of cloth to the ceiling behind the cutting table.
      f.box(-1.2,1.5,-Z+.18,8.2,3.0,.04,madeira(0xf6ece0));for(let j=0;j<5;j++){f.box(-1.2,.2+j*.62,-Z+.42,8.2,.05,.52,madeira(0xe0bd8e));for(let k=0;k<23;k++){const c=pano(tons[(k*4+j*3)%9],.16),u=-5.1+k*.35;f.rod([u,.36+j*.62,-Z+.18],[u,.36+j*.62,-Z+.70],.135,c,10).rod([u,.36+j*.62,-Z+.70],[u,.36+j*.62,-Z+.715],.05,madeira(0xb98a55),8);if(k%2)f.rod([u+.17,.57+j*.62,-Z+.18],[u+.17,.57+j*.62,-Z+.70],.09,pano(tons[(k*2+j)%9],.16),8)}}o.solid(-1.2,1.5,-Z+.4,8.2,3,.6,{camera:false})
      b.box(-1.4,F+.86,-2.4,3.8,.07,1.5,madeira(0xf3e3cc));for(const p of [-1,1])for(const q of [-1,1])b.box(-1.4+p*1.7,F+.42,-2.4+q*.6,.10,.84,.10,madeira(0xb98a55));o.solid(-1.4,.55,-2.4,3.8,.95,1.5,{camera:false})
      f.quad([-3.0,F+.90,-1.75],[-.6,F+.90,-1.75],[-.4,F+.90,-3.0],[-3.0,F+.90,-3.0],pano(0xf4a8c4,.18)).quad([-3.0,F+.90,-1.75],[-3.0,F+.35,-1.63],[-1.9,F+.35,-1.63],[-1.9,F+.90,-1.75],pano(0xf4a8c4,.18));for(let k=0;k<24;k++)f.box(-3.0+k*.1,F+.905,-1.95,.05,.006,.04,liso(k%2?0xf2c21f:0x1d1b1a,.2));f.push(.1,F+.92,-2.2,.6).box(-.05,0,0,.03,.015,.34,metal(0xc8ccd2)).pop().push(.1,F+.92,-2.2,.95).box(.05,0,0,.03,.015,.34,metal(0xc8ccd2)).pop();for(let k=0;k<7;k++)f.rod([-.1+.12*k,F+.90,-2.85],[-.1+.12*k,F+1.0,-2.85],.045,liso(tons[k],.25),10)
      // Two sewing machines under the lamp.
      for(const z of [-3.2,-1.2]){b.box(X-.6,F+.74,z,.8,.05,1.3,madeira(0xb98a55));for(const q of [-1,1])b.box(X-.6,F+.37,z+q*.55,.6,.72,.05,metal(0x2a2c32));o.solid(X-.6,.5,z,.8,.8,1.3,{camera:false});f.push(X-.6,F+.77,z,Math.PI/2).box(0,.03,0,.46,.06,.22,liso(0xf4f1e8,.2)).box(.17,.18,0,.11,.28,.13,liso(0xf4a8c4,.2)).box(-.02,.30,0,.46,.10,.12,liso(0xf4a8c4,.2)).box(-.18,.20,0,.09,.14,.11,liso(0xf4a8c4,.2)).rod([-.18,.13,0],[-.18,.06,0],.008,metal(0xc8ccd2),5).rod([.235,.22,0],[.26,.22,0],.07,metal(0xe0b44a),14).rod([.08,.35,0],[.08,.44,0],.03,liso(0xd8322a,.2),8).pop();m.cadeira(X-1.5,z,Math.PI/2,0xe88ab0)}
      // The long mirror, the stool to stand on, the sofa to wait, the rail.
      f.push(-5.75,F,3.0,Math.PI/2).box(0,1.25,0,1.5,2.4,.06,madeira(0xe0b44a)).box(0,1.25,.035,1.36,2.26,.01,{color:0xc8dfe8,kind:'glass',glow:.45}).pop();f.rod([-4.4,F,3.0],[-4.4,F+.22,3.0],.62,pano(0xe88ab0,.15),24)
      o.solid(-4.4,F+.11,3,1.0,.22,1.0,{camera:false});m.sofa(.4,1.6,Math.PI,2.3,0xe88ab0,[0xfff6fa,0xf2c84a]);m.tapete(.4,.6,2.8,1.7,0xc65a88,0xfff0f5);m.centro(.4,.5,1.0,.55)
      f.rod([3.1,F+1.7,.9],[5.5,F+1.7,.9],.025,metal(0xe0b44a),8);for(const x of [3.1,5.5])f.rod([x,F,.9],[x,F+1.7,.9],.025,metal(0xe0b44a),8);for(let k=0;k<15;k++){const x=3.25+k*.15,c=pano(tons[(k*5)%9],.16);f.box(x,F+1.58,.9,.012,.10,.36,madeira(0x7a4e2c)).box(x,F+1.12-.10*(k%3),.9,.08,.86+.2*(k%3),.46,c)}o.solid(4.3,1,.9,2.5,1.7,.4,{camera:false})
      m.quadro(X-.13,2.3,-2.2,-Math.PI/2,1.5,1.0,(b,h)=>{b.box(0,h,.03,1.44,.94,.004,liso(0xfff6fa,.3));for(const [x,c] of [[-.45,0xe23a7a],[0,0x2f5fa8],[.45,0xf2a71f]])b.tri([x-.20,h-.32,.034],[x+.20,h-.32,.034],[x,h+.16,.034],pano(c,.2)).sphere(x,h+.24,.03,.07,.08,.012,liso(0xd9a06e,.2),10,8)})
      m.planta(-5.3,5.3,1.2,0xe88ab0);for(const [x,z] of [[-1.4,-2.2],[.4,1.4],[4,3],[-4,2.6]])m.lustre(x,z,H+F,0xffe6d8,.8);gente(o,-1.4,-3.7,0,'atelie');fim()
    },
    // ---- Big José Studio ---------------------------------------------------------------
    estudio(lugar){
      const {o,b,f,m,X,Z,fim}=casca(lugar,{piso:Object.assign([0x8a93a3,0x7f8899],{tipo:'cloth'}),dentro:0xdfe6f2,fora:0x1d3f78,atras:0xb8c2d4,toldo:[0x1d3f78,0xf2c21f],placa:'estudio',nome:'Big José Studio: pode entrar'})
      // What each screen has on it, a little city and somebody in it.
      const tela=(b,w,h,k)=>{const ceu=[0x6fc0ee,0xf08a5a,0x2a1f5a,0x8fd0a8][k%4],p=[[0x3a5f8a,0x4f7fae],[0x7a2f3f,0xa84a4a],[0x4a3a8a,0x6a55b0],[0x3f7a4a,0x5fa85a]][k%4];b.box(0,0,0,w,h,.01,luzir(ceu,.75));for(let i=0;i<7;i++){const H=h*(.25+.45*((i*.618+k*.3)%1));b.box(-w/2+w*(i+.5)/7,-h/2+H/2,.008,w/7.6,H,.008,luzir(p[i%2],.6))}b.box(0,-h*.44,.014,w,h*.12,.006,luzir(0x2b2d33,.3));const c=[0xd8322a,0x3fae5a,0xffcf2e,0xff8a1f][k%4];b.box(w*.05,-h*.12,.018,w*.07,h*.18,.008,luzir(c)).sphere(w*.05,h*.03,.018,w*.035,w*.035,.008,luzir(0xf0c39c),8,6).box(-w*.36,h*.40,.018,w*.2,h*.05,.006,luzir(0x7ff0a0))}
      for(const [k,z] of [[0,-3.9],[1,-1.5],[2,.9]])for(const s of [-1,1]){const x=s*3.9,a=s>0?Math.PI/2:-Math.PI/2
        b.box(x+s*.6,F+.72,z,.85,.05,1.9,madeira(0xf0ebe0));for(const q of [-1,1])b.box(x+s*.6,F+.35,z+q*.88,.75,.70,.05,metal(0x3a3d42));o.solid(x+s*.6,.5,z,.85,.8,1.9,{camera:false})
        for(const q of [-1,1]){f.push(x+s*.82,F+1.15,z+q*.42,-a+(q*s)*.16).box(0,0,-.03,.80,.48,.04,metal(0x17181c)).box(0,-.32,-.05,.05,.24,.04,metal(0x3a3d42));f.push(0,0,0);tela(f,.76,.44,k*2+(s>0?1:0)+(q>0?1:0));f.pop().pop()}
        f.box(x+s*.42,F+.755,z,.16,.02,.46,metal(0x23252b));for(let i=0;i<3;i++)f.box(x+s*(.37+i*.05),F+.768,z,.035,.008,.42,luzir([0x5fc0ff,0xff6fa8,0xffcf2e][(i+k)%3],.5));f.box(x+s*.42,F+.76,z+.40,.10,.03,.06,liso(0xf4f1e8)).rod([x+s*.62,F+.75,z-.78],[x+s*.62,F+.86,z-.78],.05,liso([0xd8322a,0xffcf2e,0x2fa85a][k],.2),10)
        // The chair, on its castors.
        f.push(x-s*.25,F,z,-a+Math.PI);const c=pano([0x1f6fe0,0xe23a2c,0x2fa85a][k],.1);f.box(0,.46,0,.52,.10,.50,c).box(0,.92,-.24,.48,.78,.09,c).box(0,1.36,-.25,.30,.16,.08,pano(0xf4f1e8,.1)).rod([0,.1,0],[0,.42,0],.035,metal(0x9aa0a6),8);for(let i=0;i<5;i++)f.push(0,.07,0,i*1.257).box(0,0,.14,.05,.04,.28,metal(0x2a2c32)).pop();f.pop();o.assento(x-s*.25+s*.04,F+.52,z,a,'sentar','Fazer um jogo')
      }
      // The big screen at the end, with beanbags and the pads.
      f.push(0,F+2.15,-Z+.22).box(0,0,-.03,4.6,2.4,.08,metal(0x17181c)).box(0,0,0,4.4,2.2,.02,luzir(0x5fb8ee,.75));for(let i=0;i<14;i++){const h=.5+1.0*((i*.618)%1);f.box(-2.05+i*.315,-1.1+h/2,.015,.29,h,.01,luzir([0x3a5f8a,0x4f7fae,0x31527a][i%3],.6))}f.box(0,-1.0,.03,4.4,.2,.01,luzir(0x2b2d33,.3));for(const [x,c,s] of [[-1.3,0xd8322a,.7],[-.5,0xf4f1e8,.95],[.35,0x1b1c22,1],[1.15,0x3fae5a,.85]])f.box(x,-.62+.12*s,.03,.20*s,.46*s,.012,luzir(c,.7)).sphere(x,-.62+.44*s,.03,.10*s,.11*s,.012,luzir(0xf0c39c,.8),10,8);f.pop()
      for(const [x,z,c] of [[-1.4,-3.3,0xe23a2c],[0,-2.9,0xffcf2e],[1.4,-3.3,0x2fa85a]]){f.sphere(x,F+.24,z,.52,.30,.52,pano(c,.15),16,10).sphere(x,F+.50,z+.26,.44,.34,.26,pano(c,.15),14,9);o.solid(x,.25,z,.8,.35,.8,{camera:false});o.assento(x,F+.50,z-.08,Math.PI,'sentar','Jogar')}m.tapete(0,-3.0,4.6,2.6,0x1d3f78,0xf2c21f)
      // The board with the plan of the next game, and a wall of notes.
      f.push(-X+.13,F+1.75,3.6,Math.PI/2).box(0,0,0,3.0,1.6,.05,metal(0xc8ccd2)).box(0,0,.03,2.9,1.5,.01,liso(0xffffff,.45));for(const [x,y,w,h,c] of [[-1.0,.35,.5,.35,0x1f6fe0],[-.1,.35,.5,.35,0xe23a2c],[.85,.35,.6,.35,0x2fa85a]]){for(const [q,r,s,t] of [[0,h/2,w,.02],[0,-h/2,w,.02],[w/2,0,.02,h],[-w/2,0,.02,h]])f.box(x+q,y+r,.04,s,t,.006,liso(c,.3))}f.box(-.55,.35,.04,.32,.02,.006,liso(0x23252b,.1)).box(.38,.35,.04,.36,.02,.006,liso(0x23252b,.1));for(let k=0;k<15;k++)f.push(-1.2+.3*(k%8),-.18-.36*Math.floor(k/8),.045).box(0,0,0,.22,.22,.006,liso([0xffe14d,0xff9ac0,0x8fe08a,0x8fd0ff][(k*3)%4],.4)).pop();f.pop()
      m.sofa(-3.2,Z-.75,Math.PI,2.3,0x3f4a5f,[0xf2c21f,0xe23a2c])
      // Coffee, water, the cabinet, the posters of what they have made.
      b.box(4.2,F+.45,4.9,2.4,.9,.6,madeira(0xf0ebe0)).box(4.2,F+.92,4.9,2.5,.05,.66,pedra(0x3c4046));o.solid(4.2,.6,4.9,2.4,1,.6,{camera:false});f.box(3.6,F+1.15,4.9,.36,.42,.34,metal(0x23252b)).box(3.6,F+1.05,4.70,.10,.10,.06,luzir(0xffb52e,.6));for(let k=0;k<4;k++)f.rod([4.1+k*.18,F+.95,4.8],[4.1+k*.18,F+1.05,4.8],.05,liso([0xe23a2c,0xffcf2e,0x1f6fe0,0xf4f1e8][k],.2),10);f.rod([5.1,F+.94,4.9],[5.1,F+1.05,4.9],.17,liso(0xd9954a,.2),14,.2);for(let k=0;k<6;k++)f.sphere(5.1+.09*Math.cos(k),F+1.09,4.9+.09*Math.sin(k),.07,.05,.07,liso(0xe8b060,.2),8,5)
      for(const [z,k] of [[3.0,0],[1.95+2.2,2]])m.quadro(X-.13,2.15,z,-Math.PI/2,.8,1.15,(b,h)=>{b.push(0,h,.03);tela(b,.76,1.1,k+1);b.pop()})
      m.planta(5.4,2.4,1.3,0x1d3f78);m.planta(-5.5,5.4,1.1,0xf2c21f);for(const x of [-3.4,0,3.4])for(const z of [-2.8,1.6]){f.box(x,H+F-.06,z,.24,.05,2.4,luzir(0xffffff,1));o.luz(x,H-.4,z,6.5,.6,0xeaf2ff)}
      gente(o,1.2,1.6,Math.PI,'estudio');fim()
    }
  }
}
