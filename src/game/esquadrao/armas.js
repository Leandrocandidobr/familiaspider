// The weapons of the Esquadrão Dino shoot: whoever wears one of its suits has,
// on the rope's button, what comes out of theirs. It finds its own mark: on a
// phone nobody aims.
import * as T from 'three'
import {roupaDe} from '../roupas.js'
import {ESQUADRAO} from './quem.js'
import {icone,poderes} from '../ui/icones.js'
import {sounds} from '../brawl/sounds.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{min,hypot,sin,cos}=Math,MAX=14
export function armas({ctx,game}){
  const fight=()=>game.fight,tiros=[],a=V(),b=V(),c=V(),m4=new T.Matrix4(),q=new T.Quaternion(),s=V(),cor=new T.Color(),Z=V(0,0,1)
  const mat=new T.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  const meia=new T.RingGeometry(.55,1,20,1,Math.PI*.12,Math.PI*.76).rotateX(-Math.PI/2).translate(0,0,0).rotateY(Math.PI)
  const FORMAS={corte:meia,bola:new T.IcosahedronGeometry(.26,1),seta:new T.OctahedronGeometry(.12).scale(1,.6,4.6)}
  const malhas=Object.fromEntries(Object.entries(FORMAS).map(([k,g])=>{const m=new T.InstancedMesh(g,mat,MAX);m.setColorAt(0,cor.set(1,1,1));m.frustumCulled=false;m.count=0;m.visible=false;m.renderOrder=28;m.userData.dynamic=true;ctx.scene.add(m);return [k,m]}))
  const toca=(n,...x)=>ctx.brawlSound?.(sounds[n]?.(...x))
  // Which one is in hand: the suit's, if it is the suit that is on.
  const qual=()=>{if(game.suit.id!=='corda')return null;const r=roupaDe(game.playing);return r?.dino&&r.corpo==='heroi'?ESQUADRAO.find(m=>m.cor===r.dino):null}
  let arma=null,olha=0
  // (The button's picture goes with what it does.)
  function botao(){const n=document.querySelector('.brawl .b-cord');if(!n)return;n.innerHTML=icone(arma?'rajada':poderes[game.suit.id]?.[1]??'teia');n.setAttribute('aria-label',arma?arma.arma:poderes[game.suit.id]?.[2]??'Teia')}
  // (What a friend hits is not added to the run of blows of whoever plays.)
  const bate=(o,f,kind,dir)=>o.de?fight().deFora(f,'golpe',{kind,dir,k:1,p:o.p}):fight().mundo.strike(f,kind,dir)
  const api={
    get minha(){return arma},ritmo:.42,
    // `de`: a friend who is played by nobody, with their own (index.js); `dela`: how tall.
    atira(p,yaw,de=null,dela=1){
      const m=de??arma;if(!m||!de&&fight().self?.caido)return false
      const A=m.tiro,fx=sin(yaw),fz=cos(yaw);let alvo=null,nota=-9
      for(const f of fight().foes){if(!fight().alive(f))continue;const dx=f.p.x-p.x,dz=f.p.z-p.z,d=hypot(dx,dz)||1,k=(dx*fx+dz*fz)/d;if(d>34||k<.1)continue;const n=k-d/36;if(n>nota){nota=n;alvo=f}}
      a.set(p.x+fx*.7,p.y+1.2*(de?dela:game.actor.tall??1),p.z+fz*.7);if(alvo)b.set(alvo.p.x,alvo.p.y+1.05*(alvo.size??1),alvo.p.z).sub(a).normalize();else b.set(fx,0,fz)
      const n=A.n??1;for(let i=0;i<n;i++){const d=b.clone();if(A.leque)d.applyAxisAngle(s.set(0,1,0),(i-(n-1)/2)*A.leque);if(tiros.length>=MAX)tiros.shift();tiros.push({p:a.clone().addScaledVector(d,A.leque?0:-i*1.1),d,A,hex:m.hex,de,t:0,ja:new Set()})}
      toca(A.area?'canhao':A.forma==='corte'?'swish':'zap',1);return true
    },
    passo(dt){
      if((olha-=dt)<0){olha=.25;const q=qual();if(q!==arma){arma=q;botao()}}
      for(const m of Object.values(malhas))m.count=0
      for(let i=tiros.length-1;i>=0;i--){
        const o=tiros[i],A=o.A;o.t+=dt;o.p.addScaledVector(o.d,A.vel*dt);let fim=o.t>.85
        for(const f of fight().foes){
          if(fim&&!A.fura)break;if(!fight().alive(f)||o.ja.has(f))continue;const r=.85*(f.size??1)+(A.forma==='corte'?.5:.2)+(f.raio??0);if(hypot(f.p.x-o.p.x,f.p.z-o.p.z)>r||Math.abs(f.p.y+(f.size??1)-o.p.y)>1.9*(f.size??1))continue
          o.ja.add(f);c.copy(o.d).setY(0).normalize();bate(o,f,A.k>=.9?'direto':'toque',c.clone());fight().mundo.flash(o.p.clone(),.4+.35*A.k)
          if(A.area){game.suit.ring(o.p.clone().setY(f.p.y+.15),A.area,.3,[1.6,1.3,.6]);for(const g of fight().foes)if(g!==f&&!o.ja.has(g)&&fight().alive(g)&&g.p.distanceTo(f.p)<A.area){o.ja.add(g);bate(o,g,'toque',b.subVectors(g.p,f.p).setY(0).normalize().clone())}}
          if(!A.fura)fim=true
        }
        if(fim){tiros.splice(i,1);continue}
        const M=malhas[A.forma],n=M.count++,k=A.forma==='corte'?.9+o.t*1.6:1;q.setFromUnitVectors(Z,o.d);M.setMatrixAt(n,m4.compose(o.p,q,s.setScalar(k*min(1,o.t*16))));cor.setHex(o.hex===0x3c4358?0xff8a4a:o.hex);M.setColorAt(n,cor.multiplyScalar(2).addScalar(.25))
      }
      for(const M of Object.values(malhas)){M.visible=M.count>0;if(M.count){M.instanceMatrix.needsUpdate=true;M.instanceColor.needsUpdate=true}}
    }
  }
  ctx.tick((t,dt)=>dt>0&&api.passo(min(dt,.05)))
  return ctx.armas=api
}
