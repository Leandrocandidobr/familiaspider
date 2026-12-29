// One of the family in trouble: caught in a bubble of energy, with the enemy
// standing guard round it. Those go down, the bubble bursts, and the two of
// them see to the rest together.
import * as T from 'three'
import {expoe} from './lista.js'
import {parceiro} from './parceiro.js'
import {livre,liberta} from '../libertos.js'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{random,min,max,hypot,atan2,sin,cos,PI}=Math
// Open ground by a kerb, wide enough for a fight.
export function cabeLuta(L,F){
  for(const s of [1,-1])for(const l of [0,7,-7]){
    const [x,z]=L.frente(F,F.u0+s*l,max(2.2,F.fundo-.6)),y=L.firme(x,z);if(y==null)continue
    let n=0;for(let k=0;k<12;k++){const w=k*PI/6;if(L.firme(x+4.2*sin(w),z+4.2*cos(w))!=null)n++}
    if(n>=8)return {...F,meio:V(x,y,z)}
  }
  return null
}
const ONDAS=[[['sucata','sucata','voador'],['sucata','salta','sucata','blindado']],[['verde','polvo','verde'],['verde','bruto','polvo','verde']],[['sucata','voador','salta','sucata'],['blindado','sucata','ima','voador','sucata']],[['polvo','verde','polvo','verde'],['bruto','verde','polvo','bruto']]]
const ALIENS=new Set(['verde','polvo','bruto'])

