// The fight's sounds, made on the spot: no files. Each is (context, output),
// played through the game's own effects channel (sound.js, effect).
let grain=null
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
export const sounds={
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
  cheer:()=>(ac,out)=>[523,659,784,1047].forEach((f,i)=>tone(ac,out,{at:i*.085,type:'triangle',from:f,to:f,gain:.15,time:.24}))
}
