// Those who play when there is nobody to: where they go, whom they see, how
// well they aim. Three tempers (armas.js, DIFICULDADES), one way of thinking.
// They get no more than a player would: they must have somebody in sight, or
// have heard them.
import {ARMAS} from './armas.js'
const {min,max,abs,hypot,atan2,PI,sin,cos,floor,sqrt,exp,asin,sign}=Math
const volta=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a}

export function bots(G,{acaso=Math.random}={}){
  const {M,K,map}=G,entre=(a,b)=>a+(b-a)*acaso(),um=L=>L[floor(acaso()*L.length)],plano=[{sitio:'A'},{sitio:'A'}],aviso=[null,null]
  let rotas=0 // ways worked out in this moment: one is enough
  const meio=q=>{const b=map.bombas[q];return {x:(b.x0+b.x1)/2,y:b.y,z:(b.z0+b.z1)/2}}

  // --- Where to wait for them: found once for each map -----------------------------------
  // Places from where one sees a stretch of the way in, with a wall at hand.
  const postos={}
  function acha(q){
    const c=meio(q),L=[],vias=[0,3,5].map(i=>map.nasce.ataque[i%map.nasce.ataque.length]).map(([x,z])=>K.rota({x,y:0,z},c)).filter(Boolean),miras=[]
    for(const r of vias){let falta=0;for(let i=r.length-1;i>0&&falta<30;i--){const a=r[i],b=r[i-1],l=hypot(a.x-b.x,a.z-b.z);for(let s=0;s<l;s+=2){const d=falta+s;if(d>6&&d<26)miras.push({x:a.x+(b.x-a.x)*s/l,y:a.y+(b.y-a.y)*s/l,z:a.z+(b.z-a.z)*s/l})}falta+=l}}
    for(let i=0;i<150&&L.length<60;i++){
      const s=K.sorte(max(.5,c.x-13),max(.5,c.z-13),min(map.x-.5,c.x+13),min(map.z-.5,c.z+13),acaso);if(!s)continue
      let m=null,n=0;for(const o of miras){const d=hypot(o.x-s.x,o.z-s.z);if(d>5&&d<27&&M.ve(s.x,s.y+1.55,s.z,o.x,o.y+1.4,o.z)){n++;if(!m||d>hypot(m.x-s.x,m.z-s.z))m=o}}
      if(!m)continue;let muro=0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!M.livre(s.x+a*.7,s.y+.02,s.z+b*.7))muro++
      L.push({...s,olha:m,nota:muro*1.4+min(4,n)*.5-hypot(s.x-c.x,s.z-c.z)*.12+acaso()})
    }
    L.sort((a,b)=>b.nota-a.nota);const r=[];for(const p of L)if(r.every(o=>hypot(o.x-p.x,o.z-p.z)>3)&&r.push(p)>7)break
    return postos[q]=r.length?r:[{...c,olha:{x:c.x+5,y:c.y,z:c.z}}]
  }
  for(const q in map.bombas)acha(q)
  // It may begin before all of them have been to the shop: then, on the run.
  G.ouve('vale',()=>{if(G.dono)for(const p of G.jogadores)if(p.bot&&p.meu&&p.b&&!p.comprou){p.comprou=true;compras(p)}})

  // --- Each round --------------------------------------------------------------------------
  const novo=p=>({alvo:null,vejo:0,visto:null,ouvi:null,rota:null,i:0,meta:null,pede:0,olha:acaso()*.2,ex:0,ey:0,rajada:0,folga:0,lado:um([-1,1]),troca:0,preso:0,ax:p.c.x,az:p.c.z,tp:0,papel:null,posto:null,compra:entre(.4,3.5),sossego:0,lanca:0,alta:acaso()<G.D.cabeca,vai:entre(0,1.6),dorme:0,gira:entre(0,6)})
  G.ouve('rodada',()=>{
    aviso[0]=aviso[1]=null;if(G.modo!=='bomba')return
    for(const t of [0,1]){plano[t]={sitio:um(['A','B'])};let n=0;for(const p of G.doLado(t))if(p.bot){p.b=novo(p);if(G.ataque===t)p.b.papel=n===3&&acaso()<.5?'fura':'junto';else{const q=n%5===4?um(['A','B']):n%2?'B':'A';p.b.papel=q;p.b.posto=um(postos[q])}n++}}
  })
  G.ouve('nasce',({p})=>{if(p.bot&&G.modo==='mata')p.b=novo(p)})
  // What is heard: shots far off, steps near by.
  const ouviu=(p,raio)=>{for(const b of G.jogadores)if(b.bot&&b.vivo&&b.meu&&b.time!==p.time&&b.b){const d=hypot(b.c.x-p.c.x,b.c.z-p.c.z);if(d<raio){b.b.ouvi={x:p.c.x+entre(-1,1)*d*.1,y:p.c.y,z:p.c.z+entre(-1,1)*d*.1,t:G.t};b.b.dorme=0}}}
  G.ouve('tiro',({p})=>ouviu(p,G.D.ouve*2.2));G.ouve('passo',({p,leve})=>{if(!leve)ouviu(p,G.D.ouve*.6)})
  G.ouve('leva',({o,por,x,z})=>{if(o.bot&&o.b&&por&&por.time!==o.time){o.b.ouvi={x:por.c.x,y:por.c.y,z:por.c.z,t:G.t,dor:true};void x;void z}})
  G.ouve('plantou',()=>{for(const p of G.jogadores)if(p.bot&&p.b){p.b.meta=null;p.b.rota=null;p.b.posto=null}})

  function compras(p){
    const d=G.D.esperto,tem=q=>p.tem[2]===q,rifle=p.time?'emequatro':'aca',C=q=>!G.naoPode(p,q)&&!G.compra(p,q)
    if(G.modo==='mata'){if(!p.tem[2])C(um([rifle,rifle,'metralhinha','doze','pipoqueira','penoventa','feira','olhuda',acaso()<.4?'metranca':rifle,acaso()<.5?'awpincel':'matapombo']));C('capacete');if(acaso()<.6)C(um(['bexiga','bexiga','farinha']));return}
    const $=p.dinheiro
    if(!p.tem[2]){if($>=5500&&acaso()<.20+.1*d)C(um(['awpincel','awpincel','metranca']));else if($>=4000&&acaso()<.25)C('olhuda');else if($>=(p.time?3300:3100))C(rifle);else if($>=2400&&acaso()<.8)C(um(['feira','feira','penoventa','pipoqueira','matapombo']));else if($>=2000&&acaso()<.75)C(um(['metralhinha','metralhinha','doze','matapombo']));else if($>=1300&&$<1900&&acaso()<.35)C('metralhinha');else if($<=900&&acaso()<.35)C(um(['trovao','tecoteco']))}
    void tem;C(p.dinheiro>=1500?'capacete':'capa');if(!G.atacante(p)&&acaso()<.5)C('kit');if(p.dinheiro>=300&&acaso()<.35+.45*d)C(acaso()<.7?'bexiga':'farinha');if(p.dinheiro>=300&&acaso()<.22*d)C('fumace')
  }

  // --- Seeing ---------------------------------------------------------------------------------
  function olha(p,b,quanto){
    const D=G.D;let m=null,nota=1e9;if(p.cego>.3){b.alvo=null;b.vejo=0;b.rajada=0;return}
    for(const o of G.jogadores){
      if(!o.vivo||o.time===p.time||o.protege>0)continue
      const dx=o.c.x-p.c.x,dz=o.c.z-p.c.z,d=hypot(dx,dz);if(d>D.visao)continue
      const ang=abs(volta(atan2(-dx,-dz)-p.yaw));if(ang>1.15&&d>2.6&&!(b.ouvi?.dor&&G.t-b.ouvi.t<.8))continue
      if(!G.ve(p,o))continue
      const n=d*(1+ang*.6)*(o===b.alvo?.6:1);if(n<nota){nota=n;m=o}
    }
    if(m){if(b.alvo!==m){b.alvo=m;b.vejo=0;b.alta=acaso()<D.cabeca;b.ex=entre(-1,1)*D.erro*2.2;b.ey=entre(-.6,.8)*D.erro*1.6}b.vejo+=quanto;b.visto={x:m.c.x,y:m.c.y,z:m.c.z,t:G.t,vx:m.c.vx,vz:m.c.vz};avisa(p,m)}
    else if(b.alvo){b.alvo=null;b.vejo=0;b.rajada=0}
  }
  // Those who defend call the others over to where they are coming.
  function avisa(p,o){
    if(G.modo!=='bomba'||G.atacante(p)||G.bomba.onde==='plantada')return
    const a=aviso[p.time]??={A:new Map(),B:new Map(),foi:null},d=q=>{const m=meio(q);return hypot(o.c.x-m.x,o.c.z-m.z)},q=d('A')<d('B')?'A':'B';if(d(q)>30)return
    a[q].set(o.id,G.t);let n=0;for(const t of a[q].values())if(G.t-t<7)n++
    if(n>=2&&a.foi!==q){a.foi=q;for(const e of G.vivos(p.time))if(e.bot&&e.b&&e.b.papel!==q&&acaso()<.5+.45*G.D.esperto)e.b.vira={q,t:G.t+entre(.5,1.9)}}
  }
  // Turns towards a bearing, no faster than they can.
  function vira(p,yaw,pitch,quanto,dt){const dy=volta(yaw-p.yaw),dp=pitch-p.pitch,k=1-exp(-9*dt),m=quanto*dt;p.yaw=volta(p.yaw+max(-m,min(m,dy*k*1.6)));p.pitch=max(-1.4,min(1.4,p.pitch+max(-m,min(m,dp*k*1.6))));return hypot(dy*cos(pitch),dp)}

  // --- Going -------------------------------------------------------------------------------------
  function vaiPara(p,b,q,perto=.9){
    const c=p.c;if(!q)return true
    if(hypot(q.x-c.x,q.z-c.z)<perto&&abs((q.y??c.y)-c.y)<1.3){b.rota=null;return true}
    const outra=!b.meta||hypot(b.meta.x-q.x,b.meta.z-q.z)>1.6
    if((outra||!b.rota)&&G.t>b.pede&&rotas<1){rotas++;b.pede=G.t+.55+acaso()*.4;b.meta={x:q.x,y:q.y??0,z:q.z};b.rota=K.rota(c,b.meta);b.i=1;if(!b.rota){b.pede=G.t+1.5;b.meta=null;return true}}
    if(!b.rota)return false
    while(b.i<b.rota.length){const r=b.rota[b.i];if(hypot(r.x-c.x,r.z-c.z)<(b.i===b.rota.length-1?.45:.55)&&abs(r.y-c.y)<1.4)b.i++;else break}
    if(b.i>=b.rota.length){b.rota=null;return true}
    return false
  }
  // The wish of the feet, from a way over the ground.
  function anda(p,dx,dz,f=1){const l=hypot(dx,dz)||1,x=dx/l*f,z=dz/l*f;p.e.x=x*cos(p.yaw)-z*sin(p.yaw);p.e.z=-x*sin(p.yaw)-z*cos(p.yaw)}
  function segue(p,b,dt,f=1){
    const r=b.rota?.[b.i];if(!r)return false
    let dx=r.x-p.c.x,dz=r.z-p.c.z;const d=hypot(dx,dz)
    for(const o of G.jogadores)if(o!==p&&o.vivo&&o.time===p.time){const ex=p.c.x-o.c.x,ez=p.c.z-o.c.z,e=hypot(ex,ez);if(e<.9&&e>.01){dx+=ex/e*(.9-e)*1.4;dz+=ez/e*(.9-e)*1.4}}
    anda(p,dx,dz,f);if((r.pula||r.y-p.c.y>.56)&&d<1.25&&p.c.solo)p.e.pula=!p.pulou
    // Held by something: a hop, then another way.
    b.tp+=dt;if(b.tp>.45){const m=hypot(p.c.x-b.ax,p.c.z-b.az);b.ax=p.c.x;b.az=p.c.z;b.tp=0;if(m<.22){b.preso++;if(b.preso===1)p.e.pula=!p.pulou;else if(b.preso>2){b.rota=null;b.pede=0;b.preso=0;b.foge=G.t+.5;b.fx=entre(-1,1);b.fz=entre(-1,1)}}else b.preso=0}
    if(b.foge>G.t)anda(p,b.fx,b.fz)
    return true
  }

  // --- Fighting ------------------------------------------------------------------------------------
  function luta(p,b,dt){
    const D=G.D,o=b.alvo,a=ARMAS[p.mao],dx=o.c.x-p.c.x,dz=o.c.z-p.c.z,d=hypot(dx,dz)
    // The hand is never quite still, and settles the longer they are in sight.
    const acha=D.acha*(b.espera>1.2?.5:1),calma=max(.35,(b.espera>1.2?.68:1)-.35*min(2,max(0,b.vejo-acha))),v=hypot(o.c.vx,o.c.vz),q=D.erro*calma*(1+v*.10)*(p.c.solo?1:1.8);b.ex+=(-b.ex*2.6)*dt+sqrt(dt)*q*2.1*(acaso()*2-1);b.ey+=(-b.ey*2.6)*dt+sqrt(dt)*q*1.4*(acaso()*2-1)
    const y=(b.alta?G.cabecaDe(o):o.c.y+1.12-.35*o.baixo)-(p.c.y+p.olho),yaw=atan2(-dx,-dz)+b.ex,pitch=atan2(y,d)+b.ey-p.recuo[0]*(.35+.55*D.esperto),fora=vira(p,yaw,pitch,D.vira*1.35,dt)
    p.e.agacha=false
    if(b.vejo<acha){b.folga=entre(...D.folga)*.3;return}
    // What is in hand serves, or something else does.
    if(p.mao==='bomba'||a.joga)p.e.troca=p.tem[2]??p.tem[1]
    // Nothing left in it, and right there: the knife.
    else if(!a.faca&&d<2.2&&p.balas[p.mao]===0&&D.esperto>.4)p.e.troca=p.tem[0]
    else if(!a.faca&&p.balas[p.mao]===0&&p.mao===p.tem[2]&&p.balas[p.tem[1]]>0&&d<14)p.e.troca=p.tem[1]
    else if(a.faca&&d>2.4&&(p.tem[2]||p.balas[p.tem[1]]>0))p.e.troca=p.tem[2]&&p.balas[p.tem[2]]+p.guardadas[p.tem[2]]>0?p.tem[2]:p.tem[1]
    if(a.zoom&&!p.zoom&&!p.volta&&d>(a.ferrolho?9:18)&&p.saca<=0)p.e.mira=!p.mirou
    const alcanca=a.bagos?13:a.faca?1.6:60,mira=max(.30/d,.02)*(D.esperto<.5?2.4:1.5)+(a.bagos?.05:0)
    b.folga-=dt
    if(d<alcanca&&fora<mira+abs(b.ex)*.6&&(!a.ferrolho||!a.zoom||p.zoom||d<8)){
      if(b.rajada>0||b.folga<=0){if(b.rajada<=0)b.rajada=a.auto?floor(entre(...D.rajada)+(d<9?3:0)):1
        if(p.espera<=0&&p.saca<=0&&!(p.recarga>0&&!a.cartucho)){p.e.atira=true;if(--b.rajada<=0)b.folga=entre(...D.folga)*(d<8?.45:d>22?1.35:1)*(a.auto?1:.55)}}
    }
    // The feet: aside, now one way, now the other; still, those who know better, while they shoot.
    if((b.troca-=dt)<0){b.troca=entre(.35,1.1);b.lado=acaso()<.72?-b.lado:b.lado;b.para=acaso()<D.para;b.agacha=acaso()<.18*D.esperto&&d>7}
    const longe=d>alcanca*.8,perto=d<4&&!a.faca,l=b.para&&!perto?0:b.lado*.9,f=longe||a.faca?1:perto?-.6:a.bagos?.8:0
    let mx=dz/d*l*-1+dx/d*f,mz=dx/d*l+dz/d*f
    // Not off an edge, nor into a wall for ever.
    if(hypot(mx,mz)>.1){const n=hypot(mx,mz),x=p.c.x+mx/n*.8,z=p.c.z+mz/n*.8;if(!M.livre(x,p.c.y+.5,z,1.2)||M.chao(x,z,p.c.y+.5).y<p.c.y-1.1){b.lado=-b.lado;mx=mz=0}}
    if(hypot(mx,mz)>.05)anda(p,mx,mz,min(1,hypot(mx,mz)))
    p.e.agacha=!!b.agacha&&b.para
  }
  // A balloon over what hides them.
  function lanca(p,b,q,dt){
    if(p.mao!==b.lanca){p.e.troca=b.lanca;return}
    const dx=q.x-p.c.x,dz=q.z-p.c.z,d=min(24,hypot(dx,dz)),s=min(.98,15*d/(13.5*13.5)),pitch=.5*asin(s)-.10+(d<8?-.05:0),f=vira(p,atan2(-dx,-dz),pitch,7,dt);if(f<.08&&p.saca<=0){p.e.atira=true;b.lanca=null;b.lancou=G.t}
  }

  // --- What there is to do ---------------------------------------------------------------------------
  function tarefa(p,b){
    const B=G.bomba
    if(G.modo==='mata'){ // towards where somebody is, more or less
      if(!b.alvoM||G.t>b.ateM||hypot(b.alvoM.x-p.c.x,b.alvoM.z-p.c.z)<2){const o=um(G.vivos(1-p.time));const x=o?o.c.x:map.x/2,z=o?o.c.z:map.z/2;b.alvoM=K.sorte(max(.5,x-7),max(.5,z-7),min(map.x-.5,x+7),min(map.z-.5,z+7),acaso)??null;b.ateM=G.t+entre(6,12)}
      return {q:b.alvoM,perto:1.5}
    }
    if(G.atacante(p)){
      if(B.onde==='plantada'){ // round it, looking out
        if(!b.posto||b.posto.de!=='guarda'){const s=postos[B.sitio??plano[p.time].sitio]??[],o=s.filter(o=>hypot(o.x-B.x,o.z-B.z)<11),l=o.length?um(o):K.sorte(B.x-6,B.z-6,B.x+6,B.z+6,acaso);b.posto=l?{...l,olha:l.olha??{x:B.x,y:B.y,z:B.z},de:'guarda'}:null}
        return {q:b.posto,perto:1,fica:true,olha:acaso()<.5?B:null}
      }
      if(B.onde==='chao'){const L=G.vivos(p.time).filter(o=>o.bot&&o.meu).sort((u,v)=>hypot(u.c.x-B.x,u.c.z-B.z)-hypot(v.c.x-B.x,v.c.z-B.z));if(L[0]===p||L[1]===p&&hypot(p.c.x-B.x,p.c.z-B.z)<14)return {q:B,perto:.4}}
      const eu=B.onde==='mao'&&B.quem===p.id,s=b.papel==='fura'&&!eu?(plano[p.time].sitio==='A'?'B':'A'):plano[p.time].sitio
      if(!b.ponto||b.pontoS!==s){const m=map.bombas[s];b.pontoS=s;b.ponto=K.sorte(m.x0+.6,m.z0+.6,m.x1-.6,m.z1-.6,acaso)??meio(s)}
      if(eu){if(G.contexto(p)?.q==='planta'&&hypot(b.ponto.x-p.c.x,b.ponto.z-p.c.z)<1.6)return {planta:true};return {q:b.ponto,perto:.8}}
      // With a person carrying it, they go about them.
      const c=G.acha(B.quem);if(c&&!c.bot&&B.onde==='mao'&&b.papel!=='fura'&&G.resta>30){if(!b.junto||G.t>b.ateJ){b.junto=K.sorte(max(.5,c.c.x-5),max(.5,c.c.z-5),min(map.x-.5,c.c.x+5),min(map.z-.5,c.c.z+5),acaso);b.ateJ=G.t+entre(2,4)}return {q:b.junto??b.ponto,perto:1.6}}
      return {q:b.ponto,perto:1.2,fica:true}
    }
    if(B.onde==='plantada'){
      const L=G.vivos(p.time).sort((u,v)=>(u.kit?-6:0)+hypot(u.c.x-B.x,u.c.z-B.z)-(v.kit?-6:0)-hypot(v.c.x-B.x,v.c.z-B.z)),falta=B.resta,d=hypot(p.c.x-B.x,p.c.z-B.z);if(falta<2.5&&d>4)return {q:um(postos.A),perto:2}
      if((L[0]===p||L.slice(0,2).includes(p)&&!L.some(o=>o.faz?.q==='limpa'))&&d<1.15)return {limpa:true}
      return {q:B,perto:L[0]===p?.95:3.2}
    }
    // Somebody was seen or heard at the other place: over there.
    if(b.vira&&G.t>b.vira.t){b.papel=b.vira.q;b.vira=null;b.posto=null;b.rota=null}
    if(!b.posto)b.posto=um(postos[b.papel]??postos.A)
    return {q:b.posto,perto:.8,fica:true,olha:b.posto.olha}
  }

  function pensa(p,dt){
    const b=p.b??=novo(p),e=p.e;rotas=0
    e.x=e.z=0;e.pula=e.agacha=e.anda=e.atira=e.mira=e.recarrega=e.usa=false
    if(G.fase==='compra'||G.modo==='mata'&&!p.comprou){if((b.compra-=dt)<0&&!p.comprou){p.comprou=true;compras(p)}if(G.fase==='compra'){b.vai=entre(0,1.1);p.yaw=volta(p.yaw+sin(G.t*.9+b.gira)*.25*dt);return}}
    if(G.fase==='fim'&&!b.alvo){p.yaw+=dt*(b.lado*1.4);e.pula=acaso()<.02;return}
    if((b.olha-=dt)<0){const q=.10+.07*acaso();b.olha=q;olha(p,b,q)}
    if(b.alvo&&!b.alvo.vivo)b.alvo=null
    const t=tarefa(p,b),B=G.bomba,urge=B.onde==='plantada'&&!G.atacante(p)&&B.resta<14
    // On the bomb one keeps at it, unless they are right there.
    if((t.limpa||t.planta)&&(!b.alvo||t.limpa&&B.resta<5||hypot(b.alvo.c.x-p.c.x,b.alvo.c.z-p.c.z)>18)){e.usa=true;if(t.limpa)vira(p,atan2(-(B.x-p.c.x),-(B.z-p.c.z)),-.7,5,dt);return}
    // Flour in the eyes: they stand where they are and rub them.
    if(p.cego>.3){b.lanca=null;p.yaw=volta(p.yaw+sin(G.t*7+b.gira)*1.5*dt);e.agacha=b.gira>3;return}
    if(b.alvo){b.lanca=null;luta(p,b,dt);return}if(!b.alvo&&b.visto&&G.t-b.visto.t>1.5)b.espera??=0
    b.vai-=dt;if(b.vai>0)return
    const visto=b.visto&&G.t-b.visto.t<5?b.visto:null,ouvi=b.ouvi&&G.t-b.ouvi.t<(b.ouvi.dor?3:2.2)?b.ouvi:null,sinal=visto&&(!ouvi||visto.t>ouvi.t-.5)?visto:ouvi
    // Loads while nobody is about.
    const a=ARMAS[p.mao];if(a.pente&&p.balas[p.mao]<a.pente*(sinal?.3:.62)&&p.guardadas[p.mao]>0&&!p.recarga)e.recarrega=true
    // They set out knife in hand, as everybody does: it is lighter.
    const corre=G.modo==='bomba'&&G.fase==='joga'&&G.passou<4.5+b.gira*.4&&!sinal
    if(corre){if(!a.faca&&!p.recarga&&!p.usou)e.troca=p.tem[0]}
    else if((a.faca||p.mao==='bomba'||a.joga&&!b.lanca)&&!(G.contexto(p)?.q==='planta')){const q=p.tem[2]??p.tem[1];if(q&&p.mao!==q)e.troca=q}
    if(b.lanca){const q=visto??ouvi;if(q)lanca(p,b,q,dt);else{b.lanca=null}return}
    if(sinal&&(p.joga.bexiga||p.joga.farinha)&&!b.lanca&&G.t-(b.lancou??-20)>9){const d=hypot(sinal.x-p.c.x,sinal.z-p.c.z);if(d>7&&d<20&&acaso()<dt*(.12+.6*G.D.esperto)&&!G.vivos(p.time).some(o=>o!==p&&hypot(o.c.x-sinal.x,o.c.z-sinal.z)<5))b.lanca=p.joga.farinha?'farinha':'bexiga'}
    if(p.joga.fumace&&!b.fumou&&t.q&&G.atacante(p)&&B.onde==='mao'){const m=meio(plano[p.time].sitio),d=hypot(m.x-p.c.x,m.z-p.c.z);if(d<20&&d>9){b.fumou=true;if(acaso()<.7){b.visto={x:m.x,y:m.y,z:m.z,t:G.t};b.lanca='fumace'}}}
    // Those who wait turn to where the noise came from; the rest go on, or go to see.
    const parado=t.fica&&vaiPara(p,b,t.q,t.perto)
    if(sinal&&(parado||G.modo==='mata'||ouvi?.dor)&&!urge){
      const dx=sinal.x+(sinal.vx??0)*.4-p.c.x,dz=sinal.z+(sinal.vz??0)*.4-p.c.z,d=hypot(dx,dz);vira(p,atan2(-dx,-dz),atan2((sinal.y??0)+1.2-p.c.y-p.olho,max(1,d)),G.D.vira,dt)
      if(G.modo==='mata'||G.D.esperto>.5&&visto&&G.t-visto.t>1.2&&G.atacante(p)){if(!vaiPara(p,b,sinal,2))segue(p,b,dt,.9)}
      else if(ouvi?.dor&&!parado&&b.rota)segue(p,b,dt)
      return
    }
    b.espera=parado?(b.espera??0)+dt:0
    if(parado){
      const o=t.olha??b.posto?.olha,s=sin(G.t*.55+b.gira)*.42+sin(G.t*.23+b.gira*2)*.3;let yaw=o?atan2(-(o.x-p.c.x),-(o.z-p.c.z)):p.yaw
      vira(p,yaw+s*(G.atacante(p)?1.6:.8),o?atan2((o.y??0)+1.3-p.c.y-p.olho,max(2,hypot(o.x-p.c.x,o.z-p.c.z))):0,2.2,dt)
      // Every so often, another spot.
      if((b.sossego+=dt)>9+b.gira){b.sossego=0;if(acaso()<.5&&!G.atacante(p)&&B.onde!=='plantada')b.posto=um(postos[b.papel]??postos.A);else if(B.onde==='plantada'&&G.atacante(p))b.posto=null}
      return
    }
    if(!t.fica)vaiPara(p,b,t.q,t.perto)
    const r=b.rota?.[b.i];if(r){
      const dx=r.x-p.c.x,dz=r.z-p.c.z,d=hypot(dx,dz),n=b.rota[b.i+1];let yaw=atan2(-dx,-dz);if(n&&d<2.2)yaw=atan2(-(n.x-p.c.x),-(n.z-p.c.z))
      const s=sin(G.t*1.1+b.gira)*.16;vira(p,yaw+s,atan2(r.y+1.4-p.c.y-p.olho,max(3,d)),4.6,dt)
      // Softly, once they are near where the others wait.
      const c=G.modo==='bomba'&&G.atacante(p)&&B.onde==='mao'&&G.D.esperto>.8&&G.resta>45?meio(plano[p.time].sitio):null;e.anda=!!c&&hypot(c.x-p.c.x,c.z-p.c.z)<15&&hypot(c.x-p.c.x,c.z-p.c.z)>8
      segue(p,b,dt)
      if(d>7&&p.mao!=='bomba'&&G.D.esperto<2)void 0
    }
    void sign
  }
  return {pensa,postos,plano}
}
