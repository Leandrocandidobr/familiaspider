// What whoever plays wishes, from fingers, from a keyboard and a mouse, or
// from a gamepad: each into the same few words (p.e in jogo.js), and the
// look. On a telephone the left thumb walks from wherever it lands; the
// right one looks, and goes on looking while it holds the trigger.
const {min,max,abs,hypot,PI,sign}=Math
const CHAVE='ps-opcoes',PADRAO={sens:1,ajuda:true,auto:false,canhoto:false,treme:true,baixa:false}
export function opcoes(){let o={...PADRAO};try{Object.assign(o,JSON.parse(localStorage.getItem(CHAVE)??'{}'))}catch{/* As they come. */}return {...o,guarda(k,v){this[k]=v;o[k]=v;try{localStorage.setItem(CHAVE,JSON.stringify(o))}catch{/* This page only. */}}}}

export function controles({palco,hud,op,pausa=()=>{},placar=()=>{},loja=()=>{},fala=()=>{},volta=pausa,ativo=()=>true}){
  let tipo=matchMedia('(pointer: coarse)').matches?'toque':'mouse'
  const muda=q=>{if(q!==tipo){tipo=q;document.body.dataset.controle=q}};document.body.dataset.controle=tipo
  const T={x:0,z:0,dx:0,dy:0},tecla=new Set(),botao={},apertou=new Set()
  // --- Fingers ----------------------------------------------------------------------------
  const base=document.createElement('div'),bola=document.createElement('i');base.className='ps-alavanca';base.append(bola);base.hidden=true;palco.append(base)
  let anda=null,olha=null
  const raio=()=>min(64,innerHeight*.17)
  function desce(e){
    if(e.pointerType==='mouse'||!ativo())return;muda('toque')
    const alvo=e.target.closest('[data-b]'),esq=(op.canhoto?innerWidth-e.clientX:e.clientX)<innerWidth*.42
    if(alvo){const b=alvo.dataset.b;botao[b]=e.pointerId;apertou.add(b);alvo.classList.add('on');if(b==='fogo'||b==='mira')olha??={id:e.pointerId,x:e.clientX,y:e.clientY,b,alvo};else alvo.setPointerCapture?.(e.pointerId);e.preventDefault();return}
    if(e.target.closest('button,a,input,.ps-painel'))return
    if(esq&&!anda){anda={id:e.pointerId,x:e.clientX,y:e.clientY};base.hidden=false;base.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;bola.style.transform=''}
    else if(!olha||olha.b)olha={id:e.pointerId,x:e.clientX,y:e.clientY};e.preventDefault()
  }
  function move(e){
    if(anda?.id===e.pointerId){const R=raio();let x=e.clientX-anda.x,y=e.clientY-anda.y;const d=hypot(x,y);if(d>R*1.35){anda.x+=x*(1-R*1.35/d);anda.y+=y*(1-R*1.35/d);base.style.transform=`translate(${anda.x}px,${anda.y}px)`;x=e.clientX-anda.x;y=e.clientY-anda.y}
      const l=hypot(x,y),k=l<R*.16?0:min(1,(l-R*.16)/(R*.62));T.x=l?x/l*k:0;T.z=l?-y/l*k:0;const m=min(1,R/(l||1));bola.style.transform=`translate(${x*m}px,${y*m}px)`}
    else if(olha?.id===e.pointerId){const L=e.getCoalescedEvents?.()??[];void L;T.dx+=e.clientX-olha.x;T.dy+=e.clientY-olha.y;olha.x=e.clientX;olha.y=e.clientY}
  }
  function sobe(e){
    if(anda?.id===e.pointerId){anda=null;T.x=T.z=0;base.hidden=true}if(olha?.id===e.pointerId)olha=null
    for(const b in botao)if(botao[b]===e.pointerId){delete botao[b];for(const n of document.querySelectorAll(`[data-b="${b}"]`))n.classList.remove('on')}
  }
  const ouve=[[palco,'pointerdown',desce],[window,'pointermove',move],[window,'pointerup',sobe],[window,'pointercancel',sobe],[palco,'contextmenu',e=>e.preventDefault()],[palco,'touchstart',e=>{if(!e.target.closest('button,a,input,.ps-painel'))e.preventDefault()}]]
  // --- Mouse and keys ----------------------------------------------------------------------------
  let preso=false
  const prende=()=>{if(tipo==='mouse'&&ativo()&&!preso)palco.requestPointerLock?.()?.catch?.(()=>{})}
  ouve.push([document,'pointerlockchange',()=>{const era=preso;preso=document.pointerLockElement===palco;if(era&&!preso&&ativo())pausa()}],
    [window,'mousemove',e=>{if(preso&&(abs(e.movementX)<400)){T.dx+=e.movementX*.62;T.dy+=e.movementY*.62}}],
    [palco,'mousedown',e=>{if(!ativo())return;muda('mouse');if(!preso){if(!e.target.closest('button,a,input,.ps-painel'))prende();return}if(e.button===0){botao.fogo='m';apertou.add('fogo')}else if(e.button===2){botao.mira='m';apertou.add('mira')}else if(e.button===1)apertou.add('antes')}],
    [window,'mouseup',e=>{const b=e.button===0?'fogo':e.button===2?'mira':null;if(b&&botao[b]==='m')delete botao[b]}],
    [window,'wheel',e=>{if(preso&&ativo())apertou.add(e.deltaY>0?'frente':'tras')}],
    [window,'keydown',e=>{if(e.target instanceof HTMLInputElement)return;if(e.code==='Tab'){e.preventDefault();if(!e.repeat)placar(true);return}if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)volta();return}if(!ativo())return;if(['Space','ArrowUp','ArrowDown','ControlLeft'].includes(e.code)||e.ctrlKey&&['KeyW','KeyS','KeyD','KeyR'].includes(e.code))e.preventDefault();if(e.repeat)return;muda('mouse');tecla.add(e.code);const d=/^Digit([1-5])$/.exec(e.code);if(d)apertou.add('v'+d[1]);if(e.code==='KeyB')loja();if(e.code==='KeyZ'||e.code==='KeyX')fala();if(e.code==='KeyQ')apertou.add('antes');if(e.code==='Space')apertou.add('pula');if(e.code==='KeyG')apertou.add('larga');if(e.code==='KeyP')pausa()}],
    [window,'keyup',e=>{tecla.delete(e.code);if(e.code==='Tab')placar(false)}],[window,'blur',()=>{tecla.clear();for(const b in botao)delete botao[b];anda=olha=null;T.x=T.z=0;base.hidden=true}])
  for(const [n,t,f] of ouve)n.addEventListener(t,f,{passive:false})
  // --- A gamepad -----------------------------------------------------------------------------------
  const antes=[];let P={x:0,z:0,lx:0,ly:0,b:[]}
  function pad(){
    let g=null;for(const x of navigator.getGamepads?.()??[])if(x?.connected&&(!g||x.mapping==='standard'))g=x;P.b.length=0;P.x=P.z=P.lx=P.ly=0;if(!g){antes.length=0;return}
    const e=(a,b,m=.16)=>{const l=hypot(a,b);if(l<m)return [0,0];const k=min(1,(l-m)/(1-m-.04))/l;return [a*k,b*k]},[x,y]=e(g.axes[0]??0,g.axes[1]??0),[u,v]=e(g.axes[2]??0,g.axes[3]??0,.12);P.x=x;P.z=-y;const c=hypot(u,v);P.lx=u*c;P.ly=v*c
    // The stick goes about the shop as the cross does.
    if(hud.lojaAberta){const v=[[12,y<-.6],[13,y>.6],[14,x<-.6],[15,x>.6]];for(const [i,on] of v){if(on&&!antes[i+100]){muda('controle');hud.botao(i)}antes[i+100]=on}}
    g.buttons.forEach((b,i)=>{const on=b.pressed||b.value>.35;P.b[i]=on;if(on&&!antes[i]){muda('controle');if(hud.botao?.(i)){antes[i]=on;return}const n={3:'frente',4:'v4',5:'antes',9:'pausa',8:'placar',12:'v3',13:'loja',14:'v1',15:'v2'}[i];if(n==='pausa')pausa();else if(n==='loja')loja();else if(n&&ativo())apertou.add(n);if(i===8)placar(true)}if(!on&&antes[i]&&i===8)placar(false);antes[i]=on});if(x||y||u||v)muda('controle')
  }
  const V={v1:2,v2:1,v3:0,v4:3,v5:4}
  // Into the player's words, once a frame. `ima`: {dx,dy (radians to the
  // nearest they might mean), forca 0..1}, for fingers and sticks.
  function le(p,dt,ima){
    pad();const e=p.e,on=ativo(),k=c=>on&&tecla.has(c)?1:0
    let x=T.x+k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft')+(on?P.x:0),z=T.z+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')+(on?P.z:0);const l=hypot(x,z);if(l>1){x/=l;z/=l}e.x=on?x:0;e.z=on?z:0
    e.anda=on&&(!!k('ShiftLeft')||tipo!=='mouse'&&l>.05&&l<.45);const pulo=on&&(!!k('Space')||'pula' in botao||!!P.b[0]||apertou.has('pula'));if(pulo&&!e.pula)agacha=false;e.pula=pulo;e.agacha=on&&(!!k('ControlLeft')||!!k('KeyC')||agacha||!!P.b[1]);e.atira=on&&('fogo' in botao||!!P.b[7]||apertou.has('fogo'));e.mira=on&&('mira' in botao||!!P.b[6]||apertou.has('mira'));e.recarrega=on&&(!!k('KeyR')||'recarrega' in botao||!!P.b[2]||apertou.has('recarrega'));e.usa=on&&(!!k('KeyE')||'usa' in botao||!!P.b[2])
    for(const b of apertou){if(!on)break;if(b in V)e.troca=V[b];else if(b==='antes'||b==='frente'||b==='tras')e.troca=b;else if(b==='agacha')agacha=!agacha;else if(b.startsWith('arma:'))e.troca=b.slice(5);else if(b==='larga')e.larga=true}
    apertou.clear()
    // The look: slower through the glass, and by whoever is in front.
    const fino=p.zoom?[1,.42,.20][p.zoom]:1,s=op.sens*fino;let g=0
    if(ima&&op.ajuda&&tipo!=='mouse')g=ima.forca
    const atrito=1-.52*g,f=tipo==='mouse'?.0026:.0050;let dx=on?T.dx*f*s*atrito:0,dy=on?T.dy*f*s*atrito*.86:0;T.dx=T.dy=0
    if(on&&(P.lx||P.ly)){dx+=P.lx*3.4*dt*s*atrito;dy+=P.ly*2.3*dt*s*atrito}
    // While they move or shoot, a light hand towards them.
    if(g>0&&(l>.2||e.atira||abs(dx)+abs(dy)>.0004)){const q=min(1,dt*(e.atira?3.4:2.1))*g;dx+=-ima.dx*q;dy+=-ima.dy*q*.7}
    p.yaw-=dx;p.pitch=max(-1.45,min(1.45,p.pitch-dy));if(p.yaw>PI)p.yaw-=2*PI;if(p.yaw<-PI)p.yaw+=2*PI
  }
  let agacha=false;void sign
  return {le,prende,solta(){if(document.pointerLockElement)document.exitPointerLock?.()},get tipo(){return tipo},get agacha(){return agacha},levanta(){agacha=false},limpa(){apertou.clear();T.dx=T.dy=0;for(const b in botao)delete botao[b];for(const n of document.querySelectorAll('[data-b].on'))n.classList.remove('on')},aperta(b){apertou.add(b)},
    fim(){for(const [n,t,f] of ouve)n.removeEventListener(t,f);base.remove()}}
}
