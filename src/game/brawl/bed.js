// What sounds all the time, made on the spot like the fight's own blows
// (sounds.js): the wind in the ears by speed, the city in motion down in the
// streets, and the fight's music, whose parts come in one by one as the
// robots gather, all of them in the arena.
import {hum} from './sounds.js'

const TEMPO=138,STEP=60/TEMPO/4
// Sixteen steps a bar, four bars; x plays, - rests.
const KICK=['x---x---x---x-x-','x---x---x---x---','x--xx---x---x-x-','x---x-x-x--xx-xx'],SNARE=['----x-------x---','----x-------x--x','----x-------x---','----x--x-x--x-xx']
const HAT='x-xxx-x-x-xxx-xx',BASS=[[0,0,-1,0,0,-1,3,-1,0,0,-1,0,5,-1,3,-1],[-4,-4,-1,-4,-4,-1,0,-1,-4,-4,-1,-4,3,-1,0,-1],[-2,-2,-1,-2,-2,-1,2,-1,-2,-2,-1,-2,5,-1,2,-1],[0,0,-1,0,0,-1,3,-1,7,7,-1,5,3,-1,2,-1]]
const LEAD=[[12,-1,-1,-1,15,-1,-1,17,-1,-1,19,-1,-1,-1,-1,-1],[20,-1,-1,-1,19,-1,-1,15,-1,-1,12,-1,-1,-1,-1,-1],[14,-1,-1,-1,17,-1,-1,19,-1,-1,22,-1,-1,-1,-1,-1],[24,-1,-1,22,-1,-1,19,-1,17,-1,15,-1,14,-1,-1,-1]]
const CHORD=[[0,7,12,15],[-4,3,8,12],[-2,5,10,14],[-5,2,7,11]]
const note=n=>73.42*2**(n/12)

// How near the water is, 0 to 1: a lake's edge (`beiras`, [x, z, radius]), or where the ground ends.
const RUMOS=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
export function beira(ctx,x,z){
  if(ctx.beiras){let d=1e9;for(const [a,b,r] of ctx.beiras)d=Math.min(d,Math.hypot(x-a,z-b)-r);return Math.min(1,Math.max(0,1-d/55))}
  if(!ctx.waterAt)return 0;if(ctx.waterAt(x,z))return 1
  for(const r of [18,38,58])for(const [a,b] of RUMOS)if(ctx.waterAt(x+a*r,z+b*r))return 1-r/75
  return 0
}

