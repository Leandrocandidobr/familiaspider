// The headquarters of the Aliança Nação Profética, on a roof of its own in
// Manhattan, across from the tower where the heroes start: a white palace with
// a red dome, a hall with the round table and the great screen, and in front
// of it a terrace with a flame that never goes out, a jet and somewhere to
// sit. In its own metres: x along the front, z out to the street, y up.
import {comum} from '../lojas.js'
import {peca,relevo,facho,chama,vaso,arvoreta,canteiro,mastro,computador,HEROIS} from './comum.js'

export const NACAO={id:'nacao',x:94,z:-18,y:69.18,w:32,d:26,yaw:-Math.PI/2}
export const ESTILO={placa:['#3a1420','#1b1022'],pano:['#d3222f','#8f1020'],disco:['#3a2036','#1b1022']}
export const PLACAS=['Sala dos heróis','Lanchonete','Treino','Descanso','Mesa do conselho','Suba pro QG']
const {PI,sin,cos}=Math,F=.12

export function nacao(kit,{signs:s,tela,viva}){
  const {obra,mobilia,tinta,madeira,pano,metal,out,ctx}=kit,{liso,luzir,pedra}=comum(kit)
  return l=>{
    const o=obra(l),{b,fino:f}=o,H=7.6,X=16,Z0=-22,Z1=4,m=mobilia(o,F)
    const OURO={color:0xe0b44a,kind:'iron',glow:.20},MARFIM=tinta(0xf8eedb,.12),CLARO=tinta(0xffefd2,.40),NAVY=tinta(0x231d33,.10),RUBI=tinta(0xb51d2b,.16),PRETO=metal(0x22242b)
    o.begin();s.push(l.x,o.Y,l.z,l.yaw)
    const placa=(n,x,y,z,yaw,w,mais)=>peca(s,n,x,y,z,yaw,w,mais),duas=(n,x,y,z,yaw,w,mais)=>{for(const q of [0,PI])placa(n,x+.03*sin(yaw+q),y,z+.03*cos(yaw+q),yaw+q,w,mais)}
    const anel=(q,x,y,z,r,e,c,n=40,h=0)=>{for(let k=0;k<n;k++){const a=k/n*2*PI,d=(k+1)/n*2*PI;q.beam([x+r*sin(a),y,z+r*cos(a)],[x+r*sin(d),y,z+r*cos(d)],2*e,h||2*e,c,[0,1,0])}}
    const degrau=(x,y,z,w,h,d,c)=>{b.box(x,y,z,w,h,d,c);o.solid(x,y,z,w,h,d,{tag:'kerb'})}

    // --- The terrace -----------------------------------------------------------
    const TX0=-20,TX1=19,TZ=29,tons=[pedra(0xe2d6c0,.05),pedra(0xd5c8b0,.05)]
    b.box((TX0+TX1)/2,.03,(Z1+TZ)/2,TX1-TX0+.5,.1,TZ-Z1+.4,pedra(0x3a3048,.03));o.solid((TX0+TX1)/2,.03,(Z1+TZ)/2,TX1-TX0+.4,.16,TZ-Z1+.4,{tag:'kerb'})
    for(let i=0;i<13;i++)for(let j=0;j<8;j++)b.box(TX0+1.5+i*3,.09,Z1+1.75+j*3.12,2.94,.05,3.06,tons[(i+j)%2])
    // The way in: red, edged in gold, from the front to the doors.
    b.box(0,.125,16.4,3.3,.03,24.6,pano(0xa8182a,.10));for(const q of [-1,1])b.box(q*1.72,.125,16.4,.12,.04,24.6,OURO)
    // The rail round it: glass, and gold to lean on.
    const corrimao=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/2.6),y=.1;for(let k=0;k<=n;k++){const u=k/n;b.box(x0+(x1-x0)*u,y+.52,z0+(z1-z0)*u,.10,1.04,.10,OURO)}b.beam([x0,y+1.06,z0],[x1,y+1.06,z1],.10,.14,OURO,[0,1,0]);f.beam([x0,y+.30,z0],[x1,y+.30,z1],.03,.03,OURO,[0,1,0]);f.beam([x0,y+.66,z0],[x1,y+.66,z1],.025,.025,OURO,[0,1,0]);const mx=(x0+x1)/2,mz=(z0+z1)/2,deep=x0===x1;o.solid(mx,y+.55,mz,deep?.12:L,1.1,deep?L:.12,{camera:false})}
    corrimao(TX0,TZ,-6.5,TZ);corrimao(6.5,TZ,TX1,TZ);corrimao(TX0,Z1+1,TX0,TZ);corrimao(TX1,Z1+1,TX1,TZ);corrimao(-3.1,TZ,3.1,TZ)
    // Lamps two by two along the way.
    for(const z of [9.4,20.6,26.6])for(const q of [-1,1]){const x=q*2.75;b.rod([x,.1,z],[x,.42,z],.20,MARFIM,12,.16).rod([x,.42,z],[x,3.0,z],.06,OURO,9).rod([x,3.0,z],[x,3.10,z],.16,OURO,12,.24).sphere(x,3.34,z,.25,.27,.25,luzir(0xffe7b0,1),12,8);o.solid(x,1.5,z,.3,3,.3,{r:.15,camera:false});if(z!==20.6||q>0)o.luz(x,3.2,z,8.5,.75)}
    for(const x of [-5,5])mastro(b,s,'flamula',x,.1,28.2,0,{alto:8.2,w:2.7})

    // The flame, in its bowl on three steps, and seats round it.
    {const z=15;for(const [r,h,y] of [[2.5,.22,.1],[2.0,.22,.32],[1.5,.24,.54]])b.rod([0,y,z],[0,y+h,z],r,MARFIM,28);anel(b,0,.34,z,2.5,.04,OURO,28);b.rod([0,.76,z],[0,1.15,z],.42,OURO,16,.55).rod([0,1.15,z],[0,1.5,z],.62,OURO,20,1.05).rod([0,1.46,z],[0,1.49,z],.94,luzir(0xff8a2a,1),18);o.solid(0,.5,z,3.6,.9,3.6,{r:1.8,tag:'kerb',camera:false});o.solid(0,1.1,z,1.7,.8,1.7,{r:.85,camera:false});o.luz(0,2.4,z,13,1.1,0xffa24a)
      const p=o.at(0,z);viva.flama=chama(ctx,p[0],o.Y+1.42,p[1],1.15)
      // Curved benches at the four corners, in stone and red.
      for(let k=0;k<4;k++){const a0=PI/4+k*PI/2;for(let j=-2;j<=2;j++){const a=a0+j*.13,R=4.5,x=R*sin(a),q=z+R*cos(a);b.box(x,.32,q,.62,.44,.66,MARFIM,a).box(x,.57,q,.62,.08,.70,pano(0xb51d2b,.12),a);if(Math.abs(j)<2)f.box(x+.36*sin(a),.80,q+.36*cos(a),.62,.42,.10,madeira(0x7a4a2a),a)}const [x,q]=[4.5*sin(a0),z+4.5*cos(a0)];o.solid(x,.35,q,2.9,.6,.8,{turn:a0,camera:false});for(const j of [-.19,.19])o.assento(4.42*sin(a0+j),.63,z+4.42*cos(a0+j),a0+PI)}}

    // The jet on its pad.
    {const x=11.6,z=18.6,R=6.1;b.rod([x,.1,z],[x,.17,z],R,pedra(0x35313f,.04),44);anel(b,x,.18,z,R-.25,.09,OURO,44,.04);anel(b,x,.18,z,R-1.15,.05,liso(0xfaf6ea,.25),40,.03);for(let k=0;k<16;k++){const a=k*PI/8;f.sphere(x+(R-.1)*sin(a),.22,z+(R-.1)*cos(a),.10,.08,.10,luzir(k%2?0xffcf6a:0x9ae6ff,1),7,5)}
      placa('piso',x,.19,z,.5,7.2,{deitado:true,glow:.12});o.solid(x,.1,z,2*R,.16,2*R,{r:R,tag:'kerb'})
      const yaw=.55;for(const q of [b,f])q.push(x,.17,z,yaw)
      const BR=tinta(0xf6f1e6,.10),V=tinta(0xc21a2c,.12),E=tinta(0x2a2438,.08),N=(a,c,u,h=.10,cor=BR)=>{b.quad(a[0],a[1],a[2],a[3],cor);b.quad(...[a[3],a[2],a[1],a[0]].map(p=>[p[0],p[1]-h,p[2]]),cor)}
      b.sphere(0,1.75,-.3,1.02,.82,4.3,BR,18,12).sphere(0,1.62,2.7,.62,.46,2.3,V,14,9).sphere(0,2.20,1.35,.60,.62,1.55,{color:0x274a6a,kind:'glass',glow:.25},16,10).rod([0,1.55,4.7],[0,1.52,5.6],.10,OURO,8,.02)
      f.box(0,2.60,-.5,.12,.16,3.2,V);for(const q of [-1,1]){
        // Swept wings with gold tips, a tail fin each side, an engine under it.
        const w=(p)=>[q*p[0],p[1],p[2]],a=[w([.8,1.66,1.5]),w([4.9,1.80,-1.9]),w([4.9,1.80,-3.0]),w([.8,1.66,-2.4])];if(q>0)a.reverse();N(a);const t=[w([4.35,1.80,-1.44]),w([4.9,1.82,-1.9]),w([4.9,1.82,-3.0]),w([4.35,1.80,-2.92])].map(p=>[p[0],p[1]+.02,p[2]]);if(q>0)t.reverse();b.quad(...t,OURO)
        const v=[w([.55,2.2,-2.2]),w([1.35,3.7,-3.9]),w([1.35,3.7,-4.7]),w([.55,2.0,-4.2])];b.quad(...v,V).quad(...[...v].reverse(),V)
        b.rod([q*1.25,1.45,-3.7],[q*1.25,1.45,-.8],.42,E,14,.46).rod([q*1.25,1.45,-3.74],[q*1.25,1.45,-3.70],.34,luzir(0x59d6ff,1),14).rod([q*1.25,1.45,-.8],[q*1.25,1.45,-.74],.47,OURO,14);b.beam([q*1.0,1.2,-1.4],[q*1.5,.36,-1.5],.10,.10,PRETO).rod([q*1.4,.30,-1.5],[q*1.66,.30,-1.5],.30,PRETO,12)}
      b.beam([0,1.2,2.6],[0,.30,2.8],.10,.10,PRETO).rod([-.13,.28,2.8],[.13,.28,2.8],.28,PRETO,12);for(let k=0;k<4;k++)f.box(-1.08,.25+k*.32,1.0+k*.02,.5,.05,.34,OURO)
      for(const q of [b,f])q.pop();const c=(u,v)=>[x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw)],g=c(0,-.2),h=c(0,-1.2);o.solid(g[0],1.45,g[1],1.7,1.9,7.6,{turn:yaw});o.solid(h[0],1.72,h[1],9.2,.2,2.4,{turn:yaw,camera:false});const e=c(0,1.35);o.assento(e[0],2.55,e[1],yaw,'sentar','Sentar no jato')}

    // Somewhere to rest: a pergola with sofas, plants and strings of lights.
    {const x=-13.2,z=13.6,W=9.4,D=8.2,P=madeira(0xf4eee2,.10);b.box(x,.13,z,W+.4,.05,D+.4,madeira(0xa9764a,.05));for(let k=0;k<12;k++)f.box(x-W/2+.4+k*W/12,.160,z,.02,.006,D+.3,madeira(0x7a4e2c))
      for(const u of [-1,1])for(const v of [-1,1]){b.box(x+u*W/2,1.75,z+v*D/2,.26,3.3,.26,P).box(x+u*W/2,.25,z+v*D/2,.42,.3,.42,OURO);o.solid(x+u*W/2,1.7,z+v*D/2,.3,3.4,.3,{camera:false})}
      for(const v of [-1,1])b.box(x,3.42,z+v*D/2,W+1.2,.24,.22,P);for(let k=0;k<11;k++)b.box(x-W/2+k*W/10,3.62,z,.12,.16,D+1.4,P)
      for(let k=0;k<4;k++)for(let j=0;j<=12;j++){const u=j/12,xx=x-W/2+W*u,y=3.30-.42*4*u*(1-u)*(k%2?1:.7),zz=z-D/2+(k+.5)*D/4;if(j<12){const v=(j+1)/12;f.rod([xx,y,zz],[x-W/2+W*v,3.30-.42*4*v*(1-v)*(k%2?1:.7),zz],.008,PRETO,4)}if(j%2)f.sphere(xx,y-.07,zz,.06,.075,.06,luzir(0xffdf9a,1),6,5)}
      m.sofa(x-3.3,z,PI/2,3.4,0xa8182a,[0xe0b44a,0xf4efe4]);m.sofa(x,z-2.9,0,3.6,0xa8182a,[0xf4efe4,0xe0b44a]);m.sofa(x,z+2.9,PI,3.6,0xa8182a,[0xe0b44a,0xf4efe4]);m.tapete(x,z,5.0,3.6,0x2a2140,0xe0b44a);m.centro(x,z,1.7,.9);o.luz(x,2.8,z,9,.8,0xffd59a);o.laje([[x-W/2,3.7,z+D/2],[x+W/2,3.7,z+D/2],[x+W/2,3.7,z-D/2],[x-W/2,3.7,z-D/2]])
      for(const [u,v] of [[-4,-3.4],[4,-3.4],[4,3.4],[-4,3.4]])m.planta(x+u,z+v,1.25,0xe0b44a);duas('d',x,3.05,z+D/2+.14,0,2.6)}
    // Trees in pots, flowers along the edges.
    for(const [x,z,q] of [[-18.4,26.6,1.2],[17.4,26.9,1.1],[17.6,9,1.25],[-7.4,26.6,1.0],[7.6,26.6,1.0],[17.5,6.2,1.0]]){b.rod([x,.1,z],[x,.86*q,z],.62*q,MARFIM,16,.78*q).rod([x,.80*q,z],[x,.92*q,z],.84*q,OURO,16);arvoreta(b,x,.8*q,z,1.35*q,{flor:x>0?[0xf2c53d,0xfff0b0]:[0xe2404c,0xf7b3b8]});o.solid(x,.6,z,1.3*q,1.1,1.3*q,{r:.65*q,camera:false})}
    for(const [x,z,w,d] of [[-13,28.1,8,1.0],[12.6,28.1,7.4,1.0],[18.1,16,1.0,8.4],[-19.1,20.6,1.0,6]]){canteiro(b,x,.1,z,w,d,{flores:[0xd8322a,0xf2c53d,0xfff6e4]});o.solid(x,.35,z,w,.5,d,{camera:false})}
    for(const q of [-1,1])for(const [x,z] of [[4.2,8.0]]){vaso(b,q*x,.1,z,1.35);o.solid(q*x,.8,z,.9,1.6,.9,{r:.45,camera:false})}
    // Spyglasses, to look at the city.
    for(const x of [-10.2,9.4]){f.rod([x,.1,27],[x,1.25,27],.05,OURO,8).rod([x,.1,27],[x,.14,27],.26,OURO,12);f.beam([x,1.34,26.6],[x,1.46,27.7],.17,.17,PRETO);f.rod([x,1.46,27.62],[x,1.475,27.76],.12,OURO,12)}
    // The lift's little house, and its two marks: here and in the street.
    {const x=-17.6,z=22.4;b.box(x,1.75,z,2.6,3.3,2.6,MARFIM).box(x,3.5,z,3.0,.24,3.0,RUBI).box(x,3.68,z,2.6,.14,2.6,OURO);b.push(x+1.32,1.5,z,PI/2).box(0,0,0,1.7,2.7,.06,OURO).box(-.41,0,.04,.76,2.55,.04,metal(0xb8863a)).box(.41,0,.04,.76,2.55,.04,metal(0xb8863a)).pop();placa('piso',x+1.37,3.02,z,PI/2,.5,{glow:.5});o.solid(x,1.75,z,2.6,3.4,2.6,{tag:'building',grip:true})
      out.portas.push({x:o.at(x+3,z)[0],y:o.Y+.1,z:o.at(x+3,z)[1],yaw:l.yaw+PI/2,nome:'Descer para a rua',casa:'qg',leva:viva.rua});const q=o.at(x+6.4,z-1.4);viva.topo={x:q[0],y:o.Y+.3,z:q[1],yaw:l.yaw+PI-.5}}

    // --- The palace, outside ------------------------------------------------------
    const W={t:.36,tag:'casa',friso:0xe0b44a,rodape:false}
    b.box(0,.04,(Z0+Z1)/2,2*X+1.6,.12,Z1-Z0+1.6,pedra(0xb9ab95,.04));o.solid(0,.04,(Z0+Z1)/2,2*X+1.6,.16,Z1-Z0+1.6,{tag:'kerb'})
    o.parede(-X,Z1,X,Z1,F,H,[CLARO,MARFIM],[[6.4,8.2,.6,6.2],[16,5.8,0,5.6],[25.6,8.2,.6,6.2]],W)
    o.parede(-X,Z0,X,Z0,F,H,[MARFIM,CLARO],[],W)
    const jan=[[3.4,2.7,1.5,6.2],[8.8,2.7,1.5,6.2],[14.2,2.7,1.5,6.2],[22.6,2.7,1.5,6.2]];o.parede(-X,Z0,-X,Z1,F,H,[MARFIM,CLARO],[[22.6,2.7,1.5,6.2]],W);o.parede(X,Z0,X,Z1,F,H,[CLARO,MARFIM],jan,W)
    // Gold bars in the great windows.
    for(const c of [-9.6,9.6]){for(let k=1;k<5;k++)b.box(c-4.1+k*1.64,3.52,Z1,.08,5.6,.10,OURO);for(const y of [2.4,4.7])b.box(c,y,Z1,8.2,.08,.10,OURO)}
    for(const [q,js] of [[1,jan],[-1,[[22.6,2.7,1.5,6.2]]]])for(const [u] of js)for(const y of [3.1,4.7])b.box(q*X,y,Z0+u,.10,.07,2.7,OURO)
    // Columns, and the long stone over them, with the name.
    for(const x of [-15,-9.6,-4.3,4.3,9.6,15]){const z=6.5;b.rod([x,.12,z],[x,.52,z],.78,MARFIM,20,.72).rod([x,.52,z],[x,.66,z],.70,OURO,20).rod([x,.66,z],[x,7.0,z],.56,MARFIM,20,.47).rod([x,7.0,z],[x,7.2,z],.50,OURO,20,.72).box(x,7.34,z,1.5,.28,1.5,MARFIM);o.solid(x,3.7,z,1.1,7.3,1.1,{r:.55,tag:'casa'});f.rod([x,.18,z+.95],[x,.26,z+.95],.13,luzir(0xffe1a0,1),10)}
    b.box(0,7.86,5.3,2*X+2.2,.78,4.8,MARFIM).box(0,7.58,7.74,2*X+2.3,.12,.10,OURO).box(0,8.16,7.74,2*X+2.3,.14,.12,OURO).box(0,8.35,5.3,2*X+2.6,.18,5.2,OURO);o.solid(0,7.9,5.3,2*X+2.4,.9,4.9,{tag:'building',grip:true})
    b.box(0,9.72,6.9,18.4,2.76,.5,NAVY);for(const y of [8.36,11.08])b.box(0,y,6.9,18.7,.16,.62,OURO);for(const q of [-1,1])b.box(q*9.27,9.72,6.9,.16,2.86,.62,OURO);placa('nome',0,9.72,7.17,0,17.8,{glow:.5});o.solid(0,9.75,6.9,18.6,2.9,.7,{tag:'building',grip:true})
    // The emblem over it, eight metres across, on two feet of gold.
    relevo(b,'nacao',0,15.0,6.9,0,8.4,{glow:.34});for(const q of [-1,1])b.beam([q*1.5,11.1,6.9],[q*.9,12.0,6.9],.24,.24,OURO);o.solid(0,14.9,6.9,5.2,7.4,1.3,{tag:'building',grip:true})
    // The roof: a terrace with its own edge, and the dome.
    const cz=(Z0+Z1)/2;b.box(0,H+F+.28,cz,2*X+.7,.5,Z1-Z0+.7,MARFIM).box(0,H+F+.62,cz,2*X+1.1,.18,Z1-Z0+1.1,OURO).box(0,H+F+.73,cz,2*X-.6,.06,Z1-Z0-.6,pedra(0x4a3f58,.03));o.solid(0,H+F+.4,cz,2*X+.8,.72,Z1-Z0+.8,{tag:'building',grip:true})
    {const y=H+F+.7,R=8.6,h=1.7;b.rod([0,y,cz],[0,y+h,cz],R,MARFIM,40);for(let k=0;k<20;k++){const a=k*PI/10;b.box((R-.02)*sin(a),y+h/2,cz+(R-.02)*cos(a),1.35,1.05,.14,{color:0xffdf9a,kind:'glass',glow:.75},a).box(R*sin(a+PI/20),y+h/2,cz+R*cos(a+PI/20),.34,h,.34,OURO,a+PI/20)}anel(b,0,y+h,cz,R,.16,OURO,40)
      // Its ribs run up to the lantern on top.
      const n=8,q=36,P=(i,j)=>{const a=j/q*2*PI,e=i/n*PI/2*.94,r=R*.985*cos(e);return [r*sin(a),y+h+5.4*sin(e),cz+r*cos(a)]};for(let i=0;i<n;i++)for(let j=0;j<q;j++)b.quad(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),tinta((j%3===1)?0xc72433:0xb51d2b,.14))
      for(let k=0;k<12;k++){const a=k*PI/6,g=i=>{const e=i/n*PI/2*.94,r=R*1.0*cos(e)+.05;return [r*sin(a),y+h+.05+5.44*sin(e),cz+r*cos(a)]};for(let i=0;i<n;i++)b.rod(g(i),g(i+1),.12,OURO,6)}
      const t=y+h+5.3;b.rod([0,t,cz],[0,t+.4,cz],1.1,OURO,20,.9).rod([0,t+.4,cz],[0,t+1.7,cz],.62,luzir(0xfff0c0,1),16).rod([0,t+1.7,cz],[0,t+2.5,cz],.9,RUBI,18,.05).rod([0,t+2.4,cz],[0,t+3.6,cz],.05,OURO,8,.02);for(let k=0;k<6;k++){const a=k*PI/3;b.rod([.8*sin(a),t+.4,cz+.8*cos(a)],[.8*sin(a),t+1.7,cz+.8*cos(a)],.07,OURO,7)}
      for(const [r,a,z] of [[8.3,y+h/2,h],[7.2,y+h+1.6,3.2],[4.6,y+h+3.8,2.4]])o.solid(0,a,cz,2*r,z,2*r,{r,tag:'building',grip:true});const p=o.at(0,cz);viva.facho=facho(ctx,p[0],o.Y+t+1,p[1],0xffc65a,{k:.62})}
    // At the doors: a shield and a lamp on each side.
    for(const q of [-1,1]){relevo(b,'nacao',q*3.55,4.6,Z1+.34,0,1.25,{verso:false,fundo:.08,glow:.3});b.box(q*3.55,2.6,Z1+.32,.16,.7,.30,OURO).sphere(q*3.55,3.05,Z1+.5,.19,.26,.19,luzir(0xffe1a0,1),10,7)}
    o.luz(0,4.6,Z1+2.4,9,.8)

    // --- The hall --------------------------------------------------------------------
    // Its floor, warm stone in a net of gold, and the ceiling in panels of light.
    for(let i=0;i<16;i++)for(let j=0;j<13;j++)b.box(-X+1+i*2,.115,Z0+1+j*2,1.96,.03,1.96,{color:(i+j)%2?0xfaeed8:0xf0dfc2,kind:'ceramic',glow:.20});b.box(0,.11,cz,2*X-.3,.02,Z1-Z0-.3,OURO)
    for(const q of [-1,1])b.box(q*(X-.6),.135,cz,.9,.02,Z1-Z0-.4,pedra(0x33283f,.10));b.box(0,.135,Z0+.6,2*X-.4,.02,.9,pedra(0x33283f,.10))
    b.box(0,.14,-2.3,3.3,.03,12.4,pano(0xa8182a,.16));for(const q of [-1,1])b.box(q*1.72,.14,-2.3,.12,.04,12.4,OURO)
    b.box(0,H+F-.02,cz,2*X-.3,.05,Z1-Z0-.3,tinta(0xffeccb,.44));for(let i=0;i<=8;i++)b.box(-X+i*4,H+F-.14,cz,.22,.22,Z1-Z0-.4,OURO);for(let j=0;j<=6;j++)b.box(0,H+F-.14,Z0+1+j*4,2*X-.4,.22,.22,OURO)
    for(let i=0;i<8;i++)for(let j=0;j<6;j++)if((i+j)%2===0&&!(i>2&&i<5&&j>1&&j<4))f.box(-X+2+i*4,H+F-.06,Z0+3+j*4,2.3,.05,2.3,luzir(0xfff1d2,1))
    // Along the walls: dark wood below, a gold line, pilasters.
    const lambri=(x,z,w,deep)=>{const c=madeira(0x5a2a22,.16);deep?b.box(x,F+.62,z,.10,1.24,w,c).box(x,F+1.28,z,.14,.08,w,OURO):b.box(x,F+.62,z,w,1.24,.10,c).box(x,F+1.28,z,w,.08,.14,OURO)}
    lambri(-X+.24,cz,Z1-Z0-.5,true);lambri(X-.24,cz,Z1-Z0-.5,true);lambri(0,Z0+.24,2*X-.5,false)
    for(const q of [-1,1])for(let j=0;j<5;j++){const z=Z0+.4+j*5.4+(j===4?3.8:0);if(z>Z1-.4)continue;b.box(q*(X-.30),H/2,z,.30,H-.2,.7,tinta(0xfff6e2,.42)).box(q*(X-.32),H-.3,z,.42,.4,.95,OURO).box(q*(X-.32),F+.2,z,.42,.4,.95,OURO)}
    // Two rows of columns hold the nave, banners between them.
    for(const x of [-9.4,9.4])for(const z of [-18.2,-12.8,-7.4,-2.0]){b.rod([x,F,z],[x,F+.34,z],.58,OURO,18,.50).rod([x,F+.34,z],[x,H-.35,z],.40,MARFIM,18,.36).rod([x,H-.35,z],[x,H+F-.1,z],.42,OURO,18,.72);o.solid(x,H/2,z,.8,H,.8,{r:.42,tag:'casa',camera:false})}
    for(const x of [-9.4,9.4])for(const z of [-15.5,-10.1,-4.7]){duas('bandeira',x,H-2.55,z,PI/2,1.75,{glow:.42});b.rod([x,H-.45,z-1.05],[x,H-.45,z+1.05],.045,OURO,7)}
    // The dais, and over it the screen from which they speak.
    degrau(0,F+.15,-19.4,18,.30,4.8,pedra(0x4a2530,.14));degrau(0,F+.45,-20,15.6,.30,3.6,pedra(0x5d2f3a,.14));b.box(0,F+.29,-17.04,18.1,.05,.08,OURO).box(0,F+.59,-18.24,15.7,.05,.08,OURO).box(0,F+.615,-19.6,3.3,.02,2.6,pano(0xa8182a,.18))
    {const y=4.62,w=9.6,h=5.4;b.box(0,y,Z0+.32,w+.7,h+.7,.22,NAVY);for(const q of [-1,1]){b.box(0,y+q*(h/2+.24),Z0+.42,w+.8,.18,.18,OURO).box(q*(w/2+.24),y,Z0+.42,.18,h+.8,.18,OURO)}const p=o.at(0,Z0+.45);tela.poe(p[0],o.Y+y,p[1],l.yaw,w,h,{raio:120})
      for(const q of [-1,1]){placa('bandeira',q*7.35,4.45,Z0+.46,0,2.25,{glow:.45});b.rod([q*7.35-1.25,7.22,Z0+.5],[q*7.35+1.25,7.22,Z0+.5],.05,OURO,7);placa(q<0?'mapa':'dados',q*12.4,4.9,Z0+.40,0,4.4,{glow:.8,h:2.0});b.box(q*12.4,4.9,Z0+.30,4.7,2.3,.14,PRETO);placa(q<0?'dados':'mapa',q*12.4,2.62,Z0+.40,0,4.4,{glow:.8,h:1.9});b.box(q*12.4,2.62,Z0+.30,4.7,2.2,.14,PRETO)}}
    // Desks of buttons at both sides, and who minds them.
    for(const q of [-1,1]){const x=q*5.6,z=-19.3,a=-q*.35,y=F+.6;f.push(x,y,z,a).box(0,.42,0,3.0,.80,.8,madeira(0x4a2230,.14)).box(0,.84,.04,3.1,.06,.94,OURO);for(let k=0;k<3;k++){const u=(k-1)*.98;f.box(u,1.26,-.18,.90,.58,.05,PRETO).box(u,1.26,-.150,.84,.52,.01,luzir([0x1f5f86,0x7a2436,0x1f6a4a][k],.75));for(let i=0;i<5;i++)f.box(u-.3+i*.15,1.08+.05*((i*3+k)%4),-.142,.09,.10+.10*((i*3+k)%4),.004,luzir([0x9ae6ff,0xffcf6a,0x9af0b0][k],.9))}for(let i=0;i<18;i++)f.box(-1.3+i*.153,.885,.18+.13*(i%2),.075,.03,.075,luzir([0xff5a3a,0xffd23a,0x7ff08a,0x59d6ff][i%4],.95));f.pop();o.solid(x,y+.5,z,2.9,1.1,.8,{turn:a,camera:false})
      const cx=x+1.15*sin(a),cz2=z+1.15*cos(a);f.push(cx,y,cz2,a+PI).box(0,.46,0,.58,.12,.54,pano(0xa8182a,.16)).box(0,1.0,-.27,.56,.95,.10,pano(0xa8182a,.16)).box(0,1.50,-.27,.60,.06,.13,OURO).rod([0,0,0],[0,.42,0],.05,OURO,8).rod([0,0,0],[0,.04,0],.30,OURO,14).pop();o.assento(cx-.08*sin(a),y+.53,cz2-.08*cos(a),a+PI,'sentar','Vigiar a cidade')}

    // The round table, eight chairs, and what floats over it (game/alianca).
    {const z=-8.6,R=2.45;b.rod([0,.13,z],[0,.15,z],5.1,pano(0x2a2140,.16),44).rod([0,.15,z],[0,.16,z],4.85,OURO,44).rod([0,.16,z],[0,.17,z],4.72,pano(0x8f1525,.18),44);b.rod([0,F,z],[0,F+.12,z],1.15,OURO,24).rod([0,F+.12,z],[0,F+.70,z],.62,madeira(0x4a2230,.12),20,1.0).rod([0,F+.70,z],[0,F+.82,z],R,madeira(0x5d2a22,.16),40).rod([0,F+.82,z],[0,F+.835,z],R-.34,NAVY,36).rod([0,F+.835,z],[0,F+.85,z],1.02,luzir(0x59d6ff,.9),28);anel(b,0,F+.80,z,R,.06,OURO,40);anel(f,0,F+.85,z,1.12,.03,OURO,28);o.solid(0,F+.42,z,2*R,.86,2*R,{r:R,camera:false})
      for(let k=0;k<8;k++){const a=k*PI/4+PI/8,x=3.55*sin(a),q=z+3.55*cos(a);f.push(x,F,q,a+PI).box(0,.45,0,.66,.12,.62,pano(0xb51d2b,.18)).box(0,1.08,-.31,.66,1.20,.10,pano(0xb51d2b,.18)).box(0,1.08,-.37,.76,1.34,.06,madeira(0x5a2a22,.14)).box(0,1.78,-.35,.80,.10,.12,OURO);for(const i of [-1,1])f.box(i*.34,.70,-.02,.08,.06,.56,OURO).box(i*.34,.55,.22,.06,.32,.06,OURO).box(i*.27,.20,.24,.07,.42,.07,OURO).box(i*.27,.20,-.26,.07,.42,.07,OURO);f.pop();o.assento(x-.03*sin(a),F+.52,q-.03*cos(a),a+PI,'sentar','Sentar no conselho');o.solid(x+.2*sin(a),F+.5,q+.2*cos(a),.6,1,.3,{turn:a,camera:false})
        f.push(2.02*sin(a),F+.84,z+2.02*cos(a),a+PI).box(0,.01,0,.34,.02,.24,luzir(0x9ae6ff,.7)).pop()}
      const p=o.at(0,z);viva.mesa={x:p[0],y:o.Y+F+.9,z:p[1]}
      // The great ring of lamps over it.
      const y=H-1.5;for(const [r,h] of [[2.9,0],[1.8,.42]]){anel(b,0,y+h,z,r,.08,OURO,36,.16);for(let k=0;k<(r>2?16:10);k++){const a=k/(r>2?16:10)*2*PI;f.rod([r*sin(a),y+h+.10,z+r*cos(a)],[r*sin(a),y+h+.36,z+r*cos(a)],.06,luzir(0xfff0c8,1),7,.045)}}for(let k=0;k<4;k++){const a=k*PI/2+.4;f.rod([2.9*sin(a),y,z+2.9*cos(a)],[.25*sin(a),H+F-.1,z+.25*cos(a)],.018,OURO,5)}o.luz(0,y-.4,z,11,1.0)}

    computador({o,f,x:4.6,y:F,z:-14.2,yaw:-.62,liso,luzir})

    // Hall of heroes: their pictures on the left wall, what they brought back.
    HEROIS.forEach(([q],i)=>{const z=-20.3+i*1.98,x=-X+.40;b.box(x-.03,3.45,z,.08,2.08,1.62,OURO);placa('heroi-'+q,x+.03,3.45,z,PI/2,1.44,{glow:.42});f.box(x+.22,4.66,z,.34,.05,.9,OURO).box(x+.26,4.62,z,.22,.03,.8,luzir(0xfff0c8,1))});placa('a',-X+.42,5.5,-14.36,PI/2,3.9,{glow:.5});o.luz(-X+2.2,4.4,-17,7.5,.6);o.luz(-X+2.2,4.4,-11,7.5,.6)
    {const q=[(z,y)=>{for(let k=0;k<7;k++){const a=k*.9;f.beam([-13.7+.10*cos(a),y,z+.10*sin(a)],[-13.7+(.10+.12*(k%3))*cos(a),y+.42+.18*((k*5)%4)/3,z+(.10+.12*(k%3))*sin(a)],.12,.12,luzir(k%2?0xff5fb4:0xc9308a,.7))}},(z,y)=>{f.rod([-13.76,y+.36,z],[-13.6,y+.36,z],.34,PRETO,18).rod([-13.78,y+.36,z],[-13.58,y+.36,z],.17,metal(0xb9bec4),12)},(z,y)=>{f.sphere(-13.7,y+.34,z,.32,.31,.32,tinta(0x5f9a34,.12),14,10);for(let k=0;k<14;k++){const v=1-2*(k+.5)/14,a=k*2.4,r=Math.sqrt(1-v*v);f.rod([-13.7+.30*r*cos(a),y+.34+.30*v,z+.30*r*sin(a)],[-13.7+.45*r*cos(a),y+.34+.45*v,z+.45*r*sin(a)],.035,tinta(0xf0dc9a,.2),5,.004)}},(z,y)=>{f.sphere(-13.7,y+.30,z,.38,.28,.38,tinta(0xd8261c,.16),16,9).box(-13.7,y+.52,z,.8,.05,.03,madeira(0xc99a5a)).rod([-13.7,y+.40,z],[-13.7,y+.45,z],.30,tinta(0xffe08a,.3),14)}]
      ;[-19.2,-15.9,-12.6,-9.3].forEach((z,i)=>{const x=-13.7;b.rod([x,F,z],[x,F+.14,z],.62,OURO,18).rod([x,F+.14,z],[x,F+.92,z],.46,MARFIM,18,.42).rod([x,F+.92,z],[x,F+1.0,z],.56,OURO,18);q[i](z,F+1.02);for(let k=0;k<4;k++){const a=k*PI/2+PI/4;f.box(x+.5*cos(a),F+1.55,z+.5*sin(a),.03,1.1,.03,OURO)}f.box(x,F+2.12,z,.78,.05,.78,OURO).box(x,F+2.08,z,.5,.03,.5,luzir(0xfff4d8,1));o.solid(x,1.1,z,1.0,2.1,1.0,{r:.5,camera:false})})}
    // Sofas by the window on the left.
    m.tapete(-12.6,-1.2,5.0,6.4,0x8f1525,0xe0b44a);m.sofa(-14.75,-2.0,PI/2,3.0,0x2a2140,[0xe0b44a,0xb51d2b]);m.sofa(-12.4,2.55,PI,3.2,0x2a2140,[0xb51d2b,0xe0b44a]);m.centro(-12.5,-.9,.9,1.6);m.planta(-14.9,2.9,1.5,0xe0b44a);m.planta(-10.5,3.0,1.2,0xb51d2b);m.estante(-14.95,-5.6,PI/2,2.4,2.2);o.luz(-12.6,3.2,-.8,8,.7)
    // The snack bar on the right: a counter, stools, and something good on it.
    {const x=12.9,z=-1.4,L=6.4;b.box(x,.62,z,.8,1.0,L,madeira(0x8f1525,.14)).box(x,1.15,z,.98,.07,L+.16,pedra(0xf4efe4,.14)).box(x-.42,.62,z,.04,.8,L-.2,OURO);for(let k=0;k<6;k++)f.box(x-.45,.62,z-L/2+.6+k*1.04,.03,.62,.80,madeira(0x5a1420,.14));o.solid(x,.7,z,.9,1.2,L,{camera:false});for(let k=0;k<5;k++)m.banqueta(x-1.15,z-2.4+k*1.2,PI/2)
      const y=1.19,bolo=(z,c,d)=>{f.rod([x,y,z],[x,y+.12,z],.06,OURO,8).rod([x,y+.12,z],[x,y+.14,z],.30,liso(0xffffff,.25),20).rod([x,y+.14,z],[x,y+.30,z],.23,liso(c,.2),20).rod([x,y+.30,z],[x,y+.33,z],.24,liso(d,.25),20);for(let i=0;i<7;i++)f.sphere(x+.17*cos(i*.9),y+.35,z+.17*sin(i*.9),.035,.035,.035,liso(0xd8322a,.35),6,5)};bolo(z-2.3,0x7a4a2a,0xfff0d8);bolo(z-1.3,0xffd98a,0xf59ab8);for(let k=0;k<6;k++){f.rod([x-.12+.12*(k%2),y,z+.05+.16*k],[x-.12+.12*(k%2),y+.20,z+.05+.16*k],.05,liso([0xff8a2a,0xe2404c,0x7fd05a][k%3],.35),9,.062);f.rod([x-.10+.12*(k%2),y+.16,z+.06+.16*k],[x-.07+.12*(k%2),y+.30,z+.08+.16*k],.007,liso(0xffffff,.3),4)}
      // Popcorn, in its glass machine; the shelves and the cold drinks behind.
      f.box(x,y+.10,z+2.2,.62,.20,.62,RUBI).box(x,y+.80,z+2.2,.66,.12,.66,RUBI).box(x,y+.90,z+2.2,.40,.08,.40,OURO);for(const [i,j] of [[-1,-1],[-1,1],[1,-1],[1,1]])f.box(x+i*.29,y+.48,z+2.2+j*.29,.04,.6,.04,OURO);for(let k=0;k<34;k++){const a=k*2.4,r=.23*Math.sqrt(k/34);f.sphere(x+r*cos(a),y+.27+.12*(1-r/.23)+.03*(k%3),z+2.2+r*sin(a),.05,.045,.05,liso(k%4?0xfff3c8:0xffe08a,.35),5,4)}f.box(x,y+.72,z+2.2,.3,.03,.3,luzir(0xffd98a,1))
      const wx=X-.55;for(let j=0;j<3;j++){b.box(wx,1.75+j*.72,-1.0,.44,.06,2.3,madeira(0x7a3a2a,.14));for(let k=0;k<9;k++)f.rod([wx-.04,1.79+j*.72,-2.0+k*.25],[wx-.04,2.12+j*.72,-2.0+k*.25],.075,liso([0xd8322a,0x1f6fe0,0xf2c53d,0x2fa85a,0xff8a2a][(k+j*2)%5],.3),9,.05)}
      b.box(wx-.05,1.15,2.2,.8,2.1,1.5,liso(0xc21a2c,.18)).box(wx-.47,1.25,2.2,.03,1.6,1.2,luzir(0xdff4ff,.7));for(let j=0;j<4;j++)for(let i=0;i<5;i++)f.rod([wx-.5,.62+j*.38,1.72+i*.24],[wx-.5,.84+j*.38,1.72+i*.24],.065,liso([0xffcf2e,0x1f6fe0,0x2fa85a,0xff8a2a][(i+j)%4],.35),8);o.solid(wx,1.1,2.2,.9,2.2,1.5,{camera:false});placa('b',X-.42,5.2,-1.2,-PI/2,3.3,{glow:.5});o.luz(12.2,3.4,-1.2,8,.8)}
    // Where they train: mats, two bags, weights and a target that swings.
    {const x=12.9,z=-14.4;b.box(x,F+.05,z,5.0,.10,10.6,pano(0x24406e,.16)).box(x,F+.055,z,4.4,.105,10.0,pano(0x2f5a9a,.18));for(let k=0;k<4;k++)f.box(x,F+.112,z-3.9+k*2.6,4.4,.004,.05,liso(0xffffff,.3));anel(f,x,F+.115,z+1.2,1.5,.05,liso(0xf2c53d,.35),28,.004);o.solid(x,F+.04,z,5,.12,10.6,{tag:'kerb'})
      for(const q of [z-3.2,z-.6]){f.rod([x+.9,H-.3,q],[x+.9,3.0,q],.02,PRETO,5).rod([x+.9,1.0,q],[x+.9,2.7,q],.30,pano(0xb51d2b,.2),16).sphere(x+.9,1.0,q,.30,.16,.30,pano(0xb51d2b,.2),14,8).rod([x+.9,2.7,q],[x+.9,2.86,q],.30,PRETO,14,.10).rod([x+.9,1.75,q],[x+.9,2.0,q],.306,liso(0xf4efe4,.25),16);o.solid(x+.9,1.8,q,.6,2.0,.6,{r:.3,camera:false})}
      f.push(x+2.1,F,z+3.6,-PI/2).box(0,.42,0,2.6,.06,.4,PRETO).box(0,.92,-.06,2.6,.06,.4,PRETO);for(const i of [-1,1])f.box(i*1.25,.5,0,.08,1.0,.5,PRETO);for(let j=0;j<2;j++)for(let i=0;i<5;i++){const u=-1.0+i*.5,y=.55+j*.5,r=.11+.012*i;for(const k of [-1,1])f.rod([u,y,k*.17],[u,y,k*.30],r,liso([0xc21a2c,0x2a2438][j],.2),12);f.rod([u,y,-.18],[u,y,.18],.03,metal(0xc8ccd2),6)}f.pop();o.solid(x+2.1,.6,z+3.6,.6,1.1,2.7,{camera:false})
      for(const [r,c] of [[.75,0xf4efe4],[.58,0xd8322a],[.40,0xf4efe4],[.22,0xd8322a]])f.rod([X-.46-.01*(1-r),3.4,z-.2],[X-.50-.03*(1-r),3.4,z-.2],r,liso(c,.35),26);placa('c',X-.42,5.4,z+.9,-PI/2,3.3,{glow:.5});o.luz(x,4.6,z+2,8,.65);o.luz(x,4.6,z-3,8,.6)}
    for(const [x,z] of [[-10.6,-20.6],[10.6,-20.6]]){vaso(b,x,F,z,1.3,{forma:'bola'});o.solid(x,.8,z,.9,1.6,.9,{r:.45,camera:false})}
    o.luz(0,3.6,-18,9,.9,0xffe2b8)
    s.pop();o.end()
    out.comodos.push({x:l.x,z:l.z,yaw:l.yaw,w:2*X-.4,d:Z1-Z0-.3,cz,y0:o.Y-.6,y1:o.Y+H,zoom:4.3,qg:'nacao'})
    // Where their leaders stand, where the city is defended, and the way in.
    const lugar=(x,y,z,yaw)=>{const p=o.at(x,z);return {x:p[0],y:o.Y+y,z:p[1],yaw:l.yaw+yaw}}
    viva.lugares={lider:lugar(0,F+.6,-18.75,0),vice:lugar(2.1,F+.6,-19.0,-.25),porta:lugar(0,.1,9.5,PI),salao:lugar(0,F,-13.4,PI),terraco:lugar(0,.1,21.5,0),liderFora:lugar(-1.2,.1,7.9,0),viceFora:lugar(1.4,.1,7.9,0),centro:lugar(0,.1,17.2,0),computador:lugar(4.6,F,-14.2,-.62)}
    return o
  }
}
