// The computer of the missions, in the headquarters: President Strike on its
// screen, to be begun there, and the other missions under it. The screen
// itself stands in the hall; here are its picture and what opens at a touch.
import * as T from 'three'
import {icone} from '../ui/icones.js'
import {controle} from './controle.js'
import {ALIANCAS} from './logos.js'
export const telaUrl=new URL('../../../art/ps/tela.webp',import.meta.url).href

// The picture on the case (places/qg/comum.js), with lines that run down it.
export function painel(l){
  const u={t:{value:0},map:{value:null},tem:{value:0}},m=new T.Mesh(new T.PlaneGeometry(1.76,1.10),new T.ShaderMaterial({name:'Computador',uniforms:u,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D map;uniform float t,tem;varying vec2 q;void main(){vec3 c=mix(vec3(.02,.05,.01),texture2D(map,q).rgb,tem);float l=.90+.10*sin(q.y*520.);float v=smoothstep(.06,.0,abs(fract(q.y+t*.16)-.5)-.0)*.10;gl_FragColor=vec4(c*l*1.15+v*vec3(.6,.9,.3),1.);}'}))
  m.name='Computador de missões';m.position.set(l.x-.035*Math.sin(l.yaw),l.y+2.10,l.z-.035*Math.cos(l.yaw));m.rotation.y=l.yaw
  new T.TextureLoader().loadAsync(telaUrl).then(x=>{x.colorSpace=T.NoColorSpace;x.anisotropy=4;u.map.value=x;u.tem.value=1}).catch(()=>{/* A dark screen. */})
  return {malha:m,passo(dt){u.t.value+=dt}}
}

// `outras`: [{nome, titulo, icon, faz}]. Answers with what was chosen: 'ps', a number, or null.
export function abre({id,outras=[],hold=()=>{},som=()=>{}}){
  const A=ALIANCAS[id],no=document.createElement('dialog');no.className='convite missoes';no.style.setProperty('--a',A.cor);no.style.setProperty('--b','#ffb62e');no.setAttribute('aria-labelledby','missoes-t')
  no.innerHTML=`<div class="dentro"><h2 id="missoes-t">Computador de missões</h2><img src="${telaUrl}" width="640" height="400" alt="President Strike 1.6"><p>Os presidentes do mundo estão brigando de novo. Só que agora, com tinta!</p><div class="botoes"><button type="button" data-r="ps">Jogar President Strike</button><button type="button" class="fraco" data-r="nao">Agora não</button></div>${outras.length?`<h3>Outras missões</h3><div class="outras">${outras.map((o,i)=>`<button type="button" data-r="${i}">${icone(o.icon)}<span></span></button>`).join('')}</div>`:''}</div>`
  no.querySelectorAll('.outras span').forEach((s,i)=>{s.textContent=outras[i].titulo??outras[i].nome})
  document.body.append(no);for(const type of ['keydown','keyup'])no.addEventListener(type,e=>{if(e.key!=='Escape')e.stopPropagation()})
  return new Promise(ok=>{
    let r=null;no.addEventListener('close',()=>{no.remove();hold(false);ok(r)})
    no.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const q=b.dataset.r;r=q==='ps'?'ps':q==='nao'?null:+q;som('mao');no.close()})
    hold(true);som('radio');no.showModal();const pad=controle(),olha=()=>{if(!no.isConnected)return;pad(no);requestAnimationFrame(olha)};olha()
  })
}
