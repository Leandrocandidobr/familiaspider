// The fight's sounds, made on the spot: no files. Each is (context, output),
// played through the game's own effects channel (sound.js, effect).
let grain=null
export const hum=ac=>noise(ac)
function noise(ac){
  if(!grain){
    grain=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate)
    const d=grain.getChannelData(0)
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
  }
  const s=ac.createBufferSource();s.buffer=grain;s.loop=true
  return s
}
function burst(ac,out,{at=0,type='bandpass',from,to=from,q=1,gain,time}){
  const t=ac.currentTime+at,s=noise(ac),f=ac.createBiquadFilter(),g=ac.createGain()
  f.type=type;f.Q.value=q
  f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+time)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.006,time*.2));g.gain.exponentialRampToValueAtTime(.0001,t+time)
  s.connect(f).connect(g).connect(out)
  s.start(t,Math.random()*.3);s.stop(t+time+.02)
}
function tone(ac,out,{at=0,type='sine',from,to,gain,time}){
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain()
  o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+time)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+time)
  o.connect(g).connect(out);o.start(t);o.stop(t+time+.02)
}
function voice(ac,out,{time,pitch,mouth,grit,gain,wobble=0}){
  const t=ac.currentTime,o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),n=noise(ac),ng=ac.createGain(),mix=ac.createGain(),bend=ac.createWaveShaper()
  o.type=o2.type='sawtooth';o2.detune.value=-1190
  pitch.forEach((f,i)=>{for(const x of [o,o2])i?x.frequency.exponentialRampToValueAtTime(f,t+time*i/(pitch.length-1)):x.frequency.setValueAtTime(f,t)})
  if(wobble){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=wobble;lg.gain.value=22;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+time)}
  const curve=new Float32Array(257);for(let i=0;i<257;i++){const x=i/128-1;curve[i]=Math.tanh(x*(1.5+6*grit))}
  bend.curve=curve;ng.gain.value=.25*grit
  o.connect(mix);o2.connect(mix);n.connect(ng).connect(mix);mix.gain.value=.5;mix.connect(bend)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+time*.14);g.gain.setValueAtTime(gain,t+time*.55);g.gain.exponentialRampToValueAtTime(.0001,t+time)
  for(let k=0;k<2;k++){
    const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=k?5:3.5
    mouth.forEach((m,i)=>i?f.frequency.linearRampToValueAtTime(m[k],t+time*i/(mouth.length-1)):f.frequency.setValueAtTime(m[k],t))
    bend.connect(f).connect(g)
  }
  const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=260;bend.connect(low).connect(g)
  g.connect(out);for(const x of [o,o2]){x.start(t);x.stop(t+time+.02)}n.start(t);n.stop(t+time+.02)
}
// Someone far off or near: placed left or right, and softer with distance.
const from=(ac,out,pan,gain)=>{const g=ac.createGain();g.gain.value=gain;const p=ac.createStereoPanner?.();if(p){p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p).connect(out)}else g.connect(out);return g}
// A short sung or shouted sound out of a mouth, from `at`.
function ah(ac,out,{at=0,time,pitch,mouth,gain,type='sawtooth',vib=0}){
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type
  pitch.forEach((f,i)=>i?o.frequency.linearRampToValueAtTime(f,t+time*i/(pitch.length-1)):o.frequency.setValueAtTime(f,t))
  if(vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=6.5;lg.gain.value=vib;l.connect(lg).connect(o.frequency);l.start(t);l.stop(t+time)}
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+Math.min(.05,time*.25));g.gain.setValueAtTime(gain,t+time*.6);g.gain.exponentialRampToValueAtTime(.0001,t+time)
  mouth.forEach(([f,q,k])=>{const b=ac.createBiquadFilter(),m=ac.createGain();b.type='bandpass';b.frequency.value=f;b.Q.value=q;m.gain.value=k;o.connect(b).connect(m).connect(g)})
  g.connect(out);o.start(t);o.stop(t+time+.03)
}
const A=[[780,6,1],[1250,8,.6],[2700,9,.25]],E=[[520,7,1],[1900,9,.5],[2600,9,.25]],O=[[460,6,1],[860,8,.7],[2500,9,.12]],U=[[330,7,1],[760,8,.5]]
export const sounds={
  // A body flat on the ground; a dodge; the tingle before a blow.
  baque:()=>(ac,out)=>{burst(ac,out,{time:.16,gain:.26,type:'lowpass',from:520,to:120,q:.8});tone(ac,out,{type:'sine',from:92,to:44,gain:.26,time:.15})},
  // A line to each side, and the throw of it.
  estilinga:()=>(ac,out)=>{tone(ac,out,{type:'triangle',from:420,to:96,gain:.30,time:.20});tone(ac,out,{type:'sawtooth',from:210,to:70,gain:.10,time:.16});burst(ac,out,{time:.46,gain:.34,type:'bandpass',from:420,to:2300,q:.9})},
  ferro:()=>(ac,out)=>{for(const [f,g] of [[392,.13],[1046,.09],[1760,.05]])tone(ac,out,{type:'triangle',from:f,to:f*.99,gain:g,time:.34});burst(ac,out,{time:.07,gain:.22,type:'bandpass',from:1500,to:700,q:1.2})},
  // Those of the four who came last (novatos-luta.js): a rocket going up; one that goes off; a
  // cracker let loose, and as it runs; water thrown; bubbles; something digging; a gun; thorns; a whistle.
  rojao:()=>(ac,out)=>{tone(ac,out,{type:'triangle',from:900,to:3400,gain:.16,time:.46});burst(ac,out,{type:'highpass',from:2600,to:5200,q:.7,gain:.20,time:.44})},
  estouro:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:4200,to:150,q:.8,gain:.60,time:.24});tone(ac,out,{type:'sine',from:210,to:52,gain:.40,time:.22});for(let i=0;i<6;i++)burst(ac,out,{at:.10+.05*i+.03*Math.random(),type:'highpass',from:3000+900*Math.random(),to:2600,q:1.2,gain:.11,time:.05})},
  buscape:()=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:1500,to:4600,q:1.1,gain:.30,time:.55});tone(ac,out,{type:'sawtooth',from:330,to:1250,gain:.06,time:.5})},
  chispa:()=>(ac,out)=>{burst(ac,out,{type:'highpass',from:4200,to:6800,q:.9,gain:.10,time:.20})},
  agua:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:2600,to:340,q:.6,gain:.42,time:.55});burst(ac,out,{at:.05,type:'bandpass',from:900,to:2400,q:.8,gain:.16,time:.40})},
  bolhas:()=>(ac,out)=>{for(let i=0;i<4;i++)tone(ac,out,{at:.055*i,type:'sine',from:260+110*i,to:640+170*i,gain:.12,time:.07})},
  cava:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:520,to:120,q:1.1,gain:.42,time:.36});for(let i=0;i<3;i++)burst(ac,out,{at:.08*i,type:'bandpass',from:700,to:420,q:2,gain:.14,time:.06})},
  canhao:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:1500,to:70,q:.8,gain:.62,time:.34});tone(ac,out,{type:'sine',from:128,to:38,gain:.62,time:.38})},
  espeta:()=>(ac,out)=>{for(let i=0;i<3;i++)tone(ac,out,{at:.028*i,type:'square',from:1900-320*i,to:640,gain:.055,time:.07});burst(ac,out,{type:'highpass',from:3600,to:5200,q:1,gain:.14,time:.09})},
  assobio:()=>(ac,out)=>{tone(ac,out,{type:'sine',from:1050,to:2150,gain:.16,time:.20});tone(ac,out,{at:.24,type:'sine',from:2150,to:1180,gain:.16,time:.36})},
  // Each blow of a run a note higher than the last; and the chord of the one that ends it.
  nota:(n=1)=>(ac,out)=>{const P=[0,2,4,7,9],k=n<16?n-1:10+(n-1)%5,f=392*2**((P[k%5]+12*Math.floor(k/5))/12);tone(ac,out,{type:'triangle',from:f,to:f*1.004,gain:.075,time:.16});tone(ac,out,{type:'sine',from:2*f,to:2*f,gain:.03,time:.10})},
  arremate:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:3200,to:90,q:.7,gain:.62,time:.42});tone(ac,out,{type:'sine',from:150,to:34,gain:.62,time:.46});[523,659,784,1047].forEach((f,i)=>tone(ac,out,{at:.03+.035*i,type:'triangle',from:f,to:f*1.003,gain:.10,time:.42}));burst(ac,out,{at:.05,type:'highpass',from:3400,to:6200,q:.6,gain:.10,time:.36})},
  esquiva:()=>(ac,out)=>{burst(ac,out,{time:.24,gain:.20,type:'bandpass',from:600,to:2600,q:1.4});tone(ac,out,{type:'triangle',from:420,to:980,gain:.09,time:.18})},
  sentido:()=>(ac,out)=>{for(const [k,f] of [1320,1760,1320].entries())tone(ac,out,{at:k*.055,type:'sine',from:f,to:f*1.04,gain:.07,time:.07})},
  // Fingers into brick; a street torn up; something heavy let fly.
  crava:()=>(ac,out)=>{burst(ac,out,{time:.13,gain:.30,type:'bandpass',from:900,to:260,q:1.1});tone(ac,out,{type:'sine',from:120,to:46,gain:.30,time:.16});burst(ac,out,{at:.05,time:.22,gain:.10,type:'highpass',from:2600})},
  arranca:()=>(ac,out)=>{burst(ac,out,{time:.62,gain:.34,type:'bandpass',from:240,to:1100,q:.8});burst(ac,out,{at:.08,time:.5,gain:.2,type:'lowpass',from:420});tone(ac,out,{type:'sawtooth',from:46,to:88,gain:.16,time:.55});for(let i=0;i<6;i++)burst(ac,out,{at:.08*i+.03,time:.05,gain:.16,type:'bandpass',from:1400+300*i,q:3})},
  salto:()=>(ac,out)=>{tone(ac,out,{type:'sine',from:52,to:190,gain:.34,time:.32});burst(ac,out,{time:.42,gain:.30,type:'bandpass',from:320,to:1900,q:.7});tone(ac,out,{at:.02,type:'triangle',from:70,to:34,gain:.42,time:.3})},
  // Those from elsewhere: a thought like a spark, a puff, a snort, wings, a
  // laugh behind a mask, and the tune every saucer has.
  psi:()=>(ac,out)=>{for(let i=0;i<5;i++)tone(ac,out,{at:i*.11,type:'sine',from:520+130*i,to:900+170*i,gain:.12,time:.12})},
  pluf:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:1900,to:180,q:.8,gain:.34,time:.24});tone(ac,out,{type:'sine',from:760,to:120,gain:.20,time:.2})},
  bufa:()=>(ac,out)=>{voice(ac,out,{time:.42,pitch:[86,70,58],mouth:[[380,820],[300,640]],grit:.9,gain:.6,wobble:22});burst(ac,out,{at:.34,type:'bandpass',from:900,to:420,q:.8,gain:.36,time:.34})},
  zumbido:(k=1)=>(ac,out)=>{const t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.085*k,t+.15);g.gain.linearRampToValueAtTime(.0001,t+.95);g.connect(out);for(const f of [172,177,346]){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o.frequency.value=f;l.frequency.value=9;lg.gain.value=11;l.connect(lg).connect(o.frequency);o.connect(g);o.start(t);l.start(t);o.stop(t+1);l.stop(t+1)}},
  risada:()=>(ac,out)=>{for(let i=0;i<6;i++)setTimeout(()=>{try{voice(ac,out,{time:.17,pitch:[430-34*i,300-26*i],mouth:[[820,1500],[640,1200]],grit:.25,gain:.34-.03*i})}catch{}},i*150)},
  buu:()=>(ac,out)=>voice(ac,out,{time:.9,pitch:[210,330,190],mouth:[[330,760],[300,640]],grit:.35,gain:.62,wobble:14}),
  teremim:()=>(ac,out)=>{const t=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sine';[[0,392],[.35,622],[.75,554],[1.15,784],[1.6,587],[2.2,831]].forEach(([at,f],i)=>i?o.frequency.exponentialRampToValueAtTime(f,t+at):o.frequency.setValueAtTime(f,t));l.frequency.value=6.4;lg.gain.value=17;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.22,t+.2);g.gain.setValueAtTime(.22,t+1.9);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);o.connect(g).connect(out);o.start(t);l.start(t);o.stop(t+2.6);l.stop(t+2.6)},
  desce:()=>(ac,out)=>{for(let i=0;i<7;i++)tone(ac,out,{at:i*.07,type:'triangle',from:1320*(.86**i),to:1240*(.86**i),gain:.10,time:.1})},
  naveCai:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:900,to:70,gain:.20,time:1.7});tone(ac,out,{type:'sine',from:1300,to:110,gain:.20,time:1.7});for(let i=0;i<9;i++)burst(ac,out,{at:i*.17,type:'bandpass',from:1500,to:500,q:2,gain:.16,time:.1})},
  mu:()=>(ac,out)=>voice(ac,out,{time:1.25,pitch:[128,168,150,108],mouth:[[260,620],[420,900],[380,820],[280,640]],grit:.32,gain:.62,wobble:5}),
  // The wind off something heavy going round on a line.
  sopro:(k=1)=>(ac,out)=>{burst(ac,out,{from:240,to:950*(.7+.5*k),q:1.1,gain:.24*k,time:.2});burst(ac,out,{at:.1,type:'lowpass',from:700,to:160,q:.7,gain:.18*k,time:.18})},
  cheio:()=>(ac,out)=>{tone(ac,out,{type:'square',from:330,to:660,gain:.07,time:.14});tone(ac,out,{at:.08,type:'triangle',from:660,to:990,gain:.10,time:.2})},
  vazio:()=>(ac,out)=>{tone(ac,out,{type:'triangle',from:150,to:95,gain:.12,time:.09})},
  pronto:()=>(ac,out)=>{tone(ac,out,{type:'sine',from:880,to:1320,gain:.06,time:.09})},

  mola:()=>(ac,out)=>{tone(ac,out,{type:'triangle',from:180,to:620,gain:.17,time:.16});tone(ac,out,{at:.10,type:'triangle',from:560,to:300,gain:.10,time:.2})},
  bipe:()=>(ac,out)=>tone(ac,out,{type:'square',from:1180,to:1180,gain:.06,time:.05}),
  // Tyres that are held back; the bell of a bank; the last seconds of a clock.
  freada:(k=1)=>(ac,out)=>{for(const [f,g] of [[1480,.055],[2130,.030],[960,.040]])tone(ac,out,{type:'sawtooth',from:f*(.94+.1*Math.random()),to:f*.72,gain:g*k,time:.30+.25*k});burst(ac,out,{type:'bandpass',from:2300,to:900,q:1.8,gain:.22*k,time:.30+.30*k})},
  campainha:(k=1)=>(ac,out)=>{for(let i=0;i<14;i++)for(const [f,g] of [[2090,.050],[3140,.026]])tone(ac,out,{at:i*.062,type:'triangle',from:f,to:f*.98,gain:g*k,time:.06})},
  tique:(k=1)=>(ac,out)=>{tone(ac,out,{type:'square',from:880*k,to:860*k,gain:.055,time:.045});burst(ac,out,{type:'highpass',from:4200,to:3000,q:.8,gain:.05,time:.03})},
  ima:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:70,to:210,gain:.12,time:.95});tone(ac,out,{type:'sine',from:220,to:660,gain:.09,time:.95})},
  // A wall gone through; a building down; put up again; the air broken.
  rompe:(k=1)=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:2600,to:160,q:.6,gain:.62*k,time:.42});tone(ac,out,{from:120,to:34,gain:.55*k,time:.38});for(let i=0;i<6;i++)burst(ac,out,{at:.08+.07*i+.03*Math.random(),type:'bandpass',from:1500+900*Math.random(),to:500,q:1.6,gain:.14*k,time:.09})},
  desaba:(k=1)=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:420,to:70,q:.7,gain:.75*k,time:3.6});burst(ac,out,{at:.7,type:'lowpass',from:900,to:120,q:.6,gain:.5*k,time:2.6});tone(ac,out,{at:.75,from:62,to:26,gain:.6*k,time:2.4});for(let i=0;i<14;i++)burst(ac,out,{at:.5+2.4*Math.random(),type:'bandpass',from:700+1500*Math.random(),to:260,q:1.3,gain:.13*k,time:.14})},
  refaz:()=>(ac,out)=>{[392,494,587,784,988,1175].forEach((f,i)=>tone(ac,out,{at:.18*i,type:'triangle',from:f,to:f*1.01,gain:.13,time:.6}));burst(ac,out,{type:'bandpass',from:240,to:2400,q:.7,gain:.12,time:1.6})},
  // The giant out of the river (game/maremoto). The siren over the city; a foot
  // of his; his voice; his eyes, filling and firing; the door, open and shut;
  // the wave; a crystal struck, and one gone.
  // The calls (game/chamados): two notes on the telephone; the fire engine,
  // going round the corner; a fire that crackles; the hose; a cat, a dog; a
  // child who has lost their mother, and one who has found her.
  chamada:()=>(ac,out)=>{[[784,0],[1047,.13],[784,.34],[1047,.47]].forEach(([f,at])=>{tone(ac,out,{at,type:'triangle',from:f,to:f,gain:.17,time:.16});tone(ac,out,{at,type:'sine',from:2*f,to:2*f,gain:.05,time:.12})})},
  bombeiros:(g=1)=>(ac,out)=>{for(let i=0;i<6;i++){const f=i%2?587:440;tone(ac,out,{at:i*.42,type:'sawtooth',from:f,to:f*.995,gain:.055*g,time:.42});tone(ac,out,{at:i*.42,type:'square',from:f,to:f,gain:.022*g,time:.42})}},
  crepita:(g=1)=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:340+120*Math.random(),to:220,q:.5,gain:.16*g,time:.8});for(let i=0;i<4;i++)burst(ac,out,{at:.75*Math.random(),type:'highpass',from:1800+2200*Math.random(),to:1500,q:1.5,gain:.16*g*Math.random(),time:.018+.03*Math.random()})},
  mangueira:(g=1)=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:1500,to:1900,q:.5,gain:.17*g,time:.62});burst(ac,out,{type:'highpass',from:3800,to:4200,q:.6,gain:.07*g,time:.6})},
  miado:(k=1)=>(ac,out)=>{const v=.92+.2*Math.random();voice(ac,out,{time:.62*k,pitch:[520*v,760*v,690*v,430*v],mouth:[[420,1900],[900,2100],[760,1500],[380,1200]],grit:.05,gain:.16})},
  latido:()=>(ac,out)=>{for(const at of [0,.2])setTimeout(()=>{try{voice(ac,out,{time:.14,pitch:[300,420,210],mouth:[[700,1500],[900,1700],[500,1200]],grit:.5,gain:.24})}catch{/* Gone. */}},at*1000)},
  choro:(pan=0,g=1)=>(ac,out)=>{const o=from(ac,out,pan,g);for(let i=0;i<3;i++)setTimeout(()=>{try{voice(ac,o,{time:.42,pitch:[560,640,470],mouth:[[620,1500],[520,1300],[380,1100]],grit:.06,gain:.13})}catch{/* Gone. */}},i*430)},
  oba:(pan=0,g=1)=>(ac,out)=>{const o=from(ac,out,pan,g);voice(ac,o,{time:.55,pitch:[430,620,840,760],mouth:[[420,900],[700,1300],[850,1600],[600,1400]],grit:.04,gain:.17})},
  sirene:()=>(ac,out)=>{const t=ac.currentTime,g=ac.createGain(),l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=1500;for(const [r,v] of [[1,.10],[1.004,.10],[.5,.07]]){const o=ac.createOscillator(),a=ac.createGain();o.type='sawtooth';a.gain.value=v;o.frequency.setValueAtTime(210*r,t);o.frequency.exponentialRampToValueAtTime(560*r,t+1.1);o.frequency.setValueAtTime(560*r,t+1.7);o.frequency.exponentialRampToValueAtTime(200*r,t+3.1);o.connect(a).connect(l);o.start(t);o.stop(t+3.2)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(1.5,t+.35);g.gain.setValueAtTime(1.5,t+2.3);g.gain.linearRampToValueAtTime(.0001,t+3.15);l.connect(g).connect(out)},
  passada:()=>(ac,out)=>{tone(ac,out,{from:74,to:17,gain:1.25,time:1.25});tone(ac,out,{at:.03,from:118,to:30,gain:.7,time:.55});burst(ac,out,{type:'lowpass',from:900,to:46,q:.6,gain:1.1,time:1.1});burst(ac,out,{at:.12,type:'bandpass',from:2600,to:420,q:.5,gain:.42,time:1.7});for(let i=0;i<7;i++)burst(ac,out,{at:.35+.14*i+.08*Math.random(),type:'highpass',from:3600+1500*Math.random(),to:1800,q:.6,gain:.07,time:.22})},
  rugidao:(k=1)=>(ac,out)=>{voice(ac,out,{time:2.9,pitch:[38,74,82,66,30],mouth:[[260,520],[430,760],[520,900],[360,640],[220,420]],grit:1,gain:1.0*k,wobble:9});voice(ac,out,{time:2.5,pitch:[58,112,121,92,44],mouth:[[420,900],[640,1180],[720,1300],[430,820]],grit:1,gain:.42*k,wobble:15});tone(ac,out,{from:46,to:22,gain:.9*k,time:2.6});burst(ac,out,{at:.1,type:'lowpass',from:620,to:90,q:.5,gain:.65*k,time:2.4})},
  carga:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:90,to:720,gain:.16,time:1.45});tone(ac,out,{type:'square',from:180,to:1440,gain:.05,time:1.45});tone(ac,out,{type:'sine',from:360,to:2200,gain:.12,time:1.45});burst(ac,out,{type:'bandpass',from:400,to:5200,q:2.4,gain:.22,time:1.45})},
  laserzao:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:132+8*Math.random(),to:118,gain:.17,time:.15});tone(ac,out,{type:'square',from:66,to:62,gain:.14,time:.15});tone(ac,out,{type:'sawtooth',from:1290,to:900,gain:.030,time:.12});burst(ac,out,{type:'bandpass',from:2200,to:1400,q:.8,gain:.17,time:.13})},
  portalzao:()=>(ac,out)=>{for(const [r,g] of [[1,.20],[1.5,.13],[2.01,.09],[3.02,.05]])tone(ac,out,{type:r>1.9?'sine':'triangle',from:58*r,to:190*r,gain:g*1.6,time:3.0});burst(ac,out,{type:'bandpass',from:160,to:3000,q:1.1,gain:.42,time:2.6});burst(ac,out,{at:.2,type:'lowpass',from:300,to:80,q:.7,gain:.8,time:2.8});for(let i=0;i<10;i++)tone(ac,out,{at:.2*i+.1*Math.random(),type:'sine',from:900+1500*Math.random(),to:500,gain:.05,time:.4})},
  fechaportal:()=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:3200,to:120,q:.9,gain:.5,time:1.0});tone(ac,out,{type:'triangle',from:520,to:36,gain:.5,time:1.05});tone(ac,out,{at:1.0,from:120,to:20,gain:1.2,time:1.2});burst(ac,out,{at:1.0,type:'lowpass',from:3600,to:80,q:.4,gain:.9,time:1.1})},
  ondona:(k=1)=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:260,to:1500,q:.4,gain:.85*k,time:1.6});burst(ac,out,{at:.7,type:'bandpass',from:1700,to:380,q:.35,gain:.7*k,time:2.6});burst(ac,out,{at:.9,type:'highpass',from:4200,to:1900,q:.4,gain:.20*k,time:2.3});tone(ac,out,{from:52,to:28,gain:.8*k,time:2.2})},
  trovao:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:900,to:60,q:.5,gain:.42,time:2.4});burst(ac,out,{at:.18,type:'lowpass',from:380,to:50,q:.6,gain:.42,time:2.8})},
  cristal:(k=1)=>(ac,out)=>{const v=.9+.25*Math.random();for(const [f,g] of [[1480,.13],[2217,.10],[3322,.07],[4980,.035]])tone(ac,out,{type:'sine',from:f*v,to:f*v*.992,gain:g*k,time:.42});burst(ac,out,{type:'highpass',from:5200,to:3600,q:.8,gain:.24*k,time:.06})},
  quebracristal:()=>(ac,out)=>{burst(ac,out,{type:'highpass',from:2600,to:6400,q:.5,gain:.75,time:.5});for(let i=0;i<26;i++){const f=1500+4200*Math.random();tone(ac,out,{at:.02+.9*Math.random()**1.7,type:'sine',from:f,to:f*.985,gain:.085,time:.3+.4*Math.random()})}tone(ac,out,{type:'triangle',from:2400,to:220,gain:.22,time:.9})},
  estrondo:()=>(ac,out)=>{tone(ac,out,{from:95,to:28,gain:.62,time:.7});burst(ac,out,{type:'lowpass',from:1500,to:90,q:.5,gain:.5,time:.75})},
  voa:()=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:260,to:1300,q:.7,gain:.26,time:.5})},
  raio:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:880,to:520,gain:.085,time:.16});tone(ac,out,{type:'square',from:1760,to:1300,gain:.03,time:.16});burst(ac,out,{type:'highpass',from:3200,to:2400,q:.7,gain:.06,time:.16})},
  // Down on a cushion; the lift's two notes and its door.
  senta:()=>(ac,out)=>{burst(ac,out,{type:'lowpass',from:900,to:180,q:.7,gain:.30,time:.22});tone(ac,out,{from:150,to:70,gain:.22,time:.14})},
  elevador:()=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:300,to:900,q:.8,gain:.10,time:.55});tone(ac,out,{at:.42,from:784,to:780,gain:.20,time:.5});tone(ac,out,{at:.62,from:1047,to:1040,gain:.20,time:.8})},
  hohoho:()=>(ac,out)=>[0,.42,.84].forEach((at,i)=>{ah(ac,out,{at,time:.36,pitch:[118-6*i,98-8*i,70-6*i],mouth:[[430,4,1.5],[800,6,.9],[190,2,1.6]],gain:1.5});burst(ac,out,{at,from:900,to:420,q:1,gain:.16,time:.09})}),
  sinos:()=>(ac,out)=>{for(let i=0;i<9;i++)for(const [f,g] of [[2637,.10],[3951,.06],[5274,.04]])tone(ac,out,{at:i*.13,type:'sine',from:f*(1+.004*(i%2)),to:f,gain:g*(i%2?.7:1),time:.22})
    ;[659,659,659,0,659,659,659,0,659,784,523,587,659].forEach((f,i)=>f&&tone(ac,out,{at:i*.17,type:'triangle',from:f*2,to:f*2,gain:.13,time:.2}))},
  neve:()=>(ac,out)=>{burst(ac,out,{type:'highpass',from:2400,to:5200,q:.6,gain:.32,time:.22});burst(ac,out,{type:'lowpass',from:1200,to:200,q:.5,gain:.6,time:.16});[1568,2093,2637].forEach((f,i)=>tone(ac,out,{at:.03+.05*i,type:'triangle',from:f,to:f,gain:.09,time:.18}))},
  tonto:()=>(ac,out)=>{for(let i=0;i<8;i++)tone(ac,out,{at:i*.14,type:'sine',from:i%2?880:1175,to:i%2?1175:880,gain:.12,time:.15})},
  // The line let go: a twang, and the air past it.
  solta:()=>(ac,out)=>{tone(ac,out,{type:'triangle',from:330,to:96,gain:.34,time:.22});tone(ac,out,{type:'sawtooth',from:660,to:190,gain:.06,time:.14});burst(ac,out,{at:.02,from:600,to:3000,q:1.2,gain:.34,time:.3})},
  // Round and round in the air.
  giro:()=>(ac,out)=>{for(let i=0;i<4;i++)burst(ac,out,{at:i*.15,from:500+160*i,to:1700+260*i,q:1.6,gain:.36,time:.17})},
  // Down on the ground, as hard as `k` says; on a wall, hands and feet.
  pouso:(k=1)=>(ac,out)=>{tone(ac,out,{from:130,to:38,gain:.8*k,time:.22});burst(ac,out,{type:'lowpass',from:1500,to:160,q:.5,gain:.7*k,time:.16});burst(ac,out,{at:.03,from:2600,to:900,q:.8,gain:.16*k,time:.2})},
  mao:()=>(ac,out)=>{const v=.85+.3*Math.random();tone(ac,out,{from:210*v,to:90,gain:.34,time:.07});burst(ac,out,{from:1700*v,to:700,q:1.2,gain:.26,time:.06})},
  // Someone in the street: glad to see a hero, frightened, or only talking.
  viva:(pan=0,g=1)=>(ac,out)=>{const o=from(ac,out,pan,g),h=Math.random()<.5?1:.55,p=(330+90*Math.random())*h,k=Math.random()
    if(k<.5){ah(ac,o,{time:.2,pitch:[p,p*1.15],mouth:E,gain:.7});ah(ac,o,{at:.2,time:.62,pitch:[p*1.25,p*1.5,p*1.1],mouth:A,gain:.95,vib:7})}
    else ah(ac,o,{time:.75,pitch:[p*.95,p*1.6,p*1.45],mouth:U,gain:.95,vib:6})},
  susto:(pan=0,g=1)=>(ac,out)=>{const o=from(ac,out,pan,g),p=(520+240*Math.random())*(Math.random()<.65?1:.5);ah(ac,o,{time:.85,pitch:[p*.8,p*1.45,p*1.3,p*.9],mouth:A,gain:.95,vib:14})},
  conversa:(pan=0,g=1)=>(ac,out)=>{const o=from(ac,out,pan,g),h=Math.random()<.5?1:.56,p=215*h*(1+.25*Math.random());let at=0;for(let i=0,n=4+Math.floor(5*Math.random());i<n;i++){const d=.09+.10*Math.random();ah(ac,o,{at,time:d,pitch:[p*(1+.2*Math.random()),p*(.85+.3*Math.random())],mouth:[A,E,O,U][Math.floor(Math.random()*4)],gain:.6});at+=d+.03+(Math.random()<.2?.14:0)}},
  // A car pulling away.
  acelera:(pan=0,g=1)=>(ac,out)=>{const o=from(ac,out,pan,g),t=ac.currentTime,s=ac.createOscillator(),s2=ac.createOscillator(),l=ac.createBiquadFilter(),a=ac.createGain();s.type=s2.type='sawtooth'
    for(const [x,r] of [[s,1],[s2,.503]]){x.frequency.setValueAtTime(62*r,t);x.frequency.linearRampToValueAtTime(150*r,t+.75);x.frequency.setValueAtTime(98*r,t+.8);x.frequency.linearRampToValueAtTime(190*r,t+1.9);x.connect(l)}
    l.type='lowpass';l.frequency.setValueAtTime(420,t);l.frequency.linearRampToValueAtTime(1300,t+1.8);l.Q.value=1.4;a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(.4,t+.15);a.gain.setValueAtTime(.4,t+1.3);a.gain.exponentialRampToValueAtTime(.0001,t+2.1);l.connect(a).connect(o);for(const x of [s,s2]){x.start(t);x.stop(t+2.15)}burst(ac,o,{type:'lowpass',from:500,to:1400,q:.6,gain:.25,time:1.6})},
  // A great shout with the whole chest behind it.
  grito:()=>(ac,out)=>{voice(ac,out,{time:1.7,pitch:[70,150,132,120,58],mouth:[[620,980],[820,1240],[760,1150],[430,760]],grit:1,gain:.95,wobble:18});tone(ac,out,{from:64,to:30,gain:.7,time:1.3});burst(ac,out,{at:.1,type:'lowpass',from:900,to:120,q:.5,gain:.5,time:1.2})},
  swish:(k=1)=>(ac,out)=>burst(ac,out,{from:700,to:2400*k,q:1.4,gain:.16,time:.13}),
  // A body blow: a low thump, a slap over it, and a rattle of tin.
  hit:(k=1)=>(ac,out)=>{
    const v=.92+.16*Math.random()
    tone(ac,out,{from:190*v,to:48,gain:.75*k,time:.17})
    burst(ac,out,{type:'lowpass',from:2600*v,to:380,q:.6,gain:.62*k,time:.09})
    burst(ac,out,{from:1500*v,to:900,q:2,gain:.3*k,time:.05})
    tone(ac,out,{at:.008,type:'triangle',from:640*v,to:430,gain:.07*k,time:.16})
  },
  heavy:()=>(ac,out)=>{
    tone(ac,out,{from:150,to:32,gain:1,time:.38})
    burst(ac,out,{type:'lowpass',from:3400,to:180,q:.5,gain:.85,time:.2})
    burst(ac,out,{at:.02,from:900,to:260,q:1,gain:.4,time:.24})
    tone(ac,out,{at:.01,type:'square',from:310,to:120,gain:.06,time:.2})
  },
  dent:(k=1)=>(ac,out)=>{
    tone(ac,out,{from:130,to:46,gain:.8*k,time:.2});burst(ac,out,{type:'lowpass',from:3000,to:300,q:.7,gain:.7*k,time:.13})
    for(let i=0;i<4;i++)tone(ac,out,{at:.01+.03*i,type:'triangle',from:420+500*Math.random(),to:260,gain:.10*k,time:.22})
  },
  clang:()=>(ac,out)=>{for(const [f,g] of [[620,.2],[1370,.13],[2210,.09],[3350,.05]])tone(ac,out,{type:'triangle',from:f,to:f*.985,gain:g,time:.5});burst(ac,out,{from:3200,to:1800,q:2,gain:.4,time:.04})},
  boom:(k=1)=>(ac,out)=>{
    tone(ac,out,{from:110,to:22,gain:.7*k,time:1});burst(ac,out,{type:'lowpass',from:5200,to:120,q:.4,gain:.7*k,time:.6});burst(ac,out,{at:.05,type:'lowpass',from:900,to:60,q:.5,gain:.9*k,time:1.3})
    for(let i=0;i<8;i++)burst(ac,out,{at:.25+.09*i+.05*Math.random(),from:1800+1800*Math.random(),to:900,q:5,gain:.13*k*(1-i*.1),time:.06})
  },
  zap:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:1500,to:260,gain:.09,time:.16});tone(ac,out,{type:'square',from:2300,to:500,gain:.03,time:.1})},
  squelch:()=>(ac,out)=>{for(let i=0;i<6;i++)burst(ac,out,{at:.035*i,type:'bandpass',from:300+260*Math.random(),to:1100+900*Math.random(),q:6,gain:.5,time:.07});tone(ac,out,{from:240,to:60,gain:.5,time:.28})},
  // Voices, from a buzz of the throat through the shape of a mouth.
  roar:()=>(ac,out)=>{voice(ac,out,{time:1.35,pitch:[74,138,118,50],mouth:[[560,880],[800,1180],[480,820]],grit:.95,gain:.9,wobble:12});tone(ac,out,{from:70,to:32,gain:.6,time:1})},
  gurgle:()=>(ac,out)=>{voice(ac,out,{time:.95,pitch:[150,64,118,48],mouth:[[380,1500],[260,700],[640,1900]],grit:1,gain:.5,wobble:27});for(let i=0;i<9;i++)burst(ac,out,{at:.08*i+.04*Math.random(),from:240+300*Math.random(),to:760,q:9,gain:.3,time:.06})},
  zoom:()=>(ac,out)=>{voice(ac,out,{time:.42,pitch:[210,330,290],mouth:[[600,1150],[800,1300]],grit:.2,gain:.4});burst(ac,out,{from:500,to:5200,q:1.2,gain:.3,time:.3});burst(ac,out,{at:.06,type:'highpass',from:6000,to:2500,q:.7,gain:.14,time:.2})},
  // The line leaving the hand: a snap, a hiss, and the catch.
  teia:()=>(ac,out)=>{
    burst(ac,out,{type:'highpass',from:5200,to:1700,q:.8,gain:.34,time:.05});burst(ac,out,{at:.02,from:1300,to:5600,q:2.6,gain:.3,time:.15})
    tone(ac,out,{at:.12,type:'triangle',from:760,to:240,gain:.12,time:.12});tone(ac,out,{at:.15,from:170,to:90,gain:.25,time:.1})
  },
  gosma:()=>(ac,out)=>{for(let i=0;i<4;i++)burst(ac,out,{at:.03*i,from:260+200*Math.random(),to:1500,q:5,gain:.32,time:.09});tone(ac,out,{at:.02,from:180,to:420,gain:.22,time:.16});tone(ac,out,{at:.16,from:150,to:70,gain:.3,time:.1})},
  // A car's horn: two notes of its own, once long or twice short.
  buzina:(pan=0,id=0)=>(ac,out)=>{
    const p=ac.createStereoPanner?.();if(p){p.pan.value=pan*.8;p.connect(out)}
    const to=p??out,t=ac.currentTime,f=[392,349,440,330,415][id%5],two=id%2
    for(const [at,time] of two?[[0,.13],[.2,.32]]:[[0,.55]])for(const r of [1,1.255]){
      const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type='sawtooth';o.frequency.value=f*r;l.type='lowpass';l.frequency.value=2300;l.Q.value=1.5
      g.gain.setValueAtTime(.0001,t+at);g.gain.linearRampToValueAtTime(.17,t+at+.015);g.gain.setValueAtTime(.17,t+at+time-.03);g.gain.linearRampToValueAtTime(.0001,t+at+time)
      o.connect(l).connect(g).connect(to);o.start(t+at);o.stop(t+at+time+.02)
    }
  },
  // A courier's two quick beeps.
  bibi:(pan=0,id=0)=>(ac,out)=>{
    const p=ac.createStereoPanner?.();if(p){p.pan.value=pan*.8;p.connect(out)}
    const t=ac.currentTime,f=[620,660,585][id%3]
    for(const at of id%2?[0,.14]:[0,.12,.24]){
      const o=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter();o.type='square';o.frequency.value=f;l.type='bandpass';l.frequency.value=1500;l.Q.value=.8
      g.gain.setValueAtTime(.0001,t+at);g.gain.linearRampToValueAtTime(.15,t+at+.008);g.gain.setValueAtTime(.15,t+at+.06);g.gain.linearRampToValueAtTime(.0001,t+at+.085)
      o.connect(l).connect(g).connect(p??out);o.start(t+at);o.stop(t+at+.1)
    }
  },
  // Two great palms together: a crack, then the roll of it.
  thunder:()=>(ac,out)=>{
    burst(ac,out,{type:'highpass',from:1800,to:900,q:.4,gain:.8,time:.07})
    tone(ac,out,{from:120,to:26,gain:1,time:.7})
    burst(ac,out,{at:.03,type:'lowpass',from:1500,to:90,q:.4,gain:.8,time:.55})
    burst(ac,out,{at:.18,type:'lowpass',from:600,to:70,q:.4,gain:.4,time:.55})
  },
  quake:(k=1)=>(ac,out)=>{
    tone(ac,out,{from:95,to:24,gain:k,time:.6})
    burst(ac,out,{type:'lowpass',from:1900,to:110,q:.5,gain:.8*k,time:.4})
    for(let i=0;i<6;i++)burst(ac,out,{at:.08+.07*i,from:500+500*Math.random(),to:260,q:1.5,gain:.2*k*(1-i*.12),time:.07})
  },
  whirl:()=>(ac,out)=>{
    burst(ac,out,{from:300,to:2600,q:1.6,gain:.3,time:.7})
    burst(ac,out,{at:.5,from:2600,to:700,q:1.6,gain:.26,time:.8})
    for(let i=0;i<9;i++)burst(ac,out,{at:.1*i+.04*Math.random(),type:'highpass',from:5200,to:2600,q:.7,gain:.1,time:.04})
  },
  suit:()=>(ac,out)=>{
    burst(ac,out,{from:500,to:3400,q:1.2,gain:.2,time:.2})
    ;[392,587,784].forEach((f,i)=>tone(ac,out,{at:i*.055,type:'triangle',from:f,to:f,gain:.13,time:.2}))
  },
  // Falling to bits.
  scrap:()=>(ac,out)=>{
    for(let i=0;i<7;i++){
      const at=.03+i*.055+.03*Math.random(),f=500+1500*Math.random()
      tone(ac,out,{at,type:'triangle',from:f,to:f*.8,gain:.11*(1-i*.1),time:.12})
      burst(ac,out,{at,from:f*2,to:f,q:4,gain:.12*(1-i*.1),time:.05})
    }
  },
  rope:()=>(ac,out)=>{
    burst(ac,out,{from:900,to:4200,q:2.4,gain:.22,time:.15})
    tone(ac,out,{at:.1,type:'triangle',from:520,to:180,gain:.12,time:.16})
  },
  wrap:()=>(ac,out)=>{
    for(let i=0;i<3;i++)burst(ac,out,{at:i*.06,from:1200+500*i,to:3000,q:2,gain:.17,time:.07})
  },
  alert:()=>(ac,out)=>{
    tone(ac,out,{type:'triangle',from:880,to:900,gain:.1,time:.08})
    tone(ac,out,{at:.09,type:'triangle',from:1320,to:1330,gain:.1,time:.1})
  },
  // --- The communicator (game/alianca) ---
  // A syllable, for whoever has no voice of their own.
  voz:(f=220)=>(ac,out)=>{const p=f*(.88+.30*Math.random());tone(ac,out,{type:'triangle',from:p,to:p*.93,gain:.075,time:.07});tone(ac,out,{type:'square',from:p*2,to:p*1.9,gain:.012,time:.05})},
  radio:()=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:2400,to:1500,q:1.1,gain:.16,time:.13});tone(ac,out,{at:.12,type:'square',from:1240,to:1240,gain:.035,time:.06});tone(ac,out,{at:.20,type:'square',from:1660,to:1660,gain:.035,time:.08})},
  chiado:()=>(ac,out)=>{burst(ac,out,{type:'bandpass',from:3000,to:1700,q:.9,gain:.11,time:.2});burst(ac,out,{at:.16,type:'highpass',from:4200,to:5200,q:.6,gain:.05,time:.12})},
  interfere:()=>(ac,out)=>{for(let i=0;i<7;i++){const f=300+2600*Math.random();tone(ac,out,{at:i*.055,type:'sawtooth',from:f,to:f*(.3+1.4*Math.random()),gain:.07,time:.07})}burst(ac,out,{type:'bandpass',from:900,to:4200,q:.7,gain:.24,time:.42});tone(ac,out,{at:.1,type:'sawtooth',from:90,to:48,gain:.22,time:.5})},
  toca:()=>(ac,out)=>{for(const at of [0,.34])for(const [k,f] of [880,1109,880,1109].entries()){tone(ac,out,{at:at+k*.055,type:'triangle',from:f,to:f,gain:.17,time:.06});tone(ac,out,{at:at+k*.055,type:'sine',from:f*2,to:f*2,gain:.05,time:.06})}},
  apaga:()=>(ac,out)=>{tone(ac,out,{type:'sawtooth',from:420,to:28,gain:.30,time:1.5});tone(ac,out,{type:'sine',from:210,to:22,gain:.5,time:1.6});burst(ac,out,{type:'lowpass',from:2600,to:90,q:.6,gain:.3,time:1.1})},
  luz:()=>(ac,out)=>{tone(ac,out,{type:'sine',from:70,to:420,gain:.35,time:1.0});[523,659,784,1047,1319].forEach((f,i)=>{tone(ac,out,{at:.35+i*.09,type:'triangle',from:f,to:f,gain:.15,time:.5});tone(ac,out,{at:.35+i*.09,type:'sine',from:2*f,to:2*f,gain:.05,time:.6})});burst(ac,out,{at:.3,type:'highpass',from:3000,to:7000,q:.5,gain:.12,time:.9})},
  // The gong of the arena.
  gongo:()=>(ac,out)=>{for(const [f,g,l] of [[98,.42,2.6],[149,.26,2.2],[236,.17,1.7],[313,.12,1.3],[527,.07,.8],[811,.04,.5]])tone(ac,out,{type:'sine',from:f*1.03,to:f,gain:g,time:l});burst(ac,out,{type:'bandpass',from:1500,to:260,q:.8,gain:.22,time:.4})},
  carimbo:()=>(ac,out)=>{burst(ac,out,{at:.12,type:'lowpass',from:1500,to:120,q:.6,gain:.7,time:.16});tone(ac,out,{at:.12,from:170,to:46,gain:.8,time:.22})},
  cheer:()=>(ac,out)=>[523,659,784,1047].forEach((f,i)=>tone(ac,out,{at:i*.085,type:'triangle',from:f,to:f,gain:.15,time:.24}))
}
// Evened out by measure: the soft ones up to where they are heard over the
// music, the great voices a little down.
const VOLUME={swish:4.5,giro:4,rope:3.2,wrap:4,whirl:2.6,teia:1.7,solta:1.8,viva:2.2,conversa:1.7,bibi:2,buzina:1.6,cheer:2,alert:1.8,scrap:2.2,suit:1.8,sinos:2,zap:2.5,tonto:2,mao:1.4,hohoho:.6,grito:.75,roar:.75}
for(const name in VOLUME){
  const made=sounds[name],k=VOLUME[name]
  sounds[name]=(...args)=>{const go=made(...args);return (ac,out)=>{const g=ac.createGain();g.gain.value=k;g.connect(out);go(ac,g)}}
}
