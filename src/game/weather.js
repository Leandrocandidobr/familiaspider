// The hour of the day and the rain. The city is painted for sunset, with a
// night of its own; here they turn into one another with a clear day
// between, and showers come and go. Two choices, kept in this browser:
//
//   sky   'ciclo'  sunset, night, dawn, day, and round again
//         'dia', 'tarde', 'noite'  held there
//   rain  'passa'  now and then, 'sim' always, 'nao' never
//
// The surfaces read them through u.dusk (night) and u.mist: z how much day,
// w how much rain (render/aerial.js, wash.frag, sky.js).
import * as T from 'three'

export const skies=['ciclo','dia','tarde','noite']
export const rains=['passa','sim','nao']
export const names={ciclo:'Ciclo',dia:'Dia',tarde:'Pôr do sol',noite:'Noite',passa:'Às vezes',sim:'Sempre',nao:'Nunca'}
// A new name: what was chosen before is let go, and the round goes on.
const key='familia-clima'
const {smoothstep}=T.MathUtils
const next=(list,x)=>list[(list.indexOf(x)+1)%list.length]

// Seconds of each part of the round, and the change between them.
// (Mostly day: the sunset is dim already, and a long night was too much of it.)
const PARTS=[['dia',300],['tarde',70],['noite',85],['tarde',40]],CHANGE=16
export const ROUND=PARTS.reduce((s,p)=>s+p[1],0)
// How much night and day there is `t` seconds into the round.
export function hour(t){
  t=((t%ROUND)+ROUND)%ROUND
  let from=0
  const out={night:0,day:0}
  for(const [name,span] of PARTS){
    const till=from+span
    const w=smoothstep(t,from,from+CHANGE)*(1-smoothstep(t,till,till+CHANGE))+(t<CHANGE&&till===ROUND?1-smoothstep(t,0,CHANGE):0)
    if(name==='noite')out.night=Math.max(out.night,w)
    if(name==='dia')out.day=Math.max(out.day,w)
    from=till
  }
  return out
}

