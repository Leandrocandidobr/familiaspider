// A match of President Strike: who plays, what each does and what comes of
// it, round after round. It draws nothing and hears nobody: it is told what
// each player wishes (p.e), and says what happens (ouve). The same code runs
// with bots alone, at whoever opened a room, and at whoever came in: each
// device moves only its own (p.meu), and the opener also the bots and the
// clock (G.dono). See rede.js.
// In both modes it goes by rounds: whoever is painted is out until all come
// back together, and there is a moment to buy before each begins. With the
// bomb a round won is a point; in the mata-mata every one painted is, and the
// clock of the match goes on over the rounds.
import {mundo,impulso,ALTO,BAIXO,PULO,LARGO} from './fisica.js'
import {caminhos} from './caminhos.js'
import {ARMAS,EXTRAS,JOGA,fere,coice,dif} from './armas.js'
import {porId} from './elenco.js'
const {min,max,abs,hypot,sin,cos,PI,floor,exp,sqrt}=Math
export const OLHO=1.60,OLHO_BAIXO=1.03
export const TEMPO={compra:5,rodada:105,fim:5.5,bomba:35,planta:3,limpa:6,kit:3,mata:480,rodadaMata:90,fimMata:3}
export const GANHO={comeco:800,vence:3250,perde:1400,mais:500,ate:3400,planta:800,pinta:300,faca:1200,teto:16000}