export function bed(){
  let on=null
  function build(ac,out){
    const gain=(to,v=0)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g}
    const loop=(type,f,q,g)=>{const s=hum(ac),b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(g);s.start();return {s,b}}
    const o={ac,out,made:[],next:ac.currentTime+.1,step:0,pass:0,horn:4}
    o.wind=gain(out);o.whistle=gain(out);o.city=gain(out);o.music=gain(out)
    o.w1=loop('bandpass',500,.6,o.wind);o.w2=loop('bandpass',1500,7,o.whistle);o.c1=loop('lowpass',150,.4,o.city);o.c2=loop('bandpass',420,.5,gain(o.city,.28))
    o.motor=gain(out);o.pan=ac.createStereoPanner?.()??null;if(o.pan){o.motor.disconnect();o.motor.connect(o.pan).connect(out)}
    o.m1=loop('lowpass',210,1.2,o.motor);o.hum=ac.createOscillator();o.hum.type='sawtooth';o.hum.frequency.value=58;{const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=190;o.hum.connect(l).connect(gain(o.motor,.5));o.hum.start()}
    // The runner: a whine that climbs, the air torn past, and a crackle.
    o.raio=gain(out);o.r1=ac.createOscillator();o.r1.type='sawtooth';o.r2=ac.createOscillator();o.r2.type='square';o.rf=ac.createBiquadFilter();o.rf.type='bandpass';o.rf.Q.value=2.2;o.r1.connect(o.rf);o.r2.connect(gain(o.rf,.35));o.rf.connect(gain(o.raio,.5));o.r1.start();o.r2.start()
    o.r3=loop('bandpass',2400,.8,gain(o.raio,.9));o.rt=ac.createOscillator();o.rt.type='square';o.rt.frequency.value=21;o.rg=gain(o.raio.gain,0);o.rt.connect(o.rg);o.rt.start()
    o.made=[o.r1,o.r2,o.r3.s,o.rt,o.m1.s,o.hum,o.w1.s,o.w2.s,o.c1.s,o.c2.s]
    o.squash=ac.createDynamicsCompressor();o.squash.connect(o.music)
    return o
  }
  function hit(o,at,{type='sine',from,to=from,gain,time,filter,q=1,noise}){
    const {ac}=o,g=ac.createGain(),s=noise?hum(ac):ac.createOscillator()
    if(!noise){s.type=type;s.frequency.setValueAtTime(from,at);if(to!==from)s.frequency.exponentialRampToValueAtTime(to,at+time)}
    g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(gain,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+time)
    let last=s
    if(filter){const f=ac.createBiquadFilter();f.type=filter[0];f.frequency.setValueAtTime(filter[1],at);f.frequency.exponentialRampToValueAtTime(filter[2]??filter[1],at+time);f.Q.value=q;last.connect(f);last=f}
    last.connect(g).connect(o.squash);s.start(at);s.stop(at+time+.03)
  }
  function compose(o,at,i,heat){
    const bar=Math.floor(i/16)%4,k=i%16,turn=Math.floor(i/64)%2
    if(KICK[bar][k]==='x')hit(o,at,{from:140,to:42,gain:.9,time:.17})
    if(SNARE[bar][k]==='x'){hit(o,at,{noise:true,filter:['bandpass',1900,1200],q:.6,gain:.5,time:.15});hit(o,at,{type:'triangle',from:230,to:150,gain:.3,time:.09})}
    if(heat>.3&&HAT[k]==='x')hit(o,at,{noise:true,filter:['highpass',7500],gain:k%4?.07:.12,time:.045})
    if(heat>.45&&k%4===2&&bar%2)hit(o,at,{from:96-6*(k>>2),to:60,gain:.4,time:.2})
    if(heat>.6){
      const b=BASS[bar][k];if(b!==-1)hit(o,at,{type:'sawtooth',from:note(b),gain:.30,time:STEP*1.5,filter:['lowpass',900,220],q:4})
      if(k===0||k===6||k===12&&bar===3)for(const c of CHORD[bar])hit(o,at,{type:'sawtooth',from:note(c+12)*(1+.003*(c%3-1)),gain:.075,time:k?.24:.42,filter:['lowpass',2600,500]})
    }
    if(heat>.85){const l=LEAD[bar][k];if(l!==-1){hit(o,at,{type:'square',from:note(l+12+12*turn),gain:.07,time:.30,filter:['lowpass',3200,1100]});hit(o,at+STEP*3,{type:'square',from:note(l+12+12*turn),gain:.025,time:.26,filter:['lowpass',2000,800]})}}
  }
  // {speed,street (0 up high to 1 down in it),heat (0 quiet to 1 arena)}
  return function(ac,out,{speed,street,heat,dt,car,raio=0}){
    if(on?.out!==out){for(const s of on?.made??[])try{s.stop()}catch{/* Gone with its context. */}on=build(ac,out)}
    const o=on,t=ac.currentTime,fast=Math.min(1,Math.max(0,(speed-9)/45)),set=(p,v,k=.15)=>p.setTargetAtTime(v,t,k)
    const airy=1-.55*street;set(o.wind.gain,.055*airy*fast**1.3);set(o.w1.b.frequency,360+1500*fast+120*Math.sin(t*2.1))
    set(o.whistle.gain,.015*airy*Math.max(0,fast-.35));set(o.w2.b.frequency,1100+1500*fast+260*Math.sin(t*1.3)+140*Math.sin(t*3.7))
    const z=Math.min(1,Math.max(0,(raio-7)/38))
    set(o.raio.gain,.38*z**.8,.12);set(o.rg.gain,.16*z,.1);set(o.r1.frequency,70+420*z+30*Math.sin(t*9),.12);set(o.r2.frequency,35+212*z,.12);set(o.rf.frequency,320+2500*z,.12);set(o.r3.b.frequency,900+4200*z,.12);set(o.rt.frequency,14+26*z,.1)
    set(o.city.gain,.015+.06*street,.6)
    const close=car?1/(1+(car.far/6.5)**2):0;set(o.motor.gain,.45*close,.09);set(o.hum.frequency,52+34*close,.2);if(o.pan&&car)set(o.pan.pan,car.pan,.12)
    // Cars going by, one side or the other, and now and then a horn.
    if((o.pass-=dt)<=0&&street>.15){
      o.pass=1.6+4*Math.random()
      const len=1.8+1.2*Math.random(),s=hum(ac),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?.(),side=Math.random()<.5?-1:1
      f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(700+300*Math.random(),t);f.frequency.exponentialRampToValueAtTime(280,t+len)
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085*street,t+len*.45);g.gain.exponentialRampToValueAtTime(.0001,t+len)
      s.connect(f).connect(g);if(p){p.pan.setValueAtTime(-.8*side,t);p.pan.linearRampToValueAtTime(.8*side,t+len);g.connect(p).connect(out)}else g.connect(out)
      s.start(t);s.stop(t+len+.05)
    }
    if((o.horn-=dt)<=0&&street>.1){
      o.horn=5+9*Math.random();const f0=330+120*Math.random(),n=Math.random()<.5?2:1
      for(let i=0;i<n;i++)for(const r of [1,1.26]){
        const q=ac.createOscillator(),g=ac.createGain(),l=ac.createBiquadFilter(),at=t+.24*i;q.type='sawtooth';q.frequency.value=f0*r;l.type='lowpass';l.frequency.value=1100
        g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(.07*street,at+.02);g.gain.setValueAtTime(.07*street,at+.14+.2*(n-1-i));g.gain.linearRampToValueAtTime(.0001,at+.2+.2*(n-1-i))
        q.connect(l).connect(g).connect(out);q.start(at);q.stop(at+.5)
      }
    }
    set(o.music.gain,heat>.05?.16+.22*heat:0,heat>.05?.3:1.2)
    if(o.next<t)o.next=t+.05
    if(heat<=.02){o.step=0;return}
    while(o.next<t+.22){compose(o,o.next,o.step++,heat);o.next+=STEP}
  }
}
