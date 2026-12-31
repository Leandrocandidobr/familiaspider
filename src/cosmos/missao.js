// What there is to do out there, told in data (conteudo.js, missoes): things
// to gather, pods to break, robots to beat, rings to fly through, and
// somebody to go back to. Done ones are kept, and can be done again.
import * as T from 'three'
import {forma,argola,bola,em,junta} from './feitio.js'
import {marca} from './sombra.js'
import {DE_LONGE} from './delonge.js'
import {abre,vivo} from './coisas.js'
import {fala} from '../game/ui/fala.js'
import {bicho} from './bichario.js'
import {ESPECIES} from './fauna.js'
import {guardado,guarda} from './guardado.js'
import {tropa} from './tropa.js'
import {conta} from '../mundo/conta.js'

export {guardado,guarda}
const V=(...a)=>new T.Vector3(...a),{sin,cos,hypot,min,max,floor,abs,PI,exp}=Math
const tempo=s=>floor(s/60)+':'+String(floor(max(0,s)%60)).padStart(2,'0')

// Somebody caught in an old net (`bicho` of a step): it swims off as soon as it is let go.
const REDE=()=>{const l=[];for(let i=0;i<6;i++)l.push([argola(.92,.018,0xc8b890,0,26),em(0,0,0,i*PI/6)]);for(const y of [-.55,-.2,.2,.55])l.push([argola(Math.sqrt(.846-y*y),.018,0xc8b890,0,26),em(0,y,0,0,1,PI/2)]);return junta(l)}
// The cage somebody is shut in; and what holds up whoever had to jump.
let gaiola_=null,velame_=null
const gaiola=()=>gaiola_??=junta([[forma(new T.CylinderGeometry(1.5,1.6,.24,18),0x4a4456,60),em(0,.12,0)],[forma(new T.CylinderGeometry(1.5,1.5,.20,18),0x4a4456,60),em(0,3.0,0)],[forma(new T.SphereGeometry(1.4,16,6,0,PI*2,0,PI/2).scale(1,.42,1),0x8a4a32,40),em(0,3.05,0)],...Array.from({length:12},(_,i)=>[forma(new T.CylinderGeometry(.055,.055,2.8,6),0x9a93a8,85),em(sin(i*PI/6)*1.36,1.6,cos(i*PI/6)*1.36)]),[argola(1.38,.06,0xff5a4a,255,26),em(0,1.6,0,0,1,PI/2)],[bola(.16,0xff5a4a,255,10),em(0,3.75,0)]])
const velame=()=>velame_??=junta([[forma(new T.SphereGeometry(2.5,16,6,0,PI*2,0,PI*.42),(x,y,z)=>floor((Math.atan2(x,z)/PI+1)*6)%2?0xffffff:0xff6a2a,0),em(0,2.4,0)],...[0,1,2,3,4,5].map(i=>{const w=i*PI/3,g=new T.CylinderGeometry(.018,.018,2.9,4);return [forma(g,0xf4f4f4,0),em(sin(w)*1.1,2.5,cos(w)*1.1,w,1,.80)]})])
// `brinca()`: a game of hide and seek (cadetes.js); `libera(id)`: somebody can be played from now on.
export function missoes({cena,tinta,u,painel,som,vila,po,brinca=null,libera=()=>{}}){
  let agora=null;const rebanho=tropa({cena,tinta,som,painel,po})
  const brilho=new T.ShaderMaterial({name:'Brilho',transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{time:u.time,cor:{value:V(1,.82,.25)}},
    vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 p=viewMatrix*vec4(modelMatrix[3].xyz,1.);p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 cor;uniform float time;varying vec2 q;void main(){float r=length(q),a=atan(q.y,q.x),k=max(0.,1.-r);k=k*k*(.75+.35*sin(a*8.+time*1.5));gl_FragColor=vec4(cor*k,1.);}'})
  const quadro=new T.PlaneGeometry(2,2);let geoItem=null
  const itemGeo=()=>geoItem??=junta([[forma(new T.OctahedronGeometry(.42,0).scale(.8,1.25,.8),0xffd23f,255),em()],[argola(.62,.055,0xfff3dc,255,28),em(0,0,0,0,1,PI/2)],[argola(.62,.055,0xfff3dc,255,28),em(0,0,0,.6,1,.3)]])
  let geoArgola=null;const argolaGeo=()=>geoArgola??=junta([[argola(1,.045,0xffd23f,255,44),em()],[argola(1.09,.02,0xff7a3a,255,44),em()]])
  function limpaPasso(venceu=false){for(const o of agora?.objetos??[])o.removeFromParent();if(agora){agora.objetos=[];agora.jogo?.larga(venceu);agora.jogo=null}}
  function poe(o){cena.add(o);agora.objetos.push(o);return o}
  const lugar=id=>vila.acha(id)
  // --- The steps -------------------------------------------------------------------------------
  const PASSOS={
    async junta(p,a){
      if(p.gente)return caem(p,a)
      const v=lugar(p.de),l=v?.l;a.itens=p.itens.map(([x,z,h])=>({x:(v?.x??0)+x,z:(v?.z??0)+z,h}));const M=p.peca?(await abre(p.parcela??'base'))[p.peca]:null,E=p.bicho?ESPECIES[p.bicho]:null,rede=E?REDE():null;if(agora!==a)return
      for(const i of a.itens){const y0=a.chao(i.x,i.z)+i.h,y=a.livre?.(i.x,y0,i.z)??y0,g=new T.Group();g.position.set(i.x,y,i.z);const m=E?new T.Mesh(bicho(p.bicho).geo,tinta.comum({nome:'Preso',lado:T.DoubleSide,def:{BICHO:1,SOLO:1},extra:{jeito:{value:new T.Vector4(...E.jeito)},passada:{value:new T.Vector4(0,.7,0,Math.random())}}})):new T.Mesh(M?M.geo:itemGeo(),tinta.comum({nome:'Item'}));m.customDepthMaterial=DE_LONGE;marca(m);if(E){m.material.uniforms.tom.value.set((E.tom>>16)/255,(E.tom>>8&255)/255,(E.tom&255)/255);m.scale.setScalar(1.15);i.rede=new T.Mesh(rede,tinta.comum({nome:'Rede'}));i.rede.scale.setScalar(1.25);g.add(i.rede)}else if(M)m.scale.setScalar(p.parcela?1:.7);const b=new T.Mesh(quadro,brilho);b.scale.setScalar(2.2);b.renderOrder=23;g.add(m,b);i.o=poe(g);i.m=m;i.y=y}
      a.total=a.itens.length;a.resta=p.tempo?p.tempo:null
    },
    quebra(p,a){const v=lugar(p.onde),g=v?.guarda.find(q=>q.ninho);if(g){g.vivos.length=0;g.feita=false;g.quebrados=0}a.grupo=g;a.total=v?.l.casulos?.length??4},
    limpa(p,a){a.total=Object.values(p.quem).reduce((x,y)=>x+y,0);a.fila=Object.entries(p.quem).flatMap(([k,n])=>Array(n).fill(k));a.caiu=0;a.vivos=[]},
    chefe(p,a){a.chefe=null;a.total=1;a.caiu=0},
    leva(p,a){a.total=p.itens.length;rebanho.comeca(p,lugar(p.de),a.chao)},
    // People in cages, `quem` about each of them.
    async resgata(p,a){
      const v=lugar(p.de);a.total=p.itens.length;const lista=p.itens.map(([x,z],i)=>{const [X,Z]=vago(a,{x:(v?.x??0)+x,z:(v?.z??0)+z},i*2.1,.1);return {x:X,z:Z,y:a.chao(X,Z),n:['sapo','abelha','panda','flamingo'][i%4],livre:0,foi:false,vivos:[]}}),P=await abre('gente');if(agora!==a)return;a.presos=lista
      for(const o of lista){o.g=new T.Group();o.g.position.set(o.x,o.y,o.z);o.gaiola=new T.Mesh(gaiola(),tinta.comum({nome:'Gaiola',lado:T.DoubleSide}));o.gaiola.customDepthMaterial=DE_LONGE;marca(o.gaiola);o.c=vivo(P[o.n],tinta.comum({nome:'Preso',lado:T.DoubleSide}));o.c.raiz.scale.setScalar(.58);o.c.raiz.position.y=.24;o.c.faz('acena',{ritmo:1.3});o.g.add(o.gaiola,o.c.raiz);poe(o.g)}
    },
    volta(){},foge(p,a){a.resta=p.tempo},esconde(p,a){a.jogo=brinca();a.total=1},
    corre(p,a){const v=lugar(p.de);a.aneis=p.argolas.map(([x,z,h])=>({x:v.x+x,z:v.z+z,h}));a.vez=0;a.resta=null;const m=tinta.comum({nome:'Argola',lado:T.DoubleSide});for(const [i,r] of a.aneis.entries()){const n=a.aneis[(i+1)%a.aneis.length],q=a.aneis[max(0,i-1)],y=a.chao(r.x,r.z)+r.h,o=new T.Mesh(argolaGeo(),m);o.position.set(r.x,y,r.z);o.scale.setScalar(p.raio??15);o.rotation.y=Math.atan2(n.x-q.x,n.z-q.z);r.y=y;r.o=poe(o)}a.total=a.aneis.length}
  }
  function comeca(m,mundo,x){
    larga();agora={m,mundo,n:-1,objetos:[],t:0,...x};painel.letreiro('Missão',m.nome,2.8);som('missao');som('passo');segue()
  }
  function segue(){
    const a=agora;if(!a)return;limpaPasso(a.n>=0);a.n++;const p=a.m.passos[a.n];if(!p)return termina()
    Object.assign(a,{p,total:0,itens:null,resta:null,grupo:null,fila:null,vivos:[],presos:null,aneis:null,chefe:null,caiu:0,espera:0});PASSOS[p.tipo]?.(p,a);if(a.n)som('passo')
  }
  function termina(){
    const a=agora;limpaPasso();agora=null;painel.objetivo('', '');if(a.calado){a.festa?.();return}rebanho.larga();const f=guardado.feitas[a.mundo.id]??={},nova=!f[a.m.id];f[a.m.id]=(f[a.m.id]??0)+1;guardado.estrelas+=nova?3:1;guarda();conta.fez(`cosmos:${a.m.vale??3}:${a.mundo.id}:${a.m.id}`)
    som('venceu');painel.letreiro('Missão cumprida!',(nova?'+3 estrelas':'+1 estrela')+' · total '+guardado.estrelas,4);a.festa?.();if(a.m.fim)setTimeout(()=>fala(a.nome??'Rádio',a.m.fim,{colour:'#2f6fe0'}),1800);if(a.m.libera)libera(a.m.libera)
  }
  function larga(){if(!agora)return;limpaPasso();rebanho.larga();for(const f of agora.vivos??[])f.mode='gone';for(const o of agora.presos??[])for(const f of o.vivos)f.mode='gone';if(agora.chefe)agora.chefe.mode='gone';agora=null;painel.objetivo('','')}
  // Those who come down by parachute: they are items like others, only that they hold on to whoever comes near.
  async function caem(p,a){
    const v=lugar(p.de),P=await abre('gente');if(agora!==a)return
    a.itens=p.itens.map(([x,z,h],i)=>{const g=new T.Group(),c=vivo(P[['sapo','abelha','panda','flamingo'][i%4]],tinta.comum({nome:'Piloto',lado:T.DoubleSide})),m=new T.Mesh(velame(),tinta.comum({nome:'Paraquedas',lado:T.DoubleSide}));c.raiz.scale.setScalar(1.1);c.raiz.position.y=-1;c.faz('acena',{ritmo:1.2});g.scale.setScalar(2.2);g.add(c.raiz,m);const I={x:(v?.x??0)+x,z:(v?.z??0)+z,y:h,h,o:g,m,c,fase:i*1.3};g.position.set(I.x,h,I.z);poe(g);return I});a.total=a.itens.length
  }
  const some=V()
  // Somewhere `r` metres from there, that way or the nearest to it where nothing stands and the ground is no cliff.
  function vago(a,{x,z},w,r){
    const y0=a.chao(x,z);if(!a.livre||a.mundo.fundo)return [x+sin(w)*r,z+cos(w)*r];for(let i=0;i<14;i++){const q=w+((i+1)>>1)*(i&1?1:-1)*.45,X=x+sin(q)*r,Z=z+cos(q)*r,y=a.chao(X,Z);if(abs(y-y0)<r*.8&&a.livre(X,y,Z)-y<.5)return [X,Z]}return [x+sin(w)*2.5,z+cos(w)*2.5]
  }
  // `eu`: whoever is on foot; `nave`: where the ship is, when it is flown; `chama(tipo,x,z,o)`: one of the enemy, there.
  // (`carro`: where whoever is at a wheel is.)
  function passo(dt,{eu,nave,carro=null,chama,vivo,alcance=1.9}){
    const a=agora;if(!a)return;const emCasa=rebanho.passo(dt,eu,alcance);const p=a.p,onde=p.onde?lugar(p.onde):null,q=eu??nave;a.t+=dt
    for(const i of a.itens??[]){if(!i.o)continue;if(i.c){i.c.passo(dt);i.o.position.y=i.y+3*sin(a.t*.35+i.fase);i.o.rotation.set(.10*sin(a.t*.9+i.fase),a.t*.2+i.fase,.12*sin(a.t*.7+i.fase));continue}if(i.rede){i.m.material.uniforms.passada.value.x+=dt*7;i.m.rotation.set(.2*sin(a.t*3+i.x),a.t*.4+i.x,.2*sin(a.t*2.3+i.z));i.rede.rotation.y=-a.t*.3;i.o.position.y=i.y+.10*sin(a.t*2.2+i.x);continue}i.m.rotation.y+=dt*1.6;i.o.position.y=i.y+.18*sin(a.t*2.2+i.x)}
    // Those let go, on their way.
    for(let k=(a.soltos??=[]).length-1;k>=0;k--){const s=a.soltos[k];s.t+=dt;const v=1.2+s.t*1.6;s.o.position.x+=sin(s.w)*v*dt;s.o.position.z+=cos(s.w)*v*dt;s.o.position.y=min(-1.5,s.o.position.y+dt*(.8+s.t*.5));s.w+=dt*.5;s.m.rotation.set(-.35,s.w,.2*sin(s.t*3));s.m.material.uniforms.passada.value.x+=dt*5;if(s.t>7){s.o.removeFromParent();a.soltos.splice(k,1)}}
    if(a.resta!=null){a.resta-=dt;if(a.resta<=0){som('dano');painel.diz('Acabou o tempo! Vamos de novo.',2.6);a.n--;segue();return}}
    const relogio=a.resta!=null?' · '+tempo(a.resta):''
    if(p.tipo==='junta'){
      if(!a.itens)return
      for(let k=a.itens.length-1;k>=0;k--){const i=a.itens[k];if(!i.o)continue;if(q&&hypot(q.x-i.x,q.z-i.z)<(eu?alcance:p.perto??9)&&abs(q.y+(eu?1:0)-i.y)<(eu?alcance+.2+(alcance>3?3.4:0):p.perto??9)){if(i.rede){i.rede.removeFromParent();i.o.children.forEach(o=>{if(o.geometry===quadro)o.visible=false});a.soltos.push({o:i.o,m:i.m,t:0,w:Math.random()*6.28});som('carinho')}else i.o.removeFromParent();a.itens.splice(k,1);som('pega');po?.roda(some.set(i.x,i.y,i.z),6,3,.5,.6,0xffe08a)}}
      const n=a.total-a.itens.length;painel.objetivo(a.m.nome,p.nome+' '+n+'/'+a.total+relogio,n/max(1,a.total));if(a.total&&!a.itens.length&&!a.soltos.length)segue()
    }else if(p.tipo==='resgata'){
      if(!a.presos)return;let perto=1e9,cerca=false
      for(const o of a.presos){
        if(o.livre){o.livre+=dt;if(o.g){o.c.passo(dt);if(o.livre>1.7){o.g.position.y+=dt*(o.livre-1.7)*22;o.g.rotation.y+=dt*7}if(o.livre>3.4){o.g.removeFromParent();o.g=null}}continue}
        const d=eu?hypot(eu.x-o.x,eu.z-o.z):1e9;perto=min(perto,d);if(d<120)o.c.passo(dt)
        if(!o.foi&&d<27){o.foi=true;som('alerta');for(const [k,n] of Object.entries(p.quem))for(let i=0;i<n;i++){const w=Math.random()*6.283,[x,z]=vago(a,o,w,4.5+2.5*Math.random());o.vivos.push(chama(k,x,z))}}
        o.vivos=o.vivos.filter(f=>vivo(f)&&f.mode!=='gone'&&f.hp>0);if(o.foi&&d<40&&o.vivos.length)cerca=true
        // (Left alone for long, they come back to their post.)
        if(o.foi&&d>90){for(const f of o.vivos)f.mode='gone';o.vivos=[];o.foi=false}
        if(o.foi&&!o.vivos.length&&d<alcance+1.8){o.livre=.01;o.gaiola.removeFromParent();o.c.faz('acena',{ritmo:1.6,passa:.1,deNovo:true});som('quebra');som('descobre');po?.roda(some.set(o.x,o.y+1,o.z),9,5,1,.7,0xffe08a);a.caiu++;painel.diz(['Livre! Valeu demais!','Uhuuu! Tchau, gaiola!','Ar puro! Quer dizer, quase.'][a.caiu%3],1.8)}
      }
      painel.objetivo(a.m.nome,cerca?'Derrube os guardas!':p.nome+' soltos '+a.caiu+'/'+a.total,a.caiu/a.total);if(a.caiu>=a.total&&(a.espera+=dt)>2.2)segue()
    }else if(p.tipo==='quebra'){
      a.grupo??=onde?.guarda.find(g=>g.ninho);const n=min(a.total,a.grupo?.quebrados??0);painel.objetivo(a.m.nome,p.nome+' '+n+'/'+a.total,n/a.total);if(n>=a.total)segue()
    }else if(p.tipo==='limpa'){
      a.vivos=a.vivos.filter(f=>{if(vivo(f)&&f.mode!=='gone')return true;if(f.hp<=0||f.mode==='tied')a.caiu++;else a.fila.push(f.kind);return false})
      a.espera-=dt;if(eu&&onde&&hypot(eu.x-onde.x,eu.z-onde.z,a.mundo.fundo?(eu.y-onde.y)*.8:0)<(p.longe??60)&&a.fila.length&&a.vivos.length<4&&a.espera<=0){a.espera=.5;const [x,z]=vago(a,eu,Math.random()*6.283,11+6*Math.random());a.vivos.push(chama(a.fila.shift(),x,z))}
      painel.objetivo(a.m.nome,p.nome+' '+a.caiu+'/'+a.total,a.caiu/a.total);if(a.caiu>=a.total)segue()
    }else if(p.tipo==='chefe'){
      if(a.chefe&&(a.chefe.mode==='gone'||a.chefe.hp>0&&!vivo(a.chefe))){if(a.chefe.hp<=0){a.espera=a.espera||1.2;if((a.espera-=dt)<=0)segue();return}a.chefe=null}
      if(!a.chefe&&eu&&onde&&hypot(eu.x-onde.x,eu.z-onde.z,a.mundo.fundo?(eu.y-onde.y)*.8:0)<(p.longe??52)){
        const {quem,k,hp,nome}=p,[x,z]=vago(a,eu,Math.atan2(onde.x-eu.x,onde.z-eu.z),14);a.chefe=chama(quem,x,z,{nome,boss:true,daze:0,...(k&&{size:k*1.75}),...(hp&&{hp}),grande:k,chama:f=>{for(let i=0;i<3;i++){const s=i*2.1;const [x,z]=vago(a,f.p,s,3+f.size);chama(p.ajuda??(quem==='grandao'?'pingo':'lata'),x,z)}}});painel.letreiro(nome,'Olha o chefão!',2.4);som('alerta')
      }
      painel.objetivo(a.m.nome,'Vença '+p.nome,a.chefe?1-max(0,a.chefe.hp/a.chefe.hpMax):0)
    }else if(p.tipo==='leva'){
      painel.objetivo(a.m.nome,p.nome+' '+emCasa+'/'+a.total,emCasa/a.total);if(emCasa>=a.total&&(a.espera+=dt)>1.2)segue()
    }else if(p.tipo==='foge'){
      // Out of there, before it all goes up.
      painel.objetivo(a.m.nome,p.texto+relogio,a.resta/p.tempo);if(floor(a.resta)!==a.tique){a.tique=floor(a.resta);if(a.tique<11||a.tique%5===0)som('bip')}if(nave&&hypot(nave.x,nave.y,nave.z)>(p.longe??430))segue()
    }else if(p.tipo==='esconde'){
      if(!eu){painel.objetivo(a.m.nome,'Volte a pé pro porto');return}const r=a.jogo.passo(dt,eu);if(r.fim)return segue();painel.objetivo(a.m.nome,r.texto,r.k)
    }else if(p.tipo==='volta'){
      painel.objetivo(a.m.nome,p.texto);const g=pessoa(p.a);if(g&&eu&&hypot(eu.x-g.x,eu.z-g.z)<(alcance>3?6:3.4)){a.nome=g.nome;segue()}
    }else if(p.tipo==='corre'){
      const r=a.aneis[a.vez];if(p.carro)nave=carro;if(nave&&r){a.aneis.forEach((o,i)=>{o.o.visible=i>=a.vez&&i<a.vez+4;o.o.scale.setScalar((p.raio??15)*(i===a.vez?1+.05*sin(a.t*6):.8))});if(hypot(nave.x-r.x,nave.y-r.y,nave.z-r.z)<(p.raio??15)+(p.raio?.6:2)){if(!a.vez)a.resta=p.tempo;a.vez++;som('pega');r.o.visible=false}}
      painel.objetivo(a.m.nome,nave?'Argolas '+a.vez+'/'+a.total+relogio:p.fora??'Entre na nave e decole',a.vez/a.total);if(a.vez>=a.total)segue()
    }
  }
  const pessoa=id=>{for(const v of vila.lista)for(const g of v.gente)if(g.quem===id)return g;return null}
  return {comeca,passo,larga,pessoa,get atual(){return agora},
    // Where to go now, for the marks over the picture.
    alvos(eu){
      const a=agora;if(!a)return [];const p=a.p,c='#ffd23f',l=[],ic=a.m.icone
      if(p.tipo==='junta')for(const [i,o] of (a.itens??[]).entries()){if(o.o)l.push({id:'m'+o.x+o.z,nome:p.peca?p.nome:'',icone:ic,cor:c,p:[o.x,o.y,o.z],alvo:!i})}
      else if(p.tipo==='foge'){}
      else if(p.tipo==='resgata')for(const [i,o] of (a.presos??[]).entries()){if(!o.livre)l.push({id:'m'+i,nome:'Preso',icone:'socorro',cor:c,p:[o.x,o.y+5,o.z],alvo:true});for(const f of o.vivos)l.push({id:'m'+(f.marcaId??=Math.random()),nome:'',icone:'raio',cor:c,p:[f.p.x,f.p.y+2.4*f.size,f.p.z],mal:true})}
      else if(p.tipo==='esconde'){const q=a.jogo?.alvo;if(q)l.push({id:'m',nome:'Jeremy',icone:ic,cor:c,p:q,alvo:true})}
      // Those that are still out there; then the pen, for as long as somebody comes along.
      else if(p.tipo==='leva'){const b=rebanho.lista;for(const o of b)if(o.modo==='solto')l.push({id:'m'+o.i,nome:'',icone:ic,cor:c,p:[o.x,o.y+2.3,o.z],alvo:true});const q=rebanho.curral;if(q&&b.some(o=>o.modo==='vem'||o.modo==='pensa'))l.push({id:'mc',nome:'Curral',icone:'casa',cor:'#8aff9a',p:[q.x,q.y+3.2,q.z],alvo:true})}
      else if(p.tipo==='volta'){const g=pessoa(p.a);if(g)l.push({id:'m',nome:g.nome,icone:'estrela',cor:c,p:[g.x,g.y+2.6,g.z],alvo:true})}
      else if(p.tipo==='corre'){const r=a.aneis?.[a.vez];if(r)l.push({id:'m',nome:'Argola '+(a.vez+1),icone:'ir',cor:c,p:[r.x,r.y,r.z],alvo:true})}
      else{const vivos=p.tipo==='quebra'?(a.grupo?.vivos??[]).filter(f=>f.mode!=='gone'):p.tipo==='chefe'?(a.chefe?[a.chefe]:[]):a.vivos,v=lugar(p.onde);if(vivos.length)for(const f of vivos)l.push({id:'m'+(f.marcaId??=Math.random()),nome:'',icone:p.tipo==='chefe'?'chefe':ic,cor:c,p:[f.p.x,f.p.y+2.4*f.size,f.p.z],mal:true,alvo:true});else if(v)l.push({id:'m',nome:v.l.nome,icone:ic,cor:c,p:[v.x,v.y+14,v.z],alvo:true})}
      return l
    }}
}
