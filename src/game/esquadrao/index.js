// The Esquadrão Dino, in the Cidade dos Heróis: a mission in two chapters.
// Soldiers of clay in the square, a bar that fills with every blow, the suits
// called for; a villain who loses and grows; six dinosaurs that come when they
// are called and make one giant of themselves; and the giants' own fight, with
// whoever else of the family is about inside it, at the guns.
//
// One phone runs it (gigante.js for the fight of the giants); the others hear
// of it ten times a second over the line that is there already (junto/luta.js)
// and say what they hit.
import * as T from 'three'
import {leve} from '../../leve.js'
import {ESQUADRAO,membro,corDe,traje,jaqueta,emprestimo} from './quem.js'
import {gigantes,canhao,LUGARES,GOLPES_E,ESCALA} from './gigante.js'
import {dinotita} from './dinos.js'
import {lordeEscoria,maremoto,boneco,DA_RUA,ELAS} from './viloes.js'
import {VILOES} from '../brawl/invasores.js'
import {escolher,roupaDe,vestir,premiar} from '../roupas.js'
import {liberta,livre,empresta} from '../libertos.js'
import {figura} from '../alianca/gente.js'
import {MODOS} from '../brawl/estilos.js'
import {sounds} from '../brawl/sounds.js'
import {fala} from '../ui/fala.js'
import {icone} from '../ui/icones.js'
import {largavel} from '../ui/larga.js'
import {anota,marcada,feitas} from '../missao/index.js'
import {STREET} from '../../places/index.js'
import {VIRA} from '../../heroi/poses-esquadrao.js'
import './esquadrao.css'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),UP=V(0,1,0),{sin,cos,min,max,abs,hypot,atan2,exp,PI,random,floor}=Math,clamp=(x,a,b)=>max(a,min(b,x)),gira=a=>atan2(sin(a),cos(a)),suave=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
// The square with the sun on its floor, its obelisk in the middle; where the light is that calls them; how far they may go in it.
export const PRACA=V(12.5,STREET,664.5),FAROL=V(12.5,STREET,689),RAIO=26
// Whoever it is this time: drawn by lot, one at a time.
const CACOS='Bate neles pra encher a energia do bracelete. Cheia, toca na pata e vira Dino!'
const DELES={escoria:{nome:'Lorde Escória',abre:['Alerta no centro! O Lorde Escória saiu da fornalha com um exército de Cacos: soldados de barro com fogo por dentro.',CACOS]},
  maremoto:{nome:'Maremoto',mar:true,abre:['O Maremoto voltou! Ele seguiu a gente desde o rio de Nova York e mandou os bichos dele na frente.',CACOS]}}
const TODOS=['escoria','maremoto',...DA_RUA]
const capitulo=id=>{const nome=DELES[id]?.nome??VILOES[id]?.nome??'Vilão';return {id,nome,ela:ELAS.has(id),mar:!!DELES[id]?.mar,abre:DELES[id]?.abre??['Alerta no centro! '+nome+' tá solt'+(ELAS.has(id)?'a':'o')+' na cidade e alugou os Cacos, os soldados de barro.',CACOS+' E cuidado: nessa cidade todo vilão que perde fica gigante.'],ondas:[[7,0],[9,DELES[id]?.mar?0:2]]}}
const ESTADOS=['livre','ondas','chefe','rua','cresce','chama','pose','une','luta','vence']

