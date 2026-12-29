// What is on the glass over the game: life, coat, paint left, money, the
// clock, where the others are, who painted whom, what is said; the shop and
// the table of points. Nothing is written to the page unless it changed.
import {ARMAS,ORDEM,EXTRAS,LOJA,JOGA} from './armas.js'
import {TIMES,GENTE} from './elenco.js'
const {min,max,abs,PI,sin,cos,hypot,ceil,floor,random}=Math
const icones=new URL('../../art/ps/icones.webp',import.meta.url).href,rostos=new URL('../../art/ps/rostos.webp',import.meta.url).href
export const arma=(q,c='')=>{const i=ORDEM.indexOf(q);return `<i class="ps-arma ${c}" style="--i:url(${icones});--x:${i%4};--y:${floor(i/4)}"></i>`}
export const rosto=(id,c='')=>{const i=GENTE.findIndex(g=>g.id===id);return `<i class="ps-rosto ${c}" style="background-image:url(${rostos});--x:${i%5};--y:${floor(i/5)}"></i>`}
export const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
const S=(d,c='')=>`<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true"><path d="${d}"/></svg>`
export const IC={
  vida:S('M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'),capa:S('M7 2.500l2.200 0c.5 2.300 1.500 3.500 2.800 3.500s2.300-1.200 2.800-3.500L17 2.500l1.200 5.500 1.800 2.500V21H4V10.500L5.800 8zM11 9H7v3.500h4zm6 0h-4v3.500h4zm-6 5.500H7V18h4zm6 0h-4V18h4z'),
  capacete:S('M12 1.500c4.700 0 8 3.200 8 7.500v2.500H4V9c0-4.300 3.300-7.500 8-7.500zM5 13h14l-.6 2H5.600zM6 16.500h12V23H6zM11 18H8v3h3zm5 0h-3v3h3z'),
  fogo:S('M12 2v4M12 18v4M2 12h4M18 12h4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11.500v1','t'),pula:S('M12 4l7 8h-4v8H9v-8H5z'),agacha:S('M12 20l-7-8h4V4h6v8h4z'),recarrega:S('M19 12a7 7 0 1 1-2.200-5.100M19 3v5h-5','t'),mira:S('M12 3v18M3 12h18M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z','t'),golpe:S('M4 20l5.200-5.200M8 11.600l4.400 4.400M10 13.800L18.500 5.300c1.300-1.300 2.200-1.500 2.200-1.500s-.2 .9-1.500 2.200L10.700 14.500','t'),
  loja:S('M3 4h3l2.500 11h9L20 7H7M9.500 19.500h.1M17 19.500h.1','t'),pausa:S('M7 4h3.500v16H7zM13.500 4H17v16h-3.500z'),fala:S('M4 5h16v11h-8l-5 4v-4H4zM8 9.500h8M8 12.500h5','t'),bomba:S('M5 9h14l-1.500 12h-11zM7 9c0-7 10-7 10 0','t'),testa:S('M12 3a8 8 0 0 0-8 8c0 3 1 4 2 5v4h12v-4c1-1 2-2 2-5a8 8 0 0 0-8-8zM8.500 10a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400zm7 0a1.700 1.700 0 1 1 0 3.400 1.700 1.700 0 0 1 0-3.400z'),caveira:S('M4 4l16 16M20 4L4 20','t'),fecha:S('M5 5l14 14M19 5L5 19','t')
}
const el=(t,c,h='')=>{const n=document.createElement(t);n.className=c;n.innerHTML=h;return n}
const poe=(n,t)=>{if(n.q!==t){n.q=t;n.textContent=t}},classe=(n,c,on)=>{const k='c_'+c;if(n[k]!==on){n[k]=on;n.classList.toggle(c,!!on)}},estilo=(n,k,v)=>{if(n['s'+k]!==v){n['s'+k]=v;n.style.setProperty(k,v)}}
const relogio=s=>{s=max(0,ceil(s));return floor(s/60)+':'+String(s%60).padStart(2,'0')}