export function weather(ctx,{storage=()=>localStorage,sound}={}){
  let sky='ciclo',rain='passa'
  try{
    const kept=JSON.parse(storage().getItem(key)||'{}')
    if(skies.includes(kept.sky))sky=kept.sky
    if(rains.includes(kept.rain))rain=kept.rain
  }catch{/* This page only. */}
  const keep=()=>{try{storage().setItem(key,JSON.stringify({sky,rain}))}catch{/* This page only. */}}
  const now={night:0,day:0,rain:0}
  // By the clock on the wall, so that everyone playing sees the same sky.
  let clock=typeof __CAPTURE__!=='undefined'&&__CAPTURE__?0:Date.now()/1000%ROUND,shower=95,wet=false,hum=0
  const ease=(from,to,most)=>from+Math.max(-most,Math.min(most,to-from))

  function step(dt,settle=false){
    clock+=dt
    // `forca`: an hour and a rain of its own, for as long as something goes on.
    const want=api.forca??(sky==='ciclo'?api.festa??hour(clock):{night:+(sky==='noite'),day:+(sky==='dia')})
    const k=settle?1:dt/(api.forca||sky!=='ciclo'?3:1)
    now.night=ease(now.night,want.night,k);now.day=ease(now.day,want.day,k)
    shower-=dt
    if(shower<0){wet=!wet;shower=wet?55+50*Math.random():130+120*Math.random()}
    now.rain=ease(now.rain,api.forca?.rain??(rain==='sim'?1:rain==='nao'?0:+wet),settle?1:dt/(api.forca?3:7))
    // The sound of it, in lengths that overlap.
    hum-=dt
    if(now.rain>.15&&hum<=0){hum=1.5;sound?.(patter(now.rain))}
  }

  // Drops: streaks in a box that moves with the eye.
  const most=ctx.low?700:1700
  const geo=new T.InstancedBufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
  geo.setIndex([0,1,2,2,1,3])
  const seed=new Float32Array(most*4)
  for(let i=0;i<seed.length;i++)seed[i]=Math.random()
  geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,4))
  const uniforms={time:ctx.u.time,night:ctx.u.dusk,mist:ctx.u.mist,drift:{value:new T.Vector3()}}
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({name:'Rain',uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`attribute vec4 seed;uniform float time;uniform vec3 drift;varying vec2 q;varying float fade;
      void main(){
        vec3 fall=vec3(2.6,-25.-6.*seed.w,1.4);
        vec3 box=vec3(34.,26.,34.);
        vec3 cell=mod(seed.xyz*box+fall*time-cameraPosition,box)-box*.5;
        vec3 at=cell+cameraPosition;
        // Streaks lean with the way the eye is going.
        vec3 along=(fall-drift)*(.020+.012*seed.w);
        vec3 p=at+along*position.y;
        vec3 view=normalize(cameraPosition-p),side=normalize(cross(along,view));
        float far=length(cell);
        p+=side*position.x*(.0045+.0008*far);
        q=vec2(position.x,position.y);
        fade=smoothstep(1.2,3.5,far)*(1.-smoothstep(12.,17.,far));
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`uniform float night;uniform vec4 mist;varying vec2 q;varying float fade;
      void main(){
        float a=(1.-q.x*q.x)*smoothstep(0.,.4,q.y)*(1.-smoothstep(.6,1.,q.y))*fade*mist.w;
        gl_FragColor=vec4(mix(vec3(.80,.86,.95),vec3(.42,.50,.68),night*(1.-mist.z)),.62*a);
        if(gl_FragColor.a<.004)discard;
      }`}))
  mesh.name='Rain';mesh.frustumCulled=false;mesh.renderOrder=4;mesh.visible=false
  mesh.userData.dynamic=true
  ctx.scene.add(mesh)
  // Snow: soft flakes, slow and swaying, while a Christmas song is on.
  const flakes=ctx.low?3600:6000,fg=new T.InstancedBufferGeometry(),fs=new Float32Array(flakes*4)
  for(let i=0;i<fs.length;i++)fs[i]=Math.random()
  fg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));fg.setIndex([0,1,2,2,1,3]);fg.setAttribute('seed',new T.InstancedBufferAttribute(fs,4))
  const nu={time:ctx.u.time,night:ctx.u.dusk,mist:ctx.u.mist,much:{value:0}}
  const snow=new T.Mesh(fg,new T.ShaderMaterial({name:'Snow',uniforms:nu,transparent:true,depthWrite:false,
    vertexShader:`attribute vec4 seed;uniform float time;varying vec2 q;varying float fade;
      void main(){
        vec3 fall=vec3(.5,-1.5-1.1*seed.w,.35),box=vec3(24.,16.,24.);
        vec3 sway=vec3(sin(time*(.7+seed.w)+seed.x*40.),0.,cos(time*(.6+seed.y*.7)+seed.z*40.))*.45;
        vec3 cell=mod(seed.xyz*box+fall*time+sway-cameraPosition,box)-box*.5;
        float far=length(cell);vec4 v=viewMatrix*vec4(cell+cameraPosition,1.);
        v.xy+=position.xy*(.034+.040*seed.w)*(1.+.035*far);
        q=position.xy;fade=smoothstep(.7,2.4,far)*(1.-smoothstep(9.5,12.,far));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`uniform float night,much;uniform vec4 mist;varying vec2 q;varying float fade;
      void main(){float r=dot(q,q);if(r>1.)discard;float a=(1.-r)*(1.25-.4*r)*fade*much;
        gl_FragColor=vec4(mix(vec3(1.),vec3(.78,.86,1.),night*(1.-mist.z)),min(1.,a)*.95);if(gl_FragColor.a<.01)discard;}`}))
  snow.name='Snow';snow.frustumCulled=false;snow.renderOrder=4;snow.visible=false;snow.userData.dynamic=true;ctx.scene.add(snow)
  let nevada=0,ultima=0
  ctx.nevar=time=>{nevada=Math.max(nevada,time)}
  function neve(){
    const t=performance.now(),dt=Math.min(1,(t-ultima)/1000);ultima=t;nevada-=dt
    const want=nevada>0||ctx.jukebox?.natal?1:0;nu.much.value+=Math.max(-dt/4,Math.min(dt/4,want-nu.much.value))
    snow.visible=nu.much.value>.01;fg.instanceCount=Math.max(1,Math.round(flakes*Math.min(1,nu.much.value*1.3)))
  }
  function draw(velocity){
    neve()
    mesh.visible=now.rain>.01
    geo.instanceCount=Math.max(1,Math.round(most*Math.min(1,now.rain*1.2)))
    if(velocity)uniforms.drift.value.copy(velocity).multiplyScalar(.8)
  }
  // Rook's page of tests and pictures keeps the sunset it was made for.
  const api={forca:null,step,draw,now,hora(t){clock=t;step(0,true)},
    get sky(){return sky},get rain(){return rain},
    set(o){if(o.sky)sky=o.sky;if(o.rain)rain=o.rain},
    turn(){sky=next(skies,sky);keep();return sky},
    wet(){rain=next(rains,rain);keep();return rain}}
  return api
}

// Two seconds of rain, faded at both ends so the lengths join.
let grain=null
const patter=k=>(ac,out)=>{
  if(!grain){
    grain=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
    const d=grain.getChannelData(0)
    for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(Math.random()<.02?1:.34)
  }
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime
  s.buffer=grain;s.loop=true;f.type='bandpass';f.frequency.value=2300;f.Q.value=.35
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09*k,t+.5);g.gain.setValueAtTime(.09*k,t+1.5);g.gain.linearRampToValueAtTime(0,t+2)
  s.connect(f).connect(g).connect(out);s.start(t,Math.random());s.stop(t+2.05)
}
