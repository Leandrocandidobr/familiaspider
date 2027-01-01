// What they have to drive, in the streets of a city: the same cars as on the
// other worlds (veiculos.js), on the city's own ground, off its walls and in
// its light. Called from the menu, one comes down out of the sky beside them.
import * as T from 'three'
import {veiculos,VEICULOS} from './veiculos.js'
import {meu} from './catalogo.js'
import {luzes,tintas} from './tinta.js'
import {luzDaCidade} from './luzdacidade.js'
import {po as poDe} from './po.js'
import {sonoro} from './som.js'
import {icone} from '../game/ui/icones.js'
import './rodas.css'

const V=(...a)=>new T.Vector3(...a),{max,min,hypot,abs}=Math
export function rodas({ctx,game,leve,mapa,toca,sente}){
  const {scene}=ctx,m=game.motor,geo=m.geo,u=luzes(),tinta=tintas(u,{sombra:false}),snd=sonoro(toca),nuvem=poDe(scene,u,{leve});ctx.mark(nuvem.malha.material)
  // (Paving has less dust to it than the moon.)
  const po={solta:(p,v,tam,...x)=>nuvem.solta(p,v,tam*.6,...x),roda:(p,n,v,tam,vida,...x)=>nuvem.roda(p,min(4,n),v*.6,tam*.45,vida*.7,...x),passo:dt=>nuvem.passo(dt)}
  const a=V(),b=V(),susto=V(),lista=[],fight=game.fight,mundo={id:mapa,g:1,mar:false,cara:'cidade',poCor:0xb8b2aa}
  const som=(n,...x)=>snd.toca(n,...x),diz=(s,q=2.4)=>fight.tell(s,q)
  // The ground: the street, and whatever there is over it to stand on.
  const terra={g:{x:0,z:0},chao:(x,z)=>m.street(x,z),raio(p,q,r){const l=p.distanceTo(q);return l>0?geo.cast(p,q,r,false)/l:1}}
  // (A kerb is climbed; a ledge, a sill and an awning are not.)
  const chaoDe=(x,z,y,sobe=.75)=>m.below(x,min(y,900)+(sobe<1?.34:sobe),z,90)?.y??m.street(x,z)
  const S={query(x0,z0,x1,z1,f){lista.length=0;geo.query(x0,z0,x1,z1,lista,m.position.y-8,m.position.y+40);f(lista)},add:o=>ctx.standing?.add?.({...o,y:o.y+o.h/2})??null}
  const raios=[],matR=new T.MeshBasicMaterial({color:new T.Color(3.4,2.4,.8),transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}),geoR=new T.BoxGeometry(.14,.14,1)
  const veic=veiculos({cena:scene,tinta,terra,S,po,som,sente,leve,jogo:game,luta:fight,chaoDe,aspecto:()=>ctx.canvas.width/ctx.canvas.height,
    fere:(f,{dano},d)=>fight.mundo?.strike(f,dano>5?'kick':'jab',d),
    // Its guns find the nearest villain before it.
    dispara(P,o){
      som('laser');const fx=Math.sin(o.yaw),fz=Math.cos(o.yaw);let alvo=null,least=.86;for(const f of fight.foes){if(!fight.alive(f))continue;a.copy(f.p).sub(P);const d=a.length();if(d>70)continue;const k=(a.x*fx+a.z*fz)/d;if(k>least){least=k;alvo=f}}
      b.set(P.x+fx*60,P.y,P.z+fz*60);if(alvo)b.copy(alvo.p).setY(alvo.p.y+1);else{const l=P.distanceTo(b),k=geo.cast(P,b,.1,false);if(k<l)b.lerpVectors(P,b.clone(),k/l)}
      const g=new T.Mesh(geoR,matR);g.renderOrder=28;g.frustumCulled=false;g.userData.dynamic=true;scene.add(g);raios.push({g,p:P.clone(),q:b.clone(),t:0});if(alvo)fight.mundo?.strike(alvo,'jab',V(fx,0,fz))
    }})
  veic.poe(mundo)
  // --- The buttons -------------------------------------------------------------------------------
  const barra=document.createElement('div');barra.className='carro-botoes';barra.hidden=true;const entra_=document.createElement('button');entra_.type='button';entra_.className='casa-botao carro-entra';entra_.hidden=true
  barra.innerHTML=`<button type="button" data-k="vira">${icone('robo')}<span>Robô</span></button><button type="button" data-k="sai">${icone('crianca')}<span>Sair</span></button>`;document.body.append(barra,entra_)
  let quer='';const pede=(e,k)=>{e.stopPropagation();e.preventDefault();quer=k}
  for(const t of barra.children)t.addEventListener('pointerdown',e=>pede(e,t.dataset.k));entra_.addEventListener('pointerdown',e=>pede(e,'entra'))
  for(const t of [...barra.children,entra_]){for(const k of ['touchstart','mousedown'])t.addEventListener(k,e=>e.stopPropagation(),{passive:true});t.addEventListener('click',e=>{e.stopPropagation();if(!e.detail)quer=t.dataset.k??'entra'})}
  addEventListener('keydown',e=>{if(e.repeat||e.target.matches?.('input,textarea')||document.querySelector('[aria-modal="true"],dialog[open]'))return;const k=veic.dentro?{KeyF:'sai',Enter:'sai',KeyG:'vira'}[e.code]:!entra_.hidden&&(e.code==='KeyF'||e.code==='Enter')?'entra':'';if(k){quer=k;e.preventDefault();e.stopPropagation()}},{capture:true})
  // What the thumbs' buttons do meanwhile, in their pictures.
  const antes=new Map();function volante(on){
    document.body.classList.toggle('ao-volante',on)
    for(const [q,i] of [['grip','correr'],['hit','raio']]){const n=document.querySelector(`[data-hold=${q}]`),t=n?.querySelector('.ic')??n?.querySelector('svg');if(!t)continue;if(on){antes.set(q,t.outerHTML);t.outerHTML=icone(i)}else if(antes.has(q)){t.outerHTML=antes.get(q);antes.delete(q)}}
  }
  const noAlto=()=>m.position.y-m.street(m.position.x,m.position.z)>9
  // Nobody drives up a stage, in the middle of a flight, or two at once.
  const naoDa=()=>game.second?'Com 2 jogadores na tela o carro não vem!':ctx.casa?.dentro?'Vá pra rua pra chamar o carro!':m.trilho||ctx.nave?.dentro?'Agora não dá!':noAlto()?'Desça pra rua pra chamar o carro!':ctx.evento?.on&&ctx.evento.mudo?'Agora não dá!':''
  async function chama(id){
    const D=VEICULOS[id];if(!D||!meu('veiculo',id))return;if(D.mar||D.sub)return diz(D.nome+' só anda onde tem mar: nos outros planetas!',3);if(veic.dentro)return diz('Saia desse primeiro!');const nao=naoDa();if(nao)return diz(nao,3)
    const p=m.position,w=game.lens.yaw,c=vaga(p,w);if(!c)return diz('Aqui não cabe. Vá pra um lugar mais aberto!',3)
    // (Looking the way they look: on they go.)
    veic.chama(id,c,w+Math.PI);diz('Olha pra cima: lá vem '+D.nome+'!')
  }
  function vaga(p,yaw){
    for(let r=7;r<=34;r+=2.6)for(let i=0;i<14;i++){
      const w=yaw+((i+1)>>1)*(i&1?1:-1)*Math.PI/7,x=p.x-Math.sin(w)*r,z=p.z-Math.cos(w)*r,y=chaoDe(x,z,p.y,2.5);if(abs(y-p.y)>3||ctx.waterAt?.(x,z)||geo.nivel&&y<geo.nivel.agua+.3)continue
      let ok=true;for(const [i_,j] of [[2.6,0],[-2.6,0],[0,2.6],[0,-2.6],[2,2],[-2,2],[2,-2],[-2,-2]])if(abs(chaoDe(x+i_,z+j,y,1.2)-y)>.5||!m.clear(x+i_,y+.3,z+j)){ok=false;break}
      // (Nothing over it on its way down.)
      if(ok&&!geo.occluded(a.set(x,y+3,z),b.set(x,y+80,z)))return {x,z,y}
    }
    return null
  }
  let bom={x:0,z:0,y:0},volta_=null,ultimo=null;const pus=V()
  const api={veic,chama,get dentro(){return veic.dentro},pose:()=>veic.dentro?veic.pose:null,olha:l=>veic.olha(l),
    get susto(){const o=veic.atual;return o&&(o.rapido??0)>3?susto.copy(o.p):null},
    // Before the motor, as whoever sits in a chair (game/casa): true keeps it still, for the car has moved them.
    passo(dt,input,look,t){
      if(!veic.todos.size)return false
      const livre=!document.querySelector('.fala'),i=veic.dentro?livre?{...input,laser:false}:{x:0,y:0}:null
      if(quer){const k=quer;quer='';if(k==='sai'&&veic.dentro&&!veic.trocando)sai();else if(k==='vira'&&veic.atual?.D.robo&&!veic.trocando){const r=veic.transforma(veic.atual);if(r)diz('Modo robô!',1.4)}else if(k==='entra'&&!veic.dentro){const o=veic.perto(m.position);if(o&&!naoDa()){veic.entra(o);m.velocity.set(0,0,0);diz(o.D.frase,2.4)}}}
      // A mission, a portal, a fall: whoever moved them took them out of it.
      if(veic.atual!==ultimo){ultimo=veic.atual;pus.copy(m.position)}
      if(veic.dentro&&pus.distanceTo(m.position)>6){veic.larga();snd.cala();return false}
      const dentro=veic.passo(dt,i,game.lens.yaw);if(!dentro)return false
      pus.copy(m.position)
      // (The compass, and the city that is drawn first, go by where they look.)
      {const d=Math.atan2(Math.sin(veic.cam.yaw-game.lens.yaw),Math.cos(veic.cam.yaw-game.lens.yaw));if(abs(d)>.01)game.lens.look({dx:d,locked:true})}
      const o=veic.atual;geo.update?.(t,m.position,dt);m.action.mode='ground';m.action.wall=null
      // The rivers, and the end of what there is: back to where it last stood well.
      const y=m.street(o.p.x,o.p.z),molha=ctx.waterAt?.(o.p.x,o.p.z)&&o.p.y<y+1.2||geo.nivel&&o.p.y<geo.nivel.agua-.2
      if(molha||!Number.isFinite(o.p.y)||o.p.y<y-4||hypot(o.p.x,o.p.z)>2600){o.p.set(bom.x,bom.y,bom.z);o.vel.multiplyScalar(-.3);o.vy=0}else if(o.noChao&&!molha&&(api.conta=(api.conta??0)+1)%20===0)bom={x:o.p.x,z:o.p.z,y:o.p.y}
      return true
    },
    filma(camera,dt){
      if(!veic.dentro)return null;const p=camera.position.clone(),q=camera.quaternion.clone(),f=camera.fov;veic.filma(camera,dt||0)
      return ()=>{camera.position.copy(p);camera.quaternion.copy(q);if(camera.fov!==f){camera.fov=f;camera.updateProjectionMatrix()}camera.updateMatrixWorld(true)}
    },sai}
  function sai(){veic.sai();m.velocity.set(0,0,0);snd.cala()}
  ctx.tick((T_,dt)=>{
    dt=min(.1,dt??0);luzDaCidade(ctx,u);{const k=ctx.u,n=1+1.1*(k.dusk??k.night).value;u.luzCeu.value.multiplyScalar(n);u.luzChao.value.multiplyScalar(n)}u.olho.value.copy(ctx.camera.position);po.passo(dt)
    for(let i=raios.length-1;i>=0;i--){const r=raios[i];r.t+=dt;const d=r.p.distanceTo(r.q),s=min(d,r.t*300);if(s>=d){po.solta(r.q,V(0,1,0),.8,.2,0xffe08a,{brasa:true});r.g.removeFromParent();raios.splice(i,1);continue}a.copy(r.q).sub(r.p).normalize();r.g.position.copy(r.p).addScaledVector(a,s);r.g.quaternion.setFromUnitVectors(b.set(0,0,1),a);r.g.scale.z=min(5,d*.5)}
    const o=veic.atual,perto=!o&&!naoDa()?veic.perto(m.position):null,fala=!!document.querySelector('.fala')
    if(entra_.hidden===!!perto)entra_.hidden=!perto;if(perto){const t='Entrar: '+perto.D.nome;if(entra_.textContent!==t)entra_.textContent=t}
    const mostra=!!o&&!fala;if(barra.hidden===mostra)barra.hidden=!mostra;if(document.body.classList.contains('ao-volante')!==!!o)volante(!!o)
    if(o){const v=barra.children[0];v.hidden=!o.D.robo;const t=o.robo?'Carro':'Robô',s=v.querySelector('span');if(s.textContent!==t){s.textContent=t;v.firstElementChild.outerHTML=icone(o.robo?'carro':'robo')}
      const r=o.leitura;volta_=true;snd.passo(dt,o.robo?{gas:0,v:0,vivo:.3}:{gas:.10+.55*(r?.gas>0?r.gas:0)+(r?.turbo?.35:0),v:max(0,min(1,(r?.v??0)/60)),vivo:.55,vento:max(0,min(1,(r?.v??0)/90))})}
    else if(volta_){volta_=null;snd.cala()}
    // Left far behind, it goes home by itself.
    for(const [k,c] of veic.todos)if(c!==o&&c.estado==='parado'&&hypot(c.p.x-m.position.x,c.p.z-m.position.z)>420){c.solido?.away?.();c.M.solta();veic.todos.delete(k)}
  })
  return api
}