export function hud({palco,G,quem,sons,op,compra=()=>'',pronto=()=>{},usa=()=>{},fala=()=>{},frases=()=>[]}){
  const no=el('div','ps-hud',`
    <canvas class="ps-radar" width="264" height="264"></canvas><div class="ps-lugar"></div><div class="ps-grana"><b></b><span></span></div>
    <button type="button" class="ps-topo" data-acao="placar" aria-label="Placar"><span class="ps-time t0"><b>0</b><em></em></span><span class="ps-hora"><b>0:00</b><small></small></span><span class="ps-time t1"><b>0</b><em></em></span></button>
    <div class="ps-lata" role="status" hidden>${arma('bomba')}<span></span></div>
    <div class="ps-mortes" role="log" aria-live="off"></div>
    <div class="ps-cruz"><i></i><i></i><i></i><i></i><b></b></div><div class="ps-marca"><i></i><i></i><i></i><i></i></div><div class="ps-luneta"><i></i></div><div class="ps-alvo"></div>
    <div class="ps-base"><div class="ps-corpo"><span class="ps-vida">${IC.vida}<b>100</b></span><span class="ps-capa">${IC.capa}<b>0</b></span></div><div class="ps-vagas"></div><div class="ps-balas"><b>0</b><span>0</span><em></em></div></div>
    <div class="ps-radio" role="log" aria-live="polite"></div><div class="ps-meio"><i></i><h2></h2><p></p></div><div class="ps-barra"><span></span><i><b></b></i></div>
    <div class="ps-manchas"></div><div class="ps-nevoa"></div><div class="ps-farinha"></div>
    <div class="ps-botoes"><button type="button" class="fogo2" data-b="fogo" aria-label="Atirar">${IC.fogo}</button><button type="button" class="fogo" data-b="fogo" aria-label="Atirar">${IC.fogo}</button><button type="button" class="pula" data-b="pula" aria-label="Pular">${IC.pula}</button><button type="button" class="agacha" data-b="agacha" aria-label="Agachar">${IC.agacha}</button><button type="button" class="recarrega" data-b="recarrega" aria-label="Recarregar">${IC.recarrega}</button><button type="button" class="mira" data-b="mira" aria-label="Luneta">${IC.mira}</button></div>
    <button type="button" class="ps-usa" data-b="usa" hidden></button><button type="button" class="ps-loja-b" data-acao="loja" hidden>${IC.loja}<span>Comprar</span></button><button type="button" class="ps-pausa" data-acao="pausa" aria-label="Pausar">${IC.pausa}</button><button type="button" class="ps-falar" data-acao="fala" aria-label="Falar no rádio">${IC.fala}</button>
    <div class="ps-morto" hidden><span></span></div><div class="ps-conta" role="timer" hidden><small>Começa em</small><b></b></div>`)
  palco.append(no)
  const $=q=>no.querySelector(q),N={radar:$('.ps-radar'),lugar:$('.ps-lugar'),grana:$('.ps-grana'),g:$('.ps-grana b'),gs:$('.ps-grana span'),p0:$('.t0 b'),p1:$('.t1 b'),v0:$('.t0 em'),v1:$('.t1 em'),hora:$('.ps-hora b'),sub:$('.ps-hora small'),topo:$('.ps-topo'),mortes:$('.ps-mortes'),cruz:$('.ps-cruz'),marca:$('.ps-marca'),luneta:$('.ps-luneta'),alvo:$('.ps-alvo'),vida:$('.ps-vida'),vb:$('.ps-vida b'),capa:$('.ps-capa'),cb:$('.ps-capa b'),balas:$('.ps-balas'),bb:$('.ps-balas b'),bs:$('.ps-balas span'),bn:$('.ps-balas em'),vagas:$('.ps-vagas'),radio:$('.ps-radio'),meio:$('.ps-meio'),barra:$('.ps-barra'),manchas:$('.ps-manchas'),nevoa:$('.ps-nevoa'),farinha:$('.ps-farinha'),usa:$('.ps-usa'),conta:$('.ps-conta'),cn:$('.ps-conta b'),loja:$('.ps-loja-b'),morto:$('.ps-morto'),mira:$('.mira'),lata:$('.ps-lata'),lt:$('.ps-lata span')}
  // --- The map, seen from above, turned with whoever looks -----------------------------------
  const PX=4,fundo=document.createElement('canvas');fundo.width=ceil(G.map.x)*PX;fundo.height=ceil(G.map.z)*PX
  {const c=fundo.getContext('2d'),K=G.K;// what is on top, over what is under it
    for(let i=K.n-1;i>=0;i--){if(!K.vale[i])continue;const y=K.ny[i];c.fillStyle=y>.9?'#cfd6a0':y>.35?'#a9b283':y<-.5?'#5d6a45':'#838f62';c.fillRect((K.nx[i]-.25)*PX,(K.nz[i]-.25)*PX,.5*PX+.6,.5*PX+.6)}
    c.font='900 26px "Black Ops One",sans-serif';c.textAlign='center';c.textBaseline='middle';for(const q in G.map.bombas){const b=G.map.bombas[q];c.fillStyle='#e8482a66';c.fillRect(b.x0*PX,b.z0*PX,(b.x1-b.x0)*PX,(b.z1-b.z0)*PX)}}
  const rc=N.radar.getContext('2d'),visto=new Map();let tr=0
  function radar(p){
    const R=132,k=G.map.x>50?4.6:5.4;rc.clearRect(0,0,264,264);rc.save();rc.beginPath();rc.arc(R,R,R-3,0,7);rc.fillStyle='#10160cc8';rc.fill();rc.clip();rc.translate(R,R);rc.rotate(p.yaw);rc.scale(k,k);rc.translate(-p.c.x,-p.c.z);rc.globalAlpha=.86;rc.drawImage(fundo,0,0,G.map.x,G.map.z);rc.globalAlpha=1
    for(const q in G.map.bombas){const b=G.map.bombas[q],x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;rc.save();rc.translate(x,z);rc.rotate(-p.yaw);rc.scale(1/k,1/k);rc.font='400 30px "Black Ops One",sans-serif';rc.textAlign='center';rc.textBaseline='middle';rc.fillStyle='#fff';rc.strokeStyle='#0008';rc.lineWidth=5;rc.strokeText(q,0,0);rc.fillText(q,0,0);rc.restore()}
    const ponto=(x,z,yaw,c,r=1.25)=>{let dx=x-p.c.x,dz=z-p.c.z;const d=hypot(dx,dz),m=(R-12)/k;if(d>m){dx*=m/d;dz*=m/d}rc.save();rc.translate(p.c.x+dx,p.c.z+dz);rc.fillStyle=c;rc.strokeStyle='#000a';rc.lineWidth=.35;rc.beginPath();if(yaw!=null){rc.rotate(-yaw);rc.moveTo(0,-r*1.5);rc.lineTo(r,r);rc.lineTo(0,r*.45);rc.lineTo(-r,r)}else rc.arc(0,0,r*.9,0,7);rc.closePath();rc.stroke();rc.fill();rc.restore()}
    const B=G.bomba,meu=quem()?.time??p.time;if((B.onde==='chao'||B.onde==='mao')&&G.ataque===meu){const o=B.onde==='mao'?G.acha(B.quem)?.c:B;if(o)ponto(o.x,o.z,null,'#ffb62e',1.9)}else if(B.onde==='plantada')ponto(B.x,B.z,null,(G.t%.8)<.4?'#ff3a1c':'#ffd24a',2)
    for(const o of G.jogadores){if(o===p||!o.vivo)continue;if(o.time===meu)ponto(o.c.x,o.c.z,o.yaw,TIMES[o.time].claro);else{if(G.vivos(meu).some(a=>hypot(a.c.x-o.c.x,a.c.z-o.c.z)<34&&abs(((Math.atan2(-(o.c.x-a.c.x),-(o.c.z-a.c.z))-a.yaw+3*PI)%(2*PI))-PI)<.95&&G.ve(a,o)))visto.set(o.id,{t:G.t,x:o.c.x,z:o.c.z});const v=visto.get(o.id);if(v&&G.t-v.t<2)ponto(v.x,v.z,null,TIMES[o.time].claro,1.5)}}
    rc.restore();rc.save();rc.translate(R,R);rc.fillStyle='#fff';rc.strokeStyle='#000b';rc.lineWidth=3;rc.beginPath();rc.moveTo(0,-12);rc.lineTo(8,9);rc.lineTo(0,4);rc.lineTo(-8,9);rc.closePath();rc.stroke();rc.fill();rc.restore();rc.beginPath();rc.arc(R,R,R-3,0,7);rc.strokeStyle='#ffb62e90';rc.lineWidth=4;rc.stroke()
  }
  // --- Paint on the glass --------------------------------------------------------------------------
  let borrao=null
  function borroes(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;g.translate(128,128);g.beginPath();const n=17;for(let i=0;i<=n;i++){const a=i/n*2*PI,q=54+30*r()+(r()<.3?26*r():0);i?g.quadraticCurveTo((q+16)*cos(a-.18),(q+16)*sin(a-.18),q*.8*cos(a),q*.8*sin(a)):g.moveTo(q*.8,0)}g.fill();for(let i=0;i<20;i++){const a=r()*2*PI,d=78+44*r();g.beginPath();g.arc(d*cos(a),d*sin(a),2+7*r(),0,7);g.fill()}return c.toDataURL()}
  function mancha(ang,forca,cor){
    if(N.manchas.childElementCount>9)N.manchas.firstChild.remove();borrao??=`url(${borroes()})`;const n=document.createElement('i'),a=ang+(random()-.5)*.7,r=.34+.16*random(),t=(18+26*min(1,forca/40)+10*random());n.style.cssText=`left:${50+100*r*sin(a)}%;top:${50-100*r*cos(a)*.9}%;width:${t}vmin;height:${t}vmin;background:${cor};-webkit-mask:${borrao} center/100% 100%;mask:${borrao} center/100% 100%;--g:${random()*360}deg`;N.manchas.append(n);setTimeout(()=>n.remove(),2700)
  }
  // --- Words ---------------------------------------------------------------------------------------------
  const linha=(caixa,n,maximo,tempo)=>{caixa.append(n);while(caixa.childElementCount>maximo)caixa.firstChild.remove();setTimeout(()=>{n.classList.add('vai');setTimeout(()=>n.remove(),400)},tempo)}
  function morte({o,por,arma:q,cabeca}){const eu=quem(),n=el('div','ps-morte'+(o===eu||por===eu?' eu':''),`${por&&por!==o?`<b class="t${por.time}">${esc(por.nome)}</b>`:''}${ARMAS[q]?arma(q):'<u>tombo</u>'}${cabeca?IC.testa:''}<b class="t${o.time}">${esc(o.nome)}</b>`);linha(N.mortes,n,5,5200)}
  function radio(p,texto,{sinal=true}={}){const n=el('div','ps-fala',`${sinal?'<small>(RÁDIO)</small> ':''}<b class="t${p?.time??2}"></b> <span></span>`);n.querySelector('b').textContent=p?p.nome+':':'';n.querySelector('span').textContent=texto;linha(N.radio,n,4,5200)}
  // What one has just done is read to its end; the rest waits for it.
  let tm=0,espera=null;function aviso(t,sub='',{tempo=2.6,cor='',icone=''}={}){if(tm>.5&&N.meio.classList.contains('seq')&&!cor.startsWith('seq')){espera=[t,sub,{tempo,cor,icone}];return}espera=null;const [i,h,p]=N.meio.children;h.textContent=t;p.textContent=sub;if(i.q!==icone){i.q=icone;i.innerHTML=icone?arma(icone):''}N.meio.className='ps-meio';if(cor.startsWith('seq'))void N.meio.offsetWidth;N.meio.className='ps-meio on '+cor+(icone?' com':'');tm=tempo}
  let tM=0;function acertou(testa,pintou=false){N.marca.className='ps-marca';void N.marca.offsetWidth;N.marca.className='ps-marca on'+(testa?' testa':'')+(pintou?' pintou':'');tM=.5}
  // --- The shop ------------------------------------------------------------------------------------------------
  const loja=el('div','ps-painel ps-loja');loja.hidden=true;palco.append(loja)
  // Who has the bomb, said right where one looks as a round begins.
  function recado(p){
    if(G.modo==='mata')return '<span>Pegue a que quiser. É tudo de graça.</span>';if(!G.atacante(p))return '<span><b>Defesa:</b> não deixe plantarem no ponto A nem no B.</span>'
    const B=G.bomba,o=B.onde==='mao'?G.acha(B.quem):null;return o===p?`${arma('bomba')}<span><b>A bomba está com você!</b> Siga as setas e plante no A ou no B.</span>`:o?`${arma('bomba')}<span>A bomba está com <b>${esc(o.nome)}</b>. Ajude a chegar no A ou no B.</span>`:'<span><b>Ataque:</b> plante a bomba no A ou no B.</span>'
  }
  // What one has on them, there where one buys.
  const comigo=p=>[p.tem[2],p.tem[1],p.tem[0]].filter(Boolean).map(q=>[q,arma(q),ARMAS[q].nome]).concat(p.capa>0?[[p.capacete?'capacete':'capa',`<i class="ps-ic">${IC[p.capacete?'capacete':'capa']}</i>`,p.capacete?'Coletinho e capacete':'Coletinho']]:[],JOGA.filter(k=>p.joga[k]).map(k=>[k,arma(k)+(p.joga[k]>1?`<b>${p.joga[k]}</b>`:''),ARMAS[k].nome]),p.kit?[['kit',`<i class="ps-ic">${IC.recarrega}</i>`,'Kit Faxina']]:[]).map(([q,h,n])=>`<i class="${q===novo||q==='capacete'&&novo==='capa'?'novo':''}" title="${n}">${h}</i>`).join('')
  let novo='',dito=null,hora=null,aqui=null,tocou=0,abriu=0,daRodada=false
  const agora=()=>performance.now()
  function poeRecado(){
    const n=loja.querySelector('.ps-recado'),p=quem();if(!n||!p)return;const B=G.bomba
    n.className='ps-recado'+(dito?dito.c:B.onde==='mao'&&B.quem===p.id?' minha':'');n.innerHTML=(dito?`<span>${dito.t}</span>`:recado(p))+`<span class="ps-comigo"><small>Com você</small>${comigo(p)}</span>`
  }
  // `data-vai`, and not `data-pronto`: the page itself is marked with that one.
  function lojaDesenha(){
    const p=quem();if(!p)return;let k=0;const rola=loja.scrollTop
    loja.innerHTML=`<header><h3>Comprar</h3><b>${G.modo==='mata'?'De graça':'$ '+p.dinheiro}</b><em class="hora"></em><button type="button" class="x" data-fecha aria-label="Fechar">${IC.fecha}</button></header><p class="ps-recado" role="status"></p><div class="ps-prateleiras">${LOJA.map(s=>`<section><h4>${s.nome}</h4>${s.itens.map(q=>{const a=ARMAS[q]??EXTRAS[q];if(a.time!=null&&typeof a.time==='number'&&a.time!==p.time)return '';if(q==='kit'&&(G.modo!=='bomba'||G.atacante(p)))return '';k++;const n=G.naoPode(p,q),tem=n==='Já tem',$=G.preco(q,p);return `<button type="button" data-q="${q}" class="${tem?'tem':n?'nao':''}">${ARMAS[q]?arma(q):`<i class="ps-ic">${IC[q]??IC.recarrega}</i>`}<span><b>${a.nome}${p.joga[q]?` ×${p.joga[q]}`:''}</b><small>${n&&!tem&&n!=='Falta dinheiro'?n:a.sobre}</small></span><em>${tem?'Já tem':$?'$ '+$:'grátis'}</em><kbd>${k}</kbd></button>`}).join('')}</section>`).join('')}</div><footer><small>A compra, B fecha</small><button type="button" class="ps-vai" data-vai></button></footer>`;loja.scrollTop=rola;hora=null;poeRecado();lojaHora();marca()
  }
  // Only words change here: what is under a finger stays where it is.
  function lojaHora(){const t=G.fase==='compra'?relogio(G.resta):G.fase==='joga'?'Valendo!':'';if(t===hora)return;hora=t;const n=loja.querySelector('.hora'),v=loja.querySelector('[data-vai]');if(n){n.textContent=t;n.classList.toggle('pouco',G.fase==='joga'||G.resta<4)}if(v)v.textContent=G.fase==='compra'?'Pronto, valendo!':'Pronto!'}
  function pega(q){
    const a=ARMAS[q]??EXTRAS[q],p=quem(),$=a&&p?G.preco(q,p):0,r=compra(q);sons.toca(r?'nega':'compra');novo=r?'':q
    dito={c:r?' nega':' foi',t:r==='Falta dinheiro'?`<b>Falta dinheiro:</b> ${a.nome} custa $ ${$}.`:r==='Já tem'?`Você já tem: <b>${a.nome}</b>.`:r?`<b>${r}.</b>`:`${G.modo==='mata'?'Pegou':'Comprou'}: <b>${a.nome}</b>`,ate:agora()+2200};lojaDesenha();novo=''
  }
  const pronta=()=>{abreLoja(false);pronto()}
  // It opens by itself under fingers that were still shooting: those buy nothing.
  loja.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!loja.contains(b)||daRodada&&e.isTrusted&&agora()-abriu<450)return;if(e.isTrusted)aqui=null;if('fecha' in b.dataset)abreLoja(false);else if('vai' in b.dataset)pronta();else if(b.dataset.q)pega(b.dataset.q)})
  for(const q of ['pointerdown','scroll','wheel'])loja.addEventListener(q,()=>{tocou=agora()},{passive:true})
  let aoAbrir=()=>{}
  function abreLoja(on){if(on&&!G.livreDeComprar(quem()))return;if(on===!loja.hidden)return;loja.hidden=!on;dito=null;aqui=null;tocou=0;abriu=agora();daRodada=on&&G.fase==='compra';if(on){loja.scrollTop=0;lojaDesenha();if(document.body.dataset.controle==='controle')anda(0,1)}aoAbrir(on)}
  // From one thing on the shelves to the next, with the arrows or a gamepad.
  function marca(){for(const n of loja.querySelectorAll('.aqui'))n.classList.remove('aqui');const n=aqui&&loja.querySelector(aqui==='vai'?'[data-vai]':`[data-q="${aqui}"]`);if(n){n.classList.add('aqui');n.scrollIntoView({block:'nearest'})}return n}
  function anda(x,y){
    const L=[...loja.querySelectorAll('[data-q],[data-vai]')],a=marca(),meio=n=>{const r=n.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};let m=L.find(n=>n.dataset.q&&!n.className)??L[0]
    if(a){const [ax,ay]=meio(a);let d=1e9;m=a;for(const n of L){if(n===a)continue;const [bx,by]=meio(n),X=bx-ax,Y=by-ay,f=X*x+Y*y,e=f+2.5*(abs(X*y)+abs(Y*x));if(f>8&&e<d){d=e;m=n}}}
    if(m){aqui=m.dataset.q??'vai';marca()}
  }
  const RUMO={12:[0,-1],13:[0,1],14:[-1,0],15:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
  // The buttons of a gamepad, while the shop is open: true where they are for it.
  function botao(i){if(loja.hidden)return false;tocou=agora();if(RUMO[i])anda(...RUMO[i]);else if(i===0)marca()?.click();else if(i===1)abreLoja(false);else if(i===9||i===2)pronta();return true}
  addEventListener('keydown',teclaLoja);function teclaLoja(e){if(loja.hidden)return;tocou=agora();const d=/^Digit(\d)$/.exec(e.code),para=()=>{e.stopImmediatePropagation();e.preventDefault()};if(d){para();[...loja.querySelectorAll('[data-q]')][(+d[1]||10)-1]?.click()}else if(RUMO[e.code]){para();anda(...RUMO[e.code])}else if(e.code==='Escape'||e.code==='KeyB'){para();abreLoja(false)}else if(e.code==='Enter'||e.code==='Space'){para();const n=marca();if(n)n.click();else pronta()}}
  // --- What to say over the radio: the lines of whoever one is -----------------------------------
  const boca=el('div','ps-painel ps-falas');boca.hidden=true;palco.append(boca)
  function abreFala(on){if(on&&!G.jogadores.length||on===!boca.hidden)return;boca.hidden=!on;if(on){loja.hidden=true;boca.innerHTML=`<header><h3>Falar</h3><button type="button" class="x" data-fecha aria-label="Fechar">${IC.fecha}</button></header><div>${frases().map(f=>`<button type="button" data-t="${f.tipo}" data-i="${f.i}">${esc(f.texto)}</button>`).join('')}</div>`}aoAbrir(on)}
  boca.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)fala(b.dataset.t,+b.dataset.i);if(b||e.target.closest('[data-fecha]'))abreFala(false)})
  // --- The table ---------------------------------------------------------------------------------------------------
  const placar=el('div','ps-painel ps-placar');placar.hidden=true;palco.append(placar)
  function placarDesenha(titulo=''){
    const eu=quem();placar.innerHTML=`${titulo?`<h2>${titulo}</h2>`:''}${[0,1].map(t=>`<section class="t${t}"><header><b>${TIMES[t].nome}</b><em>${G.placar[t]}</em></header><table><thead><tr><th></th><th>Pintou</th><th>Ajudou</th><th>Foi pintado</th></tr></thead><tbody>${G.doLado(t).sort((a,b)=>b.pontos-a.pontos||a.d-b.d).map(p=>`<tr class="${p===eu?'eu':''} ${p.vivo?'':'fora'}"><td>${rosto(p.heroi)}<b>${esc(p.nome)}</b>${p.bot?'<small>bot</small>':''}${p.mvp?`<small class="mvp">★${p.mvp>1?p.mvp:''}</small>`:''}</td><td>${p.k}</td><td>${p.a}</td><td>${p.d}</td></tr>`).join('')}</tbody></table></section>`).join('')}`
  }
  const abrePlacar=(on,titulo)=>{placar.hidden=!on;placar.classList.toggle('final',!!titulo);if(on)placarDesenha(titulo)}
  no.addEventListener('click',e=>{const a=e.target.closest('[data-acao]')?.dataset.acao;if(a==='placar')abrePlacar(placar.hidden);else if(a==='loja')abreLoja(loja.hidden);else if(a==='pausa')usa('pausa');else if(a==='fala')abreFala(boca.hidden)})
  placar.addEventListener('click',()=>{if(G.fase!=='acabou')abrePlacar(false)})
  N.vagas.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-arma]');if(b){usa('arma:'+b.dataset.arma);e.preventDefault();e.stopPropagation()}})

  // One frame. `v`: who is looked through, how wide a shot may go, whom one aims at.
  let vagasQ='',tP=0
  function passo(dt,{p,abre=0,alvo=null,tipo='toque',nuvem=0,assiste=null}){
    const eu=quem()??p;if((tr-=dt)<=0){tr=.066;radar(p);poe(N.lugar,G.map.onde?.(p.c.x,p.c.z)??'')}
    const B=G.bomba,t=G.modo==='mata'||B.onde!=='plantada'?G.resta:B.resta;poe(N.p0,G.placar[0]);poe(N.p1,G.placar[1]);poe(N.hora,G.fase==='fim'||G.fase==='acabou'?'—':relogio(t));classe(N.topo,'bomba',B.onde==='plantada'&&G.fase==='joga');classe(N.topo,'pouco',G.fase==='joga'&&t<15&&B.onde!=='plantada')
    poe(N.sub,G.fase==='compra'?'Preparem-se':G.modo==='mata'?`até ${G.alvo}`:B.onde==='plantada'?'Bomba plantada':`Rodada ${G.rodada}`)
    if((tP-=dt)<=0){tP=.2;for(const q of [0,1]){const L=G.doLado(q),s=L.map(o=>o.vivo?'●':'○').join('');poe(q?N.v1:N.v0,s)}if(!placar.hidden&&G.fase!=='acabou')placarDesenha()}
    poe(N.vb,max(0,ceil(p.vida)));classe(N.vida,'pouca',p.vida<=25);poe(N.cb,ceil(p.capa));classe(N.capa,'sem',p.capa<=0);const ic=p.capacete&&p.capa>0?'capacete':'capa';if(N.capa.q!==ic){N.capa.q=ic;N.capa.firstElementChild.outerHTML=IC[ic]}
    const a=ARMAS[p.mao],longe=!p.meu,n=longe?null:a.pente?p.balas[p.mao]??0:a.joga?p.joga[p.mao]:null;poe(N.bb,n==null?'':n);poe(N.bs,a.pente&&!longe?p.guardadas[p.mao]??0:'');poe(N.bn,a.nome);classe(N.balas,'poucas',a.pente&&n!=null&&n<=a.pente*.25);classe(N.balas,'sem',n==null)
    const mata=G.modo==='mata';estilo(N.grana,'display',mata?'none':'');poe(N.g,'$ '+eu.dinheiro)
    // what there is to change to
    const L=[p.tem[2],p.tem[1],p.tem[0],...JOGA.map(k=>p.joga[k]?k:0),B.quem===p.id&&B.onde==='mao'?'bomba':0].filter(Boolean),q=L.join()+'|'+p.mao+'|'+JOGA.map(k=>p.joga[k])+(p.kit?'k':'');if(q!==vagasQ){vagasQ=q;N.vagas.innerHTML=L.map(w=>`<button type="button" data-arma="${w}" class="${w===p.mao?'on':''}" aria-label="${ARMAS[w].nome}">${arma(w)}${ARMAS[w].joga&&p.joga[w]>1?`<b>${p.joga[w]}</b>`:''}</button>`).join('')}
    // the cross: as wide as the next shot may go
    const olho=p.vivo&&!assiste,H=innerHeight,g=max(3,abre*H/(2*Math.tan((op.fov??64)*PI/360))),zoom=p.zoom>0&&olho;estilo(N.cruz,'--g',g.toFixed(1)+'px');classe(N.cruz,'some',!olho||zoom||!!ARMAS[p.mao].mira||p.mao==='bomba'||!!p.faz);classe(N.cruz,'alvo',!!alvo&&alvo.time!==p.time);classe(N.luneta,'on',zoom)
    poe(N.alvo,alvo&&alvo.time===p.time?alvo.nome:alvo?alvo.nome:'');classe(N.alvo,'mal',!!alvo&&alvo.time!==p.time)
    classe(no,'zoom',zoom);classe(N.mira,'sem',!a.zoom&&!a.faca);const im=a.faca?IC.golpe:IC.mira;if(N.mira.q!==im){N.mira.q=im;N.mira.innerHTML=im;N.mira.setAttribute('aria-label',a.faca?'Golpe forte':'Luneta')}
    // what the button does here
    const c=olho?G.contexto(p):null;estilo(N.usa,'display',c?'':'none');if(c){const k=c.q+(c.o?.arma??'');N.usa.hidden=false;if(N.usa.k!==k){N.usa.k=k;N.usa.innerHTML=c.q==='planta'?`${IC.bomba}<span>${tipo==='mouse'?'<kbd>E</kbd> ':''}Segure pra plantar</span>`:c.q==='limpa'?`${IC.recarrega}<span>${tipo==='mouse'?'<kbd>E</kbd> ':''}Segure pra limpar</span>`:`${arma(c.o.arma)}<span>${tipo==='mouse'?'<kbd>E</kbd> ':''}Pegar</span>`}}
    if(p.faz){classe(N.barra,'on',true);poe(N.barra.children[0],p.faz.q==='planta'?'Plantando a bomba…':p.kit?'Limpando com o kit…':'Limpando a bomba…');estilo(N.barra,'--k',(100*min(1,p.faz.t/p.faz.de)).toFixed(0)+'%')}else if(p.recarga>.05&&olho&&!a.cartucho){classe(N.barra,'on',true);poe(N.barra.children[0],'Recarregando');estilo(N.barra,'--k',(100*(1-p.recarga/a.recarga)).toFixed(0)+'%')}else classe(N.barra,'on',false)
    const lj=G.livreDeComprar(eu);estilo(N.loja,'display',lj&&tipo!=='x'?'':'none');N.loja.hidden=false;if(!loja.hidden){
      // It goes away by itself once it begins, but not from whoever is choosing.
      if(!lj||daRodada&&G.fase==='joga'&&agora()-tocou>3000)abreLoja(false);else{lojaHora();if(dito&&agora()>dito.ate){dito=null;poeRecado()}}
    }
    const falta=G.fase==='compra'&&loja.hidden&&boca.hidden?ceil(G.resta):0;if(N.conta.q!==falta){N.conta.q=falta;N.conta.hidden=!(falta>0);N.cn.textContent=falta}
    // whose the bomb is, for as long as it matters
    const B2=G.modo==='bomba'&&(G.fase==='joga'||G.fase==='compra')?B:null,ataca=G.ataque===eu.time,dono=B2?.onde==='mao'?G.acha(B2.quem):null,lt=!B2?'':B2.onde==='plantada'?`Bomba plantada no ${B2.sitio??''}`:!ataca?'':dono===eu?'Você está com a bomba':dono?'Bomba com '+dono.nome:B2.onde==='chao'?'A bomba caiu! Pegue ela':'';if(N.lata.q!==lt){N.lata.q=lt;N.lata.hidden=!lt;N.lt.textContent=lt}
    classe(N.lata,'minha',dono===eu&&ataca);classe(N.lata,'mal',!!B2&&(B2.onde==='plantada'||B2.onde==='chao'))
    estilo(N.nevoa,'opacity',nuvem.toFixed(2));estilo(N.farinha,'opacity',p.vivo?min(1,p.cego/1.3).toFixed(2):'0');if(tm>0&&(tm-=dt)<=(espera?.5:0)){tm=0;N.meio.className='ps-meio';if(espera)aviso(...espera)}if(tM>0&&(tM-=dt)<=0)N.marca.className='ps-marca'
    classe(no,'assiste',!eu.vivo);const m=eu.vivo||G.fase!=='joga'?'':(eu.nasceu?'Você foi pintado. Volta quando a rodada acabar.':'Você entra na próxima rodada.')+(assiste?` Vendo ${esc(assiste.nome)}`:'');N.morto.hidden=!m;if(N.morto.q!==m){N.morto.q=m;N.morto.firstChild.innerHTML=m}
  }
  return {no,passo,botao,cega(){N.farinha.style.setProperty('--g',(random()*360).toFixed(0)+'deg')},mancha,morte,radio,aviso,acertou,abreLoja,abrePlacar,abreFala,get falaAberta(){return !boca.hidden},get lojaAberta(){return !loja.hidden},get placarAberto(){return !placar.hidden},quandoLoja(f){aoAbrir=f},mostra(on){no.hidden=!on},limpa(){N.mortes.replaceChildren();N.radio.replaceChildren();N.manchas.replaceChildren();N.meio.className='ps-meio';tm=0;espera=null;visto.clear();abrePlacar(false);abreLoja(false);abreFala(false);vagasQ=''},fim(){removeEventListener('keydown',teclaLoja);no.remove();loja.remove();placar.remove();boca.remove()}}
}
