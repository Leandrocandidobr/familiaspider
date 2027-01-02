// The guide: every map with its portals and missions, and what each picture
// in the game stands for.
import {icone,poderes,cores,pinta} from './icones.js'
import {RUAS_GYN,PRACA,BOSQUE,LAGOS} from '../../places/goiania-plano.js'
import {RUAS,TRILHO,EXPRESSA} from '../../places/shibuya-plano.js'
import {MISSOES,feitas,marcar} from '../missao/index.js'
import {ROTEIROS,DELAS} from '../alianca/roteiros.js'
import {LISTA,salvas,atendidos} from '../chamados/lista.js'
import {DESAFIOS,recordes,mostraRecorde,pede as pedeDesafio} from '../arena/desafios.js'
import {ALIANCAS,svg,pinta as emblema} from '../alianca/logos.js'
import {membro} from '../alianca/membro.js'
import {lugares,desenhoDe} from '../marcador.js'

const item=(icon,name,text,colour)=>`<li><i style="${colour?`color:${colour}`:''}">${ALIANCAS[icon]?svg(icon):icone(icon)}</i><div><b>${name}</b><span>${text}</span></div></li>`
const LEGEND=[
  ['Na bússola',[['portal','Portal','Leva pra outro mapa',cores.portal],['missao','Missão','Onde tem coisa pra fazer',cores.missao],['casa','Casa da família','Pisa no círculo amarelo da porta, ou entra pela varanda',cores.casa],['pino','Marcador','O lugar que você escolheu no mapa. Só ele aparece até você chegar','#c79bff'],['nacao','QG Nação Profética','Em Manhattan, com a TherezinhaX e a Bruna'],['vida','QG Vida Nova','Em Shibuya, com a Higinex e o Rafael'],['robo','Robô','Bate nele!',cores.robo],['voador','Robô voador','Com a teia você sobe até ele',cores.robo],['escudo','Robô de escudo','Puxa com a teia pra tirar o escudo',cores.robo],['alien','Alien','Desce da nave. Cuidado: um deles some e aparece atrás','#8fe05a'],['nave','Disco voador','Derruba a nave pra salvar a vaca!','#8fe05a'],['robo','Contorno vermelho','Inimigo perto. O mais forte, com a seta, é o que está na sua visão: a teia vai nele',cores.robo],['chefe','Chefe ou vilão','Apagão, Rainha Vespa, Fantasma… cada um com seus truques',cores.chefe],['amigo','Outro jogador','Quem joga com você',cores.amigo],['fogo','Chamado','Alguém precisa de ajuda: incêndio, herói preso, ladrão, criança perdida, bichinho no telhado, pipa','#ff8a2f'],['coracao','Luz verde','Leve a pessoa até aqui','#7fe08a']]],
  ['Botões',[['soco','Bater','Aperta várias vezes ou segura: o combo vai sozinho. Cada um da família luta do seu jeito'],['estrela','Golpão','Bate duas ou três vezes, espera um tiquinho e bate de novo: sai o golpe especial. O último inimigo também cai com ele'],['teia','Teia','Um toque atira a corda no inimigo com a seta vermelha. Dois tiros amarram de vez. Segura pra girar e solta pra jogar longe'],['balanco','Balançar','Segura pra balançar pela cidade, até saindo da rua. Sem prédio na frente, um toque rápido também balança'],['balanco','Puxão','Olhando pra um prédio, um toque rápido puxa você até ele: da rua, do ar ou da parede'],['balanco','Pendurar','Caia perto de um sinaleiro, poste ou bandeira: ele segura sozinho. Pra frente, solta. Parado, fica de ponta-cabeça'],['pulo','Pular','Pra cima!'],['mergulho','Mergulhar','Desce rápido. Com inimigo perto, é a esquiva: na hora certa, tudo fica devagar'],['recarga','Recarregando','Botão escuro: espera um pouquinho que o poder volta']]],
  ['Poderes',[[poderes.corda[0],'Original','Balança na teia. Bate no ar pra puxar o robô e fazer combo no alto'],[poderes.forte[0],'Shape','Segura o pulo e solta pra ir longe. Escala prédio, arranca pedra do chão, levanta robô e carro'],[poderes.veloz[0],'Apressadinho','Corre na parede e na água'],[poderes.voador[0],'Capitão Sol','Flutua de braço cruzado, voa e atira laser. Voando rápido, atravessa o quarteirão inteiro por dentro dos prédios. Segura pra cima que ele chega no espaço'],[poderes.covid[0],'Covid','Gosma, mordida e tentáculos']]],
  ['Viagens',[['nave','Chamar a nave','Nos três pontinhos. Ela desce na rua, você entra, sobe até o espaço e pousa na Lua e nos planetas','#7fd0ff'],['gente','Nave pra 4','A Capivara: cabe quatro online, um pilota e os outros vão nos canhões','#ffb52e'],['crianca','Noah e Jeremy','Dois cadetes pra liberar no Porto Estrela, no espaço: um pra resgatar de nave, o outro pra achar no esconde-esconde','#5fe0c8'],['mergulho','Fundo do mar','Cai na água e toca em Mergulhar, ou vai pelos três pontinhos. Lá no fundo tem cidade!','#5fe0f0'],['cacto','Deserto','Pelos três pontinhos: Vila Rapadura, cânion, o templo da Capivara e um bugue que é um calango','#8fe05a'],['portal','Teleporte','A luz no chão de cada lugar leva pros outros e de volta pra cidade',cores.portal]]]
]
const MAPS=[
  {id:'manhattan',name:'Manhattan',text:'Cidade grande pra balançar.',goes:[['Cidade dos Heróis',cores.portal],['Arena',cores.arena],['Goiânia',cores.portal],['Shibuya',cores.portal]]},
  {id:'sunset',name:'Cidade dos Heróis, Austrália',text:'Aqui todo vilão que perde fica gigante! A praça do Esquadrão Dino, prédios que caem e os seis dinos-robô que viram o Dinotitã.',goes:[['Manhattan',cores.portal],['Goiânia',cores.portal],['Shibuya',cores.portal],['Arena',cores.arena]],boss:true},
  {id:'goiania',name:'Goiânia',text:'O centro de verdade, da Praça Cívica à Estação Ferroviária: Av. Goiás, Bosque dos Buritis, Teatro Goiânia e a casa da família.',fonte:'Mapa feito com dados abertos: © OpenStreetMap',goes:[['Manhattan',cores.portal],['Cidade dos Heróis',cores.portal],['Arena',cores.arena],['Shibuya',cores.portal]]},
  {id:'shibuya',name:'Shibuya, Japão',text:'As ruas de Tóquio de verdade: a grande travessia, os trens, os telões da família e o Lagartão.',fonte:'Mapa feito com dados abertos: © OpenStreetMap, PLATEAU (MLIT) e GSI, Japão',goes:[['Manhattan',cores.portal],['Cidade dos Heróis',cores.portal],['Goiânia',cores.portal],['Arena',cores.arena]]},
  {id:'bistro',name:'Arena',text:'Quatro desafios: Papais Noéis, robôs, vilões e sobrevivência.',goes:[['Manhattan',cores.portal]],boss:true}
]
function plan(canvas,id,others=[]){
  const w=300,h=170,c=canvas.getContext('2d'),r=Math.min(2,devicePixelRatio||1)
  canvas.width=w*r;canvas.height=h*r;c.scale(r,r)
  const mark=(x,y,icon,colour,size=26)=>{c.fillStyle='#1d1730';c.beginPath();c.arc(x,y,size*.68,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle=colour;c.stroke();pinta(c,icon,x,y,size*.9,colour)}
  const sede=(x,y,q)=>{c.fillStyle='#1d1730';c.beginPath();c.arc(x,y,19,0,7);c.fill();c.lineWidth=2.5;c.strokeStyle=ALIANCAS[q].cor2;c.stroke();emblema(c,q,x,y,32)}
  if(id==='manhattan'){
    c.fillStyle='#3a6ea8';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h/2);c.rotate(-.12)
    c.fillStyle='#e9dcc3';c.beginPath();c.moveTo(-138,-22);c.quadraticCurveTo(-60,-44,40,-46);c.lineTo(122,-30);c.quadraticCurveTo(146,-8,128,18);c.quadraticCurveTo(20,46,-80,40);c.quadraticCurveTo(-150,22,-138,-22);c.fill();c.clip()
    c.strokeStyle='#b7a58a';c.lineWidth=1.5;for(let x=-140;x<150;x+=13){c.beginPath();c.moveTo(x,-60);c.lineTo(x+6,60);c.stroke()}for(let y=-40;y<50;y+=15){c.beginPath();c.moveTo(-150,y);c.lineTo(150,y+4);c.stroke()}
    c.fillStyle='#79a85a';c.fillRect(24,-18,58,22);c.restore()
    mark(104,98,'portal',cores.arena);mark(132,64,'portal',cores.portal);mark(224,104,'missao',cores.missao,22);sede(172,86,'nacao')
  }else if(id==='goiania'){
    // Lying on its side, north to the right: it is a long city.
    c.fillStyle='#d6cbb6';c.fillRect(0,0,w,h);const k=Math.min(w/2860,h/1560),X=(x,z)=>w*.262-z*k,Z=(x,z)=>h/2+x*k,poli=(l,i0)=>{c.beginPath();for(let i=i0;i<l.length;i+=2)i===i0?c.moveTo(X(l[i],l[i+1]),Z(l[i],l[i+1])):c.lineTo(X(l[i],l[i+1]),Z(l[i],l[i+1]))}
    c.fillStyle='#7fae5a';poli(BOSQUE,0);c.fill();c.fillStyle='#4f93cf';for(const l of LAGOS){poli(l,0);c.fill()}
    c.lineCap=c.lineJoin='round';for(const l of RUAS_GYN){c.strokeStyle='#5b5a63';c.lineWidth=[1.6,2.6,4][l[0]];poli(l,1);c.stroke()}
    c.fillStyle='#d8a78c';poli(PRACA,0);c.closePath();c.fill()
    mark(X(0,-140),Z(0,-140)-13,'casa',cores.casa,22);mark(X(0,60)-2,Z(0,60)-9,'portal',cores.portal,20);mark(X(0,60)-2,Z(0,60)+12,'portal',cores.arena,20)
  }else if(id==='shibuya'){
    c.fillStyle='#cfc7bb';c.fillRect(0,0,w,h);const k=h/760,X=x=>w*.46+x*k,Z=z=>h*.52+z*k,linha=(l,i0,cor,g)=>{c.strokeStyle=cor;c.lineWidth=g;c.beginPath();for(let i=i0;i<l.length;i+=2)i===i0?c.moveTo(X(l[i]),Z(l[i+1])):c.lineTo(X(l[i]),Z(l[i+1]));c.stroke()}
    c.lineCap=c.lineJoin='round';for(const l of RUAS)linha(l,1,'#5b5a63',l[0]===2?5:2.6);linha(EXPRESSA,0,'#8d8f98',7);linha(TRILHO,0,'#3a3440',7);linha(TRILHO,0,'#6fd08a',2.4)
    mark(X(-60),Z(40),'casa',cores.casa,24);mark(X(75),Z(-40),'portal',cores.portal);mark(X(95),Z(75),'portal',cores.arena);sede(X(-6),Z(-62),'vida')
  }else if(id==='sunset'){
    c.fillStyle='#2f5b8f';c.fillRect(0,0,w,h);c.fillStyle='#ded3be';c.fillRect(0,36,w,h-36)
    c.fillStyle='#4a7ab0';c.fillRect(0,18,w,26)
    c.strokeStyle='#a8977d';c.lineWidth=2;for(let x=14;x<w;x+=22){c.beginPath();c.moveTo(x,38);c.lineTo(x,h);c.stroke()}
    for(let y=52;y<h;y+=20){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
    c.fillStyle='#8c5c4a';c.fillRect(58,56,48,34);c.fillStyle='#6c9d56';c.fillRect(184,78,52,32)
    c.strokeStyle='#ffd23a';c.lineWidth=3.5;c.beginPath();c.moveTo(118,12);c.lineTo(156,48);c.stroke()
    mark(82,73,'missao',cores.missao,24);mark(154,106,'chefe',cores.chefe,26);mark(214,62,'portal',cores.portal,22)
  }else{
    c.fillStyle='#6d5a66';c.fillRect(0,0,w,h);c.fillStyle='#8f8692';c.beginPath();c.ellipse(w/2,h/2,96,62,0,0,7);c.fill();c.fillStyle='#4e7a45';c.beginPath();c.ellipse(w/2,h/2,24,16,0,0,7);c.fill()
    mark(w/2-54,h/2-4,'chefe',cores.chefe,34);mark(w/2+62,h/2+14,'portal',cores.portal)
  }
}
// Every place of the city, to choose the one to go to: then it alone is
// marked, on the compass and in the street.
function praOnde(l,alvo){
  const longe=d=>d<995?Math.round(d/5)*5+' m':(d/1000).toFixed(1).replace('.',',')+' km'
  return `<section class="praonde"><h3>${icone('pino')}Pra onde você quer ir?</h3><p>Toque num lugar: a bússola mostra só ele, e um raio de luz marca onde fica.</p><ul>${l.map((o,i)=>{const on=!!alvo&&Math.hypot(alvo.x-o.x,alvo.z-o.z)<2;return `<li><button type="button" data-lugar="${i}" aria-pressed="${on}" style="--cor:${o.cor}"><i>${desenhoDe(o)}</i><span><b>${o.nome}</b><small>${on?'Marcado! Toque pra tirar':longe(o.longe)}</small></span></button></li>`}).join('')}</ul>${alvo?`<button type="button" class="ir fraco" data-desmarca>${icone('fechar')}<span>Tirar marcador</span></button>`:''}</section>`
}
// The two alliances: who leads, what they ask, and whether one has joined.
const LIDERAM={nacao:'TherezinhaX e Bruna',vida:'Higinex e Rafael'}
// The arena's four, by their posters, with the best of each.
const cartazes=new URL('../../../art/arena/cartazes.webp',import.meta.url).href
function daArena(){
  const r=recordes();return `<section class="da-arena"><h3>Arena</h3><p>Uma praça fechada e cinco desafios. Toque em um para ir direto. Dá pra jogar em dois, no mesmo aparelho ou cada um no seu.</p><ul>${DESAFIOS.map((d,i)=>`<li><button type="button" data-desafio="${d.id}"><i style="background-image:url(${cartazes});background-position:${(100*i/(DESAFIOS.length-1)).toFixed(2)}% 0"></i><b>${d.nome}</b><small>${mostraRecorde(d.id,r[d.id])||(r[d.id]?.v?'Já venceu!':d.texto)}</small></button></li>`).join('')}</ul></section>`
}
function asAliancas(a,here){
  const missao=(A,m,i)=>{
    const R=ROTEIROS[m],n=feitas(m),aqui=A.mapa===here,on=aqui&&a?.missao?.id===m&&a.state!=='livre',fechada=i>0&&!feitas(DELAS[A.id][i-1])
    return `<div class="missao${fechada?' fechada':''}"><p><strong>${icone(fechada?'cadeado':R.icon)}${R.nome}${n?' · Feita!':''}</strong>${fechada?`Termine “${ROTEIROS[DELAS[A.id][i-1]].nome}” pra abrir esta.`:R.guia}</p>${fechada?'':on?'<span class="dois"><button type="button" class="ir" data-x><span>Continuar</span></button><button type="button" class="ir fraco" data-largaalianca><span>Desistir</span></button></span>':`<button type="button" class="ir" data-alianca="${A.id}" data-qual="${m}">${icone('ir')}<span>${n?'Jogar de novo':'Começar'}</span></button>`}</div>`
  }
  return `<section class="aliancas"><h3>Alianças de heróis</h3><p>Cada QG tem líderes que dão missões e um lugar pra descansar. Os vilões que você vence sempre voltam, um pouco mais fortes!</p><ul>${Object.values(ALIANCAS).map(A=>{const aqui=A.mapa===here;return `<li style="--a:${A.cor};--b:${A.cor2}">${svg(A.id)}<div><b>${A.nome}</b><small>${membro(A.id)?`${icone('certo')}Você faz parte!`:`${A.onde} · ${LIDERAM[A.id]}`}</small>${DELAS[A.id].map((m,i)=>missao(A,m,i)).join('')}</div><div class="faz"><button type="button" class="ir fraco" data-qg="${A.id}">${icone(aqui?'pino':'portal')}<span>${aqui?'Marcar o QG':'Ir pra '+A.onde}</span></button></div></li>`}).join('')}</ul></section>`
}
// The calls for help, each to be had at once from here.
function daCidade(c,here){
  const n=salvas(),agora=c?.atual&&!c.atual.pronto?c.atual.tipo:'',fora=here==='bistro'
  return `<section class="chamados"><h3>Chamados da cidade</h3><p>${fora?'Eles acontecem em Goiânia, Manhattan e Shibuya. Volte pra uma delas pra ajudar!':'De vez em quando alguém pede ajuda na rua. Ou escolha um agora:'}</p><p class="salvas">${icone('coracao')}<span>${n?`Você já ajudou <b>${n}</b> ${n===1?'pessoa':'pessoas'}`:'Quem será o primeiro que você vai ajudar?'}${n<5?`${n?'.':''} Com 5 você ganha a Roupa do Resgate!`:'!'}</span></p><ul>${LISTA.map(m=>`<li style="--cor:${m.cor}"><i>${icone(m.icon)}</i><div><b>${m.name}</b><small>${m.com}${atendidos(m.id)?' · Já ajudou!':''}</small><p>${m.text}</p></div>${fora||!c?'':m.id===agora?`<button type="button" class="ir fraco" data-para><span>Parar</span></button>`:`<button type="button" class="ir" data-chamado="${m.id}">${icone('ir')}<span>Ajudar</span></button>`}</li>`).join('')}</ul></section>`
}
export function guide({arena=()=>null,espaco,hold,go,here,bigMap,online=()=>null,missao=()=>null,chamados=()=>null,alianca=()=>null,marca=()=>null,cidade=()=>[]}){
  const node=document.createElement('dialog');node.className='guia';node.setAttribute('aria-label','Guia');document.body.append(node)
  let tab='mapas',praLa=[]
  function paint(){
    praLa=tab==='mapas'?cidade():[]
    node.innerHTML=`<div class="corpo"><header><div class="abas" role="tablist">${[['mapas','mapa','Mapas'],['missoes','missao','Missões'],['icones','ajuda','O que é?']].map(([id,i,n])=>`<button type="button" role="tab" data-tab="${id}" aria-selected="${id===tab}">${icone(i)}<span>${n}</span></button>`).join('')}</div><button type="button" class="x" data-x aria-label="Fechar">${icone('fechar')}</button></header>`+
      (tab==='mapas'?`${espaco?`<button type="button" class="ir doceu" data-ceu>${icone('planeta')}<span>Ver do espaço</span></button>`:''}${praLa.length?praOnde(praLa,marca()?.alvo):''}<div class="mapas">${[...MAPS].sort((a,b)=>(b.id===here)-(a.id===here)).map(m=>`<section><canvas data-plan="${m.id}" role="img" aria-label="Mapa: ${m.name}"></canvas><h3>${m.name}</h3><p>${m.text}</p>${m.fonte?`<small class="fonte">${m.fonte}</small>`:''}<ul class="vai">${m.goes.map(([n,c])=>`<li style="color:${c}">${icone('portal')}<span>${n}</span></li>`).join('')}${m.boss?`<li style="color:${cores.chefe}">${icone('chefe')}<span>Chefe</span></li>`:''}</ul>${m.id===here?`<p class="aqui">${icone('amigo')} Você está aqui${(n=>n==null?'':n===1?' com mais 1 pessoa':` com mais ${n} pessoas`)(online())}</p>${m.id==='manhattan'?`<button type="button" class="ir" data-big>${icone('mapa')}<span>Mapa grande</span></button>`:''}`:`<button type="button" class="ir" data-go="${m.id}">${icone('ir')}<span>Ir pra lá</span></button>`}</section>`).join('')}</div>`:
      tab==='missoes'?`<div class="missoes">${asAliancas(alianca(),here)}${daCidade(chamados(),here)}${daArena()}${MISSOES.map(m=>{const n=feitas(m.id),on=missao()?.state&&missao().state!=='livre'&&m.where===here;return `<section>${icone('missao')}<h3>${m.name}</h3><p>${m.text}</p><p class="onde">${m.place} · Prêmio: ${m.prize}${n?' · Feita!':''}</p>${on?'<button type="button" class="ir" data-x><span>Continuar</span></button><button type="button" class="ir fraco" data-larga><span>Desistir</span></button>':`<button type="button" class="ir" data-missao="${m.id}">${icone('ir')}<span>${n?'Jogar de novo':'Começar'}</span></button>`}</section>`}).join('')}<p>Mais missões vêm aí. A estrela na bússola mostra onde ir.</p><ol>${[1,2].map(()=>`<li>${icone('cadeado')}</li>`).join('')}</ol></div>`:
      `<div class="legenda">${LEGEND.map(([t,l])=>`<section><h3>${t}</h3><ul>${l.map(x=>item(...x)).join('')}</ul></section>`).join('')}</div>`)+'</div>'
    node.querySelectorAll('[data-plan]').forEach(x=>plan(x,x.dataset.plan))
  }
  function open(at='mapas'){tab=at;paint();if(!node.open){hold(true);node.showModal()}node.querySelector('[aria-selected=true]').focus({preventScroll:true})}
  node.addEventListener('close',()=>hold(false))
  node.addEventListener('click',e=>{
    if(e.target===node)return node.close()
    const b=e.target.closest('button');if(!b)return
    if('x' in b.dataset)return node.close()
    if(b.dataset.lugar){const o=praLa[+b.dataset.lugar],m=marca();if(!o||!m)return;const era=b.getAttribute('aria-pressed')==='true';node.close();return era?m.tira():m.poe({...o})}
    if('desmarca' in b.dataset){marca()?.tira();return paint()}
    if(b.dataset.alianca){const A=ALIANCAS[b.dataset.alianca],m=b.dataset.qual;node.close();marca()?.tira();if(A.mapa===here)return alianca()?.begin(m,{voltou:feitas(m)>0});marcar(m);return go(A.mapa)}
    if(b.dataset.qg){const A=ALIANCAS[b.dataset.qg];node.close();if(A.mapa!==here)return go(A.mapa);const q=cidade().find(o=>o.logo===A.id);return q&&marca()?.poe(q)}
    if(b.dataset.desafio){node.close();if(here==='bistro')return arena()?.comeca(b.dataset.desafio);pedeDesafio(b.dataset.desafio);return go('bistro')}
    if('largaalianca' in b.dataset){alianca()?.stop();return node.close()}
    if(b.dataset.tab){tab=b.dataset.tab;paint();return node.querySelector('[aria-selected=true]').focus({preventScroll:true})}
    if(b.dataset.missao){const m=MISSOES.find(m=>m.id===b.dataset.missao);node.close();alianca()?.stop?.();marca()?.tira();if(m.where===here)return missao()?.begin();marcar(m.id);return go(m.where)}
    if(b.dataset.chamado){node.close();missao()?.state&&missao().state!=='livre'&&missao().stop();alianca()?.stop?.();return chamados()?.pede(b.dataset.chamado)}
    if('para' in b.dataset){chamados()?.larga();return node.close()}
    if('larga' in b.dataset){missao()?.stop();return node.close()}
    if(b.dataset.go){node.close();return go(b.dataset.go)}
    if('big' in b.dataset){node.close();bigMap()}
    if('ceu' in b.dataset){node.close();espaco()}
  })
  for(const type of ['keydown','keyup'])node.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  return {open,get isOpen(){return node.open}}
}
