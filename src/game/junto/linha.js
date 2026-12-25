// The line between the family's phones: small messages through free public
// relays (MQTT over WebSocket), which ask for no account and keep nothing.
// Everything is locked with the door's word (senha.js) before it leaves:
// the relay sees noise, on a channel whose name only the word gives. The
// same message goes through every relay that answers, and each is heard
// once, so one that is down is not missed.
const CASAS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt']
const code=new TextEncoder(),read=new TextDecoder()
const hexed=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')
const digest=text=>crypto.subtle.digest('SHA-256',code.encode(text))

// MQTT 3.1.1, only what this needs: connect, subscribe, publish, ping.
const long=n=>{const out=[];do{let b=n%128;n=Math.floor(n/128);out.push(n?b|128:b)}while(n);return out}
const text=s=>{const b=code.encode(s);return [b.length>>8,b.length&255,...b]}
const packet=(head,...parts)=>{let n=0;for(const p of parts)n+=p.length;const size=long(n),out=new Uint8Array(1+size.length+n);out[0]=head;out.set(size,1);let at=1+size.length;for(const p of parts){out.set(p,at);at+=p.length}return out}

function relay(address,topics,hear,changed){
  let socket=null,ready=false,wait=1500,timer=0,beat=0,quiet=0,closed=false,rest=new Uint8Array(0)
  function open(){
    if(closed)return
    try{socket=new WebSocket(address,'mqtt')}catch{return again()}
    socket.binaryType='arraybuffer'
    const mine=socket
    socket.onopen=()=>socket.send(packet(0x10,text('MQTT'),[4,2,0,40],text('f'+Math.random().toString(36).slice(2,14))))
    socket.onmessage=e=>{
      quiet=0
      const got=new Uint8Array(e.data),all=new Uint8Array(rest.length+got.length);all.set(rest);all.set(got,rest.length)
      let at=0
      for(;;){
        let n=0,k=1,m=1,b
        do{b=all[at+k++];if(b===undefined)break;n+=(b&127)*m;m*=128}while(b&128&&k<6)
        if(b===undefined||at+k+n>all.length)break
        const kind=all[at]>>4,body=all.subarray(at+k,at+k+n)
        if(kind===2){
          if(body[1])return mine.close()
          topics.forEach((t,i)=>mine.send(packet(0x82,[0,i+1],text(t),[0])))
          ready=true;wait=1500;changed()
        }else if(kind===3){
          const l=body[0]<<8|body[1],q=all[at]>>1&3
          hear(read.decode(body.subarray(2,2+l)),body.slice(2+l+(q?2:0)))
        }
        at+=k+n
      }
      rest=all.slice(at)
    }
    socket.onclose=()=>{if(mine!==socket)return;socket=null;ready=false;rest=new Uint8Array(0);changed();again()}
    socket.onerror=()=>{}
  }
  function again(){if(closed)return;clearTimeout(timer);timer=setTimeout(open,wait*(.7+.6*Math.random()));wait=Math.min(30000,wait*1.8)}
  beat=setInterval(()=>{
    if(!ready)return
    // One that has gone silent is hung up on, and called again.
    if(++quiet>3)return socket?.close()
    socket.send(new Uint8Array([0xc0,0]))
  },12000)
  open()
  return {
    get ready(){return ready},
    send(topic,bytes){if(ready&&socket.readyState===1&&socket.bufferedAmount<60000)socket.send(packet(0x30,text(topic),bytes))},
    close(){closed=true;clearTimeout(timer);clearInterval(beat);const s=socket;socket=null;ready=false;s?.close()}
  }
}

// `word`: what the door gives (senha.js chave()). `channels`: the names of
// those to listen to. hear(channel, message) with each message once.
export async function linha({word,channels,hear,changed=()=>{},houses=CASAS}){
  const key=await crypto.subtle.importKey('raw',await digest(word+'/linha'),'AES-GCM',false,['encrypt','decrypt'])
  const base='fs/'+hexed(await digest(word+'/sala')).slice(0,40)+'/'
  const seen=new Set(),order=[]
  async function got(topic,bytes){
    if(!topic.startsWith(base)||bytes.length<29)return
    // The same one through another relay: its first bytes are its own.
    const mark=hexed(bytes.subarray(0,12))
    if(seen.has(mark))return
    seen.add(mark);order.push(mark);if(order.length>900)seen.delete(order.shift())
    try{
      const open=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.subarray(0,12)},key,bytes.subarray(12))
      hear(topic.slice(base.length),JSON.parse(read.decode(open)))
    }catch{/* Not the family's. */}
  }
  const relays=houses.map(h=>relay(h,channels.map(c=>base+c),got,()=>changed(relays?.filter(r=>r.ready).length??0)))
  return {
    get ligada(){return relays.some(r=>r.ready)},
    async send(channel,message){
      if(!relays.some(r=>r.ready))return
      const iv=crypto.getRandomValues(new Uint8Array(12)),body=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,code.encode(JSON.stringify(message))))
      const bytes=new Uint8Array(12+body.length);bytes.set(iv);bytes.set(body,12)
      const mark=hexed(iv);seen.add(mark);order.push(mark)
      for(const r of relays)r.send(base+channel,bytes)
    },
    close(){for(const r of relays)r.close()}
  }
}
