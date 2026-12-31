// What the little friends say, made on the spot, as the fight's sounds are:
// each is played with (context, output).
function tom(ac,out,{at=0,type='triangle',de,por,ate,tempo,ganho,boca=null}){
  const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type
  o.frequency.setValueAtTime(de,t);if(por)o.frequency.exponentialRampToValueAtTime(por,t+tempo*.4);o.frequency.exponentialRampToValueAtTime(ate,t+tempo)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(ganho,t+Math.min(.02,tempo*.2));g.gain.setValueAtTime(ganho,t+tempo*.45);g.gain.exponentialRampToValueAtTime(.0001,t+tempo)
  if(boca){const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(boca[0],t);f.frequency.linearRampToValueAtTime(boca[1],t+tempo*.45);f.frequency.linearRampToValueAtTime(boca[2]??boca[0],t+tempo);o.connect(f).connect(g)}else o.connect(g)
  g.connect(out);o.start(t);o.stop(t+tempo+.03)
}
export const SONS={
  cachorro:()=>(ac,out)=>{for(const at of [0,.17])tom(ac,out,{at,type:'sawtooth',de:310,por:430,ate:170,tempo:.12,ganho:.34,boca:[600,1100,500]})},
  gato:()=>(ac,out)=>tom(ac,out,{type:'sawtooth',de:520,por:820,ate:430,tempo:.42,ganho:.20,boca:[800,1900,700]}),
  tartaruga:()=>(ac,out)=>{tom(ac,out,{type:'square',de:392,ate:388,tempo:.09,ganho:.07});tom(ac,out,{at:.11,type:'square',de:523,ate:519,tempo:.13,ganho:.07})},
  coelho:()=>(ac,out)=>{tom(ac,out,{type:'sine',de:420,ate:1180,tempo:.16,ganho:.18});tom(ac,out,{at:.12,type:'sine',de:1500,ate:1480,tempo:.05,ganho:.08})},
  calopsita:()=>(ac,out)=>{[[0,2100,2900],[.10,2600,2050],[.19,2300,3200]].forEach(([at,de,ate])=>tom(ac,out,{at,type:'sine',de,ate,tempo:.08,ganho:.12}))}
}
