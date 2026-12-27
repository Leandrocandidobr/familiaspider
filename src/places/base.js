// The family's secret base, the same in every city, on a roof of each:
// the table with the city in lights, their suits in tubes, the wall of
// screens, a sofa and something cold to drink. `letreiro(x, y, z, yaw, w)`
// paints its name over the door.
import {comum} from './lojas.js'

const F=.12
export function base(kit,letreiro){
  const {obra,mobilia,tinta,pano,metal,out}=kit,{liso,luzir,pedra}=comum(kit)
  return l=>{
    const o=obra(l),{b,fino:f}=o,X=l.w/2-.2,Z=l.d/2-.2,H=3.7,m=mobilia(o,F),A=tinta(0x1d3f78,.04),D=tinta(0xdfe8f6,.46);o.begin()
    const n=6;for(let i=0;i<2*n;i++)for(let j=0;j<10;j++)b.box(-X+(i+.5)*X/n,.11,-Z+(j+.5)*Z/5,X/n-.02,.02,Z/5-.02,{color:(i+j)%2?0x9aa6ba:0x8995aa,kind:'stone',glow:.08});b.box(0,.05,0,2*X+.4,.10,2*Z+.4,pedra(0x6a7080));o.solid(0,.05,0,2*X+.4,.14,2*Z+.4,{tag:'kerb'})
    // Glass to the street, a wide door on the front, solid behind.
    const W={t:.22,tag:'casa',friso:0xf2c21f};o.parede(-X,Z,X,Z,F,H,[D,A],[[X*.42,2.9,.75,2.9],[X,2.2,0,2.7],[X*1.58,2.9,.75,2.9]],W);o.parede(-X,-Z,X,-Z,F,H,[A,D],[],W);o.parede(-X,-Z,-X,Z,F,H,[A,D],[[Z*1.0,3.4,.75,2.9]],W);o.parede(X,-Z,X,Z,F,H,[D,A],[[Z*1.0,3.4,.75,2.9]],W)
    b.box(0,H+F,0,2*X,.04,2*Z,tinta(0xf4f6fa,.46)).box(0,H+F+.2,0,2*X+.7,.36,2*Z+.7,tinta(0xe9edf4)).box(0,H+F+.42,0,2*X+.75,.10,2*Z+.75,tinta(0xf2c21f));o.solid(0,H+F+.25,0,2*X+.7,.46,2*Z+.7,{tag:'building',grip:true})
    // A dish on top, and the light that calls everyone.
    b.rod([3.8,H+.5,-2.6],[3.8,H+1.9,-2.6],.08,metal(0x9aa0a6),10);f.push(3.8,H+2.0,-2.6,.6);for(let k=0;k<14;k++){const a=k*.4488,c=(k+1)*.4488,R=.85;f.tri([0,0,0],[R*Math.cos(a),R*Math.sin(a),.35],[R*Math.cos(c),R*Math.sin(c),.35],liso(0xf4f6fa,.1)).tri([0,0,0],[R*Math.cos(c),R*Math.sin(c),.35],[R*Math.cos(a),R*Math.sin(a),.35],liso(0xd6dce6,.1))}f.pop();b.rod([-3.8,H+.5,-2.4],[-3.8,H+1.3,-2.4],.45,metal(0x2a3550),18,.55).rod([-3.8,H+1.3,-2.4],[-3.8,H+1.34,-2.4],.52,luzir(0xfff0b0,1),18)
    o.end();{const q=o.at(0,Z+.24);letreiro(q[0],o.Y+3.5,q[1],l.yaw,3.6)}o.begin()
    // The table of plans: the island in lights.
    b.rod([0,F,-.6],[0,F+.7,-.6],.55,metal(0x2a3550),20,.9).rod([0,F+.7,-.6],[0,F+.82,-.6],1.35,metal(0x3a4a70),30).rod([0,F+.82,-.6],[0,F+.84,-.6],1.25,luzir(0x12305f,.4),30);o.solid(0,.6,-.6,2.2,1,2.2,{camera:false})
    for(let k=0;k<46;k++){const u=(k*.618)%1*2-1,v=(k*.414)%1*2-1;if(u*u*3.2+v*v>1)continue;const h=.06+.26*((k*.37)%1)*(1-Math.abs(v)*.6);f.box(u*1.05,F+.84+h/2,-.6+v*1.05,.085,h,.085,luzir([0x4fc0ff,0x7fe0ff,0x2f8fe0][k%3],.7))}for(const [x,z,c] of [[.1,-.9,0xff5a3a],[-.15,-.2,0xffd23a],[.3,.05,0x7ff08a]])f.rod([x,F+1.15,z],[x,F+1.55,z],.01,luzir(c),5).sphere(x,F+1.6,z,.06,.06,.06,luzir(c,1),10,7)
    for(const a of [-.9,.9,Math.PI])m.banqueta(1.95*Math.sin(a),-.6-1.95*Math.cos(a)*(a===Math.PI?1:-1)*-1,a)
    // Five suits in lit tubes along the back.
    const trajes=[[0xc4262b,0x1f4fa0,.62],[0xf4f1e8,0xe86fa0,.95],[0x1b1c22,0xc4262b,1.02],[0x24262c,0x9be02f,.85],[0xf4f1e8,0xff8a1f,1]]
    trajes.forEach(([c,c2,s],i)=>{const x=-4.9+i*2.45,z=-Z+.75;b.rod([x,F,z],[x,F+.18,z],.62,metal(0x2a3550),22).rod([x,F+.18,z],[x,F+.2,z],.54,luzir(0xbfe8ff,1),22).rod([x,H-.1,z],[x,H+F,z],.62,metal(0x2a3550),22);for(let k=0;k<8;k++)f.rod([x+.56*Math.cos(k*.785+.39),F+.2,z+.56*Math.sin(k*.785+.39)],[x+.56*Math.cos(k*.785+.39),H-.1,z+.56*Math.sin(k*.785+.39)],.018,luzir(0x9fdcff,.8),6);for(const y of [1.0,1.9,2.8])for(let k=0;k<20;k++){const a=k*.314,c=a+.314;f.rod([x+.56*Math.cos(a),F+y,z+.56*Math.sin(a)],[x+.56*Math.cos(c),F+y,z+.56*Math.sin(c)],.010,luzir(0x9fdcff,.8),5)}f.box(x,1.95,-Z+.13,1.2,3.3,.02,luzir(0x2f6fb0,.55));o.solid(x,1.6,z,1,3,1,{camera:false})
      const p=pano(c,.18),q=pano(c2,.18),y=F+.22;f.push(x,y,z,0);for(const k of [-1,1]){f.rod([k*.10*s,0,.02],[k*.10*s,.10*s,.02],.075*s,q,10).rod([k*.10*s,.1*s,0],[k*.09*s,.80*s,0],.065*s,p,10,.085*s).rod([k*.21*s,1.30*s,0],[k*.30*s,.82*s,.02],.055*s,p,10,.045*s).sphere(k*.30*s,.76*s,.02,.055*s,.07*s,.055*s,q,9,7)}f.rod([0,.78*s,0],[0,1.02*s,0],.145*s,p,14,.13*s).rod([0,1.02*s,0],[0,1.36*s,0],.13*s,p,14,.20*s).box(0,.80*s,0,.30*s,.05*s,.24*s,q).sphere(0,1.14*s,.15*s,.075*s,.075*s,.03*s,q,10,7).rod([0,1.36*s,0],[0,1.44*s,0],.06*s,p,10).pop()})
    // Screens on the left: what the city is up to; the big chair.
    f.push(-X+.35,F,-.4,Math.PI/2).box(0,.72,.1,4.6,.08,.75,metal(0x2a3550)).box(0,.36,.1,4.4,.7,.5,metal(0x1d2538));for(let i=0;i<5;i++)for(let j=0;j<2;j++){const x=-1.8+i*.9,y=1.35+j*.62;f.box(x,y,-.1,.84,.56,.05,metal(0x14161c)).box(x,y,-.07,.78,.50,.01,luzir([0x173a70,0x1f5a4a,0x5a1f2a,0x3a2a6a,0x6a4a1f][(i+j*2)%5],.7));for(let k=0;k<5;k++)f.box(x-.3+k*.15,y-.2+.05*((k*3+i)%4),-.062,.1,.1+.09*((k*3+i)%4),.004,luzir([0x6fd0ff,0x7ff0a0,0xff8a7a,0xffd23a][(i+j)%4],.8))}for(let k=0;k<22;k++)f.box(-2+k*.19,.77,.22+.12*(k%2),.06,.02,.06,luzir([0xff5a3a,0xffd23a,0x7ff08a,0x5fc0ff][k%4],.9));f.pop();o.solid(-X+.4,.6,-.4,.9,1.2,4.6,{camera:false})
    for(const z of [-1.5,.8]){f.push(-X+1.75,F,z,-Math.PI/2).box(0,.48,0,.60,.12,.56,pano(0x1f6fe0,.12)).box(0,1.0,-.28,.58,.95,.10,pano(0x1f6fe0,.12)).rod([0,0,0],[0,.45,0],.05,metal(0x9aa0a6),8).rod([0,0,0],[0,.04,0],.32,metal(0x2a3550),16).pop();o.assento(-X+1.70,F+.55,z,-Math.PI/2,'sentar','Vigiar a cidade')}
    // Rest on the right: the sofa, the family on the wall, snacks.
    m.sofa(X-.75,2.2,-Math.PI/2,2.6,0x1d3f78,[0xf2c21f,0xd8322a]);m.tapete(4.1,2.0,2.0,2.6,0x1d3f78,0xf2c21f);m.planta(5.5,4.4,1.2,0xf2c21f);m.planta(-5.6,4.4,1.2,0xd8322a)
    f.box(X-.5,1.0,-3.0,.8,1.9,.8,liso(0xd8322a,.14)).box(X-.92,1.15,-3.0,.02,1.3,.6,luzir(0xdff4ff,.6));for(let j=0;j<4;j++)for(let i=0;i<3;i++)f.rod([X-.94,.62+j*.3,-3.2+i*.2],[X-.94,.80+j*.3,-3.2+i*.2],.06,liso([0xffcf2e,0x1f6fe0,0x2fa85a][(i+j)%3],.3),8);o.solid(X-.5,1,-3,.8,1.9,.8,{camera:false})
    {const p=o.at(-3.7,-Z+.13);m.astro(0,3.2,-Z+.13,0,.34,0xf2c21f)}
    for(const x of [-3.6,0,3.6])m.plafon(x,.4,H+F,.8)
    o.end();out.comodos.push({x:l.x,z:l.z,yaw:l.yaw,w:2*X,d:2*Z,y0:o.Y-.6,y1:o.Y+H})
    return {o,porta:o.porta(0,.14,Z+1.3,{nome:'Base da família',casa:'familia',feixe:true}),X,Z}
  }
}