export function esquadrao({ctx,game,become,trocar}){
  const {motor,fight,suit}=game,low=!!ctx.low,a=V(),b=V(),c=V()
  const toca=(n,...x)=>ctx.brawlSound?.(sounds[n]?.(...x)),diz=(s,t=2.6)=>fight.tell(s,t),anel=(p,r,t=.45,cor=[1.6,1.3,.6])=>suit.ring(p.clone(),r,t,cor),sente=f=>ctx.brawlFeel?.(f)
  const chaoDe=(x,z)=>motor.below(x,STREET+3,z,8)?.y??STREET
  const material=ctx.material({side:T.DoubleSide,dynamic:true,name:'Esquadrão Dino'})

  // --- The light that calls ---------------------------------------------------------------------------------
  const matF=new T.ShaderMaterial({name:'Farol do esquadrão',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},cor:{value:new T.Color(1.5,1.05,.28)}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;uniform vec3 cor;varying vec2 q;void main(){float a=(1.-q.y)*(1.-q.y)*(.7+.3*sin(q.y*36.-t*5.));gl_FragColor=vec4(cor*a*.6,1.);}'})
  const farol=new T.Group();for(const [r0,r1,h] of [[2.3,2.3,1.6],[.8,1.1,80]]){const m=new T.Mesh(new T.CylinderGeometry(r0,r1,h,28,1,true).translate(0,h/2,0),matF);m.frustumCulled=false;m.renderOrder=4;farol.add(m)}
  farol.position.copy(FAROL);farol.userData.dynamic=true;ctx.scene.add(farol)
  // The ring that keeps the first fight in the square.
  const cerca=new T.Mesh(new T.CylinderGeometry(RAIO,RAIO,5,48,1,true).translate(0,2.5,0),matF.clone());cerca.material.uniforms={t:matF.uniforms.t,cor:{value:new T.Color(.25,.8,1.3)}};cerca.position.copy(PRACA);cerca.visible=false;cerca.frustumCulled=false;cerca.renderOrder=4;cerca.userData.dynamic=true;ctx.scene.add(cerca)

  // --- Made when first wanted: the machines, the villains ------------------------------------------------------
  let tita=null,gig=null,arma=null;const viloes={}
  // What the others are told once: [n, name, ...]. Kept a moment, and said again with every word.
  let evs=[],evN=0
  const conta=(...x)=>{if(!dono)evs.push({n:++evN,ate:t+1.1,x})}
  function prepara(){
    if(tita)return;tita=dinotita(material,{sombra:!low})
    ctx.scene.add(tita.grupo);arma=canhao(material);ctx.scene.add(arma)
    gig=gigantes({ctx,game,tita,material,toca,diz,golpeia,eventos:conta})
  }
  async function vilao(id){if(!viloes[id])viloes[id]=id==='maremoto'?await maremoto(ctx):id==='escoria'?lordeEscoria(ctx,material):boneco(ctx,id,capitulo(id).nome);prepara();gig.vilao=viloes[id];return viloes[id]}

  let estado='livre',t=0,idade=0,cap=capitulo('escoria'),onda=0,energia=.35,auto=marcada('esquadrao'),descanso=0,falando=false,ocupado=false,dono=null,convite=0,filme=null,tempoFaixa='',visto=0,primeiro=true
  const on=()=>estado!=='livre'
  const perto=()=>hypot(motor.position.x-PRACA.x,motor.position.z-PRACA.z)
  const gente=()=>1+(fight.rede?.amigos?.filter(s=>hypot(s.motor.position.x-PRACA.x,s.motor.position.z-PRACA.z)<260).length??0)
  const muda=e=>{estado=e;idade=0;arruma()}

  // --- Who is who, and in what -----------------------------------------------------------------------------------
  // The colours are lent for as long as it lasts, and so are the six.
  let antes=null
  const morfado=()=>{const r=roupaDe(game.playing);return !!r?.dino&&r.corpo==='heroi'}
  const minha=()=>corDe(game.playing,roupaDe(game.playing).id)
  function pega(){
    if(antes)return;antes={quem:game.playing,poder:game.suit.id,roupas:{}};for(const id of new Set([...ESQUADRAO.map(m=>m.id),game.playing]))antes.roupas[id]=roupaDe(id).id
    emprestimo.on=true;empresta(ESQUADRAO.map(m=>m.id))
  }
  async function devolve(){
    if(!antes)return;const era=antes;antes=null;emprestimo.on=false;empresta([])
    for(const [id,r] of Object.entries(era.roupas))if(id!==game.playing||!escolher(id,roupaDe(id).id))escolher(id,r)
    if(!livre(game.playing))await become(era.quem).catch(()=>{});else game.suit.dress(game.actor)
    if(roupaDe(game.playing).poder==null&&game.suit.id!==era.poder)game.suit.wear(era.poder)
  }
  const veste=dino=>{const m=minha();return trocar(dino?traje(m):jaqueta(m))}
  // The next of the squad, where this one stands.
  async function troca(){
    if(ocupado||!['ondas','chefe','rua'].includes(estado))return;ocupado=true
    try{
      const era=morfado(),l=[...new Set([...(membro(antes?.quem)?[]:[antes?.quem]),...ESQUADRAO.map(m=>m.id)])].filter(Boolean),id=l[(l.indexOf(game.playing)+1)%l.length],m=corDe(id),p=motor.position.clone()
      escolher(id,era?traje(m):jaqueta(m));await become(id);if(roupaDe(id).poder&&game.suit.id!=='corda')game.suit.wear('corda');game.suit.dress(game.actor)
      const k=new T.Color(m.hex);anel(p.setY(p.y+.3),4,.4,[k.r*2.4,k.g*2.4,k.b*2.4]);toca('arremate');for(const f of fight.foes)if(fight.alive(f)&&f.p.distanceTo(motor.position)<4.6)fight.mundo.strike(f,'giratoria',V().subVectors(f.p,motor.position).setY(0).normalize())
      chamaAliados()
    }catch(e){console.warn('Troca',e)}finally{ocupado=false;arruma()}
  }
  // The watch, the tap on it, a light of their own colour, and the suit: theirs, and that of whoever is with them.
  const TEMPO=2.5
  let virando=null
  function vira(){
    if(energia<1||ocupado||virando)return;if(morfado())return equipe();energia=0;ocupado=true;const m=minha();motor.velocity.set(0,0,0);virando={t:0,m};pose={kind:m.vira,u:0,side:1,w:1,T:TEMPO,dura:TEMPO*.96}
    // (Nobody hits somebody who is looking at their watch.)
    anel(motor.position.clone().setY(motor.position.y+.2),5,.4,[.6,1.6,2.2]);for(const f of fight.foes)if(fight.alive(f)&&!f.chefe&&f.p.distanceTo(motor.position)<5){fight.mundo.strike(f,'giratoria',V().subVectors(f.p,motor.position).setY(0).normalize())}
    fight.state.paz=true;toca('toca');for(const al of aliados.values())if(!al.some){const q=corDe(al.id);al.golpe=null;al.pose={kind:q.vira,t:-.10*random(),m:q,foi:false}}arruma()
  }
  function passoVira(dt){
    const W=virando;if(!W)return;W.t+=dt;const u=W.t/TEMPO,m=W.m,k=new T.Color(m.hex),cor=[k.r*2.6,k.g*2.6,k.b*2.6],p=motor.position
    if(u>.28&&!W.bip){W.bip=true;toca('pronto');toca('carga');anel(p.clone().setY(p.y+1.1*(game.actor.tall??1)),.9,.35,cor)}
    if(u>VIRA&&!W.foi){W.foi=true;veste(true);toca('suit');toca('arremate');sente(true);for(let i=0;i<5;i++)suit.ring(p.clone().setY(p.y+.15+i*.45),1.5+i*.35,.5+.05*i,cor)}
    if(u>.66&&!W.grita){W.grita=true;toca('rugido');fight.ganchos.pop(p.clone().setY(p.y+2.2),m.grito.toUpperCase());diz(m.nome+', '+m.arma+'! O botão da arma atira.',3);suit.ring(p.clone().setY(p.y+.2),6.5,.5,cor);sente(true)}
    if(u>=1){virando=null;ocupado=false;if(!filme)game.lens.reset({yaw:motor.yaw+PI,pitch:.12,zoom:6});arruma()}
  }
  // All six at once, over everything near.
  function equipe(){
    energia=0;const p=motor.position.clone();fight.devagar(.7);toca('arremate');toca('estrondo');sente(true);ESQUADRAO.forEach((m,i)=>{const k=new T.Color(m.hex);suit.ring(p.clone().setY(p.y+.2+i*.3),5+i*1.3,.55+.05*i,[k.r*2.4,k.g*2.4,k.b*2.4])});fight.ganchos.pop(p.clone().setY(p.y+2.4),'ESQUADRÃO DINO!')
    for(const f of [...fight.foes])if(fight.alive(f)&&f.p.distanceTo(p)<15){const d=V().subVectors(f.p,p).setY(0).normalize();fight.mundo.strike(f,'furacao',d);if(f.chefe===apiChefe)fereChefe(26);else fight.mundo.strike(f,'upper',d)}arruma()
  }
  let pose=null

  // --- The rest of the squad --------------------------------------------------------------------------------------
  // Whoever nobody is playing goes along by themselves: in the mission, and
  // in any fight there is in this city. They drop in, and when it is over they
  // are off again.
  const aliados=new Map(),MAIS=leve?2:low?3:5
  function aliado(id){
    const al={id,ator:null,p:V(),v:V(),yaw:0,golpe:null,pose:null,folga:random(),tiro:1+2*random(),t:0,some:true,alto:0,vem:0,acao:{mode:'ground',age:0,velocity:null,anchor:null,runWall:null,wall:null,hand:1,tension:0,impact:0,touchdown:Infinity,clearance:0,catchAge:Infinity,releaseAge:Infinity},
      veste(dino=morfado()||!!filme||!on()){const m=corDe(id);al.dino=dino;if(al.ator)vestir(al.ator,'corda',dino?traje(m):jaqueta(m))}};al.acao.velocity=al.v
    figura(ctx,id).then(f=>{f.root.removeFromParent();ctx.scene.add(f.root);al.ator=f;f.root.visible=false;al.veste(al.dino)}).catch(e=>console.warn('Esquadrão',id,e));return al
  }
  const faltam=()=>{const cor=minha().cor,ja=new Set((ctx.familia?.gente??[]).filter(g=>g.here&&g.far<200).map(g=>g.hero));return ESQUADRAO.filter(m=>m.cor!==cor&&m.id!==game.playing&&!ja.has(m.id))}
  function chamaAliados(ajuda=false){
    const quer=ajuda||['ondas','chefe','rua'].includes(estado)?faltam().slice(0,max(0,MAIS-(gente()-1))).map(m=>m.id):[];let k=0
    for(const id of quer){let al=aliados.get(id);if(!al)aliados.set(id,al=aliado(id));k++;if(al.some){const w=motor.yaw+PI+(k-(quer.length+1)/2)*.75,d=3.2+random();al.p.set(motor.position.x+sin(w)*d,motor.position.y,motor.position.z+cos(w)*d);al.v.set(0,0,0);al.some=false;al.sai=false;al.alto=16+3*k;al.vem=-.14*k}al.veste()}
    for(const [id,al] of aliados)if(!quer.includes(id)&&!al.some){if(filme){al.some=true}else al.sai=true}
  }
  // In the streets, outside the mission: once a fight is under way, and for a little after it.
  let calor=0,juntos=false
  function ajuda(dt){
    const q=motor.position,chao=motor.action.mode==='ground'||motor.action.mode==='land',b_=!game.second&&!ctx.casa?.dentro&&!ctx.nave?.dentro&&!ctx.carro?.dentro&&fight.foes.some(f=>!f.wall&&!f.fly&&fight.alive(f)&&f.p.distanceTo(q)<24&&abs(f.p.y-q.y)<5)
    calor=clamp(calor+(b_?chao?dt:0:-dt),-5,2);if(!juntos&&calor>1.3&&b_){juntos=true;calor=2;chamaAliados(true);diz('O Esquadrão Dino chegou pra ajudar!',2.2);toca('voa')}else if(juntos&&(calor<-4.5||[...aliados.values()].every(a=>a.some))){juntos=false;for(const al of aliados.values())al.sai=true}
  }
  const chaoAl=al=>motor.below(al.p.x,al.p.y+2.2,al.p.z,40)?.y??al.p.y
  function passoAliados(dt){
    for(const al of aliados.values()){
      if(al.some||!al.ator||filme)continue
      const A=al.ator;al.t+=dt
      // Down out of the sky, and back up into it.
      if(al.sai){al.alto+=(al.sobe=(al.sobe??6)+40*dt)*dt;if(al.alto>26){al.some=true;al.sobe=null;A.root.visible=false;continue}}else if(al.alto>0){if((al.vem+=dt)<0){A.root.visible=false;continue}al.cai=(al.cai??4)+46*dt;al.alto-=al.cai*dt;if(al.alto<=0){al.alto=0;al.cai=null;const k=new T.Color(corDe(al.id).hex);anel(al.p.clone().setY(al.p.y+.1),1.7,.3,[k.r*2.2,k.g*2.2,k.b*2.2]);toca('pouso',.5)}}
      const ar=al.alto>0;let f=null,l=1e9,d=1,ate=4
      if(!ar&&!al.pose){
        for(const o of fight.foes)if(fight.alive(o)&&!o.wall){const e=o.p.distanceTo(al.p)+(o.perto===al?-3:0);if(e<l&&e<30&&abs(o.p.y-al.p.y)<6){l=e;f=o}}
        if(al.golpe&&(al.golpe.t+=dt)>al.golpe.T)al.golpe=null
        const alvo=f?f.p:motor.position,dx=alvo.x-al.p.x,dz=alvo.z-al.p.z;d=hypot(dx,dz)||1;ate=f?1.5+.35*(f.size??1)+(f.chefe?1.2:0):3.4;al.yaw+=gira(atan2(dx,dz)-al.yaw)*min(1,10*dt)
        const vel=al.golpe||d<ate?0:min(f?8:10,2+d);al.v.x+=(dx/d*vel-al.v.x)*min(1,9*dt);al.v.z+=(dz/d*vel-al.v.z)*min(1,9*dt)
        // (They do not stand in one another.)
        for(const o of aliados.values())if(o!==al&&!o.some){const x=al.p.x-o.p.x,z=al.p.z-o.p.z,e=hypot(x,z);if(e<1.5&&e>.01){al.v.x+=x/e*8*dt;al.v.z+=z/e*8*dt}}
        const x=al.p.x+al.v.x*dt,z=al.p.z+al.v.z*dt;if(motor.clear(x,al.p.y+.35,z)){al.p.x=x;al.p.z=z}else al.v.multiplyScalar(.2)
        if(al.p.distanceTo(motor.position)>45&&motor.action.mode==='ground'){al.p.copy(motor.position).add(V((random()-.5)*6,0,(random()-.5)*6));al.alto=14;al.vem=0}
        if(f&&al.dino&&(al.tiro-=dt)<0&&d>3&&!al.golpe){al.tiro=2.4+2.6*random();ctx.armas?.atira(al.p,al.yaw,corDe(al.id),A.tall??1);al.golpe={kind:'direto',t:0,T:.34,u:0,side:1,aim:V(dx/d,0,dz/d),w:1,phase:0,foi:true}}
        else if(f&&!al.golpe&&d<ate+.5&&(al.folga-=dt)<0){const G=MODOS[al.id]?.ground??['jab','direto'];al.golpe={kind:G[floor(random()*min(6,G.length))],t:0,T:.44,u:0,side:random()<.5?1:-1,aim:V(dx/d,0,dz/d),w:1,phase:0,f};al.folga=.6+.9*random()}
        if(al.golpe&&!al.golpe.foi&&al.golpe.t>.19){al.golpe.foi=true;const o=al.golpe.f;if(fight.alive(o)&&o.p.distanceTo(al.p)<ate+1.4)fight.deFora(o,'golpe',{kind:'jab',dir:al.golpe.aim.clone(),k:1,p:al.p})}
      }else if(al.pose){const q=al.pose;q.t+=dt;al.v.set(0,0,0);if(!q.foi&&q.t>TEMPO*VIRA){q.foi=true;al.veste(true);const k=new T.Color(q.m.hex);for(let i=0;i<3;i++)anel(al.p.clone().setY(al.p.y+.2+.6*i),1.5+.4*i,.5,[k.r*2.4,k.g*2.4,k.b*2.4])}if(q.t>TEMPO)al.pose=null}
      const y=chaoAl(al);al.p.y+=(y-al.p.y)*min(1,14*dt)
      A.root.visible=true;A.root.position.copy(al.p).y+=al.alto;A.root.rotation.y=al.yaw;if(al.golpe)al.golpe.u=al.golpe.t/al.golpe.T
      A.blow=al.pose?{kind:al.pose.kind,u:clamp(al.pose.t/(TEMPO*.96),0,1),side:1,w:1}:al.golpe;al.acao.age=al.t;al.acao.mode=ar?'air':'ground';A.ante?.(ctx.camera.position);A.update(al.t,dt,hypot(al.v.x,al.v.z),false,al.acao)
    }
  }

  // --- The villain while he is still small ----------------------------------------------------------------------------
  const Q={on:false,hp:1,max:120,p:V(),yaw:0,mag:0,passo:0,ato:null,espera:1,t:0,v:V(),n:0}
  const apiChefe={struck(f,n,forte){
    const p=a.copy(Q.p).setY(Q.p.y+2).lerp(b.copy(motor.position).setY(motor.position.y+1.2),.35).clone();fight.ganchos.flash(p,forte?1:.65);if(forte||random()<.35)fight.ganchos.pop(p,['POW!','TUM!','CRÁC!','PÁ!'][floor(random()*4)]);toca(forte?'heavy':'hit',1);toca('clang');sente(forte)
    dono?rede('c',+n.toFixed(1)):fereChefe(n)}}
  const sombra={boss:true,giant:'escoria',kind:'escoria',chefe:apiChefe,p:V(0,-900,0),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size:1.7,big:true,mode:'gone',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,hits:0,pose:null,raio:.5}
  function fereChefe(n){if(!Q.on||dono||estado!=='chefe')return;Q.hp=max(0,Q.hp-n/Q.max);if((Q.soma=(Q.soma??0)+n)>16&&!Q.ato){Q.soma=0;Q.ato={nome:'dor',t:0,bateu:true}}if(Q.hp<=0)cresce()}
  const DURA=.72                                         // what he does is quicker at this size
  function passoChefe(dt){
    Q.t+=dt;const A=Q.ato,G=A&&GOLPES_E[A.nome];if(Q.on&&!dono){
      let alvo=motor.position,l=Q.p.distanceTo(alvo),quem=fight.self;for(const s of fight.rede.amigos??[]){const d=Q.p.distanceTo(s.motor.position);if(d<l){l=d;alvo=s.motor.position;quem=s}}
      const rumo=atan2(alvo.x-Q.p.x,alvo.z-Q.p.z);Q.p.addScaledVector(Q.v,dt);Q.v.multiplyScalar(exp(-5*dt));let anda=0
      if(A){A.t+=dt;const u=A.t/(G.T*DURA);if(u<.4&&A.nome!=='dor')Q.yaw+=gira(rumo-Q.yaw)*min(1,5*dt)
        if(!A.bateu&&u>=G.bate){A.bateu=true;const f=V(sin(Q.yaw),0,cos(Q.yaw)),p=Q.p.clone().addScaledVector(f,A.nome==='pisa'?0:2.4).setY(Q.p.y+.15),r=A.nome==='pisa'?5.2:3.1;anel(p,r,.35,[2.2,.8,.3]);toca('quake',.7);if(A.nome!=='varre')suit.racha?.(p.clone(),A.nome==='pisa'?3:1.8,UP,6);for(const s of [fight.self,...(fight.rede.amigos??[])])if(s.motor.position.distanceTo(p)<r&&s.motor.position.y<Q.p.y+(A.nome==='pisa'?.9:2.6))s.struck(sombra,V().subVectors(s.motor.position,Q.p).setY(0).normalize())}
        if(u>=1)Q.ato=null}
      else{Q.yaw+=gira(rumo-Q.yaw)*min(1,4*dt);if(l>3.2){anda=1;Q.p.x+=sin(Q.yaw)*4.4*dt;Q.p.z+=cos(Q.yaw)*4.4*dt}if((Q.espera-=dt)<0&&l<6.5){Q.espera=1+.8*random();Q.n++;Q.ato={nome:['cutelo','varre','pisa'][Q.n%3],t:0,bateu:false}}void quem}
      Q.mag+=(anda-Q.mag)*min(1,8*dt);b.subVectors(Q.p,PRACA).setY(0);const d=b.length();if(d>RAIO-2)Q.p.addScaledVector(b,(RAIO-2-d)/d);b.set(Q.p.x-12.5,0,Q.p.z-664);if(b.length()<4.6)Q.p.addScaledVector(b.normalize(),4.6-hypot(Q.p.x-12.5,Q.p.z-664));Q.p.y=chaoDe(Q.p.x,Q.p.z)
    }else if(A){A.t+=dt;if(A.t>G.T*DURA)Q.ato=null}
    Q.passo+=dt*7.5*Q.mag;const E=viloes.escoria;if(E)E.pequeno({p:Q.p,yaw:Q.yaw,mag:Q.mag,passo:Q.passo,ato:Q.ato?.nome,u:Q.ato?min(1,Q.ato.t/(GOLPES_E[Q.ato.nome].T*DURA)):0,t:Q.t,escala:1})
    sombra.p.copy(Q.p);sombra.yaw=Q.yaw;const la=Q.on&&estado==='chefe';sombra.mode=la?'stand':'gone';if(la&&!fight.foes.includes(sombra))fight.foes.push(sombra);fight.mundo.barra(la,Q.hp,'LORDE ESCÓRIA')
  }
  function someChefe(){Q.on=false;sombra.mode='gone';const i=fight.foes.indexOf(sombra);if(i>=0)fight.foes.splice(i,1);fight.mundo.barra(false)}

  // --- The film between ---------------------------------------------------------------------------------------------
  const tela=document.createElement('div');tela.className='dino-tela';tela.hidden=true;tela.innerHTML='<div class="titulo" hidden><b></b><span></span></div><button type="button" class="pula">Pular</button>';document.body.append(tela)
  const titulo=tela.querySelector('.titulo'),pula=tela.querySelector('.pula')
  const letreiro=(x='',y='',cor='#ffc22e')=>{titulo.hidden=!x;if(x){titulo.style.setProperty('--cor',cor);titulo.querySelector('b').textContent=x;titulo.querySelector('span').textContent=y;titulo.querySelector('span').hidden=!y;titulo.style.animation='none';void titulo.offsetWidth;titulo.style.animation=''}}
  const cinema=v=>{document.body.classList.toggle('dino-filme',v);tela.hidden=!v;if(!v)letreiro()}
  for(const e of ['pointerdown','touchstart','mousedown'])pula.addEventListener(e,x=>x.stopPropagation());pula.addEventListener('click',e=>{e.stopPropagation();if(filme)filme.pulou=true})
  // All six in a line, each with their pose; the dinosaurs; the giant.
  const LINHA=V(12.5,STREET,681),ONDE={vermelho:[0,0],azul:[20,-10],verde:[-20,-10],preto:[-25,10],amarelo:[25,10],rosa:[0,-4]}
  async function comecaFilme(){
    prepara();gig.arrasa(a.copy(PRACA),5,99,0,-1);filme={t:0,quem:[],corte:-1,pulou:false,nome:''};cinema(true);someChefe();limpaRua();fight.street?.clear?.();fight.massa?.limpa?.();ctx.chefaoLigado=fight.state.chefao=true
    if(!morfado()){energia=1;veste(true)}
    const cor=minha().cor,ordem=['amarelo','azul','vermelho','preto','verde','rosa'],F=filme,lugar=i=>V(LINHA.x+(i-2.5)*2.15,0,LINHA.z+abs(i-2.5)*.45)
    F.eu=ordem.indexOf(cor);const p=lugar(F.eu);game.reset({position:[p.x,chaoDe(p.x,p.z)+.02,p.z],heading:0,start:game.t,view:{yaw:0,pitch:.05,zoom:5}})
    for(const al of aliados.values())al.some=true
    // (A weak phone has room for two of them beside whoever plays.)
    const outros=ordem.map((c,i)=>[ESQUADRAO.find(m=>m.cor===c),i]).filter(([m,i])=>i!==F.eu&&m.id!==game.playing).sort((x,y)=>abs(x[1]-F.eu)-abs(y[1]-F.eu)).slice(0,leve?2:5)
    await Promise.race([Promise.all(outros.map(async([m,i])=>{try{let al=aliados.get(m.id);if(!al)aliados.set(m.id,al=aliado(m.id));const f=await figura(ctx,m.id);al.ator=f;al.some=true;f.root.removeFromParent();ctx.scene.add(f.root);al.veste();f.root.visible=true;const q=lugar(i);q.y=chaoDe(q.x,q.z);f.root.position.copy(q);f.root.rotation.y=0;F.quem.push({m,i,f,t:0,acao:{...al.acao,mode:'ground',velocity:V()},b:{kind:m.pose,u:0,side:1,w:1,aim:V(0,0,1)}})}catch(e){console.warn('Pose',e)}})),new Promise(r=>setTimeout(r,low?5000:3500))])
    if(filme!==F)return;F.pronto=true;F.t=0;F.quem.push({m:minha(),i:F.eu,eu:true,t:0});F.quem.sort((x,y)=>x.i-y.i);toca('sirene')
  }
  const CADA=.78
  function passoFilme(dt){
    const F=filme;if(!F)return;if(!F.pronto)return
    F.t+=dt;const n=F.quem.length,T1=n*CADA,T2=T1+1.9,T3=T2+(low?3.2:4.2),T4=T3+3.6
    if(F.pulou&&F.t<T4-.02){F.t=T4;for(const o of F.quem)if(o.f)o.f.root.visible=false}
    // The poses, one after another, and then together.
    if(F.t<T2){
      fight.street?.clear?.();fight.massa?.limpa?.()
      const k=min(n-1,floor(F.t/CADA)),junto=F.t>=T1;if(!junto&&k!==F.corte){F.corte=k;const o=F.quem[k],h=new T.Color(o.m.hex);letreiro(o.m.dino.toUpperCase(),o.m.arma,o.m.css);toca('carimbo');toca('rugido');const p=o.eu?motor.position:o.f.root.position;for(let i=0;i<3;i++)suit.ring(p.clone().setY(p.y+.2+.7*i),1.5+.4*i,.5,[h.r*2.6,h.g*2.6,h.b*2.6])}
      if(junto&&!F.juntos){F.juntos=true;letreiro('ESQUADRÃO DINO!','');toca('arremate');toca('estrondo');sente(true);for(const o of F.quem){o.t=0;const p=V(LINHA.x+(o.i-2.5)*2.6,STREET,LINHA.z-5.5),h=new T.Color(o.m.hex);suit.ring(p.clone().setY(STREET+1),4,.8,[h.r*2.6,h.g*2.6,h.b*2.6]);for(let i=0;i<(low?2:5);i++)ctx.quebra?.nuvem(p.clone().add(V((random()-.5)*2,random(),0)),3+random()*2,1.7,V((random()-.5)*2,5+3*random(),-1),.9);fight.ganchos.flash(p.clone().setY(STREET+2+random()*2),2.6)}}
      for(const [i,o] of F.quem.entries()){const vai=junto||i<=k;if(vai)o.t+=dt;const u=vai?min(1,o.t/.95):0;if(o.eu)pose={kind:o.m.pose,u,side:1,w:1,T:9};else{o.b.u=u;o.f.blow=vai?o.b:null;o.acao.age=F.t;o.f.update(F.t+i,dt,0,false,o.acao)}}
    }
    // The dinosaurs come, each down its own way to the square.
    else if(F.t<T3){
      if(estado!=='une'){muda('une');letreiro('');pose=null;game.actor.root.visible=false;for(const o of F.quem)if(o.f)o.f.root.visible=false;tita.poe('dinos');toca('rugidao')}
      const u=(F.t-T2)/(T3-T2);let i=0
      for(const [cor,d] of Object.entries(tita.dinos)){
        const [x,z]=ONDE[cor],de=cor==='rosa'?[70,110]:cor==='vermelho'?[0,-120]:x>0?[x+26+(z>0?4:0),z>0?130:-130]:[x-20,z>0?130:-130],k=clamp(u*1.25-.05*i,0,1),s=1-(1-k)**2;d.visivel=true;const X=PRACA.x+de[0]+(x-de[0])*s,Z=PRACA.z+de[1]+(z-de[1])*s;d.raiz.position.set(X,STREET+(d.voaAlto=cor==='rosa'?26+44*(1-s):0),Z)
        const dx=x-de[0],dz=z-de[1];d.raiz.rotation.y+=gira((k<.96?atan2(dx,dz):0)-d.raiz.rotation.y)*min(1,dt*6);d.anda=k<.97?1.1*(1-.6*s):max(0,d.anda-dt*3);d.boca=k>=.97?max(0,sin((u-.8)*16))*.9:.15;if(k>=.97&&!d.urro){d.urro=true;toca('roar')}i++
        if(d.anda>.2&&cor!=='rosa'&&random()<dt*5)ctx.quebra?.nuvem(a.set(X,STREET+.4,Z),3,.9,V(0,1,0),.5)
      }
      if(random()<dt*6)toca('passada')
    }
    else if(F.t<T4){
      const u=(F.t-T3)/(T4-T3);if(!F.uniu){F.uniu=true;gig.S.p.set(PRACA.x,STREET,PRACA.z+2);tita.tita.raiz.position.set(PRACA.x,STREET,PRACA.z+2);tita.tita.raiz.rotation.set(0,0,0);gig.S.yaw=0;tita.poe('une');toca('carga');for(const d of Object.values(tita.dinos)){d.anda=0;d.urro=false}}
      tita.une(min(1,u*1.16));for(let i=0;i<6;i++)if(u>.12+i*.11&&F.bip!==i&&(F.bip??-1)<i){F.bip=i;toca('clang');toca('ferro');anel(V(PRACA.x,STREET+4+i*5,PRACA.z+2),11,.35,[.7,2,2.4]);sente(false)}
      if(u>.86&&!F.nome_){F.nome_=true;letreiro('DINOTITÃ!','Seis dinos, um gigante');toca('arremate');toca('estrondo');sente(true);for(let i=0;i<3;i++)anel(V(PRACA.x,STREET+2+i*12,PRACA.z+2),26+6*i,.7,[2.4,1.9,.5])}
    }else return acabaFilme()
    tita.passo(dt)
  }
  function acabaFilme(){
    for(const o of filme.quem)if(o.f){o.f.root.visible=false;o.f.blow=null}for(const d of Object.values(tita.dinos))d.urro=false
    filme=null;pose=null;cinema(false);tita.poe('tita');const E=V(PRACA.x-4,STREET,PRACA.z-38);gig.comeca(V(PRACA.x,STREET,PRACA.z+16),E,{gente:gente()});lugares.length=LUGARES.length;lugares.fill(null);muda('luta');game.lens.reset({yaw:gig.S.yaw+PI+.45,pitch:.10,zoom:6});conta('i')
    diz(primeiro?'Soco é a espada. O raio é o canhão. A mão pega prédio!':'Vamos lá, Dinotitã!',4);primeiro=false
  }
  function filmaFilme(camera){
    const F=filme;if(!F?.pronto)return false;const n=F.quem.length,T1=n*CADA,T2=T1+1.9,T3=T2+(low?3.2:4.2),T4=T3+3.6,em=camera.aspect<1
    if(F.t<T1){const o=F.quem[min(n-1,floor(F.t/CADA))],u=(F.t%CADA)/CADA,p=o.eu?motor.position:o.f.root.position,h=(o.eu?game.actor.tall:o.f.tall)??1,l=(em?3.3:2.9)*(.55+.45*h)-.25*u;camera.position.set(p.x+.55-.5*u,p.y+.75*h,p.z+l);camera.lookAt(p.x,p.y+1.02*h,p.z);camera.fov=46}
    else if(F.t<T2){const u=(F.t-T1)/(T2-T1);camera.position.set(LINHA.x+1.5-3*u,STREET+.7,LINHA.z+(em?15:8.6)+.6*u);camera.lookAt(LINHA.x,STREET+(em?2:1.7),LINHA.z);camera.fov=em?58:54}
    else if(F.t<T3){const u=(F.t-T2)/(T3-T2);camera.position.set(PRACA.x+40.5-2*u,STREET+4+10*u,PRACA.z+(em?74:54)-8*u);camera.lookAt(PRACA.x+(em?6:3)*(1-u),STREET+10+2*u,PRACA.z-10*(1-u));camera.fov=58}
    else{const u=clamp((F.t-T3)/(T4-T3),0,1),q=suave(u);camera.position.set(PRACA.x+38-30*q,STREET+14+(em?10:6)*q,PRACA.z+(em?66:46)-(em?4:-2)*q);camera.lookAt(PRACA.x,STREET+12+5*u,PRACA.z+2);camera.fov=56}
    return true
  }

  // --- Inside ----------------------------------------------------------------------------------------------------------
  // Who has which gun: [id, name]. Whoever runs it is at the wheel.
  const lugares=new Array(LUGARES.length).fill(null);let meuLugar=null,tiros=0,cad=0,dentro=false,pediu=0;const falas=new Map()
  const eu=()=>ctx.familia?.me??'eu'
  function golpeia(n,x,p){if(n==='d')rede('d',+x.toFixed(1),Math.round(p.x),Math.round(p.y),Math.round(p.z));else rede('n',x)}
  const rede=(...x)=>{if(dono)fight.rede.esquadrao?.(...x)}
  function atiraLugar(dt,i){
    if((cad-=dt)>0||!i.cord&&!i.hit)return;cad=.17;const w=game.lens.yaw,pt=game.lens.pitch;tiros++;gig.boca(meuLugar,a);const d=b.set(-sin(w)*cos(pt),-sin(pt),-cos(w)*cos(pt)),e=gig.S.e.p
    // (Near enough counts as at him: it is a phone, and everything moves.)
    c.set(e.x,STREET+clamp(a.y-STREET+d.y*a.distanceTo(c.set(e.x,a.y,e.z)),4,30),e.z).sub(a).normalize();if(c.dot(d)>.982)d.lerp(c,.7).normalize()
    const s=tiros%2?1:-1;a.addScaledVector(d,3.2);a.x+=cos(w)*s*.52;a.z-=sin(w)*s*.52;gig.atira(a,d,'arma',true);arma.userData.recua=1;toca('laser'in sounds?'laser':'zap',.6)
  }

  // --- On the screen: what there is to press, and how they both are ---------------------------------------------------------
  const barra=document.createElement('div');barra.className='dino-botoes';barra.hidden=true
  barra.innerHTML=`<button type="button" data-k="dino" class="carga"><i></i>${icone('pata')}<span>Dino!</span></button><button type="button" data-k="troca">${icone('dois')}<span>Trocar</span></button><button type="button" data-k="ver">${icone('olho')}<span>Visão</span></button><button type="button" data-k="sai">${icone('crianca')}<span>Sair</span></button>`
  const chama=document.createElement('button');chama.type='button';chama.className='dino-chama';chama.hidden=true;chama.innerHTML=icone('pata')+'<span>Chamar os dinos!</span>'
  const duelo=document.createElement('div');duelo.className='dino-duelo';duelo.hidden=true;duelo.innerHTML='<div class="nos"><b>DINOTITÃ</b><u><i></i></u></div><div class="ele"><b></b><u><i></i></u></div>'
  const mira=document.createElement('div');mira.className='dino-mira';mira.hidden=true;mira.innerHTML='<i></i>'
  const visor=document.createElement('div');visor.className='dino-visor';visor.hidden=true;visor.setAttribute('aria-hidden','true')
  const faixa=document.createElement('div');faixa.className='missao-faixa';faixa.hidden=true;faixa.setAttribute('role','status')
  document.body.append(barra,chama,duelo,mira,visor,faixa)
  const saida=largavel(faixa,()=>{para();diz('Missão largada. O farol espera na praça!',2.6)})
  const B=Object.fromEntries([...barra.children].map(x=>[x.dataset.k,x])),[vidaN,vidaE]=duelo.querySelectorAll('i'),nomeE=duelo.querySelector('.ele b')
  function aperta(k){
    if(k==='dino')estado==='luta'?(dono?null:gig.titan()&&diz('GOLPE TITÃ!',1.6)):vira();else if(k==='troca')troca();else if(k==='ver'){dentro=!dentro;toca('toca');arruma()}
    else if(k==='chama'){if(estado==='chama'&&!dono){muda('pose');comecaFilme()}else if(dono&&meuLugar==null&&['luta'].includes(estado))pede()}
    else if(k==='sai'&&meuLugar!=null){rede('s',-1);desce()}
  }
  for(const x of [...barra.children,chama]){const k=x.dataset.k??'chama';x.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();aperta(k)});for(const e of ['touchstart','mousedown'])x.addEventListener(e,o=>o.stopPropagation(),{passive:true});x.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)aperta(k)})}
  addEventListener('keydown',e=>{if(!on()||e.repeat||e.target.matches?.('input,textarea')||document.querySelector('[aria-modal="true"],dialog[open]'))return;const k={KeyG:'dino',KeyC:estado==='luta'?'ver':'troca',Enter:!chama.hidden?'chama':''}[e.code];if(k){aperta(k);e.preventDefault();e.stopPropagation()}},{capture:true})
  const icones=new Map();let trocados=false
