import{c as dt}from"./map-B4iKfqr9.js";import{t as X}from"./tela-BQWBZlV9.js";import"./three-module-DqXuIWPM.js";import{e as _}from"./three-core-a3cNtuUn.js";const tt="#ffedcf",Y="#201b34",nt="#47d8c7",ot="#2e2c3a",at="#26548c",st="#ff7a4a",et=[30,80,150,250],rt=["#5c5678","#8070a8","#b082be","#e896aa","#ffce78"],Ct={paper:tt,ink:Y,cool:nt,ground:ot,river:at,arrow:st,roofs:rt},ht=420,R=2,ut=320,ft=-19.2;function mt(e){let f=0;for(;f<et.length&&e>=et[f];)f++;return f}function Pt(e=[]){const f=[];for(const o of e){if(o.player===!1||o.dynamic||o.vx||o.vz)continue;const l=o.h||0,k=(o.y||0)+l/2,m=o.w??2*(o.r||0),y=o.d??2*(o.r||0);l<6||k<-12||m*y<60||/^(trim|prop|sign|pier|rail|bridge|awning|canopy|pole|spar|ship)$/.test(o.tag||"")||f.push([o.x,o.z,m/2,y/2,o.yaw||0,k-ft])}return f.sort((o,l)=>o[5]-l[5]),new Float32Array(f.flat())}function gt(e,f){if(!e?.length||typeof document>"u")return null;let o=1/0,l=1/0,k=-1/0,m=-1/0;for(let d=0;d<e.length;d+=6){const n=Math.hypot(e[d+2],e[d+3]);o=Math.min(o,e[d]-n),k=Math.max(k,e[d]+n),l=Math.min(l,e[d+1]-n),m=Math.max(m,e[d+1]+n)}const y=document.createElement("canvas");y.width=Math.ceil((k-o)/R)+2,y.height=Math.ceil((m-l)/R)+2;const t=y.getContext("2d");if(!t)return null;if(f){t.fillStyle=at;for(let n=0;n<y.height;n+=2){const E=l+(n+1-1)*R;let v=-1;for(let z=0;z<=y.width;z+=2){const S=z<y.width&&f(o+(z+1-1)*R,E);S&&v<0?v=z:!S&&v>=0&&(t.fillRect(v,n,z-v,2),v=-1)}}}for(let d=0;d<e.length;d+=6){const[n,E,v,z,S,D]=e.subarray(d,d+6),Q=Math.cos(S),p=Math.sin(S);t.fillStyle=rt[mt(D)],t.setTransform(Q,-p,p,Q,(n-o)/R+1,(E-l)/R+1),t.fillRect(-v/R,-z/R,2*v/R,2*z/R)}return{canvas:y,x0:o-R,z0:l-R}}function xt(e,f,o,l=[0,1]){let k=null,m=!1;const y=document.createElement("canvas");y.className="map",y.setAttribute("aria-hidden","true"),e.append(y);const t=y.getContext("2d");let d=0,n=1,E=-1,v=!0;function z(){const Q=y.clientWidth,p=Math.min(2,devicePixelRatio||1);!Q||Math.round(Q*p)===d||(d=Math.round(Q*p),y.width=y.height=d,n=p)}const S=new Float32Array(ut*2);function D(Q,p,H,J=!0,K=null){if(H-E<.08&&H>=E&&J===v||(E=H,v=J,z(),!d))return;const{course:q,mark:$,state:U}=Q,V=p.matrixWorld.elements;let w=-V[8],N=-V[10];const O=Math.hypot(w,N)||1;w/=O,N/=O;const Z=Q.motor?.position||p.position,i=d/2,c=i-5*n,s=c/ht,b=(r,a)=>i+((r-Z.x)*-N+(a-Z.z)*w)*s,g=(r,a)=>i-((r-Z.x)*w+(a-Z.z)*N)*s;if(t.clearRect(0,0,d,d),t.save(),t.beginPath(),t.arc(i,i,i-1.5*n,0,2*Math.PI),t.fillStyle=ot,t.fill(),m||(m=!0,k=gt(f,o)),k){t.save(),t.clip();const r=s*R,a=k.x0-Z.x,x=k.z0-Z.z;t.setTransform(-N*r,-w*r,w*r,-N*r,i+s*(-N*a+w*x),i-s*(w*a+N*x)),t.drawImage(k.canvas,0,0),t.restore()}t.lineWidth=2*n,t.strokeStyle=Y,t.stroke(),t.restore();const C=K?K.spots(S):0;if(C){const r=Math.min(2*n,Math.max(1.3*n,d/62)),a=c-r-n;let x=!1;t.beginPath();for(let u=0;u<C;u++){const M=b(S[u*2],S[u*2+1]),A=g(S[u*2],S[u*2+1]);(M-i)*(M-i)+(A-i)*(A-i)>a*a||(t.moveTo(M+r,A),t.arc(M,A,r,0,2*Math.PI),x=!0)}x&&(t.lineWidth=.75*r,t.strokeStyle=Y,t.stroke(),t.fillStyle=tt,t.fill())}if(J&&U!=="idle")for(let r=$>0?1:0;r>=0;r--){const a=q[$+r];if(!a)continue;const x=r?3:5.5;let u=b(a.x,a.z)-i,M=g(a.x,a.z)-i;const A=Math.hypot(u,M),F=A>c-x*n;if(F&&(u*=(c-x*n)/A,M*=(c-x*n)/A),t.globalAlpha=r?.45:1,t.beginPath(),F){const W=Math.atan2(M,u),j=x*1.5*n;t.moveTo(i+u+Math.cos(W)*j,i+M+Math.sin(W)*j),t.lineTo(i+u+Math.cos(W+2.3)*j,i+M+Math.sin(W+2.3)*j),t.lineTo(i+u+Math.cos(W-2.3)*j,i+M+Math.sin(W-2.3)*j),t.closePath()}else t.arc(i+u,i+M,Math.max(x,a.r*s/n)*n,0,2*Math.PI);t.fillStyle=nt,t.fill(),t.globalAlpha=r?.8:1,t.lineWidth=2*n,t.strokeStyle=Y,t.stroke(),t.globalAlpha=1}const P=6*n;t.beginPath(),t.moveTo(i,i-P*1.3),t.lineTo(i+P*.85,i+P),t.lineTo(i,i+P*.45),t.lineTo(i-P*.85,i+P),t.closePath(),t.fillStyle=st,t.fill(),t.lineJoin="round",t.lineWidth=2*n,t.strokeStyle=Y,t.stroke();const I=Z.x+l[0],B=Z.z+l[1],L=b(I,B)-i,h=g(I,B)-i,T=Math.hypot(L,h)||1;t.font=`800 ${9*n}px Barlow,sans-serif`,t.textAlign="center",t.textBaseline="middle",t.lineWidth=3*n,t.strokeStyle=Y,t.strokeText("N",i+L/T*(c-3*n),i+h/T*(c-3*n)),t.fillStyle=tt,t.fillText("N",i+L/T*(c-3*n),i+h/T*(c-3*n))}return{draw:D,canvas:y}}const yt=`
/* Top left, where you are: the corner map, the race clock on it, and the
   radio under them (radio/radio.css). The clock is the map's: beside it on
   a wide or a short screen, under it on an upright phone. Read-outs are
   plates cut with a brush; the map, pressed to open the big map, is round.
   The edges and the map's size are shared (screen.css). */
.ink-route {
  --left:env(safe-area-inset-left,0px);
  --right:env(safe-area-inset-right,0px);
  --top:env(safe-area-inset-top,0px);
  --x0:calc(var(--left) + var(--gx));
  --y0:calc(var(--top) + var(--gy));
  --paper:#ffedcf;
  --light:#ffbd75;
  --ink:#201b34;
  position:fixed;
  inset:0;
  z-index:1;
  color:var(--paper);
  font:500 14px/1.2 Barlow,sans-serif;
  pointer-events:none;
  user-select:none;
  -webkit-user-select:none;
}
.ink-route[hidden], .ink-route [hidden] {display:none!important}
.ink-route .map {
  position:absolute;
  top:var(--y0);
  left:var(--x0);
  width:var(--map);
  height:var(--map);
  border-radius:50%;
  filter:drop-shadow(0 3px 0 #161328a0);
}
/* The clock: the time, large, and the bird that marks it; under them the
   leg and the count of checkpoints. The split against the best run and
   the note sit to its right, the split level with the time. */
.ink-route .watch {
  position:absolute;
  top:var(--y0);
  left:calc(var(--x0) + var(--map) + 8px);
  display:grid;
  grid-template-columns:auto auto;
  grid-template-rows:auto 1fr;
  align-items:start;
  column-gap:6px;
  white-space:nowrap;
}
.ink-route .face {
  grid-row:1/span 2;
  min-width:146px;
  max-width:200px;
  box-sizing:border-box;
  padding:7px 14px 8px 13px;
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  grid-template-areas:"time quill" "leg total";
  align-items:center;
  gap:1px 8px;
  background:#161328eb;
  clip-path:polygon(2% 3%,91% 0,84% 2%,100% 1%,97% 87%,98% 83%,97% 95%,52% 100%,0 95%,1% 52%,0 60%);
}
.ink-route time {
  grid-area:time;
  font:italic 800 30px/1 'Barlow Condensed',sans-serif;
  font-variant-numeric:tabular-nums;
  letter-spacing:.015em;
}
.ink-route time.long {font-size:26px}
.ink-route .quill {grid-area:quill;width:33px;height:22px;justify-self:end}
.ink-route .leg, .ink-route .total {
  font:italic 800 15px/1.05 'Barlow Condensed',sans-serif;
  text-transform:uppercase;
  letter-spacing:.02em;
}
.ink-route .leg {grid-area:leg;color:var(--light);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ink-route .total {grid-area:total;justify-self:end;color:var(--paper);font-variant-numeric:tabular-nums}
.ink-route .split {
  grid-column:2;
  grid-row:1;
  justify-self:start;
  margin-top:4px;
  padding:5px 10px 6px 9px;
  font:italic 800 21px/1 'Barlow Condensed',sans-serif;
  font-variant-numeric:tabular-nums;
  color:var(--ink);
  background:var(--paper);
  clip-path:polygon(0 9%,100% 0,97% 88%,3% 100%);
  transform:rotate(-2deg);
}
.ink-route .split.ahead {background:#5fe3cb}
.ink-route .split.behind {background:#ff8f7c}
.ink-route .note {
  grid-column:2;
  grid-row:2;
  justify-self:start;
  align-self:end;
  margin:3px 0 0;
  padding:4px 11px 6px;
  font-size:14px;
  color:var(--ink);
  background:var(--paper);
  clip-path:polygon(1% 8%,100% 0,99% 57%,100% 45%,99% 93%,12% 100%,15% 97%,0 100%);
}
.ink-route .note:empty {display:none}
/* With no split, the note takes the row by the time. */
.ink-route .split[hidden]+.note {grid-row:1/span 2;align-self:center}
/* An upright phone: the clock under the map, at the same left edge. */
@media (max-width:599px) and (min-height:480px) {
  .ink-route .watch {top:calc(var(--y0) + var(--map) + 8px);left:var(--x0)}
}
/* A large screen: the clock a little larger, as the map is. */
@media (min-width:1200px) and (min-height:700px) {
  .ink-route .face {min-width:164px;padding:8px 16px 9px 15px}
  .ink-route time {font-size:34px}
  .ink-route time.long {font-size:29px}
  .ink-route .leg, .ink-route .total {font-size:16px}
}
/* The X card's frame: smaller, beside the smaller map, its note under it. */
@media (max-height:300px) {
  .ink-route .face {min-width:124px;padding:5px 11px 6px 10px}
  .ink-route time {font-size:24px}
  .ink-route time.long {font-size:21px}
  .ink-route .leg, .ink-route .total {font-size:13px}
  .ink-route .quill {width:26px;height:17px}
  .ink-route .watch {grid-template-columns:auto}
  .ink-route .face {grid-row:auto}
  .ink-route :is(.split,.note) {grid-column:1;grid-row:auto}
  .ink-route .split {position:absolute;left:calc(100% + 6px);top:0}
}
/* Top centre, the news: the title card, the city's name or a player
   course's, large, and the line under it, on every load and change of
   course, for a few seconds of play. A long name is smaller, and on a
   narrow screen takes two lines. */
.ink-route .hint {
  position:absolute;
  top:calc(var(--top) + 20vh);
  left:50%;
  display:flex;
  flex-direction:column;
  align-items:center;
  width:max-content;
  max-width:calc(100% - 24px);
  white-space:nowrap;
  font:italic 800 21px/1 'Barlow Condensed',sans-serif;
  letter-spacing:.02em;
  text-transform:uppercase;
  transform:translateX(-50%) rotate(-1deg);
  animation:ink-hint .5s ease both;
}
.ink-route .hint .city {
  padding:10px 28px 12px;
  font-size:clamp(40px,7.5vmin,66px);
  color:var(--paper);
  background:#161328eb;
  clip-path:polygon(2% 3%,91% 0,84% 2%,100% 1%,97% 87%,98% 83%,97% 95%,52% 100%,0 95%,1% 52%,0 60%);
}
.ink-route .hint .city.long {
  font-size:clamp(30px,6vmin,52px);
  white-space:normal;
  overflow-wrap:anywhere;
  text-align:center;
  text-wrap:balance;
}
.ink-route .hint .line {
  margin-top:-3px;
  padding:7px 18px 9px;
  color:var(--ink);
  background:var(--light);
  clip-path:polygon(1% 8%,100% 0,99% 57%,100% 45%,99% 93%,12% 100%,15% 97%,0 100%);
}
/* Gone, it fades for a moment. */
.ink-route .hint.fading[hidden] {display:flex!important;animation:ink-hint-out .6s ease both}
@keyframes ink-hint {from {opacity:0;transform:translateX(-50%) translateY(8px) rotate(-1deg)}}
@keyframes ink-hint-out {to {opacity:0}}
/* The course list open (live.js): the card steps aside until it closes. */
.ink-route .hint > * {transition:opacity .25s}
body:has(.ink-city.open) .ink-route .hint > * {opacity:0}
/* Paused, the map and the clock stay, and these give way to the card. */
body:has(.ink-controls dialog[open]) .ink-route :is(.hint,.tip) {visibility:hidden}
@media(prefers-reduced-motion:reduce){
  .ink-route .hint {animation:none}
  .ink-route .hint.fading[hidden] {display:none!important}
  .ink-route .hint > * {transition:none}
}
/* A large screen: a quarter larger, growing up from its foot. */
@media(min-width:1280px) and (min-height:640px){
  .ink-route .hint {scale:1.25;transform-origin:0 100%}
}
@media(max-height:480px),(max-width:450px){
  .ink-route .hint {font-size:18px}
}
/* A phone held upright: the card below the map and the clock under it. */
@media(max-aspect-ratio:3/4){
  .ink-route .hint {top:calc(var(--top) + max(20vh,168px))}
}
/* A short screen (a phone on its side): up in the top row, between the map
   and the row at the right, to stay above the player's head, a little
   smaller and leaning left, where the row leaves more room. */
@media(max-height:480px) and (min-aspect-ratio:3/2){
  .ink-route .hint {top:calc(var(--y0) + 4px);left:calc(50% - 60px);scale:.86;transform-origin:50% 0}
}
/* The X card's frame: smaller again, to fit between the map and the row. */
@media (max-width:419px) and (max-height:300px) {
  body:has(>#open-full) .ink-route .hint {scale:.68;transform-origin:0 0;left:calc(50% + 6px)}
}
/* The arrow to the coming checkpoint, at the edge of the screen when it is
   out of view, kept clear of the map, the clock and the top row. */
.ink-route .tip {
  --l:29px;--r:29px;--b:42px;--t:22px;
  position:absolute;
  width:96px;
  margin:-26px 0 0 -48px;
  left:clamp(calc(var(--left) + var(--l)),var(--x),calc(100% - env(safe-area-inset-right,0px) - var(--r)));
  top:calc(clamp(calc(var(--top) + var(--t)),var(--y),calc(100% - env(safe-area-inset-bottom,0px) - var(--b))) + var(--dy,0px));
  text-align:center;
  filter:drop-shadow(0 1px 1px #160e23aa);
}
.ink-route .tip.thumbs {
  --edge:clamp(18px,5vw,60px);
  --base:clamp(20px,6vh,64px);
  --l:calc(var(--edge) + 138px);
  --r:calc(var(--edge) + 122px);
  --b:calc(var(--base) + 172px);
  --t:87px;
}
/* By the map and the clock, below them; by the row, below it. */
.ink-route .tip.by-watch {--t:calc(var(--gy) + var(--map) + 30px)}
.ink-route .tip.by-clock {--t:84px}
@media (max-width:599px) and (min-height:480px) {
  .ink-route .tip.by-watch {--t:calc(var(--gy) + var(--map) + 128px)}
}
@media(max-aspect-ratio:1/1),(max-width:500px) {
  .ink-route .tip.thumbs {--l:29px;--r:29px;--b:calc(var(--base) + 276px)}
}
.ink-route .tip svg {display:block;width:62px;height:54px;margin:auto;overflow:visible}
.ink-route .tip .pulse {animation:ink-pulse 1.1s ease-in-out infinite}
@keyframes ink-pulse {50% {scale:1.12}}
@media(prefers-reduced-motion:reduce){.ink-route .tip .pulse {animation:none}}
.ink-route .tip.past svg {filter:drop-shadow(0 1px 2px #130c24)}
.ink-route .tip .chevron {display:none;width:44px;height:30px;margin:2px auto 0}
.ink-route .tip.mark {translate:0 -100%;margin-top:-6px}
.ink-route .tip.mark .chevron {display:block}
.ink-route .tip.mark .quill {display:none!important}
.ink-route .tip.ready {translate:0 0;margin-top:calc(8vmin - 14px)}
.ink-route .tip.ready svg {display:none!important}
.ink-route .range {
  display:inline-block;
  color:var(--paper);
  font:italic 800 25px/1 'Barlow Condensed',sans-serif;
  padding:4px 10px 5px;
  border:2px solid #47d8c7;
  white-space:nowrap;
  background:#161328df;
  clip-path:polygon(0 8%,100% 0,96% 91%,3% 100%);
}
`,wt=`<style>${yt}</style>
  <div class="watch">
    <div class="face">
      <span class="leg"></span>
      <span class="total" aria-live="polite"></span>
      <time role="timer"></time>
      <svg class="quill" viewBox="0 0 38 24" aria-hidden="true">
        <path fill="#39d7be" d="M4 9Q13 10 16 17Q9 16 7 13L13 14Q6 12 4 9M22 17Q25 11 34 9L27 14L32 13Q26 17 22 17M12 18L16 19L12 20Z M21 19L27 18L25 20Z"/>
        <path fill="#ffbd75" d="M1 2C6 6 17 3 17 17Q14 11 10 10L14 10Q6 9 1 2M21 17C20 4 29 9 37 2L31 9L24 12L30 10Z"/>
        <path fill="#fff1d6" d="M2 3Q16 5 16 12Q13 8 2 3M22 12Q24 7 35 4Z"/>
      </svg>
    </div>
    <span class="split" hidden></span>
    <span class="note" role="status"></span>
  </div>
  <div class="hint" role="status" hidden><span class="city"></span><span class="line">Passe por todas as argolas</span></div>
  <div class="tip" aria-hidden="true">
    <svg class="arrow pulse" viewBox="0 0 32 28">
      <path fill="#47d8c7" stroke="#161328" stroke-width="3" stroke-linejoin="round" d="M2 2L31 14L2 26L9 14Z"/>
      <path fill="#d8fff8" d="M6 5L26 14L11 13Z"/>
    </svg>
    <span class="range"></span>
    <svg class="chevron pulse" viewBox="0 0 28 18">
      <path fill="#47d8c7" stroke="#161328" stroke-width="2.6" stroke-linejoin="round" d="M2 2L14 8L26 2L14 16Z"/>
    </svg>
  </div>`,it=e=>String(e).padStart(2,"0"),lt=e=>Math.floor(e/6e3)+":"+it(Math.floor(e/100)%60)+"."+it(e%100),kt=e=>(e>0?"+":e<0?"−":"")+(Math.abs(e)/100).toFixed(2),G=(e,f)=>{if(e.textContent===f)return;const o=e.firstChild;f&&o?.nodeType===3&&o.data&&!o.nextSibling?o.data=f:e.textContent=f},vt=({state:e})=>e==="run"||e==="done"||e==="left",bt=({state:e})=>e!=="done";function Mt(e){const{state:f,mark:o,elapsed:l,best:k}=e;return f==="left"?"Passeio":f==="run"&&e.t-e.missed<2.5&&e.missed>e.passed?"Passou direto: volte":f==="run"&&o<=1&&l<4?k?"Melhor  "+lt(k.at(-1)):"Passe pelas argolas":""}function Bt(e,f,o){const l=document.createElement("aside");let k=null;l.className="ink-route",l.setAttribute("aria-label","Corrida"),l.innerHTML=wt;const m=c=>l.querySelector(c),y=m(".watch"),t=m(".leg"),d=m(".total"),n=m("time"),E=m(".note"),v=m(".split"),z=m(".hint"),S=m(".hint .city"),D=matchMedia("(prefers-reduced-motion: reduce)");let Q=0;const p=m(".tip"),H=m(".tip .arrow"),J=m(".range"),K=m(".quill").cloneNode(!0);p.insertBefore(K,J);const q=new _,$=new _,U=new _,V=xt(l,e,f,o);document.body.append(l);const w=Object.assign([],{at:-1e9});function N(){const c=p.classList.contains("thumbs"),s=k?.querySelector(".play:not([hidden]) .cue:not([hidden])"),b=s&&+getComputedStyle(s).opacity>.05?s.getBoundingClientRect():null,g=document.querySelector(".ink-live.on .chip"),C=g&&getComputedStyle(g).visibility==="visible"?g.getBoundingClientRect():null,P=document.querySelector(".ink-city.on"),I=P&&getComputedStyle(P).visibility==="visible"?P.getBoundingClientRect():null,B=[b,C,I].filter(r=>r?.width);if(!c&&!B.length){O&&p.style.setProperty("--dy","0px"),O=0;return}const L=performance.now();if(!c)w.length=0,w.at=-1e9;else if(w.width!==X.w||w.height!==X.h||L-w.at>1e3){w.length=0,w.width=X.w,w.height=X.h,w.at=L;for(const r of k.querySelectorAll(":is(.stick:not(.moving),[data-hold],.pause)"))w.push(r.getBoundingClientRect());V.canvas.hidden||w.push(V.canvas.getBoundingClientRect())}p.style.setProperty("--dy","0px");const h=p.getBoundingClientRect();let T=0;for(let r=0;r<2;r++)for(const a of[...w,...B]){if(!a.width||a.right<h.left-6||a.left>h.right+6)continue;const x=h.top+T;h.bottom+T<a.top-6||x>a.bottom+6||(T=a.top+a.bottom>X.h?a.top-6-h.bottom:a.bottom+6-h.top)}O=T,p.style.setProperty("--dy",Math.round(T)+"px")}let O=0;function Z(c,s,b,g=!1){if(!s){p.hidden=!0;return}const{point:C}=s,P=c.position.distanceTo(C),I=c.projectionMatrix.elements;q.copy(C).applyMatrix4(c.matrixWorldInverse);let B=q.x*I[0],L=-q.y*I[5];const h=q.z<0&&Math.abs(B)<-.91*q.z&&Math.abs(L)<-.88*q.z,T=(s.r||0)*I[5]/Math.max(.001,-q.z),r=!b||b.cast(c.position,C,.03)>P-.4;if(p.hidden=!g&&h&&r&&T>.14,p.hidden)return;p.classList.toggle("mark",h&&!g),h&&!g&&(L-=Math.min(T,.5)*-q.z),q.z>0&&(B+=Math.sign(B||1)*q.z,L*=.23);const a=h?-q.z:Math.max(1e-4,Math.hypot(B/.83,L/.69)),x=.5+.5*B/a;let u=.5+.5*L/a;if(h&&!g&&b){$.copy(b.position).y+=2.6,U.copy(b.position).y-=.3,$.project(c),U.project(c);const F=.5+.5*$.x,W=.5-.5*$.y,j=.5-.5*U.y,pt=70/Math.max(1,X.w),ct=80/Math.max(1,X.h);$.z<1&&Math.abs(x-F)<pt&&u>W&&u-ct<j&&(u=W-.01)}p.style.setProperty("--x",x*100+"%"),p.style.setProperty("--y",u*100+"%"),k??=document.querySelector(".ink-controls"),p.classList.toggle("thumbs",!!k?.classList.contains("touch")),p.classList.toggle("by-watch",x*X.w<246),p.classList.toggle("by-clock",x*X.w>X.w-246),p.classList.toggle("past",h),p.classList.toggle("ready",g&&h),H.style.display=h?"none":"",K.style.display=h?"":"none",h||(H.style.transform="rotate("+Math.atan2(L,B*c.aspect)+"rad)"),N();const M=b?b.position.distanceTo(C):P,A=b?Math.round(b.position.y-C.y):0;G(J,g&&A>20?"↓ "+A+" m":Math.round(M)+" m")}function i(c,s,b){l.hidden=!1;const{state:g,mark:C,elapsed:P,course:I,best:B,legs:L,splits:h,t:T,passed:r}=s,a=vt(s);if(y.hidden=!a,s.hint){const j=s.named?.()||dt();G(S,j),S.classList.contains("long")!==j.length>14&&S.classList.toggle("long")}z.hidden!==!s.hint&&(z.hidden=!s.hint,clearTimeout(Q),z.classList.toggle("fading",!s.hint&&!D.matches),s.hint||(Q=setTimeout(()=>z.classList.remove("fading"),650)));const x=bt(s);if(V.canvas.hidden=!x,l.classList.toggle("mapped",x),x&&V.draw(s,c,T,!s.roaming&&(g==="ready"||g==="run"),b),!a){Z(c,g==="ready"?I[C]:null,s.motor,g==="ready");return}const u=g==="done";G(t,u?s.record?"Recorde":"Chegada":(L.find(j=>j.end>=C)||L.at(-1)).name),G(d,C+" / "+I.length);const M=u?h.at(-1):Math.round(P*100);n.classList.toggle("long",M>=6e4),G(n,lt(M));const A=h.length-1,F=A>=0&&B&&!(u&&s.record)?h[A]-B[A]:null,W=F!==null&&g!=="left"&&(u||T-r<2.6);v.hidden=!W,W&&(v.classList.toggle("ahead",F<0),v.classList.toggle("behind",F>0),G(v,kt(F))),G(E,Mt(s)),Z(c,g==="run"?I[C]:null,s.motor)}return{draw:i,hide(){l.hidden=!0},dispose(){l.remove()}}}export{mt as b,Ct as c,Pt as f,Bt as h,lt as t};
