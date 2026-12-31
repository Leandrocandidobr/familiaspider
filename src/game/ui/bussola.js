// The compass: a half-clear bar at the top of the view. North, south, east
// and west slide along it as the view turns, with a mark for each portal, a
// mission, the other player, and any robot about; the boss's is the largest.
// What lies outside the bar's span waits at its end, dimmed. How far a place
// is, its pin in the city says (pinos.js).
import {pinta,cores} from './icones.js'
import {pinta as emblema} from '../alianca/logos.js'
import {medida} from '../../tela.js'

const SPAN=2.3            // radians from one end to the other
const POINTS=[[0,'N'],[Math.PI/2,'L'],[Math.PI,'S'],[-Math.PI/2,'O']]
// `north`: the city's north as a direction on the ground, [x, z].
export function compass(page,north=()=>null){
  let turn=0
  const node=document.createElement('canvas');node.className='bussola';node.setAttribute('aria-hidden','true');page.append(node)
  const c=node.getContext('2d'),folha=medida(node);let wide=0,tall=0,ratio=1,last=0,visto='',feito=0
  function fit(){
    const w=Math.round(folha.w),h=Math.round(folha.h),r=Math.min(2,devicePixelRatio||1)
    if(w===wide&&h===tall&&r===ratio)return
    wide=w;tall=h;ratio=r;node.width=Math.round(w*r);node.height=Math.round(h*r);visto=''
  }
  // What the bar would show, in half pixels: the same as the last time, the
  // drawing stands. (Pictures that load late are drawn within a second.)
  const mark=(yaw,at,marks)=>{let s=Math.round(yaw*wide/SPAN*2)+'';for(const m of marks){const x=m.x-at.x,z=m.z-at.z;s+='|'+m.icon+(m.logo??'')+m.colour+Math.round(Math.atan2(x,-z)*wide/SPAN*2)}return s}
  const near=a=>Math.atan2(Math.sin(a),Math.cos(a))
  // `yaw` the view's (0 looks north, to -z); marks: [{x,z,icon,colour,size,far}]
  // marks: the list, or a function that makes it: asked only when the bar is due.
  return function draw(now,yaw,at,marks){
    if(now-last<33&&now>=last)return
    last=now;fit();if(!wide)return
    if(typeof marks==='function')marks=marks()
    const igual=mark(yaw,at,marks);if(igual===visto&&now-feito<1000)return
    visto=igual;feito=now
    const n=north();turn=n?-Math.atan2(n[0],-n[1]):0
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,wide,tall)
    const mid=wide/2,k=wide/SPAN,y=21
    c.textAlign='center';c.textBaseline='middle'
    for(let i=0;i<24;i++){
      const e=near(i*Math.PI/12+yaw+turn),x=mid+e*k
      if(Math.abs(e)>SPAN/2-.06)continue
      const main=i%6===0;if(main)continue
      c.globalAlpha=.5*Math.min(1,(SPAN/2-Math.abs(e))*5);c.fillStyle='#fff3dc';c.fillRect(x-.75,y-(i%3?3:5),1.5,i%3?6:10)
    }
    c.font="italic 800 17px 'Barlow Condensed',system-ui,sans-serif"
    for(const [a,name] of POINTS){
      const e=near(a+yaw+turn);if(Math.abs(e)>SPAN/2-.05)continue
      c.globalAlpha=Math.min(1,(SPAN/2-Math.abs(e))*5);c.fillStyle=name==='N'?'#ffbd75':'#fff3dc';c.fillText(name,mid+e*k,y)
    }
    // The nearest last, so it lies over the rest.
    const list=marks.map(m=>({...m,dx:m.x-at.x,dz:m.z-at.z})).map(m=>({...m,far:Math.hypot(m.dx,m.dz)})).sort((a,b)=>(a.size-b.size)||(b.far-a.far))
    // Those waiting at an end stand side by side, the most wanted outermost.
    // One of each kind there is enough: the nearest door speaks for the others.
    const kept={l:0,r:0},la=new Set()
    for(const m of [...list].reverse())m.e=near(Math.atan2(m.dx,-m.dz)+yaw),m.out=Math.abs(m.e)>SPAN/2-.1
    const ends=list.filter(m=>m.out).sort((a,b)=>(b.say?1:0)-(a.say?1:0)||b.size-a.size||a.far-b.far)
    for(const m of ends){const s=m.e<0?'l':'r',q=s+m.icon+m.colour;if(m.icon==='portal'&&la.has(q)){m.skip=true;continue}la.add(q);m.slot=kept[s]++;if(m.slot>2)m.skip=true}
    for(const m of list){
      if(m.skip)continue
      const e=near(Math.atan2(m.dx,-m.dz)+yaw),out=Math.abs(e)>SPAN/2-.1,x=mid+(out?Math.sign(e)*((SPAN/2-.1)*k-m.slot*25):e*k)
      const s=m.size*(out?.8:1)
      c.globalAlpha=out?.62:1
      c.fillStyle='#1d1730';c.beginPath();c.arc(x,y,s*.72,0,7);c.fill()
      c.lineWidth=2;c.strokeStyle=m.colour;c.stroke()
      if(m.logo)emblema(c,m.logo,x,y,s*1.5);else pinta(c,m.icon,x,y,s*.95,m.colour)
    }
    c.globalAlpha=1
    // Where the view looks.
    c.fillStyle='#ffbd75';c.beginPath();c.moveTo(mid-5,0);c.lineTo(mid+5,0);c.lineTo(mid,6);c.fill()
  }
}
const kinds={verde:['alien',22],polvo:['alien',22],bruto:['alien',26],nave:['nave',30],sucata:['robo',22],voador:['voador',22],blindado:['escudo',22],chefe:['chefe',34]}
// Everything worth a mark, for the hero at `me`.
const spots=new Float32Array(128)
// `marca`: a place chosen on the map (game/marcador.js): then that alone, and
// whoever is upon you. `so`: a mission of the alliances, and what it is after.
// `limpa`: what the compass itself shows: the headquarters and who else is
// playing, and beside them only what was asked for: the place chosen on the
// map, or the mission or the call that was said yes to.
export function marks({eu,foes,portals,mission,friend,online,casas,chefes,chamados,qgs,marca=null,so=null,limpa=false,nave=null}){
  const out=[],casa=qgs
  if(limpa){portals=casas=chefes=null;foes=[]}
  if(marca)out.push({x:marca.x,y:marca.y,z:marca.z,icon:marca.icon,logo:marca.logo,colour:marca.cor,size:30,say:true,pino:true,principal:true})
  else if(so){for(const o of so)if(!mission||Math.hypot(o.x-mission.x,o.z-mission.z)>1)out.push({x:o.x,y:o.y,z:o.z,alto:o.alto,icon:'missao',colour:cores.missao,size:20,say:true,pino:true})}
  if(marca||so)portals=casas=chefes=chamados=qgs=null
  if(marca)mission=null
  if(limpa)qgs=casa
  // The ship that was called, coming or waiting (cosmos/cidade.js): always, since it was asked for.
  if(nave)out.push({x:nave.x,y:nave.y,z:nave.z,alto:nave.alto??4,icon:'nave',colour:'#7fe8ff',size:28,say:true,pino:true,principal:true})
  // The alliances' own houses.
  for(const q of qgs??[])out.push({x:q.x,z:q.z,icon:'qg',logo:q.id,colour:q.id==='vida'?'#8fe06a':'#f2c53d',size:25,say:true})
  // Somebody calling for help (game/chamados), before all the rest.
  for(const c of chamados??[])out.push({x:c.x,y:c.y,z:c.z,icon:c.icon,colour:c.cor,size:28,say:true,pino:true,principal:true})
  for(const p of portals??[])if(p.isOpen&&!(/^Voltar/.test(p.label)&&eu&&Math.hypot(p.at[0]-eu.x,p.at[2]-eu.z)>300))out.push({x:p.at[0],z:p.at[2],icon:'portal',colour:/ARENA/i.test(p.label)?cores.arena:cores.portal,size:24,say:true})
  for(const c of chefes??[])out.push({x:c.at[0],z:c.at[2],icon:'chefe',colour:cores.chefe,size:24,say:true})
  // The family's door, but not to whoever is at home.
  for(const p of casas??[])if(p.casa==='familia'&&p.feixe)out.push({x:p.x,z:p.z,icon:'casa',colour:cores.casa,size:23,say:true})
  // While somebody calls, theirs is the one pin in the city: a child goes to it.
  if(mission)out.push({x:mission.x,y:mission.y,z:mission.z,alto:mission.alto,icon:'missao',colour:cores.missao,size:so?29:24,say:true,pino:!chamados?.length,principal:true})
  if(friend)out.push({x:friend.x,z:friend.z,icon:'amigo',colour:cores.amigo,size:20})
  // Everyone else online in this city (crowd/index.js).
  const n=online?.spots?.(spots)??0
  for(let i=0;i<Math.min(n,12);i++)out.push({x:spots[2*i],z:spots[2*i+1],icon:'amigo',colour:cores.amigo,size:20,say:true})
  for(const f of foes){
    if(f.mode==='gone'||f.mode==='tied'||f.kind==='antena'||marca&&eu&&Math.hypot(f.p.x-eu.x,f.p.z-eu.z)>45)continue
    const [icon,size]=kinds[f.kind==='nave'?'nave':f.boss||f.copia?'chefe':f.kind]??kinds.sucata
    out.push({x:f.p.x,z:f.p.z,icon,colour:icon==='alien'||icon==='nave'?'#8fe05a':f.boss||f.copia?cores.chefe:cores.robo,size})
  }
  return out
}
