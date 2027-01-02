// A place chosen on the map: while there is one, the compass shows nothing
// else but it, a beam stands over it in the city, and it is gone once
// reached. Kept through a reload, in this city alone.
import * as T from 'three'
import {ALIANCAS} from './alianca/logos.js'
import {CHEFES} from './brawl/chefoes.js'
import {icone,cores} from './ui/icones.js'
import {svg} from './alianca/logos.js'
import {sounds} from './brawl/sounds.js'

const CHAVE='familia-marcador',{hypot,abs,round}=Math
export const COR='#c79bff'
const grande=s=>s.toLowerCase().replace(/(^|\s)\p{L}/gu,m=>m.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|A|O|No|Na)\b/g,m=>m.toLowerCase())
// What a portal's own words come to, as the name of a place.
export function nomePortal(l=''){
  if(/ARENA/i.test(l))return 'Arena';if(/PONTE/i.test(l))return 'Ponte do Doutor Sucata';if(/TIMES/i.test(l))return 'Times Square';if(/^Voltar/i.test(l))return 'Volta pro centro'
  const m=/para (?:a |o )?([^:,]+)/i.exec(l);return m?'Portal pra '+grande(m[1].trim()):'Portal'
}
// Every place there is to go to in this city, the nearest first.
export function lugares(ctx,p){
  const out=[],poe=(nome,x,z,y,icon,cor,mais={})=>{if(!out.some(o=>o.nome===nome))out.push({nome,x,z,y,icon,cor,longe:hypot(x-p.x,z-p.z),...mais})}
  for(const q of ctx.qgs??[])poe(q.nome,q.x,q.z,q.y,'qg',ALIANCAS[q.id].cor2,{logo:q.id})
  for(const q of ctx.casas?.portas??[])if(q.casa==='familia'&&q.feixe)poe(/base/i.test(q.nome)?'Base da família':'Casa da família',q.x,q.z,q.y,'casa',cores.casa)
  for(const q of ctx.portals?.list??[])if(q.isOpen&&!(/^Voltar/.test(q.label)&&hypot(q.at[0]-p.x,q.at[2]-p.z)>300))poe(nomePortal(q.label),q.at[0],q.at[2],q.at[1],'portal',/ARENA/i.test(q.label)?cores.arena:cores.portal)
  for(const q of ctx.chefes??[])poe(CHEFES[q.id]?.nome??'Chefe',q.at[0],q.at[2],q.at[1],'chefe',cores.chefe)
  for(const q of ctx.lojas?.lista??[])poe(q.nome,q.x,q.z,q.y,'loja',q.cor,{venda:true})
  const m=ctx.missao?.alvo?.();if(m)poe(ctx.esquadrao?'Esquadrão Dino':ctx.maremoto?'Maremoto, o gigante':ctx.qgs?'Missão':'Missão da Dona Lúcia',m.x,m.z,m.y??null,'missao',cores.missao)
  for(const q of ctx.casas?.portas??[])if(q.casa!=='familia'&&q.casa!=='qg'&&q.y<300&&!/^(Sair|Descer|Elevador)/i.test(q.nome??''))poe(/casa é sua/i.test(q.nome??'')?'Casinha do bairro':(q.nome??'').split(':')[0].replace(/^Entrar (na|no) /i,''),q.x,q.z,q.y,'casa','#e8d5b4',{loja:true})
  return out.sort((a,b)=>!!a.loja-!!b.loja||a.longe-b.longe)
}
export const desenhoDe=l=>l.logo?svg(l.logo):icone(l.icon)

export function marcador({ctx,game,map}){
  const m=new T.ShaderMaterial({name:'Marcador',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},cor:{value:new T.Color(1.15,.72,1.9)}},vertexShader:'varying vec2 q;varying float d;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);d=smoothstep(5.,26.,distance(p.xz,cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform float t;uniform vec3 cor;varying vec2 q;varying float d;void main(){float a=(.10+.90*d)*(1.-q.y)*(1.-q.y)*(.66+.34*sin(q.y*70.+t*6.));gl_FragColor=vec4(cor*a*.7,1.);}'}),raio=new T.Mesh(new T.CylinderGeometry(1.1,1.5,150,18,1,true).translate(0,75,0),m)
  raio.frustumCulled=false;raio.renderOrder=4;raio.visible=false;raio.name='Marcador';raio.userData.dynamic=true;ctx.scene.add(raio)
  const nota=document.createElement('div');nota.className='marca-faixa';nota.hidden=true;nota.innerHTML='<i></i><span></span><button type="button" aria-label="Tirar o marcador">'+icone('fechar')+'</button>';document.body.append(nota)
  for(const type of ['pointerdown','touchstart'])nota.addEventListener(type,e=>e.stopPropagation());nota.querySelector('button').addEventListener('click',()=>{api.tira();game.fight.tell('Marcador tirado',1.4)})
  let alvo=null,t=0,dito=''
  const guarda=()=>{try{if(alvo)sessionStorage.setItem(CHAVE,JSON.stringify({map,...alvo}));else sessionStorage.removeItem(CHAVE)}catch{/* This page only. */}}
  const mostra=()=>{nota.hidden=!alvo;document.body.classList.toggle('com-marca',!!alvo);raio.visible=!!alvo;if(!alvo)return;nota.querySelector('i').innerHTML=desenhoDe(alvo);raio.position.set(alvo.x,(alvo.y??-19.2)-1,alvo.z);dito=''}
  const api={get alvo(){return alvo},cor:COR,
    poe(l,fala=true){alvo={x:l.x,z:l.z,y:l.y??null,nome:l.nome||'Lugar marcado',icon:l.icon||'pino',logo:l.logo??null,cor:l.cor||COR};guarda();mostra();ctx.brawlSound?.(sounds.sentido());if(fala)game.fight.tell('Marcado: '+alvo.nome,2)},
    tira(){alvo=null;guarda();mostra()},
    tick(time,dt){
      m.uniforms.t.value+=dt||0;if(!alvo)return
      const p=game.motor.position,d=hypot(p.x-alvo.x,p.z-alvo.z),texto=`${alvo.nome} · ${d<995?round(d)+' m':(d/1000).toFixed(1).replace('.',',')+' km'}`;if(texto!==dito){dito=texto;nota.querySelector('span').textContent=texto}
      if(!(dt>0))return;t+=dt
      if(d<(alvo.logo?19:8)&&(alvo.y==null||abs(p.y-alvo.y)<12)){const n=alvo.nome;api.tira();game.suit.ring(p.clone().setY(p.y+.1),3,.5,[1.2,.8,2]);ctx.brawlSound?.(sounds.sinos());game.fight.tell('Você chegou! '+n,2.4)}
    }}
  try{const g=JSON.parse(sessionStorage.getItem(CHAVE)??'null');if(g?.map===map&&Number.isFinite(g.x)&&Number.isFinite(g.z)){alvo=g;mostra()}}catch{/* None. */}
  void t;return api
}
