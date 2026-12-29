// A building on fire, and people in it: at the windows, on the roof, waving.
// Whoever goes up takes them on the back one at a time and brings them to the
// ring in the street, where the firefighters are; and when nobody is left up
// there, the hoses do the rest.
import * as T from 'three'
import {expoe} from './lista.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),{random,min,max,hypot,atan2,PI}=Math
const PRESOS=[
  {nome:'Dona Cida',corpo:'senhora',cores:{pele:0xdc9c6c,cabelo:0xdcdad8,cima:0x7a3f9a,seg:0xf4f1e8,baixo:0x3a3f35}},
  {nome:'Téo',corpo:'menino',cores:{pele:0xc07c4c,cabelo:0x17110f,cima:0xf2c21f,seg:0x1f6fc4,baixo:0x2f4a74,leva:0xd8322a}},
  {nome:'Beto',corpo:'rapaz',cores:{pele:0x965833,cabelo:0x17110f,cima:0x2f8f55,seg:0xf4f1e8,baixo:0x22252c}},
  {nome:'Lívia',corpo:'moca',cores:{pele:0xf2ba8e,cabelo:0x6d4527,cima:0xe86fa0,seg:0xf4f1e8,baixo:0x4a6a96}},
  {nome:'Seu Nonato',corpo:'senhor',cores:{pele:0xc07c4c,cabelo:0xdcdad8,cima:0x1f6fc4,seg:0xf4f1e8,baixo:0xc9b896}},
  {nome:'Nanda',corpo:'jovem',cores:{pele:0x64361f,cabelo:0x17110f,cima:0xe2571c,seg:0xf2c21f,baixo:0x2f4a74}},
  {nome:'Bia',corpo:'menina',cores:{pele:0xf2ba8e,cabelo:0x9c3f22,cima:0xe86fa0,seg:0xffffff,baixo:0x7a3f9a,leva:0xe86fa0}}
]
const OBRIGADO=['Obrigado!','Ufa, salvou!','Você é demais!','Que coragem!'],SOCORRO=['Socorro!','Aqui em cima!','Me ajuda!']

// By the engine's nose or its tail, half on the pavement: how near `d` the kerb.
function lugarDaRoda(L,F){
  const d=max(1.9,F.fundo-1.5)
  // First where nothing hangs over it; then wherever there is room.
  for(const livre of [L.aberto,L.firme])for(const s of random()<.5?[1,-1]:[-1,1])for(const l of [8.4,9.6,11.2]){
    const u=F.u0+s*l,[x,z]=L.frente(F,u,d),y=livre(x,z);if(y==null)continue
    let livres=0,alto=y;for(let k=0;k<8;k++){const w=k*PI/4,h=livre(x+2.6*Math.sin(w),z+2.6*Math.cos(w));if(h!=null){livres++;alto=max(alto,h)}}
    if(livres>=5)return {x,y,z,u,s,alto}
  }
  return null
}
// Is there room on this front for it all? What goes where.
export function cabe(L,F){
  if(F.fundo<3.2)return null
  const livres=L.vagas(F,{de:5.4,ate:34});if(livres.length<5||new Set(livres.map(v=>v.andar)).size<2)return null
  // Those who wait: far apart, not all at one height.
  const presos=[],fila=[...livres].sort(()=>random()-.5)
  for(const v of fila){if(presos.length>=3)break;if(v.y-L.RUA>27)continue;if(presos.every(o=>Math.abs(o.u-v.u)>3.6||Math.abs(o.y-v.y)>5.6)&&presos.filter(o=>o.andar===v.andar).length<1)presos.push(v)}
  if(presos.length<2)return null
  const chamas=[];for(const v of fila)if(chamas.length<6&&!presos.includes(v)&&presos.every(o=>Math.abs(o.u-v.u)>2.2||Math.abs(o.y-v.y)>2.4))chamas.push(v)
  if(chamas.length<2)return null
  // The ring: past one end of the engine, open to the street, so that it is
  // seen and come down into from anywhere.
  const roda=lugarDaRoda(L,F);return roda&&{...F,presos,chamas,roda}
}

