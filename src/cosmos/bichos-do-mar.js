// Who lives under water, in the words of bichario.js: the small fish, the
// turtle, the dolphin, the jellyfish; and those who bite. They swim about the
// middle of themselves, look to +z, and are so many metres large.
import {obra,nascem,olhos,BOLA,BOLINHA,CONE,CONE5,CORPO} from './bichario.js'
import {dado} from './ruido.js'

const {sin,cos,abs,min,max,sqrt,PI,hypot,floor}=Math,TAU=PI*2,T_=13,L_=41,k01=x=>max(0,min(1,x))
// How a fish bends: not at all at the head, more and more to the tail (`z0`
// where it begins, `z1` its end), so many metres to each side.
const onda=(z0,z1,amp,fase=2.6)=>(u,v,q)=>{const t=k01((z0-q[2])/(z0-z1));return [7,t*fase,0,t*t*amp+.0001]}
// A fin that stands up or hangs down: from z0 to z1, h high, leaning back.
const barbatana=(o,z0,z1,y0,h,recua,cor,osso,{x=0,nu=6,nv=4,fim=.12}={})=>o.folha((u,v)=>[x,y0(z0+(z1-z0)*v)+h*u,z0+(z1-z0)*(v*(1-u*(1-fim))+u*(1-fim)*.5)-recua*u*u],{nu,nv,cor,osso,meio:[-1,0]})
// The tail: two lobes, up and down, from their root at z to L behind it.
const cauda=(o,z,L,A,cor,osso,{nu=7,nv=5}={})=>{for(const s of [-1,1])o.folha((u,v)=>[0,s*(.012+u*A),z+.02-L*(u**1.25*.66*(1-v)+(.52+.48*u**1.6)*v)],{nu,nv,cor,osso,meio:[-1,0]})}

