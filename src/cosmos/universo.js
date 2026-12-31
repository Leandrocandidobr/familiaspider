// All that stands far off, drawn from wherever the eye is: the dust and the
// stars, the sun, each of the worlds, and the Earth, which is the very picture
// of it that is seen from over the city (game/espaco/planeta.js).
import * as T from 'three'
import {fundo,SOL} from './fundo.js'
import {esfera,anel} from './esfera.js'
import {mapaDe,alturaDo} from './mapa.js'
import {MUNDOS,ORDEM,RT,mundo} from './mundos.js'
import {CIDADES} from './cidades.js'
import {planeta as terraDe,METRO} from '../game/espaco/planeta.js'
import {NORTE} from '../game/espaco/ceu.js'

const V=(...a)=>new T.Vector3(...a),Y=V(0,1,0),rad=Math.PI/180
const carrega=(url,mapa)=>new Promise((ok,no)=>new T.TextureLoader().load(url,t=>{t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(mapa){t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false}ok(t)},undefined,no))
export const noGlobo=(lat,lon,out=V())=>out.set(Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad))

export function universo(renderer,{low,leve}){
  const nada=new T.DataTexture(new Uint8Array([128,128,128,128]),1,1);nada.needsUpdate=true
  const u={time:{value:0},tela:{value:new T.Vector2(1,1)},nuvens:{value:nada},grao:{value:nada}},ceu=fundo(renderer,{low,leve}),cena=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.1,400),corpos=[]
  // --- The Earth -----------------------------------------------------------------
  const ut={time:u.time,luz:{value:V()},terra:{value:nada},nuvens:u.nuvens,regioes:{value:nada},sel:{value:0}},terra=terraDe(ut,low),P=terra.uni
  P.zenite.value.set(.20,.30,.48,1)
  const terraCorpo={id:'terra',nome:'Terra',R:RT,centro:V(),terra:true,malha:terra.folha,ar:{espessura:.03}};cena.add(terra.folha);corpos.push(terraCorpo)
  const pronto=Promise.all([carrega(new URL('../../art/espaco/terra.webp',import.meta.url).href),carrega(new URL('../../art/espaco/nuvens.webp',import.meta.url).href),carrega(new URL('../../art/espaco/regioes.webp',import.meta.url).href,true),terra.pronto]).then(([a,b,c])=>{ut.terra.value=a;u.nuvens.value=b;ut.regioes.value=c;u.grao.value=P.grao.value})
  let cidade=CIDADES[0];const naCidade=c=>{cidade=c;return terra.lugar(c.id,c.lat,c.lon)}
  // How the Earth stands: turned, as somebody leaves, for the place they leave
  // from to have the moon and the sun over it.
  const giroT=new T.Quaternion(),giroTi=new T.Quaternion(),ZENITE=V(.36,.572,.736).normalize()
  const gira=c=>{giroT.setFromUnitVectors(noGlobo(c.lat,c.lon),ZENITE);giroTi.copy(giroT).invert()}
  // A city as it lies out here: which way it is from the middle of the Earth
  // (`dir`), and the axes of its own ground, x, up, z, as a turn (`q`).
  const lado={};function cidadeEm(id){
    const c=CIDADES.find(o=>o.id===id)??CIDADES[0],o=lado[id]??={dir:V(),x:V(),z:V(),q:new T.Quaternion()},la=c.lat*rad,lo=c.lon*rad,[n0,n1]=NORTE[id]??[0,-1],l0=-n1,l1=n0
    o.dir.copy(noGlobo(c.lat,c.lon)).applyQuaternion(giroT);const N=V(-Math.sin(la)*Math.sin(lo),Math.cos(la),-Math.sin(la)*Math.cos(lo)).applyQuaternion(giroT),E=V(Math.cos(lo),0,-Math.sin(lo)).applyQuaternion(giroT)
    o.x.copy(N).multiplyScalar(n0).addScaledVector(E,l0);o.z.copy(N).multiplyScalar(n1).addScaledVector(E,l1);o.q.setFromRotationMatrix(new T.Matrix4().makeBasis(o.x,o.dir,o.z));return o
  }
  // --- The other worlds -------------------------------------------------------------
  // Each has its map made when somebody first comes to look: small, and then
  // in full for the one they go to.
  const postos=new Map()
  function junta(m){
    // (What was built, and hangs by itself, has no ball to be drawn: estacao.js.)
    if(m.estacao){let c=postos.get(m.id);if(!c)postos.set(m.id,c={id:m.id,nome:m.nome,m,R:m.R,centro:V(...m.pos),estacao:true,ar:null,W:1e9,tex:nada,altura:()=>0});return c}
    let c=corpos.find(o=>o.id===m.id);if(c)return c
    const e=esfera(m,{u,nada});c={id:m.id,nome:m.nome,m,R:m.R,centro:V(...m.pos),e,malha:e.malha,uni:e.uni,ar:m.ar,mapa:null,altura:null,W:0,espera:null};cena.add(e.malha)
    if(m.anel){c.anel=anel(m,{u});c.inclina=new T.Quaternion().setFromEuler(new T.Euler(.42,0,.28));cena.add(c.anel.malha)}
    corpos.push(c);return c
  }
  function assa(c,W=leve?256:512,folga=5){
    if(c.terra||c.W>=W)return Promise.resolve(c);if(c.fazendo?.W>=W)return c.fazendo.p
    const p=mapaDe(c.m,W,folga).then(m=>{
      // A small one that comes after the full one is let go.
      if(c.W>=W||c.solto)return c;c.mapa=m;c.W=W;c.altura=alturaDo(m);const t=new T.DataTexture(m.foto,m.W,m.H,T.RGBAFormat,T.UnsignedByteType);t.wrapS=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;c.tex?.dispose();c.tex=t;c.e.pinta(t);return c})
    c.fazendo={W,p};return p
  }
  // A world met by chance, far behind now: let go, and made again the same if they ever come back.
  function larga(c){
    const i=corpos.indexOf(c);if(i<0||c.terra||c.m?.n==null)return false
    corpos.splice(i,1);c.solto=true;cena.remove(c.malha);c.malha.material.dispose();c.tex?.dispose();c.tex=null;c.mapa=null
    if(c.anel){cena.remove(c.anel.malha);c.anel.malha.geometry.dispose();c.anel.malha.material.dispose()}return true
  }
  for(const id of ORDEM)junta(MUNDOS[id])
  const mT=new T.Matrix3(),m3=new T.Matrix3(),m3i=new T.Matrix3(),L=new T.Matrix3(),m4=new T.Matrix4(),rel=V(),x=V(),y=V(),z=V(),s=V(),qi=new T.Quaternion()
  const giraTerra=(la,lo,q)=>q.setFromAxisAngle(V(1,0,0),la*rad).multiply(new T.Quaternion().setFromAxisAngle(Y,-lo*rad))
  return {corpos,junta,larga,assa,pronto,naCidade,cidadeEm,P,u,ceu,cena,camera,terra:terraCorpo,SOL,gira,ZENITE,giroT,giroTi,get cidade(){return cidade},corpo:id=>corpos.find(c=>c.id===id)??postos.get(id)??(mundo(id)?junta(mundo(id)):null),
    // `eye`: where, in space; `q`: how it is turned; `fov`, `asp`; `dono`: the
    // world whose air they are in, which fills the picture.
    desenha(eye,q,fov,asp,alturaTela,dt,{dono=null,quantoFundo=1,rumo=null,risco=0}={}){
      u.time.value+=dt;ceu.u.time.value=u.time.value;ceu.u.px.value=Math.max(.8,alturaTela/900)/(alturaTela*.5);ceu.u.quanto.value=quantoFundo;if(rumo)ceu.u.risco.value.set(rumo.x,rumo.y,rumo.z,risco);else ceu.u.risco.value.w=0
      if(camera.fov!==fov||camera.aspect!==asp){camera.fov=fov;camera.aspect=asp;camera.updateProjectionMatrix()}
      camera.position.set(0,0,0);camera.quaternion.copy(q);camera.updateMatrixWorld(true);u.tela.value.set(Math.tan(fov*.5*rad)*asp,Math.tan(fov*.5*rad))
      m3.setFromMatrix4(m4.makeRotationFromQuaternion(q));m3i.copy(m3).transpose();s.copy(SOL).applyMatrix3(m3i)
      for(const c of corpos){rel.subVectors(c.centro,eye);c.d=rel.length();c.alt=c.d-c.R}
      corpos.sort((a,b)=>b.d-a.d);let n=0
      for(const c of corpos){
        c.malha.renderOrder=n++;rel.subVectors(c.centro,eye)
        if(c.terra){
          // Its own axes: up, away from its middle; north; east.
          z.copy(rel).multiplyScalar(-1/c.d);x.crossVectors(Y,z);if(x.lengthSq()<1e-6)x.set(1,0,0);x.normalize();y.crossVectors(z,x);L.set(x.x,y.x,z.x,x.y,y.y,z.y,x.z,y.z,z.z)
          P.geo.value.copy(L).premultiply(mT.setFromMatrix4(m4.makeRotationFromQuaternion(giroTi)));P.cam.value.copy(L).transpose().multiply(m3);P.tela.value.copy(u.tela.value);P.alto.value=Math.max(.02,c.alt*METRO);ut.luz.value.copy(SOL).applyMatrix3(m3i.copy(L).transpose());m3i.copy(m3).transpose();P.aqui.value.setFromMatrix4(m4.makeRotationFromQuaternion(giraTerra(cidade.lat,cidade.lon,qi)))
          c.malha.visible=true
        }else{
          c.e.poe(rel,m3,s,m3i,dono===c||c.alt<c.R*.6);c.uni.perto.value=dono===c?T.MathUtils.smoothstep(.12-c.alt/c.R,0,.09):0
          // No more than a dot of light, and drawn as one.
          c.malha.visible=c.malha.visible&&c.R/c.d>.0009
          if(c.anel){const a=c.anel;a.malha.visible=c.R/c.d>.004;a.malha.renderOrder=c.malha.renderOrder+.5;a.malha.quaternion.copy(c.inclina);const k=60/c.d;a.malha.position.copy(rel).multiplyScalar(k);a.malha.scale.setScalar(c.R*k);a.uni.solM.value.copy(SOL).applyQuaternion(qi.copy(c.inclina).invert());a.uni.olhoM.value.copy(rel).multiplyScalar(-1/c.R).applyQuaternion(qi);n++}
        }
      }
      renderer.render(ceu.cena,camera);renderer.render(cena,camera)
    }}
}