export function partida({map,modo='bomba',nivel='cafe',vence=6,alvo=40,dono=true,acaso=Math.random}){
  const M=mundo(map),K=caminhos(M,map),surdos=new Map(),D=dif(nivel)
  const G={M,K,map,modo,nivel,vence,alvo,dono,t:0,fase:'espera',resta:0,rodada:0,placar:[0,0],ataque:0,bomba:{onde:null,quem:null,x:0,y:0,z:0,sitio:null,resta:0,quem2:null,prox:0},jogadores:[],voando:[],nuvens:[],chao:[],perdas:[0,0],cont:1,passou:0,falta:TEMPO.mata}
  const ouve=(q,f)=>{for(const k of q.split(' ')){if(!surdos.has(k))surdos.set(k,[]);surdos.get(k).push(f)}},diz=(q,d={})=>{for(const f of surdos.get(q)??[])f(d,q);for(const f of surdos.get('*')??[])f(d,q)}
  const acha=id=>G.jogadores.find(p=>p.id===id),doLado=t=>G.jogadores.filter(p=>p.time===t),vivos=t=>G.jogadores.filter(p=>p.vivo&&p.time===t),atacante=p=>modo==='bomba'&&p.time===G.ataque

  // --- Who plays ---------------------------------------------------------------------
  function entra({id,nome,time,heroi,bot=false,meu=true}){
    const p={id,nome,time,heroi,bot,meu,vivo:false,vida:0,capa:0,capacete:false,kit:false,cego:0,dinheiro:GANHO.comeco,c:{x:1,y:0,z:1,vx:0,vy:0,vz:0,h:ALTO,solo:true},yaw:0,pitch:0,baixo:0,olho:OLHO,
      tem:['faquinha','bisnaga',null],joga:{bexiga:0,farinha:0,fumace:0},balas:{},guardadas:{},mao:'bisnaga',antes:'faquinha',espera:0,recarga:0,saca:0,n:0,calor:0,recuo:[0,0],zoom:0,volta:0,ultimo:-9,
      e:nada(),solto:true,pulou:false,k:0,d:0,a:0,mvp:0,pontos:0,danos:new Map(),faz:null,quer:escolha0(),passos:0,comprou:false,protege:0,nasceu:0}
    enche(p,'bisnaga');G.jogadores.push(p);diz('entra',{p});return p
  }
  function sai(id){const i=G.jogadores.findIndex(p=>p.id===id);if(i<0)return;const p=G.jogadores[i];if(p.vivo&&G.bomba.quem===id)solta(p,'bomba');G.jogadores.splice(i,1);diz('sai',{p})}
  const enche=(p,a)=>{p.balas[a]=ARMAS[a].pente??0;p.guardadas[a]=ARMAS[a].reserva??0}
  function zera(p){p.tem=['faquinha','bisnaga',null];p.joga={bexiga:0,farinha:0,fumace:0};p.kit=false;p.capa=0;p.capacete=false;enche(p,'bisnaga');p.mao='bisnaga';p.antes='faquinha';p.quer=escolha0()}

  // --- Where they begin -----------------------------------------------------------------
  const lado=p=>p.time===G.ataque?'ataque':'defesa',lugar=(p,i=0)=>{const L=map.nasce[lado(p)];return L[i%L.length]}
  // They begin looking along the way out: at the furthest of it that is seen from
  // there, not at the nearest wall.
  const rumos=new Map();function rumo(q){
    const k=q[0]+','+q[1];if(!rumos.has(k)){let y=q[2]??0,m=1e9;for(const b of Object.values(map.bombas)){const r=K.rota({x:q[0],y:0,z:q[1]},{x:(b.x0+b.x1)/2,y:b.y,z:(b.z0+b.z1)/2});if(!r?.length)continue;let n=min(1,r.length-1),l=0;const e=M.chao(q[0],q[1],3).y+1.4;for(let j=1;j<r.length&&M.ve(q[0],e,q[1],r[j].x,(r[j].y??0)+1.4,r[j].z);j++)n=j;for(let j=1;j<r.length;j++)l+=hypot(r[j].x-r[j-1].x,r[j].z-r[j-1].z);if(l<m){m=l;y=Math.atan2(-(r[n].x-q[0]),-(r[n].z-q[1]))}}rumos.set(k,y)}return rumos.get(k)
  }
  function nasce(p,i=0){
    const l=lugar(p,i),[x,z]=l,yaw=rumo(l),c=p.c;Object.assign(c,{x,z,y:M.chao(x,z,3).y+.01,vx:0,vy:0,vz:0,h:ALTO,solo:true});Object.assign(p,{vivo:true,vida:100,yaw,pitch:0,baixo:0,olho:OLHO,espera:0,recarga:0,saca:.3,n:0,calor:0,recuo:[0,0],zoom:0,faz:null,cego:0,protege:0,comprou:false});p.nasceu++;p.danos.clear()
    // Where all is free, what one has chosen comes back whole.
    if(modo==='mata'&&p.meu){p.capa=p.quer.capa?100:0;p.capacete=p.quer.capacete;p.joga={...p.quer.joga}}
    for(const a of [p.tem[1],p.tem[2]])if(a)enche(p,a)
    if(p.meu){p.mao=p.tem[2]??p.tem[1]??p.tem[0];p.antes=p.tem[1]??p.tem[0]}
    diz('nasce',{p})
  }

  // --- What they carry -------------------------------------------------------------------
  const livreDeComprar=p=>p.vivo&&(G.fase==='compra'||G.fase==='joga'&&(modo==='mata'||perto(p))),perto=p=>map.nasce[lado(p)].some(q=>hypot(p.c.x-q[0],p.c.z-q[1])<7)
  const preco=(q,p=null)=>modo==='mata'?0:q==='capacete'&&p?.capa>=100?EXTRAS.capacete.mais:(ARMAS[q]??EXTRAS[q]).preco
  // Why something cannot be bought, or '' where it can.
  function naoPode(p,q){
    const a=ARMAS[q],x=EXTRAS[q];if(!a&&!x)return 'Não tem'
    if(!livreDeComprar(p))return 'Agora não dá'
    if(a?.time!=null&&a.time!==p.time)return 'É do outro time'
    if(q==='kit'&&(modo!=='bomba'||atacante(p)))return 'Só pra quem defende'
    if(q==='kit'&&p.kit||q==='capa'&&p.capa>=100||q==='capacete'&&p.capa>=100&&p.capacete||a&&!a.joga&&p.tem[a.vaga]===q&&(a.faca||p.guardadas[q]>=a.reserva))return 'Já tem'
    if(a?.joga&&p.joga[q]>=a.max)return 'Já tem'
    return p.dinheiro<preco(q,p)?'Falta dinheiro':''
  }
  function compra(p,q){
    const n=naoPode(p,q);if(n)return n
    p.dinheiro-=preco(q,p);const a=ARMAS[q]
    if(q==='capa')p.capa=100;else if(q==='capacete'){p.capa=100;p.capacete=true}else if(q==='kit')p.kit=true;else if(a.joga)p.joga[q]++
    else{if(p.tem[a.vaga]&&p.tem[a.vaga]!==q&&a.vaga===2)solta(p,p.tem[2]);p.tem[a.vaga]=q;enche(p,q);poeNaMao(p,q)}
    if(!p.bot){if(q==='capa'||q==='capacete'){p.quer.capa=true;p.quer.capacete=p.capacete}else if(a?.joga)p.quer.joga[q]=max(p.quer.joga[q],p.joga[q])}
    diz('compra',{p,q});return ''
  }
  const temMao=(p,q)=>q==='bomba'?G.bomba.quem===p.id&&G.bomba.onde==='mao':ARMAS[q].joga?p.joga[q]>0:p.tem[ARMAS[q].vaga]===q
  function poeNaMao(p,q){
    if(!q||q===p.mao||!temMao(p,q)||p.faz)return false
    if(!ARMAS[p.mao]?.joga&&p.mao!=='bomba')p.antes=p.mao
    p.mao=q;p.saca=ARMAS[q].saca;p.recarga=0;p.espera=0;p.n=0;p.zoom=0;p.volta=0;p.calor=0;diz('troca',{p});return true
  }
  // To the next one along, or to the kind asked for: 0 the knife, 1 pistol, 2 the
  // long one, 3 what is thrown, 4 the bomb.
  function troca(p,q){
    const J=JOGA.filter(k=>p.joga[k]>0)
    if(typeof q==='string'&&ARMAS[q])return poeNaMao(p,q)
    if(q==='antes')return poeNaMao(p,temMao(p,p.antes)?p.antes:p.tem[2]??p.tem[1]??p.tem[0])
    if(q===3)return poeNaMao(p,J[(J.indexOf(p.mao)+1)%(J.length||1)]??null)
    if(typeof q==='number')return poeNaMao(p,q===4?'bomba':p.tem[q])
    const T=[p.tem[2],p.tem[1],p.tem[0],...J].filter(Boolean),i=T.indexOf(p.mao),d=q==='tras'?-1:1;return poeNaMao(p,T[(i+d+T.length)%T.length])
  }
  // Leaves something on the floor in front of oneself.
  function solta(p,q){
    const c=p.c,x=c.x-sin(p.yaw)*.5,z=c.z-cos(p.yaw)*.5,ok=M.cabe(x,c.y+.02,z,.4,.12),X=ok?x:c.x,Z=ok?z:c.z,y=M.chao(X,Z,c.y+.6,.1).y
    if(q==='bomba'){Object.assign(G.bomba,{onde:'chao',quem:null,x:X,y,z:Z});if(p.mao==='bomba'){p.mao=p.tem[0];poeNaMao(p,p.tem[2]??p.tem[1])}diz('larga',{q,x:X,y,z:Z,p});return}
    const o={id:p.id+':'+G.cont++,arma:q,balas:p.balas[q]??0,guardadas:p.guardadas[q]??0,x:X,y,z:Z,t:G.t,de:p.id};G.chao.push(o);if(G.chao.length>14)G.chao.shift();if(p.tem[ARMAS[q].vaga]===q)p.tem[ARMAS[q].vaga]=null;diz('larga',{q,o,p})
  }
  function pega(p,o){
    const i=G.chao.indexOf(o),a=ARMAS[o.arma];if(i<0)return false
    if(p.tem[a.vaga])solta(p,p.tem[a.vaga]);G.chao.splice(G.chao.indexOf(o),1);p.tem[a.vaga]=o.arma;p.balas[o.arma]=o.balas;p.guardadas[o.arma]=o.guardadas;poeNaMao(p,o.arma);diz('pega',{p,o});return true
  }
  function pegaBomba(p){Object.assign(G.bomba,{onde:'mao',quem:p.id});diz('pegaBomba',{p})}

  // --- Shooting ----------------------------------------------------------------------------
  const cabecaDe=p=>p.c.y+(porId[p.heroi]?.olho??1.6)-p.baixo*.56
  // How wide a shot may go, now.
  function abertura(p,q=p.mao){
    const a=ARMAS[q];if(!a?.abre)return 0
    const v=hypot(p.c.vx,p.c.vz)/a.anda,[parado,,]=p.zoom&&a.mira?a.mira:[a.abre],mv=p.zoom&&a.mira?a.mira[1]:a.move;let r=parado+min(a.sobe[1],p.calor)+mv*min(1,max(0,v-.12))**1.5+(p.c.solo?0:p.zoom&&a.mira?a.mira[2]:a.ar)
    return r*(p.baixo>.6&&p.c.solo?.72:1)
  }
  const frente=(yaw,pitch)=>[-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)]
  const olhos=p=>[p.c.x,p.c.y+p.olho,p.c.z]
  // The nearest of the other side that a line meets before `ate`.
  const T={p:null,t:0,parte:'corpo'}
  function alvoEm(quem,ox,oy,oz,dx,dy,dz,ate,folga=0){
    T.p=null;T.t=ate
    const h2=dx*dx+dz*dz
    for(const p of G.jogadores){
      if(!p.vivo||p.time===quem.time||p.protege>0)continue
      const x=p.c.x-ox,z=p.c.z-oz,perto2=(x*dz-z*dx)**2;if(perto2>.36*h2+.02||x*dx+z*dz<-.5)continue
      const cy=cabecaDe(p)-oy,r=(porId[p.heroi]?.raio??.155)+.015+folga
      { // the head: a ball
        const b=x*dx+cy*dy+z*dz,d2=x*x+cy*cy+z*z-b*b;if(b>0&&d2<r*r){const t=b-sqrt(r*r-d2);if(t<T.t&&t>-.1){T.t=max(0,t);T.p=p;T.parte='cabeca'}}
      }
      const k=1-.30*p.baixo,pe=p.c.y-oy
      for(const [y0,y1,R,parte] of [[.80*k,(porId[p.heroi]?.olho??1.6)-p.baixo*.56-.30,.265,'corpo'],[.06,.80*k,.20,'perna']]){
        // an upright capsule: where the line passes nearest its middle
        const q=R+folga,A=pe+y0+q*.5,B=pe+y1-q*.2;if(h2<1e-6)continue
        let s=(x*dx+z*dz)/h2,y=dy*s;y=max(A,min(B,y));s=x*dx+y*dy+z*dz;const ex=x-dx*s,ey=y-dy*s,ez=z-dz*s,d2=ex*ex+ey*ey+ez*ez
        if(s>0&&d2<q*q){const t=s-sqrt(q*q-d2);if(t<T.t-(T.p===p&&T.parte==='cabeca'?.12:0)){T.t=max(0,t);T.p=p;T.parte=parte}}
      }
    }
    return T.p?T:null
  }
  const naNuvem=(ax,ay,az,bx,by,bz)=>G.nuvens.some(n=>{const k=n.r*.86,dx=bx-ax,dy=by-ay,dz=bz-az,l2=dx*dx+dy*dy+dz*dz||1,t=max(0,min(1,((n.x-ax)*dx+(n.y+1-ay)*dy+(n.z-az)*dz)/l2));return hypot(ax+dx*t-n.x,ay+dy*t-n.y-1,az+dz*t-n.z)<k})
  const ve=(p,o)=>{const [ax,ay,az]=olhos(p),cy=cabecaDe(o),a=M.ve(ax,ay,az,o.c.x,cy,o.c.z)||M.ve(ax,ay,az,o.c.x,o.c.y+1.05-.3*o.baixo,o.c.z);return a&&!(G.nuvens.length&&naNuvem(ax,ay,az,o.c.x,cy,o.c.z))}

  // The knife: a quick one across, or a strong one straight ahead; from
  // behind, either is enough.
  function golpeia(p,forte=false){
    const q=p.mao,a=ARMAS[q],m=forte?a.forte:a,[ox,oy,oz]=olhos(p),[dx,dy,dz]=frente(p.yaw,p.pitch),h=M.raio(ox,oy,oz,dx,dy,dz,m.alcance),x=alvoEm(p,ox,oy,oz,dx,dy,dz,h?h.t:m.alcance,.22);p.protege=0;p.espera=m.cad;p.ultimo=G.t
    if(!x){diz('golpe',{p,forte,o:null,h:h?{x:ox+dx*h.t,y:oy+dy*h.t,z:oz+dz*h.t,nx:h.nx,ny:h.ny,nz:h.nz}:null});return}
    const o=x.p,parte=-sin(o.yaw)*dx-cos(o.yaw)*dz>.45?'costas':'corpo',f=fere(q,0,parte,o.capa,forte,o.capacete);diz('golpe',{p,forte,o});machuca(o,{...f,por:p,arma:q,parte,x:ox+dx*x.t,y:oy+dy*x.t,z:oz+dz*x.t,dx,dy,dz})
  }
  function atira(p){
    const q=p.mao,a=ARMAS[q],[ox,oy,oz]=olhos(p)
    p.protege=0
    if(a.joga){lanca(p,q);return}
    if(!(p.balas[q]>0)){diz('seco',{p});p.espera=.28;recarrega(p);return}
    p.balas[q]--;p.tiros=((p.tiros??0)+1)%250;p.espera=a.cad;p.n=G.t-p.ultimo<a.cad*2.4+.06?p.n+1:0;p.ultimo=G.t;if(a.cartucho)p.recarga=0
    const abre=abertura(p)*(p.bot?.6:1),yaw=p.yaw+p.recuo[1],pitch=p.pitch+p.recuo[0],riscos=[],soma=new Map()
    for(let i=0;i<(a.bagos??1);i++){
      const g=acaso()*2*PI,r=(a.bagos?sqrt(acaso()):acaso()**.7)*abre,[dx,dy,dz]=frente(yaw+cos(g)*r/max(.35,cos(pitch)),pitch+sin(g)*r),h=M.raio(ox,oy,oz,dx,dy,dz,150),x=alvoEm(p,ox,oy,oz,dx,dy,dz,h?h.t:150),t=x?x.t:h?h.t:150
      const s={x:ox+dx*t,y:oy+dy*t,z:oz+dz*t,dx,dy,dz,t,em:x?x.p.id:null,nx:h?.nx,ny:h?.ny,nz:h?.nz,parede:!x&&!!h,m:h?.m};riscos.push(s)
      if(x){const f=fere(q,t,x.parte,x.p.capa,false,x.p.capacete),m=soma.get(x.p);if(m){m.dano+=f.dano;m.gasta+=f.gasta;if(x.parte==='cabeca')m.parte='cabeca'}else soma.set(x.p,{...f,parte:x.parte,...s})}
    }
    const [ru,rl]=coice(q,p.n,acaso),b=p.baixo>.6?.8:1;p.recuo[0]=min(.22,p.recuo[0]+ru*b);p.recuo[1]+=rl*b;p.calor=min(a.sobe[1],p.calor+a.sobe[0])
    if(a.ferrolho&&p.zoom){p.volta=p.zoom;p.zoom=0}
    diz('tiro',{p,arma:q,ox,oy,oz,riscos})
    for(const [o,m] of soma)machuca(o,{...m,por:p,arma:q})
  }
  // A shot of somebody who is on another phone, as it may be seen from here.
  // It hurts nobody: whoever shot says what was hit.
  function finge(p){
    const q=p.mao,a=ARMAS[q];if(!a?.pente)return;const [ox,oy,oz]=olhos(p),abre=abertura(p)*.8,riscos=[];p.ultimo=G.t
    for(let i=0;i<(a.bagos??1);i++){const g=acaso()*2*PI,r=sqrt(acaso())*abre,[dx,dy,dz]=frente(p.yaw+cos(g)*r/max(.35,cos(p.pitch)),p.pitch+sin(g)*r),h=M.raio(ox,oy,oz,dx,dy,dz,150),x=alvoEm(p,ox,oy,oz,dx,dy,dz,h?h.t:150),t=x?x.t:h?h.t:150;riscos.push({x:ox+dx*t,y:oy+dy*t,z:oz+dz*t,dx,dy,dz,t,em:x?x.p.id:null,nx:h?.nx,ny:h?.ny,nz:h?.nz,parede:!x&&!!h,m:h?.m})}
    diz('tiro',{p,arma:q,ox,oy,oz,riscos})
  }
  function lanca(p,q){
    const a=ARMAS[q],[dx,dy,dz]=frente(p.yaw,min(1.3,p.pitch+.16)),[ox,oy,oz]=olhos(p),v=13.5;p.joga[q]--;p.espera=a.cad
    const o={id:p.id+':'+G.cont++,q,por:p.id,x:ox+dx*.3,y:oy-.08+dy*.3,z:oz+dz*.3,vx:dx*v+p.c.vx*.7,vy:dy*v+1.2,vz:dz*v+p.c.vz*.7,t:0,meu:true};G.voando.push(o);diz('joga',{p,o})
    if(!p.joga[q])setMao(p)
  }
  const setMao=p=>{p.troca=.32}
  function recarrega(p){
    const q=p.mao,a=ARMAS[q];if(!a.pente||p.recarga>0||p.balas[q]>=a.pente||!(p.guardadas[q]>0)||p.faz)return false
    p.recarga=a.recarga+(a.cartucho?.25:0);p.zoom=0;p.volta=0;p.n=0;diz('recarrega',{p});return true
  }
  function terminaRecarga(p){
    const q=p.mao,a=ARMAS[q],n=a.cartucho?1:min(a.pente-p.balas[q],p.guardadas[q]);p.balas[q]+=n;p.guardadas[q]-=n
    if(a.cartucho&&p.balas[q]<a.pente&&p.guardadas[q]>0){p.recarga=a.recarga;diz('cartucho',{p})}else{p.recarga=0;diz('recarregou',{p})}
  }

  // --- Being hit -------------------------------------------------------------------------------
  function machuca(o,m){
    const por=m.por;if(por?.bot&&!o.bot)m.dano=max(1,Math.round(m.dano*D.dano))
    diz('acerto',{o,...m});if(o.meu)leva(o,m)
  }
  // Only for those of this device.
  function leva(o,m){
    if(!o.vivo||G.fase==='compra'||G.fase==='acabou'||o.protege>0)return
    const d=min(o.vida,m.dano),id=m.por?.id??m.porId??null;o.vida-=m.dano;o.capa=max(0,o.capa-(m.gasta??0));if(!o.capa)o.capacete=false;if(id)o.danos.set(id,(o.danos.get(id)??0)+d);o.tomou=G.t
    diz('leva',{o,...m});if(o.vida<=0)pinta(o,id,m.arma,m.parte==='cabeca',m)
  }
  // Covered in paint: out until the next one.
  function pinta(o,porQuem,arma,cabeca=false,m={}){
    let ajuda=null,q=30;for(const [id,d] of o.danos)if(id!==porQuem&&d>q&&acha(id)?.time!==o.time){q=d;ajuda=id}
    if(G.bomba.quem===o.id&&G.bomba.onde==='mao')solta(o,'bomba');if(o.tem[2]&&modo==='bomba')solta(o,o.tem[2])
    pintou({o:o.id,por:porQuem,arma,cabeca,ajuda,dx:m.dx??0,dz:m.dz??0})
  }
  // Told to everyone, by whoever moves the one that was painted.
  function pintou({o:id,por:pid,arma,cabeca,ajuda,dx=0,dz=0}){
    const o=acha(id);if(!o||!o.vivo)return
    o.vivo=false;o.vida=0;o.d++;o.faz=null;o.zoom=0;o.volta=0;o.e=nada()
    const por=acha(pid),aj=acha(ajuda);if(por&&por!==o){if(por.time!==o.time){por.k++;por.pontos+=2;if(por.meu)por.dinheiro=min(GANHO.teto,por.dinheiro+(ARMAS[arma]?.faca?GANHO.faca:GANHO.pinta))}else por.k--}else if(por===o)o.k--
    if(aj){aj.a++;aj.pontos++}
    if(modo==='bomba'){o.tem[2]=null;o.capa=0;o.capacete=false}
    diz('pintou',{o,por,arma,cabeca,ajuda:aj,dx,dz})
    if(modo==='mata'){if(por&&por.time!==o.time)G.placar[por.time]++;else G.placar[1-o.time]+=por===o||!por?1:0}
    if(G.dono)confere()
  }

  // --- What flies, and clouds ------------------------------------------------------------------------
  function voa(dt){
    for(let i=G.voando.length-1;i>=0;i--){
      const o=G.voando[i],a=ARMAS[o.q];let r=dt,bate=false;o.t+=dt;o.vy-=15*dt
      for(let v=0;v<3&&r>1e-4;v++){
        const l=hypot(o.vx,o.vy,o.vz);if(l<.02)break
        const h=M.raio(o.x,o.y,o.z,o.vx/l,o.vy/l,o.vz/l,l*r+.07);if(!h){o.x+=o.vx*r;o.y+=o.vy*r;o.z+=o.vz*r;break}
        const t=max(0,h.t-.07);o.x+=o.vx/l*t;o.y+=o.vy/l*t;o.z+=o.vz/l*t;r-=t/l;const n=o.vx*h.nx+o.vy*h.ny+o.vz*h.nz,k=o.q==='bexiga'?.42:.36;o.vx=(o.vx-n*(1+k)*h.nx)*.74;o.vy=(o.vy-n*(1+k)*h.ny)*.74;o.vz=(o.vz-n*(1+k)*h.nz)*.74;if(l>2.2)diz('quica',{o,l});o.quicou=(o.quicou??0)+1;if(o.q==='bexiga'&&(h.ny>.6||o.quicou>2)){bate=true;break}
      }
      if(o.q==='bexiga'&&!bate)for(const p of G.jogadores)if(p.vivo&&p.id!==o.por&&hypot(p.c.x-o.x,p.c.z-o.z)<.42&&o.y>p.c.y&&o.y<p.c.y+1.8){bate=true;break}
      if(bate||o.t>a.pavio){G.voando.splice(i,1);if(o.q==='bexiga')estoura(o);else if(o.q==='farinha')clareia(o);else{G.nuvens.push({x:o.x,y:o.y,z:o.z,r:.6,t:0,id:o.id});diz('nuvem',{o})}}
    }
    for(let i=G.nuvens.length-1;i>=0;i--){const n=G.nuvens[i];n.t+=dt;n.r=n.t<1.3?.6+(ARMAS.fumace.raio-.6)*(1-(1-n.t/1.3)**2):n.t>ARMAS.fumace.dura-2?ARMAS.fumace.raio*max(.05,(ARMAS.fumace.dura-n.t)/2):ARMAS.fumace.raio;if(n.t>=ARMAS.fumace.dura)G.nuvens.splice(i,1)}
  }
  // Flour in the eyes: of whoever has it in sight, the longer the nearer and the
  // more they look at it. One's own side, too, and oneself.
  function clareia(o){
    const a=ARMAS.farinha;diz('farinha',{o})
    for(const p of G.jogadores){
      if(!p.vivo||!p.meu||p.protege>0)continue;const [x,y,z]=olhos(p),dx=o.x-x,dy=o.y+.12-y,dz=o.z-z,d=hypot(dx,dy,dz)||1;if(d>a.raio||!M.ve(x,y,z,o.x,o.y+.12,o.z)||G.nuvens.length&&naNuvem(x,y,z,o.x,o.y+.12,o.z))continue
      const f=frente(p.yaw,p.pitch),c=(f[0]*dx+f[1]*dy+f[2]*dz)/d,t=a.cega*(c>.55?1:c>0?.35+c*1.18:.22)*(1-(d/a.raio)**2*.75);if(t<.25)continue
      p.cego=max(p.cego,t);diz('cegou',{p,t:p.cego,por:acha(o.por)??null})
    }
  }
  function estoura(o){
    const a=ARMAS.bexiga,por=acha(o.por);diz('estoura',{o})
    if(o.meu&&por)for(const p of G.jogadores){
      if(!p.vivo||p.time===por.time&&p!==por||p.protege>0)continue
      const y=p.c.y+1-.2*p.baixo,d=hypot(p.c.x-o.x,y-o.y,p.c.z-o.z);if(d>a.raio)continue
      const ve_=M.ve(o.x,o.y+.12,o.z,p.c.x,y,p.c.z)||M.ve(o.x,o.y+.12,o.z,p.c.x,cabecaDe(p),p.c.z);if(!ve_)continue
      const dano=Math.round(a.dano*(1-(d/a.raio)**1.35)*(p===por?.5:1)*(p.capa>0?.72:1));if(dano>1)machuca(p,{dano,gasta:p.capa>0?Math.round(dano*.4):0,por,arma:'bexiga',parte:'corpo',x:p.c.x,y,z:p.c.z,dx:(p.c.x-o.x)/(d||1),dy:0,dz:(p.c.z-o.z)/(d||1)})
    }
  }

  // --- The bomb -------------------------------------------------------------------------------------------
  const sitioPerto=(x,z)=>{let m=null,d=1e9;for(const k in map.bombas){const b=map.bombas[k],e=hypot((b.x0+b.x1)/2-x,(b.z0+b.z1)/2-z);if(e<d){d=e;m=k}}return m}
  const sitioDe=(x,z,y=null)=>{for(const k in map.bombas){const b=map.bombas[k];if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&(y==null||abs(y-b.y)<.9))return k}return null}
  // What the button does where one stands: 'planta', 'limpa', 'pega', or null.
  function contexto(p){
    const B=G.bomba;if(!p.vivo||G.fase!=='joga')return null
    if(modo==='bomba'){
      if(B.onde==='mao'&&B.quem===p.id&&sitioDe(p.c.x,p.c.z,p.c.y)&&p.c.solo)return {q:'planta'}
      if(B.onde==='plantada'&&!atacante(p)&&hypot(p.c.x-B.x,p.c.z-B.z)<1.5&&abs(p.c.y-B.y)<1)return {q:'limpa'}
    }
    let m=null,d=1.35;for(const o of G.chao){const e=hypot(o.x-p.c.x,o.z-p.c.z)+abs(o.y-p.c.y);if(e<d&&o.arma!==p.tem[ARMAS[o.arma].vaga]){d=e;m=o}}
    return m?{q:'pega',o:m}:null
  }
  function usa(p,dt){
    const c=contexto(p),quer=p.e.usa||p.e.atira&&p.mao==='bomba'
    if(p.faz){
      const anda=hypot(p.e.x,p.e.z)>.25||p.e.pula;if(!quer||anda||!c||c.q!==p.faz.q){diz('parou',{p,q:p.faz.q});p.faz=null;return}
      p.faz.t+=dt;if(p.faz.t>=p.faz.de){const q=p.faz.q;p.faz=null;q==='planta'?planta(p):limpou(p)}return
    }
    if(!quer||!c)return
    if(c.q==='pega'){if(!p.usou)pega(p,c.o);p.usou=true;return}
    if(hypot(p.c.vx,p.c.vz)>1.2||p.usou&&!p.e.atira)return
    if(c.q==='planta')poeNaMao(p,'bomba');p.zoom=0;p.recarga=0;p.faz={q:c.q,t:0,de:c.q==='planta'?TEMPO.planta:p.kit?TEMPO.kit:TEMPO.limpa};diz('comecou',{p,q:c.q})
  }
  function planta(p){
    const x=p.c.x-sin(p.yaw)*.45,z=p.c.z-cos(p.yaw)*.45,ok=M.cabe(x,p.c.y+.02,z,.3,.12),X=ok?x:p.c.x,Z=ok?z:p.c.z;if(p.meu)p.dinheiro=min(GANHO.teto,p.dinheiro+300);plantou({p:p.id,x:X,y:M.chao(X,Z,p.c.y+.4,.1).y,z:Z})
  }
  function plantou({p:id,x,y,z}){const p=acha(id);Object.assign(G.bomba,{onde:'plantada',quem:null,x,y,z,sitio:sitioDe(x,z)??sitioPerto(x,z),resta:TEMPO.bomba,prox:0,quem2:id});if(p){p.pontos+=3;if(p.mao==='bomba'){p.mao=p.tem[0];if(p.meu)poeNaMao(p,p.tem[2]??p.tem[1])}}diz('plantou',{p,x,y,z,sitio:G.bomba.sitio})}
  function limpou(p){if(G.bomba.onde!=='plantada')return;G.bomba.onde='limpa';p.pontos+=3;diz('limpou',{p});if(G.dono)acaba(p.time,'limpou')}
  function explode(){
    const B=G.bomba;B.onde='estourou';diz('explode',{x:B.x,y:B.y,z:B.z});const por=acha(B.quem2)
    for(const p of G.jogadores)if(p.vivo&&p.meu){const d=hypot(p.c.x-B.x,p.c.y-B.y,p.c.z-B.z),v=M.ve(B.x,B.y+.8,B.z,p.c.x,p.c.y+1.2,p.c.z);const dano=Math.round(230*max(0,1-d/17)*(v?1:.45));if(dano>4)leva(p,{dano,gasta:0,por:null,arma:'bomba',parte:'corpo',x:p.c.x,y:p.c.y+1,z:p.c.z,dx:(p.c.x-B.x)/(d||1),dy:0,dz:(p.c.z-B.z)/(d||1)})}
  }

  // --- The rounds: only whoever opened the game decides them --------------------------------------------------------
  function comeca(){G.placar=[0,0];G.rodada=0;G.ataque=0;G.perdas=[0,0];for(const p of G.jogadores){Object.assign(p,{k:0,d:0,a:0,mvp:0,pontos:0,dinheiro:GANHO.comeco});zera(p)}rodada()}
  function rodada(){
    G.rodada++;const vira=modo==='bomba'&&G.rodada===vence
    // In the mata-mata, from one end of the map and from the other in turns.
    if(modo==='mata'&&G.rodada>1)G.ataque=1-G.ataque
    if(vira){G.ataque=1-G.ataque;G.perdas=[0,0]}
    const quem=modo==='bomba'?sorteia(doLado(G.ataque)):null
    rodadaNova({n:G.rodada,ataque:G.ataque,placar:[...G.placar],vira,bomba:quem?.id??null,ordem:G.jogadores.map(p=>p.id)})
  }
  const sorteia=L=>{if(!L.length)return null;const h=L.filter(p=>!p.bot);return h.length&&acaso()<.4?h[floor(acaso()*h.length)]:L[floor(acaso()*L.length)]}
  // Told to everyone.
  function rodadaNova({n,ataque,placar,vira,bomba,ordem}){
    Object.assign(G,{rodada:n,ataque,placar:[...placar],fase:'compra',resta:TEMPO.compra,passou:0,voando:[],nuvens:[],chao:[]});if(n===1)G.falta=TEMPO.mata
    Object.assign(G.bomba,{onde:bomba?'mao':null,quem:bomba,sitio:null,resta:0,quem2:null});const c=[0,0]
    if(vira&&n>1)G.perdas=[0,0]
    for(const id of ordem){const p=acha(id);if(!p)continue;if(vira){zera(p);if(p.meu)p.dinheiro=GANHO.comeco}else if(!p.vivo&&n>1&&modo==='bomba'){const a=p.tem[1];zera(p);p.tem[1]=a??'bisnaga';enche(p,p.tem[1])}p.pronto=false;p.e=nada();p.fezRodada=0;nasce(p,c[p.time]++)}
    diz('rodada',{n,vira})
  }
  function confere(){
    if(G.fase!=='joga')return
    if(modo==='mata'){
      for(const t of [0,1])if(G.placar[t]>=alvo)return fimDeJogo(t)
      const a=vivos(0).length,b=vivos(1).length;if((!a||!b)&&doLado(0).length&&doLado(1).length)acaba(a?0:b?1:null,'pintou');return
    }
    const A=vivos(G.ataque).length,F=vivos(1-G.ataque).length,tA=doLado(G.ataque).length,tF=doLado(1-G.ataque).length
    if(tF&&!F)return acaba(G.ataque,'pintou')
    if(tA&&!A&&G.bomba.onde!=='plantada')return acaba(1-G.ataque,'pintou')
  }
  // `time`: whose round it was, or null for nobody's.
  function acaba(time,motivo){if(G.fase!=='joga')return;const L=time==null?G.jogadores:doLado(time);let m=null;for(const p of L)if(!m||rod(p)>rod(m))m=p;acabou({time,motivo,melhor:m?.id??null,placar:G.placar.map((v,i)=>v+(modo==='bomba'&&i===time?1:0))})}
  const rod=p=>p.pontos-(p.antesP??0)
  // Told to everyone: money, too.
  function acabou({time,motivo,melhor,placar}){
    const m=acha(melhor);if(m)m.mvp++
    if(modo==='mata'){Object.assign(G,{placar:[...placar],falta:max(0,G.resta),fase:'fim',resta:TEMPO.fimMata});for(const p of G.jogadores)p.antesP=p.pontos;diz('acabou',{time,motivo,melhor:m});return}
    G.placar=[...placar];G.fase='fim';G.resta=TEMPO.fim
    const perdeu=1-time,q=min(GANHO.ate,GANHO.perde+GANHO.mais*G.perdas[perdeu]);G.perdas[perdeu]++;G.perdas[time]=0
    for(const p of G.jogadores){p.antesP=p.pontos;if(!p.meu)continue;let g=p.time===time?GANHO.vence+(motivo==='explodiu'||motivo==='limpou'?250:0):q;if(p.time===perdeu&&p.time===G.ataque&&G.bomba.quem2)g+=GANHO.planta;if(motivo==='tempo'&&p.time===perdeu&&p.vivo)g=0;p.dinheiro=min(GANHO.teto,p.dinheiro+g)}
    diz('acabou',{time,motivo,melhor:m})
  }
  function fimDeJogo(time){terminou({time,placar:[...G.placar]})}
  function terminou({time,placar}){G.placar=[...placar];G.fase='acabou';G.resta=12;diz('terminou',{time})}
  function relogio(dt){
    G.passou+=G.fase==='joga'?dt:0;if(G.fase==='espera')return;G.resta-=dt
    const B=G.bomba
    if(B.onde==='plantada'&&(G.fase==='joga'||G.fase==='fim')){B.resta-=dt;B.prox-=dt;if(B.prox<=0&&B.resta>0){B.prox=max(.12,B.resta/TEMPO.bomba*1.05);diz('bipe',{resta:B.resta})}if(B.resta<=0&&G.dono){explodiu();if(G.fase==='joga')acaba(G.ataque,'explodiu')}}
    if(!G.dono)return
    // Nobody waits for ever for two who hide from each other.
    if(modo==='mata'&&G.fase==='joga'&&G.passou>TEMPO.rodadaMata&&G.resta>0)return acaba(null,'tempo')
    if(G.resta>0)return
    if(G.fase==='compra')comecaDeVerdade()
    else if(G.fase==='joga'){if(modo==='mata')fimDeJogo(G.placar[0]===G.placar[1]?-1:G.placar[0]>G.placar[1]?0:1);else if(B.onde!=='plantada')acaba(1-G.ataque,'tempo');else G.resta=0}
    else if(G.fase==='fim'){const t=G.placar.findIndex(v=>v>=(modo==='mata'?alvo:vence));t>=0?fimDeJogo(t):rodada()}
  }
  function explodiu(){explode();diz('explodiu',{})}
  // Whoever has bought all they want says so; with nobody left to wait for, it begins.
  function pronto(p){if(G.fase!=='compra'||p.pronto)return;p.pronto=true;diz('pronto',{p});if(G.dono&&!G.jogadores.some(o=>!o.bot&&!o.pronto))G.resta=min(G.resta,.7)}
  function comecaDeVerdade(){G.fase='joga';G.resta=modo==='mata'?G.falta:TEMPO.rodada;G.passou=0;diz('vale',{})}

  // --- A moment of one player ---------------------------------------------------------------------------------------
  function age(p,dt){
    const c=p.c,e=p.e,a=ARMAS[p.mao];if(!p.vivo)return
    p.protege=max(0,p.protege-dt);p.cego=max(0,p.cego-dt);const preso=G.fase==='compra'||G.fase==='acabou'
    // down and up again, where there is room for it
    const quer=e.agacha||p.faz?1:0,q=p.baixo+(quer?1:-1)*dt/.15,h=v=>ALTO-(ALTO-BAIXO)*v;if(quer||M.teto(c.x,c.y+BAIXO-.05,c.z)>=c.y+h(max(0,q))+.01)p.baixo=max(0,min(1,q));c.h=h(p.baixo);p.olho=OLHO+(OLHO_BAIXO-OLHO)*p.baixo
    const l=hypot(e.x,e.z),f=l>1?1/l:1,vel=a.anda*(e.anda?.52:1)*(1-.52*p.baixo)*(p.zoom?.55:1),X=e.x*f,Z=e.z*f
    if(e.pula&&!p.pulou){p.pulou=true;p.querPular=.22}
    if(!e.pula)p.pulou=false
    if(p.querPular>0){p.querPular-=dt;if(c.solo&&G.fase!=='acabou'&&!p.faz&&p.baixo<.5){c.vy=PULO;c.solo=false;p.querPular=0;diz('pula',{p})}}
    const n=max(1,Math.ceil(dt/.017)),y0=c.y;for(let i=0;i<n;i++){impulso(c,preso||p.faz?{x:0,z:0}:{x:cos(p.yaw)*X-sin(p.yaw)*Z,z:-sin(p.yaw)*X-cos(p.yaw)*Z},vel,dt/n);const ar=!c.solo;M.anda(c,dt/n);if(ar&&c.solo){diz('caiu',{p,v:c.caiu});if(c.caiu>12.5&&p.meu)leva(p,{dano:Math.round((c.caiu-12.5)*9),gasta:0,por:null,arma:'tombo',parte:'perna',x:c.x,y:c.y,z:c.z,dx:0,dy:1,dz:0})}}
    if(!p.vivo)return;p.subiu=(p.subiu??0)*exp(-14*dt)+(c.solo?c.degrau??0:0);void y0
    const v=hypot(c.vx,c.vz);if(c.solo&&v>1){p.passos+=v*dt;if(p.passos>(v>3.4?2.05:1.55)){p.passos=0;diz('passo',{p,m:c.pisa,leve:e.anda||p.baixo>.5||v<2.9})}}
    // the weapon in hand
    p.calor*=exp(-dt*(G.t-p.ultimo>.12?7:1.2));const vt=G.t-p.ultimo>a.cad*.9?9:2.2;p.recuo[0]*=exp(-vt*dt);p.recuo[1]*=exp(-vt*dt)
    p.espera=max(0,p.espera-dt);p.saca=max(0,p.saca-dt)
    if(p.troca>0&&(p.troca-=dt)<=0&&ARMAS[p.mao].joga&&!p.joga[p.mao])poeNaMao(p,p.tem[2]??p.tem[1]??p.tem[0])
    if(p.recarga>0&&(p.recarga-=dt)<=0)terminaRecarga(p)
    if(e.troca!=null){troca(p,e.troca);e.troca=null}
    if(e.compra){compra(p,e.compra);e.compra=null}
    if(G.fase==='joga'){usa(p,dt);if(!e.usa&&!(e.atira&&p.mao==='bomba'))p.usou=false;pisa(p)}
    if(p.faz||preso)return
    if(p.volta&&p.espera<=.12&&!p.recarga){p.zoom=p.volta;p.volta=0}
    if(e.mira&&!p.mirou&&a.zoom&&!p.saca&&!p.recarga){p.zoom=((p.volta||p.zoom)+1)%(a.zoom.length+1);p.volta=0;p.mirou=true;diz('zoom',{p})}
    if(!e.mira)p.mirou=false
    if(e.recarrega)recarrega(p)
    const b=ARMAS[p.mao];if(!e.atira)p.solto=true
    if(b.faca){if((e.atira||e.mira)&&p.espera<=0&&p.saca<=0&&(G.fase==='joga'||G.fase==='fim'))golpeia(p,!e.atira);return}
    if(e.atira&&p.espera<=0&&p.saca<=0&&(p.recarga<=0||b.cartucho&&p.balas[p.mao]>0)&&p.mao!=='bomba'&&(b.auto||p.solto||p.bot||p.segura)&&(G.fase==='joga'||G.fase==='fim')){p.solto=false;if(!b.joga||p.joga[p.mao]>0)atira(p)}
    else if(p.balas[p.mao]===0&&!p.recarga&&p.espera<=0&&b.pente)recarrega(p)
  }
  // Nobody stands inside another: each gives way a little.
  function separa(p,dt){
    const c=p.c;for(const o of G.jogadores){if(o===p||!o.vivo||abs(o.c.y-c.y)>1.5)continue;let x=c.x-o.c.x,z=c.z-o.c.z,d=hypot(x,z);if(d>=.66)continue;if(d<.01){x=acaso()-.5;z=acaso()-.5;d=hypot(x,z)||1}const q=min(.66-d,2.6*dt)*(o.meu?.6:1),X=c.x+x/d*q,Z=c.z+z/d*q,cabe=(a,b)=>M.cabe(a,c.y+.02,b,c.h-.04,LARGO);if(cabe(X,Z)){c.x=X;c.z=Z}else if(cabe(X,c.z))c.x=X;else if(cabe(c.x,Z))c.z=Z}
  }
  // Over what lies on the floor.
  function pisa(p){
    const B=G.bomba;if(modo==='bomba'&&B.onde==='chao'&&atacante(p)&&hypot(B.x-p.c.x,B.z-p.c.z)<.85&&abs(B.y-p.c.y)<1&&(B.quemL!==p.id||G.t-(B.tL??0)>1.5))pegaBomba(p)
    if(!p.tem[2])for(const o of G.chao)if(hypot(o.x-p.c.x,o.z-p.c.z)<.8&&abs(o.y-p.c.y)<1&&G.t-o.t>.6){pega(p,o);break}
  }
  function passo(dt,pensa=null){
    G.t+=dt;if(G.fase==='espera')return
    relogio(dt);for(const p of G.jogadores)if(p.meu){if(p.bot&&pensa&&p.vivo&&(G.fase==='joga'||G.fase==='compra'||G.fase==='fim'))pensa(p,dt);age(p,dt);if(p.vivo&&G.fase!=='compra')separa(p,dt)}else p.protege=max(0,p.protege-dt)
    voa(dt)
  }
  Object.assign(G,{clareia,ouve,diz,acha,doLado,vivos,atacante,entra,sai,nasce,compra,naoPode,livreDeComprar,preco,troca,poeNaMao,recarrega,solta,pega,pegaBomba,finge,abertura,frente,olhos,cabecaDe,alvoEm,ve,naNuvem,machuca,leva,pinta,pintou,estoura,sitioDe,contexto,plantou,limpou,explode,comeca,rodadaNova,acaba,acabou,terminou,comecaDeVerdade,pronto,passo,confere,temMao,enche,zera,D})
  return G
}
export const nada=()=>({x:0,z:0,pula:false,agacha:false,anda:false,atira:false,mira:false,recarrega:false,usa:false,troca:null,compra:null})
// What whoever plays the mata-mata wants every round.
const escolha0=()=>({capa:false,capacete:false,joga:{bexiga:0,farinha:0,fumace:0}})