// Who it is, sent for before anyone hears of it: the one asked for; one who
// has yet to be set free; or whoever is not in the game just now, on this
// phone or another.
export function chamaHeroi(K,quer){
  const {ctx,game,herois}=K,fora=new Set([game.playing,game.second?.playing,game.second?.id,...(ctx.familia?.gente??[]).map(g=>g.hero)]),deles=herois.lista.filter(p=>p.look&&p.id!==game.playing),livres=deles.filter(p=>!fora.has(p.id)),l=livres.length?livres:deles,preso=p=>!livre(p.id)
  const quem=deles.find(p=>p.id===quer)??l.find(preso)??deles.find(preso)??l[Math.floor(random()*l.length)];return {quem,amigo:parceiro(K,quem.id),get pronto(){return this.amigo.pronto},get falhou(){return this.amigo.falhou},solta(){this.amigo.solta()}}
}
export function heroiPreso(K,F,{vezes=0,trouxe}={}){
  const {ctx,game,coisas,balao,garupa,L,som,herois}=K,fight=game.fight,o={tipo:'heroi',at:V(F.meio.x,L.RUA,F.meio.z),fim:false}
  const {quem,amigo}=trouxe,nome=quem.name,novato=!livre(quem.id),ondas=ONDAS[quem.id==='rafael'&&novato?0:quem.id==='valdeir'&&novato?1:min(ONDAS.length-1,vezes===0?0:Math.floor(random()*ONDAS.length))]
  const mulher=quem.id==='bruna',artigo=mulher?'a':'o',alien=ALIENS.has(ondas[0][0])
  amigo.p.copy(F.meio);amigo.yaw=atan2(F.n.x,F.n.z)
  const bolha=coisas.poe(coisas.bolha(1.75,alien?[.35,1.2,.40]:[1.25,.62,.22])),farol=coisas.poe(coisas.farol([.35,.85,1.5],1.5)),u=bolha.userData.u;farol.position.copy(F.meio)
  const escondidos=[],solidos=[]
  {const p=V();for(let i=ctx.cars.moving();i<ctx.cars.count();i++){ctx.cars.at(i,p);if(hypot(p.x-F.meio.x,p.z-F.meio.z)<8&&!ctx.cars.junk.has(i)){const s={matrix:null,chamado:true};ctx.cars.junk.set(i,s);escondidos.push([i,s])}}}
  if(F.carro.f){const s=ctx.rede?.trava?.(F.carro.f,F.carro.s,12);if(s)solidos.push({away:s})}
  let fase='longe',t=0,dito=.5,turma=[],abre=0,estala=0
  const vivos=()=>turma.filter(f=>fight.foes.includes(f)&&f.hp>0&&fight.alive(f))
  // Left behind is not beaten: they are there again when the hero is.
  const largados=()=>turma.some(f=>!fight.foes.includes(f)&&f.hp>0&&f.mode!=='gone'&&f.mode!=='tied')
  function chama(kinds,raio){
    const out=[];kinds.forEach((kind,i)=>{
      const w=i/kinds.length*6.283+random()*.5;let x=F.meio.x+raio*sin(w),z=F.meio.z+raio*cos(w),y=L.firme(x,z);if(y==null){x=F.meio.x+2.6*sin(w);z=F.meio.z+2.6*cos(w);y=L.firme(x,z)??F.meio.y}
      const p=V(x,y+(kind==='voador'?4:0),z);game.suit.ring(p.clone().setY(y+.1),2,.4,alien?[.5,1.8,.4]:[1.8,.7,.3]);const f=ALIENS.has(kind)&&fight.inva?.feito?fight.inva.feito(kind,p):fight.recruit(p,null,false,ALIENS.has(kind)?'sucata':kind);if(f)out.push(f)
    });som('alert');return out
  }
  function passo(dt,tempo){
    t+=dt;const longe=K.longe(F.meio.x,F.meio.z);amigo.passo(dt)
    if(fase==='longe'||fase==='cerco'){
      if(amigo.pronto&&amigo.modo==='espera')amigo.modo='preso'
      bolha.position.set(F.meio.x,F.meio.y+1.12,F.meio.z);bolha.userData.passo(tempo);if(amigo.bateu){amigo.bateu=false;u.bate.value=1;if(longe<34)som('cristal',.35)}
      farol.material.uniforms.k.value=fase==='cerco'?.35:1
      if((dito-=dt)<0&&longe<60){dito=4.4;balao.diz(amigo,fase==='cerco'?'Isso! Derruba eles!':'Me ajuda! Me prenderam aqui!',amigo.topo,{tempo:3,icon:'heroi',longe:70})}
    }
    if(fase==='longe'){
      if(longe<30&&amigo.pronto){fase='cerco';dito=2.6;turma=chama(ondas[0],4.6);K.diz(`${artigo.toUpperCase()} ${nome} está pres${artigo}! Derrube os guardas!`,3.8)}
    }else if(fase==='cerco'){
      const n=vivos().length;u.k.value+=((.45+.55*n/max(1,turma.length))-u.k.value)*min(1,3*dt)
      if(longe>78&&n||largados()){for(const f of turma)if(!f.remote){f.mode='gone';f.age=1}turma=[];fase='longe';return}
      if(!n&&turma.length){fase='estoura';t=0;som('sentido')}
    }else if(fase==='estoura'){
      // It shakes, it cracks, it is gone.
      abre+=dt;bolha.userData.passo(tempo);u.bate.value=1;bolha.scale.setScalar(1+.06*sin(tempo*60)*min(1,abre)+.25*max(0,abre-.7));u.k.value=1+1.6*max(0,abre-.6);if((estala-=dt)<0){estala=.22;som('cristal',.6)}
      if(abre>1.05){coisas.tira(bolha);farol.visible=false;fase='livre';t=0;amigo.modo='luta';som('quebracristal');som('grito');const p=F.meio.clone();p.y+=1;for(let i=0;i<4;i++)game.suit.ring(p,2+1.6*i,.35+.1*i,alien?[.6,2,.6]:[2.2,1.1,.4],i%2===0);game.suit.shatter?.(p,18,9,F.meio.y);fight.ganchos.flash(p.clone(),1.6);balao.diz(amigo,`Valeu, ${game.actor?.quem?herois.lista.find(e=>e.id===game.playing)?.name??'herói':'herói'}!`,amigo.topo,{tempo:2.4,icon:'coracao',longe:80})}
    }else if(fase==='livre'){
      if(t>2.2){fase='juntos';t=0;turma=chama(ondas[1],6.4);K.diz('Lá vêm mais! Agora vocês são dois!',3.4);balao.diz(amigo,'Vamos juntos!',amigo.topo,{tempo:2.4,longe:80});dito=6}
    }else if(fase==='juntos'){
      const n=vivos().length;if((dito-=dt)<0){dito=7+4*random();balao.diz(amigo,['Boa!','Esse é meu!','Atrás de você!','Pega ele!'][Math.floor(random()*4)],amigo.topo,{tempo:1.7,longe:60})}
      if(longe>120&&n){for(const f of turma)if(!f.remote){f.mode='gone';f.age=1}turma=[]}
      if(!n){fase='festa';t=0;amigo.modo='festa';K.conta(1);o.at.set(amigo.p.x,L.RUA,amigo.p.z);K.brilha(amigo.p.clone());const entrou=novato&&liberta(quem.id);balao.diz(amigo,entrou?'Agora eu sou do time!':'Juntos ninguém segura a gente!',amigo.topo,{tempo:4.5,icon:'coracao',longe:80});K.venceu(o,entrou?`${nome} entrou pro time!`:`${nome} está livre!`);if(entrou)K.entrou?.(quem)}
    }else if(fase==='festa'){
      if(t>6.5&&amigo.modo==='festa'){amigo.modo='sai';amigo.saindo=0;balao.diz(amigo,'Até a próxima!',amigo.topo,{tempo:1.6,longe:90});som('swish',1.2)}
      if(amigo.fora&&!o.pronto){o.pronto=true;o.sobra=1.5}
    }
  }
  function larga(){o.fim=true;coisas.tira(bolha);coisas.tira(farol);balao.cala(amigo);amigo.solta();for(const f of vivos())if(!f.remote){f.mode='gone';f.age=1}for(const s of solidos)s.away();for(const [i,s] of escondidos)if(ctx.cars.junk.get(i)===s)ctx.cars.junk.delete(i)}
  void garupa
  return expoe(o,{passo,larga,amigo,n:F.n,u:F.u,roda:{x:F.meio.x,z:F.meio.z,s:1},get fase(){return fase},
    alvos(){return fase==='festa'||fase==='livre'?[]:[{x:amigo.p.x,y:amigo.p.y,z:amigo.p.z,icon:'heroi',cor:'#6cc4ff'}]},
    get faixa(){return fase==='festa'?null:fase==='longe'?{icon:'heroi',texto:novato?`Salve ${artigo} ${nome}!`:`${nome} precisa de ajuda!`}:fase==='cerco'?{icon:'heroi',texto:`Solte ${artigo} ${nome}`,de:turma.length,sim:turma.length-vivos().length}:{icon:'heroi',texto:'Lutem juntos!',...(fase==='juntos'&&turma.length?{de:turma.length,sim:turma.length-vivos().length}:{})}}
  })
}
