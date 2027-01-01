// What is written over the picture: the buttons of a ship, what can be done
// here and now, where things are, and what they are called.
import './painel.css'
import '../game/ui/ui.css'
import {folhaDaPausa} from './pausa.js'
import * as T from 'three'
import {icone} from '../game/ui/icones.js'

const {max,min,abs,round,atan2,sin,cos}=Math
export const longe=m=>m<950?round(m/10)*10+' m':m<9500?(m/1000).toFixed(1).replace('.',',')+' km':m<1e6?round(m/1000)+' km':(m/1e6).toFixed(1).replace('.',',')+' mil km'

export function painel({ui,tocar=()=>{},pausa=null}){
  const el=document.createElement('div');el.id='cosmos';el.hidden=true
  const b=(papel,classe,ic,nome)=>`<button type="button" class="${classe}" data-papel="${papel}" aria-label="${nome}">${icone(ic)}<i>${nome}</i></button>`
  el.innerHTML=`<svg class="mira" viewBox="0 0 54 54" fill="none" stroke="#fff3dc" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="27" cy="27" r="17" stroke-dasharray="19 7.700" stroke-dashoffset="9.500"/><circle cx="27" cy="27" r="1.600" fill="#fff3dc"/></svg>
    <div class="marcas"></div><div class="barras"><div class="b-escudo" hidden><span>Escudo</span><u><i class="escudo"></i></u></div><div class="b-tanque" hidden><span>Combustível</span><u><i class="tanque"></i></u></div></div>
    <div class="prof" hidden></div><div class="letreiro" role="status"><b></b><br><span></span></div><div class="objetivo" hidden><em></em><span></span><u><i></i></u></div><div class="recado" role="status"></div><div class="rumo" hidden><u></u></div>
    <div class="manejo">${b('grip','m-turbo','correr','Turbo')}${b('hit','m-tiro','raio','Atirar')}${b('dive','m-freio','mergulho','Freio')}${b('vista','m-vista','imagem','Câmera')}${b('pulso','m-pulso','planeta','Pulso')}${b('jump','m-pulo','pulo','Pulo')}${b('buzina','m-buzina','som','Buzina')}${b('vira','m-vira','robo','Robô')}${b('sai','m-sai','crianca','Sair')}</div>
    <div class="aPe"><button type="button" class="p-tiro" aria-label="Atirar">${icone('raio')}</button><button type="button" class="p-troca" aria-label="Trocar de arma"><i></i></button><button type="button" class="p-carro" aria-label="Chamar um veículo">${icone('carro')}</button><div class="jato"><i></i></div></div>
    <div class="fazer"></div><button type="button" class="pausa" aria-label="Menu">${icone('pontos')}</button><div class="menu" hidden><div></div></div>`
  document.body.append(el)
  const $=q=>el.querySelector(q),letreiro=$('.letreiro'),objetivo=$('.objetivo'),recado=$('.recado'),fazer=$('.fazer'),marcasEl=$('.marcas'),menu=$('.menu')
  const toque=matchMedia('(pointer: coarse)');el.classList.toggle('touch',toque.matches)
  // --- What is held ------------------------------------------------------------------
  // The finger may be gone already: then there is nothing to hold on to.
  const segura=(t,e)=>{try{t.setPointerCapture(e.pointerId)}catch{/* Gone. */}}
  const preso={vista:0,pulso:false,tiro:false};let clicou=0,trocou=0,buzinou=0,chamou=0
  for(const t of el.querySelectorAll('.manejo button')){
    const k=t.dataset.papel,poe=v=>{t.classList.toggle('down',v);if(k==='vista'){if(v)clicou++}else if(k==='buzina'){if(v)buzinou++}else if(k==='vira'||k==='sai'){if(v)faz(acoes.findIndex(a=>a.papel===k))}else if(k==='pulso')preso.pulso=v;else ui.hold?.(k,v)}
    t.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();segura(t,e);poe(true);tocar('toque')});for(const x of ['pointerup','pointercancel','lostpointercapture'])t.addEventListener(x,()=>poe(false))
    t.addEventListener('contextmenu',e=>e.preventDefault())
  }
  {const t=$('.p-tiro'),r=$('.p-troca'),poe=v=>{t.classList.toggle('down',v);preso.tiro=v}
    t.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();segura(t,e);poe(true)});for(const x of ['pointerup','pointercancel','lostpointercapture'])t.addEventListener(x,()=>poe(false));t.addEventListener('contextmenu',e=>e.preventDefault())
    r.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();trocou++;tocar('toque')});const c=$('.p-carro');c.addEventListener('pointerdown',e=>e.stopPropagation());c.addEventListener('click',()=>{chamou++;tocar('toque')})}
  // --- What can be done -------------------------------------------------------------------
  // (`papel`: 'vira' or 'sai', those that have a round button of their own.)
  let acoes=[],chave=''
  function faz(i=0){const a=acoes[i];if(a){tocar('toque');a.vai()}}
  function podem(l){l=l.filter(Boolean);acoes=l;const k=l.map(a=>a.texto).join('|');if(k===chave)return;chave=k;for(const p of ['vira','sai']){const a=l.find(a=>a.papel===p),t=$('.m-'+p);t.hidden=!a;if(a&&t.dataset.ic!==a.icone){t.dataset.ic=a.icone;t.querySelector('svg').outerHTML=icone(a.icone);t.querySelector('i').textContent=a.curto??a.texto}}fazer.replaceChildren(...l.map((a,i)=>{const t=document.createElement('button');t.type='button';t.className=i?'leve':'';if(a.papel)t.dataset.papel=a.papel;t.innerHTML=icone(a.icone??'ir')+'<span></span><kbd>'+(i?'G':'F')+'</kbd>';t.querySelector('span').textContent=a.texto;t.addEventListener('pointerdown',e=>e.stopPropagation());t.addEventListener('click',()=>faz(i));return t}))}
  // Keys that the game would take for something else go here first.
  let ligado=false,antesB=[]
  const tecla=e=>{if(!ligado||e.repeat||e.target.matches?.('input,textarea'))return;const c=e.code;if(!menu.hidden){if(c==='Escape'){fechaMenu();e.stopPropagation();e.preventDefault()}return}
    if(c==='KeyF'||c==='Enter')faz(0);else if(c==='KeyR'&&el.dataset.modo==='nado')preso.tiro=true;else if(c==='KeyT'&&el.dataset.modo==='nado')trocou++;else if(c==='KeyB'&&el.dataset.modo==='nado')chamou++;else if(c==='KeyG')faz(1);else if(c==='KeyV'||c==='KeyC'&&el.dataset.modo==='nave')clicou++;else if(c==='KeyX'&&el.dataset.modo==='nave')preso.pulso=true;else if(c==='KeyR'&&el.dataset.modo==='pe')preso.tiro=true;else if(c==='KeyT'&&el.dataset.modo==='pe')trocou++;else if(c==='KeyB'&&el.dataset.modo==='pe')chamou++;else if(c==='KeyH'&&/carro|robo|sub/.test(el.dataset.modo))buzinou++;else if(c==='KeyR'&&el.dataset.modo==='robo')preso.tiro=true;else return;e.stopPropagation();e.preventDefault()}
  const solta=e=>{if(e.code==='KeyX')preso.pulso=false;if(e.code==='KeyR')preso.tiro=false}
  addEventListener('keydown',tecla,{capture:true});addEventListener('keyup',solta,{capture:true})
  function controle(){
    // On a gamepad: Y does it, the left bumper changes the view, B holds back.
    const g=[...(navigator.getGamepads?.()??[])].find(x=>x?.connected);if(!g){return}const q=[3,4,2,14].map(i=>!!g.buttons[i]?.pressed);if(q[0]&&!antesB[0])faz(0);if(el.dataset.modo!=='nave'){if(q[1]!==antesB[1])preso.tiro=q[1];if(q[3]&&!antesB[3])el.dataset.modo==='pe'?trocou++:buzinou++}else if(q[1]&&!antesB[1])clicou++;if(q[2]!==antesB[2]&&el.dataset.modo==='nave')preso.pulso=q[2];antesB=q
  }
  // --- Where things are -----------------------------------------------------------------------
  const postas=new Map(),v=new T.Vector3()
  // Each: {id,nome,icone,cor,x,y,z (before the eye: x right, y up, z back), d metres, mal, alvo}.
  function marcas(l,fov,asp,dentro=false){
    const W=innerWidth,H=innerHeight,k=1/Math.tan(fov*Math.PI/360),vistas=new Set()
    for(const m of l){
      if(m.soRumo)continue
      let o=postas.get(m.id);if(!o){const e=document.createElement('div');e.className='marca';e.innerHTML='<i></i><b></b><s></s><u hidden><i></i></u>';marcasEl.append(e);postas.set(m.id,o={e,i:e.children[0],b:e.children[1],s:e.children[2],u:e.children[3],ic:'',t:'',d:''})}
      vistas.add(m.id);if(o.ic!==m.icone){o.ic=m.icone;o.i.innerHTML=icone(m.icone)}if(o.t!==m.nome){o.t=m.nome;o.b.textContent=m.nome}
      const d=m.d==null?'':longe(m.d);if(o.d!==d){o.d=d;o.s.textContent=d}
      const z=-m.z,atras=z<=1e-6;let x=m.x*k/asp/(abs(z)||1e-6),y=m.y*k/(abs(z)||1e-6);const mx=1-(m.rumo?170:46)/W,my=1-90/H,my0=dentro?W<H?m.rumo?.13:.20:.10:1-(el.dataset.modo==='nave'?210:150)/H
      let fora=atras||abs(x)>mx||y>my||y<-my0;if(fora){if(atras){x=-x*0+m.x;y=m.y}const e=max(abs(x)/mx,y>0?y/my:-y/my0,1e-6);x/=e;y/=e}
      o.x=(x*.5+.5)*W;o.y=(.5-y*.5)*H;o.longe=fora;o.vale=m.rumo?-2:m.vida!=null||m.frente?-1:m.alvo?(m.d??0)*.5:m.d??1e12;if(o.u.hidden!==(m.vida==null))o.u.hidden=m.vida==null;if(m.vida!=null)o.u.firstChild.style.transform=`scaleX(${max(0,min(1,m.vida)).toFixed(3)})`;o.e.classList.toggle('fora',fora);o.e.classList.toggle('mal',!!m.mal);o.e.classList.toggle('alvo',!!m.alvo);if(o.rumo!==!!m.rumo){o.rumo=!!m.rumo;o.e.classList.toggle('destino',o.rumo)}o.e.style.setProperty('--c',m.cor??'#fff3dc');o.e.style.transform=`translate(${((x*.5+.5)*W).toFixed(1)}px,${((.5-y*.5)*H).toFixed(1)}px) translate(-50%,${m.sobre&&!fora?'-100%':'0'})`
    }
    for(const [id,o] of postas)if(!vistas.has(id)){o.e.remove();postas.delete(id)}
    // Two that would be written one over the other: the farther of them says nothing.
    const q=[...postas.values()].filter(o=>!o.longe||o.rumo).sort((a,b)=>a.vale-b.vale);for(const [i,o] of q.entries()){let cala=false;for(let j=0;j<i&&!cala;j++){const p=q[j];cala=!p.cala&&abs(p.x-o.x)<(p.t.length>9?88:66)&&abs(p.y-o.y)<58}if(o.cala!==cala){o.cala=cala;o.e.classList.toggle('calada',cala)}}
    rumo(l)
  }
  // --- The compass of a ship: which way the nearest of them lie, and where one is bound -----------
  // The same marks, by how far round from straight ahead they are (what is right overhead or underfoot
  // has no side to be on). A touch on it opens the map.
  const rumoEl=$('.rumo'),noRumo=new Map(),ABRE=2.3;let larg=0,aoRumo=null
  addEventListener('resize',()=>{larg=0});rumoEl.addEventListener('pointerdown',e=>e.stopPropagation());rumoEl.addEventListener('click',()=>{if(aoRumo){tocar('toque');aoRumo()}})
  function rumo(l){
    const q=el.dataset.modo==='nave'?l.filter(m=>m.d!=null&&m.vida==null&&(m.rumo||!m.mal)&&m.x*m.x+m.z*m.z>.03*(m.x*m.x+m.y*m.y+m.z*m.z)).sort((a,b)=>(b.rumo?1:0)-(a.rumo?1:0)||a.d-b.d).slice(0,5):[],vistos=new Set()
    if(rumoEl.hidden!==!q.length)rumoEl.hidden=!q.length;if(!q.length){if(noRumo.size){for(const o of noRumo.values())o.e.remove();noRumo.clear()}return}
    larg||=rumoEl.clientWidth||300
    for(const m of q){
      let o=noRumo.get(m.id);if(!o){const e=document.createElement('div');e.className='ponto';e.dataset.id=m.id;e.innerHTML='<i></i><s></s>';rumoEl.append(e);noRumo.set(m.id,o={e,ic:'',d:'',k:''})}
      vistos.add(m.id);if(o.ic!==m.icone){o.ic=m.icone;o.e.firstChild.innerHTML=icone(m.icone)}
      const a=atan2(m.x,-m.z),lim=ABRE/2-.12,fora=abs(a)>lim,x=round(max(-lim,min(lim,a))/ABRE*larg),d=m.rumo?longe(m.d):'',k=x+(fora?'f':'')+(m.rumo?'a':'')+(m.cor??'')
      if(o.d!==d){o.d=d;o.e.lastChild.textContent=d}
      if(o.k!==k){o.k=k;o.e.classList.toggle('fora',fora);o.e.classList.toggle('alvo',!!m.rumo);o.e.style.setProperty('--c',m.cor??'#fff3dc');o.e.style.transform=`translateX(${x}px)`}
    }
    for(const [id,o] of noRumo)if(!vistos.has(id)){o.e.remove();noRumo.delete(id)}
  }
  const barra=(k,v)=>{const e=$('.b-'+k);if(e.hidden!==(v==null))e.hidden=v==null;if(v!=null){$('.barras').classList.add('on');$('.'+k).style.transform=`scaleX(${max(0,v).toFixed(3)})`}else if(![...$('.barras').children].some(x=>!x.hidden))$('.barras').classList.remove('on')}
  // --- Words ---------------------------------------------------------------------------------
  let ate=0,ateR=0,t=0,filaL=[]
  const poeL=()=>{const [titulo,sub,s]=filaL.shift();letreiro.querySelector('b').textContent=titulo;letreiro.querySelector('span').textContent=sub??'';letreiro.classList.add('on');ate=t+s}
  // Who plays, for the first page of the menu: given by whoever opened all this (`quemJoga`).
  let quemJoga=()=>null;const folha=folhaDaPausa({tocar,ficha:()=>quemJoga()})
  function fechaMenu(){if(folha.aberta)return folha.fecha();if(menu.hidden)return;menu.hidden=true;aoFechar?.();aoFechar=null}
  let aoFechar=null
  menu.addEventListener('click',e=>{if(e.target===menu)fechaMenu()});menu.addEventListener('pointerdown',e=>e.stopPropagation())
  $('.pausa').addEventListener('click',()=>{tocar('toque');pausa?.()});$('.pausa').addEventListener('pointerdown',e=>e.stopPropagation())
  return {el,podem,marcas,faz,
    get vista(){const c=clicou;clicou=0;return c},get pulso(){return preso.pulso},get tiro(){return preso.tiro},get troca(){const c=trocou;trocou=0;return c},get buzina(){const c=buzinou;buzinou=0;return c},get chama(){const c=chamou;chamou=0;return c},
    // What is shot with, and how much there is left to fly on.
    arma(a){const r=$('.p-troca');r.style.setProperty('--c','#'+a.cor.toString(16).padStart(6,'0'));r.firstChild.textContent=a.nome},jato(v){const j=$('.jato');j.classList.toggle('on',v<.995);j.firstChild.style.transform=`scaleX(${max(0,v).toFixed(3)})`;j.classList.toggle('pouco',v<.22)},temPulso(v){$('.m-pulso').hidden=!v},
    liga(v){ligado=v;el.hidden=!v;document.body.classList.toggle('no-cosmos',v);if(v)document.body.classList.toggle('na-nave',el.dataset.modo!=='pe');else{document.body.classList.remove('na-nave');marcas([],60,1);podem([]);objetivo.hidden=true;$('.prof').hidden=true}},
    modo(m){if(el.dataset.modo===m)return;el.dataset.modo=m;document.body.classList.toggle('na-nave',m!=='pe');for(const k of ['grip','hit','dive','jump'])ui.hold?.(k,false);const nomes={robo:{grip:'Correr',hit:'Soco'},nado:{grip:'Rápido',hit:'Giro',jump:'Subir',dive:'Descer'},sub:{grip:'Turbo',hit:'Torpedo',jump:'Subir',dive:'Descer'}}[m]??{grip:'Turbo',hit:'Atirar',jump:'Pulo',dive:'Freio'},ic=m==='robo'?'soco':m==='nado'?'giro':'raio';for(const k in nomes)$('.manejo [data-papel='+k+'] i').textContent=nomes[k];const t=$('.m-tiro');if(t.dataset.ic!==ic){t.dataset.ic=ic;t.querySelector('svg').outerHTML=icone(ic)}},
    letreiro(titulo,sub='',s=3){filaL=[[titulo,sub,s]];if(!letreiro.classList.contains('on'))poeL();else ate=min(ate,t+.05)},
    diz(texto,s=2.6){recado.textContent=texto;recado.classList.add('on');ateR=t+s},
    objetivo(titulo,texto,parte=null){objetivo.hidden=!texto;el.classList.toggle('em-missao',!!texto);if(!texto)return;const [e,s,u]=objetivo.children;if(e.textContent!==titulo)e.textContent=titulo;if(s.textContent!==texto)s.textContent=texto;u.style.display=parte==null?'none':'block';if(parte!=null)u.firstChild.style.transform=`scaleX(${max(0,min(1,parte)).toFixed(3)})`},
    // How deep they are, in metres; or nothing.
    fundo(v){const e=$('.prof');if(e.hidden!==(v==null))e.hidden=v==null;if(v!=null){const t=round(v)+' m';if(e.textContent!==t)e.textContent=t}},
    // In a fight what is said is said smaller: there is something to be seen behind it.
    briga(v){if(el.classList.contains('em-briga')!==v)el.classList.toggle('em-briga',v)},
    // Somebody is in the sights.
    naMira(v){const e=$('.mira');if(e.classList.contains('firme')!==v)e.classList.toggle('firme',v)},
    escudo(v){barra('escudo',v)},
    // What is left for the great drive; seen while it runs, or when there is little.
    tanque(v){barra('tanque',v);if(v!=null)$('.tanque').classList.toggle('pouco',v<.25)},
    // A card to choose from: [{texto, sub, icone, vai, claro, apagado}].
    menu(titulo,texto,itens,fechou=null,desenho=''){const d=menu.firstChild;d.innerHTML='<h2></h2><p></p>';d.children[0].textContent=titulo;if(texto)d.children[1].textContent=texto;else d.children[1].remove();const g=desenho?document.createElement('div'):null;if(g){g.className='desenho';g.innerHTML=desenho;d.append(g);g.addEventListener('click',e=>{const k=e.target.closest?.('[data-i]')?.dataset.i;if(k!=null)d.querySelectorAll('button')[+k]?.click()})}for(const o of itens){const t=document.createElement('button');t.type='button';t.disabled=!!o.apagado;t.className=o.claro?'claro':'';t.innerHTML=(o.icone?icone(o.icone):'')+'<span></span>';const s=t.querySelector('span');s.textContent=o.texto;if(o.sub){const m=document.createElement('small');m.textContent=o.sub;s.append(m)}t.addEventListener('click',()=>{tocar('toque');aoFechar=null;menu.hidden=true;fechou?.();o.vai?.()});d.append(t)}aoFechar=fechou;menu.hidden=false;d.scrollTop=0},
    get aberto(){return !menu.hidden||folha.aberta},fechaMenu,pausa:(itens,fechou)=>folha.abre(itens,fechou),set quemJoga(f){quemJoga=f??(()=>null)},
    // What a touch on the compass does.
    noRumo(f){aoRumo=f},
    passo(dt){t+=dt;controle();if(letreiro.classList.contains('on')&&t>ate)letreiro.classList.remove('on');else if(filaL.length&&t>ate+.45)poeL();if(ateR&&t>ateR){recado.classList.remove('on');ateR=0}},
    solta(){removeEventListener('keydown',tecla,{capture:true});removeEventListener('keyup',solta,{capture:true});el.remove()}}
}
