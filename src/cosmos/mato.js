// What grows, or lies about, all over a world: stones, plants, crystals. Each
// spot of it is thrown for once, by where it is, so that it is there again
// when one comes back; it is made round the eye alone, and comes up out of the
// ground from afar rather than all at once.
import * as T from 'three'
import {abre} from './coisas.js'
import {dado,sorte,n2} from './ruido.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'

const V=(...a)=>new T.Vector3(...a),{floor,hypot,min,max,ceil,PI}=Math
export function mato({cena,tinta,u,terra,S,low,leve,sente}){
  const grupo=new T.Group();grupo.name='Mato';cena.add(grupo)
  let camadas=[],mundo=null,limpos=[],vez=0
  const m4=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(),p=V(),s=V(),up=V(0,1,0),nn=V(),cor=new T.Color()
  // `lista`: the layers of a world: n names (parcel mato, or `de` another), cela metres a side, raio how far, chance,
  // k [least, most] size, pe how far it is sunk, inclina the steepest ground, solido how much of its width stops one, tons colours, moita 0..1 grows in patches.
  async function poe(m,lista,{pula=()=>false}={}){
    const minha=++vez;for(const c of camadas)tira(c);camadas=[];mundo=m;if(!lista?.length)return
    const parcelas=[...new Set(['feitos',...lista.map(l=>l.de??'mato')])],M=Object.assign({},...await Promise.all(parcelas.map(abre)));if(vez!==minha)return
    camadas=lista.map((l,i)=>{
      const raio=(l.raio??200)*(leve?.55:low?.8:1),cela=l.cela*(leve?1.35:1),tot=(2*ceil(raio/cela)+1)**2*(l.chance??.5),U={cresce:{value:new T.Vector2(raio*.70,raio*.97)}}
      const pecas=l.n.map(n=>{const g=M[n].geo,mat=tinta.comum({nome:'Mato '+n,lado:T.DoubleSide,def:{CRESCE:1,...(l.balanca&&!leve&&{BALANCA:1})},extra:U}),o=new T.InstancedMesh(g,mat,Math.max(4,ceil(tot/l.n.length*1.5)+6));o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*o.instanceMatrix.count).fill(1),3);o.count=0;o.frustumCulled=false;o.customDepthMaterial=DE_LONGE;o.name=n;grupo.add(o);if(!leve&&raio<420&&l.sombra!==false)marca(o);return {n,o,tam:M[n].tam}})
      return {l,i,raio,cela,pecas,celas:new Map(),suja:false,ci:NaN,cj:NaN,falta:[],pula}
    })
  }
  function tira(c){for(const x of c.celas.values())for(const o of x)o.away?.();for(const k of c.pecas){k.o.removeFromParent();k.o.material.dispose();k.o.dispose()}}
  function cela(c,i,j){
    const {l}=c,r=dado((sorte(i,j,(mundo.sem??1)*31+c.i*7)*4294967296)>>>0),out=[];if(r()>(l.chance??.5))return out
    const x=(i+.1+.8*r())*c.cela,z=(j+.1+.8*r())*c.cela;if(l.moita&&n2(x/l.moita,z/l.moita,(mundo.sem??1)+c.i)<(l.falha??.05))return out
    if(c.pula(x,z,l)||l.onde&&!l.onde(x,z))return out
    const y=terra.altura(x,z);if(l.faixa&&(y<l.faixa[0]||y>l.faixa[1]))return out
    const d=2,gx=(terra.altura(x+d,z)-y)/d,gz=(terra.altura(x,z+d)-y)/d,g=hypot(gx,gz);if(g>(l.inclina??.8))return out
    const w=r(),k=l.k[0]+(l.k[1]-l.k[0])*w*w,qual=floor(r()*c.pecas.length),tam=c.pecas[qual].tam,tom=l.tons?.[floor(r()*l.tons.length)]??null
    out.push({x,z,y:y-(l.pe??.06)*tam.y*k-g*tam.x*k*.25,k,qual,giro:r()*6.283,gx,gz,tom,tam,away:null});return out
  }
  // What can be mined: how hard each is, by its size, and what is in it.
  const PEDRA=/^(pedra|rocha|cristal)/,vai=V(),meio=V()
  function bate(de,ate,dano=1){
    vai.subVectors(ate,de);const l2=vai.lengthSq()||1
    for(const c of camadas){
      if(!c.l.n.some(n=>PEDRA.test(n)))continue;const i0=floor(ate.x/c.cela),j0=floor(ate.z/c.cela)
      for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++)for(const o of c.celas.get(i+','+j)??[]){
        const nome=c.pecas[o.qual].n;if(o.foi||!PEDRA.test(nome))continue
        const r=max(o.tam.x,o.tam.z)*o.k*.5,h=o.tam.y*o.k;meio.set(o.x,o.y+h*.5,o.z);const k=max(0,min(1,meio.clone().sub(de).dot(vai)/l2)),d=meio.clone().sub(de).addScaledVector(vai,-k)
        if(hypot(d.x,d.z)>r*.92+.15||Math.abs(d.y)>h*.55+.2)continue
        o.vida=(o.vida??max(1.5,min(16,r*4.5)))-dano;if(o.vida>0)return {p:meio.clone(),quebrou:false}
        o.foi=true;o.away?.();o.away=null;c.suja=true;return {p:meio.clone(),quebrou:true,n:(r<.8?1:r<2.2?2:4)*(nome==='cristal'?2:1)}
      }
    }
    return null
  }
  return {grupo,poe,bate,limpa(){vez++;for(const c of camadas)tira(c);camadas=[]},
    segue(olho,alt,pes){
      for(const c of camadas){
        const perto=alt<c.raio*.9;for(const k of c.pecas)k.o.visible=perto&&k.o.count>0;if(!perto){if(c.celas.size&&alt>c.raio*2){for(const x of c.celas.values())for(const o of x)o.away?.();c.celas.clear();c.ci=NaN;c.falta=[]}continue}
        const ci=floor(olho.x/c.cela),cj=floor(olho.z/c.cela),n=ceil(c.raio/c.cela)
        if(ci!==c.ci||cj!==c.cj){
          c.ci=ci;c.cj=cj;for(const [k,x] of c.celas){const [i,j]=k.split(',');if(Math.abs(i-ci)>n+1||Math.abs(j-cj)>n+1){for(const o of x)o.away?.();c.celas.delete(k);c.suja=true}}
          c.falta=[];for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){if(hypot(i,j)>n+.7)continue;const k=(ci+i)+','+(cj+j);if(!c.celas.has(k))c.falta.push([hypot(i,j),ci+i,cj+j,k])}c.falta.sort((a,b)=>b[0]-a[0])
        }
        const t0=performance.now();let feitas=0;while(c.falta.length&&(feitas<4||performance.now()-t0<(leve?1.2:2))){const [,i,j,k]=c.falta.pop();const x=cela(c,i,j);c.celas.set(k,x);if(x.length)c.suja=true;feitas++}
        if(c.suja){
          c.suja=false;for(const k of c.pecas)k.o.count=0
          for(const x of c.celas.values())for(const o of x){
            if(o.foi)continue
            const k=c.pecas[o.qual],i=k.o.count;if(i>=k.o.instanceMatrix.count)continue
            q.setFromAxisAngle(up,o.giro);if(c.l.deita){nn.set(-o.gx,1,-o.gz).normalize();q2.setFromUnitVectors(up,nn);q.premultiply(q2)}
            m4.compose(p.set(o.x,o.y,o.z),q,s.setScalar(o.k));k.o.setMatrixAt(i,m4);cor.setHex(o.tom??0xffffff,T.LinearSRGBColorSpace);k.o.setColorAt(i,cor);k.o.count=i+1
          }
          for(const k of c.pecas){k.o.instanceMatrix.needsUpdate=true;k.o.instanceColor.needsUpdate=true;k.o.visible=k.o.count>0}
        }
        // Those within reach are solid.
        if(pes&&c.l.solido)for(const x of c.celas.values())for(const o of x){const d=hypot(o.x-pes.x,o.z-pes.z);if(!o.away&&!o.foi&&d<46){const r=max(.2,min(o.tam.x,o.tam.z)*.5*o.k*c.l.solido);o.away=S.add({x:o.x,z:o.z,y:o.y,w:2*r,d:2*r,r,h:o.tam.y*o.k*(c.l.alto??.86),tag:'building',grip:true}).away}else if(o.away&&d>64){o.away();o.away=null}}
      }
    }}
}
