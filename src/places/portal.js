// A ring of light to another place, with a beam over it to find it by.
import {leve} from '../leve.js'
import * as T from 'three'

const STREET=-19.2
export function portals(ctx){
  const list=[]
  const ring=new T.ShaderMaterial({name:'Portal',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},open:{value:1},tone:{value:new T.Color(.25,.75,1.6)}},
    vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t,open;uniform vec3 tone;varying vec2 q;void main(){
      float r=length(q),a=atan(q.y,q.x),s=.5+.5*sin(a*3.+r*13.-t*5.),f=.5+.5*sin(a*7.-r*9.+t*3.3);
      float edge=.84+.035*sin(a*8.+t*6.)+.02*sin(a*17.-t*9.);
      float rim=smoothstep(edge-.16,edge-.03,r)*(1.-smoothstep(edge,edge+.05,r)),inner=1.-smoothstep(edge-.1,edge-.04,r);
      float ink=smoothstep(edge+.005,edge+.03,r)*(1.-smoothstep(edge+.05,edge+.09,r));
      vec3 c=mix(tone*.12,tone,s*s*.8+.25*f*r)+vec3(1.)*pow(s*f,6.)*.7;
      c=mix(c,vec3(1.6,1.7,1.8),rim);c=mix(c,vec3(.05,.03,.1),ink);
      float al=max(max(inner*.93,rim),ink)*open;if(al<.01)discard;gl_FragColor=vec4(c,al);}`})
  const beam=new T.ShaderMaterial({name:'Portal beam',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:ring.uniforms,
    vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t,open;uniform vec3 tone;varying vec2 q;void main(){float a=(1.-q.y)*(1.-q.y)*(.55+.45*sin(q.x*50.+t*2.)*sin(q.y*30.-t*4.));gl_FragColor=vec4(tone*a*.55*open,1.);}'})
  // {at:[x,y,z] its foot, yaw, tone, beam: metres, label, open, go}
  function add(o){
    const mats=[ring.clone(),beam.clone()],uniforms={t:{value:0},open:{value:o.open===false?0:1},tone:{value:new T.Color(...o.tone??[.25,.75,1.6])}}
    for(const m of mats)m.uniforms=uniforms
    const g=new T.Group(),disc=new T.Mesh(new T.PlaneGeometry(4.2,4.2),mats[0]),tall=o.beam??90,column=new T.Mesh(new T.CylinderGeometry(1.1,1.5,tall,20,1,true).translate(0,tall/2,0),mats[1])
    disc.position.y=2.15;g.add(disc,column);g.position.set(...o.at);disc.rotation.y=o.yaw??0;disc.renderOrder=4;column.renderOrder=4
    for(const m of [disc,column]){m.castShadow=false;m.frustumCulled=false;if(leve){m.name='Portal';m.frustumCulled=true;m.geometry.computeBoundingSphere()}}
    g.name='Portal';g.visible=o.open!==false;ctx.scene.add(g)
    const p={...o,group:g,disc,uniforms,isOpen:o.open!==false,used:false,armed:0,
      open(){p.isOpen=true;g.visible=true}}
    list.push(p)
    return p
  }
  let note=null,shade=null,last=null
  if(typeof document!=='undefined'){
    const style=document.createElement('style')
    style.textContent='.portal-note{position:fixed;left:50%;bottom:calc(20% + env(safe-area-inset-bottom));transform:translateX(-50%);padding:11px 18px;border-radius:9px;border:2px solid #1d1730;background:#fff3dcf0;color:#1d1730;font:800 16px/1.2 "Barlow",system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .25s;z-index:6;text-align:center}.portal-note.on{opacity:1}.portal-shade{position:fixed;inset:0;background:radial-gradient(circle,#dff4ff,#3aa0e8 45%,#18152f);opacity:0;pointer-events:none;transition:opacity .55s;z-index:40}.portal-shade.on{opacity:1}'
    document.head.append(style)
    note=document.createElement('div');note.className='portal-note';note.setAttribute('role','status');document.body.append(note)
    shade=document.createElement('div');shade.className='portal-shade';document.body.append(shade)
  }
  function say(text){if(text===last||!note)return;last=text;if(text)note.textContent=text;note.classList.toggle('on',!!text)}
  // Called every tick with the hero's place. Returns true once one is taken.
  function step(dt,p){
    let words=null
    for(const o of list){
      const {uniforms:k}=o;k.t.value+=dt
      if(!o.isOpen)continue
      k.open.value+=(1-k.open.value)*Math.min(1,3*dt)
      const [x,y,z]=o.at,far=Math.hypot(p.x-x,p.y+1-(y+2),p.z-z)
      if(far<(o.near??26))words=o.label
      // Someone who came out of it must first walk away.
      if(far>4.5)o.armed=1
      if(far<1.9&&o.armed&&!o.used){o.used=true;ctx.brawlSound?.(warp);shade?.classList.add('on');setTimeout(o.go,650)}
    }
    if(own)words=own
    if(ctx.casa?.dentro)words=null
    say(words)
  }
  let own=null
  return ctx.portals={add,step,list,say:text=>{own=text}}
}
function warp(ac,out){
  const t=ac.currentTime
  for(const [a,b,v] of [[90,900,.3],[180,1500,.16],[270,2400,.08]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+.6);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.2);g.gain.exponentialRampToValueAtTime(.0001,t+.75);o.connect(g).connect(out);o.start(t);o.stop(t+.8)}
}