const menor=p=>p.corpo==='menino'||p.corpo==='menina'
export function incendio(K,F,{vezes=0}={}){
  const {ctx,game,gente,coisas,fogo,balao,garupa,L,som,brilha,conta}=K,o={tipo:'fogo',at:V(F.x,L.RUA,F.z),fim:false,raio:46}
  const postos=[],lajes=[],solidos=[],escondidos=[],piso=ctx.standing
  let fase='longe',t=0,salvos=0,espera=0,disse=0,crepita=0,jorra=0
  const yaw=atan2(F.n.x,F.n.z)
  // --- The building ---------------------------------------------------------------
  const queima=F.chamas.map((v,i)=>fogo.acende(V(v.x,v.y,v.z),{n:F.n,w:.95+.25*random(),h:2.2+.9*random(),k:.9+.2*random(),coluna:0,z:.02*i*.1}))
  for(const u of [-.24,.20]){const [x,z]=L.frente(F,u*F.w,-2.1),k=game.motor.below(x,F.topo+3,z,6);queima.push(fogo.acende(V(x,k?.y??F.topo,z),{w:1.9,h:3.4,k:1,coluna:1}))}
  // --- Those who wait, each on a balcony of their own ----------------------------------
  const elenco=[...PRESOS].sort(()=>random()-.5);if(!elenco.slice(0,3).some(menor)){const i=elenco.findIndex(menor);[elenco[1],elenco[i]]=[elenco[i],elenco[1]]}
  const presos=F.presos.map((v,i)=>{
    const quem=elenco[i],m=coisas.poe(coisas.varanda()),p=V(v.x+F.n.x*.72,v.y,v.z+F.n.z*.72);m.position.set(v.x,v.y,v.z);m.rotation.y=yaw;postos.push(m)
    fogo.acende(V(v.x,v.y,v.z),{n:F.n,w:.75,h:1.5,k:.30,z:.01});queima.push(fogo.fogos.at(-1))
    lajes.push(piso.floors.poe({pts:[[-1.25,0],[1.25,0],[1.25,1.25],[-1.25,1.25]].map(([a,b])=>[v.x+F.u.x*a+F.n.x*b,v.y,v.z+F.u.z*a+F.n.z*b])}))
    const g=gente.novo({corpo:quem.corpo,nome:quem.nome,cores:quem.cores,p,yaw,mov:i%3===2?'medo':'acena'}),seta=coisas.poe(coisas.seta(0xffd23c));postos.push(seta)
    return {g,p,seta,salvo:false,com:null,fala:random()*2}
  })
  // --- The street: the engine at the kerb, two at work, the ring ----------------------------
  const c=F.carro,frenteCam=Math.sin(c.yaw)*F.u.x+Math.cos(c.yaw)*F.u.z,caminhao=coisas.poe(coisas.caminhao());caminhao.position.set(c.p.x,L.RUA+.02,c.p.z);caminhao.rotation.y=c.yaw;postos.push(caminhao)
  {const p=V(),fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);for(let i=0;i<ctx.cars.count();i++){ctx.cars.at(i,p);const x=p.x-c.p.x,z=p.z-c.p.z,a=x*fx+z*fz,b=x*fz-z*fx;if((Math.abs(a)<7.6&&Math.abs(b)<2.1||hypot(p.x-F.roda.x,p.z-F.roda.z)<6.6)&&!ctx.cars.junk.has(i)&&(i>=ctx.cars.moving()||i===c.i)){const s={matrix:null,chamado:true};ctx.cars.junk.set(i,s);escondidos.push([i,s])}}}
  solidos.push(piso.add({x:c.p.x,y:L.RUA+1.4,z:c.p.z,w:2.6,h:2.8,d:8.5,yaw:c.yaw,tag:'prop',grip:true}))
  if(c.f){const solta=ctx.rede?.trava?.(c.f,c.s,9.5);if(solta)solidos.push({away:solta})}
  const R=F.roda,roda=coisas.poe(coisas.roda(3.5,[.22,1.,.40],0)),farol=coisas.poe(coisas.farol([.35,1.35,.55],1.5));roda.position.set(R.x,R.alto+.05,R.z);roda.rotation.y=yaw;farol.position.set(R.x,R.y,R.z);roda.visible=farol.visible=false;postos.push(roda,farol)
  const perto=(u,d)=>{for(const k of [0,.8,-.8,1.6,-1.6,2.6,-2.6]){const [x,z]=L.frente(F,u+k,d),y=L.firme(x,z);if(y!=null)return V(x,y,z)}return V(R.x,R.y,R.z)}
  const sg=perto(R.u+R.s*3.6,min(F.fundo-1,2.9)),sargento=gente.novo({corpo:'bombeiro',nome:'Sargento Rosa',p:sg,yaw,mov:'aponta',tem:['farda','mulher'],cores:{pele:0xc07c4c}})
  const mg=perto(R.u-R.s*3.4,min(F.fundo-1.4,2.6)),mangueira=gente.novo({corpo:'bombeiro',nome:'Cabo Dias',p:mg,yaw:yaw+PI,mov:'mangueira',cores:{pele:0xf2ba8e},olha:false})
  sargento.rumo=yaw+PI
  const bico=V(mg.x-F.n.x*.75,mg.y+1.05,mg.z-F.n.z*.75),faz=g=>V(g.p.x,g.p.y+gente.alto(g)+.12,g.p.z)
  let alvoJato=null,trocaJato=0
  const vivo=()=>presos.filter(p=>!p.salvo)

  function passo(dt,tempo){
    t+=dt;const heroi=garupa.herois(),q=game.motor.position,longe=hypot(q.x-F.x,q.z-F.z)
    coisas.pisca(caminhao,tempo)
    // What it sounds like from here.
    if((crepita-=dt)<0){crepita=.55;const g=max(0,1-longe/60);if(g>.05&&queima.some(f=>f.k>.3))som('crepita',g)}
    // A thin jet on the walls all along; two at the end.
    if(fase!=='fim'&&(trocaJato-=dt)<0){trocaJato=2.6;const acesos=queima.filter(f=>f.n&&f.k>.2);alvoJato=acesos.length?acesos[Math.floor(random()*acesos.length)].p:null}
    if(alvoJato&&longe<150&&(fase!=='longe'||longe<90)){fogo.jato('a',bico,V(alvoJato.x,alvoJato.y+1.2,alvoJato.z));if((jorra-=dt)<0){jorra=.5;const g=max(0,1-hypot(q.x-mg.x,q.z-mg.z)/34);if(g>.05)som('mangueira',g*.8)}}else fogo.jato('a',null)
    for(const p of presos){
      p.seta.visible=!p.salvo&&!p.com&&fase!=='longe';if(p.seta.visible){p.seta.position.set(p.p.x,p.p.y+gente.alto(p.g)+.42+.16*Math.sin(tempo*5+p.p.x),p.p.z);p.seta.rotation.y=tempo*2.4;const k=min(1.9,max(1,hypot(q.x-p.p.x,q.z-p.p.z)/22));p.seta.scale.setScalar(k)}
      if(!p.salvo&&!p.com&&longe<90&&(p.fala-=dt)<0){p.fala=3.6+3*random();balao.diz(p.g,SOCORRO[Math.floor(random()*SOCORRO.length)],()=>faz(p.g),{tempo:2,icon:'socorro',longe:80})}
    }
    if(fase==='longe'){
      if(longe<48&&q.y<F.topo+40){fase='salva';const n=vivo().length;balao.diz(sargento,`São ${n} pessoas lá em cima!`,()=>faz(sargento),{tempo:4,longe:60});K.diz(`Pegue um de cada vez e traga pro círculo verde!`,4.2);som('bombeiros',.7);gente.faz(sargento,'aponta')}
    }
    if(fase==='salva'){
      for(const h of heroi){
        const m=h.motor,leva=garupa.de(h)
        if(leva?.pessoa){
          const p=presos.find(e=>e.g===leva.pessoa);if(!p)continue
          if(hypot(m.position.x-R.x,m.position.z-R.z)<3.9&&m.position.y<R.y+(m.voo?.on?1.6:4.6)&&(m.action.mode==='ground'||m.action.mode==='land'||m.voo?.on)){
            garupa.solta(h);p.salvo=true;p.com=null;salvos++;const a=salvos*1.9,w=perto(R.u+R.s*(3.2+salvos*1.3),min(F.fundo-1.2,1.7));p.g.p.set(m.position.x-Math.sin(m.yaw)*.6,R.y,m.position.z-Math.cos(m.yaw)*.6);gente.faz(p.g,'festa')
            brilha(V(R.x,R.y,R.z),salvos,presos.length);balao.diz(p.g,OBRIGADO[Math.floor(random()*OBRIGADO.length)].replace('Obrigado',['moca','saia','jovem','senhora','menina'].includes(p.g.corpo)?'Obrigada':'Obrigado'),()=>faz(p.g),{tempo:2.8,icon:'coracao'});conta(1)
            espera=.2;const g=p.g;setTimeout(()=>{if(!o.fim&&!g.q)gente.vai(g,w.x,w.z,1.5,()=>{g.rumo=atan2(F.x-g.p.x,F.z-g.p.z);gente.faz(g,'festa')})},1500);void a
            const falta=vivo().length;K.diz(falta?`${salvos} de ${presos.length} salvos! ${falta===1?'Falta 1':'Faltam '+falta}!`:'Todo mundo salvo!',2.6)
          }
          continue
        }
        if((espera-=dt)>0)continue
        // Near enough is there: small hands are playing.
        const quem=vivo().filter(p=>!p.com&&hypot(m.position.x-p.p.x,m.position.z-p.p.z)<3.7&&Math.abs(m.position.y-p.p.y)<3.3).sort((x,y)=>x.p.distanceToSquared(m.position)-y.p.distanceToSquared(m.position))[0];if(!quem)continue
        quem.com=h;garupa.pega(h,{pessoa:quem.g});gente.faz(quem.g,'cavalinho');som('oba',0,1);K.anel(quem.g.p,[.6,1.6,.7]);balao.diz(quem.g,menor(quem.g)?'Eba, cavalinho!':'Segura firme!',()=>faz(quem.g),{tempo:2.2,icon:'coracao'})
        if(!disse){disse=1;K.diz('Agora leve pro círculo verde!',3.2)}
      }
      const com=garupa.algum;roda.visible=true;farol.visible=com;roda.material.uniforms.k.value=com?1:.45
      gente.faz(sargento,com?'acena':'aponta');sargento.humor=com?1:null
      if(!vivo().length){fase='apaga';t=0;farol.visible=false;balao.diz(sargento,'Agora a gente apaga o fogo!',()=>faz(sargento),{tempo:3.4});gente.faz(sargento,'mangueira');sargento.rumo=yaw+PI}
    }
    if(fase==='apaga'){
      const b2=V(sargento.p.x-F.n.x*.75,sargento.p.y+1.05,sargento.p.z-F.n.z*.75),vivos=queima.filter(f=>f.quer>0)
      roda.material.uniforms.k.value=max(0,.45-t*.3)
      if(vivos.length){const f=vivos[0];fogo.jato('b',b2,V(f.p.x,f.p.y+1.1,f.p.z));if((o.troca=(o.troca??.9)-dt)<0){o.troca=vivos.length>5?.55:.8;for(const x of [f,vivos.length>4?vivos[1]:null])if(x)fogo.apaga(x,x.coluna?9:5);som('mangueira',.7)}}
      else if(!o.seco){o.seco=true;o.espera=1.4}
      else if((o.espera-=dt)<0){fase='festa';t=0;fogo.jato('a',null);fogo.jato('b',null);alvoJato=null;gente.faz(sargento,'festa');gente.faz(mangueira,'festa');mangueira.olha=true;mangueira.rumo=yaw;sargento.rumo=yaw;K.venceu(o,'Fogo apagado!');balao.diz(sargento,'Obrigada, heróis!',()=>faz(sargento),{tempo:4,icon:'coracao'})}
    }
    if(fase==='festa'&&t>9)fase='fim',o.pronto=true
    if(fase==='fim')for(const f of fogo.fogos)f.quer=0
  }
  function larga(){
    o.fim=true;fogo.jato('a',null);fogo.jato('b',null);for(const h of garupa.herois())if(presos.some(p=>p.g===garupa.de(h)?.pessoa))garupa.solta(h)
    for(const m of postos)coisas.tira(m);for(const l of lajes)l?.tira();for(const s of solidos)s.away();for(const f of queima)fogo.some(f);for(const [i,s] of escondidos)if(ctx.cars.junk.get(i)===s)ctx.cars.junk.delete(i)
    for(const g of [...presos.map(p=>p.g),sargento,mangueira]){balao.cala(g);g.some=true}
  }
  void up;void frenteCam;void vezes
  return expoe(o,{passo,larga,n:F.n,u:F.u,roda:R,get fase(){return fase},
    alvos(){
      if(fase==='longe')return [{x:F.x,y:F.y,z:F.z,icon:'fogo',cor:'#ff8a2f'}]
      if(fase!=='salva')return []
      if(garupa.algum)return [{x:R.x,y:R.y,z:R.z,icon:'coracao',cor:'#7fe08a'}]
      const q=game.motor.position;return vivo().filter(p=>!p.com).sort((a,b)=>a.p.distanceToSquared(q)-b.p.distanceToSquared(q)).slice(0,1).map(p=>({x:p.p.x,y:p.p.y,z:p.p.z,icon:'socorro',cor:'#ffcf4a'}))
    },
    get faixa(){return fase==='longe'?{icon:'fogo',texto:'Prédio em chamas!'}:fase==='salva'?{icon:garupa.algum?'coracao':'socorro',texto:garupa.algum?'Leve pro círculo verde':'Suba e pegue alguém',de:presos.length,sim:salvos}:fase==='apaga'?{icon:'fogo',texto:'Apagando o fogo...'}:null}
  })
}
