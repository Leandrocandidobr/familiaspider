import {lugar} from '../sound/ambiente.js'
// What the ship sounds like, and what happens round it: all made on the
// spot. `toca(play)` hands over the game's own channel, play(context, output).
const {max,min,exp,random}=Math
let grao=null
const chia=ac=>{if(grao?.ctx!==ac){const b=ac.createBuffer(1,ac.sampleRate*1.5,ac.sampleRate),d=b.getChannelData(0);let m=0;for(let i=0;i<d.length;i++){m=m*.02+(random()*2-1)*.98;d[i]=m}grao={ctx:ac,b}}const s=ac.createBufferSource();s.buffer=grao.b;s.loop=true;return s}
function sopro(ac,out,{em=0,tipo='bandpass',de,ate=de,q=1,v,t,sobe=.01}){const T=ac.currentTime+em,s=chia(ac),f=ac.createBiquadFilter(),g=ac.createGain();f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(de,T);f.frequency.exponentialRampToValueAtTime(ate,T+t);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v,T+min(sobe,t*.5));g.gain.exponentialRampToValueAtTime(.0001,T+t);s.connect(f).connect(g).connect(out);s.start(T,random());s.stop(T+t+.03)}
function nota(ac,out,{em=0,tipo='sine',de,ate=de,v,t,sobe=.005}){const T=ac.currentTime+em,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.setValueAtTime(de,T);o.frequency.exponentialRampToValueAtTime(ate,T+t);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(v,T+sobe);g.gain.exponentialRampToValueAtTime(.0001,T+t);o.connect(g).connect(out);o.start(T);o.stop(T+t+.03)}
const SONS={
  toque:(a,o)=>nota(a,o,{tipo:'triangle',de:760,ate:980,v:.10,t:.07}),
  entra:(a,o)=>{sopro(a,o,{de:2600,ate:500,v:.16,t:.5,sobe:.05});nota(a,o,{de:140,ate:70,v:.25,t:.22,em:.38});[520,660,880].forEach((f,i)=>nota(a,o,{tipo:'triangle',de:f,v:.07,t:.16,em:.55+i*.09}))},
  sai:(a,o)=>{sopro(a,o,{de:500,ate:2600,v:.16,t:.45,sobe:.05});nota(a,o,{de:90,ate:60,v:.2,t:.2})},
  liga:(a,o)=>{nota(a,o,{tipo:'sawtooth',de:38,ate:150,v:.07,t:1.5,sobe:.4});sopro(a,o,{tipo:'lowpass',de:90,ate:1400,v:.30,t:1.7,sobe:.9})},
  pousou:(a,o)=>{nota(a,o,{de:95,ate:34,v:.7,t:.5});sopro(a,o,{tipo:'lowpass',de:500,ate:70,v:.5,t:.55});sopro(a,o,{de:3400,ate:1500,v:.12,t:1.1,em:.25,sobe:.05});nota(a,o,{de:210,ate:150,v:.12,t:.10,em:.12})},
  tranco:(a,o)=>{nota(a,o,{de:80,ate:32,v:.55,t:.35});sopro(a,o,{tipo:'lowpass',de:420,ate:80,v:.4,t:.35})},
  carga:(a,o)=>{nota(a,o,{tipo:'sawtooth',de:70,ate:900,v:.06,t:1.3,sobe:.9});sopro(a,o,{de:300,ate:5200,q:2,v:.18,t:1.35,sobe:1.1})},
  pulso:(a,o)=>{nota(a,o,{de:900,ate:42,v:.35,t:.7});sopro(a,o,{tipo:'lowpass',de:6000,ate:160,v:.5,t:.9})},
  laser:(a,o)=>{nota(a,o,{tipo:'square',de:1500,ate:240,v:.05,t:.13});sopro(a,o,{de:3600,ate:900,v:.06,t:.07})},
  laserMau:(a,o)=>{nota(a,o,{tipo:'sawtooth',de:820,ate:150,v:.05,t:.18})},
  acerto:(a,o)=>{sopro(a,o,{de:1500,ate:320,v:.22,t:.12});nota(a,o,{de:260,ate:110,v:.18,t:.1})},
  dano:(a,o)=>{nota(a,o,{tipo:'sawtooth',de:190,ate:60,v:.14,t:.3});sopro(a,o,{tipo:'lowpass',de:900,ate:120,v:.4,t:.3})},
  estouro:(a,o)=>{nota(a,o,{de:130,ate:28,v:.6,t:.7});sopro(a,o,{tipo:'lowpass',de:2600,ate:70,v:.65,t:.9});sopro(a,o,{de:900,ate:200,v:.2,t:.5,em:.08})},
  quebra:(a,o)=>{for(let i=0;i<4;i++)nota(a,o,{tipo:'triangle',de:1300+random()*1800,ate:700+random()*500,v:.07,t:.18+random()*.2,em:i*.03});sopro(a,o,{de:3200,ate:700,v:.25,t:.25})},
  pega:(a,o)=>[880,1175,1568].forEach((f,i)=>nota(a,o,{tipo:'triangle',de:f,v:.10,t:.22,em:i*.06})),
  passo:(a,o)=>[660,880].forEach((f,i)=>nota(a,o,{tipo:'triangle',de:f,v:.10,t:.25,em:i*.1})),
  venceu:(a,o)=>[523,659,784,1047,784,1047].forEach((f,i)=>{nota(a,o,{tipo:'square',de:f,v:.045,t:.28,em:i*.12});nota(a,o,{tipo:'triangle',de:f*2,v:.05,t:.3,em:i*.12})}),
  teleporte:(a,o)=>{nota(a,o,{de:180,ate:1900,v:.16,t:.7,sobe:.3});nota(a,o,{de:2400,ate:300,v:.10,t:.6,em:.55});sopro(a,o,{de:600,ate:6000,q:3,v:.2,t:.8,sobe:.5})},
  alerta:(a,o)=>[0,.22].forEach(e=>nota(a,o,{tipo:'square',de:740,ate:560,v:.06,t:.17,em:e})),
  radio:(a,o)=>{sopro(a,o,{de:2200,q:3,v:.06,t:.10});nota(a,o,{tipo:'square',de:1250,v:.02,t:.05,em:.09})},
  bip:(a,o)=>nota(a,o,{tipo:'triangle',de:1320,v:.05,t:.06}),
  bolha:(a,o)=>{for(let i=0;i<4;i++)nota(a,o,{de:300+random()*300,ate:900+random()*500,v:.07,t:.09,em:i*.07+random()*.03})},
  transforma:(a,o)=>{for(let i=0;i<9;i++){const e=i*.125+random()*.03;nota(a,o,{tipo:'square',de:180+i*46,ate:320+i*70,v:.035,t:.07,em:e});sopro(a,o,{de:2600-i*150,ate:900,q:3,v:.12,t:.06,em:e+.03})}nota(a,o,{tipo:'sawtooth',de:70,ate:420,v:.07,t:1.1,sobe:.5});nota(a,o,{de:120,ate:44,v:.5,t:.4,em:1.12});sopro(a,o,{tipo:'lowpass',de:900,ate:90,v:.45,t:.4,em:1.12})},
  fonfon:(a,o)=>{for(const e of [0,.26])for(const f of [392,494])nota(a,o,{tipo:'sawtooth',de:f,v:.055,t:.2,em:e,sobe:.02})},
  bemtevi:(a,o)=>{nota(a,o,{de:2100,ate:2700,v:.10,t:.10});nota(a,o,{de:2900,ate:2600,v:.09,t:.10,em:.15});nota(a,o,{de:2300,ate:3300,v:.11,t:.20,em:.30})},
  apito:(a,o)=>{for(const f of [233,311])nota(a,o,{tipo:'sawtooth',de:f,v:.06,t:.7,sobe:.05})},
  pulo:(a,o)=>{nota(a,o,{de:170,ate:520,v:.16,t:.22});sopro(a,o,{de:900,ate:3200,v:.16,t:.25,sobe:.03})},
  pisada:(a,o)=>{nota(a,o,{de:88,ate:40,v:.34,t:.16});sopro(a,o,{tipo:'lowpass',de:340,ate:80,v:.22,t:.14});nota(a,o,{tipo:'square',de:520,ate:300,v:.012,t:.05,em:.03})},
  pisao:(a,o)=>{nota(a,o,{de:110,ate:26,v:.75,t:.55});sopro(a,o,{tipo:'lowpass',de:900,ate:60,v:.6,t:.6})},
  vupt:(a,o)=>sopro(a,o,{de:500,ate:2600,q:1.6,v:.26,t:.2,sobe:.06}),
  pancadao:(a,o)=>{nota(a,o,{de:150,ate:36,v:.6,t:.3});sopro(a,o,{de:2200,ate:240,v:.42,t:.2});nota(a,o,{tipo:'square',de:900,ate:260,v:.05,t:.12})},
  guincho:(a,o)=>{const f=900+random()*700;nota(a,o,{de:f,ate:f*1.7,v:.06,t:.09});nota(a,o,{de:f*1.5,ate:f*.8,v:.05,t:.12,em:.09})},
  carinho:(a,o)=>{const f=420+random()*160;nota(a,o,{tipo:'triangle',de:f,ate:f*1.35,v:.10,t:.16});nota(a,o,{tipo:'triangle',de:f*1.35,ate:f*1.1,v:.10,t:.22,em:.17});[988,1319].forEach((q,i)=>nota(a,o,{de:q,v:.05,t:.22,em:.34+i*.08}))},
  // A child who laughs behind something, and thinks nobody hears.
  risada:(a,o)=>{for(let i=0;i<5;i++){const f=(980-i*52)*(1+.03*random());nota(a,o,{tipo:'triangle',de:f*1.22,ate:f,v:.085,t:.085,em:i*.115});nota(a,o,{de:f*2.4,ate:f*2,v:.022,t:.07,em:i*.115})}},
  descobre:(a,o)=>[659,784,988,1319].forEach((f,i)=>{nota(a,o,{tipo:'triangle',de:f,v:.10,t:.32,em:i*.09});nota(a,o,{de:f*2,v:.03,t:.3,em:i*.09+.03})}),
  golfinho:(a,o)=>{for(let i=0;i<6;i++)nota(a,o,{tipo:'triangle',de:1400+i*160,ate:2300-i*110,v:.07,t:.09,em:i*.085});nota(a,o,{tipo:'triangle',de:900,ate:1900,v:.08,t:.22,em:.55})},
  nhac:(a,o)=>{sopro(a,o,{tipo:'highpass',de:1800,ate:600,v:.16,t:.07});nota(a,o,{de:220,ate:90,v:.20,t:.10,em:.05})},
  incha:(a,o)=>{nota(a,o,{de:140,ate:520,v:.12,t:.55});sopro(a,o,{de:300,ate:1400,v:.12,t:.5,sobe:.3})},
  peido:(a,o)=>{for(let i=0;i<9;i++)nota(a,o,{de:190-i*9+random()*40,ate:120-i*5,v:.10,t:.07,em:i*.075})},
  choque:(a,o)=>{for(let i=0;i<7;i++)sopro(a,o,{tipo:'highpass',de:3000+random()*3000,ate:1200,v:.20,t:.05,em:i*.045});nota(a,o,{de:90,ate:60,v:.20,t:.4})},
  tinta:(a,o)=>{sopro(a,o,{tipo:'lowpass',de:900,ate:200,v:.24,t:.16});nota(a,o,{de:300,ate:110,v:.10,t:.14})},
  mergulha:(a,o)=>{sopro(a,o,{tipo:'lowpass',de:2600,ate:140,v:.42,t:.8,sobe:.02});for(let i=0;i<7;i++)nota(a,o,{de:260+random()*260,ate:760+random()*500,v:.05,t:.10,em:.12+i*.08+random()*.04})},
  emerge:(a,o)=>{sopro(a,o,{de:500,ate:3600,v:.24,t:.45,sobe:.08});sopro(a,o,{de:3800,ate:1500,v:.10,t:.6,em:.25})},
  torpedo:(a,o)=>{sopro(a,o,{tipo:'lowpass',de:300,ate:2200,v:.36,t:.4,sobe:.05});nota(a,o,{de:120,ate:420,v:.14,t:.35});for(let i=0;i<4;i++)nota(a,o,{de:400+random()*300,ate:1000,v:.04,t:.08,em:.1+i*.06})},
  mergulho:(a,o)=>{sopro(a,o,{tipo:'lowpass',de:3000,ate:120,v:.5,t:1.1,sobe:.03});nota(a,o,{de:90,ate:30,v:.4,t:.6});sopro(a,o,{de:2600,ate:900,v:.12,t:.9,em:.2,sobe:.1})},
  pingo:(a,o)=>{sopro(a,o,{de:2400,ate:900,q:2,v:.05,t:.10});nota(a,o,{de:500,ate:1100,v:.03,t:.07})},
  // Of the desert: paper torn off a roll, a donkey with something to say, wind with sand in it.
  papel:(a,o)=>{for(let i=0;i<5;i++)sopro(a,o,{tipo:'highpass',de:2600+random()*1800,ate:1600,v:.13,t:.05,em:i*.042});sopro(a,o,{de:1900,ate:3400,q:1.4,v:.14,t:.24,sobe:.05})},
  zurro:(a,o)=>{const f=.92+random()*.16;for(let i=0;i<3;i++){const e=i*.52;nota(a,o,{tipo:'sawtooth',de:560*f,ate:720*f,v:.075,t:.22,em:e,sobe:.05});sopro(a,o,{de:1200,ate:1700,q:2,v:.06,t:.2,em:e});nota(a,o,{tipo:'sawtooth',de:250*f,ate:190*f,v:.10,t:.26,em:e+.24,sobe:.03})}},
  ventania:(a,o)=>{sopro(a,o,{de:300,ate:900,q:.8,v:.15,t:3.2,sobe:1.4});sopro(a,o,{tipo:'highpass',de:1500,ate:2300,v:.02,t:3,em:.4,sobe:1.2});nota(a,o,{de:180,ate:330,v:.03,t:2.6,em:.3,sobe:1})},
  buzinha:(a,o)=>{for(const e of [0,.16])for(const f of [622,784])nota(a,o,{tipo:'square',de:f,v:.035,t:.12,em:e,sobe:.01})}
}
export function sonoro(toca=()=>{}){
  let g=null,espera=0
  function monta(ac,out){
    const s=()=>{const q=ac.createGain();q.gain.value=0;q.connect(out);return q},f=(tipo,hz,Q=.7)=>{const b=ac.createBiquadFilter();b.type=tipo;b.frequency.value=hz;b.Q.value=Q;return b},osc=(tipo,hz)=>{const o=ac.createOscillator();o.type=tipo;o.frequency.value=hz;o.start();return o},ru=()=>{const n=chia(ac);n.start(0,random());return n}
    const motor=s(),fm=f('lowpass',300,1.2),o1=osc('sawtooth',48),o2=osc('sawtooth',72.5),o3=osc('triangle',24);for(const o of [o1,o2,o3])o.connect(fm);fm.connect(motor)
    const jato=s(),fj=f('lowpass',500);ru().connect(fj).connect(jato);const ronco=s(),fr=f('bandpass',260,.6);ru().connect(fr).connect(ronco);const grave=s(),fg=f('lowpass',75,1);ru().connect(fg).connect(grave);const vento=s(),fv=f('bandpass',900,.5);ru().connect(fv).connect(vento)
    // Something far off, that goes on under it all in space.
    const coro=s(),fc=f('lowpass',700),vozes=[0,1,2,3].map(i=>{const o=osc(i&1?'triangle':'sine',110),h=ac.createGain();h.gain.value=.25;o.detune.value=(i-1.5)*5;o.connect(h).connect(fc);return o});fc.connect(coro)
    return {ac,out,motor,fm,o1,o2,o3,jato,fj,ronco,fr,grave,fg,vento,fv,coro,vozes,ac0:0}
  }
  const ACORDES=[[110,164.8,220,277.2],[98,146.8,220,246.9],[87.3,130.8,196,261.6],[98,146.8,196,293.7]]
  let relogio=0,acorde=-1
  return {
    toca(n,...x){const s=SONS[n];if(s)toca((a,o)=>s(a,o,...x))},
    // `gas` how hard it pushes, `v` how fast (0 to 1), `calor` the tearing of
    // the air, `tremor`, `vento`, and `vazio`: how much of it is out in space.
    passo(dt,{gas=0,v=0,calor=0,tremor=0,vento=0,vazio=0,vivo=1}={}){
      if(!g){espera-=dt;if(espera<=0){espera=.5;toca((ac,out)=>{g=monta(ac,out)})}if(!g)return}
      const T=g.ac.currentTime,p=(q,x,t=.09)=>q.setTargetAtTime(x,T,t);relogio+=dt
      p(g.motor.gain,vivo*(.05+.07*gas));p(g.fm.frequency,180+520*gas+260*v);p(g.o1.frequency,44+34*gas+22*v);p(g.o2.frequency,66.5+52*gas+33*v);p(g.o3.frequency,22+17*gas)
      p(g.jato.gain,vivo*(.012+.10*gas));p(g.fj.frequency,260+1500*gas*gas+500*v);p(g.ronco.gain,vivo*min(1,calor)*.62,.05);p(g.fr.frequency,170+360*calor+60*Math.sin(relogio*13)*calor);p(g.grave.gain,min(1.4,tremor*1.5),.04);p(g.vento.gain,vento*.05);p(g.fv.frequency,500+1300*vento)
      const k=Math.floor(relogio/9)%ACORDES.length;if(k!==acorde){acorde=k;g.vozes.forEach((o,i)=>o.frequency.setTargetAtTime(ACORDES[k][i],T,1.6))}p(g.coro.gain,vazio*.02,1.2)
    },
    // Where they are (sound/ambiente.js).
    lugar(quais,dt){lugar.passo(toca,quais,dt)},get soam(){return lugar.soam},
    cala(){lugar.passo(toca,{},1);if(g){const T=g.ac.currentTime;for(const q of [g.motor,g.jato,g.ronco,g.grave,g.vento,g.coro])q.gain.setTargetAtTime(0,T,.08)}}
  }
}
// A channel of one's own, for the page that has no game under it.
export function canal(){
  let ac=null,out=null,liga=true;try{liga=localStorage.getItem('swing-sound')!=='off'}catch{/* On. */}
  const abre=()=>{if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}const C=globalThis.AudioContext??globalThis.webkitAudioContext;if(!C)return;ac=new C();const c=ac.createDynamicsCompressor();c.threshold.value=-12;c.connect(ac.destination);out=ac.createGain();out.gain.value=liga?.8:0;out.connect(c)}
  for(const t of ['pointerdown','keydown','touchend'])addEventListener(t,abre,{capture:true})
  document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():ac.resume()).catch(()=>{})})
  return {toca(play){if(ac?.state==='running')play(ac,out)},get on(){return liga},muda(v=!liga){liga=v;if(out)out.gain.value=v?.8:0;try{localStorage.setItem('swing-sound',v?'on':'off')}catch{/* Not kept. */}return v}}
}
