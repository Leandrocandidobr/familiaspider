// Who lives in the desert of the Earth, in the words of bichario.js: the
// donkey, the great bird that runs, the one that goes round and round
// overhead; and those who bite, the scorpion, the beetle, and somebody who has
// been at the paper. They stand on nought, look to +z, and are so many metres
// large.
import * as T from 'three'
import {obra,nascem,olhos,pernas,BOLA,BOLINHA,CONE,CONE5,CORPO} from './bichario.js'
import {dado} from './ruido.js'

const {sin,cos,abs,min,max,sqrt,PI,hypot}=Math,TAU=PI*2,T_=13,k01=x=>max(0,min(1,x))
// A rod with round ends, for a finger, a claw, a feeler: from a to b.
const CIL=new T.CylinderGeometry(1,1,1,7),vara=(o,a,b,r0,r1,cor,osso)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l)),e=new T.Euler().setFromQuaternion(q,'YXZ');return o.poe(CIL,[0,1,2].map(k=>(a[k]+b[k])/2),[(r0+r1)/2,l,(r0+r1)/2],cor,osso,[e.x,e.y,e.z])}

nascem({
  // It has its own opinion about where it is going.
  jegue(){
    const o=obra(),c=[4,1.02,.44,.62],nod=(u,v)=>[4,1.02,.44,k01((v-.50)/.24)*.62]
    o.pele([[-.70,.86,.05,.07],[-.64,.88,.20,.23],[-.38,.90,.275,.305],[.00,.88,.285,.315],[.32,.92,.245,.29],[.52,1.06,.150,.215],[.68,1.27,.118,.165],[.80,1.43,.130,.145],[.94,1.43,.122,.132],[1.10,1.35,.098,.104],[1.22,1.285,.092,.096],[1.27,1.265,.05,.055]],{nu:14,nv:28,cor:(u,v,q)=>{const b=abs(u-.5);return v>.90?[0xf6efe2,0]:v>.865?[0xd8ccbc,0]:b<.13&&v<.62?[0xf3e8d6,0]:(u<.035||u>.965)&&v<.62?[0x5a463e,0]:v>.30&&v<.345&&b>.14?[0x6a544a,0]:[0xffffff,T_]},osso:nod})
    // The ears are most of it.
    for(const s of [-1,1]){o.pele([[.80,1.52,.035,.03],[.775,1.66,.062,.032],[.755,1.82,.058,.028],[.745,1.95,.030,.018],[.742,2.00,.008,.008]],{nu:8,nv:9,x:s*.085,abre:s*.10,cor:(u,v)=>abs(u-.5)<.17&&v>.08&&v<.9?[0xf0b8a8,0]:v>.86?[0x5a463e,0]:[0xffffff,T_],osso:[5,1.52,.80,s*1.6]});o.poe(BOLINHA,[s*.045,1.300,1.262],[.016,.022,.014],[0x5a463e,0],c)}
    olhos(o,.120,1.465,.945,.034,c);for(const s of [-1,1])o.poe(BOLINHA,[s*.108,1.49,.93],[.03,.052,.052],[0xf3e8d6,0],c)
    // Mane, and what it has to brush the flies off with.
    for(let i=0;i<9;i++){const t=i/8;o.poe(CONE5,[0,1.115+.45*t-.02*sin(t*PI),.42+.36*t],[.030,.15-.03*t,.055],[0x5a463e,0],[4,1.02,.44,k01(t*1.4)*.62],[-.55+.2*t,0,0])}o.poe(CONE5,[0,1.55,.80],[.045,.13,.05],[0x5a463e,0],c,[1.1,0,0])
    o.pele([[-.67,.94,.038,.038],[-.78,.78,.028,.028],[-.82,.58,.024,.024],[-.82,.47,.055,.055],[-.80,.36,.050,.050],[-.79,.27,.008,.008]],{nu:7,nv:11,cor:(u,v)=>v>.58?[0x5a463e,0]:[0xffffff,T_],osso:(u,v)=>[3,-.67,v,0]})
    pernas(o,[[.150,.74,-.44,.112,.052,0],[.140,.74,.34,.098,.050,PI]],(u,v)=>v>.55&&(v*24|0)%3===0?[0xc8b8a8,T_]:[0xf4ece4,T_],{pe:0x3a2c28,joelho:.10,nv:9})
    // Two baskets, that somebody forgot to take off it.
    o.folha((u,v)=>{const a=(u-.5)*2.7;return [sin(a)*.315,.885+cos(a)*.345,-.30+v*.46]},{nu:12,nv:4,meio:[0,.88],cor:(u,v)=>v<.14||v>.86?[0xffd23f,0]:(u*13|0)%4===0?[0xfff3dc,0]:[0xd84a4a,0]})
    for(const s of [-1,1]){o.poe(new T.CylinderGeometry(1,.78,1,12,1),[s*.40,.80,-.07],[.135,.33,.20],(x,y)=>[((y+.5)*5|0)%2?0xd8a052:0xc08a40,0]);for(let i=0;i<5;i++)o.poe(BOLINHA,[s*(.36+.07*(i%2)),.985+.02*(i%3),-.20+i*.065],.058,[[0xffb03a,0xff6a4a,0x8ac85a][i%3],0])}
    return o
  },
  // Taller than anybody, and off before one has said good morning.
  ema(){
    const o=obra(),c=[4,1.30,.30,.55],nod=(u,v)=>[4,1.30,.30,k01((v-.30)/.3)*.55]
    o.pele([[-.62,1.12,.05,.06],[-.52,1.14,.24,.20],[-.24,1.22,.365,.31],[.06,1.24,.355,.31],[.28,1.26,.23,.23],[.38,1.30,.10,.12]],{nu:15,nv:20,p:1,cor:(u,v)=>{const b=abs(u-.5);return b<.20?[0xf4ead8,0]:((u*15|0)+(v*12|0))%3===0?[0xd8cfc4,T_]:[0xffffff,T_]},rugas:v=>1+.04*sin(v*60)})
    o.pele([[.28,1.28,.12,.12],[.42,1.48,.072,.076],[.42,1.76,.052,.056],[.38,2.02,.046,.050],[.42,2.20,.064,.066],[.52,2.245,.070,.066],[.62,2.225,.050,.042],[.66,2.215,.02,.02]],{nu:9,nv:22,cor:(u,v)=>v<.20?[0x4a3e3a,0]:v>.70&&(u<.16||u>.84)?[0x4a3e3a,0]:[0xe8dccb,T_],osso:nod})
    o.poe(CONE,[0,2.215,.62],[.048,.21,.028],[0xc89a6a,0],c,[PI/2+.06,0,0]);olhos(o,.066,2.262,.545,.026,c);for(let i=0;i<5;i++)o.poe(CONE5,[0,2.28,.44-.025*i],[.010,.11,.010],[0x4a3e3a,0],c,[-.7-.2*i,0,0])
    // Wings that are of no use to fly with, and it knows it.
    for(const s of [-1,1]){for(let i=0;i<4;i++)o.folha((u,v)=>[s*(.33+.05*i*.4+.10*sin(u*PI)),1.36-.10*i-.34*u,.14-.13*i-u*(.40+.05*i)+(v-.5)*.21*(1-u*.7)],{nu:6,nv:3,meio:[0,1.2],cor:(u)=>u>.72?[0xfffaf0,0]:i%2?[0xd8cfc4,T_]:[0xffffff,T_],osso:u=>[2,.30,1.34,.10+.35*u]})}
    const r=dado(4);for(let i=0;i<13;i++){const x=(r()-.5)*.44,y=1.05+.24*r();o.poe(CONE5,[x,y,-.50-.05*r()],[.05,.34+.12*r(),.03],[i%3?0xf4ead8:0xffffff,i%3?0:T_],CORPO,[-1.9-.5*r(),x*1.2,0])}
    // Legs all muscle at the top, and three toes.
    for(const s of [-1,1]){const q=[1,1.06,-.04,s>0?0:PI];o.pele([[-.02,1.16,.10,.12],[-.02,1.00,.145,.165],[.00,.78,.095,.105],[.06,.62,.050,.052],[-.02,.36,.036,.038],[-.05,.12,.036,.040],[-.02,.05,.050,.05],[-.02,.0,.045,.045]],{nu:9,nv:16,x:s*.15,cor:(u,v)=>v<.34?[0xf4ead8,T_]:(v*30|0)%3===0?[0xa89a8a,0]:[0xc4b4a0,0],osso:q});for(const a of [-.5,0,.5])o.poe(BOLA,[s*.15+sin(a)*.10,.032,-.0+cos(a)*.13],[.032,.030,.105],[0x8a7a6c,0],q,[0,a,0])}
    return o
  },
  // They say it brings good luck, if one does not lie down.
  urubu(){
    const o=obra(),W=1.42;o.pele([[-.40,.0,.05,.03],[-.26,.0,.125,.085],[-.02,.0,.155,.135],[.18,.02,.120,.115],[.27,.04,.09,.09]],{nu:11,nv:14,cor:[0xffffff,T_]});o.pele([[.24,.05,.070,.07],[.33,.075,.062,.062],[.42,.08,.060,.056],[.49,.065,.036,.032]],{nu:8,nv:8,cor:(u,v)=>v<.25?[0xf0e6da,0]:[0xd86a5a,0]});o.poe(CONE,[0,.062,.47],[.030,.15,.030],[0xf0e0c4,0],CORPO,[1.9,0,0]);olhos(o,.052,.095,.42,.017,CORPO)
    for(const s of [-1,1]){
      o.folha((u,v)=>{const d=.27*(1-.35*u)*(1+.05*sin(v*9+u*7));return [s*(.10+u*W),.05+.17*u*u,.12-.10*u*u+(.5-v)*2*d-.10]},{nu:12,nv:3,cor:(u,v)=>v>.74?[0x9a8f8a,T_]:[0xffffff,T_],osso:u=>[2,.10,.05,u]})
      // The last feathers stand apart, like fingers.
      for(let i=0;i<6;i++){const a=-.62+i*.26,z=.16-i*.085;o.folha((u,v)=>[s*(.10+W*.93+cos(a)*u*.42),.215+.06*u,z+sin(-a)*u*.30+(v-.5)*.075*(1-u*.55)],{nu:4,nv:2,cor:(u)=>[u>.5?0x8a807c:0xd8d0cc,T_],osso:u=>[2,.10,.05,.95+.18*u]})}}
    o.folha((u,v)=>[(v-.5)*(.16+.26*u),.0,-.34-u*.34],{nu:4,nv:4,cor:(u,v)=>(v*5|0)%2?[0x9a8f8a,T_]:[0xffffff,T_]});return o
  },
  // As red as they come, by the water: it is the shrimp that does it.
  guara(){
    const o=obra(),c=[4,.66,.16,.7],nod=(u,v)=>[4,.66,.16,k01((v-.2)/.4)*.7];o.pele([[-.30,.60,.02,.02],[-.24,.62,.075,.065],[-.06,.66,.120,.105],[.10,.68,.095,.090],[.19,.71,.05,.05]],{nu:10,nv:12,cor:[0xffffff,T_]})
    o.pele([[.15,.70,.055,.055],[.25,.80,.034,.036],[.25,.95,.026,.028],[.21,1.07,.026,.028],[.25,1.14,.044,.042],[.32,1.14,.036,.034],[.35,1.13,.016,.016]],{nu:8,nv:16,cor:[0xffffff,T_],osso:nod});o.pele([[.33,1.135,.018,.018],[.44,1.12,.014,.014],[.54,1.06,.011,.011],[.60,.98,.007,.007],[.615,.93,.002,.002]],{nu:6,nv:9,cor:(u,v)=>v>.5?[0x4a2a2a,0]:[0xd8907a,0],osso:c});olhos(o,.040,1.155,.265,.013,c)
    for(const s of [-1,1]){o.folha((u,v)=>[s*(.075+.055*sin(u*PI)),.72-.13*v,.13-.44*u*(1-.25*v)],{nu:7,nv:4,meio:[0,.64],cor:(u)=>u>.86?[0x2a2030,0]:[0xffffff,T_],osso:u=>[2,.07,.72,.10+.25*u]});const q=[1,.58,-.02,s>0?0:PI];vara(o,[s*.045,.60,-.02],[s*.050,.32,-.05],.020,.012,[0xd8907a,0],q);vara(o,[s*.050,.32,-.05],[s*.050,.0,-.0],.011,.010,[0xd8907a,0],q);for(const a of [-.6,0,.6])vara(o,[s*.05,.012,.0],[s*.05+sin(a)*.09,.008,cos(a)*.10],.009,.005,[0xd8907a,0],q)}
    o.folha((u,v)=>[(v-.5)*(.06+.10*u),.60-.03*u,-.26-.17*u],{nu:4,nv:3,cor:[0xffffff,T_]});return o
  },
  // Its tail is the end that counts (osso 4 leans it over: f.boca, in bando.js).
  escorpiao(){
    const o=obra(),cl=(u,v)=>(v*9|0)%2?[0xffffff,T_]:[0xc8bcb0,T_]
    o.pele([[-.62,.34,.06,.05],[-.52,.36,.20,.12],[-.26,.40,.30,.165],[.06,.40,.32,.17],[.32,.38,.29,.155],[.52,.36,.20,.12],[.58,.35,.08,.06]],{nu:15,nv:20,p:.88,cor:(u,v)=>abs(u-.5)<.2?[0xf4d8a8,0]:cl(u,v),rugas:v=>1+.05*abs(sin(v*9*PI))})
    for(const s of [-1,1]){o.poe(BOLINHA,[s*.085,.50,.46],[.06,.075,.06],[0x17131f,60]);o.poe(BOLINHA,[s*.105,.535,.505],.020,[0xffffff,255]);o.poe(CONE5,[s*.05,.33,.57],[.03,.10,.03],[0xf4d8a8,0],CORPO,[1.9,0,s*.3])}
    // The brow of somebody who has had enough.
    for(const s of [-1,1])o.poe(BOLINHA,[s*.09,.575,.47],[.085,.022,.05],[0x5a3a2a,0],CORPO,[0,0,s*-.42])
    // Its arms, and what is at the end of them.
    for(const s of [-1,1]){const q=[5,.36,.44,s*2.2],a=[s*.22,.36,.44],b=[s*.50,.40,.64],d=[s*.44,.42,.92];vara(o,a,b,.065,.060,[0xffffff,T_],q);o.poe(BOLINHA,b,.078,[0xc8bcb0,T_],q);vara(o,b,d,.060,.075,[0xffffff,T_],q);o.poe(BOLA,[s*.42,.44,1.06],[.135,.095,.185],[0xffffff,T_],q);for(const k of [-1,1])o.pele([[1.16,.45,.055,.05],[1.32,.45,.055,.05],[1.46,.44,.034,.032],[1.52,.43,.008,.008]],{nu:7,nv:7,x:s*.42+k*.075,abre:-k*.060,cor:(u,v)=>v>.8?[0x5a3a2a,0]:[0xffffff,T_],osso:q})}
    for(const s of [-1,1])for(let i=0;i<4;i++){const z=-.34+i*.20,f=i*1.7+(s>0?0:PI),q=[1,.36,z,f],A=[s*.26,.36,z],B=[s*.58,.52,z*1.35],D=[s*.80,.0,z*1.7];vara(o,A,B,.038,.032,[0xffffff,T_],q);vara(o,B,D,.030,.016,[0xc8bcb0,T_],q)}
    const p=[[-.52,.38],[-.80,.46],[-1.00,.70],[-1.06,1.00],[-.94,1.28],[-.68,1.44]];p.forEach(([z,y],i)=>{const e=[4,.38,-.50,.35+.65*i/5];o.poe(BOLA,[0,y,z],[.135-.010*i,.125-.008*i,.15-.008*i],[i%2?0xc8bcb0:0xffffff,T_],e);if(i<5)vara(o,[0,y,z],[0,p[i+1][1],p[i+1][0]],.075,.070,[0xd8a878,T_],e)})
    o.poe(BOLA,[0,1.43,-.46],[.12,.12,.15],[0xff8a4a,170],[4,.38,-.50,1]);o.poe(CONE,[0,1.40,-.36],[.055,.32,.055],[0x5a2a2a,60],[4,.38,-.50,1],[2.2,0,0]);return o
  },
  // As one sees them cut in stone, but as large as a cow; there is a small gold sun on its back.
  besouro(){
    const o=obra(),casco=(s,ab)=>{o.folha((u,v)=>{const a=u*1.62,z=.40-v*1.42,f=sqrt(max(.0,1-((v-.46)/.56)**2)),r=.70*f**.8;return [s*(sin(a)*r+.012),.46+cos(a)*r*.86,z]},{nu:9,nv:13,meio:[0,.4],cor:(u,v)=>{const x=hypot((u-.02)*1.5,(v-.42)*1.3);return x<.17?[0xffe9a0,255]:x<.23?[0x5a3a10,0]:u>.90?[0xffd23f,85]:(v*13|0)%4===0&&u>.25?[0xffd23f,85]:[0xffffff,T_]},osso:(u,v)=>[2,.02,1.02,ab*(.35+.65*u)]})}
    // Under the shells: a belly, and wings folded up.
    o.pele([[-.98,.44,.05,.04],[-.86,.45,.36,.22],[-.40,.48,.58,.34],[.05,.48,.60,.35],[.36,.47,.50,.30],[.44,.46,.30,.2]],{nu:16,nv:16,cor:(u,v)=>(v*9|0)%2?[0x6a4a2a,0]:[0x8a6236,0]});casco(1,1);casco(-1,1)
    for(const s of [-1,1])o.folha((u,v)=>[s*(.06+u*.50),.80-.16*u*u,.22-v*.95],{nu:5,nv:6,meio:[0,.2],cor:(u,v)=>v>.92||u>.9?[0xfff6dc,255]:[0xbfe8f0,170],osso:u=>[2,.04,.86,.2+.55*u]})
    o.pele([[.34,.52,.30,.22],[.46,.54,.52,.33],[.62,.52,.50,.32],[.76,.48,.36,.24],[.82,.47,.22,.15]],{nu:16,nv:10,p:.9,cor:(u,v)=>v>.18&&v<.30?[0xffd23f,85]:[0xffffff,T_]});const c=[4,.46,.76,.35]
    // A head like a shovel, with a comb to it, and two small horns.
    o.pele([[.76,.44,.24,.16],[.92,.43,.27,.12],[1.06,.38,.25,.055],[1.12,.35,.20,.02]],{nu:12,nv:8,cor:[0xffffff,T_],osso:c});for(let i=0;i<5;i++)o.poe(CONE5,[(i-2)*.095,.34,1.10-abs(i-2)*.03],[.045,.13,.02],[0xffd23f,85],c,[PI/2+.2,0,0]);olhos(o,.225,.50,.92,.058,c,{lado:1});for(const s of [-1,1])o.pele([[.92,.55,.03,.03],[.98,.66,.02,.02],[1.06,.72,.016,.016],[1.12,.72,.034,.02],[1.18,.70,.01,.01]],{nu:6,nv:8,x:s*.12,abre:s*.12,cor:(u,v)=>v>.7?[0xffd23f,85]:[0x5a3a10,0],osso:c})
    for(const s of [-1,1])for(let i=0;i<3;i++){const z=[.52,-.02,-.52][i],f=i*2.1+(s>0?0:PI),q=[1,.46,z,f],A=[s*.42,.44,z],B=[s*(.86-.05*i),.58,z+[.30,.0,-.26][i]],D=[s*(.98-.02*i),.0,z+[.52,.02,-.60][i]];vara(o,A,B,.070,.060,[0xffffff,T_],q);vara(o,B,D,.052,.030,[0xffd23f,85],q);for(let k=1;k<4;k++){const t=k/4;o.poe(CONE5,[0,1,2].map(j=>B[j]+(D[j]-B[j])*t),[.020,.12,.020],[0x5a3a10,0],q,[0,0,-s*1.2])}}
    return o
  },
  // Three packs of twelve, and one end that will not stay where it is put.
  mumia(){
    const o=obra(),faixa=(n,a=0)=>(u,v)=>{const k=(v*n+u*.8+a)%1;return k<.16?[0xc9bfae,0]:[0xffffff,T_]},br=[0xffffff,T_]
    o.pele([[.0,.62,.02,.02],[.0,.66,.20,.15],[.0,.84,.215,.165],[.01,1.08,.250,.180],[.0,1.24,.225,.165],[.0,1.33,.09,.085]],{nu:14,nv:20,cor:faixa(8),rugas:v=>1+.03*sin(v*50)})
    const c=[4,1.34,.0,-.25];o.pele([[.0,1.30,.09,.09],[.01,1.36,.165,.165],[.015,1.52,.195,.190],[.01,1.68,.165,.160],[.0,1.76,.05,.05]],{nu:14,nv:15,cor:(u,v)=>{const f=abs(u-.5);return v>.40&&v<.70&&f<.19?[0x2a2030,0]:faixa(6,.3)(u,v)},osso:c})
    // Two round eyes in the dark of it.
    for(const s of [-1,1]){o.poe(BOLA,[s*.072,1.545,.172],[.050,.058,.03],[0xfff6c0,255],c);o.poe(BOLINHA,[s*.068,1.540,.198],[.019,.024,.014],[0x17131f,0],c)}
    // A roll of it still on, for a hat.
    o.poe(new T.CylinderGeometry(1,1,1,16),[.05,1.83,-.01],[.115,.16,.115],[0xffffff,0],c,[.12,0,-.22]);o.poe(new T.CylinderGeometry(1,1,1,12),[.069,1.913,-.0],[.045,.012,.045],[0xb08a5a,0],c,[.12,0,-.22]);o.folha((u,v)=>[.145+.02*sin(u*7),1.86-u*.46,(v-.5)*.13+.05*sin(u*5)],{nu:9,nv:2,meio:[0,1.6],cor:(u)=>(u*9|0)%3===0&&u%.11<.03?[0xc9bfae,0]:[0xffffff,0],osso:(u)=>[5,1.86,0,1+u]})
    // Arms out, as they are taught at school.
    for(const s of [-1,1]){const q=[4,1.20,.03,-.85];o.pele([[.02,1.20,.055,.06],[.10,1.205,.075,.075],[.36,1.20,.062,.062],[.60,1.19,.052,.052],[.68,1.18,.060,.045],[.74,1.17,.02,.02]],{nu:9,nv:15,x:s*.245,abre:-s*.03,cor:faixa(7,s*.2),osso:q});for(const k of [-1,0,1])o.poe(BOLINHA,[s*.22+k*.032,1.17,.755],[.016,.016,.05],br,q);
      // What has come loose hangs from the wrist.
      o.folha((u,v)=>[s*(.225)+.03*sin(u*6),1.15-u*(s>0?.62:.34),.62+(v-.5)*.11],{nu:9,nv:2,meio:[0,1.1],cor:(u)=>u>.94?[0xe8e0d0,0]:[0xffffff,0],osso:(u)=>[5,1.15,.62,s+u*1.5]})}
    for(const s of [-1,1])o.pele([[-.01,.72,.105,.11],[.0,.60,.112,.115],[.02,.34,.085,.09],[.0,.12,.082,.088],[.04,.05,.092,.13],[.05,.0,.085,.12]],{nu:10,nv:15,x:s*.115,cor:faixa(7,.5+s*.1),osso:[1,.68,.0,s>0?0:PI]})
    return o
  },
  // The one who rules over them: he has the whole pack on, and carries the thing for the great days.
  farao(){
    const o=this.mumia(),c=[4,1.34,.0,-.25],AZ=0x2f6fd0,OU=0xffc93a
    // A headcloth in stripes, out of the wrapping of the pack.
    o.folha((u,v)=>{const a=(u-.5)*4.1,r=.222+.13*v*v;return [sin(a)*r,1.79-.60*v+.05*abs(a)*v,.0-cos(a)*r*(1-.15*v)]},{nu:22,nv:12,meio:[0,1.4],cor:(u,v)=>(v*9|0)%2?[AZ,34]:[OU,85],osso:c})
    o.poe(new T.SphereGeometry(1,16,7,0,TAU,0,PI*.5),[0,1.70,-.01],[.228,.165,.215],(x,y)=>(y*7|0)%2?[AZ,34]:[OU,85],c);o.poe(new T.TorusGeometry(1,.09,6,22),[0,1.715,-.005],[.228,.215,.30],[OU,85],c,[PI/2,0,0])
    // And on his brow, where others have a snake, the end of the roll.
    o.pele([[.20,1.72,.030,.03],[.27,1.80,.034,.03],[.29,1.92,.040,.026],[.25,1.99,.026,.022],[.27,2.03,.01,.01]],{nu:8,nv:10,cor:[OU,85],osso:c});o.poe(BOLINHA,[0,1.955,.283],[.02,.02,.02],[0xff4a3a,255],c)
    o.poe(new T.CylinderGeometry(.75,1,1,10),[0,1.30,.185],[.045,.20,.045],(x,y)=>((y+.5)*4|0)%2?[AZ,34]:[OU,85],c,[.18,0,0])
    // A collar as wide as his shoulders.
    o.pele([[.0,1.31,.10,.095],[.0,1.285,.20,.17],[.0,1.235,.285,.225],[.0,1.20,.30,.235]],{nu:22,nv:7,cor:(u,v)=>v>.78?[OU,85]:(u*22|0)%2?[AZ,34]:[0xe8553a,34]})
    o.pele([[.0,.90,.232,.19],[.0,.86,.24,.195],[.0,.82,.232,.19]],{nu:16,nv:4,cor:[OU,85]});o.folha((u,v)=>[(v-.5)*.17,.84-.40*u,.185+.02*sin(u*4)],{nu:6,nv:4,meio:[0,.8],cor:(u,v)=>(u*6|0)%2?[AZ,34]:[OU,85],osso:(u)=>[5,.84,.18,u]})
    // The plunger.
    const q=[4,1.20,.03,-.85];o.poe(new T.CylinderGeometry(1,1,1,9),[-.225,1.32,.70],[.020,.86,.020],[0xd8a052,0],q,[.25,0,0]);o.poe(new T.SphereGeometry(1,14,8,0,TAU,0,PI*.55),[-.225,1.74,.81],[.125,.14,.125],[0xe0453a,34],q,[.25,0,0]);o.poe(new T.TorusGeometry(1,.16,6,16),[-.225,1.735,.808],[.118,.118,.16],[0xc0322a,34],q,[PI/2+.25,0,0]);return o
  },
  // The queen of them all: gold where the others are green, and a crown.
  rainha(){
    const o=this.besouro(),c=[4,.46,.76,.35];o.poe(new T.CylinderGeometry(1,.86,1,18,1,true),[0,.70,.74],[.19,.10,.19],[0xffd23f,85],c,[.10,0,0]);for(let i=0;i<9;i++){const w=i/9*TAU;o.poe(CONE5,[sin(w)*.19,.745,.745+cos(w)*.19],[.050,.17,.03],[0xffd23f,85],c,[.10,w,0]);o.poe(BOLINHA,[sin(w)*.19,.915,.76+cos(w)*.19],.028,[[0xff4a7a,0x5ff0ff,0xfff3dc][i%3],255],c)}
    // Lips, and lashes: she takes trouble.
    o.poe(BOLINHA,[0,.385,1.075],[.10,.026,.04],[0xff4a7a,60],c);for(const s of [-1,1])for(let i=0;i<3;i++)o.poe(CONE5,[s*(.245+.012*i),.545+.012*i,.95-.035*i],[.010,.085,.010],[0x17131f,0],c,[.3,0,-s*(.7+.25*i)]);return o
  }
})
