// The sounds of President Strike: the shots, the splashes, the steps and the
// music recorded (scripts/ps/sons.py), the rest made on the spot, as is
// everything until those have come. What happens somewhere is heard from
// there: to one side, softer and duller far off.
const urls={sons:new URL('../../art/ps/sons.bin',import.meta.url),musica:new URL('../../art/ps/musica.bin',import.meta.url)}
const abre_=q=>fetch(urls[q]).then(r=>{if(!r.ok)throw Error('Sons '+r.status);return r.arrayBuffer()}).then(b=>{const n=new Int32Array(b,0,1)[0];return {J:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,base:4+n}})
const {min,max,exp,hypot,sin,cos,random,PI}=Math
const CHAVE='swing-sound' // the same switch as the rest of the game
export function sons(){
  let ac=null,fora=null,mestre=null,sala=null,grao=null,liga=true,vozes=0;try{liga=localStorage.getItem(CHAVE)!=='off'}catch{/* On. */}
  let vol=1;try{vol=+(localStorage.getItem('ps-volume')??1)}catch{/* Whole. */}
  const ouve={x:0,y:0,z:0,yaw:0}
  function abre(){
    if(ac)return ac.state==='suspended'?ac.resume().catch(()=>{}):0
    const C=globalThis.AudioContext??globalThis.webkitAudioContext;if(!C)return
    ac=new C({latencyHint:'interactive'});mestre=ac.createDynamicsCompressor();mestre.threshold.value=-14;mestre.ratio.value=5;mestre.attack.value=.002;mestre.release.value=.14;fora=ac.createGain();fora.gain.value=liga?vol:0;mestre.connect(fora).connect(ac.destination)
    grao=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=grao.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=random()*2-1
    // A yard between walls: what a shot leaves behind it.
    const n=Math.floor(ac.sampleRate*.55),b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const e=b.getChannelData(c);for(let i=0;i<n;i++){const t=i/ac.sampleRate;e[i]=(random()*2-1)*exp(-t*11)*(t<.018?0:1)*(random()<.5?1:.3)}}
    sala=ac.createConvolver();sala.buffer=b;const g=ac.createGain();g.gain.value=.30;sala.connect(g).connect(mestre)
    if(!gravados)gravados=abre_('sons').then(async p=>{for(const k in p.J)G[k]=(await Promise.all(p.J[k].map(async l=>{const b=await ac.decodeAudioData(p.b.slice(p.base+l[0],p.base+l[0]+l[1]));return {b,de:comeco(b)}}))) }).catch(()=>{gravados=null})
  }
  // The recorded ones: some silence stands before each, that is not played.
  let gravados=null,lugar=null;const G={},comeco=b=>{const d=b.getChannelData(0);let m=0;for(let i=0;i<d.length;i++)if(Math.abs(d[i])>m)m=Math.abs(d[i]);for(let i=0;i<d.length;i++)if(Math.abs(d[i])>m*.05)return max(0,i/b.sampleRate-.002);return 0}
  function grava(o,k,{v=1,tom=1,solto=.05,em=0}={}){const L=G[k];if(!L?.length)return false;const q=L[Math.floor(random()*L.length)],s=ac.createBufferSource(),g=ac.createGain();s.buffer=q.b;s.playbackRate.value=tom*(1+(random()*2-1)*solto);g.gain.value=v;s.connect(g).connect(o);s.start(ac.currentTime+em,q.de);conta(s);return true}
  // Where a sound comes from: {x,z} in the world, or nothing for one's own.
  function saida(p,alcance=38,eco=0){
    const g=ac.createGain();let fim=g
    if(p){
      const dx=p.x-ouve.x,dz=p.z-ouve.z,d=hypot(dx,dz);if(d>alcance)return null
      const k=1/(1+(d/7)**1.6)*(1-d/alcance);g.gain.value=max(.0001,k);const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=max(700,15000*exp(-d/16));g.connect(f);fim=f
      const P=ac.createStereoPanner?.();if(P&&d>.3){P.pan.value=max(-1,min(1,(dx*cos(ouve.yaw)-dz*sin(ouve.yaw))/d*.85));f.connect(P);fim=P}
    }
    fim.connect(mestre);if(eco){const e=ac.createGain();e.gain.value=eco;fim.connect(e).connect(sala)}return g
  }
  const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(max(.0002,v),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
  function ruido(o,{em=0,tipo='bandpass',de=1000,ate=de,q=1,v=.3,a=.002,d=.1}){const t=ac.currentTime+em,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=grao;s.loop=true;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(de,t);f.frequency.exponentialRampToValueAtTime(max(30,ate),t+a+d);env(g,t,a,v,d);s.connect(f).connect(g).connect(o);s.start(t,random()*.8);s.stop(t+a+d+.03);conta(s)}
  function tom(o,{em=0,tipo='sine',de=440,ate=de,v=.3,a=.002,d=.1}){const t=ac.currentTime+em,s=ac.createOscillator(),g=ac.createGain();s.type=tipo;s.frequency.setValueAtTime(de,t);s.frequency.exponentialRampToValueAtTime(max(20,ate),t+a+d);env(g,t,a,v,d);s.connect(g).connect(o);s.start(t);s.stop(t+a+d+.03);conta(s)}
  const conta=s=>{vozes++;s.onended=()=>{vozes--}}
  const j=(k=.06)=>1+(random()*2-1)*k
  // A paint gun: air let go, a pop, and the weapon's own body.
  const TIRO={
    bisnaga:o=>{ruido(o,{tipo:'bandpass',de:900*j(),ate:2600,q:1.2,v:.42,d:.09});tom(o,{tipo:'triangle',de:360*j(),ate:120,v:.34,d:.08});ruido(o,{em:.05,tipo:'highpass',de:3000,v:.08,d:.06})},
    trovao:o=>{ruido(o,{tipo:'lowpass',de:4200,ate:260,v:.95,d:.17});tom(o,{de:190*j(),ate:46,v:.95,d:.16});ruido(o,{em:.03,tipo:'bandpass',de:1700,ate:700,q:2,v:.25,d:.07})},
    doze:o=>{ruido(o,{tipo:'lowpass',de:3200,ate:170,v:1.1,d:.26});tom(o,{de:130*j(),ate:34,v:1.1,d:.24});ruido(o,{em:.02,tipo:'highpass',de:2200,v:.22,d:.12})},
    metralhinha:o=>{ruido(o,{tipo:'bandpass',de:1900*j(),ate:700,q:.9,v:.50,d:.05});tom(o,{tipo:'square',de:250*j(),ate:95,v:.17,d:.045})},
    aca:o=>{ruido(o,{tipo:'lowpass',de:3600*j(),ate:380,v:.72,d:.10});tom(o,{de:170*j(),ate:56,v:.72,d:.10});tom(o,{tipo:'square',de:96,ate:60,v:.10,d:.06})},
    emequatro:o=>{ruido(o,{tipo:'bandpass',de:2300*j(),ate:620,q:.7,v:.66,d:.08});tom(o,{de:210*j(),ate:72,v:.52,d:.075});ruido(o,{em:.02,tipo:'highpass',de:4200,v:.10,d:.05})},
    matapombo:o=>{ruido(o,{tipo:'lowpass',de:6400,ate:420,v:.80,d:.16});tom(o,{de:310*j(),ate:70,v:.62,d:.15});ruido(o,{em:.02,tipo:'bandpass',de:2600,ate:900,q:2,v:.28,d:.12})},
    awpincel:o=>{ruido(o,{tipo:'lowpass',de:5200,ate:140,v:1.15,d:.42});tom(o,{de:150,ate:30,v:1.15,d:.36});ruido(o,{em:.05,tipo:'bandpass',de:900,ate:300,q:1,v:.35,d:.3})}
  }
  // The new ones sing in the voice of another, higher or lower.
  const COMO={matapombo:['awpincel',1.36],tecoteco:['metralhinha',1.28],pipoqueira:['doze',1.24],penoventa:['metralhinha',1.12],feira:['emequatro',.90],olhuda:['emequatro',1.10],metranca:['aca',.84]}
  const TV={matapombo:.80,tecoteco:.56,pipoqueira:.90,penoventa:.62,feira:.80,olhuda:.80,metranca:.90,aca:.78,emequatro:.80,metralhinha:.62,bisnaga:.62,trovao:.85,doze:.98,awpincel:1.05}
  const S={
    tiro:(o,q)=>{const [k,tom]=COMO[q]??[q,1];return grava(o,k,{v:TV[q]??.8,tom,solto:.035})||(TIRO[q]??TIRO[k])?.(o)},
    seco:o=>{tom(o,{tipo:'square',de:900,ate:500,v:.10,d:.02});ruido(o,{tipo:'highpass',de:3000,v:.10,d:.02})},
    golpe:(o,q)=>{if(grava(o,'golpe',{v:.7,tom:q==='rolo'?.72:1.05}))return;if(q==='faquinha'){ruido(o,{tipo:'bandpass',de:1500*j(.1),ate:4200,q:1.6,v:.26,a:.02,d:.09});tom(o,{em:.02,tipo:'triangle',de:3100*j(.05),ate:2900,v:.035,d:.14})}else ruido(o,{tipo:'bandpass',de:500,ate:1900,q:1.1,v:.30,a:.03,d:.14})},
    // the blade on a wall, on wood, on whoever
    lamina:(o,m)=>{ruido(o,{tipo:'highpass',de:2600,v:.20,d:.03});tom(o,{tipo:'triangle',de:(m==='madeira'?900:2300)*j(.08),ate:m==='madeira'?500:2100,v:m==='madeira'?.22:.12,d:m==='madeira'?.06:.16})},
    pancada:o=>{if(grava(o,'pancada',{v:.85}))return;tom(o,{de:150,ate:60,v:.6,d:.10});ruido(o,{tipo:'lowpass',de:1500,ate:300,v:.5,d:.09})},
    // paint on a wall, and on somebody
    splat:o=>{if(grava(o,'splat',{v:.55,solto:.12}))return;ruido(o,{tipo:'lowpass',de:1500*j(.2),ate:260,q:2,v:.40,d:.085});tom(o,{de:300*j(.2),ate:90,v:.18,d:.06})},
    acerto:o=>{tom(o,{tipo:'triangle',de:880,ate:660,v:.30,d:.05});ruido(o,{tipo:'highpass',de:4000,v:.14,d:.03})},
    testa:o=>{tom(o,{tipo:'triangle',de:1568,ate:1568,v:.34,d:.16});tom(o,{em:.05,tipo:'sine',de:2349,ate:2349,v:.26,d:.20})},
    dor:o=>{ruido(o,{tipo:'lowpass',de:900,ate:200,q:3,v:.75,d:.13});tom(o,{de:170,ate:70,v:.45,d:.11})},
    pintou:o=>{if(grava(o,'pancada',{v:.8,tom:.8})&&grava(o,'splat',{v:.75,tom:.72,em:.04}))return;for(let i=0;i<3;i++)ruido(o,{em:i*.05,tipo:'lowpass',de:1300-250*i,ate:180,q:3,v:.55-.1*i,d:.13});tom(o,{tipo:'triangle',de:520,ate:140,v:.28,d:.34})},
    tira:o=>{if(grava(o,'recarga',{v:.55,tom:.86}))return;ruido(o,{tipo:'bandpass',de:1400,ate:700,q:3,v:.28,d:.05});tom(o,{tipo:'square',de:320,ate:180,v:.08,d:.04})},
    poe:o=>{if(grava(o,'recarga',{v:.65,tom:1.06}))return;ruido(o,{tipo:'bandpass',de:900,ate:1800,q:3,v:.34,d:.045});tom(o,{tipo:'square',de:210,ate:340,v:.10,d:.04})},
    ferrolho:o=>{if(grava(o,'bomba12',{v:.55,tom:1.22}))return;ruido(o,{tipo:'bandpass',de:2200,ate:1200,q:4,v:.30,d:.045});ruido(o,{em:.10,tipo:'bandpass',de:1300,ate:2400,q:4,v:.36,d:.05})},
    bomba12:o=>{if(grava(o,'bomba12',{v:.75}))return;ruido(o,{tipo:'bandpass',de:700,ate:1100,q:2,v:.42,d:.07});ruido(o,{em:.15,tipo:'bandpass',de:1200,ate:600,q:2,v:.50,d:.07})},
    saca:o=>{ruido(o,{tipo:'bandpass',de:1500,ate:2600,q:2,v:.16,a:.02,d:.09})},
    zoom:o=>{tom(o,{tipo:'square',de:1400,ate:1900,v:.05,d:.03})},
    passo:(o,m)=>{const g=grava(o,'passo',{v:m==='terra'?.42:.34,tom:m==='madeira'?.8:m==='metal'?1.12:1,solto:.14});if(g&&m!=='madeira'&&m!=='metal'&&m!=='agua')return;const k=m==='madeira'?[190,.32,520]:m==='metal'?[420,.22,1900]:m==='agua'?[260,.3,900]:m==='terra'?[120,.26,1200]:[150,.24,2100];tom(o,{de:k[0]*j(.12),ate:k[0]*.45,v:k[1],d:.05});ruido(o,{tipo:m==='terra'?'bandpass':'highpass',de:k[2]*j(.2),ate:k[2]*.6,q:.8,v:m==='terra'?.24:.10,d:.06});if(m==='metal')tom(o,{tipo:'triangle',de:760*j(.1),v:.05,d:.12});if(m==='agua')ruido(o,{tipo:'bandpass',de:700,ate:1900,q:1,v:.3,a:.02,d:.12})},
    pula:o=>ruido(o,{tipo:'bandpass',de:300,ate:620,q:1,v:.20,a:.02,d:.10}),
    cai:o=>{tom(o,{de:120,ate:46,v:.48,d:.10});ruido(o,{tipo:'lowpass',de:900,ate:200,v:.32,d:.10})},
    joga:o=>ruido(o,{tipo:'bandpass',de:420,ate:1500,q:1.2,v:.28,a:.03,d:.16}),
    quica:o=>{tom(o,{de:240*j(.1),ate:120,v:.30,d:.07})},
    estoura:o=>{if(grava(o,'estoura',{v:1.1}))return;ruido(o,{tipo:'lowpass',de:4200,ate:160,v:1.2,d:.34});tom(o,{de:210,ate:38,v:1.1,d:.28});for(let i=0;i<6;i++)ruido(o,{em:.10+.05*i+.03*random(),tipo:'lowpass',de:1200,ate:260,q:3,v:.26,d:.07})},
    farinha:o=>{if(!grava(o,'estoura',{v:1.2,tom:1.55}))ruido(o,{tipo:'highpass',de:1800,ate:900,v:1.1,d:.22});ruido(o,{em:.05,tipo:'highpass',de:3200,ate:1400,v:.35,a:.03,d:.9})},
    zumbe:o=>{tom(o,{de:3900,ate:3700,v:.13,a:.03,d:2.6});tom(o,{de:4620,ate:4500,v:.06,a:.03,d:1.8})},
    chia:o=>grava(o,'chia',{v:.6})||ruido(o,{tipo:'highpass',de:2600,ate:1500,v:.30,a:.05,d:1.6}),
    bipe:o=>{tom(o,{tipo:'square',de:1660,ate:1660,v:.17,d:.055});tom(o,{tipo:'sine',de:3320,ate:3320,v:.08,d:.05})},
    planta:o=>{for(let i=0;i<4;i++)tom(o,{em:.12*i,tipo:'square',de:[1200,1500,1350,1800][i],v:.10,d:.05})},
    esfrega:o=>ruido(o,{tipo:'bandpass',de:1500,ate:2600,q:2.4,v:.16,a:.08,d:.16}),
    explode:o=>{if(grava(o,'explode',{v:1.5}))return tom(o,{de:90,ate:24,v:.9,d:.9});ruido(o,{tipo:'lowpass',de:5200,ate:60,v:1.6,d:1.5});tom(o,{de:120,ate:22,v:1.5,d:1.2});for(let i=0;i<14;i++)ruido(o,{em:.25+random()*1.1,tipo:'lowpass',de:1400,ate:240,q:3,v:.34,d:.09})},
    compra:o=>{tom(o,{tipo:'square',de:988,v:.09,d:.05});tom(o,{em:.06,tipo:'square',de:1319,v:.09,d:.13})},
    nega:o=>{tom(o,{tipo:'square',de:220,ate:180,v:.12,d:.12})},
    clique:o=>{tom(o,{tipo:'square',de:660,ate:520,v:.07,d:.025});ruido(o,{tipo:'highpass',de:3500,v:.06,d:.015})},
    passa:o=>tom(o,{tipo:'square',de:420,ate:400,v:.035,d:.018}),
    vale:o=>{for(const [i,f] of [523,659,784].entries())tom(o,{em:i*.09,tipo:'sawtooth',de:f,v:.11,d:.12})},
    ganha:o=>{if(peca(o,'vitoria'))return;for(const [i,f] of [523,523,659,784,1047].entries())for(const k of [1,1.5])tom(o,{em:[0,.13,.26,.39,.56][i],tipo:'sawtooth',de:f*k,v:.085,d:i===4?.55:.14})},
    perde:o=>{if(peca(o,'derrota'))return;for(const [i,f] of [392,370,349,294].entries())tom(o,{em:i*.17,tipo:'sawtooth',de:f,ate:f*.97,v:.11,d:i===3?.5:.16})},
    pega:o=>{tom(o,{tipo:'triangle',de:520,ate:880,v:.16,d:.08})},
    conta:o=>tom(o,{tipo:'square',de:880,v:.08,d:.05}),
    radio:o=>{ruido(o,{tipo:'bandpass',de:1800,q:.8,v:.10,d:.05});tom(o,{em:.03,tipo:'square',de:1250,v:.03,d:.03})}
  }
  // Longer things, fetched when first asked for: the cover's music, how a
  // round ends, and the sound of each place, over and over.
  let livro=null;const M={},pede=k=>{livro??=abre_('musica').catch(e=>{livro=null;throw e});return M[k]??=livro.then(p=>{const l=p.J[k];return l?ac.decodeAudioData(p.b.slice(p.base+l[0],p.base+l[0]+l[1])).then(b=>({b,volta:l[3]})):null}).catch(()=>{delete M[k];return null})}
  function peca(o,k){const q=pronta[k];if(!q){pede(k).then(v=>{if(v)pronta[k]=v});return false}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=q.b;g.gain.value=.7;s.connect(g).connect(o);s.start();conta(s);return true}
  const pronta={}
  function roda(k,vol,sobe=.8){ // an endless one: {para}
    const g=ac.createGain();let s=null,fim=false;g.gain.value=.0001;g.connect(mestre);pede(k).then(q=>{if(!q||fim)return;s=ac.createBufferSource();s.buffer=q.b;if(q.volta){s.loop=true;s.loopStart=.1;s.loopEnd=.1+q.volta}s.connect(g);s.start(0,.03);g.gain.setTargetAtTime(vol,ac.currentTime,sobe)})
    return {para(d=.3){fim=true;g.gain.setTargetAtTime(.0001,ac.currentTime,d);setTimeout(()=>{try{s?.stop()}catch{/* Never began. */}g.disconnect()},d*6000)}}
  }
  function ambiente(id){if(!ac)return;lugar?.para(.4);lugar=null;if(id){lugar=roda('amb-'+(id==='obra'?'poeira':id),.30,1.5);pede('vitoria').then(v=>{if(v)pronta.vitoria=v});pede('derrota').then(v=>{if(v)pronta.derrota=v})}}
  // The cover's music; until it comes, or where it does not, a slow march on
  // two strings and a drum.
  let tema=null
  function musica(on){if(!ac)return;if(!on){tema?.para(.25);tema=null;delete M.capa;return marchar(false)}if(tema)return;tema=roda('capa',.62);pede('capa').then(q=>{if(!q&&tema)marchar(true)})}
  let marcha=null
  function marchar(on){
    if(!ac||!on){if(marcha){clearInterval(marcha.r);marcha.g.gain.setTargetAtTime(.0001,ac.currentTime,.25);const g=marcha.g;setTimeout(()=>g.disconnect(),1500);marcha=null}return}
    if(marcha)return
    const g=ac.createGain();g.gain.value=.0001;g.gain.setTargetAtTime(.42,ac.currentTime,.8);g.connect(mestre);marcha={g,i:0,t:ac.currentTime+.1,r:0}
    const B=[55,55,65.4,49],M=[[0,220],[3,261.6],[4,293.7],[6,261.6],[8,329.6],[11,293.7],[12,261.6],[14,246.9]]
    const compasso=()=>{const m=marcha;if(!m)return;while(m.t<ac.currentTime+.6){const s=m.i%16,c=Math.floor(m.i/16)%4,em=m.t-ac.currentTime,b=B[c];if(s%4===0)tom(g,{em,de:78,ate:34,v:.85,d:.16});if(s%8===4)ruido(g,{em,tipo:'highpass',de:1700,v:.24,d:.09});if(s%2===0)ruido(g,{em,tipo:'highpass',de:7000,v:.045,d:.03});if([0,3,6,8,11,14].includes(s))for(const k of [1,2.003])tom(g,{em,tipo:'sawtooth',de:b*k,v:.15,d:.15});for(const [q,f] of M)if(q===s&&c!==1)tom(g,{em,tipo:'square',de:f*(c===3?.944:1),v:.052,d:.17});m.t+=.128;m.i++}};compasso();marcha.r=setInterval(compasso,220)
  }
  return {
    ambiente,abre,ouve,longe:(p,d)=>hypot(p.x-ouve.x,p.z-ouve.z)>d,get ac(){return ac},get mestre(){return mestre},get ligado(){return liga},get volume(){return vol},saida,musica,
    toca(q,p=null,{arg,alcance=38,eco=0}={}){if(!ac||!liga||ac.state!=='running'||vozes>46&&!['explode','estoura','bipe'].includes(q))return;const o=saida(p,alcance,eco);if(o)S[q]?.(o,arg)},
    tiro(q,p){this.toca('tiro',p,{arg:q,alcance:60,eco:p?.9:.55})},
    liga(on){liga=on;try{on?localStorage.removeItem(CHAVE):localStorage.setItem(CHAVE,'off')}catch{/* This page only. */}if(fora)fora.gain.value=on?vol:0},
    poeVolume(v){vol=v;try{localStorage.setItem('ps-volume',v)}catch{/* This page only. */}if(fora&&liga)fora.gain.value=v},
    dorme(){ac?.suspend?.().catch(()=>{})},acorda(){ac?.resume?.().catch(()=>{})}
  }
}
void PI;void sin