nascem({
  // One of a crowd, in two colours with a band of white.
  peixinho(){
    const o=obra(),w=onda(.06,-.36,.055);o.pele([[-.30,.0,.010,.030],[-.22,.0,.026,.050],[-.06,.0,.058,.125],[.10,.0,.066,.140],[.22,-.004,.050,.098],[.30,-.012,.022,.040],[.32,-.012,.006,.012]],{nu:9,nv:13,cor:(u,v)=>v>.60&&v<.70||v>.30&&v<.37?[0xffffff,0]:v<.14?[0x2a2438,0]:[0xffffff,T_],osso:w})
    cauda(o,-.27,.16,.13,(u,v)=>u>.82?[0x2a2438,0]:[0xffffff,T_],w,{nu:5,nv:3});barbatana(o,.12,-.16,z=>.125-.9*z*z,.085,.05,[0xffffff,T_],w,{nu:4,nv:4,fim:.4});barbatana(o,.02,-.16,z=>-.115+.9*z*z,-.065,.04,[0xffffff,T_],w,{nu:3,nv:3,fim:.4})
    olhos(o,.046,.028,.20,.024,CORPO);for(const s of [-1,1])o.folha((u,v)=>[s*(.058+.085*u),-.02-.05*u,.09-.10*u+(v-.5)*.075*(1-.3*u)],{nu:3,nv:2,cor:[0xffffff,T_],osso:u=>[2,.055,-.02,u]});return o
  },
  // Tall and thin, with a long fin: it goes by itself, or in twos.
  bandeira(){
    const o=obra(),w=onda(.05,-.34,.05);o.pele([[-.28,.0,.008,.030],[-.20,.0,.022,.070],[-.04,.0,.040,.215],[.10,.0,.044,.205],[.22,-.01,.034,.105],[.32,-.035,.016,.030],[.36,-.04,.006,.010]],{nu:9,nv:14,cor:(u,v)=>(v>.24&&v<.38)||(v>.66&&v<.78)?[0x1f1c2e,0]:v>.38&&v<.66?[0xffffff,T_]:[0xfff6dc,0],osso:w})
    cauda(o,-.25,.12,.10,[0xffffff,T_],w,{nu:4,nv:3});o.folha((u,v)=>[0,.17+.52*u**.9,.06-.36*u*u-(1-v)*.16*(1-u)],{nu:7,nv:2,cor:(u)=>u>.55?[0xffffff,0]:[0xfff6dc,0],osso:w,meio:[-1,0]});barbatana(o,.0,-.18,()=>-.16,-.12,.10,[0x1f1c2e,0],w,{nu:3,nv:3,fim:.2});olhos(o,.030,.03,.215,.024,CORPO);return o
  },
  // An old one: nothing makes it hurry.
  tartaruga(){
    const o=obra(),r=(u,v)=>{const a=u*TAU,p=v*7.5,q=floor(p),x=abs(((u*9+(q%2)*.5)%1)-.5),y=abs(p-q-.5);return abs(u-.5)<.20?[0xf2dfa8,0]:x>.40||y>.38?[0xf4dc9c,0]:(floor(u*9+(q%2)*.5)+q)%2?[0xa86a34,0]:[0x855028,0]}
    o.pele([[-.56,.02,.05,.03],[-.50,.04,.20,.10],[-.28,.09,.40,.20],[.02,.12,.46,.235],[.28,.09,.38,.19],[.44,.05,.22,.10],[.50,.04,.10,.05]],{nu:36,nv:30,p:.92,cor:r});const c=[4,.05,.42,.35]
    o.pele([[.40,.05,.09,.075],[.54,.075,.085,.075],[.68,.10,.105,.095],[.80,.09,.085,.075],[.87,.06,.035,.035]],{nu:11,nv:10,cor:(u,v)=>abs(u-.5)<.2?[0xf2dfa8,0]:v>.35&&((floor(u*8)+floor(v*9))%2)?[0xa8bc8c,T_]:[0xffffff,T_],osso:c});olhos(o,.084,.125,.755,.026,c)
    for(const s of [-1,1]){
      o.folha((u,v)=>{const w=.155*(1-.55*u)*sqrt(max(.05,1-u**5));return [s*(.30+.66*u),.03-.05*u+.05*sin(u*PI),.27-.46*u*u+(v-.5)*2*w]},{nu:9,nv:4,cor:(u,v)=>((floor(u*7)+floor(v*4))%2)?[0xa8bc8c,T_]:[0xffffff,T_],osso:u=>[2,.30,.03,.15+.85*u]})
      o.folha((u,v)=>[s*(.24+.24*u),.01-.02*u,-.44-.22*u+(v-.5)*.20*(1-.4*u)],{nu:5,nv:3,cor:[0xc4deb0,T_],osso:u=>[2,.24,.01,-.6*u]})
    }
    o.poe(CONE5,[0,.02,-.52],[.035,.14,.02],[0xc4deb0,T_],CORPO,[-PI/2,0,0]);return o
  },
  golfinho(){
    const o=obra(),w=(u,v,q)=>[6,0,0,k01((.5-q[2])/1.9)];o.pele([[-1.12,.0,.030,.045],[-.98,.0,.055,.085],[-.60,.02,.150,.185],[-.10,.04,.245,.270],[.36,.04,.250,.265],[.70,.05,.205,.215],[.92,.055,.150,.155],[1.02,.02,.078,.070],[1.20,-.01,.050,.042],[1.29,-.012,.018,.018]],{nu:16,nv:28,cor:(u,v)=>{const b=abs(u-.5);return b<.13+.05*sin(v*9)?[0xffffff,0]:b<.21+.05*sin(v*9)?[0xd6e4ee,T_]:v>.90?[0xb8c8d8,T_]:[0xffffff,T_]},osso:w})
    barbatana(o,.14,-.26,z=>.29,.24,.20,[0xffffff,T_],w,{nu:6,nv:4,fim:.1});for(const s of [-1,1]){
      o.folha((u,v)=>[s*(.21+.32*u),-.10-.17*u,.42-.30*u*u+(v-.5)*.20*(1-.65*u)],{nu:6,nv:3,cor:[0xd6e4ee,T_],osso:u=>[2,.21,-.10,.6*u]});o.folha((u,v)=>[s*u*.36,.0+.02*u,-1.08-.20*u**1.3+(v-.5)*(.24*(1-u*.85))+.05*sin(u*PI)],{nu:6,nv:3,cor:[0xc4d4e2,T_],osso:w});o.poe(BOLINHA,[s*.172,.095,.86],[.026,.036,.036],[0x17131f,60]);o.poe(BOLINHA,[s*.188,.108,.878],.011,[0xffffff,255])
    }
    return o
  },
  // It shuts, and opens, and goes up; alight all through.
  aguaviva(){
    const o=obra(),S=(u,v,q)=>[8,0,0,k01(.9-q[1]*1.1)];o.pele([[0,.40,.02,.02],[0,.385,.17,.17],[0,.30,.32,.32],[0,.16,.41,.41],[0,.02,.44,.44],[0,-.05,.41,.41]],{nu:16,nv:14,p:1,cor:(u,v)=>v>.93?[0xffffff,255]:(floor(u*16)%2&&v>.15)?[0xd8ccff,L_]:[0xffffff,L_],osso:S})
    const r=dado(8);for(let i=0;i<12;i++){const a=i/12*TAU,R=i%2?.36:.20,L=i%2?.95+.5*r():.75+.3*r(),f=r()*6;o.pele([[R,-.02,.020,.020],[R*1.02,-.02-L*.33,.016,.016],[R*.96,-.02-L*.66,.012,.012],[R,-.02-L,.004,.004]],{nu:4,nv:8,vira:a,cor:(u,v)=>v>.8?[0xffffff,255]:[0xffffff,L_],osso:(u,v)=>[9,f+v*2.4,0,v*v*.20+.0001]})}
    for(let i=0;i<4;i++){const a=i/4*TAU+.4,f=i*1.7;o.pele([[.08,.10,.05,.05],[.09,-.14,.075,.045],[.07,-.38,.060,.04],[.09,-.62,.02,.02]],{nu:6,nv:9,vira:a,cor:[0xffe6fa,L_],osso:(u,v)=>[9,f+v*2,0,v*v*.12+.0001],rugas:v=>1+.25*sin(v*34)})}return o
  },
  // Upright, by a fin so quick that it is hardly seen.
  cavalinho(){
    const o=obra(),listra=(a,b)=>(u,v)=>abs(u-.5)<.16?[0xfff0c8,0]:floor(v*26)%2?a:b;o.pele([[-.02,-.42,.010,.010],[.05,-.47,.014,.014],[.10,-.40,.018,.018],[.05,-.32,.023,.023],[-.04,-.25,.032,.034],[-.05,-.12,.052,.060],[.01,.02,.066,.080],[.03,.14,.052,.060],[-.01,.25,.036,.042],[.0,.33,.048,.052],[.05,.37,.050,.048]],{nu:10,nv:34,cor:listra([0xffffff,T_],[0xd8c0a8,T_]),osso:(u,v)=>[9,v*3,0,k01(.35-v)*.14+.0001],rugas:v=>1+.05*sin(v*82)})
    o.pele([[.05,.365,.044,.040],[.12,.345,.022,.022],[.21,.315,.018,.018],[.25,.300,.026,.026],[.262,.297,.010,.010]],{nu:8,nv:8,cor:[0xffffff,T_]});olhos(o,.040,.380,.066,.020,CORPO);for(let i=0;i<5;i++)o.poe(CONE5,[0,.40-i*.034,.015-i*.022],[.016,.055-.006*i,.016],[0xffe08a,0],CORPO,[-.35-i*.32,0,0]);o.folha((u,v)=>[0,.02+(v-.5)*.17,-.075-.10*u*sin(PI*(v*.8+.1))],{nu:4,nv:12,cor:(u,v)=>floor(v*7)%2?[0xffe08a,0]:[0xffffff,T_],osso:(u,v)=>[9,v*9,0,.04*u+.0001],meio:[-1,0]});return o
  },
  // --- Those who bite -------------------------------------------------------------------------------
  // More mouth than fish. (The jaw: a neck of its own, that opens it.)
  piranha(){
    const o=obra(),w=onda(-.05,-.62,.12),q=[4,-.10,.10,-.9];o.pele([[-.52,.02,.014,.05],[-.38,.03,.05,.12],[-.10,.06,.15,.30],[.14,.07,.185,.34],[.34,.09,.165,.26],[.48,.09,.12,.15],[.56,.07,.05,.06]],{nu:14,nv:18,cor:(u,v)=>abs(u-.5)<.17?[0xff6a3a,0]:v<.12?[0x33283c,0]:(u<.10||u>.90)?[0xb8b0c8,T_]:[0xffffff,T_],osso:w})
    o.pele([[.02,-.14,.05,.05],[.12,-.20,.145,.10],[.32,-.20,.150,.085],[.50,-.15,.115,.06],[.59,-.11,.05,.03]],{nu:12,nv:9,cor:(u,v)=>u<.26||u>.74?[0x7a1f34,0]:[0xff6a3a,0],osso:q})
    for(let i=0;i<9;i++){const a=(i-4)*.33,x=sin(a)*.115,z=.40+cos(a)*.155;o.poe(CONE5,[x,-.13,z],[.022,.095,.022],[0xfffbea,40],q,[.12,0,0]);o.poe(CONE5,[x*1.04,-.005,z+.02],[.022,.085,.022],[0xfffbea,40],CORPO,[PI,0,0])}
    cauda(o,-.48,.26,.27,(u)=>u>.8?[0x33283c,0]:[0xff6a3a,0],w,{nu:5,nv:3});barbatana(o,.22,-.24,z=>.40-.5*z*z,.17,.13,(u,v)=>floor(v*6)%2?[0xff6a3a,0]:[0xffffff,T_],w,{nu:4,nv:6,fim:.35});barbatana(o,-.02,-.28,()=>-.18,-.13,.10,[0xff6a3a,0],w,{nu:3,nv:3,fim:.3})
    for(const s of [-1,1]){o.poe(BOLINHA,[s*.150,.17,.355],[.045,.075,.075],[0xffe066,255]);o.poe(BOLINHA,[s*.178,.165,.385],[.022,.038,.034],[0x17131f,60]);o.poe(BOLA,[s*.150,.250,.36],[.05,.022,.10],[0x33283c,0],CORPO,[.52,0,-s*.25]);o.folha((u,v)=>[s*(.17+.20*u),-.04-.12*u,.16-.16*u+(v-.5)*.13],{nu:3,nv:2,cor:[0xff6a3a,0],osso:u=>[2,.17,-.04,u]})}
    return o
  },
  // Small, until somebody comes too near.
  baiacu(){
    const o=obra(),c=[10,0,0,.75],w=onda(-.1,-.5,.07);o.pele([[-.36,.02,.03,.04],[-.28,.02,.16,.16],[-.08,.01,.28,.27],[.12,.0,.30,.29],[.28,.0,.22,.21],[.36,-.01,.10,.10],[.39,-.01,.03,.03]],{nu:18,nv:18,p:1,cor:(u,v)=>abs(u-.5)<.20?[0xfff2d8,0]:((floor(u*13)*7+floor(v*9)*5)%4===0)?[0x8a5a2a,T_]:[0xffffff,T_],osso:c})
    const n=46;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,R=sqrt(1-y*y),d=[cos(a)*R,y,sin(a)*R];if(d[2]>.86||d[2]<-.88)continue;const p=[d[0]*.285,d[1]*.275,d[2]*.33];o.poe(CONE5,p,[.018,.115,.018],[0xfff2d8,20],[10,0,0,1.05],[Math.acos(max(-1,min(1,d[1]))),Math.atan2(d[0],d[2]),0])}
    for(const s of [-1,1]){o.poe(BOLINHA,[s*.165,.115,.255],[.055,.075,.075],[0xffffff,30],c);o.poe(BOLINHA,[s*.190,.115,.305],[.026,.036,.03],[0x17131f,60],c);o.poe(BOLA,[s*.160,.195,.255],[.07,.024,.05],[0x5a3a1c,T_],c,[.2,0,-s*.42]);o.folha((u,v)=>[s*(.27+.17*u),-.02,.05-.06*u+(v-.5)*.19*(1-.2*u)],{nu:3,nv:3,cor:[0xffd27a,0],osso:u=>[2,.27,-.02,u]})}
    for(const s of [-1,1])o.poe(BOLA,[0,-.045+s*.028,.385],[.075,.028,.04],[0xff8a7a,0],c);cauda(o,-.32,.18,.13,[0xffd27a,0],w,{nu:4,nv:3});return o
  },
  // One of Doctor Sucata's, made of plates: it never tires, and it rusts a little.
  tubalata(){
    const o=obra(),w=onda(.6,-3.1,.55,2.2),q=[4,-.30,1.0,-.62],lata=(u,v)=>{const b=abs(u-.5),j=abs((v*11)%1-.5)>.45;return j?[0x2f3644,85]:b<.16?[0xd8dee8,85]:u<.03||u>.97?[0xe23a34,60]:(floor(v*11)*5+floor(u*6)*3)%7===0?[0x9a6a4a,60]:[0x8390a6,85]}
    o.pele([[-2.7,.0,.05,.14],[-2.3,.0,.14,.20],[-1.4,.02,.38,.46],[-.3,.04,.62,.70],[.6,.05,.66,.72],[1.3,.10,.56,.56],[1.9,.16,.36,.33],[2.25,.18,.12,.12]],{nu:16,nv:34,p:.86,cor:lata,osso:w})
    o.pele([[.7,-.34,.20,.10],[1.1,-.42,.46,.16],[1.55,-.36,.36,.12],[1.85,-.28,.12,.05]],{nu:12,nv:8,p:.86,cor:(u,v)=>u<.25||u>.75?[0x4a1a24,0]:[0x6a7488,85],osso:q})
    for(let i=0;i<13;i++){const a=(i-6)*.24,x=sin(a)*.40,z=1.12+cos(a)*.62;o.poe(CONE5,[x,-.34,z],[.055,.20,.055],[0xf2f4f8,85],q);o.poe(CONE5,[x*1.05,-.06,z+.05],[.055,.20,.055],[0xf2f4f8,85],CORPO,[PI,0,0])}
    barbatana(o,.65,-.55,()=>.66,.95,.62,(u,v)=>u>.86?[0xe23a34,60]:[0x6a7488,85],w,{nu:7,nv:5,fim:.12});for(const s of [-1,1]){o.folha((u,v)=>[s*(.52+1.25*u),-.18-.30*u,.55-.95*u*u+(v-.5)*.72*(1-.72*u)],{nu:8,nv:4,cor:(u)=>u>.86?[0xe23a34,60]:[0x6a7488,85],osso:u=>[2,.52,-.18,.5*u]});o.poe(BOLINHA,[s*.50,.28,1.42],[.07,.13,.13],[0xff4a2a,255]);o.poe(BOLA,[s*.49,.43,1.42],[.12,.05,.22],[0x2f3644,85],CORPO,[.42,0,-s*.2]);for(let i=0;i<3;i++)o.poe(BOLA,[s*(.655-.03*i),.02,.52-i*.19],[.03,.24,.035],[0x1c2130,40],CORPO,[.18,0,0])}
    for(const s of [1,-1])o.folha((u,v)=>[0,s*(.10+u*(s>0?1.15:.75)),-2.45-.80*u**1.1-(1-v)*.55*(1-u*.8)+.25],{nu:7,nv:4,cor:(u)=>u>.86?[0xe23a34,60]:[0x6a7488,85],osso:w,meio:[-1,0]});for(let i=0;i<9;i++)for(const s of [-1,1])o.poe(BOLINHA,[s*(.60-.02*abs(i-4)),.34,-1.0+i*.24],.028,[0xd8dee8,85],w);return o
  },
  // The one at the bottom of it all. Eight arms, and two hearts too many.
  polvao(){
    const o=obra(),M=(u,v)=>[8,1.2,0,k01(1-v*1.3)*.35];o.pele([[-1.5,2.35,.10,.10],[-1.42,2.30,.62,.66],[-.95,2.12,1.12,1.10],[-.25,1.75,1.26,1.18],[.25,1.28,1.02,.92],[.50,.92,.82,.70],[.52,.55,.86,.60],[.30,.20,.70,.45],[.0,.0,.2,.2]],{nu:22,nv:28,p:1,cor:(u,v)=>{const m=sin(u*TAU*3+v*9)*sin(v*17+u*5);return m>.55&&v<.62?[0xffffff,T_]:abs(u-.5)<.22&&v>.55?[0xffd2c0,0]:[0xc8b4d0,T_]},osso:M})
    for(const s of [-1,1]){o.poe(BOLA,[s*.60,1.26,.92],[.32,.36,.30],[0xc8b4d0,T_]);o.poe(BOLA,[s*.64,1.27,1.09],[.225,.250,.170],[0xffe066,255]);o.poe(BOLA,[s*.665,1.26,1.235],[.150,.050,.05],[0x17131f,60]);o.poe(BOLA,[s*.60,1.55,1.06],[.34,.10,.22],[0x8a6a9a,T_],CORPO,[.34,0,-s*.34])}
    o.poe(CONE,[0,.72,1.18],[.16,.34,.16],[0x3a2a30,60],CORPO,[1.9,0,0]);for(const [x,y,z,k] of [[.35,2.45,-.6,.12],[-.45,2.2,-.2,.10],[.1,2.62,-1.0,.09],[-.2,2.55,-1.2,.07],[.62,1.95,-.5,.08]])o.poe(BOLINHA,[x,y+.32,z],[k,k*.6,k],[0xffc0e8,255],M)
    // What Doctor Sucata put on its head.
    o.poe(BOLA,[0,3.02,-.92],[.30,.10,.30],[0x8d95a8,85],M);o.poe(CONE,[0,3.05,-.92],[.075,1.15,.075],[0x8d95a8,85],M,[-.22,0,0]);o.poe(BOLINHA,[0,4.12,-1.16],.20,[0xff3a2a,255],M);for(const s of [-1,1])o.poe(CONE,[0,3.55+.02*s,-1.03],[.04,.42,.04],[0xffb52e,85],M,[-.2,0,s*1.45])
    for(let i=0;i<8;i++){const a=i/8*TAU+PI/8,f=i*.9,L=1+.10*((i*3)%4)/3;o.pele([[.45,.34,.34,.30],[.95,.10,.32,.27],[1.65*L,-.42,.26,.23],[2.45*L,-.72,.20,.18],[3.2*L,-.58,.145,.13],[3.8*L,-.12,.10,.09],[4.1*L,.42,.06,.055],[4.0*L,.80,.015,.015]],{nu:9,nv:24,vira:a,cor:(u,v)=>{const b=abs(u-.5);return b<.14?(floor(v*26)%2?[0xffffff,0]:[0xffb8c8,0]):b<.20?[0xffd2c0,0]:floor(v*9)%3===0?[0xffffff,T_]:[0xc8b4d0,T_]},osso:(u,v)=>[9,f+v*2.2,0,v**1.5*.62+.0001]})}
    return o
  }
})
