// Building one's own base, and living in it: the pieces to choose from, the
// ghost of the one in hand, where it goes, and what there is to do by the chest,
// at the panel and in the garden. The rules are estado.js; the shapes, obras.js.
import './base.css'
import * as T from 'three'
import {MUNDOS} from '../mundos.js'
import {icone} from '../../game/ui/icones.js'
import {conta,PORQUE} from '../../mundo/conta.js'
import {TABELA} from '../../mundo/tabela.js'
import {base,PECAS,ABAS,TURMA,CELULA as L,ANDAR as H,ANDARES,lado} from './estado.js'
import {obra,onde,nomeDaBase} from './obras.js'

const {sin,cos,PI,round,max,min,hypot,atan2}=Math,ID='minhabase'
// The base among the places of its world, where there is one.
export function assenta(){
  for(const m of Object.values(MUNDOS))if(m.lugares?.some(l=>l.id===ID))m.lugares=m.lugares.filter(l=>l.id!==ID)
  for(const l of ['terra','mar']){const b=base.de(l),m=b&&MUNDOS[b.m];if(m)m.lugares=[...m.lugares,{id:ID,tipo:ID,nome:nomeDaBase(),icone:'casa',cor:'#ffc93f',x:b.x,z:b.z,r:46,plano:33,borda:66,quieto:true,gira:30,minha:true,de:['base']}]}
}
export function mestre({eu,painel,som,cena,tinta,renderer,u}){
  let on=false,peca='piso',aba='casa',giro=0,sobe=0,alvo=null,porque='',fantasma=null,ultimo='',aqui=null
  const el=document.createElement('div');el.className='obra';el.hidden=true
  el.innerHTML=`<div class="o-topo"><span class="o-tem metal">${icone('peso')}<b></b></span><span class="o-tem cristal">${icone('cristal')}<b></b></span><p role="status"></p><button type="button" data-o="fim">${icone('certo')}Pronto</button></div><div class="o-abas" role="tablist"></div><div class="o-pecas"></div>
    <div class="o-botoes"><button type="button" data-o="poe" class="poe">${icone('baixar')}<i>Colocar</i></button><button type="button" data-o="gira">${icone('giro')}<i>Girar</i></button><button type="button" data-o="tira" class="tira">${icone('fechar')}<i>Tirar</i></button><button type="button" data-o="mais" class="mais">${icone('ir')}<i>Subir andar</i></button><button type="button" data-o="menos" class="menos">${icone('ir')}<i>Descer andar</i></button></div>`
  painel.el.append(el);const $=s=>el.querySelector(s);for(const k of ['pointerdown','touchstart','mousedown'])el.addEventListener(k,e=>{if(e.target.closest('button,.o-pecas'))e.stopPropagation()},{passive:true})
  const mat=tinta.comum({nome:'Fantasma',lado:T.DoubleSide,transparente:true,opaco:.62,escreve:true}),v_=()=>eu.vila.acha(ID),l_=()=>lado(eu.dono?.id)
  // A small picture of each piece, taken once.
  const fotos=new Map();function foto(t){
    if(fotos.has(t))return fotos.get(t);const W=132,A=96,alvo=new T.WebGLRenderTarget(W,A,{samples:4}),s=new T.Scene(),c=new T.PerspectiveCamera(28,W/A,.1,200),g=obra(t),B=g.boundingBox,m=B.getCenter(new T.Vector3()),r=max(.8,B.getSize(new T.Vector3()).length()*.5),o=new T.Mesh(g,tinta.comum({nome:'Foto',lado:T.DoubleSide}));s.add(o)
    // (By the light of noon, wherever they are.)
    const guarda=[u.sol,u.luzSol,u.luzCeu,u.luzChao].map(x=>x.value.clone()),K=[u.curva.value,u.nevoa.value.clone(),u.ar.value.x,u.sombraS?.value];u.sol.value.set(.4,.8,.45).normalize();u.luzSol.value.set(1.05,1.0,.94);u.luzCeu.value.set(.5,.54,.66);u.luzChao.value.set(.36,.34,.42);u.curva.value=0;u.nevoa.value.set(0,0,0,0);u.ar.value.x=0;if(u.sombraS)u.sombraS.value=0
    c.position.set(m.x+r*2.6,m.y+r*1.9,m.z+r*3.4);c.lookAt(m);c.updateMatrixWorld(true);u.olho?.value.copy(c.position);const era=renderer.getRenderTarget(),px=new Uint8Array(4*W*A);renderer.setRenderTarget(alvo);renderer.setClearColor(0,0);renderer.clear();renderer.render(s,c);renderer.readRenderTargetPixels(alvo,0,0,W,A,px);renderer.setRenderTarget(era)
    ;[u.sol,u.luzSol,u.luzCeu,u.luzChao].forEach((x,i)=>x.value.copy(guarda[i]));u.curva.value=K[0];u.nevoa.value.copy(K[1]);u.ar.value.x=K[2];if(u.sombraS)u.sombraS.value=K[3]
    const q=document.createElement('canvas');q.width=W;q.height=A;const x=q.getContext('2d'),d=x.createImageData(W,A);for(let y=0;y<A;y++)d.data.set(px.subarray(4*W*(A-1-y),4*W*(A-y)),4*W*y);x.putImageData(d,0,0);alvo.dispose();o.material.dispose();const f=q.toDataURL();fotos.set(t,f);return f
  }
  function mostra(){
    const l=l_();$('.metal b').textContent=base.metal;$('.o-tem.cristal b').textContent=base.cristal
    $('.o-abas').innerHTML=ABAS.filter(([a])=>Object.values(PECAS).some(P=>P.aba===a&&(!P.so||P.so===l))).map(([a,n])=>`<button type="button" role="tab" data-aba="${a}" aria-selected="${a===aba}">${n}</button>`).join('')
    $('.o-pecas').innerHTML=Object.entries(PECAS).filter(([,P])=>P.aba===aba&&(!P.so||P.so===l)).map(([t,P])=>`<button type="button" data-peca="${t}" aria-pressed="${t===peca}" class="${base.metal<P.m||base.cristal<P.c?'falta':''}"><img alt="" src="${foto(t)}" width="88" height="64"><b>${P.nome}</b><em>${icone('peso')}${P.m}${P.c?icone('cristal')+P.c:''}</em></button>`).join('')
  }
  function diz(t){$('.o-topo p').textContent=t}
  function escolhe(t){peca=t;const P=PECAS[t];diz(P.fala??'');if(fantasma)fantasma.geometry=obra(t);ultimo='';mostra()}
  // Where the piece in hand would go, from where they stand and which way they look.
  function mira(p,yaw){
    const v=v_(),fx=-sin(yaw),fz=-cos(yaw),P=PECAS[peca],n=P.n??1,d=P.classe==='parede'?2.6:n>1?4+n*L*.5:4.4,x=(p.x+fx*d-v.x)/L,z=(p.z+fz*d-v.z)/L,vira=((round(atan2(fx,fz)/(PI/2))%4)+4)%4,r=(vira+giro+(P.classe==='coisa'&&peca!=='escada'?2:0))%4,k=max(0,min(ANDARES-1,round((p.y-v.y-.2)/H)+sobe));return [peca,round(x),round(z),P.classe==='domo'||n>1?0:k,r]
  }
  function passo(p,yaw){
    const v=v_(),l=l_();if(!v||!l||!base.de(l)||hypot(p.x-v.x,p.z-v.z)>62)return sai()
    alvo=mira(p,yaw);const [x,y,z,g]=onde(alvo);porque=base.porque(l,alvo);if(!fantasma){fantasma=new T.Mesh(obra(peca),mat);fantasma.renderOrder=20;fantasma.frustumCulled=false;cena.add(fantasma)}
    fantasma.position.set(v.x+x,v.y+y+.03,v.z+z);fantasma.rotation.y=g*PI/180;mat.uniforms.toque.value.set(...porque?[1,.25,.2]:[.35,1,.5]);mat.uniforms.claro.value=.42+.10*sin(performance.now()/160)
    const k=alvo.join()+porque;if(k!==ultimo){ultimo=k;const b=$('.poe');b.classList.toggle('nao',!!porque);diz(porque??(PECAS[peca].fala??PECAS[peca].nome+(alvo[3]?' · '+(alvo[3]+1)+'º andar':'')))}
  }
  async function refaz(){const v=v_();if(v)await eu.vila.refaz(ID)}
  async function poe(){const l=l_();if(!alvo)return;if(base.porque(l,alvo)){som('alerta');diz(base.porque(l,alvo));return}const P=PECAS[peca];base.poe(l,alvo);som('pousou');mostra();ultimo='';await refaz();if(P.n)som('descobre')}
  async function tira(){const l=l_(),n=alvo?base.em(l,alvo[1],alvo[2],alvo[3],alvo[4]):-1;if(n<0){diz('Mire na peça que quer tirar');som('alerta');return}const p=base.tira(l,n);if(!p){diz('Esse domo é a casa: não dá pra tirar');som('alerta');return}som('sai');mostra();ultimo='';await refaz();diz(PECAS[p[0]].nome+' de volta pro baú')}
  function entra(){
    if(!v_()?.feito)return;on=true;el.hidden=false;painel.el.dataset.obra='';document.body.classList.add('na-obra');giro=sobe=0;mostra();escolhe(l_()==='mar'&&!['mina','luz'].includes(peca)?peca:peca);som('bip')
  }
  function sai(){if(!on)return;on=false;el.hidden=true;delete painel.el.dataset.obra;document.body.classList.remove('na-obra');fantasma?.removeFromParent();fantasma=null;alvo=null}
  el.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.aba){aba=b.dataset.aba;som('bip');escolhe(Object.keys(PECAS).find(t=>PECAS[t].aba===aba&&(!PECAS[t].so||PECAS[t].so===l_())));return}if(b.dataset.peca){som('bip');return escolhe(b.dataset.peca)}
    const o=b.dataset.o;if(o==='fim'){som('bip');sai()}else if(o==='poe')poe();else if(o==='tira')tira();else if(o==='gira'){giro=(giro+1)%4;som('bip')}else if(o==='mais'){sobe=min(3,sobe+1);som('bip')}else if(o==='menos'){sobe=max(-3,sobe-1);som('bip')}
  })
  addEventListener('keydown',e=>{if(!on||e.repeat||painel.aberto)return;const k={KeyR:'gira',Enter:'poe',Backspace:'tira',PageUp:'mais',PageDown:'menos',Escape:'fim'}[e.code];if(k){e.preventDefault();e.stopPropagation();$(`[data-o=${k}]`).click()}},{capture:true})

  // --- To have one ---------------------------------------------------------------------------------------
  // Why the flag cannot go up here; or nothing.
  function porqueNao(p){
    const m=eu.dono?.m,l=lado(m?.id);if(!l)return m?.estacao?'Aqui em cima não tem terreno. Desça num planeta!':'Nesse planeta ainda não dá. Tente a Lua, Fuzuê, os outros com nome ou o fundo do mar!'
    const lg=eu.doCentro?.(p)??p;if(hypot(lg.x,lg.z)>2300)return 'Muito longe de tudo. Chegue mais perto do povoado!';for(const v of eu.vila.lista)if(v.l.id!==ID&&hypot(p.x-v.x,p.z-v.z)<v.r+(l==='mar'?34:52))return 'Muito perto de '+v.l.nome+'. Ande um pouco!'
    const H_=eu.terra.chao,c=H_(p.x,p.z);if(l==='mar')return c>-14.5?'Aqui é raso pro domo. Vá mais pro fundo!':null
    let a=c,b=c;for(let i=0;i<16;i++){const w=i/16*PI*2,r=i%2?26:14,h=H_(p.x+sin(w)*r,p.z+cos(w)*r);a=min(a,h);b=max(b,h)}if(m.mar&&a<1)return 'Muito perto da água!';if(b-a>26)return 'Muito morro aqui. Procure um lugar mais plano!';return null
  }
  function planta(){
    const p=eu.pe.jogo.motor.position,l=l_(),nao=porqueNao(p),c_=eu.doCentro?.(p)??p,onde={x:c_.x,z:c_.z};if(nao){painel.diz(nao,3);som('alerta');return}
    const era=base.de(l),vai=()=>{eu.parado=false;sai();base.funda(l,{m:eu.dono.id,...onde});assenta();som('descobre');eu.vaiPra(eu.dono.id);setTimeout(()=>painel.letreiro(nomeDaBase(),'Agora é construir! Quebre pedras pra ter metal e cristal.',4.4),900)}
    eu.parado=true;painel.menu(era?'Mudar a base pra cá?':'Fincar a bandeira aqui?',era?'A base antiga é desmontada e metade do material volta.':l==='mar'?'Vem com um domo de ar e material pra começar.':'Vem com material pra começar. Ninguém invade: é só sua.',[{texto:era?'Mudar pra cá':'Fincar a bandeira!',icone:'casa',vai},{texto:'Agora não',claro:true,icone:'voltar'}],()=>{eu.parado=false})
  }
  // --- Life in it ---------------------------------------------------------------------------------------------
  const turma=()=>TURMA.filter(q=>conta.tudo||conta.possui('recruta',q[0])),ativos=()=>conta.tudo||base.pago?turma().length:0
  function recolhe(){
    const l=l_(),r=base.recolhe(l,ativos());if(r.horta)conta.fez('colheita',r.horta);const o=[r.metal&&'+'+r.metal+' metal',r.cristal&&'+'+r.cristal+' cristal',r.horta&&'+'+r.horta*(TABELA.premios.colheita.g)+' grana da horta'].filter(Boolean);painel.diz(o.length?o.join(' · '):base.conta(l,'mina')||base.conta(l,'horta')?'Ainda não juntou nada. Volte daqui a pouco!':'Faça uma mineradora ou uma horta: elas trabalham sozinhas!',3);som(o.length?'descobre':'bip')
  }
  function bau(){
    const l=l_(),r=base.pronto(l,ativos()),tem=r.metal||r.cristal||r.horta;eu.parado=true
    painel.menu('Baú','Metal: '+base.metal+' · Cristal: '+base.cristal,[{texto:'Guardar o que rendeu',sub:tem?[r.metal&&r.metal+' metal',r.cristal&&r.cristal+' cristal',r.horta&&'colheita da horta'].filter(Boolean).join(', '):'Nada pronto ainda',icone:'pegar',apagado:!tem,vai:()=>{eu.parado=false;recolhe()}},{texto:'Construir',sub:base.de(l).p.length+' peças de pé',icone:'casa',vai:()=>{eu.parado=false;entra()}},{texto:'Fechar',claro:true,icone:'voltar'}],()=>{eu.parado=false})
  }
  function mesa(){
    const T_=turma(),falta=TURMA.filter(q=>!T_.includes(q)),n=T_.length,dia=TABELA.loja.salario.itens['t'+max(1,n)].preco.g;eu.parado=true
    painel.menu('Painel da base',n?conta.tudo?n+' pessoas trabalhando aqui.':base.pago?n+' na turma, pagos hoje. As máquinas rendem mais.':n+' na turma, mas ninguém trabalha sem pagamento.':'Contrate gente: as máquinas rendem mais e a base fica viva.',[
      ...(!conta.tudo&&n&&!base.pago?[{texto:'Pagar a turma de hoje',sub:dia+' de grana',icone:'grana',vai:()=>{eu.parado=false;paga(n)}}]:[]),
      ...(falta.length&&!conta.tudo?[{texto:'Contratar '+falta[0][1],sub:falta[0][2]+' · '+TABELA.loja.recruta.preco.g+' de grana, e '+25+' por dia',icone:'gente',vai:()=>{eu.parado=false;contrata(falta[0])}}]:[]),
      {texto:'Baú',sub:'Metal: '+base.metal+' · Cristal: '+base.cristal,icone:'bolsa',vai:()=>setTimeout(bau,0)},{texto:'Construir',icone:'casa',vai:()=>{eu.parado=false;entra()}},{texto:'Desmontar a base',sub:'Metade do material volta',icone:'fechar',vai:()=>setTimeout(desmonta,0)},{texto:'Fechar',claro:true,icone:'voltar'}],()=>{eu.parado=false})
  }
  async function paga(n){const r=await conta.compra('salario','t'+n);if(!r?.ok){painel.diz(PORQUE[r?.erro]??'Não deu agora. Tente de novo!',3);som('alerta');return}base.paga();som('descobre');painel.diz('Turma paga! Todo mundo ao trabalho.',2.6);await refaz()}
  async function contrata([id,nome]){const r=await conta.compra('recruta',id);if(!r?.ok){painel.diz(PORQUE[r?.erro]??'Não deu agora. Tente de novo!',3);som('alerta');return}som('descobre');if(turma().length===1)base.paga();painel.letreiro(nome+' chegou!','Mais um na turma da base',3);await refaz()}
  function desmonta(){const l=l_();eu.parado=true;painel.menu('Desmontar tudo?','Não dá pra desfazer. Metade do material volta.',[{texto:'Desmontar',icone:'fechar',vai:()=>{eu.parado=false;const m=eu.dono.id;base.larga(l);assenta();sai();eu.vaiPra(m,null)}},{texto:'Deixar como está',claro:true,icone:'voltar'}],()=>{eu.parado=false})}
  let sono=0
  const USOS={bau:['Abrir o baú','bolsa',bau],mesa:['Usar o painel','mapa',mesa],cama:['Tirar um cochilo','lua',()=>{if(sono)return;sono=1;eu.escuro(()=>{eu.descansa?.();painel.diz('Que sono bom! Novinho em folha.',2.6);sono=0})}],horta:['Colher','cacto',recolhe],mina:['Ver o que rendeu','cristal',recolhe],bicho:['Fazer carinho','coracao',()=>{som('carinho');eu.pop?.('♥ ♥')}],aquario:['Dar comida aos peixes','pata',()=>{som('bolha');painel.diz('Nhac nhac nhac!',1.6)}]}
  return {entra,sai,passo,reassenta:assenta,planta,porqueNao,mesa,bau,recolhe,poe,tira,escolhe,mostra,foto,get on(){return on},get alvo(){return alvo},get porque(){return porque},set giro(v){giro=v},set sobe(v){sobe=v},
    // What can be done by them, at `p`: for the buttons (index.js).
    acoes(p){
      const v=v_();if(!v?.feito||hypot(p.x-v.x,p.z-v.z)>50){aqui=null;return []}
      if(aqui!==v){aqui=v;const r=base.visita(l_());if(r==='sumiu'){assenta();painel.diz('Faz mais de 60 dias... a base se desfez. Dá pra começar outra!',5);eu.vaiPra(eu.dono.id,null);return []}const q=base.pronto(l_(),ativos());if(q.metal+q.cristal>0||q.horta)painel.diz('A base trabalhou enquanto você tava fora. Olhe no baú!',3.4)}
      let u_=null,d=2.9;for(const o of v.uteis??[]){const q=hypot(p.x-o.x,p.z-o.z);if(q<(o.tipo==='bicho'?8.4:o.tipo==='horta'?3.6:d)&&Math.abs(p.y-o.y)<2.4){d=q;u_=o}}
      const l=[];if(u_){const [texto,ic,vai]=USOS[u_.tipo];l.push({texto,icone:ic,vai})}if(l.length<2&&hypot(p.x-v.x,p.z-v.z)<34)l.push({texto:'Construir',icone:'casa',vai:entra});return l
    }}
}
