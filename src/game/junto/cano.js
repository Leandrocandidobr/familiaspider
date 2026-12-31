// Straight from one phone to another (WebRTC), once the family's line
// (linha.js) has introduced them.
//
// Two pipes: one where all arrives, in order, and one for what is soon old.
// Whoever came in calls; both ends are told through the line, each once.
const ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]
export function cano({chama,diz,ouve,mudou}){
  if(typeof RTCPeerConnection==='undefined')return null
  let pc;try{pc=new RTCPeerConnection({iceServers:ICE})}catch{return null}
  let certo=null,leve=null,vivo=false,morto=false
  const v=()=>{const q=!morto&&certo?.readyState==='open';if(q!==vivo){vivo=q;mudou(q)}}
  const arma=c=>{c.onmessage=e=>{try{ouve(JSON.parse(e.data))}catch{/* Not ours. */}};c.onopen=c.onclose=v;return c}
  // All that is known of the ways here, in one message.
  const junta=()=>new Promise(f=>{if(pc.iceGatheringState==='complete')return f();const t=setTimeout(f,1400);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);f()}})})
  const conta=async()=>{await junta();if(!morto)diz({t:pc.localDescription.type,s:pc.localDescription.sdp})}
  if(chama){certo=arma(pc.createDataChannel('c'));leve=arma(pc.createDataChannel('l',{ordered:false,maxRetransmits:0}));pc.createOffer().then(o=>pc.setLocalDescription(o)).then(conta).catch(()=>{})}
  else pc.ondatachannel=e=>{const c=arma(e.channel);if(c.label==='c')certo=c;else leve=c;v()}
  pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)){if(vivo){vivo=false;mudou(false)}}}
  return {
    get vivo(){return vivo},
    async sinal(d){try{await pc.setRemoteDescription({type:d.t,sdp:d.s});if(d.t==='offer'){await pc.setLocalDescription(await pc.createAnswer());await conta()}}catch{/* By the line, then. */}},
    manda(m,solto){const c=solto&&leve?.readyState==='open'?leve:certo;if(c?.readyState!=='open'||solto&&c.bufferedAmount>40000)return false;try{c.send(JSON.stringify(m));return true}catch{return false}},
    fecha(){morto=true;vivo=false;try{pc.close()}catch{/* Gone. */}}
  }
}
