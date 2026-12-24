// The second player's controller, read straight from the browser.
const A=0,B=1,X=2,LB=4,RB=5,LT=6,RT=7,VIEW=8,MENU=9,LS=10,LEFT=14,RIGHT=15
const list=()=>[...navigator.getGamepads?.()??[]].filter(g=>g?.connected&&g.axes.length>=4)
export const pads=list
const down=(g,i)=>!!g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.3)
export const asks=g=>down(g,A)||down(g,MENU)

export function secondPad(index,{pause,sense}={}){
  const was={},hits=new Set()
  let grip=false,jump=false
  const scale=(x,y,dead)=>{const d=Math.hypot(x,y);return d<dead?0:Math.min(1,(d-dead)/(1-dead))/d}
  function read(dt){
    const g=navigator.getGamepads?.()[index],still={move:{x:0,y:0,jump:false,jumpDown:false,grip:false,gripDown:false,gripUp:grip,dive:false,run:false,hit:false,cord:false},look:{dx:0,dy:0,zoom:0}}
    if(!g?.connected){grip=jump=false;return still}
    const edge=(name,i)=>{const now=down(g,i);if(now&&!was[name])hits.add(name);was[name]=now;return now}
    edge('left',LEFT);edge('right',RIGHT);edge('call',VIEW);edge('menu',MENU);edge('hero',LS)
    if(hits.delete('menu'))pause?.()
    const [x,y,p,q]=g.axes,m=scale(x,y,.16),a=scale(p,q,.14),wasGrip=grip,wasJump=jump
    grip=down(g,RT);jump=down(g,A)
    const look={dx:-p*a*2.8*dt,dy:q*a*1.6*dt,zoom:0}
    return {move:{x:x*m,y:-y*m,jump,jumpDown:jump&&!wasJump,grip,gripDown:grip&&!wasGrip,gripUp:!grip&&wasGrip,dive:down(g,B),run:down(g,LT),hit:down(g,X),cord:down(g,LB)||down(g,RB)},look:sense?.apply?sense.apply(look):look}
  }
  return {index,read,took:name=>hits.delete(name),
    rumble(heavy){try{navigator.getGamepads?.()[index]?.vibrationActuator?.playEffect?.('dual-rumble',{duration:heavy?110:60,strongMagnitude:heavy?.7:.3,weakMagnitude:.4})?.catch?.(()=>{})}catch{/* None. */}},
    get here(){return !!navigator.getGamepads?.()[index]?.connected}}
}
