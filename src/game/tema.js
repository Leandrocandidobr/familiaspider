// The family's own songs, where the copy of the game has them: assets/tema.mp3
// plays through the city and assets/luta.mp3 takes over in a fight. They take
// the radio's place. A copy without them plays the radio, as ever. An app may
// keep them in a folder of its own on the device: ?songs=https://name.local/.
const folder=()=>{
  try{const at=new URL(new URLSearchParams(location.search).get('songs'));if(at.protocol==='https:'&&at.hostname.endsWith('.local'))return at.href}catch{/* The page's own. */}
  return new URL('assets/',document.baseURI).href
}
export const songs=async()=>{
  const has=async name=>{try{const r=await fetch(folder()+name,{method:'HEAD'});return r.ok&&!/html/.test(r.headers.get('content-type')??'')}catch{return false}}
  const [tema,luta]=await Promise.all([has('tema.mp3'),has('luta.mp3')])
  return tema?{tema:folder()+'tema.mp3',luta:luta?folder()+'luta.mp3':null}:null
}
export function jukebox(files,{sound,paused,fight}){
  const make=url=>{const a=new Audio(url);a.loop=true;a.preload='auto';a.volume=0;return a}
  const tema=make(files.tema),luta=files.luta?make(files.luta):null
  let mix=0,last=performance.now(),hold=0
  function step(){
    const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now
    const on=sound.enabled&&sound.music&&!document.hidden,quiet=paused()?.35:1
    // Stays a moment after the last robot falls.
    if(fight()>.2)hold=4;else hold-=dt
    mix+=((luta&&hold>0?1:0)-mix)*Math.min(1,dt*1.6)
    for(const [a,v,most] of [[tema,1-mix,.42],[luta,mix,.46]]){
      if(!a)continue
      const level=on?v*most*quiet:0
      a.volume=Math.max(0,Math.min(1,a.volume+(level-a.volume)*Math.min(1,dt*4)))
      if(level>.01&&a.paused)a.play().catch(()=>{})
      else if(level<=.01&&a.volume<.012&&!a.paused){a.pause();if(a===luta)a.currentTime=0}
    }
  }
  setInterval(step,60)
  return {get mix(){return mix},tema,luta}
}
