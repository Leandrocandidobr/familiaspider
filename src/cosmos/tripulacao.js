// The crew of the Capivara (bordo.js), on up to four phones. Whoever called
// the others has the ship: theirs is the one that flies, that is shot at and
// that wins; the rest see it a moment later, and say what they do: how they
// hold the stick, where their gun points and whether it fires, where they
// walk. Nobody waits for anybody: their own bolts leave at once, and are
// counted where the ship is.
import * as T from 'three'
import {sala} from '../game/junto/sala.js'

const V=(...a)=>new T.Vector3(...a),{exp,min,max,round,hypot}=Math,ASSENTOS=['piloto','esquerda','cima','direita'],r1=x=>round(x*10)/10,r2=x=>round(x*100)/100,r3=x=>round(x*1000)/1000,num=(x,q=0)=>Number.isFinite(x)?x:q
export const FALA=1

// `eu`: {assento, miras, dispara, onde(id), pessoa(), estado(), vaiPara(d,p), entraNela(), saiDela(why), decola(), atraca(), missao(id), buzina()} (index.js, bordo.js).
export function tripulacao({palavra,nome,sobre=()=>({}),nave,gue,painel,som,eu,casas,linha,faz}){
  const donos={piloto:null,esquerda:null,cima:null,direita:null},turma=new Map(),a=V(),q=new T.Quaternion();let manda=0,meuFogo=false,meuStick=null,alvo=null,ultimo=null,mudando=false,entrando=false,calado=0,pedi=0,chamando=false
  const S=sala({palavra,casa:'nave',fala:FALA,vagas:4,nome,sobre,casas,linha,faz,ao:{
    salas(){},gente(){for(const id of [...turma.keys()])if(!S.gente.has(id))turma.delete(id)},aviso(t){painel.diz(t,2.2);som('radio')},saiu(id){for(const k of ASSENTOS)if(donos[k]===id)donos[k]=null;turma.delete(id)},
    sinal(on){painel.diz(on?'De volta!':'Sem sinal...',on?1.4:6)},caiu(t){alvo=ultimo=null;turma.clear();gue.reflete(false);eu.saiDela(t)},
    chega(m,id){S.dono?doPassageiro(m,id):doCapitao(m)}
  }})
  // (Whoever has not been heard of for a second is not holding anything.)
  const agora=()=>performance.now(),fresco=o=>!!o&&agora()-o.em<1200,deQuem=id=>S.gente.get(id)?.nome??'Alguém',ficha=id=>{let o=turma.get(id);if(!o)turma.set(id,o={id,a:null,m:[0,0],f:0,s:null,p:null,t:0,em:0});return o}
  // --- On the phone the ship is on ----------------------------------------------------------------
  function doPassageiro(m,id){
    const o=ficha(id);if(m.q==='g'){o.em=agora();o.m=[num(m.m?.[0]),num(m.m?.[1])];o.f=m.f?1:0;o.s=Array.isArray(m.s)?m.s.map(x=>num(x)):null;o.p=Array.isArray(m.p)?m.p.map((x,i)=>i===5?String(x):num(x)):null;return}
    if(m.q==='senta'){for(const k of ASSENTOS)if(donos[k]===id)donos[k]=null;if(ASSENTOS.includes(m.a)&&!donos[m.a]&&eu.assento!==m.a)donos[m.a]=id;o.a=ASSENTOS.find(k=>donos[k]===id)??null;manda=0;return}
    if(m.q==='pede'){if(!gue.atual)eu.missao(m.i,deQuem(id));return}if(m.q==='faz'){if(m.e==='buzina'){eu.buzina();S.manda({q:'fom'},{menos:id})}else if(m.e==='casa'){if(!donos.piloto)eu.praCasa();else S.pra(id,{q:'diz',t:'Tem gente no leme! Peça pra '+deQuem(donos.piloto)+'.'})}else if(donos.piloto===id&&m.e==='solta')eu.decola();else if(donos.piloto===id&&m.e==='atraca')eu.atraca()}
  }
  function conta(){
    const s=eu.estado(),l=[[S.eu,...eu.pessoa()]];for(const o of turma.values())if(o.p&&!o.a)l.push([o.id,...o.p]);const eu_=eu.assento
    S.manda({q:'n',z:1,d:s.d,f:s.f,p:[r1(nave.p.x),r1(nave.p.y),r1(nave.p.z)],r:[r3(nave.q.x),r3(nave.q.y),r3(nave.q.z),r3(nave.q.w)],v:[r1(nave.v.x),r1(nave.v.y),r1(nave.v.z)],u:r2(nave.turbo),a:ASSENTOS.map(k=>k===eu_?S.eu:donos[k]),g:l.filter(o=>o.length>2),w:gue.foto()},{solto:true})
  }
  // The guns the others are at: they shoot from here.
  function fogo(dt){for(const k of ASSENTOS.slice(1)){const id=donos[k],o=id&&turma.get(id);if(!o)continue;o.t-=dt;if(o.f&&fresco(o)&&o.t<=0&&!gue.caiu){o.t=.12;eu.dispara(k,o.m)}}}
  // --- On the others -----------------------------------------------------------------------------------
  function doCapitao(m){
    // (Not before they are aboard: until then this phone is somewhere else.)
    if(m.q==='fom'){eu.buzina();return}if(m.q==='diz'){painel.diz(String(m.t).slice(0,90),2.4);return}
    if(m.q!=='n')return;ultimo=m;if(mudando||entrando)return
    if(alvo&&alvo.d!==m.d||!alvo){alvo={d:m.d,p:V(...m.p),v:V(...m.v),q:new T.Quaternion(...m.r),w:V(),t:0,u:0};mudando=true;Promise.resolve(eu.vaiPara(m.d,alvo.p,alvo.q)).catch(e=>console.warn('Tripulação',e)).finally(()=>{mudando=false;if(alvo){nave.p.copy(alvo.p);nave.q.copy(alvo.q);nave.v.copy(alvo.v)}});return}
    // How fast it turns, from one word to the next: it goes on turning until there is another.
    q.set(...m.r);const D=max(.03,min(.6,alvo.t)),dq=q.clone().multiply(alvo.q.invert());if(dq.w<0){dq.x*=-1;dq.y*=-1;dq.z*=-1;dq.w*=-1}a.set(dq.x,dq.y,dq.z);const s_=a.length(),g=2*Math.atan2(s_,dq.w)/D;if(s_>1e-6&&g<6)a.multiplyScalar(g/s_);else a.set(0,0,0);alvo.w.lerp(a,.6);
    alvo.p.set(...m.p);alvo.v.set(...m.v);alvo.q.copy(q);alvo.t=0;alvo.u=num(m.u);eu.fase_(m.f);ASSENTOS.forEach((k,i)=>{donos[k]=m.a?.[i]??null});for(const [id,...p] of m.g??[])if(id!==S.eu)ficha(id).p=p;for(const o of turma.values())o.a=ASSENTOS.find(k=>donos[k]===o.id)??null
    if(m.w)gue.espelha(m.w,['esquerda','cima','direita'].indexOf(eu.assento))
    // The seat this one is on is theirs only if the captain says so: asked for again, or given up.
    const k=eu.assento;if(k){const q=donos[k],t=agora();if(q===S.eu)pedi=t;else if(q&&S.gente.has(q)){if(t-pedi>500){painel.diz(deQuem(q)+' chegou antes nesse lugar!',2.4);eu.levanta()}}else if(t-pedi>1400){pedi=t;S.manda({q:'senta',a:k})}}
  }
  // `meu`: how this one holds the stick. What it does is seen at once here, and drawn to what
  // it did where the ship is, little by little.
  const gira=new T.Quaternion(),eixo=V();
  function segue(dt,meu=null){
    if(!alvo||mudando||!(dt>0))return;alvo.t+=dt;const w=alvo.w.length();gira.copy(alvo.q);if(w>1e-4)gira.premultiply(q.setFromAxisAngle(eixo.copy(alvo.w).divideScalar(w),w*min(.45,alvo.t)))
    if(meu){eu.preve(dt,meu);a.copy(alvo.p).addScaledVector(alvo.v,min(.6,alvo.t));if(a.distanceTo(nave.p)>max(300,alvo.v.length()*.8)){nave.p.copy(a);nave.q.copy(alvo.q);nave.v.copy(alvo.v)}else{nave.p.lerp(a,1-exp(-dt*3.2));nave.q.slerp(gira,1-exp(-dt*1.9));nave.v.lerp(alvo.v,1-exp(-dt*2.6))}nave.rapido=nave.v.length();return}
    nave.p.addScaledVector(alvo.v,dt);a.copy(alvo.p).addScaledVector(alvo.v,min(.6,alvo.t));const L=a.distanceTo(nave.p),k=1-exp(-dt*8);if(L>max(300,alvo.v.length()*.8))nave.p.copy(a);else nave.p.lerp(a,k);nave.q.slerp(gira,1-exp(-dt*9));nave.v.copy(alvo.v);nave.rapido=alvo.v.length();nave.turbo+=(alvo.u-nave.turbo)*k
  }
  function fala(){
    const p=eu.assento,o={q:'g',z:1,m:p&&p!=='piloto'?[r3(eu.miras[p].yaw),r3(eu.miras[p].pitch)]:[0,0],f:p&&p!=='piloto'&&meuFogo?1:0};if(p==='piloto'&&meuStick)o.s=meuStick;if(!p)o.p=eu.pessoa();S.manda(o,{solto:true})
  }
  const api={sala:S,turma,
    get on(){return S.on},get dono(){return S.dono},get visita(){return S.on&&!S.dono},get gente(){return S.on?S.gente.size:1},get pronto(){return !!alvo&&!mudando},
    assentoDe:id=>ASSENTOS.find(k=>donos[k]===id)??null,
    // Whoever else has that seat, by name.
    quem(k){const id=donos[k];return id&&id!==S.eu&&S.gente.has(id)?deQuem(id):null},lista:()=>[...S.gente.values()].map(o=>o.nome+(o.id===S.eu?' (você)':'')),
    senta(k){if(!S.on)return;meuFogo=false;meuStick=null;if(S.dono){for(const x of ASSENTOS)if(donos[x]===S.eu)donos[x]=null;manda=0;return}pedi=agora();S.manda({q:'senta',a:k})},
    // How another holds the stick, for the ship to go by; or nothing, and nobody is there.
    piloto(){const id=donos.piloto,o=id&&turma.get(id);if(!o||agora()-o.em>4000)return null;const s=fresco(o)&&o.s||[0,0,0,0,0];return {x:max(-1,min(1,s[0])),y:max(-1,min(1,s[1])),turbo:!!s[2],freio:!!s[3],hit:!!s[4]}},
    mira(k){const id=donos[k],o=id&&turma.get(id);return o?o.m:null},fogo(v){meuFogo=v},stick(i){meuStick=[r2(i.x||0),r2(i.y||0),i.grip?1:0,i.dive?1:0,i.hit?1:0]},
    pede(i){S.manda({q:'pede',i});painel.diz('Pedido feito ao capitão!',1.8)},avisa(e){if(!S.dono)S.manda({q:'faz',e});else if(e==='buzina')S.manda({q:'fom'})},segue,
    passo(dt){
      if(!S.on)return;if(!S.dono&&alvo&&!mudando){if(alvo.t<2.5)calado=0;else if((calado-=dt)<=0){calado=5;painel.diz('Esperando o capitão voltar...',4)}}
     if(S.dono)fogo(dt);if((manda-=dt)>0)return;if(S.dono){manda=S.direto?.080:.20;if(S.gente.size>1)conta()}else{manda=S.direto?.066:.16;fala()}
    },
    // --- To call them, and to come when called ---
    async abre(){if(S.on)return S.id;chamando=true;try{for(const k of ASSENTOS)donos[k]=null;turma.clear();return await S.abre()}finally{chamando=false}},
    async entra(id){if(S.on&&S.dono)S.larga();alvo=ultimo=null;for(const k of ASSENTOS)donos[k]=null;turma.clear();entrando=true;try{const r=await S.bate(id);if(r!==true)return r;gue.reflete(true);try{await eu.entraNela()}catch(e){console.warn('Tripulação',e);S.larga();gue.reflete(false);return 'rede'}if(!S.on){eu.saiDela('Quem chamou saiu.');return 'ninguem'}return true}finally{entrando=false}},
    larga(){if(!S.on)return;const era=!S.dono;S.larga();alvo=ultimo=null;turma.clear();for(const k of ASSENTOS)donos[k]=null;if(era)gue.reflete(false)},
    get chamando(){return chamando},renova(){S.renova()},ouve(){S.ouveSalas()},cala(){if(!S.on)S.calaSalas()},abertas:()=>[...S.salas.values()].filter(s=>s.fala===FALA),fim(){S.fim()}}
  void hypot;return api
}
