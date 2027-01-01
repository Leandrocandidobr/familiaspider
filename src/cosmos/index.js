// The ship, and all there is to go to in it. The page of the city opens this
// when somebody takes off (main.js), or it stands on a page of its own
// (nave.html); while it is open it draws the frame.
//
// Far from any ground the ship is in the space that all the worlds are in
// (universo.js). Near one of them it is over the flat sheet laid on that
// spot of it (carta.js), with its land (relevo.js); it goes from one to the
// other high up, where both show the same picture. Out of the ship they walk
// on that sheet with the very motor of the city (sessao.js).
import * as T from 'three'
import './feitos.js'
import './marinhos.js'
import './arvores.js'
import {abre} from './coisas.js'
import './conteudo.js'
import './povoados.js'
import './deserto.js'
import {ventos} from './tempestade.js'
import './porto.js'
import './forte.js'
import './aerea.js'
import './viloes.js'
import {assenta as assentaBase,mestre} from './base/mestre.js'
import {base} from './base/estado.js'
import './capivara.js'
import {bordo,DOCA} from './bordo.js'
import {cadetes as cadetesDe} from './cadetes.js'
import {CLUBE} from './clube.js'
import {chegou} from '../game/ui/chegou.js'
import {CADETES,liberta,solto as livre} from '../game/libertos.js'
import {person as pessoa} from '../player/people/index.js'
import {CRUZEIRO} from './capivara.js'
import {tripulacao} from './tripulacao.js'
import {chama,PORQUE} from './chamada.js'
import {RECIFE} from './oceano.js'
import {universo} from './universo.js'
import {estacoes,PERTO,SAIU} from './estacao.js'
import {CIDADES} from './cidades.js'
import {rasgo} from './nave.js'
import {carta} from './carta.js'
import {longe} from './painel.js'
import {doisToques,contorna,manche} from './rota.js'
import {relevo} from './relevo.js'
import {luzes,tintas,cor} from './tinta.js'
import {RT,MUNDOS,sorteado,naQuadra,quadraDe} from './mundos.js'
import {recheia} from './sorteio.js'
import {dado,semente} from './ruido.js'
import {sessao} from './sessao.js'
import {TIPOS} from './bando.js'
import {sombras,marca} from './sombra.js'
import {frota as frotaDe,CORES} from './frota.js'
import {hangar,FROTA} from './hangar.js'
import {po as poDe} from './po.js'
import {mato as matoDe} from './mato.js'
import {floresta as florestaDe} from './floresta.js'
import {relva as relvaDe} from './relva.js'
import {fauna as faunaDe,ESPECIES} from './fauna.js'
import {vilas} from './vila.js'
import {MONTA} from './conteudo.js'
import {missoes,guardado,guarda} from './missao.js'
import {trafego} from './trafego.js'
import {tiros} from './tiros.js'
import {guerra} from './guerra.js'
import {veiculos,VEICULOS} from './veiculos.js'
import {meu} from './catalogo.js'
import {nado as nadoDe} from './nado.js'
import {mar as marDe} from './mar.js'
import {traje as trajeDe,ARMAS} from './traje.js'
import {posto as postoDe} from './posto.js'
import {telasDe} from './telas.js'
import {fala} from '../game/ui/fala.js'
import {conta} from '../mundo/conta.js'
import {levaBicho} from '../game/bicho/leva.js'

const V=(...a)=>new T.Vector3(...a),{sin,cos,acos,exp,min,max,abs,hypot,atan2,PI,floor}=Math,clamp=(x,a,b)=>max(a,min(b,x)),passo=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},Y=V(0,1,0)
// Where the sheet takes over, and where it lets go: parts of the world's radius.
const ENTRA=.15,LARGA=.19,VISTA='familia-nave-vista'

