// Woods. There may be thousands of trees to be seen, and none of them is kept
// anywhere: each is thought of by the graphics card, at each picture, out of
// the number of the square of ground it stands on (ruido.js, SORTE). From afar
// one is a card with its likeness on it, drawn once when the world is reached;
// near by the same tree, thought of here in the very same way, is there in the
// round, with a trunk to climb.
import * as T from 'three'
import {abre} from './coisas.js'
import {sorte,n2,SORTE} from './ruido.js'
import {mataEm,MATA,CLAREIRAS} from './relevo.js'
import {DE_LONGE} from './delonge.js'
import {marca} from './sombra.js'
import {LUZ,CURVA,cor} from './tinta.js'

const V=(...a)=>new T.Vector3(...a),{floor,ceil,min,max,hypot,PI,sin,cos}=Math,um=v=>({value:v})
// How many kinds at most, and tones to each; and from how high each is drawn.
const TIPOS=10,TONS=4,VISTAS=[.05,.52,1.12]
// Grains that decide which of two pictures of a tree is seen while one gives way to the other.
const GRAO='float graoT(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'

export function floresta({renderer,cena,tinta,u,terra,S,low,leve,caiu=()=>{}}){
  const grupo=new T.Group(),q=new T.Quaternion(),q2=new T.Quaternion(),eixo=V(),m4=new T.Matrix4(),p=V(),s=V(),Y=V(0,1,0),tinge=new T.Color();grupo.name='Floresta';cena.add(grupo)
  // How near the round one takes over (metres, from and to), and how far the cards go.
  const PERTO=leve?[24,30]:low?[38,45]:[48,56],LONGE=leve?330:low?640:980,LADO=leve?64:128
  let F=null,vez=0,semente=0,quadro=null,vivas=new Map(),pecas=[],ci=NaN,cj=NaN,suja=false,caidas=new Map(),t=0
  const uni={...u,...{alturas:terra.comum.alturas,folhas:terra.comum.folhas,mata:terra.comum.mata,clareiras:terra.comum.clareiras},
    canto:um([0,0]),lado:um(1),semente:um(0),quantos:um(0),cela:um(9),regra:um(new T.Vector4()),inclina:um(1),perto:um(new T.Vector2(...PERTO)),longe:um(LONGE),frente:um(V(0,0,1)),abre:um(-1),
    tipoA:um(Array.from({length:TIPOS},()=>new T.Vector4())),tipoB:um(Array.from({length:TIPOS},()=>new T.Vector4())),tons:um(Array.from({length:TIPOS*TONS},()=>V(1,1,1))),cara:um(null),jeito:um(null)}
  const troca={troca:um(new T.Vector2(...PERTO)),foco:um(new T.Vector4(0,0,0,0))}

  // --- The likenesses ---------------------------------------------------------------------
  // Each kind from the side, from above and from high above: what colour it is, and which way it faces.
  function retrata(tipos){
    const W=LADO*VISTAS.length,H=LADO*TIPOS,faz=()=>{const a=new T.WebGLRenderTarget(W,H,{samples:leve?0:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});a.texture.colorSpace=T.NoColorSpace;return a},A=faz(),B=faz(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,400),cenaR=new T.Scene()
    const mat=qual=>new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec4 cor;varying vec4 c;varying vec3 n;void main(){c=cor;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:qual?'varying vec4 c;varying vec3 n;void main(){float k=c.a;gl_FragColor=vec4(normalize(n)*.5+.5,k>.03&&k<.07||k>.13&&k<.17?1.:0.);}':'varying vec4 c;varying vec3 n;void main(){gl_FragColor=vec4(c.rgb,1.);}'}),mA=mat(0),mB=mat(1)
    const era=renderer.getRenderTarget(),au=renderer.autoClear,cf=renderer.getClearColor(new T.Color()),ca=renderer.getClearAlpha();renderer.autoClear=false
    for(const [alvo,m] of [[A,mA],[B,mB]]){
      renderer.setClearColor(m===mA?0xb0b0b0:0x80ff80,0);alvo.scissorTest=false;alvo.viewport.set(0,0,W,H);renderer.setRenderTarget(alvo);renderer.clear();alvo.scissorTest=true
      tipos.forEach((o,i)=>VISTAS.forEach((e,j)=>{
        const malha=new T.Mesh(o.geo,m),R=o.R;cenaR.clear();cenaR.add(malha);cam.left=cam.bottom=-R;cam.right=cam.top=R;cam.far=R*6;cam.updateProjectionMatrix();cam.position.set(0,o.meio+sin(e)*R*3,cos(e)*R*3);cam.up.set(0,1,0);cam.lookAt(0,o.meio,0);cam.updateMatrixWorld(true)
        alvo.viewport.set(j*LADO,i*LADO,LADO,LADO);alvo.scissor.set(j*LADO,i*LADO,LADO,LADO);renderer.setRenderTarget(alvo);renderer.render(cenaR,cam)}))
      alvo.scissorTest=false
    }
    renderer.setRenderTarget(era);renderer.autoClear=au;renderer.setClearColor(cf,ca);mA.dispose();mB.dispose();return {A,B,solta(){A.dispose();B.dispose()}}
  }

  // --- The cards --------------------------------------------------------------------------
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=0
  const cartas=new T.Mesh(g,new T.ShaderMaterial({name:'Floresta',uniforms:uni,defines:leve?{LEVE:1}:{},side:T.DoubleSide,
    vertexShader:/* glsl */`precision highp int;
      ${CURVA}${SORTE}${MATA}${terra.CHAO}
      uniform ivec2 canto;uniform int lado,semente,quantos;uniform float cela,inclina,longe,abre;uniform vec4 regra;uniform vec2 perto;uniform vec4 tipoA[${TIPOS}],tipoB[${TIPOS}];uniform vec3 tons[${TIPOS*TONS}],clareiras[${CLAREIRAS}],frente;
      varying vec3 vP,vX,vY,vZ,vTom;varying vec2 vUv;varying float vTroca;
      // A number of its own, much like those of its neighbours.
      float grei(vec2 w,ivec2 c,int k,float e){return clamp(.5+n2(w/e,semente+k+20)*.72+(sorte(c,semente+k)-.5)*.42,0.,.999);}
      void main(){
        // Nowhere, till it is known to be somewhere.
        gl_Position=vec4(2.,2.,2.,1.);vUv=vec2(0.);vP=vX=vY=vZ=vTom=vec3(0.);vTroca=0.;
        ivec2 c=canto+ivec2(gl_InstanceID%lado,gl_InstanceID/lado);vec2 w=(vec2(c)+.1+.8*vec2(sorte(c,semente+1),sorte(c,semente+2)))*cela,o=w-olho.xz;float d=length(o);if(d>longe)return;
        float f=length(frente.xz);if(f>.45&&d>40.&&dot(o,frente.xz)<abre*d*f)return;
        float m=mataEm(w);if(sorte(c,semente)>mix(regra.x,regra.y,m))return;
        for(int i=0;i<${CLAREIRAS};i++){vec3 k=clareiras[i];if(k.z>0.&&distance(w,k.xy)<k.z)return;}
        vec2 g;float y=chaoEm(w,g);if(y<regra.z||y>regra.w||dot(g,g)>inclina*inclina)return;
        // Which kind: by how many there are of each at such a height.
        float t=0.;for(int i=0;i<quantos;i++)if(y>=tipoA[i].y&&y<tipoA[i].z)t+=tipoA[i].x;if(t<=0.)return;float r=grei(w,c,3,520.)*t;int q=-1;for(int i=0;i<quantos;i++)if(q<0&&y>=tipoA[i].y&&y<tipoA[i].z){r-=tipoA[i].x;if(r<0.)q=i;}if(q<0)return;
        float s=sorte(c,semente+4);vec4 A=tipoA[q],B=tipoB[q];float k=mix(B.x,B.y,s*s)*mix(.72,1.,m)*(1.-smoothstep(longe*.78,longe*.98,d));
        vec3 C=vec3(w.x,y-B.w*k+B.z*k,w.y),V=cameraPosition-C;float D=length(V);V/=D;vTroca=smoothstep(perto.x,perto.y,D);if(vTroca<=0.)return;
        vec3 X=normalize(vec3(V.z,0.,-V.x)+vec3(1e-4,0.,0.)),Y=cross(V,X),Q=C+(X*position.x+Y*position.y)*A.w*k;float e=asin(clamp(V.y,-1.,1.)),v=e<${((VISTAS[0]+VISTAS[1])/2).toFixed(3)}?0.:e<${((VISTAS[1]+VISTAS[2])/2).toFixed(3)}?1.:2.,z=sorte(c,semente+5)<.5?-1.:1.;
        vUv=(vec2(v,float(q))+.5+.49*vec2(position.x*z,position.y))/vec2(${VISTAS.length}.,${TIPOS}.);vP=Q;vX=X*z;vY=Y;vZ=V;vTom=tons[q*${TONS}+int(grei(w,c,6,230.)*${TONS-.01})];
        // As deep in the picture as its front is: the ground is not to cut it.
        vec4 G=projectionMatrix*viewMatrix*vec4(curvar(Q),1.),H=projectionMatrix*viewMatrix*vec4(curvar(Q+V*A.w*k*.6),1.);G.z=H.z/H.w*G.w;gl_Position=G;
      }`,
    fragmentShader:/* glsl */`uniform sampler2D cara,jeito;varying vec3 vP,vX,vY,vZ,vTom;varying vec2 vUv;varying float vTroca;
      ${LUZ}${GRAO}
      void main(){vec4 a=texture2D(cara,vUv,-.6);if(a.a<.42||vTroca<1.&&graoT(gl_FragCoord.xy)>=vTroca)discard;vec4 b=texture2D(jeito,vUv,-.6);vec3 n=b.xyz*2.-1.,N=normalize(vX*n.x+vY*n.y+vZ*n.z);
        vec3 c=a.rgb/max(a.a,.42)*mix(vec3(1.),vTom,smoothstep(.2,.8,b.a/max(a.a,.42)));gl_FragColor=vec4(max(aoLonge(iluminado(min(c,vec3(1.)),N,vP,normalize(cameraPosition-vP),0.,1.),vP),vec3(0.)),1.);}`}))
  cartas.frustumCulled=false;cartas.name='Cartas';cartas.visible=false;grupo.add(cartas)

  // --- One of them, thought of here ------------------------------------------------------------
  function arvore(i,j){
    const S0=semente,c=F.cela,x=(i+.1+.8*sorte(i,j,S0+1))*c,z=(j+.1+.8*sorte(i,j,S0+2))*c,m=mataEm(x,z,uni.mata.value.z,F.onda,F.q);if(sorte(i,j,S0)>F.ralo+(F.denso-F.ralo)*m)return null
    for(const k of uni.clareiras.value)if(k.z>0&&hypot(x-k.x,z-k.y)<k.z)return null
    const y=terra.chao(x,z),gx=terra.g.x,gz=terra.g.z;if(y<F.alto[0]||y>F.alto[1]||gx*gx+gz*gz>F.inclina**2)return null
    let t=0;for(const o of F.tipos)if(y>=o.de_&&y<o.ate_)t+=o.peso;if(!(t>0))return null;let r=grei(x,z,i,j,3,520)*t,q=null;for(const o of F.tipos)if(!q&&y>=o.de_&&y<o.ate_){r-=o.peso;if(r<0)q=o}if(!q)return null
    const e=sorte(i,j,S0+4),k=(q.k[0]+(q.k[1]-q.k[0])*e*e)*(.72+.28*m);return {i,j,x,z,y:y-q.fundo*k,k,q,giro:sorte(i,j,S0+7)*PI*2,tom:q.tons[floor(grei(x,z,i,j,6,230)*(TONS-.01))],away:null}
  }
  const grei=(x,z,i,j,k,e)=>max(0,min(.999,.5+n2(x/e,z/e,semente+k+20)*.72+(sorte(i,j,semente+k)-.5)*.42)),solta=o=>{o?.away?.();if(o)o.away=null}

  return {grupo,
    get F(){return F},
    // `f`: what a world has of them (conteudo.js, floresta); `limpos`: circles with none, [x,z,r].
    async poe(m,f,limpos=[],alem=0){
      const minha=++vez;this.limpa();vez=minha;const M_=terra.comum.mata.value;M_.set(300,0,0,0);limpos.slice(0,CLAREIRAS-1).forEach(([x,z,r],i)=>uni.clareiras.value[i].set(x,z,r));for(let i=limpos.length;i<CLAREIRAS;i++)uni.clareiras.value[i].set(0,0,-1)
      if(!f)return
      // The ground is told at once, that it may be painted for it.
      const cela=(f.cela??9)*(leve?1.35:1);M_.set(f.onda??300,f.q??0,(m.sem??1)%997,1);const alto=[...(f.alto??[2.4,320])];alto[1]+=alem;terra.comum.mataY.value.set(alto[0],alto[1],f.inclina??.85,LONGE)
      const parcelas=[...new Set(f.tipos.map(o=>o.de??'arvores'))],M=Object.assign({},...await Promise.all(parcelas.map(abre)));if(vez!==minha)return
      const media=V();let n=0
      const tipos=f.tipos.slice(0,TIPOS).map((o,i)=>{
        const g=M[o.n].geo;g.computeBoundingSphere();const b=g.boundingBox??(g.computeBoundingBox(),g.boundingBox),meio=(b.min.y+b.max.y)/2,R=Math.max(g.boundingSphere.radius*.97,hypot(b.max.x-b.min.x,b.max.y-b.min.y)*.5*.9,(b.max.y-b.min.y)/2*1.03),tons=(o.tons??f.tons??[0xffffff]);for(const h of tons){media.add(cor(h));n++}
        return {n:o.n,geo:g,tam:b.getSize(V()),meio,R,peso:o.peso??1,k:o.k??[.8,1.3],fundo:o.fundo??.25,tronco:o.tronco??.34,de_:o.alto?.[0]??-1e5,ate_:(o.alto?.[1]??1e5)+(o.alto?.[1]>60?alem:0),tons:Array.from({length:TONS},(_,k)=>tons[k%tons.length])}})
      terra.comum.mataC.value.copy(f.cor!=null?cor(f.cor):media.multiplyScalar(.82/max(1,n)))
      F={cela,onda:f.onda??300,q:f.q??0,ralo:f.ralo??.04,denso:f.denso??.85,alto,inclina:f.inclina??.85,tipos};semente=((m.sem??1)*31+500)|0
      quadro=retrata(tipos);uni.cara.value=quadro.A.texture;uni.jeito.value=quadro.B.texture;uni.semente.value=semente;uni.quantos.value=tipos.length;uni.cela.value=cela;uni.regra.value.set(F.ralo,F.denso,alto[0],alto[1]);uni.inclina.value=F.inclina
      tipos.forEach((o,i)=>{uni.tipoA.value[i].set(o.peso,o.de_,o.ate_,o.R);uni.tipoB.value[i].set(o.k[0],o.k[1],o.meio,o.fundo);o.tons.forEach((h,k)=>uni.tons.value[i*TONS+k].copy(cor(h)))})
      const L=2*ceil(LONGE/cela)+1;uni.lado.value=L;g.instanceCount=L*L
      const N=2*ceil((PERTO[1]+2)/cela)+3;pecas=tipos.map(o=>{
        const mat=tinta.comum({nome:'Árvore '+o.n,lado:T.DoubleSide,def:{SEMVIRA:1},extra:{...troca},curvaDecl:'uniform vec2 troca;varying float vTroca;',
          curva:`{vec3 C=(m*vec4(0.,${o.meio.toFixed(2)},0.,1.)).xyz;vTroca=smoothstep(troca.x,troca.y,distance(cameraPosition,C));${leve?'':'float w=time*1.1+C.x*.07+C.z*.05;wp.xz+=vec2(sin(w),cos(w*.8))*.0016*transformed.y*transformed.y*(1.+.5*sin(time*3.1+wp.x*.6));'}}`,
          mais:'varying float vTroca;uniform vec4 foco;'+GRAO,
          // (Nor does any stand between the eye and whoever it looks at.)
          fim:`{float g=graoT(gl_FragCoord.xy),D=distance(cameraPosition,p);if(g<vTroca||g>smoothstep(.9,4.6,D))discard;if(foco.w>0.){vec3 f=foco.xyz-cameraPosition;float L=length(f);if(D<L-.8&&g<.90*smoothstep(1.,.45,length(cross(p-cameraPosition,f/L))/(foco.w*D/L)))discard;}}`}),i=new T.InstancedMesh(o.geo,mat,N*N);i.instanceMatrix.setUsage(T.DynamicDrawUsage);i.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*N*N).fill(1),3);i.count=0;i.frustumCulled=false;i.customDepthMaterial=DE_LONGE;i.name=o.n;grupo.add(i);if(!leve)marca(i);return i})
      tipos.forEach((o,i)=>o.peca=pecas[i]);ci=cj=NaN
    },
    limpa(){vez++;for(const o of vivas.values())solta(o);vivas.clear();caidas.clear();for(const o of pecas){o.removeFromParent();o.material.dispose();o.dispose()}pecas=[];quadro?.solta();quadro=null;F=null;g.instanceCount=0;cartas.visible=false;terra.comum.mata.value.w=0},
    // Run into by something heavy (veiculos.js): over it goes, that way, and it is gone for a while.
    tomba(o,dx,dz){if(o.cai)return;solta(o);const l=hypot(dx,dz)||1;o.cai={t:0,x:dx/l,z:dz/l};caiu(o)},
    // Where the ship comes down there are none: the last of the circles is for that.
    clareira(x,z,r){
      const c=uni.clareiras.value[CLAREIRAS-1];if(!F||hypot(c.x-x,c.y-z)<1&&c.z===r)return;c.set(x,z,r);for(const [k,o] of vivas)if(o&&hypot(o.x-x,o.z-z)<r){solta(o);vivas.set(k,null);suja=true;caiu(o)}
    },
    segue(olho,alt,pes,camera,dt=1/60,foco=null){
      if(!F){cartas.visible=false;return}t+=dt;if(foco)troca.foco.value.set(...foco);else troca.foco.value.w=0
      const c=F.cela,n=ceil(LONGE/c);cartas.visible=alt<LONGE*1.7;uni.canto.value=[floor(olho.x/c)-n,floor(olho.z/c)-n];
      // What is behind is not thought of at all.
      const e=camera.matrixWorld.elements;uni.frente.value.set(-e[8],-e[9],-e[10]);const lado=Math.atan(Math.tan(camera.fov*PI/360)*Math.max(1,camera.aspect));uni.abre.value=cos(min(PI*.95,lado*1.25+.35))
      // And those near by, in the round.
      const perto=alt<PERTO[1];for(const o of pecas)o.visible=perto&&o.count>0;if(!perto){if(vivas.size&&alt>PERTO[1]*2){for(const o of vivas.values())solta(o);vivas.clear();ci=cj=NaN}return}
      const i0=floor(olho.x/c),j0=floor(olho.z/c),N=ceil((PERTO[1]+2)/c)+1
      if(caidas.size)for(const [k,q] of caidas)if(t>q){caidas.delete(k);vivas.delete(k);ci=NaN}
      if(i0!==ci||j0!==cj){
        ci=i0;cj=j0;for(const [k,o] of vivas){const [i,j]=k.split(',');if(Math.abs(i-i0)>N+1||Math.abs(j-j0)>N+1){solta(o);vivas.delete(k);suja=true}}
        for(let j=-N;j<=N;j++)for(let i=-N;i<=N;i++){const k=(i0+i)+','+(j0+j);if(vivas.has(k))continue;const o=caidas.has(k)?null:arvore(i0+i,j0+j);vivas.set(k,o);if(o)suja=true}
      }
      let caem=false;for(const [k,o] of vivas)if(o?.cai){o.cai.t+=dt;if(o.cai.t>1.5){vivas.set(k,null);caidas.set(k,t+90);suja=true}else caem=true}
      if(suja){
        suja=false;for(const o of pecas){o.count=0;o.userData.perto=0}
        // The nearest first: they alone cast a shadow (sombra.js).
        for(const o of [...vivas.values()].filter(Boolean).sort((a,b)=>hypot(a.x-olho.x,a.z-olho.z)-hypot(b.x-olho.x,b.z-olho.z))){const P=o.q.peca,i=o.i_=P.count;if(i>=P.instanceMatrix.count)continue;m4.compose(p.set(o.x,o.y,o.z),q.setFromAxisAngle(Y,o.giro),s.setScalar(o.k));P.setMatrixAt(i,m4);P.setColorAt(i,tinge.setHex(o.tom,T.LinearSRGBColorSpace));P.count=i+1;if(hypot(o.x-olho.x,o.z-olho.z)<34)P.userData.perto=i+1}
        for(const o of pecas){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;o.visible=o.count>0}
      }
      if(caem)for(const o of vivas.values())if(o?.cai){const c=o.cai,w=min(1,c.t/.85)**2*1.46;q.setFromAxisAngle(Y,o.giro).premultiply(q2.setFromAxisAngle(eixo.set(c.z,0,-c.x),w));m4.compose(p.set(o.x,o.y-max(0,c.t-.95)*5*o.k,o.z),q,s.setScalar(o.k));o.q.peca.setMatrixAt(o.i_,m4);o.q.peca.instanceMatrix.needsUpdate=true}
      if(pes)for(const o of vivas.values()){if(!o||o.cai)continue;const d=hypot(o.x-pes.x,o.z-pes.z);if(!o.away&&d<40){const r=max(.2,o.q.tronco*o.k);const c=S.add({x:o.x,z:o.z,y:o.y,w:2*r,d:2*r,r,h:o.q.tam.y*o.k*.72,tag:'building',grip:true,camera:false});c.arvore=o;o.away=c.away}else if(o.away&&d>56)solta(o)}
    }}
}