const MAOS={tita:[['[data-hold=grip]','pegar'],['[data-hold=jump]','voar'],['.brawl .b-cord','raio'],['.brawl .b-hit','impacto']],canhao:[['.brawl .b-hit','rajada']]}
  // What the buttons of always do now, in pictures: at the wheel, or at a gun.
  function mao(v){if(v===trocados)return;const pos=q=>{const n=document.querySelector(q);return n?.querySelector('.ic')??n?.querySelector('svg')};for(const [q,html] of icones){const s=pos(q);if(s)s.outerHTML=html}icones.clear();trocados=v;document.body.classList.toggle('no-dinotita',v==='tita')
    for(const [q,i] of MAOS[v]??[]){const s=pos(q);if(s){icones.set(q,s.outerHTML);s.outerHTML=icone(i)}}}
  const mostra=(n,v)=>{if(n.hidden===!!v)n.hidden=!v}
  function arruma(){
    const fora=!!filme||falando,solo=['ondas','chefe','rua'].includes(estado),guia=estado==='luta'&&!dono,junto=meuLugar!=null,fim=gig?.S.fase==='fim'
    mostra(barra,(solo||guia||junto)&&!fora&&!fim);mostra(B.dino,solo||guia);mostra(B.troca,solo);mostra(B.ver,guia);mostra(B.sai,junto)
    const carga=estado==='luta'?gig.S.giga:energia;B.dino.style.setProperty('--k',carga.toFixed(3));B.dino.classList.toggle('cheia',carga>=1);const r=estado==='luta'?'Titã!':morfado()?'Equipe':'Dino!',s=B.dino.querySelector('span');if(s.textContent!==r)s.textContent=r
    const cs=dono?'Entrar no robozão!':'Chamar os dinos!',cc=chama.querySelector('span');if(cc.textContent!==cs)cc.textContent=cs;mostra(chama,!fora&&(estado==='chama'&&!dono||!!dono&&estado==='luta'&&!junto&&!fim&&perto()<900))
    mostra(duelo,estado==='luta'&&!fim);if(estado==='luta'){vidaN.style.width=(gig.S.hp*100).toFixed(1)+'%';vidaE.style.width=(gig.S.e.hp*100).toFixed(1)+'%';if(nomeE.textContent!==gig.vilao.nome.toUpperCase())nomeE.textContent=gig.vilao.nome.toUpperCase();duelo.classList.toggle('caiu',gig.tonto)}
    const primeira=estado==='luta'&&!fim&&(junto||guia&&dentro);mostra(mira,primeira);mostra(visor,primeira);mao(fim?false:guia?'tita':junto?'canhao':false)
    document.body.classList.toggle('no-canhao',junto)
    const vivos=fight.foes.filter(f=>fight.alive(f)&&!f.chefe).length,x=estado==='ondas'?`${cap.mar?'Bichos do mar':'Cacos'} · onda ${onda} de 2 (${vivos})`:estado==='chefe'?'Derrote o Lorde Escória':estado==='rua'?'Derrote: '+cap.nome:estado==='chama'?'Chame os dinos!':estado==='luta'&&!fim?(junto?'Atire!':'Derrube!'):''
    if(x!==tempoFaixa){tempoFaixa=x;faixa.hidden=!x;document.body.classList.toggle('em-missao',!!x);if(x){faixa.innerHTML=icone('missao')+'<span></span>';faixa.lastChild.textContent=x;if(!dono)saida.poe()}else saida.fecha()}
  }

  // --- From one thing to the next --------------------------------------------------------------------------------------------
  function limpaRua(){for(const f of fight.foes)if(!f.giant&&!f.vilao&&f!==sombra)f.mode='gone'}
  function onda_(){
    const [n,g]=cap.ondas[onda],mais=(gente()-1)*3;onda++;for(let i=0;i<n+mais;i++){const w=i/(n+mais)*PI*2+random()*.3,r=9+9*random(),x=PRACA.x+sin(w)*r,z=PRACA.z+cos(w)*r,p=V(x,chaoDe(x,z),z);anel(p.clone().setY(p.y+.15),1.8,.4,cap.mar?[.3,1.3,1.8]:[2,.9,.3]);const f=fight.recruit(p,null,i<g,cap.mar?(i%3?'verde':'polvo'):'caco');if(f)f.fresh=.3}
    toca('alert');diz(onda===1?(cap.mar?'Bichos do mar na praça!':'Os Cacos chegaram! Quebra tudo!'):'Mais uma leva!',2.4)
  }
  let ultimo='';const sorteia=()=>{const l=feitas('esquadrao')?TODOS.filter(x=>x!==ultimo):['escoria'];return ultimo=l[floor(random()*l.length)]}
  async function comeca(qual){
    if(on()||falando)return;if(game.second)return diz('Essa missão é um em cada celular! Chama a família online e joga todo mundo junto.',4)
    falando=true;cap=capitulo(TODOS.includes(qual)?qual:sorteia())
    try{
      prepara();vilao(cap.id).catch(e=>console.warn('Vilão',e));pega();motor.velocity.set(0,0,0);ctx.chamados?.larga?.()
      if(perto()>RAIO-4){game.reset({position:[PRACA.x,chaoDe(PRACA.x,PRACA.z+15)+.05,PRACA.z+15],heading:PI,start:game.t,view:{yaw:0,pitch:.12,zoom:6}})}
      if(!morfado())veste(false)
      await fala('Base do Esquadrão Dino',cap.abre,{colour:'#e0262c'});falando=false;if(on())return
      energia=.35;onda=0;limpaRua();cerca.visible=true;farol.visible=false;fight.state.paz=true;muda('ondas');onda_();chamaAliados();arruma()
    }catch(e){falando=false;console.warn('Esquadrão',e);para()}
  }
  function convida(){if(!falando)comeca()}
  // One of the street's villains has lost, somewhere in the city: here, nobody stays that size.
  let deRua=false
  function caiu(id,nome,p,alheio){
    if(alheio||game.second||falando||filme||!TODOS.includes(id)||on()&&estado!=='rua')return
    if(!on()){if(ctx.evento?.on||ctx.casa?.dentro)return;cap=capitulo(id);pega();energia=1;deRua=true;dono=null}
    someChefe();fight.state.paz=true;limpaRua();farol.visible=false;ultimo=id;cresce(V(p.x,STREET,p.z))
  }
  async function surge(){
    if(cap.id==='escoria'){
      await vilao('escoria');if(estado!=='ondas'&&estado!=='chefe')return;Object.assign(Q,{on:true,hp:1,max:110+70*(gente()-1),yaw:0,ato:{nome:'ruge',t:0,bateu:true},espera:1.6,mag:0,soma:0});Q.p.set(PRACA.x,STREET,PRACA.z-14);muda('chefe');anel(Q.p.clone().setY(STREET+.3),6,.6,[2.4,.9,.3]);toca('roar');toca('quake',.8);diz('LORDE ESCÓRIA: "Meus Cacos eram só o começo!"',3.4);chamaAliados()
    }else if(cap.id==='maremoto')cresce()
    else{const x=PRACA.x,z=PRACA.z-14,f=fight.inva?.vilao(cap.id,V(x,chaoDe(x,z),z),{junto:true,forca:.8+.3*(gente()-1)});if(!f)return cresce();muda('rua');chamaAliados()}
  }
  // He loses, and is ten times what he was.
  async function cresce(onde=null){
    const de=onde??(cap.id==='escoria'?Q.p.clone():V(PRACA.x-2,STREET,PRACA.z-38));someChefe();limpaRua();cerca.visible=false;muda('cresce');const v=await vilao(cap.id);if(estado!=='cresce')return;crescendo={de,foi:false,la:deRua||cap.id!=='escoria'&&cap.id!=='maremoto'};chamaAliados();toca('carga');diz(v.nome.toUpperCase()+': "'+v.grito+'"',3.6);conta('c',+de.x.toFixed(1),+de.z.toFixed(1))
  }
  let crescendo=null
  const CRESCE=3.2
  function passoCresce(dt){
    const C=crescendo;if(!C)return;const k=suave(min(1,idade/CRESCE)),v=gig.vilao,z=C.la?C.de.z:C.de.z+(PRACA.z-38-C.de.z)*k,x=C.la?C.de.x:C.de.x+(PRACA.x-4-C.de.x)*k
    if(v.id==='escoria'){v.pequeno({p:a.set(x,STREET,z),yaw:0,mag:0,passo:0,ato:'ruge',u:min(.8,idade/CRESCE),t,escala:1+(ESCALA-1)*k});if(idade>=CRESCE&&estado==='chama'){const u=(idade-CRESCE)%5;v.pequeno({p:a,yaw:atan2(motor.position.x-x,motor.position.z-z),mag:0,passo:0,ato:u<2?'ruge':null,u:min(1,u/2),t,escala:ESCALA})}}
    else{const S={t,e:{p:a.set(x,STREET,z)}},u=(idade%5)/2;v.posa({S,e:{p:a.clone(),yaw:atan2(motor.position.x-x,motor.position.z-z)*(estado==='chama'?1:0),passo:0,ato:u<1?{nome:'ruge'}:null},w:min(1,u),z:0,m:0,dt,...(v.id==='maremoto'?{}:{tam:1.3+16.3*k})});if(v.id==='maremoto')v.root.position.y=STREET-34*(1-k)}
    if(random()<dt*9&&k<1){anel(V(x,STREET+.5+k*18,z),4+k*16,.4,v.id==='escoria'?[2.4,.9,.3]:[.3,1.5,2.2]);ctx.quebra?.nuvem(V(x+(random()-.5)*12*k,STREET+1,z+(random()-.5)*12*k),3+4*k,1.3,V((random()-.5)*8,2,(random()-.5)*8),.8)}
    C.pos=a.clone()
    if(k>=1&&!C.foi){C.foi=true;toca('roar');toca('quake',1.4);toca('estrondo');sente(true);const i=idade;muda('chama');idade=i;ctx.olha?.(C.pos.x,C.pos.z,-.12);if(!dono)diz((cap.ela?'Ela':'Ele')+' ficou GIGANTE! Chama os dinos!',4)}
  }
  function venceu(){
    muda('vence');const eraMeu=!dono;gig.some();tita.some();solta();game.actor.root.visible=true;meuLugar=null
    game.reset({position:[PRACA.x,chaoDe(PRACA.x,PRACA.z+15)+.05,PRACA.z+15],heading:0,start:game.t,view:{yaw:0,pitch:.1,zoom:5}});toca('cheer');toca('sinos')
    const nova=premiar('dino'),l=['juan','kira'].filter(liberta);if(eraMeu||visto>20)anota('esquadrao')
    const m=minha();pose={kind:m.pose,u:0,side:1,w:1,T:2.6};arruma()
    fala('Base do Esquadrão Dino',[cap.nome+' já era! A cidade tá salva!',...(l.length?['O Juan e a Kira gostaram tanto que entraram pro seu time!']:[]),...(nova?['E o traje de Dino agora é seu, pra usar em qualquer cidade. A arma dele atira de verdade!']:[])],{colour:'#17a552'}).then(()=>{fim()})
  }
  // Everything put back as it was.
  function solta(){fight.state.paz=false;ctx.chefaoLigado=fight.state.chefao=false;mao(false)}
  async function fim(){deRua=false;estado='livre';idade=0;descanso=10;dono=null;dentro=false;evs=[];cerca.visible=false;farol.visible=true;solta();arruma();juntos=false;calor=0;for(const al of aliados.values()){al.some=true;al.pose=al.golpe=null;if(al.ator)al.ator.root.visible=false}await devolve();arruma()}
  function desce(){meuLugar=null;dentro=false;arma.visible=false;game.actor.root.visible=true;const p=gig.S.p;game.reset({position:[p.x+12,chaoDe(p.x+12,p.z+6)+.05,p.z+6],heading:0,start:game.t,view:{yaw:0,pitch:.1,zoom:6}});arruma()}
  function para(){
    if(!on()&&!falando)return;const era=estado;falando=false;if(filme){for(const o of filme.quem)if(o.f)o.f.root.visible=false;filme=null;cinema(false)}pose=null;crescendo=null;someChefe();limpaRua();if(gig){gig.some();tita.some()}for(const v of Object.values(viloes))v.some();if(arma)arma.visible=false;game.actor.root.visible=true
    virando=null;ocupado=false;if(era==='luta'||meuLugar!=null){meuLugar=null;game.reset({position:[PRACA.x,chaoDe(PRACA.x,PRACA.z+18)+.05,PRACA.z+18],heading:0,start:game.t,view:{yaw:0,pitch:.1,zoom:6}})}if(!dono)conta('z');fim()
  }

  // --- Every frame ---------------------------------------------------------------------------------------------------------
  function tick(time,dt){
    if(!(dt>0))return;dt=min(dt,.05);t+=dt;idade+=dt;matF.uniforms.t.value=t;evs=evs.filter(e=>e.ate>t);if(descanso>0)descanso-=dt;if(convite>0)convite-=dt
    if(virando)passoVira(dt)
    if(pose&&!filme){pose.u=min(1,(pose.t=(pose.t??0)+dt)/(pose.dura??.95));if(pose.t>pose.T)pose=null}
    if(!on()&&!dono){ajuda(dt);passoAliados(dt)}
    if(!on()){farol.visible=descanso<=0&&!game.second;if(!falando&&descanso<=0&&(auto&&t>1.2&&perto()<4e3||hypot(motor.position.x-FAROL.x,motor.position.z-FAROL.z)<2.8&&abs(motor.position.y-STREET)<4)){auto=false;convida()}return}
    if(dono)visto+=dt
    if(estado==='ondas'||estado==='chefe'||estado==='rua'){
      if(!dono){b.subVectors(motor.position,PRACA).setY(0);const d=b.length();if(d>RAIO-.5&&d<RAIO+30){motor.position.addScaledVector(b,(RAIO-.5-d)/d);if(motor.velocity.dot(b)>0)motor.velocity.addScaledVector(b,-motor.velocity.dot(b)/d/d)}}
      if(estado==='ondas'&&!dono&&idade>1&&!fight.foes.some(f=>fight.alive(f)&&!f.vilao)){if(onda<2){idade=0;onda_()}else{idade=-99;surge()}}
      if(estado==='chefe')passoChefe(dt);passoAliados(dt)
    }else if(estado==='cresce'||estado==='chama')passoCresce(dt)
    else if(estado==='pose'||estado==='une')passoFilme(dt)
    if(!filme&&floor(t*6)!==floor((t-dt)*6))arruma()
  }
  // Before the motor: true keeps whoever plays still, for they are inside.
  function passo(dt,input,look){
    if(filme){motor.velocity.set(0,0,0);return true}
    if(estado!=='luta'||!gig?.on){if(pose&&on()){motor.velocity.set(0,0,0);return true}return false}
    guia_(dt,look);const livre_=!document.querySelector('.fala'),i=livre_?input:{x:0,y:0},S=gig.S
    {const livres=[];for(let k=0;k<LUGARES.length;k++)if(!lugares[k])livres.push(k);gig.sozinhos(dt,livres,!dono)}
    if(dono){gig.segue(dt);gig.move(dt,false)}else{gig.passo(dt,i,game.lens.yaw);gig.move(dt,true)}
    if(dono&&meuLugar==null)return false
    if(meuLugar!=null&&S.fase==='luta')atiraLugar(dt,i)
    motor.position.set(S.p.x,STREET+S.y+2,S.p.z);motor.velocity.set(0,0,0);motor.action.mode='ground';motor.action.wall=null;motor.geo.update?.(game.t,motor.position,dt);if(game.actor.root.visible)game.actor.root.visible=false
    if(!dono&&S.fase==='fim'&&S.idade>4.4)venceu()
    return true
  }
  // Left alone, the view finds him: from a side, so that one giant does not hide the other; through the eyes, straight.
  let quieto=9,lado=1
  function guia_(dt,look){
    const S=gig.S,L=game.lens;quieto=look?.dx||look?.dy?0:quieto+dt;if(dono||meuLugar!=null||S.fase!=='luta'||quieto<1.1)return
    const w=atan2(S.e.p.x-S.p.x,S.e.p.z-S.p.z)+PI,d=gira(L.yaw-w);if(abs(d)>.08)lado=d<0?-1:1;const quer=dentro?0:lado*(hypot(S.e.p.x-S.p.x,S.e.p.z-S.p.z)<48?.62:.34),e=gira(w+quer-L.yaw);if(abs(e)>.02)L.look({dx:e*min(1,dt*(dentro?3:1.5)),locked:true})
  }
  const era={p:V(),q:new T.Quaternion(),f:0}
  function filma(camera,dt){
    const dele=virando&&!filme||filme?.pronto||estado==='cresce'&&!!crescendo?.pos&&idade<CRESCE+.6&&motor.position.distanceTo(crescendo.pos)<170||estado==='luta'&&gig.on&&(!dono||meuLugar!=null);if(!dele||game.second)return null
    era.p.copy(camera.position);era.q.copy(camera.quaternion);era.f=camera.fov;let some=true
    if(filme)filmaFilme(camera)
    else if(virando){const u=virando.t/TEMPO,h=game.actor.tall??1,p=motor.position,k=suave((u-.34)/.16),z=suave((u-.60)/.10),w=motor.yaw+.42-.5*k-.25*z,l=(camera.aspect<1?1.25:1.0)*(1.28*h+1.17*k*h+.9*z);camera.position.set(p.x+sin(w)*l,p.y+(1.40-.54*k)*h,p.z+cos(w)*l);camera.lookAt(p.x+.06*sin(motor.yaw),p.y+(1.27-.29*k)*h,p.z+.06*cos(motor.yaw));camera.fov=44}
    else if(estado==='cresce'){const C_=crescendo??{},p=C_.pos??PRACA,k=suave(min(1,idade/CRESCE)),r=camera.aspect<1?50:34;if(C_.la){const w=C_.w??=atan2(motor.position.x-p.x,motor.position.z-p.z)||0,l=r*(.5+.9*k);camera.position.set(p.x+sin(w)*l,STREET+3+4*k,p.z+cos(w)*l);a.set(p.x,STREET+14,p.z);const q=motor.geo.cast(a,camera.position,.8,false),d=a.distanceTo(camera.position);if(q<d)camera.position.lerp(a,1-max(8,q-1)/d)}else camera.position.set(PRACA.x+12-6*k,STREET+2+5*k,PRACA.z+r*.55+6*k);camera.lookAt(p.x,STREET+2+17*k,p.z);camera.fov=58}
    else if(gig.S.fase==='fim'){const S=gig.S,u=min(1,S.idade/4),w=S.yaw+(.5-.3*u),r=camera.aspect<1?70:52;camera.position.set(S.p.x+sin(w)*r,STREET+9,S.p.z+cos(w)*r);camera.lookAt(S.p.x,STREET+17,S.p.z);camera.fov=54}
    else{some=false;const f=gig.olha(camera,{yaw:game.lens.yaw,pitch:game.lens.pitch,lugar:meuLugar,dentro:!dono&&dentro});camera.fov=camera.aspect<1?f+10:f}
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
    if(arma){const v=!some&&meuLugar!=null;arma.visible=v;if(v){const k=arma.userData.recua=max(0,(arma.userData.recua??0)-dt*9);arma.quaternion.copy(camera.quaternion);arma.position.copy(camera.position).add(a.set(0,0,.16*k).applyQuaternion(camera.quaternion))}}
    return ()=>{camera.position.copy(era.p);camera.quaternion.copy(era.q);if(camera.fov!==era.f){camera.fov=era.f;camera.updateProjectionMatrix()}camera.updateMatrixWorld(true)}
  }

  // --- Together ---------------------------------------------------------------------------------------------------------------
  function pede(){if(t-pediu<.6)return;pediu=t;rede('s',0)}
  // What this phone says with every word: how it all stands, if it runs it; where it aims, if it has a gun.
  function pack(){
    if(dono)return meuLugar==null?null:{a:meuLugar,n:tiros,d:[+game.lens.yaw.toFixed(3),+game.lens.pitch.toFixed(3)]}
    if(!on()&&!evs.length)return null
    const m={s:ESTADOS.indexOf(estado),k:cap.id,o:onda,i:+idade.toFixed(1)};if(evs.length)m.e=evs.map(e=>[e.n,...e.x])
    if(estado==='chefe')m.c=[+Q.p.x.toFixed(2),+Q.p.z.toFixed(2),+Q.yaw.toFixed(2),+Q.mag.toFixed(1),+Q.hp.toFixed(3),Q.ato?[Object.keys(GOLPES_E).indexOf(Q.ato.nome),+Q.ato.t.toFixed(2)]:0]
    if(estado==='luta'){m.g=gig.diz();m.l=lugares.map(x=>x??0)}return m
  }
  function ouve(id,m){
    if(!m||typeof m!=='object')return
    // A gunner: the same shots, from the same gun.
    if(Number.isInteger(m.a)){
      const o=falas.get(id)??{n:m.n,ev:0};falas.set(id,o);if(estado==='luta'&&LUGARES[m.a]&&Array.isArray(m.d)&&m.d.every(Number.isFinite)){const q=clamp(m.n-o.n,0,3),[w,pt]=m.d;for(let i=0;i<q;i++){gig.boca(m.a,a);b.set(-sin(w)*cos(pt),-sin(pt),-cos(w)*cos(pt));gig.atira(a.addScaledVector(b,3+i*4),b,'arma',false)}if(q)toca('zap',.3)}o.n=m.n;o.quando=t;return
    }
    if(!Number.isInteger(m.s)||!ESTADOS[m.s])return;if(!dono&&on())return;const s=ESTADOS[m.s]
    const ev=Array.isArray(m.e)?m.e.slice(0,40):[];if(s==='livre'){if(dono===id)larga();return}
    const novo=dono!==id;if(novo){if(falando)return;prepara();dono=id;visto=0;if(TODOS.includes(m.k))cap=capitulo(m.k);energia=max(energia,.35);falas.set(id,{ev:max(0,...ev.filter(e=>e[1]!=='c').map(e=>e[0]))});const n=ctx.familia?.gente?.find(g=>g.id===id)?.name??'Alguém';if(perto()<1200)diz(n+' começou o Esquadrão Dino! Corre pra praça!',4);if(perto()<300)pega()}
    const o=falas.get(id);onda=m.o|0;if(s!==estado){const era=estado;estado=s;idade=+m.i||0;cerca.visible=false;farol.visible=false
      if(s==='cresce'||s==='chama'){vilao(cap.id).then(()=>{if(dono===id&&!crescendo)crescendo={de:Q.p.lengthSq()?Q.p.clone():V(PRACA.x,STREET,PRACA.z-20),foi:false,la:cap.id!=='escoria'&&cap.id!=='maremoto'}})}
      if(era==='chefe')someChefe();if(s==='chefe'){vilao('escoria');Q.on=true}
      if(s==='pose'){crescendo=null;vilao(cap.id);if(perto()<200){comecaFilme()}}if(s==='luta'){if(filme){for(const q of filme.quem)if(q.f)q.f.root.visible=false;filme=null;pose=null;cinema(false);game.actor.root.visible=true}crescendo=null;vilao(cap.id).then(()=>{if(dono===id&&estado==='luta'){ctx.chefaoLigado=fight.state.chefao=true;o.entrou=false;arruma()}});if(perto()<420)setTimeout(()=>dono===id&&meuLugar==null&&pede(),300)}
      arruma()}
    if(s==='chefe'&&Array.isArray(m.c)&&m.c.slice(0,5).every(Number.isFinite)){const [x,z,y,g,h,at]=m.c;if(!Q.la)Q.p.set(x,STREET,z);Q.la=true;Q.p.lerp(a.set(x,chaoDe(x,z),z),.45);Q.yaw+=gira(y-Q.yaw)*.5;Q.mag=g;Q.hp=h;const nome=Array.isArray(at)&&Object.keys(GOLPES_E)[at[0]];Q.ato=nome?Q.ato?.nome===nome&&abs(Q.ato.t-at[1])<.4?Q.ato:{nome,t:+at[1]||0,bateu:true}:null}
    if(s==='luta'&&Array.isArray(m.g)&&gig.vilao&&gig.vilao.id===cap.id){const prim=!gig.on;if(prim)tita.poe('tita');gig.ouve(m.g,prim)
      if(Array.isArray(m.l)){for(let k=0;k<LUGARES.length;k++)lugares[k]=m.l[k]||null;const i=m.l.findIndex(x=>x===eu());if(i!==(meuLugar??-1)){if(i>=0){const antes_=meuLugar;meuLugar=i;if(antes_==null){game.lens.reset({yaw:gig.S.yaw+PI,pitch:0,zoom:6});diz('Você tá no '+LUGARES[i].nome.toLowerCase()+'! Olhe em volta e segure pra atirar!',3.4);toca('entra')}}else if(meuLugar!=null)desce();arruma()}}}
    for(const e of ev){if(!Array.isArray(e)||!(e[0]>o.ev))continue;o.ev=e[0];const [,nome,...x]=e
      if(nome==='c')crescendo={de:V(+x[0]||0,STREET,+x[1]||0),foi:false,la:cap.id!=='escoria'&&cap.id!=='maremoto'};else if(nome==='z'){larga();return}else if(estado==='luta'&&gig.on){gig.evento(nome,x);if(nome==='v')setTimeout(()=>{if(dono===id&&estado==='luta')venceu()},4600)}}
  }
  // Whoever ran it is gone, or has let go of it.
  function larga(){if(!dono)return;const era=meuLugar;dono=null;if(filme){for(const q of filme.quem)if(q.f)q.f.root.visible=false;filme=null;cinema(false)}pose=null;crescendo=null;Q.la=false;someChefe();gig?.some();for(const v of Object.values(viloes))v.some();if(arma)arma.visible=false;game.actor.root.visible=true;if(era!=null)desce();if(estado!=='vence')fim()}
  function deFora(id,x){
    if(dono)return;const [n,...r]=x
    if(n==='c')fereChefe(clamp(+r[0]||0,0,14));else if(!gig?.on)return
    else if(n==='d'&&lugares.includes(id)&&r.every(Number.isFinite))gig.tiroDeFora(...r);else if(n==='n')gig.apaga(r[0])
    else if(n==='s'){const i=lugares.indexOf(id);if(r[0]<0){if(i>=0)lugares[i]=null}else if(i<0){const v=lugares.indexOf(null);if(v>=0){lugares[v]=id;const q=ctx.familia?.gente?.find(g=>g.id===id)?.name??'Alguém';gig.S.e.max+=420;diz(q+' entrou no robozão: '+LUGARES[v].nome+'!',3);toca('entra')}}}
  }
  function saiu(id){falas.delete(id);const i=lugares.indexOf(id);if(i>=0)lugares[i]=null;if(dono===id)larga()}

  // On the weakest phones the other bank of the river is drawn only from near it: it is a third of all there is to draw here.
  if(leve){
    const la=[];ctx.scene.traverse(o=>{if(o.isMesh&&/^Brooklyn/.test(o.name||o.parent?.name||'')){o.geometry.boundingSphere??o.geometry.computeBoundingSphere();la.push([o,o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld)])}})
    let quando=0;ctx.tick((t,dt)=>{if((quando-=dt||.016)>0)return;quando=.7;const p=ctx.camera.position;for(const [o,e] of la){const d=hypot(e.center.x-p.x,e.center.z-p.z)-e.radius,v=d<(o.userData.sumiu?210:260);if(v===!!o.userData.sumiu){o.userData.sumiu=!v;o.layers.mask=v?o.userData.camadas??1:0;}else if(v)o.userData.camadas=o.layers.mask}})
  }

  return {tick,passo,filma,pack,caiu,ouve,deFora,saiu,
    begin(){if(!on()){descanso=0;convida()}},stop:para,comeca,
    get musica(){return virando||filme?'transforma':estado==='luta'?'robos':['cresce','chama','chefe','rua'].includes(estado)?'chefe':estado==='ondas'?'combate':null},
    get state(){return estado},get on(){return on()},get dono(){return dono},get susto(){return filme?LINHA:estado==='luta'&&gig?.on?gig.S.e.p:crescendo?.pos??null},
    // A figure inside the giant is not drawn.
    dentro:id=>estado==='luta'&&(dono===id||lugares.includes(id))||estado==='luta'&&!!dono&&falas.get(id)?.quando>t-2,
    // Every blow that lands feeds the bracelet.
    acerto(n=1){if(estado==='ondas'||estado==='chefe'||estado==='rua'){const q=energia;energia=min(1,energia+.030*min(3,n));if(q<1&&energia>=1){toca('pronto');if(!morfado())diz('Energia cheia! Toca na pata!',2.4)}}},
    pose:()=>pose,alvo(){return !on()&&descanso<=0?{x:FAROL.x,z:FAROL.z,y:STREET}:null},
    get _(){return {gig,tita,Q,viloes,lugares,aliados,get energia(){return energia},set energia(v){energia=v;arruma()},get filme(){return filme},muda,venceu,cresce,fereChefe,vira,troca,sentar(i){meuLugar=i;arruma()}}}
  }
}