// `ui`: the hands (game/controls.js); `quem`: who goes, {id,asset,look}; `toca`: the channel of sound;
// `casa`: the page this is opened from: {nome, volta()}; `palavra`: what opens the line between the family's
// phones, and `nome()` how this one is called on it.
export function cosmos({renderer,canvas,ui,low=false,leve=false,toca=()=>{},sente=()=>{},quem=null,casa=null,palavra=null,nome=()=>'Alguém',casas,posto=postoDe({renderer,ui,low,leve,toca})}){
  const reverso=renderer.capabilities.reversedDepthBuffer,alvo=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:low?0:4,depthTexture:new T.DepthTexture(1,1,reverso?T.FloatType:T.UnsignedIntType)})
  const u=luzes(),sombra=leve?null:sombras(renderer,u,{lado:low?1024:1536}),uni=universo(renderer,{low,leve}),{cab,nave,painel,snd}=posto,C=carta(),casaC=carta(),tinta=tintas(u,{sombra:!leve}),terra=relevo(renderer,u,{low,leve,sombra:!leve}),som=(n,...x)=>snd.toca(n,...x)
  // What stands near: the land and all that is on it.
  assentaBase()
  const cena=new T.Scene(),camera=new T.PerspectiveCamera(60,1,reverso?.1:.4,reverso?4e5:1.2e5);cena.add(terra.grupo)
  const relva=relvaDe({cena,u,terra,low,leve}),po=poDe(cena,u,{leve}),bolas=tiros(cena,{most:leve?64:120}),veste=trajeDe({tinta,u,leve,de:quem?.id}),mar=marDe({cena,u,leve}),estac=estacoes({cena,tinta,leve}),vento=ventos({cena,tinta,u,po,som,painel,leve})
  // --- The last sheet: what is too bright is brought in, and the edges fall away --------------
  const plana=new T.OrthographicCamera(-1,1,1,-1,0,1),folha=new T.Scene(),uf={cor:{value:alvo.texture},tempo:{value:0},branco:{value:0},preto:{value:0},dor:{value:0},areia:{value:0},corAreia:{value:new T.Vector3(.92,.76,.52)}}
  {const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Revelar o cosmos',depthTest:false,depthWrite:false,uniforms:uf,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D cor;uniform float branco,preto,dor,areia,tempo;uniform vec3 corAreia;varying vec2 q;float sorte(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float nuvem(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sorte(i),sorte(i+vec2(1.,0.)),f.x),mix(sorte(i+vec2(0.,1.)),sorte(i+1.),f.x),f.y);}void main(){vec3 c=max(texture2D(cor,q).rgb,0.);vec2 v=q*(1.-q)*4.;c*=1.-.26*(1.-pow(max(0.,v.x*v.y),.32));vec2 p=mat2(.765,.644,-.644,.765)*gl_FragCoord.xy;float g=dot(c,vec3(.3,.55,.15)),t=1.-smoothstep(.16,.34,length(fract(p*.16)-.5));c+=(t-.22)*.026*smoothstep(.10,.30,g)*(1.-smoothstep(.5,.85,g));vec3 x=max(vec3(0.),c-.729);c=min(c,vec3(.729))+x/(1.+x*2.2);c=mix(c,vec3(1.,.16,.12),dor*.42*smoothstep(.30,.0,v.x*v.y));c=mix(c,vec3(1.),branco);if(areia>0.){vec2 w=mat2(.97,-.24,.24,.97)*(q-.5);float s=nuvem(vec2(w.x*2.6-tempo*2.1,w.y*11.))*.6+nuvem(vec2(w.x*6.-tempo*3.7,w.y*27.+9.))*.4;c=mix(c,corAreia*(.80+.34*s),clamp(areia*(.30+1.15*s)+max(0.,areia-.7)*2.6,0.,1.));}c*=1.-preto;gl_FragColor=vec4(c,1.);}'}));m.frustumCulled=false;folha.add(m)}


  let on=false,t=0,W=1,H=1,modo='espaco',fase='voo',fora=false,tremor=0,abalo=0,calor=0,dono=null,altChao=1e9,altura=1e9,vista='dentro',preto=0,escurece=null,parado=false,mudo=false
  try{vista=localStorage.getItem(VISTA)==='fora'?'fora':'dentro'}catch{/* From inside. */}
  const olho=V(),qo=new T.Quaternion(),olhoS=V(),qS=new T.Quaternion(),a=V(),b=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),qi=new T.Quaternion(),e1=new T.Euler(0,0,0,'YXZ'),acima=V(0,1,0),solL=V(),solC=V(),qCam=new T.Quaternion(),origem=V()
  let obras=null,pe=null,sobra=0,olharX=0,olharY=0,solto=0,frota=null,minha=null,voltas=null,alvoP=null,tf=0,dormeS=null,ultimo='',cadencia=0,ladoTiro=1
  // Solid things are kept by the session on foot; until there is one, here.
  let vila=null,mato=null,mata=null,fauna=null,mis=null,veic=null,nado=null
  // The pack on the back, how much is left in it; and the gun.
  let tanque=1,noAr=0,jato=0,saque=0,gatilho=0;const mira=V(),gesto={kind:'cast',u:.45,side:-1,aim:V(),w:1}
  let preparo=null,pronto=false,rumoT=null,gue=null,sofreu=0,bor=null,cad=null,veuA=0,pequena=null,doSessao=[],tri=null,ouvindo=0
  // Where they are bound, marked on the map of out here ({id, e: something built}), and whether the
  // ship is going there by itself. And Turbo pressed twice and held: the great drive, between the worlds.
  let destino=null,piloto=false,tenta=0,falhou=0,hiper=false,pertos=[],pertosEm=-9
  const toques=doisToques();let fuga=0,avisouHiper=-99
  const eu={soa:()=>[soa,snd.soam],get on(){return on},pausa:()=>pausa(),get pe(){return pe},desce:desembarca,embarca,pousa,decola,get modo(){return modo},get fase(){return fase},nave,uni,cab,terra,C,u,cena,camera,painel,po,snd,bolas,get mis(){return mis},get obras(){return obras},base,get vila(){return vila},get mato(){return mato},get mata(){return mata},relva,get fauna(){return fauna},get veic(){return veic},get gue(){return gue},get bor(){return bor},get cad(){return cad},get tri(){return tri},estac,missoesDaCapivara:()=>tripulante.missoes(),tripular:id=>vaiPraNave(id),
    // Straight aboard the great ship, and to its radio: who else is coming?
    async aBordo(){await aoLugar('porto');await bor.entra();bor.senta('piloto');painel.letreiro('Capivara','Você tá no comando: solte as amarras e voe!',3.6);tri?.ouve()},get nado(){return nado},get minha(){return minha},veste,get dono(){return dono},get alt(){return altChao},get vista(){return vista},set vista(v){vista=v},
    // All of it made and at hand, before anybody leaves.
    prepara(){
      return preparo??=(async()=>{
        const [f]=await Promise.all([frotaDe(tinta,u),uni.pronto]);frota=f;estac.pronta(f);await f.traz(hangar.qual.modelo);minhaNave()
        if(!pe){const antes=new Set(cena.children);pe=sessao({renderer,cena,u,tinta,terra,low,leve,quem,toca,sente,som,po});quem?.vestir?.(pe.jogo);pe.jogo.actor.root.visible=false;pe.bicho=levaBicho(pe.ctx,pe.jogo);import('../game/extras/leva.js').then(m=>{pe.extras=m.levaExtras(pe.ctx,pe.jogo,{quem:()=>pe.jogo.playing??quem?.id,mostra:()=>veste.limpo})}).catch(e=>console.warn('Extras',e));doSessao=cena.children.filter(o=>!antes.has(o));vila=vilas({cena,tinta,u,terra,S:pe.S,low,leve,monta:MONTA,som,diz:(t,q)=>painel.diz(t,q),po});pe.secos=()=>vila.secos;mato=matoDe({cena,tinta,u,terra,S:pe.S,low,leve});mata=florestaDe({renderer,cena,tinta,u,terra,S:pe.S,low,leve,caiu});fauna=faunaDe({cena,tinta,u,terra,low,leve,po,som});veic=veiculos({cena,tinta,terra,S:pe.S,po,som,sente,leve,jogo:pe.jogo,luta:pe.luta,fere,dispara,aspecto:()=>W/H,secos:()=>vila.secos,topo:aoTopo,tomba:(o,x,z)=>mata.tomba(o,x,z)});nado=nadoDe({jogo:pe.jogo,luta:pe.luta,terra,S:pe.S,po,som,sente,leve,fere,aspecto:()=>W/H,secos:()=>vila.secos,nivel:pe.ctx.nivel,topo:aoTopo});veic.comando=i=>({...i,laser:painel.tiro});
          // Whichever has them in hand: something they drive, or the water.
          pe.ctx.veic={get dentro(){return veic.dentro||nado.on},passo:(dt,i)=>{if(nado.on){veic.passo(dt,null);return nado.passo(dt,i)}return veic.passo(dt,veic.dentro?veic.comando(i):null)},olha:l=>nado.on?nado.olha(l):veic.olha(l),filma:(c,dt)=>nado.on?nado.filma(c,dt):veic.filma(c,dt)};cad=cadetesDe({cena,tinta,u,uh:pe.uh,renderer,leve,po,som,painel,vila,outro:quem?.outro,luta:()=>pe.luta.mundo});obras=mestre({eu:{doCentro(p){casaC.poe(V(),dono.R,centroDe(dono.m),0);return casaC.acha(C.dir(p.x,p.z),V())},get vila(){return vila},get dono(){return dono},terra,pe,get parado(){return parado},set parado(v){parado=v},escuro:f=>escuro_(f),vaiPra:(id,l='minhabase')=>escuro_(()=>aoLugar(id,l,{pe:true})),descansa(){pe.luta.descansa?.()},pop(t){const p=pe.jogo.motor.position;pe.luta.mundo.pop(a.set(p.x,p.y+2,p.z),[t])}},painel,som,cena,tinta,renderer,u});mis=missoes({cena,tinta,u,painel,som,vila,po,brinca:()=>cad.brinca(),libera:id=>liberou(id)});gue=guerra({cena,tinta,u,nave,painel,som,po,bolas,leve,low,sente,estac,eu:guerreiro});gue.pronta(f);bor=bordo({tinta,u,leve,low,nave,painel,som,sente,ui,estac,sombra,eu:tripulante});if(palavra)addEventListener('pagehide',()=>tri?.larga());if(palavra)bor.rede=tri=tripulacao({palavra,nome,sobre:()=>({h:quem?.id??null,r:quem?.roupa??null,w:pe.jogo.suit?.id??null,t:veste.salvo.traje,k:veste.salvo.capacete?1:0}),nave,gue,painel,som,casas,eu:capitao});voltas=trafego({cena,frota,po,som,leve})}
        terra.grao(uni.u.grao.value);pronto=true
      })().catch(e=>{preparo=null;throw e})
    },get pronto(){return pronto},
    // Somebody else goes now.
    troca(q){quem=q;veste.de(q.id);if(minha)minhaNave();if(pe){pe.jogo.swap(q.id,q.asset,q.look);q.vestir?.(pe.jogo);pe.jogo.actor.root.visible=false}},
    // Up from over a city (cidade.js): just as they were over it, the same way up.
    vemDaCidade({id,x,z,alt,noite=0,tarde=0,claro=null,escuro=null,tremor:tr=0,vista:v='dentro',qCam:qc=null,ceu=null}){
      minhaNave();      const c=CIDADES.find(o=>o.id===id)??CIDADES[0];uni.gira(c);uni.naCidade(c);tamanho();const k=uni.cidadeEm(c.id);a.copy(k.dir).addScaledVector(k.x,x/RT).addScaledVector(k.z,z/RT).normalize();nave.p.copy(a).multiplyScalar(RT+alt);nave.q.premultiply(k.q);nave.v.applyQuaternion(k.q);qCam.copy(nave.q);if(qc)qCam.copy(qc).premultiply(k.q)
      uni.P.noite.value=noite;uni.P.tarde.value=tarde;if(ceu)uni.P.zenite.value.set(ceu.x,ceu.y,ceu.z,1);else uni.P.zenite.value.set(.20,.30,.48,1).multiplyScalar(1-.7*noite).setW(1);if(claro){uni.P.claro.value.copy(claro);uni.P.escuro.value.copy(escuro)}rumoT={c,preso:true,saiu:true};vista=v;tremor=tr;modo='espaco';fase='voo';ultimo='';parado=false;on=true;posto.pausa=pausa;painel.liga(true);painel.modo('nave');painel.temPulso(false)
      for(const o of uni.corpos)if(!o.terra)uni.assa(o,leve?128:256)
    },
    async entra(){
      await eu.prepara();minhaNave();uni.naCidade(CIDADES[0]);uni.gira(CIDADES[0]);tamanho();rumoT=null
      // Over the Earth, looking at the moon.
      const d=uni.ZENITE;nave.p.copy(d).multiplyScalar(RT+7e5);nave.rapido=2e5;const lua=corpo('lua');a.copy(lua.centro).sub(nave.p).normalize();nave.olhaPara(a,d);qCam.copy(nave.q);modo='espaco';fase='voo'
      on=true;posto.pausa=pausa;painel.liga(true);painel.modo('nave');painel.temPulso(false);painel.letreiro('Espaço','Turbo acelera. Dois toques e segura: hiperespaço!',4.6);destino=null;piloto=false;for(const c of uni.corpos)uni.assa(c,leve?128:256)
    },
    // Down out of the water of a city (cidade.js): under the top of it, over the reef.
    async aoMar({yaw=PI,fundo=3.4}={}){
      await eu.prepara();if(modo==='pe')embarca();tamanho();if(!on){on=true;posto.pausa=pausa;painel.liga(true);painel.temPulso(false)}parado=false
      const c=corpo('atlantida'),l=c.m.lugares[0];casaC.poe(V(),c.R,centroDe(c.m),0);await pousaEm('atlantida',{dir:casaC.dir(l.x,l.z),alto:30});fase='chao';nave.v.set(0,0,0)
      desembarca({x:RECIFE.x+3,z:RECIFE.z-7,yaw});nado.entra({x:RECIFE.x+3,y:-fundo-.9,z:RECIFE.z-7,yaw:yaw+PI});nado.cam.yaw=yaw;nado.cam.pitch=.22;if(!guardado.visitou.includes('atlantida')){guardado.visitou.push('atlantida');guarda()}desenha(0)
    },
    // Straight from a city to the desert (cidade.js): on foot, in its village.
    // (Or to the base over its clouds: aerea.js.)
    async aoSolo(id){
      await eu.prepara();if(modo==='pe')embarca();tamanho();if(!on){on=true;posto.pausa=pausa;painel.liga(true);painel.temPulso(false)}parado=false;await aoLugar(id,null,{pe:true});if(id==='deserto')veuA=1.5;desenha(0)
    },vento,vira,bipa:n=>som(n),chamaVeiculo:id=>chamaVeiculo(id),
    tamanho,frame,sai,abre,tinta,testa:(x,nome='Teste')=>comeca(x,{nome}),set fora(v){fora=v},get fora(){return fora},pinta(){desenha(0)},pousaEm,ambiente,
    // For the tests: time that goes by with nothing drawn.
    passa(n,q=1/60){mudo=true;try{for(let i=0;i<n;i++)frame(q)}finally{mudo=false}},
    // For the tests, and for whoever comes back: straight to a place of a world.
    aoLugar,
    // For the tests: where they are bound and whether the ship goes by itself; the map; and what is where.
    hangar,rumo:{get destino(){return destino},set destino(v){destino=v;piloto=false},get piloto(){return piloto},set piloto(v){v?ligaPiloto():larga('')},get hiper(){return hiper},mapa:()=>mapa(),
      get onde(){return {modo,fase,dono:dono?.id??null,altura:Math.round(altura),chao:Math.round(altChao),v:Math.round(nave.rapido),pulso:+nave.pulso.toFixed(2),turbo:+nave.turbo.toFixed(2),p:nave.p.toArray().map(Math.round)}},
      longe(x,y,z){if(modo!=='espaco')paraEspaco();nave.p.set(x,y,z);nave.v.set(0,0,0);nave.rapido=0;olhaLonge=0},get quantos(){return uni.corpos.length},get oferta(){return gue.oferta?{titulo:gue.oferta.titulo,texto:gue.oferta.texto,t:+gue.oferta.t.toFixed(1),vem:!!gue.oferta.vem}:null},get briga(){return {brigando:gue.brigando,atual:gue.atual?.m?.nome??null}},
      get mundos(){return uni.corpos.map(c=>({id:c.id,nome:c.nome,R:Math.round(c.R),d:Math.round(noEspaco(V()).distanceTo(c.centro)-c.R)})).concat(estac.lista.map(E=>({id:E.id,nome:E.m.nome,e:true,d:Math.round(noEspaco(V()).distanceTo(E.onde))})))}}}
  // What the war (guerra.js) has to know of all this, and what it may do to it.
  let clarao=0,sobre=false
  const guerreiro={get modo(){return modo},get fase(){return fase},get dono(){return dono},get minha(){return minha},get casca(){return jeito().escudo},get acima(){return acima},get calado(){return parado&&!tri?.on||!!escurece&&!tri?.on||modo==='pe'},get gente(){return tri?.gente??1},
    get cadetes(){return cad},libera:id=>liberou(id),fala:(q,l)=>fala(q,l,{colour:'#2f6fe0'}),abala(v){abalo=max(abalo,v)},machuca(){sofreu=1},clarao(v){clarao=max(clarao,v)},podeAcaso:()=>altura>2.6e5&&!painel.aberto&&!(rumoT?.preso)&&nave.pulso<.6&&!piloto,
    aPe(m,fim){comeca(m,null,{festa:fim,calado:true})},get missaoAPe(){return !!mis.atual},
    // It is no more, for a while; and whoever was on its sheet is out in the open.
    sumiu(id){const E=estac.acha(id);E.sumiu=true;E.volta=420;if(modo!=='espaco'&&dono.id===id)paraEspaco()},
    // Their ship can take no more of it: it is brought to the port, and mended.
    reboca(){if(!on)return;escuro_(async()=>{const m=gue.atual;if(bor.on)await aDoca();else await aoLugar('porto');gue.conserta();if(m)gue.recomeca();painel.diz('Nave novinha em folha! O Zé Parafuso caprichou.',3.2)})}}
  // And what whoever is aboard of the great ship (bordo.js) has to know of it.
  const tripulante={outro:quem?.outro??null,get frota(){return frota},get pe(){return pe},get cena(){return cena},get veste(){return veste},get gue(){return gue},get modo(){return modo},get dono(){return dono},get fase(){return fase},set fase(v){fase=v;if(v==='chao')alvoP=naDoca_()},get parado(){return parado},set parado(v){parado=v},
    doSessao:()=>doSessao,escuro:f=>escuro_(f),rumoDe:(id,out)=>rumoDe(id,out),abala:v=>{abalo=max(abalo,v)},anda:(dt,i)=>anda(dt,i),marca,teleporta:()=>teleporta(),fala:(q,l)=>fala(q,l,{colour:'#2f6fe0'}),desce:o=>desembarca(o),
    missoes:()=>CRUZEIRO.concat(MUNDOS.porto.missoes.filter(x=>['defesa','escolta','encouracado'].includes(x.id))),
    trocaCasco(c){pequena=minha;minha=c},
    // The small one stays on its pad while they are away in the other.
    guardaPequena(){const s={p:nave.p.clone(),q:nave.q.clone(),alvoP,dono:dono?.id};if(modo==='pe'){nado.larga();modo='perto'}return s},
    devolvePequena(s){if(pequena)minha=pequena;pequena=null;minha.g.visible=true;if(s&&modo==='perto'&&dono?.id===s.dono){nave.p.copy(s.p);nave.q.copy(s.q);nave.v.set(0,0,0);nave.rapido=0;alvoP=s.alvoP;fase='chao'}},
    radio:()=>radio(),async aoPorto(){await aoLugar('porto')},solta(){decola()},pousa:()=>pousa(),
    // Out of the great ship on to a world: they weigh there what that world says.
    // Held over the water: who goes down does it swimming, or at the wheel of something (`id`).
    get pairando(){return !!alvoP?.paira},
    naAgua(id=null){const w=yawNave(),x=nave.p.x-cos(w)*13,z=nave.p.z+sin(w)*13;desembarca({x,z,yaw:w,y:id?.4:5.5});if(id){const o=veic.deixa(id,x,z,w+PI,VEICULOS[id].sub?-1.5:null);dirige(o)}else som('mergulha')},
    get funda(){const w=yawNave();return terra.chao(nave.p.x-cos(w)*13,nave.p.z+sin(w)*13)<-3.8},
    pesaAqui(){const m=dono.m;pe.jogo.motor.pesa(m.g);pe.jogo.motor.g=23.5*(m.gBichos??m.g);pe.ctx.nivel.agua=-1e6},podePousar:()=>modo==='perto'&&fase==='voo'&&!dono.m.estacao&&!dono.m.fundo&&altChao<260&&gue.podePousar,atraca(){alvoP=naDoca_();fase='desce';tf=0;som('bip');painel.diz('Atracando... devagarinho!',2)},
    // At the wheel of a ship that is on another phone: what it will do, as near as can be told.
    preve(dt,i){nave.passo(dt,gue.caiu?{x:.7*sin(t*1.3),y:-.12,turbo:false,freio:true}:{x:i.x||0,y:i.y||0,turbo:i.grip,freio:i.dive},{acima:modo==='espaco'?acima:Y,liga:1,alt:0,minimo:46,manobra:.62})},
    // On the phone of somebody who only follows (tripulacao.js): the light, the noise and the shaking of where it is.
    acompanha(dt){if(modo==='espaco'){luzEspaco();altura=altChao=1e6}else{altura=nave.p.y;altChao=altDe(nave.p);ambiente()}abalo*=exp(-dt*3.4);tremor+=(clamp(nave.turbo*.06+abalo,0,1.6)-tremor)*(1-exp(-dt*9));if(bor.assento!=='piloto')snd.passo(dt,{gas:fase==='chao'?0:.22+.25*nave.turbo,v:.3,calor:0,tremor,vento:0,vazio:0,vivo:.55});else snd.passo(dt,{gas:.4+.6*nave.turbo,v:.4,calor:0,tremor,vento:0,vazio:1,vivo:.7})}}
  // And the same for a crew on several phones (tripulacao.js).
  const capitao={praCasa:()=>bor.assento==='piloto'?0:bor.praCasa(),levanta:()=>bor.levanta(),get assento(){return bor.assento},get miras(){return bor.miras},pessoa:()=>bor.pessoa(),estado:()=>({d:modo==='espaco'?'':dono?.id??'',f:fase}),fase_(f){fase=f},decola:()=>decola(),atraca:()=>tripulante.atraca(),preve:(dt,i)=>tripulante.preve(dt,i),buzina(){som('apitao')},
    missao(id,q){const m=tripulante.missoes().find(x=>x.id===id);if(m){painel.diz(q+' pediu: '+m.nome,2.4);bor.comeca(m)}},
    dispara(k,m){const o=bor.miras[k];o.yaw=m[0];o.pitch=m[1];const de=bor.ondeCanhao(k,V()),f=V(0,0,-1).applyQuaternion(bor.paraOnde(k,o,new T.Quaternion()));bor.dispara(k,{alvo:gue.procura(de,f,1300)})},
    async vaiPara(d,p){if(d===''){if(modo!=='espaco')paraEspaco();nave.p.copy(p)}else if(modo==='espaco'||dono?.id!==d)await pousaEm(d,{alto:300})},
    async entraNela(){mis.larga();if(bor.on)return;await new Promise(ok=>escuro_(async()=>{if(modo==='espaco'||dono?.id!=='porto')await aoLugar('porto');await bor.entra({voando:true});ok()}))},
    saiDela(t){if(bor.on)escuro_(async()=>{bor.desliga();await aoLugar('porto',null,{pe:true});painel.diz(t,3)})}}
  async function vaiPraNave(id){painel.diz('Batendo na porta da nave...',4);som('radio');const r=await tri.entra(id);if(r!==true){painel.diz(PORQUE[r]??PORQUE.rede,3.2);som('alerta')}return r}
  // What the radio offers: to call them, or to go where somebody has called.
  function radio(){
    if(!tri)return [];const outras=tri.abertas().filter(s=>s.id!==tri.sala.id).map(s=>({texto:'Ir pra Capivara de '+s.nome,sub:s.gente+' de '+s.vagas+' a bordo',icone:'nave',apagado:s.gente>=s.vagas,vai:()=>vaiPraNave(s.id)}))
    if(tri.visita)return [{texto:'Sair dessa nave',sub:'Volta pro porto',icone:'fechar',vai(){tri.larga();capitao.saiDela('Você voltou pro porto.')}}]
    if(tri.on)return [{texto:'Mandar o convite',sub:'Código da nave: '+tri.sala.id,icone:'amigo',vai:()=>chama(tri.sala.id)},{texto:'Fechar a tripulação',sub:'Quem tá a bordo volta pro porto',icone:'fechar',vai:()=>tri.larga()}]
    return [{texto:'Chamar a família',sub:'Manda o convite no WhatsApp. Cabem quatro!',icone:'amigo',async vai(){painel.diz('Abrindo a frequência...',4);const id=await tri.abre();if(!id){painel.diz(PORQUE.rede,3);som('alerta');return}painel.diz('Nave aberta! Código '+id,3);som('descobre');chama(id)}},...outras]
  }
  // At the foot of the gangway: theirs, or that of somebody who is out there already.
  function gangway(){
    const l=tri?.abertas()??[],minha_=()=>{som('entra');escuro_(()=>bor.entra())};if(!l.length)return minha_();parado=true;painel.menu('Capivara','Em qual você vai?',[{texto:'Na minha',sub:'Você é o capitão',icone:'nave',vai:minha_},...l.map(s=>({texto:'Na de '+s.nome,sub:s.gente+' de '+s.vagas+' a bordo',icone:'amigo',apagado:s.gente>=s.vagas,vai:()=>vaiPraNave(s.id)})),{texto:'Agora não',claro:true,icone:'voltar'}],()=>{parado=false})
  }
  const naDoca_=()=>({x:DOCA.em.x,z:DOCA.em.z,y:DOCA.em.y-meio(),yaw:DOCA.yaw,pad:null,doca:true})
  // Tied up at the port again, from wherever it was.
  async function aDoca(){if(modo==='espaco'||dono?.id!=='porto')await pousaEm('porto',{alto:220});bor.guincho();alvoP=naDoca_()}
  // What is heard round here: the woods, the waves, the port, the deep, or the nothing out there.
  const SOA={vivo:'mata',mar:'mata',areia:'deserto',fogo:'deserto',gelo:'gelo',lua:'espaco'};let soaEm=0,soa={}
  function ondeSoa(dt){
    if((soaEm-=dt)<=0){soaEm=.4;const m=dono?.m,p=modo==='pe'?pe.jogo.motor.position:nave.p,q={};soa=q
      if(modo==='espaco'||!m)q.espaco=.5
      else if(m.fundo||m.mar!=null&&olho.y<-.10)q.fundo=.75
      else if(m.estacao)q[fase==='chao'||modo==='pe'?'porto':'espaco']=.5
      else{
        const alto=clamp(1-max(0,altChao-40)/900,0,1),fora=modo==='pe'?1:.5;let perto=0
        for(const v of vila.lista)if(v.feito)perto=max(perto,clamp(1.3-hypot(p.x-v.x,p.z-v.z)/((v.l.livre??v.r??40)*1.1),0,1))
        let onda=0;if(m.mar!=null&&altChao<60)for(const r of [0,14,32,55]){for(let i=0;i<8&&!onda;i++)if(terra.chao(p.x+cos(i*PI/4)*r,p.z+sin(i*PI/4)*r)<-.5)onda=1-r/80;if(onda)break}
        q[SOA[m.cara]??'deserto']=.6*alto*fora*(1-.45*perto)*(1-.4*onda);if(onda)q.praia=.6*onda*alto*fora;if(perto)q.base=.42*perto*alto*fora
      }}
    snd.lugar(soa,dt)
  }
  function sai(){if(!on)return;bor?.desliga();on=false;destino=null;piloto=false;cad?.solta();chegada?.fecha();gue?.limpa();nado?.larga();mar.desliga();painel.liga(false);snd.cala();mis?.larga();pe?.limpa();if(pe)pe.jogo.actor.root.visible=false;terra.some();vila?.limpa();mato?.limpa();fauna?.limpa();veic?.limpa();voltas?.limpa();po.limpa();bolas.limpa();chaoNave.away?.();chaoNave.away=null;ultimo=''}
  function tamanho(){const g=renderer.getDrawingBufferSize(new T.Vector2());W=g.x;H=g.y;alvo.setSize(W,H);cab.tamanho(W,H)}
  // Into the dark and out of it again, with `faz` in between.
  function escuro_(faz){if(escurece)return;escurece={faz,t:0,indo:true}}

  // --- Worlds without end -----------------------------------------------------------------------
  // The five that have a name of old are always there; farther out another is
  // met every so often, told by its number alone.
  const corpo=id=>{const c=uni.corpo(id);if(c?.m?.n!=null)recheia(c.m);return c}
  let olhaLonge=0
  function maisMundos(dt){
    if((olhaLonge-=dt)>0)return;olhaLonge=1.5;const ate=Math.min(400,Math.ceil((nave.p.length()*1.75+7e7)/7.5e6));for(let n=0;n<ate;n++){if(uni.corpos.some(c=>c.m?.n===n))continue;const m=sorteado(n);if(a.fromArray(m.pos).distanceTo(nave.p)<4.6e7){const c=uni.junta(recheia(m));uni.assa(c,128,3);return}}
    // Far out there is one to a square of the sky (mundos.js): those of the squares round about.
    const [ix,iz]=quadraDe(nave.p.x,nave.p.z);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const n=naQuadra(ix+i,iz+j);if(n==null||uni.corpos.some(c=>c.m?.n===n))continue;const m=sorteado(n);if(a.fromArray(m.pos).distanceTo(nave.p)<5.4e7){const c=uni.junta(recheia(m));uni.assa(c,128,3);return}}
    // And one left far behind is let go, so that who goes on for ever does not carry them all.
    if(uni.corpos.length>16)for(const c of uni.corpos)if(c.m?.n!=null&&c!==dono&&!(destino&&!destino.e&&destino.id===c.id)&&c.centro.distanceTo(nave.p)>1.2e8){uni.larga(c);pertosEm=-9;return}
  }
  // Where the post of such a world stands: on flat dry land, in the light.
  function achaCentro(c){
    const m=c.m,r=dado(semente('centro'+m.n)),H=q=>c.altura(q.x,q.y,q.z),k=.012;let best=null,least=1e9
    for(let i=0;i<260;i++){a.set(r()*2-1,r()*2-1,r()*2-1).normalize();const luz=a.dot(uni.SOL);if(luz<.52||luz>.93)continue;const h=H(a);if(m.mar&&h<m.mar+.012)continue;let d=0;for(let j=0;j<6;j++){b.set(sin(j),cos(j*2.1),sin(j*1.3+1)).cross(a).normalize().multiplyScalar(k).add(a).normalize();const g=H(b);d=max(d,abs(g-h));if(m.mar&&g<m.mar)d+=.05}const s=d+(m.mar?max(0,h-m.mar-.05)*.5:0);if(s<least){least=s;best=a.toArray()}}
    return best??uni.SOL.toArray()
  }
  // --- From space to the sheet and back ------------------------------------------------------
  const centroDe=m=>{const c=m.centro?a.fromArray(m.centro).normalize():a.copy(uni.SOL).applyAxisAngle(b.set(.3,1,.2).normalize(),.75);return c.clone()}
  // Where a sheet is laid: on the place where people live, when it is anywhere
  // near; else on the nearest of a few spots that are always the same, so that
  // the land is found as it was left.
  // `perto`: for whoever comes down to walk. A body is drawn in the numbers of the sheet, and those run
  // out of decimals far from where it begins (it shakes and breaks up): the sheet begins close by then.
  const LONGE=7e3
  function ancoraDe(m,d,out=V(),perto=0){
    const c=centroDe(m);if(m.lugares?.length&&d.dot(c)>.80&&(!perto||acos(min(1,d.dot(c)))*perto<LONGE))return out.copy(c)
    if(perto){const k=max(abs(d.x),abs(d.y),abs(d.z)),s=perto/8e3,q=v=>abs(v)===k?Math.sign(v):Math.round(v/k*s)/s;return out.set(q(d.x),q(d.y),q(d.z)).normalize()}
    const x=abs(d.x),y=abs(d.y),z=abs(d.z),k=max(x,y,z),q=v=>Math.round(v/k*3)/3;return out.set(x===k?Math.sign(d.x):q(d.x),y===k&&x!==k?Math.sign(d.y):q(d.y),z===k&&x!==k&&y!==k?Math.sign(d.z):q(d.z)).normalize()
  }
  function paraCarta(c,perto=false){
    const m=c.m;if(m.n!=null&&!m.centro)m.centro=achaCentro(c);ancoraDe(m,V().copy(nave.p).sub(c.centro).normalize(),a,perto?c.R:0);C.poe(c.centro,c.R,a,0);const h=c.altura(a.x,a.y,a.z);C.agua=0
    casaC.poe(V(),c.R,centroDe(m),0);for(const x of voltas?.naves??[])x;voltas?.limpa();po.limpa();bolas.limpa();mis?.atual?.mundo!==m&&mis?.larga();if(gue?.perigo){const q=new T.Quaternion();C.entra(nave.p,b);C.giroEntra(b.x,b.z,q);gue.converte(p=>{C.entra(p,b);p.copy(b)},q)}
    const planos=vila.poe(m,C,l=>casaC.dir(l.x,l.z));terra.poe(c,C,{nivel:m.mar??h,lugares:planos,molda:m.molda??null});if(m.estacao){terra.grupo.visible=false;if(m.mal&&!gue.atual&&!mis?.atual)gue.comeca(MUNDOS.porto.missoes.find(x=>x.id==='forte'),{pula:2})}vila.assenta();if(pe)pe.mundo=m;pe?.jogo.motor.pesa(m.g);if(pe){pe.jogo.motor.g=23.5*(m.gBichos??m.g);pe.ctx.nivel.agua=-1e6}
    mato.poe(m,m.mato,{pula:(x,z,l)=>{for(const v of vila.lista)if(hypot(x-v.x,z-v.z)<v.r*(l.cela>60?1.25:.98))return true;return false}})
    // (Some worlds have their people high above the sea: what grows where is told from there.)
    const alem=m.mar?max(0,terra.altura(0,0)-40):0;mata.poe(m,m.floresta,vila.lista.map(v=>[v.x,v.z,v.l.livre??v.r*(v.l.mal?.92:1)]).concat(m.floresta?.menos??[]),alem);relva.poe(m,m.relva,alem);terra.comum.neve.value.set((m.neve?.[0]??0)+(m.neve?alem:0),(m.neve?.[1]??0)+(m.neve?alem:0));if(m.neve)terra.comum.neveC.value.copy(cor(m.neve[2]??0xffffff))
    vento.poe(m,(x,z)=>max(terra.chao(x,z),m.mar?0:-1e9));veic.poe(m);estacionou=!!m.estacao;fauna.poe(m,m.fauna,{ar:()=>vila.secos,fora:(x,z)=>vila.lista.some(v=>hypot(x-v.x,z-v.z)<v.r*(v.l.mal?1.2:.85))})
    C.entra(nave.p,b);C.giroEntra(b.x,b.z,q1);nave.v.applyQuaternion(q1);nave.q.premultiply(q1);qCam.premultiply(q1);nave.p.copy(b);modo='perto';fase='voo';dono=c;ambiente();terra.segue(nave.p,nave.p.y,true)
    if(ultimo!==c.id){ultimo=c.id;const novo=m.n!=null&&!guardado.mundos?.includes(c.id);painel.letreiro(m.nome,novo?'Planeta descoberto por você! +2 estrelas':m.frase??'',novo?4.4:3.6);if(novo){(guardado.mundos??=[]).push(c.id);guardado.estrelas+=2;guarda();som('descobre')}}
  }
  function paraEspaco(){nado.larga();mar.desliga();C.giroSai(nave.p.x,nave.p.z,q1);C.sai(nave.p,b);if(gue.perigo){const p=V();gue.converte(q=>{C.sai(q,p);q.copy(p)},q1.clone())}gue.desmonta();nave.v.applyQuaternion(q1);nave.q.premultiply(q1);qCam.premultiply(q1);nave.p.copy(b);modo='espaco';ultimo='';guardaTudo()}
  // The same spot of the same world, on a sheet that begins near it.
  function reancora(){
    const c=dono,alto=altDe(nave.p);if(mis?.atual)mis.larga()
    C.giroSai(nave.p.x,nave.p.z,q1);C.sai(nave.p,b);nave.v.applyQuaternion(q1);nave.q.premultiply(q1);qCam.premultiply(q1);nave.p.copy(b)
    paraCarta(c,true);nave.p.y=max(terra.chao(nave.p.x,nave.p.z),c.m.mar!=null?0:-1e9)+alto;altChao=alto;altura=nave.p.y;terra.segue(nave.p,alto,true)
  }
  async function povoadoPronto(){const v=vila.lista.find(v=>hypot(v.x-nave.p.x,v.z-nave.p.z)<v.r*1.6+220);if(!v)return;vila.passo(0,nave.p,null);for(let i=0;i<160&&!v.feito;i++)await new Promise(r=>setTimeout(r,25))}
  function guardaTudo(){terra.some();vila.limpa();mato.limpa();mata.limpa();relva.limpa();fauna.limpa();veic.limpa();voltas.limpa();vento.limpa();po.limpa();mis.larga()}
  // --- A place of the Earth that has a sheet of its own (`naTerra`: the desert) ----------------------
  // Up out of its dust they are over the Earth, where it lies on the globe (cidades.js, `mundo`): while its sky
  // is blue still, as that of the Earth is...
  const PORTAO=4300
  function praTerra(){
    const c=CIDADES.find(o=>o.mundo===dono.id)??CIDADES[0],x=clamp(nave.p.x,-6e4,6e4),z=clamp(nave.p.z,-6e4,6e4),alt=max(12600,nave.p.y);nado.larga();mar.desliga();gue.desmonta();modo='espaco';ultimo='';guardaTudo()
    uni.gira(c);uni.naCidade(c);const k=uni.cidadeEm(c.id),P=uni.P;nave.p.copy(k.dir).addScaledVector(k.x,x/RT).addScaledVector(k.z,z/RT).normalize().multiplyScalar(RT+alt);nave.q.premultiply(k.q);nave.v.applyQuaternion(k.q);qCam.premultiply(k.q)
    P.noite.value=P.tarde.value=0;P.zenite.value.set(.20,.30,.48,1);P.claro.value.set(1,1,1);P.escuro.value.set(.6,.73,.9);rumoT={c,preso:true,saiu:true};dono=uni.terra;altura=altChao=alt
  }
  // ...and down into it they are over its sheet, as they came, `m` metres up.
  function naAreia(k,m){
    const c=corpo(rumoT.c.mundo);a.copy(nave.p).normalize();const x=clamp(a.dot(k.x)*RT,-900,900),z=clamp(a.dot(k.z)*RT,-900,900),q=k.q.clone().invert(),Q=nave.q.clone().premultiply(q),v=nave.v.clone().applyQuaternion(q),o=qCam.clone().premultiply(q);rumoT=null
    casaC.poe(V(),c.R,centroDe(c.m),0);nave.p.copy(casaC.dir(0,0)).multiplyScalar(c.R+m).add(c.centro);paraCarta(c);nave.p.set(x,m,z);nave.q.copy(Q);qCam.copy(o);nave.rapido=min(nave.rapido,820);nave.v.copy(nave.rapido>1?v.setLength(max(1,min(v.length(),820))):v);altura=m;altChao=altDe(nave.p);terra.segue(nave.p,altChao,true)
  }


  // --- Down on the ground, and up again ---------------------------------------------------------
  const pisoEm=(x,z)=>max(terra.chao(x,z),dono.m.mar?0:-1e9),altDe=p=>dono.m.estacao?p.y<-5||hypot(p.x,p.z)>dono.m.raio+60?1e3:p.y:p.y-pisoEm(p.x,p.z),meio=()=>minha.tam.y*.5+.55
  // The nearest pad that is free, or some flat bit of ground ahead.
  const PAIRA=8.5
  function ondePousar(){
    let m=dono.m.estacao?900:170,p=null;for(const v of vila.lista)for(const q of v.pousos){if(q.quem)continue;const d=hypot(q.x-nave.p.x,q.z-nave.p.z)-(q.meu?40:0);if(d<m){m=d;p=q}}
    if(p)return {x:p.x,z:p.z,y:p.y,yaw:null,pad:p};if(dono.m.estacao)return null
    // The great one needs no ground: it stays over the water, held by its engines, and they go down from it.
    if(minha.qual==='capivara'&&dono.m.mar&&terra.chao(nave.p.x,nave.p.z)<-1.6)return {x:nave.p.x+nave.frente.x*18,z:nave.p.z+nave.frente.z*18,y:PAIRA,yaw:null,paira:true}
    a.copy(nave.frente).setY(0).normalize();let best=null,least=1e9
    for(let i=0;i<46;i++){const r=6+i*2.6,w=i*2.4,x=nave.p.x+a.x*22+cos(w)*r,z=nave.p.z+a.z*22+sin(w)*r,y=terra.chao(x,z);if(dono.m.mar&&y<.8)continue;let d=0;for(const [i,j] of [[5,0],[-5,0],[0,5],[0,-5]])d=max(d,abs(terra.chao(x+i,z+j)-y));if(vila.topo(x,z)>y+1.5)continue;const c=d*4+r*.12;if(c<least){least=c;best={x,z,y:max(y,terra.chao(x+2,z),terra.chao(x-2,z)),yaw:null}}}
    return least<34?best:null
  }
  function pousa(){if(modo!=='perto'||fase!=='voo'||escurece)return;if(!dono.m.estacao&&hypot(nave.p.x,nave.p.z)>LONGE&&!gue.brigando)return escuro_(async()=>{reancora();await povoadoPronto();pousaAqui()});pousaAqui()}
  function pousaAqui(){if(modo!=='perto'||fase!=='voo')return;const p=ondePousar();if(!p){painel.diz(dono.m.estacao?'Tá tudo ocupado! Espera uma nave sair.':dono.m.mar?'Aqui é só água. Procure uma ilha! (A Capivara consegue parar em cima.)':'Muito torto aqui. Procure um lugar plano!');som('alerta');return}
    alvoP=p;if(p.pad)p.pad.quem=minha;fase='desce';tf=0;p.yaw=atan2(-nave.frente.x,-nave.frente.z);som('bip');painel.diz(p.paira?'Parando em cima da água...':'Pousando... segura firme!',2)}
  function decola(){if(fase!=='chao')return;fase='sobe';tf=0;abalo=max(abalo,.5);som('liga');if(alvoP?.pad)alvoP.pad.quem=null;guardaNave(false);sente(true)}
  const chaoNave={away:null}
  function guardaNave(v){chaoNave.away?.();chaoNave.away=null;if(!v||!pe)return;const L=minha.L,s=pe.S.add({x:nave.p.x,z:nave.p.z,y:nave.p.y-meio(),w:minha.tam.x*.42,d:L*.86,h:minha.tam.y*.72,yaw:yawNave(),tag:'building',grip:true});chaoNave.away=s.away}
  const yawNave=()=>{const f=nave.frente;return atan2(-f.x,-f.z)}
  function manobra(dt){
    tf+=dt;const p=nave.p,v=nave.v,al=alvoP,cor=dono.m.poCor??0xd8d0c8
    if(fase==='desce'){
      const y=al.y+meio(),dx=al.x-p.x,dz=al.z-p.z,l=hypot(dx,dz),h=p.y-y,perto=passo(26,3,l),q=1-exp(-dt*2.8);a.set(dx,0,dz).multiplyScalar(min(1,85/(l||1))*1.35);const vy=l>9?clamp((max(16,l*.4)-h)*1.2,-34,18):-max(1.7,min(24,h*.95));v.x+=(a.x-v.x)*q;v.z+=(a.z-v.z)*q;v.y+=(vy-v.y)*(1-exp(-dt*3));p.addScaledVector(v,dt)
      nave.rapido=v.length();nave.vira*=exp(-dt*4);nave.sobe*=exp(-dt*4);nave.rola*=exp(-dt*4);nave.freio+=(1-nave.freio)*(1-exp(-dt*3));nave.turbo*=exp(-dt*3);e1.set(-.04-.10*(1-perto)*min(1,l/40),al.yaw,0);nave.q.slerp(q1.setFromEuler(e1),1-exp(-dt*2.2))
      const g=passo(11,1.5,h);abalo=max(abalo,.20+.34*g);if(h<10&&!leve){if((dt*30|0)||Math.random()<dt*34)po.roda(b.set(p.x,al.y+.25,p.z),2,8+7*g,2.4,1.3,cor,.5)}else if(h<10&&Math.random()<dt*8)po.roda(b.set(p.x,al.y+.25,p.z),1,8,2.6,1.2,cor,.5)
      if(p.y<y+.06){p.set(al.x,y,al.z);v.set(0,0,0);nave.rapido=0;fase='chao';abalo=1.15;som('pousou');sente(true);po.roda(b.set(p.x,al.y+.2,p.z),leve?6:16,13,3,1.6,cor,.6);if(!al.doca)guardaNave(true);if(!guardado.visitou.includes(dono.id)){guardado.visitou.push(dono.id);guarda()}}
    }else if(fase==='sobe'){
      const dura=alvoP?.doca?3.9:2.1,k=min(1,tf/dura),y=(alvoP?.y??pisoEm(p.x,p.z));v.set(0,min(17,2+tf*tf*7),0);p.addScaledVector(v,dt);abalo=max(abalo,.62*(1-k*.5));if(p.y-y<12&&Math.random()<dt*(leve?8:36))po.roda(b.set(p.x,y+.25,p.z),2,14,2.6,1.4,cor,.6)
      e1.setFromQuaternion(nave.q);e1.x=.16*k;e1.z=0;nave.q.slerp(q1.setFromEuler(e1),1-exp(-dt*2));if(k>=1){fase='voo';nave.rapido=30;v.copy(nave.frente).multiplyScalar(26).setY(v.y);alvoP=null}
    }else{v.set(0,0,0);nave.rapido=0;nave.turbo*=exp(-dt*4);nave.vira+=(0-nave.vira)*(1-exp(-dt*5));nave.sobe*=exp(-dt*5);nave.empurra*=exp(-dt*5);if(al?.paira){p.y=al.y+meio()+.22*sin(t*.9);if(Math.random()<dt*(leve?5:16)){const w=Math.random()*6.28,r=8+20*Math.random();po.solta(b.set(p.x+cos(w)*r,.4,p.z+sin(w)*r),V(cos(w)*5,2.2,sin(w)*5),1.5,.9,0xf2fbff,{peso:4})}}e1.setFromQuaternion(nave.q);e1.x=e1.z=0;nave.q.slerp(q1.setFromEuler(e1),1-exp(-dt*3))}
  }

  // --- On foot -----------------------------------------------------------------------------------
  // Beside the ship, on whichever side there is room.
  // Somebody that swims comes about as high as they are.
  const chamaMar=(k,x,z,o={})=>{const y=pe.jogo.motor.position.y;return pe.chama(k,x,z,{...(TIPOS[k]?.voa&&{y:clamp(y-1+4*Math.random(),terra.chao(x,z)+1,-4)}),...o})}
  function desembarca({x=null,z=null,yaw=null,y:alto_=null}={}){
    const g=pe.jogo,m=dono.m,w=yawNave();let px=x,pz=z,lado=w
    if(px==null){for(const [s,f] of [[-1,-.24],[1,-.24],[-1,.1],[1,.1],[0,-.8]]){a.set(s*(minha.tam.x*.27+1.5),0,f*minha.L).applyAxisAngle(Y,w);px=nave.p.x+a.x;pz=nave.p.z+a.z;const y=terra.chao(px,pz);if(!dono.m.mar||y>.2){lado=atan2(a.x,a.z);break}}}
    // On whatever there is to stand on, no higher than the ship itself does.
    pe.ctx.nivel.agua=-1e6;const de=x==null?nave.p.y-meio()+1.4:terra.chao(px,pz)+3,rumo=yaw??(px===x?w:lado+.55);g.motor.geo.update(0,{x:px,y:de,z:pz});const y=alto_??g.motor.below(px,de,pz,9)?.y??terra.chao(px,pz)
    g.reset({position:[px,y+.05,pz],heading:rumo+PI,view:{yaw:rumo,pitch:.14,zoom:6}});g.actor.root.visible=true;modo='pe';sobra=0;painel.modo('pe');painel.arma(veste.arma);cab.chama.value=0;veste.onde=m.fundo?'mar':m.dunas?'areia':'';veste.ligado=true;tanque=1;saque=0
  }
  // Over the edge of what hangs in space: a beam has them, and puts them back.
  function caiuFora(){som('teleporte');escuro_(()=>{const v=vila.lista[0],q=v?.tele??v?.pousos[0]??{x:0,z:30};pe.jogo.motor.velocity.set(0,0,0);desembarca({x:q.x+2.6,z:q.z+2.2,yaw:PI*.75});painel.diz('O raio do porto te puxou de volta. Ufa!',2.6)})}
  // Back into the great ship, where it was left standing: straight to its wheel.
  async function voltaGrande(){nado.larga();pe.limpa();pe.jogo.actor.root.visible=false;modo='perto';fase='chao';som('entra');await bor.entra();bor.senta('piloto')}
  function embarca(){nado.larga();pe.limpa();pe.jogo.actor.root.visible=false;modo='perto';fase='chao';painel.modo('nave');qCam.copy(nave.q);som('entra')}
  // Still about: the fight lets go of those who are left too far behind.
  const presente=f=>pe.luta.alive(f)&&pe.luta.foes.includes(f)
  // The pack: held down in the air, the jump goes on for as long as there is something in the tank.
  function voaJato(dt,i){
    const g=pe.jogo,m=g.motor,v=m.velocity,A=m.action,ar=(A.mode==='air'||A.mode==='jump')&&!A.wall&&!m.voo?.on&&!m.trilho;noAr=ar?noAr+dt:0
    const sobe=ar&&noAr>.20&&i.jump&&tanque>0;if(sobe){
      tanque=max(0,tanque-dt/3.4);const yaw=g.lens.yaw,fx=-sin(yaw),fz=-cos(yaw),x=(i.x||0),y=(i.y||0),k=20*dt;v.y+=(motor_g()+19)*dt;if(v.y>9.5)v.y+=(9.5-v.y)*(1-exp(-dt*5));v.x+=(fx*y-fz*x)*k;v.z+=(fz*y+fx*x)*k;const h=hypot(v.x,v.z);if(h>15){v.x*=15/h;v.z*=15/h}
      if(!leve&&Math.random()<dt*22&&m.position.y-terra.chao(m.position.x,m.position.z)<7)for(const q of veste.tubos())po.solta(q,V((Math.random()-.5)*3,-6,(Math.random()-.5)*3),.9,.7,dono.m.poCor??0xd0d0d8)
    }else tanque=min(1,tanque+dt*(ar?.10:1.25))
    jato+=((sobe?1:0)-jato)*(1-exp(-dt*12));painel.jato(tanque)
  }
  const motor_g=()=>pe.jogo.motor.g??23.5
  // Whoever is nearest the middle of the view, or where the view looks (`mira`).
  function procuraAlvo(de,v){
    // (In the water the view is not the one of the game, which has its own by now.)
    const m=pe.jogo.motor,c=nado.on?nado.vista:pe.camera.position;if(nado.on)a.copy(nado.vista.d);else pe.camera.getWorldDirection(a);let alvo=null,least=.90;for(const f of pe.luta.foes){if(!pe.luta.alive(f))continue;b.copy(f.p);b.y+=.9*f.size;b.sub(c);const d=b.length();if(d>80)continue;const k=b.dot(a)/d-(d*.0012);if(k>least&&!m.geo.occluded(c,b.add(c))){least=k;alvo=f}}
    if(alvo)mira.copy(alvo.p).setY(alvo.p.y+.95*alvo.size).addScaledVector(alvo.v,min(.5,alvo.p.distanceTo(de)/v)*.8);else{const s=terra.raio(c,b.copy(c).addScaledVector(a,90),.05);mira.copy(c).addScaledVector(a,90*s)}return alvo
  }
  // From a car, or from a robot.
  function dispara(de,o){const sub=!!o.D.sub,agua=o.id==='brasa',v=sub?44:agua?62:84,alvo=procuraAlvo(de,v);a.copy(mira).sub(de);if(a.lengthSq()<1)a.set(sin(o.yaw),0,cos(o.yaw));a.normalize();if(!alvo&&!o.robo&&a.x*sin(o.yaw)+a.z*cos(o.yaw)<.2)a.set(sin(o.yaw),.02,cos(o.yaw));bolas.solta(de,a.multiplyScalar(v),{t:1.6,cor:o.M.D.cor,larg:sub?.30:agua?.20:.12,longo:sub?1.1:agua?1.2:2.2,dano:sub?3.4:1.6,raio:sub?1:.6,de:sub?{estoura:3}:{},alvo});po.solta(de,V(0,0,0),.4,.08,o.M.D.cor,{brasa:true});som(sub?'torpedo':agua?'bolha':'laser');o.M.E.mira=clamp(atan2(sin(atan2(a.x,a.z)-o.yaw),cos(atan2(a.x,a.z)-o.yaw)),-1.4,1.4)}
  // The gun.
  function atiraPe(dt){
    const g=pe.jogo,m=g.motor,arma=veste.arma;gatilho-=dt;saque-=dt;for(let n=painel.troca;n>0;n--){const L_=ARMAS.filter(x=>meu('arma',x.id));if(L_.length<2){painel.diz('Só tem essa arma. As outras ficam na loja!',2);break}veste.escolhe({arma:L_[(L_.indexOf(veste.arma)+1)%L_.length].id});painel.arma(veste.arma);painel.diz(veste.arma.nome+': '+veste.arma.frase,1.6);saque=max(saque,1.4)}
    if(painel.tiro&&!document.querySelector('.fala')){
      saque=1.1;const alvo=procuraAlvo(m.position,arma.v)
      gesto.aim.copy(mira).sub(m.position);gesto.aim.y-=1.1*(g.actor.tall??1);if(m.action.mode==='ground'&&m.runSpeed<3)m.yaw=atan2(gesto.aim.x,gesto.aim.z);gesto.aim.normalize()
      if(gatilho<=0){gatilho=arma.ritmo;const de=veste.bocal();if(de){a.copy(mira).sub(de);if(a.lengthSq()<1)a.copy(gesto.aim);a.normalize();bolas.solta(de,a.multiplyScalar(arma.v),{t:2.2,cor:arma.cor,larg:arma.larg,longo:arma.longo,dano:arma.dano,raio:arma.raio,de:arma,alvo});po.solta(de,V(0,0,0),.22,.08,arma.cor,{brasa:true});som(arma.id==='bolhao'?'bolha':'laser')}}
    }
    veste.armado=saque>0;pe.ctx.gesto=saque>.35?gesto:null
  }
  function andaPe(dt){
    const g=pe.jogo,b60=1/60;sobra=min(sobra+dt,.12);let n=floor(sobra/b60+1e-6);sobra-=n*b60;const quantos=n
    for(;n>0;n--){const i=ui.read?.()??{x:0,y:0},l=ui.look?.(b60)??{dx:0,dy:0};l.span=n;if(!parado){molha(i);g.step(i,l);if(nado.on)atiraPe(b60);else if(veic.dentro){pe.ctx.gesto=veic.pose;veic.pose.t+=b60;veic.pose.aim.set(sin(g.motor.yaw),0,cos(g.motor.yaw))}else{voaJato(b60,i);atiraPe(b60)}}}
    if(quantos){for(const f of pe.tiques)f?.(g.t,quantos*b60,pe.camera,g.motor.position);g.render(quantos*b60,!!ui.hide);veste.passo(quantos*b60,g.actor,jato)}
    const p=g.motor.position,noMar=dono.m.fundo;altura=pe.camera.position.y;altChao=dono.m.estacao?max(0,altura):altura-terra.chao(pe.camera.position.x,pe.camera.position.z);if(dono.m.estacao&&p.y<-36&&!escurece)caiuFora();ambiente(p);if((acendeu-=dt)<0){acendeu=.2;vila.acende(p)}ilumina(p);chega(p);if(noMar)painel.fundo(nado.on||veic.dentro?-p.y:null);if(leve)u.pe.value.set(p.x,p.y,p.z,.5)
    // Those who lie in wait.
    for(const v of vila.lista)for(const q of v.guarda){
      const d=hypot(p.x-q.x,p.z-q.z,noMar?(p.y-q.y)*.8:0);q.vivos=q.vivos.filter(f=>{if(f.mode!=='gone'&&pe.luta.foes.includes(f))return true;if(f.hp<=0&&q.ninho)q.quebrados=(q.quebrados??0)+1;return false});if(q.feita&&!q.vivos.length){q.espera-=dt;if(d>150||q.espera<=0&&d>q.perto*1.4){q.feita=false;if(q.ninho)q.quebrados=0}}
      if(d>170&&q.vivos.length){for(const f of q.vivos){f.mode='gone';f.hp=max(1,f.hp)}q.vivos=[];q.feita=false}
      if(!q.feita&&d<q.perto&&mis.atual?.p?.tipo!=='limpa'){q.feita=true;q.espera=80;let i=0;for(const [k,n] of Object.entries(q.quem))for(let j=0;j<(q.fixos?q.fixos.length:n);j++){const w=i++*2.4,r=q.fixos?0:q.raio*(.4+.5*Math.random()),[fx,fz]=q.fixos?q.fixos[j]:[sin(w)*r,cos(w)*r];q.vivos.push(pe.chama(k,q.x+fx,q.z+fz,{ninhada:leve?4:6}))}som('alerta')}
    }
    descobre(dt,p);
    if(obras?.on){if(veic.dentro||nado.on)obras.sai();else{obras.passo(p,g.lens.yaw);painel.modo('pe');painel.podem([]);return}}
    estaciona(p);for(let n=painel.buzina;n>0;n--)if(veic.atual)som(veic.atual.M.D.buzina);for(let n=painel.chama;n>0;n--)garagem()
    if(!veic.dentro)painel.modo(nado.on?'nado':'pe');if(veic.dentro){const o=veic.atual,quer=o.robo?'robo':o.D.sub?'sub':'carro';painel.modo(quer);painel.podem(document.querySelector('.fala')||painel.aberto||veic.trocando?[]:[...(o.D.robo?[{texto:o.robo?o.D.sub?'Virar submarino':'Virar carro':'Virar robô',curto:o.robo?o.D.sub?'Sub':'Carro':'Robô',papel:'vira',icone:o.robo?o.D.sub?'mergulho':'carro':'robo',vai(){if(o.robo&&!veic.cabeSub(o)){painel.diz('Submarino só na água funda!',2);som('alerta');return}const r=veic.transforma(o);if(r)painel.letreiro(o.D.nome,'Modo robô!',1.6)}}]:[]),{texto:'Sair',papel:'sai',icone:'crianca',vai:desce_}]);return}
    // What can be done from here.
    const carro=veic.perto(p),l=[],perto=!noMar&&hypot(p.x-nave.p.x,p.z-nave.p.z)<minha.L*.62+3.2&&(alvoP?.paira?p.y>-7:abs(p.y-(nave.p.y-meio()))<9);let falar=null
    for(const v of vila.lista){for(const q of v.gente)if(!q.fora&&hypot(p.x-q.x,p.z-q.z)<2.9&&abs(p.y-q.y)<3)falar=q;if(v.tele&&hypot(p.x-v.tele.x,p.z-v.tele.z)<2.3&&abs(p.y-v.tele.y)<3)l.push({texto:'Teleporte',icone:'portal',vai:teleporta})}
    if(falar)l.push({texto:'Falar com '+falar.nome,icone:'radio',vai:()=>conversa(falar)});if(dono.id==='porto'&&bor.naDoca()&&!l.length&&hypot(p.x,p.z+124)<4.2)l.push({texto:'Entrar na Capivara',icone:'nave',vai:gangway});if(carro&&!l.length)l.push({texto:'Entrar no '+carro.D.nome,icone:carro.D.icone,vai:()=>dirige(carro)});if(perto&&l.length<2)l.push({texto:alvoP?.paira?'Subir na Capivara':'Entrar na nave',icone:'nave',vai:()=>escuro_(bor?.estacionada?voltaGrande:embarca)})
    if(l.length<2&&!pe.luta.state.fighting&&!mis.atual)l.push(...(obras?.acoes(p)??[]).slice(0,2-l.length));
    if(!l.length&&!pe.luta.state.fighting){const q=fauna.perto(p,13,E=>E.modo!=='ar'&&E.modo!=='mar'&&E.medo>=0);if(q&&(q.E.medo<=0||q.B.manso>0)&&q.d<2.3+(q.E.larg??0)*q.o.k){if(q.o.feliz<=0)l.push({texto:'Fazer carinho',icone:'coracao',vai:()=>afaga(q)})}else if(q&&q.B.manso<=0)l.push({texto:'Dar um petisco',icone:'pizza',vai:()=>petisco(q)})}
    painel.podem(document.querySelector('.fala')||painel.aberto?[]:l)
  }
  // --- In the water ------------------------------------------------------------------------------------
  // At the top of it the game's own way of swimming will do; down there is
  // another (nado.js), and in the air of a dome they walk.
  function molha(i){
    if(!dono.m.mar||veic.dentro||nado.on)return;const m=pe.jogo.motor,p=m.position,N=pe.ctx.nivel,s=p.y<-1?nado.seco(p.x,p.y+.8,p.z,.3):null,raso=terra.chao(p.x,p.z),nada=m.action.mode==='swim'
    // In the shallows they wade; where it is over their heads they float.
    N.agua=!s&&raso<(nada?-.9:-1.25)?0:-1e6;if(!s&&(p.y<-2.4||nada&&i.dive&&raso<-2.2))nado.entra()
  }
  // Up at the top of the sea of the Earth there is the city they came from.
  let avisou=-9;function aoTopo(){
    if(!dono.m.fundo)return false;if(escurece)return true;if(casa?.mar)escuro_(()=>casa.mar());else if(t-avisou>4){avisou=t;painel.diz('Lá em cima é a cidade. Ainda tem muito mar aqui embaixo!')}return true
  }
  // Told of where they are, the first time and whenever they come back to it.
  let aqui=null;function chega(p){
    if(!dono.m.fundo)return;for(const v of vila.lista){const d=hypot(v.x-p.x,v.y-p.y,v.z-p.z);if(aqui===v){if(d>v.r*1.7)aqui=null;continue}if(aqui||!v.feito||d>v.r*.95||!v.l.frase)continue
      aqui=v;const ja=(guardado.lugares??=[]).includes(v.l.id);painel.letreiro(v.l.nome,v.l.frase+(ja?'':' · +2 estrelas'),ja?2.4:4.2);if(!ja){guardado.lugares.push(v.l.id);guardado.estrelas+=2;guarda();som('descobre')}}
  }
  // --- At the wheel ------------------------------------------------------------------------------------
  let estacionou=false,jaVi=false,acendeu=0
  // What they carry in the dark: a lamp that lights the way before them.
  const farol=V();function ilumina(p){
    const s=veic.atual?.D.sub?veic.atual:null,k=nado.on||s?passo(14,60,-p.y):0,L=u.lampada.value[3];if(k<=0)return
    if(s)farol.set(sin(s.yaw)*cos(s.pitch),-sin(s.pitch),cos(s.yaw)*cos(s.pitch)).multiplyScalar(9).add(s.p);else farol.copy(nado.vista.d).multiplyScalar(5).add(nado.c);const r=s?21:13;L.set(farol.x,farol.y,farol.z,1/(r*r));u.lampadaCor.value[3].set(1.05,.98,.80).multiplyScalar(k*(s?1.25:.85))
  }
  function dirige(o){nado.larga();veic.entra(o);veste.armado=false;painel.jato(1);painel.modo(o.robo?'robo':o.D.sub?'sub':'carro');if(!jaVi){jaVi=true;painel.letreiro(o.D.nome,o.D.frase,2.8)}}
  function desce_(){pe.ctx.nivel.agua=-1e6;veic.sai();if(dono.m.mar&&pe.jogo.motor.position.y<-1.2)nado.entra();pe.ctx.gesto=null;painel.modo('pe')}
  // They stand by the pads of wherever people live, the launch by the water.
  function estaciona(){
    if(estacionou)return;if(dono.m.fundo){const v=vila.lista.find(v=>v.pontos?.doca);if(v){estacionou=true;const q=v.pontos.doca;veic.deixa('boto',q.x,q.z,PI,q.y);const c=veic.vagaNoMar({x:q.x,y:q.y,z:q.z},0);if(c)veic.deixa('pirarucu',c.x,c.z,PI*.8,c.y)}return}const v=vila.lista.find(v=>v.l.x===0&&v.l.z===0&&v.feito);if(!v||!v.pousos.length)return;estacionou=true;const P=v.pousos.find(q=>q.meu)??v.pousos[0];let k=0
    if(v.pontos?.bugue){const q=v.pontos.bugue;veic.deixa('calango',q.x,q.z,q.yaw??0)}
    for(const id of ['brasa','canarinho']){const s=k++?1:-1,c=veic.vaga(P.x+s*15,P.z+13,{de:0,ate:26,folga:3.4});if(c)veic.deixa(id,c.x,c.z,atan2(v.x-c.x,v.z-c.z)+s*.5)}
    if(dono.m.mar){const q=v.pontos?.pier??{x:v.x,z:v.z},c=veic.vaga(q.x,q.z,{de:4,ate:150,mar:true,folga:3});if(c)veic.deixa('lambari',c.x,c.z,atan2(c.x-v.x,c.z-v.z))}
  }
  // Called from wherever they are: down it comes, by them.
  function garagem(){
    if(dono.m.estacao){painel.diz('Aqui em cima é só a pé!',1.8);som('alerta');return}const p=pe.jogo.motor.position,w=pe.jogo.lens.yaw;parado=true;painel.menu('Garagem','Qual você quer aqui?',[...Object.entries(VEICULOS).filter(([id,d])=>meu('veiculo',id)&&(d.sub?dono.m.mar:!dono.m.fundo&&(!d.mar||dono.m.mar))).map(([id,d])=>({texto:d.nome,sub:d.frase,icone:d.icone,vai:()=>chamaVeiculo(id)})),{texto:'Agora não',claro:true,icone:'voltar'}],()=>{parado=false})
  }
  function chamaVeiculo(id){
      const d=VEICULOS[id],nao=t=>{painel.diz(t,2.4);som('alerta')};if(!on||!d)return;if(modo!=='pe'||bor?.on)return nao('Pouse e saia da nave pra chamar!');if(dono.m.estacao)return nao('Aqui em cima é só a pé!');if(veic.dentro)return nao('Saia desse primeiro!');if(d.sub?!dono.m.mar:dono.m.fundo||d.mar&&!dono.m.mar)return nao(d.sub||d.mar?'Esse só anda onde tem mar!':'Carro não anda no fundo do mar!')
      const p=pe.jogo.motor.position,w=pe.jogo.lens.yaw
      if(d.sub){const c=veic.vagaNoMar(p,w+PI);if(!c||nado.seco(p.x,p.y+1,p.z)){painel.diz(c?'Saia da bolha pra chamar o '+d.nome+'!':'Aqui é raso. Vá mais pro fundo!');som('alerta');return}veic.chama(id,c,w+PI/2);painel.diz('Lá vem o '+d.nome+'!',2);return}
      const c=veic.vaga(p.x,p.z,{de:d.mar?5:8,ate:d.mar?90:30,mar:!!d.mar,yaw:w+PI,folga:3});if(!c){painel.diz(d.mar?'Chega mais perto da água!':'Aqui não cabe. Vá pra um lugar aberto!');som('alerta');return}veic.chama(id,c,w+PI/2);painel.diz('Olha pra cima: lá vem '+d.nome+'!',2)
  }
  // --- The animals -----------------------------------------------------------------------------------
  // Stroked, one jumps for joy; given something to eat, all of its herd are friends for a while.
  function afaga({E,o}){fauna.alegra(o);som('carinho');pe.luta.mundo.pop(a.set(o.x,o.y+1.1*o.k,o.z),['♥','♥ ♥','AWN!','HEHE!'][floor(Math.random()*4)]);const m=pe.jogo.motor;m.yaw=atan2(o.x-m.position.x,o.z-m.position.z);guardado.carinhos=(guardado.carinhos??0)+1;guarda();if(guardado.carinhos===10){guardado.estrelas+=3;guarda();painel.letreiro('Amigo dos bichos','10 carinhos · +3 estrelas',3.4);som('descobre')}void E}
  function petisco({B,o}){fauna.amansa(B,120);som('pega');po.solta(a.set(o.x,o.y+.9*o.k,o.z),V(0,1,0),.8,.6,0xffd23f,{brasa:true});painel.diz('Oba! Agora eles são seus amigos.',2.2)}
  // Each kind is entered in the album the first time it is seen from near.
  let espia=0;function descobre(dt,p){
    if((espia-=dt)>0)return;espia=.4;const m=dono.m,ja=(guardado.bichos??={})[m.id]??=[]
    const q=fauna.perto(p,240,(E,o)=>!ja.includes(E.b)&&(E.modo!=='mar'||o.ato==='salta'));if(!q||q.d>(q.E.vista??(q.E.modo==='cardume'?16:q.E.modo==='ar'?q.E.b==='borboleta'?12:62:q.E.b==='baleia'?210:q.E.b==='pernalta'?80:15)))return
    a.set(q.o.x,q.o.y+1,q.o.z).project(pe.camera);if(abs(a.x)>1.05||abs(a.y)>1.1||a.z>1&&!reverso)return
    ja.push(q.E.b);guardado.estrelas++;guarda();conta.fez('bicho:'+q.E.b);som('descobre');painel.letreiro(q.E.nome,'Bicho novo no álbum! '+ja.length+' de '+m.fauna.length+' · '+m.nome,3.6)
  }
  const bichosVistos=()=>Object.values(guardado.bichos??{}).reduce((n,l)=>n+l.length,0)
  function album(){
    parado=true;const l=[];for(const id of ['deserto','atlantida','lua','fuzue','mil','poeirao','picole',...(guardado.mundos??[])]){const c=corpo(id);if(!c?.m.fauna)continue;const ja=guardado.bichos?.[id]??[];for(const f of c.m.fauna){const E=ESPECIES[f.b],ok=ja.includes(f.b);l.push({texto:ok?f.nome??E.nome:'???',sub:c.m.nome,icone:ok?'gato':'cadeado',apagado:!ok})}}
    painel.menu('Álbum de bichos',bichosVistos()+' de '+l.length+' encontrados',[{texto:'Fechar',claro:true,icone:'voltar'},...l],()=>{parado=false})
  }
  // --- Somebody joins them -----------------------------------------------------------------------------
  // A cadet who has been brought home, or found, can be played from then on: told once all has been said.
  let chegada=null
  function liberou(id){
    cad?.entrou(id);if(!liberta(id))return;const p=pessoa(id)
    setTimeout(function espera(){if(!on)return;if(document.querySelector('.fala')||painel.aberto||escurece)return void setTimeout(espera,500);som('descobre');(chegada??=chegou({act:{hero:x=>vira(x)}})).mostra(p,22)},4200)
  }
  // And at once, if they like, wherever they stand or fly.
  async function vira(id){
    if(!casa?.vira||!on)return;if(bor?.on)return void painel.diz('Volte pro porto pra trocar de herói!',2.8);const mesmo=id===quem?.id,nome=pessoa(id)?.name??'';if(!mesmo)painel.diz('Lá vem '+nome+'...',2)
    const q=await casa.vira(id).catch(e=>{console.warn('Troca',e);return null});if(!q||!on||bor?.on)return
    escuro_(()=>{const era=minha,aPe=modo==='pe';eu.troca(q);tripulante.outro=q.outro??tripulante.outro;for(const v of vila.lista)for(const p of v.pousos)if(p.quem===era)p.quem=minha;pe.jogo.actor.root.visible=aPe;som('transforma');if(!mesmo)painel.letreiro(nome,'Agora é você!',2.4);if(tri?.on)tri.renova()})
  }
  // --- Talk, ways home, and the pause ---------------------------------------------------------------
  // Who asks for what: nobody is asked to go and fetch himself.
  const pede=(x,g)=>(x.com===g.quem||x.ou===g.quem)&&x.libera!==quem?.id
  function conversa(q){
    if(q.loja&&casa?.loja&&!mis.atual&&!gue.atual){const l=(dono.m.missoes??[]).filter(x=>pede(x,q)),feitas=guardado.feitas[dono.m.id]??{};som('radio');return painel.menu(q.nome,q.falas[floor(Math.random()*q.falas.length)],[{texto:'Ver a loja',sub:q.vende??'Só o que você ainda não tem',icone:'loja',vai:()=>{if(lojaMarcada===q)lojaMarcada=null;casa.loja(null,q.loja)}},...l.map(x=>({texto:x.nome,sub:x.conta+(feitas[x.id]?' (já fez, pode repetir)':''),icone:feitas[x.id]?'certo':x.icone,vai:()=>fala(q.nome,x.falas,{colour:'#2f6fe0',then:Object.assign([{label:'Bora!',act:()=>comeca(x,q)},{label:'Agora não'}],{text:x.conta})})})),{texto:'Tchau!',claro:true,icone:'voltar'}])}
    const m=dono.m,lista=(m.missoes??[]).filter(x=>pede(x,q));som('radio')
    const ja_=mis.atual??gue.atual;if(!lista.length||ja_)return void fala(q.nome,ja_&&lista.length?['Você já tá numa missão: '+ja_.m.nome+'!']:q.falas,{colour:'#2f6fe0'})
    const feitas=guardado.feitas[m.id]??{};painel.menu(q.nome,q.falas[floor(Math.random()*q.falas.length)],[...lista.map(x=>({texto:x.nome,sub:x.conta+(feitas[x.id]?' (já fez, pode repetir)':''),icone:feitas[x.id]?'certo':x.icone,vai:()=>fala(q.nome,x.falas,{colour:'#2f6fe0',then:Object.assign([{label:'Bora!',act:()=>comeca(x,q)},{label:'Agora não'}],{text:x.conta})})})),{texto:'Tchau!',claro:true,icone:'voltar'}])
  }
  function comeca(x,q,o={}){if(x.espaco){mis.larga();return gue.comeca(x,{nome:q?.nome,mundo:dono.id})}gue.atual&&!o.calado&&gue.larga();mis.comeca(x,dono.m,{...o,chao:dono.m.estacao?()=>0:(a,b)=>max(terra.chao(a,b),dono.m.mar&&!dono.m.fundo?0:-1e9),nome:q?.nome,
    // Nothing to be gathered is left inside of a wall: it goes up over it.
    livre(x,y,z){let topo=y;pe.S.query(x-.9,z-.9,x+.9,z+.9,c=>{for(const s of c)if(s.maxX>x-.9&&s.minX<x+.9&&s.maxZ>z-.9&&s.minZ<z+.9&&s.maxY>topo-1.4)topo=max(topo,s.maxY+1.5)});return topo}})}
  // Back to the Earth: to the very spot they left the city from, if this is a place of the same Earth.
  const praCasa=()=>(dono?.m?.naTerra||dono?.m?.noCeu)&&casa.mar?casa.mar(dono.id):casa.volta()
  function teleporta(){
    const vai=f=>{som('teleporte');escuro_(()=>{bor?.desliga();return f()})};const minhas=['terra','mar'].map(l=>[l,base.de(l)]).filter(([,b])=>b&&corpo(b.m));const ids=['porto','ninho','deserto','atlantida','lua','fuzue','mil','poeirao','picole',...guardado.visitou.filter(i=>/^n/.test(i))].filter((x,i,l)=>l.indexOf(x)===i);som('toque')
    painel.menu('Teleporte','Pra onde a gente vai?',[...(casa?[{texto:casa.nome,sub:dono?.m?.naTerra||dono?.m?.noCeu?'De volta pra cidade':'De volta pra Terra',icone:'casa',vai:()=>vai(praCasa)}]:[]),...minhas.map(([l,b])=>({texto:'Minha base'+(l==='mar'?' no fundo do mar':''),sub:corpo(b.m).m.nome,icone:'casa',vai:()=>vai(()=>aoLugar(b.m,'minhabase',{pe:true}))})),...ids.filter(i=>(i!==dono.id||bor?.on)&&corpo(i)?.m.lugares?.some(l=>l.casa||l.x===0&&l.z===0)).map(i=>{const m=corpo(i).m,ok=guardado.visitou.includes(i)||m.naTerra||m.noCeu;return {texto:m.nome,sub:ok?m.frase??'':m.estacao?'Vá de nave na primeira vez: fica pertinho da Terra':m.fundo?'Mergulhe no mar da cidade na primeira vez':'Vá de nave na primeira vez',icone:ok?m.fundo?'mergulho':m.naTerra?'cacto':'planeta':'cadeado',apagado:!ok,vai:()=>vai(()=>aoLugar(i,null,{pe:true}))}}),{texto:'Ficar aqui',claro:true,icone:'voltar'}])
  }
  // What there is to do here, and who asks for it.
  function daqui_(){
    const m=dono?.m,l=modo==='espaco'||!m?MUNDOS.porto.missoes:m.missoes??[],ali=modo==='espaco'||!m?MUNDOS.porto:m,feitas=guardado.feitas[ali.id]??{},quem_=id=>vila.lista.flatMap(v=>v.gente).find(g=>g.quem===id)?.nome
    parado=true;painel.menu('Missões · '+ali.nome,l.length?modo==='espaco'?'Pouse lá e fale com quem pede.':'Fale com quem pede pra começar.':'Aqui ninguém pediu nada ainda.',[...l.map(x=>({texto:x.nome,sub:x.conta+(quem_(x.com)?' · '+quem_(x.com):''),icone:feitas[x.id]?'certo':x.icone,vai(){}})),{texto:'Fechar',claro:true,icone:'voltar'}],()=>{parado=false})
  }
  // The way to the nearest shop: marked, if it is on this world.
  function ondeCompra(){
    const aqui=modo!=='espaco'&&dono?.m?lojasDaqui():[]
    if(aqui.length){const p=modo==='pe'?pe.jogo.motor.position:nave.p,q=aqui.sort((a,b)=>hypot(a.x-p.x,a.z-p.z)-hypot(b.x-p.x,b.z-p.z))[0];lojaMarcada=q;painel.diz(q.nomeLoja+' marcada! Siga a marca da loja.',2.8);som('bip');return}
    painel.diz('As lojas ficam nos povoados dos planetas e no Porto Estrela.',3.4)
  }
  let lojaMarcada=null
  const lojasDaqui=()=>(vila?.lista??[]).flatMap(v=>v.gente).filter(g=>g.loja&&!g.fora)
  function pausa(){
    if(painel.aberto)return painel.fechaMenu();parado=true
    // The same menu as in the cities (game/ui/menu.js): what its buttons do out here, and what there is besides.
    const dpois=f=>()=>setTimeout(f,0),fora=bor?.on?bor.fora:vista!=='dentro',solo=modo==='pe'&&!bor?.on,vaiPra=id=>()=>{if(dono?.id===id&&modo!=='espaco')return painel.diz('Você já tá aqui!',1.8);som('teleporte');escuro_(()=>{bor?.desliga();return aoLugar(id,null,{pe:true})})}
    painel.pausa({nao:['dois','mascara','musicas','ceu','chuva','robos','ajustes','imagem',...bor?.on?['elenco','roupa','naves']:[],...tri?.visita?['mar','ninho','deserto','nave']:[]],
      faz:{mapa:dpois(mapa),missoes:dpois(daqui_),nave:()=>modo==='pe'?painel.diz('A sua nave tá no pouso: siga a marca dela!',2.6):painel.diz('Você já tá na nave!',1.8),capivara:casa?.capivara??(()=>{som('teleporte');escuro_(()=>eu.aBordo())}),lojas:dpois(ondeCompra),mar:vaiPra('atlantida'),ninho:vaiPra('ninho'),deserto:vaiPra('deserto')},
      aqui:[
        ...(casa?[{texto:casa.nome,icone:'casa',novo:true,vai:()=>{som('teleporte');escuro_(praCasa)}}]:[]),
        {texto:'Traje espacial',icone:'mascara',vai:dpois(armario)},{texto:'Álbum de bichos',icone:'gato',vai:dpois(album)},
        ...(modo!=='pe'&&(!bor?.on||bor.assento==='piloto')?[{texto:fora?'Ver de dentro':'Ver por fora',icone:'imagem',vai:()=>bor?.on?bor.trocaVista():trocaVista()}]:[]),
        ...(solo&&!dono?.m?.estacao?[{texto:base.de(dono.m.fundo?'mar':'terra')?'Mudar a base pra cá':'Fincar minha bandeira',icone:'cla',vai:dpois(()=>obras.planta())}]:[]),
        ...((mis.atual||gue.atual)&&!tri?.visita?[{texto:'Largar a missão',icone:'fechar',vai:()=>{mis.larga();gue.larga()}}]:[])]
    },()=>{parado=false})
  }
  // The wardrobe of out here: which suit, whether with its helmet, and which gun.
  function armario(){
    parado=true;const v=()=>{parado=false;if(tri?.on)tri.renova()},de=()=>armario();painel.menu('Traje e armas','Vai por cima da roupa.',[...veste.lista.map(x=>{const preso=x.trava&&!guardado.feitas[x.trava[0]]?.[x.trava[1]];return {texto:x.nome,sub:preso?x.trava[2]:x.frase,icone:preso?'cadeado':x.id===veste.estilo.id?'certo':'mascara',apagado:preso,vai(){veste.veste(x.id);som('entra');de()}}}),{texto:(veste.salvo.capacete?'Tirar o ':'Botar o ')+(veste.estilo.chapeu?'chapéu':'capacete'),icone:'mascara',claro:true,vai(){veste.escolhe({capacete:!veste.salvo.capacete});de()}},...ARMAS.filter(x=>meu('arma',x.id)).map(x=>({texto:x.nome,sub:x.frase,icone:x.id===veste.arma.id?'certo':'raio',vai(){veste.escolhe({arma:x.id});painel.arma(x);saque=2;de()}})),{texto:'Pronto!',claro:true,icone:'ir'}],v)
  }
  function trocaVista(){vista=vista==='dentro'?'fora':'dentro';qCam.copy(nave.q);try{localStorage.setItem(VISTA,vista)}catch{/* Not kept. */}painel.diz(vista==='dentro'?'Vista da cabine':'Vista de fora',1.4)}

  // For the tests: over a spot of a world, at a height.
  async function pousaEm(id,{lat=0,lon=0,alto=60,rumo=0,olha=0,dir=null}={}){if(modo!=='espaco')paraEspaco();const c=corpo(id);await uni.assa(c,c.m.molda?128:512,0);const la=lat*PI/180,lo=lon*PI/180;nave.p.set(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));if(dir)nave.p.copy(dir);nave.p.multiplyScalar(c.R*1.05).add(c.centro);nave.v.set(0,0,0);nave.rapido=0;nave.vira=nave.sobe=nave.rola=0;paraCarta(c,true);nave.p.y=max(terra.chao(nave.p.x,nave.p.z),c.m.mar?0:-1e9)+alto;nave.q.setFromEuler(e1.set(olha,rumo,0));qCam.copy(nave.q);altChao=alto;altura=nave.p.y;terra.segue(nave.p,alto,true)}
  // Straight to one of its places, down on the pad: in the ship, or on foot.
  async function aoLugar(id,lugar=null,{pe:aPe=false}={}){
    if(bor?.estacionada)bor.desliga()
    const c=corpo(id),m=c.m,l=(m.lugares??[]).find(x=>lugar?x.id===lugar:x.casa)??(m.lugares??[]).find(x=>x.x===0&&x.z===0)??m.lugares?.[0];await uni.assa(c,m.molda?128:512,0);if(m.n!=null&&!m.centro)m.centro=achaCentro(c);casaC.poe(V(),c.R,centroDe(m),0);await pousaEm(id,{dir:l?casaC.dir(l.x,l.z):centroDe(m),alto:30});const v=l&&vila.acha(l.id);if(v){vila.passo(0,nave.p,null);for(let i=0;i<200&&!v.feito;i++)await new Promise(r=>setTimeout(r,25))}
    const p=v?.pousos.find(q=>q.meu)??v?.pousos[0]??(l?.minha&&v&&!m.fundo?{x:v.x+6,z:v.z+40,y:terra.chao(v.x+6,v.z+40),yaw:0}:{x:0,z:0,y:terra.chao(0,0),yaw:0});alvoP={x:p.x,z:p.z,y:p.y,yaw:p.yaw??0,pad:p.r?p:null};if(p.r)p.quem=minha;nave.p.set(p.x,p.y+meio(),p.z);nave.v.set(0,0,0);nave.q.setFromEuler(e1.set(0,p.yaw??0,0));qCam.copy(nave.q);fase='chao';guardaNave(!m.fundo);if(!guardado.visitou.includes(id)){guardado.visitou.push(id);guarda()}
    if(aPe||m.fundo)desembarca(v?.tele&&l?.minha?(d=>({x:v.tele.x-(v.tele.x-v.x)/d*3.4,z:v.tele.z-(v.tele.z-v.z)/d*3.4,yaw:atan2(v.tele.x-v.x,v.tele.z-v.z)}))(max(1,hypot(v.tele.x-v.x,v.tele.z-v.z))):v?.tele?{x:v.tele.x+2.6,z:v.tele.z+2.2,yaw:PI*.75}:v?.chega&&l?.minha?{...v.chega,yaw:PI*.1}:m.fundo?{x:l.x,z:l.z}:{});aPe||=!!m.fundo;painel.modo(aPe?'pe':'nave')
  }

  // --- The light of where they are ----------------------------------------------------------------
  const noite=V(.07,.08,.16)
  function ambiente(at=nave.p){
    const c=dono,ar=c.ar;solC.copy(uni.SOL).applyQuaternion(C.giroEntra(at.x,at.z,q1));u.sol.value.copy(solC);u.curva.value=1/c.R
    const dia=passo(-.10,.16,solC.y),baixo=passo(.40,.05,solC.y)
    if(ar){
      u.arCor.value.copy(cor(ar.cor));u.arAlto.value.copy(cor(ar.alto));u.ar.value.set(ar.forca,ar.espessura,.34,0);const L=ar.espessura*c.R;u.nevoa.value.set(.80*ar.forca/L,2.6/L,0,0)
      u.luzSol.value.set(1.10,1.03,.93).lerp(a.set(1.16,.72,.50),baixo).multiplyScalar(dia);u.luzCeu.value.copy(u.arAlto.value).lerp(u.arCor.value,.55).multiplyScalar(.80).addScalar(.10).lerp(noite,1-dia)
      u.luzChao.value.copy(terra.comum.pal.value[1]).multiplyScalar(.55).addScalar(.10).lerp(noite,1-dia)
      // Sand in the air: nothing far off, and all of one colour.
      const f=c===dono&&c.m.tempestade?vento.forca:0;if(f>0){a.copy(vento.cor).multiplyScalar(.30+.70*dia);u.arCor.value.lerp(a,f*.96);u.arAlto.value.lerp(a.multiplyScalar(.90),f*.94);u.nevoa.value.x+=f*f*.021;u.luzSol.value.multiplyScalar(1-.52*f);u.luzCeu.value.lerp(a,f*.35)}
    }else{u.ar.value.set(0,.05,.34,0);u.arAlto.value.set(.16,.20,.38);u.arCor.value.set(.3,.32,.44);u.nevoa.value.set(0,0,0,0);u.luzSol.value.set(1.13,1.12,1.12).multiplyScalar(dia);u.luzCeu.value.set(.30,.32,.52);u.luzChao.value.set(.38,.40,.56).multiplyScalar(.4+.6*dia);if(c.m.estacao){const k=passo(700,4400,at.length?.()??0);u.luzCeu.value.lerp(a.set(.22,.22,.40),k);u.luzChao.value.lerp(a.set(.16,.18,.34),k)}}
  }
  function luzEspaco(){u.sol.value.copy(uni.SOL);u.curva.value=0;u.nevoa.value.set(0,0,0,0);u.ar.value.set(0,.05,.34,0);u.luzSol.value.set(1.16,1.12,1.04);u.luzCeu.value.set(.22,.22,.40);u.luzChao.value.set(.16,.18,.34)}
  const telas=telasDe(()=>gue?.perigo?{espaco:true,nome:'COMBATE',v:nave.v.length(),h:modo==='espaco'?altura:nave.p.length(),yaw:0,x:0,z:0,alcance:900,pontos:[...gue.maus,...gue.amigo?[gue.amigo]:[]].map(f=>{const p=b.subVectors(f.p,nave.p).applyQuaternion(q1.copy(nave.q).invert());return {x:p.x,z:p.z,cor:f===gue.amigo?'#7dffb0':'#ff5a4a'}})}:({espaco:modo==='espaco'||!!dono?.m?.estacao,nome:dono?.terra?'Terra':dono?.m?.nome??'',v:nave.v.length(),h:modo==='espaco'?altura:dono.m.estacao?nave.p.length():max(0,fase==='chao'?0:altChao-meio()),yaw:yawNave(),x:nave.p.x,z:nave.p.z,pontos:modo==='espaco'?[]:vila.lista.map(v=>({x:v.x,z:v.z,cor:v.l.cor}))}))
  let volteou=0;const est_=()=>modo!=='espaco'&&dono?.m?.estacao
  // The ship they have chosen, made anew when it is another or has another paint.
  function minhaNave(){const k=quem?.id??'outra';if(!frota||minha?.chave===hangar.chave(k)||pequena)return;const vem=hangar.qual.modelo;if(!frota.pronta(vem)){frota.traz(vem).then(ok=>ok&&minhaNave());if(minha)return}const era=minha;era?.solta();minha=hangar.faz(frota,k,CORES);cena.add(minha.g);if(era){minha.g.position.copy(era.g.position);minha.g.quaternion.copy(era.g.quaternion);minha.g.visible=era.g.visible;for(const v of vila?.lista??[])for(const p of v.pousos)if(p.quem===era)p.quem=minha;if(fase==='chao'&&modo!=='espaco'&&alvoP?.y!=null){nave.p.y=alvoP.y+meio();guardaNave(!dono?.m?.fundo)}}}
  hangar.ouve(()=>minhaNave())
  // Another of theirs, where they stand.
  function qualNave(){parado=true;painel.menu('Minhas naves','Qual vem com você?',[...FROTA.filter(n=>hangar.tem(n.id)).map(n=>({texto:n.nome,sub:n.o,icone:n.id===hangar.qual.id?'certo':'nave',vai:()=>{hangar.usa(n.id);som('teleporte')}})),{texto:'Voltar',claro:true,icone:'fechar'}],()=>parado=false)}
  const UM={rapidez:1,giro:1,escudo:1,tiro:{ritmo:.13,dano:3}},jeito=()=>minha?.nave?hangar.jeito:UM
  // What goes out of its barrels, one side and the other in turn or both at once: each with where it leaves from and where to.
  function saraivada(T_,solta){cadencia=T_.ritmo;ladoTiro*=-1;const f=nave.frente.clone();for(const s of T_.par?[-1,1]:[ladoTiro])for(const w of T_.leque??[0]){a.set(s*minha.tam.x*.30,-.35,-minha.L*.42).applyQuaternion(nave.q).add(nave.p);b.set(0,1,0).applyQuaternion(nave.q);solta(a.clone(),f.clone().applyAxisAngle(b,w))}som('laser');abalo=max(abalo,T_.dano>8?.22:.08)}
  function atira(dt,i){
    cadencia-=dt;if(gue.caiu)return;if(i.hit&&cadencia<=0&&fase==='voo'&&(modo==='espaco'||dono.m.estacao)){const G=jeito().tiro;saraivada(G,(p,f)=>gue.atira(p,f,{dano:G.dano,cor:G.cor??0x7fe8ff,larg:G.larg??.34,longo:G.longo??9}));return}
    if(!i.hit||cadencia>0||fase==='desce'||fase==='sobe')return;const G=jeito().tiro;saraivada(G,(p,f)=>bolas.solta(p,f.multiplyScalar(420+nave.v.length()),{t:1.5,cor:G.cor??0x7fe8ff,larg:(G.larg??.34)*.47,longo:(G.longo??9)*.55,dano:G.dano,de:'nave',raio:1.6}))
  }
  // Coming home. Whichever city they point the ship at, or are nearest to, is
  // brought under them as they fall, behind the fire; just over its clouds the
  // city itself has the picture again (cidade.js).
  const hora=V(1,1,1),sombraN=V(.6,.73,.9)
  function terraFirme(dt,m){
    const P=uni.P;if(m>16000&&!(rumoT?.preso&&!rumoT.saiu&&m<60000)){const k=min(1,dt*1.4);P.noite.value*=1-k;P.tarde.value*=1-k;P.claro.value.lerp(hora,k);P.escuro.value.lerp(sombraN,k)}
    if(m>7e5){if(rumoT&&!rumoT.saiu||m>1.1e6)rumoT=null;return}
    const desceu=nave.v.dot(a.copy(nave.p).normalize())<0;if(rumoT?.saiu){if(desceu&&m>9000)rumoT=null;else return}
    if(!rumoT||!rumoT.preso){
      // Where the nose meets the ground, or what is right under it.
      b.copy(nave.frente);const B=nave.p.dot(b),D=B*B-nave.p.lengthSq()+RT*RT;if(D>0&&B<0)b.multiplyScalar(-B-Math.sqrt(D)).add(nave.p).normalize();else b.copy(a)
      let best=CIDADES[0],l=-2;for(const c of CIDADES){const k=uni.cidadeEm(c.id).dir.dot(b)+(c===uni.cidade?.02:0);if(k>l){l=k;best=c}}
      if(uni.cidade!==best)uni.naCidade(best);if(rumoT?.c!==best)rumoT={c:best,preso:false}
      if(m<2.4e5&&desceu){rumoT.preso=true;painel.letreiro(best.nome,'Entrando na atmosfera: segura firme!',3.4);som('alerta');sente(true)}
    }
    if(!rumoT.preso||!desceu&&m>1.6e5)return
    // By the hour it is there, when it is the city they came from.
    if(m<60000&&casa?.hora&&casa.id===rumoT.c.id){const h=casa.hora(),q=min(1,dt*1.2);P.noite.value+=(h.noite-P.noite.value)*q;P.tarde.value+=(h.tarde-P.tarde.value)*q;P.claro.value.lerp(h.claro,q);P.escuro.value.lerp(h.escuro,q)}
    const k=uni.cidadeEm(rumoT.c.id),w=1-exp(-dt*(.25+1.7*passo(2.4e5,4e4,m)));q1.setFromUnitVectors(a,k.dir);q2.identity().slerp(q1,w);nave.p.applyQuaternion(q2);nave.q.premultiply(q2);qCam.premultiply(q2);nave.v.applyQuaternion(q2)
    // (That one is no city: down through the dust that hangs over it, and there it is.)
    if(rumoT.c.mundo){const c=corpo(rumoT.c.mundo);uni.assa(c,128,1);veuA=max(veuA,1.4*passo(30000,12500,m));if(m<11500){if(c.W>=128)naAreia(k,PORTAO*.94);else{nave.p.setLength(RT+11500);nave.v.multiplyScalar(.9)}}return}
    if(m<2500){
      // Told in the axes of the city.
      a.copy(nave.p).normalize();const x=a.dot(k.x)*RT,z=a.dot(k.z)*RT,q=q1.copy(k.q).invert();nave.q.premultiply(q);nave.v.applyQuaternion(q);qCam.premultiply(q);const o={id:rumoT.c.id,x:clamp(x,-1500,1500),z:clamp(z,-1500,1500),alt:m,tremor};rumoT=null
      if(casa?.desce){if(casa.desce(o)===false)parado=true}else casa?.volta(o)
    }
  }
  // --- Bound for somewhere: marked on the map, and the ship going there by itself ------------------
  const lugarDe=m=>(m.lugares??[]).find(x=>x.casa)??(m.lugares??[]).find(x=>x.x===0&&x.z===0)??m.lugares?.[0]
  // What was marked, if it is still there: {c} a world or {E} something built, and what it is called.
  function alvoDe(){
    if(!destino)return null;const E=destino.e?estac.acha(destino.id):null,c=destino.e?null:uni.corpos.find(o=>o.id===destino.id)??null
    if(destino.e?!E||E.sumiu:!c){destino=null;piloto=false;return null}
    return {E,c,id:destino.id,nome:E?E.m.nome:c.m?.n!=null&&!guardado.mundos?.includes(c.id)?'um planeta novo':c.nome}
  }
  const chegado=D=>modo!=='espaco'&&!!dono&&(D.c===dono||!!D.E&&dono.id===D.id)
  function larga(dito){piloto=false;if(dito)painel.diz(dito,2.4)}
  function ligaPiloto(){const D=alvoDe();if(!D||modo==='pe')return;piloto=true;tenta=0;falhou=0;som('bip');painel.diz('Piloto automático: indo pra '+D.nome+'. Mexeu no controle, ele desliga.',3.6)}
  // What the ship can be told, with somewhere marked: to go there by itself, or to give the stick back.
  function doPiloto(){
    const D=alvoDe();if(!D||gue.brigando||tri?.visita||dono?.m?.fundo&&modo!=='espaco')return []
    if(piloto)return [{texto:'Desligar o piloto',icone:'fechar',vai:()=>larga('Piloto automático desligado: a nave é sua!')}]
    return fase==='chao'&&chegado(D)?[]:[{texto:'Piloto automático',icone:'voar',vai:ligaPiloto}]
  }
  // Where the ship is among the worlds, when it is down on the sheet of one of them too.
  const noEspaco=out=>{if(modo==='espaco')return out.copy(nave.p);C.sai(nave.p,out);return out}
  // The map: the worlds and what was built, the nearest first, by how far they are and which way
  // (from above: what is up on the page is away along -z). A touch marks one, and there they are bound.
  function mapa(){
    parado=true;const v=()=>{parado=false},eu=noEspaco(V()),D=alvoDe(),l=[]
    for(const c of uni.corpos){const d=max(0,eu.distanceTo(c.centro)-c.R),novo=c.m?.n!=null&&!guardado.mundos?.includes(c.id);l.push({id:c.id,e:false,p:c.centro,d,nome:novo&&d>c.R*3?'???':c.nome,icone:c.id==='lua'?'lua':'planeta',cor:c.terra?'#7fd0ff':c.m?.n!=null?'#d8b0ff':'#ffd9a0',aqui:c===dono&&modo!=='espaco'})}
    for(const E of estac.lista)if(!E.sumiu)l.push({id:E.id,e:true,p:E.onde,d:eu.distanceTo(E.onde),nome:E.m.nome,icone:E.m.lugares[0].icone,cor:E.m.mal?'#ff5a4a':E.m.lugares[0].cor,aqui:dono?.id===E.id&&modo!=='espaco'})
    l.sort((x,y)=>x.d-y.d);l.length=min(l.length,14)
    const itens=[];if(D&&modo!=='pe')itens.push(piloto?{texto:'Desligar o piloto automático',icone:'fechar',vai:()=>larga('Piloto automático desligado: a nave é sua!')}:{texto:'Piloto automático',sub:'A nave vai sozinha até '+D.nome+' e pousa',icone:'voar',vai:ligaPiloto})
    // Wider than it is high, to be read on a phone lying down: how far is how far from the middle, in tens.
    const LX=360,LY=212,MX=LX/2,MY=LY/2,far=max(2e6,...l.map(o=>o.d)),raio=d=>.12+.88*clamp(Math.log10(max(d,2e4)/2e4)/Math.log10(far/2e4),0,1),base=itens.length,f=modo==='espaco'?nave.frente:null,n1=v=>v.toFixed(1)
    let g=`<svg viewBox="0 0 ${LX} ${LY}" role="img" aria-label="Mapa do espaço"><ellipse cx="${MX}" cy="${MY}" rx="${MX-22}" ry="${MY-16}" fill="none" stroke="#fff3dc" stroke-opacity=".18"/><ellipse cx="${MX}" cy="${MY}" rx="${(MX-22)*.56}" ry="${(MY-16)*.56}" fill="none" stroke="#fff3dc" stroke-opacity=".12"/>`
    for(const [k,o] of l.entries()){
      const meu=!!D&&D.id===o.id&&!!D.E===o.e,dx=o.p.x-eu.x,dz=o.p.z-eu.z,h=hypot(dx,dz)||1,R=o.aqui?0:raio(o.d),x=MX+dx/h*R*(MX-22),y=MY+dz/h*R*(MY-16),esq=x>LX-92
      if(!o.aqui)g+=`<g data-i="${base+k}"><circle cx="${n1(x)}" cy="${n1(y)}" r="17" fill="#fff" fill-opacity="0"/>${meu?`<circle cx="${n1(x)}" cy="${n1(y)}" r="11" fill="none" stroke="#ffd23f" stroke-width="3"/>`:''}<circle cx="${n1(x)}" cy="${n1(y)}" r="${o.e?5:7}" fill="${o.cor}" stroke="#1d1730" stroke-width="2"/><text x="${n1(x+(esq?-11:11))}" y="${n1(y+4)}" text-anchor="${esq?'end':'start'}">${o.nome.replace(/[<&>]/g,'')}</text></g>`
      itens.push({texto:o.nome,sub:(o.aqui?'Você está aqui':longe(o.d))+(meu?' · marcado: toque pra desmarcar':''),icone:meu?'certo':o.icone,claro:!meu,apagado:o.aqui&&fase==='chao'&&!meu,vai(){if(meu){destino=null;piloto=false;painel.diz('Rumo desmarcado',1.8)}else{destino={id:o.id,e:o.e};piloto=false;som('bip');painel.diz('Rumo marcado: '+o.nome+'. Siga a marca ou ligue o piloto automático.',3.6)}}})
    }
    // The ship itself, in the middle: which way its nose is, when that can be told.
    g+=f&&hypot(f.x,f.z)>.2?`<path d="M${MX} ${MY-10}l7 17-7-4-7 4z" fill="#7fe8ff" stroke="#1d1730" stroke-width="2" transform="rotate(${(atan2(f.x,-f.z)*180/PI).toFixed(0)} ${MX} ${MY})"/>`:`<circle cx="${MX}" cy="${MY}" r="6" fill="#7fe8ff" stroke="#1d1730" stroke-width="2"/>`
    itens.push({texto:'Voltar',icone:'voltar',claro:true});painel.menu('Mapa do espaço','Toque num lugar pra marcar o rumo.',itens,v,g+'</svg>')
  }
  painel.folha=casa?.folha;painel.noRumo(()=>{if(on&&!parado&&!painel.aberto&&!escurece)mapa()})
  // Whose hands are on the stick: theirs, or the ship's own once it was told to go.
  function maos(i,dt){
    hiper=toques(!!i.grip,t)
    if(destino&&fase==='chao'){const D=alvoDe();if(D&&chegado(D)){if(piloto)painel.diz('Chegamos: '+D.nome+'! Piloto automático desligado.',3.2);destino=null;piloto=false}}
    if(!piloto)return i
    if(abs(i.x||0)>.45||abs(i.y||0)>.45||i.dive||gue.brigando||gue.caiu){larga(gue.brigando?'':'Piloto automático desligado: a nave é sua!');return i}
    return guia()??i
  }
  // --- The tank (hangar.js) ---------------------------------------------------------------------
  // Only the great drive drinks. It is filled on any pad where people live, a little by whatever is
  // mined, and there always is a drop more after a while: nobody is left out there.
  let seco=-99,encheu=true
  function temPulso(grande){if(grande||hangar.anda)return true;if(t-seco>7){seco=t;painel.diz('Acabou o combustível do hiper! Pouse num povoado, num porto, ou quebre umas pedras.',4);som('alerta')}return false}
  function bebe(dt,forte){
    if(forte)hangar.gasta(dt)
    else if(fase==='chao'&&alvoP?.pad){if(hangar.tanque<1){encheu=false;if(hangar.poe(dt/3.2)){hangar.anota(true);encheu=true;painel.diz('Tanque cheio!',2);som('bip')}}}
    else hangar.poe(dt/150,hangar.nivelMinimo)
    const q=hangar.tanque;painel.tanque(forte||hiper||!encheu||q<.3?q:null)
  }
  // Down, where the ship is: tried now and then, till there is somewhere to come down on.
  function desceJa(){if(t>tenta){tenta=t+2.6;pousa();if(fase==='voo'&&++falhou>3)larga('Não achei onde pousar aqui. Pousa você!')}return {x:.45,y:0,dive:true}}
  // The stick as the ship itself would hold it, to what was marked: to a point above where its people
  // live and then down upon them, round whatever world is in the way, and up out of the one it is at.
  const qr=V(),gk=V(),gb=V(),mao={x:0,y:0,erro:0};let semEste=null,semEsta=null
  const estorvos=f=>{for(const o of uni.corpos)if(o!==semEste)f(o.centro,o.R*1.3,o.R*1.8);for(const E of estac.lista)if(!E.sumiu&&E!==semEsta)f(E.onde,9000,15000)}
  function guia(){
    const D=alvoDe();if(!D||dono?.m?.fundo&&modo!=='espaco'){larga('');return null}
    const aqui=chegado(D);if(fase==='chao'){if(!aqui)decola();return {x:0,y:0}}
    if(fase!=='voo')return {x:0,y:0}
    let reta=false
    if(modo==='espaco'){
      if(D.E){qr.copy(D.E.onde).addScaledVector(D.E.cima,600);reta=true}
      else{
        const c=D.c,k=gk.copy(c.terra?uni.cidadeEm((casa??CIDADES[0]).id).dir:centroDe(c.m));gb.subVectors(nave.p,c.centro);const L=gb.length()||1,em=gb.dot(k)/L
        if(em>.9)qr.copy(k).multiplyScalar(c.R).add(c.centro)
        else if(L<c.R*2.2){
          // Round it by its outside, a stretch at a time, never low enough to be taken down.
          gb.divideScalar(L);qr.crossVectors(gb,k);if(qr.lengthSq()<1e-6)qr.crossVectors(gb,Y);if(qr.lengthSq()<1e-6)qr.set(1,0,0);gb.applyAxisAngle(qr.normalize(),.55);qr.copy(gb).multiplyScalar(max(L,c.R*1.42)).add(c.centro)
        }else{qr.copy(k).multiplyScalar(c.R*1.5).add(c.centro);reta=true}
      }
      // Never through a world that is in the way, nor so near what was built as to be taken in by it.
      semEste=reta?null:D.c;semEsta=D.E;if(contorna(nave.p,qr,estorvos))reta=false
    }else if(aqui&&dono.m.estacao){if(nave.p.length()<640&&nave.p.y>-10)return desceJa();qr.set(0,150,0)}
    else{
      const l=aqui?lugarDe(dono.m):null,v=l&&vila.acha(l.id),h=v?hypot(v.x-nave.p.x,v.z-nave.p.z):0
      if(aqui&&v&&h<dono.R*.5){const al=nave.p.y-v.y;if(h<170&&al<480)return desceJa();qr.set(v.x,v.y+max(60,min(h*.3,al)),v.z)}
      else if(aqui&&!l){if(altChao<220)return desceJa();const f=nave.frente;gb.set(f.x,0,f.z);if(gb.lengthSq()<.01)gb.set(0,0,-1);qr.copy(nave.p).addScaledVector(gb.normalize(),400);qr.y=nave.p.y-260}
      // Up and out of where it is (or of the wrong side of where it is bound: it comes in again from above).
      else if(dono?.m?.estacao){qr.copy(nave.p);if(qr.lengthSq()<1)qr.set(0,0,-1);qr.normalize().multiplyScalar(3000).add(nave.p);qr.y=max(qr.y,nave.p.y+900)}
      else{const f=nave.frente;gb.set(f.x,0,f.z);if(gb.lengthSq()<.01)gb.set(0,0,-1);qr.copy(nave.p).addScaledVector(gb.normalize(),600);qr.y=nave.p.y+760}
    }
    gb.subVectors(qr,nave.p);const dist=gb.length()||1;gb.divideScalar(dist)
    // Never nose down like a stone, where there is ground under it.
    if(modo!=='espaco'&&gb.y<-.64){const f=nave.frente;let fx=f.x,fz=f.z,h=hypot(fx,fz);if(h<.05){fx=0;fz=-1;h=1}gb.set(fx/h*.766,-.643,fz/h*.766)}
    const {x,y,erro}=manche(gb,nave.q,mao);return {x,y,grip:erro<.8,dive:erro>1.8,salta:reta&&erro<.22&&dist>9e5}
  }
  // `outro`: how somebody else has the stick (bordo.js); then nothing is written over the picture.
  function anda(dt,outro=null){
    const meu=!outro,grande=minha.qual==='capivara',firme=grande?{minimo:46,manobra:.62}:{minimo:78,manobra:1.25};let i=outro??(parado?{x:0,y:0}:ui.read?.()??{});if(meu)i=maos(i,dt);const l=meu?ui.look?.(dt)??{dx:0,dy:0}:{dx:0,dy:0},salta=meu?piloto?!!i.salta:(hiper||painel.pulso)&&temPulso(grande):i.grip,gas=gue.caiu?{x:.7*sin(t*1.3),y:-.12,turbo:false,freio:true}:{x:i.x,y:i.y,turbo:i.grip??i.turbo,freio:i.dive??i.freio};let alto,R,esp
    nave.casco=meu&&!grande?jeito():UM
    // A look round the cockpit, that comes back by itself.
    if(!meu);else if(bor?.on)bor.olha(l,dt);else if(l.dx||l.dy){solto=.9;olharX=clamp(olharX+l.dx,-2.3,2.3);olharY=clamp(olharY-l.dy,-.9,1)}else if((solto-=dt)<0){const k=exp(-dt*3.2);olharX*=k;olharY*=k}
    cab.estado.olharX=olharX;cab.estado.olharY=olharY;if(meu)for(let n=painel.vista;n>0;n--)if(bor?.on){bor.fora=!bor.fora;qCam.copy(nave.q)}else trocaVista()
    // Two taps and hold, and whoever is after them is left behind: the drive takes a moment to fill up.
    if(meu&&gue.brigando&&!gue.espelho&&!gue.caiu&&(hiper||painel.pulso)&&hangar.anda){if(!fuga){som('pulso');painel.diz('Carregando o hiperespaço... segura!',1)}if((fuga+=dt)>.9){fuga=0;gue.larga();gue.calma();painel.letreiro('Escapou!','Os piratas ficaram pra trás',2.2)}}else fuga=0
    if(modo==='espaco'&&gue.brigando&&dono){
      // In a fight nobody runs off among the worlds.
      nave.passo(dt,gas,{acima,liga:.6,alt:0,...firme});a.copy(nave.p).sub(dono.estacao?estac.acha(dono.id).onde:dono.centro);alto=altura=altChao=max(10,a.length()-(dono.estacao?0:dono.R));R=dono.R;esp=0;luzEspaco()
    }else if(modo==='espaco'){
      // The nearest of the worlds has the say: which way is up, how fast.
      let c=null,m=1e18;for(const o of uni.corpos){const d=nave.p.distanceTo(o.centro)-o.R;if(d<m){m=d;c=o}}
      const E=estac.perto(nave.p);if(E&&E.d<4e5&&(E.d<m||E.m.baixa&&destino?.e&&destino.id===E.id)){
        // Up to what was built: it is slowed down for from afar, and its own up is up.
        dono=uni.corpo(E.id);altChao=altura=alto=E.d;R=dono.R;esp=0;a.copy(nave.p).sub(E.onde).divideScalar(E.d||1);const perto=1-passo(1.4e4,1.6e5,E.d);acima.copy(Y).lerp(E.cima,perto).normalize();gas.pulso=salta&&(E.d>7e4||E.d>900&&a.dot(nave.frente)>.1)
        nave.passo(dt,gas,{acima,liga:.35+.65*perto,alt:2500+max(0,E.d-PERTO)*.9,fora:a,minimo:55,chega:.42});luzEspaco();if(E.d<PERTO)paraCarta(dono)
      }else{
      dono=c;a.copy(nave.p).sub(c.centro).normalize();const perto=1-passo(.10,.9,m/c.R);acima.copy(Y).lerp(a,perto).normalize();gas.pulso=salta&&(m>c.R*.4||a.dot(nave.frente)>.1)
      // (Its land is still being made: it is waited for, high up.)
      maisMundos(dt);if(!c.terra&&c.m.n!=null&&c.W>=512&&!c.m.centro){c.m.centro=achaCentro(c);a.copy(nave.p).sub(c.centro).normalize()}const cedo=!c.terra&&c.W<512?max(0,m-c.R*.17):m,grosso=c.ar||c.terra?1-passo(.5,1.4,m/(c.R*(c.ar?.espessura??.03))):0;nave.passo(dt,gas,{acima,liga:.35+.65*perto,alt:cedo,fora:a,minimo:cedo<m?0:70,chega:.42+.40*passo(.3,1.6,m/c.R)-.11*grosso,arrasta:grosso});if(c.terra&&m<1500)nave.p.copy(c.centro).addScaledVector(a,c.R+1500)
      if(c.terra){terraFirme(dt,m);if(!on)return}
      // The same land on every phone, so that a village is where it was built.
      if(!c.terra&&m<c.R*.9)uni.assa(c,512,4);alto=m;R=c.R;esp=c.ar?.espessura??0;altChao=altura=m;luzEspaco()
      if(!c.terra&&m<c.R*ENTRA&&c.W>=512)paraCarta(c)}
    }else{
      const c=dono,est=c.m.estacao,sob=est&&nave.p.y<-5,topo=(x,z)=>max(pisoEm(x,z),altura-1500<9000&&altChao<90?vila.topo(x,z):-1e9)
      if(fase!=='voo')manobra(dt)
      else{
        altura=nave.p.y;altChao=altDe(nave.p);const D=est?nave.p.length():0;
        // (Up and away from a world, or from what was built, it goes at once; down at one, never.)
        if(salta&&(est?D>420&&nave.p.dot(nave.frente)>D*.1:altChao>900&&nave.frente.y>.12))gas.pulso=true;else if(salta&&meu&&t-avisouHiper>7){avisouHiper=t;painel.diz(est?'Aponte pra fora da base pra entrar no hiperespaço':'Suba e aponte pro céu pra entrar no hiperespaço',2.6)}
        nave.passo(dt,gas,est&&gue.brigando&&D<5000?{acima:Y,liga:1,alt:0,...firme}:est?{acima:Y,liga:1,alt:max(0,D-150)*.5,fora:a.copy(nave.p).divideScalar(D||1),minimo:55,chega:.42}:{acima:Y,liga:1,alt:max(0,min(altChao-12,altura>4000?altura:altChao)),fora:Y,minimo:55})
        // The walls of what was built.
        if(est&&estac.barra(c.m,nave.p,minha.L*.42,b)){const k=nave.v.dot(b);if(k<0){if(k<-22){abalo=max(abalo,.9);som('tranco');sente(true)}nave.v.addScaledVector(b,-1.35*k);nave.rapido=min(nave.rapido,40)}}
        const f=nave.frente,d=min(60,nave.rapido*.35),piso=max(topo(nave.p.x,nave.p.z),pisoEm(nave.p.x+f.x*d,nave.p.z+f.z*d)-d*.2)+(grande?17:4.6);if(!sob&&nave.p.y<piso){const k=piso-nave.p.y;if(k>.4&&nave.v.y<-9){abalo=max(abalo,.9);som('tranco');sente(true)}nave.p.y+=k*(1-exp(-dt*9));if(nave.v.y<0)nave.v.y*=.3;dq(dt*1.4)}
      }
      altura=nave.p.y;altChao=altDe(nave.p);alto=max(0,altura);R=c.R;esp=c.ar?.espessura??0;ambiente();if(est?nave.p.length()>SAIU:altura>c.R*LARGA||altura>c.R*.02&&hypot(nave.p.x,nave.p.z)>c.R*.85)c.m.naTerra?praTerra():paraEspaco();else if(c.m.naTerra&&!c.m.fundo){veuA=max(veuA,1.4*passo(PORTAO*.62,PORTAO*.97,altura));if(altura>PORTAO)praTerra()}
    }
    if(est_()&&gue.brigando&&nave.p.length()>4200&&(volteou-=dt)<0){volteou=5;painel.diz('Volta! A briga é lá no '+dono.m.nome+'.',2.4)}
    if(meu&&!grande)bebe(dt,!!gas.pulso);atira(dt,i);if(!meu){calor=rasgo(alto/R,esp||.03,nave.v.length(),esp?1:0);abalo*=exp(-dt*3.4);tremor+=(clamp(calor*1.25+nave.turbo*.05+abalo,0,1.6)-tremor)*(1-exp(-dt*9));snd.passo(dt,{gas:fase==='chao'?0:.22+.25*nave.turbo,v:clamp(Math.log10(1+nave.v.length())/6,0,1)*.5,calor,tremor,vento:0,vazio:0,vivo:.55});return}calor=rasgo(alto/R,esp||.03,nave.v.length(),esp?1:0);abalo*=exp(-dt*3.4)
    tremor+=(clamp(calor*1.25+nave.turbo*.10+nave.pulso*.30+abalo,0,1.6)-tremor)*(1-exp(-dt*9))
    if(modo==='espaco')solL.copy(uni.SOL);else solL.copy(solC);solL.applyQuaternion(q1.copy(nave.q).invert())
    cab.chama.value=calor;if(!bor?.on)cab.passo(dt,{tremor,vira:nave.vira,sobe:nave.sobe,empurra:nave.empurra,calor,solL},telas)
    const v=nave.v.length(),ar=dono?.ar&&modo!=='espaco'?exp(-altura/(dono.R*.02)):0
    snd.passo(dt,{gas:fase==='chao'?0:clamp(.35+.65*nave.turbo+(fase==='voo'?0:.5)-.25*nave.freio,0,1.2),v:clamp(Math.log10(1+v)/6,0,1),calor,tremor,vento:ar*clamp(v/500,0,1),vazio:modo==='espaco'||dono.m?.estacao&&fase!=='chao'?1:0,vivo:fase==='chao'?.45:1})
    painel.escudo(gue.brigando||gue.escudo<100?gue.escudo/100:null);painel.naMira(!!gue.mira);painel.briga(gue.brigando);const of=gue.oferta;if(of&&!gue.atual)painel.objetivo(of.titulo,of.texto,of.t/10);else if(!gue.atual&&!mis.atual)painel.objetivo('','')
    painel.podem(painel.aberto?[]:bor?.on?[...bor.acoes(),...(bor.assento==='piloto'?doPiloto():[])]:of?[{texto:'Encarar!',icone:'raio',vai:of.vai},{texto:of.vem?'Fugir!':'Deixa pra lá',icone:of.vem?'correr':'fechar',vai:of.nao}]:modo==='espaco'||fase==='voo'&&!gue.podePousar?doPiloto():fase==='chao'?[{texto:'Sair da nave',icone:'crianca',vai:()=>{som('sai');escuro_(()=>desembarca())}},{texto:'Decolar',icone:'voar',vai:decola},...doPiloto()]:fase==='voo'&&(dono.m.estacao?nave.p.length()<700&&nave.p.y>-20:altChao<260)?[{texto:'Pousar',icone:'mergulho',vai:pousa},...doPiloto()]:doPiloto())
  }
  // Nose up, away from the ground it nearly met.
  const dq=k=>{q1.setFromAxisAngle(a.set(1,0,0),k*passo(.1,-.6,nave.frente.y));nave.q.multiply(q1)}

  // Which way a station is, and how far, wherever they fly now.
  const saiV=V(),saiQ=new T.Quaternion()
  function rumoDe(id,out){const E=estac.acha(id);if(!E)return null;if(modo==='espaco')return out.subVectors(E.onde,nave.p);C.sai(nave.p,saiV);C.giroSai(nave.p.x,nave.p.z,saiQ);return out.subVectors(E.onde,saiV).applyQuaternion(saiQ.invert())}

  // --- Where everything is, over the picture ------------------------------------------------------------
  const marcas=[]
  function mostra(fov){
    marcas.length=0;const poe=(id,nome,icone,cor,p,d,q,o={})=>{b.copy(p).applyQuaternion(q);marcas.push({id,nome,icone,cor,x:b.x,y:b.y,z:b.z,d,...o})}
    if(bor?.aPe){if(!escurece){qi.copy(pe.camera.quaternion).invert();bor.marcas((id,nome,ic,cor,v,d,o)=>poe(id,nome,ic,cor,v,d,qi,o))}return painel.marcas(marcas,fov,W/H)}
    if(!painel.aberto&&!escurece){
      if(modo==='espaco'){qi.copy(qS).invert();if(t-pertosEm>.5){pertosEm=t;pertos=uni.corpos.map(c=>[c.centro.distanceTo(olhoS)-c.R,c]).sort((x,y)=>x[0]-y[0]).slice(0,3).map(x=>x[1])}
        for(const c of uni.corpos){a.subVectors(c.centro,olhoS);const d=a.length()-c.R,marc=!!destino&&!destino.e&&destino.id===c.id;if(c===dono&&d<c.R*.6)continue
          // Not those behind the world they are at, nor any on the way down to it: of these only the
          // nearest, and on the compass. Where they are bound is always shown, and so are the three
          // nearest however far: out here there is always somewhere to make for.
          let so=!marc&&d>(c.m?.n!=null?9e6:3e7)&&!pertos.includes(c);const D=dono?.estacao?uni.terra:dono;if(D&&c!==D&&!marc){if(rumoT?.preso&&!rumoT.saiu)continue;b.subVectors(D.centro,olhoS);const L=a.length(),k=a.dot(b)/L;if(k>0&&k<L&&b.lengthSq()-k*k<D.R*D.R)so=true}
          if(so&&!pertos.includes(c))continue
          poe('c'+c.id,c.m?.n!=null&&!guardado.mundos?.includes(c.id)&&d>c.R*3?'???':c.nome,c.id==='lua'?'lua':'planeta',c.terra?'#7fd0ff':c.m.n!=null?'#d8b0ff':'#ffd9a0',a,d,qi,marc?{alvo:true,rumo:true}:so?{soRumo:true}:{})}
        if(dono?.terra&&altura<dono.R*3&&altura>6000&&!(rumoT?.saiu&&altura<4e5))for(const c of CIDADES){const k=uni.cidadeEm(c.id).dir;if(rumoT?.preso?rumoT.c!==c:k.dot(b.copy(nave.p).normalize())<dono.R/(dono.R+altura)*.97)continue;a.copy(k).multiplyScalar(dono.R).sub(olhoS);poe('t'+c.id,c.nome,'casa','#ffd23f',a.clone(),a.length(),qi,{alvo:rumoT?.c===c})}
        if(dono&&!dono.terra&&altura<dono.R*2.2){const l=dono.m.lugares?.find(l=>l.x===0&&l.z===0);if(l){casaC.poe(V(),dono.R,centroDe(dono.m),0);casaC.dir(0,0,a).multiplyScalar(dono.R).add(dono.centro).sub(olhoS);const longe=a.length();if(a.length()<dono.R*3)poe('lugar',l.nome,l.icone,l.cor,a,longe,qi,{alvo:true})}}
        // What hangs between them, when nothing stands before it.
        for(const E of estac.lista){if(E.sumiu||E.id===dono?.id&&E.d<400)continue;a.subVectors(E.onde,olhoS);const d=a.length();const vai=gue.atual?.p?.onde===E.id||!!destino?.e&&destino.id===E.id;if(d>(E.m.vista??3e7)&&!vai||rumoT?.preso&&!rumoT.saiu)continue;const g=dono?.estacao?uni.terra:dono;if(g){b.subVectors(g.centro,olhoS);const k=a.dot(b)/d;if(k>0&&k<d&&b.lengthSq()-k*k<g.R*g.R)continue}poe('e'+E.id,E.m.nome,E.m.lugares[0].icone,E.m.lugares[0].cor,a,d,qi,{mal:!!E.m.mal,alvo:vai||dono?.id===E.id,rumo:!!destino?.e&&destino.id===E.id})}
      }else{
        qi.copy(qo).invert();const alvos=mis.alvos(),L=alvos.map(m=>[a.set(...m.p).distanceTo(olho),m]);if(L.length>3)L.sort((x,y)=>x[0]-y[0]).length=3;for(const [d,m] of L){a.set(...m.p).sub(olho);poe(m.id,m.nome,m.icone,m.cor,a,d,qi,m)}
        // Only the three nearest of them, and on foot of the places too, so as not to fill the picture.
        if(!alvos.length||modo!=='pe')for(const [d,v] of vila.lista.map(v=>[hypot(v.x-olho.x,v.z-olho.z),v]).filter(([d,v])=>!(modo==='pe'&&d<v.r||d<60||v.l.tipo==='boia')).sort((a,b)=>a[0]-b[0]).slice(0,modo==='pe'?3:99)){a.set(v.x,v.y+16,v.z).sub(olho);poe('v'+v.l.id,v.l.nome,v.l.icone,v.l.cor,a,d,qi,{mal:v.l.mal})}
        if(modo==='pe'&&dono.id==='porto'&&!alvos.length&&CADETES.some(id=>!livre(id)&&quem?.id!==id)){a.set(CLUBE.x,6.4,CLUBE.z).sub(olho);const d=a.length();if(d>19)poe('clube','Clube dos Cadetes','crianca','#5fe0c8',a,d,qi)}
        // The shops: near by, and the one they asked the way to from wherever it is.
        if(!alvos.length||lojaMarcada)for(const g of lojasDaqui()){a.set(g.x,g.y+4.4,g.z).sub(olho);const d=a.length(),m=g===lojaMarcada;if(m&&d<5){lojaMarcada=null;continue}if(m||modo==='pe'&&d>7&&d<130)poe('l'+g.quem,g.nomeLoja,'loja','#ffb52e',a,d,qi,m?{alvo:true}:{})}
        if(modo==='pe'&&dono.id==='porto'&&bor.naDoca()){a.set(0,9.5,-106).sub(olho);const d=a.length();if(d>16)poe('capi','Capivara','nave','#ffb52e',a,d,qi)}
        if(modo==='pe'){a.copy(nave.p);a.y+=3.4;a.sub(olho);const d=a.length();if(d>16&&!dono.m.fundo)poe('nave','Nave','nave','#7fe8ff',a,d,qi);if(!mis.atual)for(const v of vila.lista)if(hypot(v.x-olho.x,v.z-olho.z)<v.r*1.6)for(const g of v.gente)if(!g.fora&&!g.loja&&(g.missoes||dono.m.missoes?.some(x=>pede(x,g)))){a.set(g.x,g.y+2.5,g.z).sub(olho);if(a.length()<90)poe('g'+g.quem,'','missao','#ffd23f',a,null,qi)}}
      }
    }
    // Bound for somewhere else: which way, from inside this world too.
    if(destino&&modo==='perto'&&fase==='voo'&&!painel.aberto&&!escurece){const D=alvoDe();if(D&&!(D.c===dono||D.E&&dono?.id===D.id)&&gue?.atual?.p?.onde!==D.id){C.sai(nave.p,saiV);C.giroSai(nave.p.x,nave.p.z,saiQ);a.subVectors(D.E?D.E.onde:D.c.centro,saiV);const d=max(0,a.length()-(D.c?.R??0));a.applyQuaternion(saiQ.invert());qi.copy(qo).invert();poe('rumo',D.nome,D.E?D.E.m.lugares[0].icone:D.c.id==='lua'?'lua':'planeta','#ffd23f',a,d,qi,{alvo:true,rumo:true})}}
    // Off to another station: which way, from this one too.
    const la=gue?.atual?.p?.onde;if(la&&modo==='perto'&&fase==='voo'&&dono?.id!==la&&!painel.aberto&&!escurece&&rumoDe(la,a)){const E=estac.acha(la),d=a.length();qi.copy(qo).invert();poe('e'+la,E.m.nome,E.m.lugares[0].icone,E.m.lugares[0].cor,a,d,qi,{mal:!!E.m.mal,alvo:true})}
    if(!painel.aberto&&!escurece&&modo!=='pe'){qi.copy(qo).invert();gue?.marcas((id,nome,ic,cor,v,d,o)=>poe(id,nome,ic,cor,a.copy(v).sub(olho),d,qi,o))}
    painel.marcas(marcas,fov,W/H,modo!=='pe'&&vista==='dentro'&&!(bor?.on&&bor.assento!=='piloto'))
  }
  // A tree goes over: leaves, of its own colour.
  const caiu=o=>{som('tranco');for(let i=0;i<(leve?4:10);i++)po.solta(a.set(o.x+(Math.random()-.5)*3.4*o.k,o.y+(2.4+Math.random()*4)*o.k,o.z+(Math.random()-.5)*3.4*o.k),b.set((Math.random()-.5)*5,1+Math.random()*2,(Math.random()-.5)*5),.5+.5*Math.random(),1+Math.random()*.6,o.tom===0xffffff?0x8fc05a:o.tom,{peso:3})}
  // Into a column of dust: up they go, and whoever lives in it laughs.
  function carona(c){
    const o=veic.atual;if(o){o.vy=max(o.vy,12);o.noChao=false}else{const m=pe.jogo.motor;m.fling(m.velocity.x*.4+(Math.random()-.5)*3,15.5,m.velocity.z*.4+(Math.random()-.5)*3)}som('vupt');som('ventania');sente(true);po.roda(a.set(c.x,c.y+.4,c.z),leve?5:14,8,1.2,.9,dono.m.poCor??0xf0cc90,1.4)
    if(!guardado.saci){guardado.saci=1;guardado.estrelas+=2;guarda();painel.letreiro('Carona no redemoinho!','Dizem que o Saci mora aí dentro · +2 estrelas',4);som('descobre')}else painel.diz(['Hihihi! (Quem riu?)','Uuuuupa!','O Saci mandou um abraço.'][floor(Math.random()*3)],1.8)
  }
  // The woods and the grass, round the eye; and who treads on it.
  const pisam=[],limpos=[]
  function verde(dt){
    const p=modo==='pe'?pe.jogo.motor.position:null,o=veic?.atual;const baixa=alvoP??(fase==='chao'&&!p?nave.p:null);if(baixa&&mata&&!baixa.pad)mata.clareira(baixa.x,baixa.z,8.5);mata?.segue(olho,altChao,p,camera,dt,p&&(o?[o.p.x,o.p.y+(o.robo?2.6:1.2),o.p.z,o.robo?3.4:2.6]:[p.x,p.y+1,p.z,1.7]));pisam.length=limpos.length=0;if(hypot(nave.p.x-olho.x,nave.p.z-olho.z)<60&&modo==='pe')limpos.push([nave.p.x,nave.p.z,4.4])
    if(p){if(!veic?.dentro)pisam.push([p.x,p.y,p.z,.95]);if(o)pisam.push([o.p.x,o.p.y,o.p.z,o.robo?2.0:2.4]);for(const f of pe.luta.foes){if(pisam.length>3)break;if(hypot(f.p.x-p.x,f.p.z-p.z)<20)pisam.push([f.p.x,f.p.y,f.p.z,.9*f.size])}
      for(const v of vila.lista)if(hypot(v.x-p.x,v.z-p.z)<v.r+40)for(const q of [...v.pousos,...v.pisos??[]])if(limpos.length<12&&q.r)limpos.push([q.x,q.z,q.r])}
    relva.segue(olho,altChao,camera,pisam,limpos)
  }
  function desenha(dt){
    const era=renderer.getRenderTarget(),au=renderer.autoClear;renderer.autoClear=false
    const aB=!!bor?.on,dePe=modo==='pe',deFora=!dePe&&(aB?bor.fora:vista==='fora');let fov
    if(aB&&!deFora){const c=bor.camera(W/H,tremor);fov=c.fov;qo.copy(nave.q).multiply(q1.setFromEuler(e1.set(0,0,bor.assento==='piloto'?nave.rola*.25:0))).multiply(c.q);olho.copy(c.pos).applyQuaternion(nave.q);if(modo!=='espaco')olho.add(nave.p)}
    else if(dePe){const k=pe.camera;k.updateMatrixWorld(true);olho.copy(k.position);qo.copy(k.quaternion);fov=k.fov}
    else if(deFora){
      // Behind it, a little late on the turns; the look goes round it.
      if(dt)qCam.slerp(nave.q,1-exp(-dt*(fase==='voo'?5:2.4)));qo.copy(qCam).multiply(q1.setFromEuler(e1.set(clamp(aB?bor.olhar[1]:olharY,-1,.7)-.10,aB?bor.olhar[0]:olharX,0)));const L=minha.L*(W<H?2.15:1.6)*(1+.16*nave.turbo+.5*nave.pulso);olho.copy(modo==='espaco'?a.set(0,0,0):nave.p).add(b.set(0,minha.tam.y*.75+.6,L).applyQuaternion(qo));olho.x+=sin(t*47)*.05*tremor;olho.y+=sin(t*61+2)*.06*tremor
      if(modo!=='espaco'&&!(dono.m.estacao&&nave.p.y<-5))olho.y=max(olho.y,terra.chao(olho.x,olho.z)+1.2);fov=(W<H?66:52)+10*nave.turbo+14*nave.pulso
    }else{cab.camera.updateMatrixWorld(true);qo.copy(nave.q).multiply(q1.setFromEuler(e1.set(0,0,nave.rola*.35))).multiply(cab.camera.quaternion);olho.copy(modo==='espaco'?a.set(0,0,0):nave.p);if(modo!=='espaco')olho.y+=1.1;fov=cab.fov+10*nave.turbo+14*nave.pulso}
    if(modo!=='espaco'){C.sai(olho,olhoS);qS.copy(C.giroSai(olho.x,olho.z,q2)).multiply(qo)}else{olhoS.copy(olho).add(nave.p);qS.copy(qo)}
    // The ship itself: where it is, or, seen from within it, its shadow alone.
    const M=minha.g;M.visible=!(modo!=='espaco'&&dono?.m?.fundo);M.position.copy(modo==='espaco'?a.set(0,0,0):nave.p);M.quaternion.copy(nave.q).multiply(q1.setFromEuler(e1.set(0,0,nave.rola*.8)));if(tremor>.05&&fase!=='chao'){M.position.x+=sin(t*53)*.04*tremor;M.position.y+=sin(t*67)*.05*tremor}
    minha.casco.layers.set(1);if(dePe||deFora)minha.casco.layers.enable(0);minha.fogo.visible=(deFora||dePe)&&fase!=='chao'||false;minha.forca.value=.35+1.2*nave.turbo+1.4*nave.pulso-.2*nave.freio+(fase==='sobe'?.6:0)
    u.olho.value.copy(olho);if(sombra)if(!aB&&modo!=='espaco'&&altChao<140&&!(dono.m.mar&&olho.y<-34)){if(dePe)marca(pe.jogo.actor.root);sombra.raio=dePe?26:34;sombra.pinta(cena,dePe?pe.jogo.motor.position:a.set(nave.p.x,pisoEm(nave.p.x,nave.p.z),nave.p.z))}else u.sombraS.value=0
    // With the eye under water there is no sky to be drawn.
    const dentro_=modo!=='espaco'&&dono?.m?.mar!=null&&olho.y<-.10;po.fundo=dentro_;if(dentro_){mar.liga(dono.m,-olho.y,passo(-.10,.16,solC.y),!!nado?.seco(olho.x,olho.y,olho.z))}else mar.desliga()
    renderer.setRenderTarget(alvo);renderer.setClearColor(0x05040f,1);renderer.clear()
    // By day the air hides the stars; where there is none they are always there.
    if(dentro_)uni.u.time.value+=dt;else uni.desenha(olhoS,qS,fov,W/H,H,dt,{dono,rumo:modo==='espaco'?a.copy(nave.v).normalize():null,risco:.42*nave.pulso});u.time.value=uni.u.time.value
    if(camera.fov!==fov||camera.aspect!==W/H){camera.fov=fov;camera.aspect=W/H;camera.updateProjectionMatrix()}
    camera.position.copy(olho);camera.quaternion.copy(qo);camera.updateMatrixWorld(true);estac.segue(dt,modo!=='espaco'?dono.m:null,nave.p);if(modo!=='espaco'&&!dono.m.estacao){terra.segue(olho,altChao);verde(dt)}renderer.clearDepth();renderer.render(cena,camera);if(aB&&!deFora)bor.desenha(renderer)
    uf.preto.value=preto;uf.tempo.value=t%600;uf.areia.value=max(veuA,vento.forca*(modo==='espaco'?0:.42));uf.corAreia.value.copy(vento.cor);uf.branco.value=min(.9,clarao);uf.dor.value=sofreu;renderer.setRenderTarget(null);renderer.render(folha,plana);if(!fora&&!dePe&&!deFora&&!aB)cab.desenha(null,1-preto)
    renderer.setRenderTarget(era);renderer.autoClear=au;mostra(fov)
  }
  // A shot tells on whoever it meets: by its weight, and frozen where they stand if it is that kind.
  function fere(f,o,dir){
    if(f.boss||f.guard>0)pe.luta.mundo.strike(f,'jab',dir);else{const era=f.mode;f.golpeN=(f.golpeN??0)+1;if(o.dano>=1){f.v.copy(dir).multiplyScalar(2.2+o.dano);f.v.y=max(f.v.y,1.5);if(era!=='held'){f.mode='reel';f.age=0;f.wait=.28+.12*o.dano;f.spin=0}}}
    f.hp-=o.dano;if(o.de.gela&&!f.boss&&f.hp>0){f.mode='bound';f.free=o.de.gela;f.wraps=0;f.gelado=true}
    if(f.hp<=0&&f.mode!=='gone')pe.luta.finish(f)
  }
  function estoura(at,o){const p=at.clone();po.roda(p,leve?5:11,6,1.5,.7,o.cor,.8);po.solta(p,V(0,0,0),3,.22,o.cor,{brasa:true});som('estouro');for(const f of [...pe.luta.foes]){if(!pe.luta.alive(f))continue;a.copy(f.p);a.y+=.9*f.size;const d=a.distanceTo(p);if(d<o.de.estoura+.5*f.size)fere(f,{...o,dano:o.dano*(1-.5*d/o.de.estoura)},a.sub(p).setY(0).normalize().clone())}}
  function acerta(o,p,q){
    if((o.de==='nave'||o.de==='mau')&&gue.acerta(o,p,q))return true;if(modo==='espaco')return false
    // Whoever is in its way comes before what they stand on.
    if(pe)for(const f of pe.luta.foes){if(!pe.luta.alive(f))continue;a.copy(f.p);a.y+=.95*f.size;const d=b.copy(q).sub(p),l=d.length(),k=clamp(a.clone().sub(p).dot(d)/(l*l||1),0,1);if(d.multiplyScalar(k).add(p).distanceTo(a)<.75*f.size+o.raio){fere(f,o,V(q.x-p.x,0,q.z-p.z).normalize());if(o.de.estoura)estoura(a,o);else{po.solta(a,V(0,1,0),1,.2,o.cor,{brasa:true});som('acerto')}return true}}
    // A stone: a few shots and it gives what it had in it.
    if(!dono.m.estacao&&(o.de==='nave'||o.de!=='mau')){const r=mato?.bate(p,q,o.dano);if(r){po.solta(q,V(0,1,0),1,.2,o.cor,{brasa:true});if(!r.quebrou)som('acerto');else{
      a.copy(r.p);po.roda(a,leve?5:12,5,1.2,.6,dono.m.poCor??0xd0d0d8,.7);for(let i=0;i<(leve?4:10);i++)po.solta(a,V((Math.random()-.5)*9,3+Math.random()*6,(Math.random()-.5)*9),.9,.16+.1*Math.random(),0x8af4ff,{brasa:true});som('quebra')
      hangar.poe(.02*r.n);base.ganha({metal:3*r.n,cristal:r.n});conta.fez('pedra',r.n);painel.diz(r.n>1?'+'+r.n+' cristais':'+1 cristal',1.3)}return true}}
    const y=terra.chao(q.x,q.z);if(q.y<y){const s=terra.raio(p,q,.05);a.copy(p).lerp(q,s);po.solta(a,V(0,2,0),1.1,.5,dono.m.poCor??0xd0d0d8);po.solta(a,V(0,.5,0),.7,.16,o.cor,{brasa:true});if(o.de.estoura)estoura(a,o);return true}
    if(pe&&pe.jogo.motor.geo.query(q.x-.2,q.z-.2,q.x+.2,q.z+.2,[],q.y-.2,q.y+.2).some(s=>s.camera&&s!==chaoNave)){po.solta(q,V(0,.5,0),.7,.16,o.cor,{brasa:true});if(o.de.estoura)estoura(a.copy(q),o);return true}
    return false
  }
  function frame(dt){
    // Its hero is at the stick of something, or away: so is the little friend.
    if(pe?.bicho&&!pe.jogo.actor.root.visible)pe.bicho.some()

    if(!on)return;{const d=!!document.querySelector('dialog.guia[open]');if(d!==sobre){if(d){if(!parado){parado=true;sobre=true}}else{parado=false;sobre=false}}}dt=min(.1,dt);t+=dt;const d=parado&&!tri?.on?0:dt
    // (The line is only listened to where there is somewhere to go with it.)
    if(tri&&(ouvindo-=dt)<0){ouvindo=1.5;if(bor.on||dono?.id==='porto')tri.ouve();else tri.cala()}
    if(escurece){const e=escurece;e.t+=dt;if(e.indo){preto=min(1,e.t/.22);if(preto>=1&&!e.fez){e.fez=true;Promise.resolve(e.faz()).then(()=>{e.indo=false;e.t=0},x=>{console.warn(x);e.indo=false;e.t=0})}}else{preto=max(0,1-e.t/.35);if(preto<=0)escurece=null}}
    if(!on)return
    bor?.atraca();if(bor?.on)bor.passo(dt);else if(modo==='pe')andaPe(dt);else if(d)anda(d)
    if(pequena)pequena.g.visible=modo==='perto'&&dono?.id==='porto'
    if(modo!=='espaco'){
      const p=modo==='pe'?pe.jogo.motor.position:null;vila.passo(d,p??nave.p,p);mato.segue(olho.lengthSq()?olho:nave.p,altChao,p);fauna.passo(d,p??(olho.lengthSq()?olho:nave.p),altChao,p);const pousos=[];for(const v of vila.lista)if(v.feito&&hypot(v.x-nave.p.x,v.z-nave.p.z)<5200)pousos.push(...v.pousos);if(!dono.m.fundo)voltas.passo(d,pousos,p??nave.p,dono.m.poCor,dono.m.estacao?{most:leve?2:6,cheio:leve?1:3,pare:!!dono.m.mal||gue.brigando}:{most:leve?1:4,cheio:leve?1:2,ceu:pousos.length?leve?1:4:0,piso:vila.lista.find(v=>v.pousos.length)?.y??0})
      if(d)mis.passo(d,{eu:p,alcance:veic?.dentro?veic.atual.robo?4.8:3.6:nado?.on?2.6:1.9,nave:modo==='perto'&&fase==='voo'?nave.p:p&&dono.m.fundo&&(nado.on||veic.dentro)?p:null,carro:p&&veic?.dentro?p:null,chama:dono.m.fundo?chamaMar:pe.chama,vivo:presente})
      if(modo==='pe'){const o=veic.atual,r=o?.leitura;snd.passo(d,o&&!o.robo?{gas:.10+.55*(r?.gas>0?r.gas:0)+(r?.turbo?.35:0),v:clamp((r?.v??0)/60,0,1),vivo:.55,vento:clamp((r?.v??0)/50,0,1)*.5}:{gas:0,v:0,vivo:0,vento:0})}
    }
    ondeSoa(dt);veuA*=exp(-dt*1.6);if(veuA<.004)veuA=0;if(modo!=='espaco'&&dono?.m.tempestade){const p=modo==='pe'?pe.jogo.motor.position:null;vento.passo(d,{olho,eu:p,alt:altChao,calmo:!parado&&!gue.atual&&!(mis.atual&&mis.atual.p?.tipo!=='volta'),joga:carona})}
    cad?.passo(d,{aqui:modo!=='espaco'&&dono?.id==='porto'&&!bor?.on,eu:modo==='pe'?pe.jogo.motor.position:null,quem:quem?.id,camera:{position:olho},conversa:painel.aberto||!!document.querySelector('.fala')});gue?.passo(d);sofreu*=exp(-dt*4.5);clarao*=exp(-dt*2.2);bolas.passo(d,acerta);po.passo(d);painel.passo(dt);if(on&&!mudo)desenha(d)
  }
  return eu
}
