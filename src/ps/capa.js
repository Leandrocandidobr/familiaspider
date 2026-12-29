// The cover of President Strike and its menus: the picture, the list at the
// left, and plates of metal over it. Choosing goes as it always did in these
// games: the place, the side, who to be.
import {MAPAS} from './mapa.js'
import {TIMES,GENTE,doTime} from './elenco.js'
import {DIFICULDADES} from './armas.js'
import {esc,rosto,IC} from './hud.js'
const fotos=import.meta.glob('../../art/ps/{capa,capa-em-pe,mapas}.webp',{eager:true,query:'?url',import:'default'}),foto=n=>fotos['../../art/ps/'+n+'.webp']
// The pictures of the maps, in the order they stand on their sheet.
const FOTOS=['poeira','reparticao','rodoviaria','camelodromo','obra']
const GUARDA='ps-escolha',PADRAO={mapa:'poeira',modo:'bomba',nivel:'cafe',time:0,heroi:['molusco','taok']}
const el=(t,c,h='')=>{const n=document.createElement(t);n.className=c;n.innerHTML=h;return n}
const COPIA='<svg viewBox="0 0 24 24" class="t" aria-hidden="true"><path d="M9 9h11v11H9zM5 15H4V4h11v1"/></svg>',ZAP='<svg viewBox="0 0 24 24" class="t" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4zM8 9.500h8M8 12.500h5"/></svg>'
const SETA='<svg viewBox="0 0 24 24" class="t" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'

export function capa({palco,op,sons,vozes,apelido,ao}){
  let e={...PADRAO};try{const g=JSON.parse(localStorage.getItem(GUARDA)??'{}');e={...e,...g};if(!MAPAS.some(m=>m.id===e.mapa))e.mapa=MAPAS[0].id;if(!DIFICULDADES.some(d=>d.id===e.nivel))e.nivel='cafe';if(!Array.isArray(e.heroi)||!e.heroi.every((h,t)=>doTime(t).some(g=>g.id===h)))e.heroi=PADRAO.heroi}catch{/* As they come. */}
  const guarda=()=>{try{localStorage.setItem(GUARDA,JSON.stringify(e))}catch{/* This page only. */}}
  const no=el('div','ps-inicio');no.hidden=true;palco.append(no)
  if(foto('capa'))no.style.setProperty('--foto',`url(${foto('capa')})`);if(foto('capa-em-pe'))no.style.setProperty('--foto2',`url(${foto('capa-em-pe')})`);if(foto('mapas'))no.style.setProperty('--mapas',`url(${foto('mapas')})`)
  let tela=null,volta='menu'
  const TITULO=`<h1 class="ps-titulo"><span>President</span><span>Strike</span><em>1.6</em></h1>`
  const lista=L=>`<nav class="ps-menu">${L.map(([a,t,s])=>`<button type="button" data-v="${a}">${t}${s?`<small>${s}</small>`:''}</button>`).join('')}</nav>`
  const janela=(t,corpo,pe='',c='')=>`<section class="ps-painel ps-janela ${c}"><header><button type="button" class="volta" data-v="volta" aria-label="Voltar">${SETA}</button><h2>${t}</h2></header><div class="corpo">${corpo}</div>${pe?`<footer>${pe}</footer>`:''}</section>`
  const roda=(nome,L,agora)=>`<div class="ps-roda" role="radiogroup">${L.map(([v,t,s])=>`<button type="button" role="radio" aria-checked="${v===agora}" data-r="${nome}" data-q="${v}"><b>${t}</b>${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`
  const TELAS={
    menu:()=>TITULO+lista([['novo','Novo jogo'],...ao.sala?[['familia','Jogar com a família']]:[],['quem','Personagens'],['opcoes','Opções'],['cidade','Voltar pra cidade']])+abertas()+`<p class="ps-rodape">Sátira. Só tinta, sem superpoder. Jogando como <b>${esc(apelido())}</b>.</p>`,
    novo:()=>janela(comSala?'Jogar com a família':'Novo jogo',`<div class="ps-mapas" role="radiogroup" aria-label="Mapa">${MAPAS.map((m,i)=>`<button type="button" role="radio" aria-checked="${m.id===e.mapa}" data-r="mapa" data-q="${m.id}" style="--i:${FOTOS.indexOf(m.id)}"><i></i><b>${m.nome}</b><small>${m.lugar}</small></button>`).join('')}</div><p class="ps-dica">${MAPAS.find(m=>m.id===e.mapa).dica}</p>
      <div class="ps-dois"><div><h3>Modo</h3>${roda('modo',[['bomba','Bomba','Plantar ou defender'],['mata','Mata-mata','Quem pintar mais ganha']],e.modo)}</div><div><h3>Bots</h3>${roda('nivel',DIFICULDADES.map(d=>[d.id,d.nome,d.sobre]),e.nivel)}</div></div>`,`<button type="button" class="ps-vai" data-v="time">Escolher time</button>`),
    time:()=>janela('Escolha seu time',`<div class="ps-times">${TIMES.map((t,i)=>`<button type="button" class="t${i}" data-v="time${i}"><span>${doTime(i).map(g=>rosto(g.id)).join('')}</span><b>${t.nome}</b><small>${i?'Começam defendendo os pontos':'Começam atacando com a bomba'}</small></button>`).join('')}</div><button type="button" class="ps-tanto" data-v="tanto">Tanto faz, me coloca em um</button>`),
    gente:()=>janela('Escolha seu presidente',quemSao(doTime(e.time)),`<button type="button" class="ps-vai" data-v="vai">${naSala()?'Pronto':comSala?'Abrir a sala':'Começar'}</button>`,'t'+e.time),
    quem:()=>janela('Personagens',[0,1].map(t=>`<h3 class="t${t}">${TIMES[t].nome}</h3>`+quemSao(doTime(t))).join(''),'','larga'),
    opcoes:()=>janela('Opções',`<div class="ps-linhas"><label class="ps-linha"><span>Volume</span><input type="range" min="0" max="1" step=".05" value="${sons.volume}" data-o="volume"></label><label class="ps-linha"><span>Velocidade da mira</span><input type="range" min=".4" max="2.2" step=".1" value="${op.sens}" data-o="sens"></label>${[['ajuda','Ajuda na mira','Puxa de leve pra quem está na frente'],['canhoto','Canhoto','Troca os lados dos dedos'],['treme','Tremer a tela','Quando estoura perto'],['vibra','Vibrar','Quando a tinta te acerta'],['baixa','Modo leve','Pra celular mais fraco. Vale na próxima partida']].map(([k,t,s])=>`<label class="ps-linha"><span>${t}<small>${s}</small></span><input type="checkbox" role="switch" data-o="${k}" ${(op[k]??true)&&!(k==='canhoto'&&!op[k])&&!(k==='baixa'&&!op[k])?'checked':''}></label>`).join('')}</div>`),
    pausa:()=>TITULO+lista([['continua','Voltar pro jogo'],...ao.sala?[['amigos',naSala()?'Ver a sala':'Chamar a família']]:[],['opcoes','Opções'],['sai','Sair da partida'],['cidade','Voltar pra cidade']]),
    sala:()=>{
      const S=ao.sala(),m=MAPAS.find(m=>m.id===S.mapa),linha=g=>`<li${g.eu?' class="eu"':''}>${rosto(g.heroi)}<span><b>${esc(g.nome)}${g.eu?' (você)':''}</b><small>${esc(GENTE.find(h=>h.id===g.heroi)?.nome??'')}${g.dono?' · abriu a sala':''}</small></span></li>`
      const lado=t=>{const L=S.gente.filter(g=>g.time===t),eu=S.gente.find(g=>g.eu);return `<div class="t${t}"><h3>${TIMES[t].nome}</h3><ul>${L.map(linha).join('')}</ul><p>${L.length<5?`${L.length?'Mais ':''}${5-L.length} ${5-L.length>1?'bots completam':'bot completa'}`:'Time cheio'}</p>${emJogo?'':eu&&eu.time!==t&&L.length<5?`<button type="button" data-v="lado${t}">Vir pra cá</button>`:eu&&eu.time===t?`<button type="button" data-v="trocaheroi">Trocar personagem</button>`:''}</div>`}
      return janela(S.dono?'Sua sala':'Sala de '+esc(S.nome),`<div class="ps-ficha" style="--i:${FOTOS.indexOf(S.mapa)}"><i></i><div><b>${m?.nome??''}</b><small>${S.modo==='mata'?'Mata-mata':'Bomba'} · Bots: ${DIFICULDADES.find(d=>d.id===S.nivel)?.nome??''}</small></div>${S.dono?`<div class="ps-convida"><button type="button" data-v="zap">${ZAP}<span>Chamar no WhatsApp</span></button><button type="button" data-v="copia">${COPIA}<span>Copiar link</span></button></div>`:''}</div><div class="ps-lados">${lado(0)}${lado(1)}</div>`,
        S.dono?`<p>${S.gente.length>1?`${S.gente.length} da família na sala`:'Quem entrar aparece aqui. Também dá pra entrar depois que começar.'}</p>${emJogo?`<button type="button" class="ps-vai" data-v="continua">Voltar pro jogo</button>`:`<button type="button" class="ps-vai" data-v="comeca">Começar</button>`}`
          :emJogo?`<p></p><button type="button" class="ps-vai" data-v="continua">Voltar pro jogo</button>`:S.jogando?`<p>A partida já começou.</p><button type="button" class="ps-vai" data-v="entra">Entrar na partida</button>`:`<p class="ps-espera">Esperando ${esc(S.nome)} começar…</p>`,'sala')
    },
    fim:()=>{const S=naSala();return `<div class="ps-fim">${!S||S.dono?`<button type="button" class="ps-vai" data-v="denovo">Jogar de novo</button><button type="button" class="ps-vai outra" data-v="${S?'prasala':'outro'}">${S?'Voltar pra sala':'Outro mapa'}</button>`:`<p>Esperando ${esc(S.nome)}…</p><button type="button" class="ps-vai outra" data-v="sai">Sair da sala</button>`}<button type="button" class="ps-vai outra" data-v="cidade">Voltar pra cidade</button></div>`}
  }
  // The rooms that the family has open now, over the list.
  const naSala=()=>ao.sala?.()??null
  let salas=[],comSala=false
  function abertas(){return `<div class="ps-abertas" aria-live="polite">${salas.map(s=>`<button type="button" data-v="bate" data-s="${s.id}"><b>Sala de ${esc(s.nome)}</b><small>${esc(MAPAS.find(m=>m.id===s.mapa)?.nome??'Mapa novo')}${s.jogando?' · jogando agora':''} · toque pra entrar</small></button>`).join('')}</div>`}
  let tR=0
  function recado(t,ruim=false){no.querySelector('.ps-erro')?.remove();const p=el('p','ps-erro'+(ruim?'':' bom'),esc(t));p.setAttribute('role','status');no.append(p);clearTimeout(tR);tR=setTimeout(()=>p.remove(),ruim?7000:3500)}
  const quemSao=L=>`<div class="ps-gente" role="radiogroup">${L.map(g=>{const o=tela==='gente'&&naSala()?.gente.find(q=>q.heroi===g.id&&!q.eu);return `<button type="button" role="radio" aria-checked="${e.heroi[g.time]===g.id&&!o}" data-r="heroi" data-q="${g.id}" class="t${g.time}"${o?' disabled':''}>${rosto(g.id)}<b>${g.nome}</b><small>${o?'É '+esc(o.nome):g.sobre}</small></button>`}).join('')}</div>`
  function mostra(t){
    const era=tela;tela=t;no.hidden=false;no.className='ps-inicio '+t+(emJogo?' jogo':'');no.innerHTML=(emJogo?'':'<div class="ps-fundo"><i></i><i></i><i></i></div>')+TELAS[t]();if(t==='opcoes')volta=era==='pausa'?'pausa':'menu';if(t==='novo'||t==='quem')volta='menu'
    ;(no.querySelector('[aria-checked=true],.ps-menu button,.ps-vai'))?.focus({preventScroll:true})
  }
  let emJogo=false,abriu=0
  const ANTES={novo:'menu',time:'novo',gente:'time',quem:'menu',menu:null}
  function recua(){
    if(tela==='sala'){if(emJogo)mostra('pausa');else{ao.larga();mostra('menu')}return}
    const p=tela==='opcoes'?volta:tela==='gente'&&naSala()?'sala':ANTES[tela];if(tela==='pausa')ao.continua();else if(p)mostra(p)
  }
  no.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;const {v,r:k,q:x}=b.dataset;sons.toca('clique')
    if(k){
      if(k==='heroi'){const g=GENTE.find(g=>g.id===x);e.heroi[g.time]=x;vozes.apresenta(x)}else e[k]=x;guarda();for(const o of no.querySelectorAll(`[data-r="${k}"]`))if(k!=='heroi'||o.classList.contains(b.className.trim().split(' ')[0]))o.setAttribute('aria-checked',o===b);if(k==='mapa')no.querySelector('.ps-dica').textContent=MAPAS.find(m=>m.id===x).dica;return
    }
    if(!v)return
    if(v==='volta')recua();else if(v==='time0'||v==='time1'){e.time=+v[4];guarda();mostra('gente')}else if(v==='tanto'){e.time=Math.random()<.5?0:1;guarda();mostra('gente')}
    else if(v==='vai'){const q={mapa:e.mapa,modo:e.modo,nivel:e.nivel,time:e.time,heroi:e.heroi[e.time]};if(naSala()){ao.quero(q.time,q.heroi);mostra('sala')}else if(comSala)ao.abreSala(q);else ao.comeca(q)}
    else if(v==='familia'){comSala=true;mostra('novo')}else if(v==='novo'){comSala=false;mostra('novo')}
    else if(v==='bate')ao.bate(b.dataset.s);else if(v==='zap')ao.convida('zap');else if(v==='copia')ao.convida('copia').then(ok=>{const t=b.querySelector('span');if(t)t.textContent=ok?'Link copiado!':'Não deu pra copiar'})
    else if(v==='lado0'||v==='lado1'){e.time=+v[4];guarda();ao.quero(e.time,e.heroi[e.time])}else if(v==='trocaheroi'){const g=naSala()?.gente.find(g=>g.eu);if(g){e.time=g.time;e.heroi[g.time]=g.heroi}mostra('gente')}
    else if(v==='comeca')ao.comecaSala();else if(v==='entra')ao.entraJa();else if(v==='prasala')ao.praSala()
    else if(v==='continua')ao.continua();else if(v==='sai'||v==='outro'){emJogo=false;ao.sai();if(v==='outro'){comSala=false;mostra('novo')}}else if(v==='denovo')ao.denovo();else if(v==='cidade')ao.cidade();else if(v==='amigos')ao.chama();else mostra(v)
  })
  no.addEventListener('pointerover',ev=>{if(ev.pointerType==='mouse'&&ev.target.closest('.ps-menu button'))sons.toca('passa')})
  no.addEventListener('input',ev=>{const k=ev.target.dataset.o;if(!k)return;if(k==='volume')sons.poeVolume(+ev.target.value);else op.guarda(k,ev.target.type==='checkbox'?ev.target.checked:+ev.target.value)})
  // Back: Escape, or the telephone's own button, which the app sends as one
  // (Jogo.java). Not the very press that opened the pause.
  addEventListener('keydown',ev=>{if(no.hidden||ev.code!=='Escape'&&ev.code!=='Backspace')return;ev.preventDefault();ev.stopImmediatePropagation();if(performance.now()-abriu<350)return;if(tela==='menu'&&globalThis.Casa)ao.cidade();else recua()})
  // With a gamepad or the arrows: from one button to the next.
  addEventListener('keydown',ev=>{if(no.hidden||!/^Arrow/.test(ev.code)||ev.target.type==='range')return;const L=[...no.querySelectorAll('button:not([disabled]),input')],i=L.indexOf(document.activeElement),d=/Down|Right/.test(ev.code)?1:-1;L[(i+d+L.length)%L.length]?.focus();ev.preventDefault()})
  let antes=[],raf=0
  function pad(){raf=requestAnimationFrame(pad);if(no.hidden)return;let g=null;for(const x of navigator.getGamepads?.()??[])if(x?.connected)g=x;if(!g)return;const y=g.axes[1]??0,B=g.buttons.map(b=>b.pressed);B[90]=B[12]||B[14]||y<-.6;B[91]=B[13]||B[15]||y>.6;const foi=i=>B[i]&&!antes[i];if(foi(90)||foi(91))dispatchEvent(new KeyboardEvent('keydown',{code:foi(91)?'ArrowDown':'ArrowUp'}));if(foi(0))document.activeElement?.click?.();if(foi(1))recua();antes=B}pad();void raf
  return {
    mostra(t,jogo=false){emJogo=jogo;mostra(t)},esconde(){no.hidden=true;tela=null;emJogo=true},get aberta(){return !no.hidden},get tela(){return tela},escolha:e,
    pausa(on){emJogo=true;if(on){abriu=performance.now();mostra('pausa')}else{no.hidden=true;tela=null}},
    fim(){emJogo=true;mostra('fim')},
    carrega(k,id,t=null){const m=MAPAS.find(m=>m.id===id);if(tela!=='carrega'){tela='carrega';no.hidden=false;no.className='ps-inicio carrega';no.innerHTML=`<div class="ps-fundo"><i></i><i></i><i></i></div>${TITULO}<div class="ps-carrega"><b>${m?.nome??''}</b><p>${m?.dica??''}</p><i role="progressbar" aria-label="Carregando"><s></s></i></div>`}no.style.setProperty('--k',(100*k).toFixed(0)+'%');if(t)no.querySelector('.ps-carrega p').textContent=t},
    erro(t){emJogo=false;mostra('menu');recado(t,true)},recado,
    // What the family's line brings: rooms that open and close, and who is in this one.
    salas(L){salas=L;if(tela==='menu'){const n=no.querySelector('.ps-abertas');if(n)n.outerHTML=abertas()}},
    mudouSala(){if(tela==='sala'){const S=naSala();if(S){const y=no.querySelector('.corpo')?.scrollTop??0,f=document.activeElement?.dataset?.v;mostra('sala');const c=no.querySelector('.corpo');if(c)c.scrollTop=y;if(f)no.querySelector(`[data-v="${f}"]`)?.focus({preventScroll:true})}}},
    esperando(t){emJogo=false;tela='esperando';no.hidden=false;no.className='ps-inicio carrega';no.innerHTML=`<div class="ps-fundo"><i></i><i></i><i></i></div>${TITULO}<div class="ps-carrega"><b>${esc(t)}</b><p></p></div>`}
  }
}
void IC
