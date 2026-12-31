// Clothes on top of clothes. A shirt is the body's own skin where the shirt
// goes, taken off as a mould, a finger's breadth farther out and in one
// colour; a hat is a hat, held by the bone of the head. All that somebody has
// on is one mesh, on the bones they have already, in the light they stand in,
// so that it bends as they do and costs one drawing.
import * as T from 'three'
import {CHAPEUS} from '../../cosmos/chapeus.js'
import {forma,tora,bola,argola,caixa,em} from '../../cosmos/feitio.js'

const {sin,cos,PI,max,min,abs,floor,hypot,round}=Math,V=(...a)=>new T.Vector3(...a)
const escurece=(c,k)=>[16,8,0].reduce((r,s)=>r|min(255,round((c>>s&255)*k))<<s,0)
// The hats that are ours alone, in the words of those of the backlands: told in half a head, from where a hat sits.
const cupula=(r,h,cor,b=0)=>forma(new T.SphereGeometry(r,24,9,0,PI*2,0,PI/2).scale(1,h/r,1.06),cor,b)
const MEUS={
  bone(p,c){const e=escurece(c,.72);p(cupula(1.08,.92,c),0,-.04,0);p(tora(1.10,1.09,.16,e,0,24),0,-.04,0,0,[1,1,1.06]);p(forma(new T.CylinderGeometry(.92,.92,.07,22,1,false,-PI/2,PI),e,0),0,.02,.86,0,[1,1,.92],.12);p(bola(.10,e,0,8),0,.88,0);for(let i=0;i<3;i++)p(forma(new T.TorusGeometry(1.075,.014,6,22,PI),e),0,-.04,0,i*PI/3,[1,.865,1])},
  cauboi(p,c){const e=escurece(c,.62);p(forma(new T.LatheGeometry([[1.0,.02],[1.35,.0],[1.75,.06],[1.95,.26],[1.90,.27],[1.70,.11],[1.3,.05],[1.0,.07]].map(([x,y])=>new T.Vector2(x,y)),30),c),0,0,0,0,[1,1,.86]);p(tora(1.05,.86,.86,c,0,24),0,0,0,0,[.94,1,1.05]);p(forma(new T.SphereGeometry(.86,20,6,0,PI*2,0,PI/2).scale(.94,.18,1.05),escurece(c,.9)),0,.86,0);p(tora(1.075,1.05,.15,e,0,24),0,.04,0,0,[.94,1,1.05]);p(bola(.10,0xffd23f,85,8),0,.12,1.10)},
  gorro(p,c){p(cupula(1.12,1.06,c),0,-.10,0);p(tora(1.17,1.15,.34,escurece(c,.8),0,24),0,-.16,0,0,[1,1,1.05]);p(bola(.27,0xffffff,0,10),0,1.02,0);for(let i=0;i<12;i++)p(caixa(.05,.30,.05,escurece(c,.68)),sin(i*PI/6)*1.17,-.14,cos(i*PI/6)*1.23)},
  coroa(p){const O=0xffc93f;p(tora(1.0,1.06,.42,O,85,28),0,.06,0,0,[1,1,1.05]);for(let i=0;i<8;i++){const w=i*PI/4;p(forma(new T.ConeGeometry(.20,.46,4),O,85),sin(w)*1.0,.66,cos(w)*1.05,w);p(bola(.10,[0xe23a34,0x2f6fe0,0x3fb35a][i%3],170,8),sin(w)*1.0,.92,cos(w)*1.05);p(bola(.085,[0x2f6fe0,0xe23a34][i%2],170,8),sin(w)*1.07,.26,cos(w)*1.12)}},
  capacete(p,c){const L=.62;p(forma(new T.SphereGeometry(1.42,28,18),c,0),0,-L+.08,-.06);p(forma(new T.SphereGeometry(1.46,28,14,PI*.18,PI*.64,PI*.28,PI*.40),0x12213c,170),0,-L+.08,-.04);p(argola(1.02,.12,0xe8ecf4,85,28),0,-L-.86,0,0,1,PI/2);for(const s of [-1,1]){p(tora(.34,.34,.22,0xe8ecf4,85,16),s*1.34,-L+.08,0,0,1,0,-s*PI/2);p(tora(.18,.18,.10,0x7ff2ff,0,12),s*1.56,-L+.08,0,0,1,0,-s*PI/2)}p(tora(.03,.03,.6,0xe8ecf4,85,6),.9,.55,-.5);p(bola(.09,0xff5a4a,0,8),.9,1.18,-.5)},
  fone(p,c){const e=escurece(c,.6);p(forma(new T.TorusGeometry(1.20,.09,8,24,PI),c),0,-.36,0);for(const s of [-1,1]){p(tora(.40,.40,.24,c,0,18),s*1.08,-.40,0,0,1,0,-s*PI/2);p(tora(.30,.30,.12,e,0,16),s*1.32,-.40,0,0,1,0,-s*PI/2)}}
}
// On the face, from between the eyes: `e` how far apart they are, `f` how far out the face comes there; in half heads.
const estrelinha=(R,c,b)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?R*.52:R;i?s.lineTo(cos(a)*r,sin(a)*r):s.moveTo(cos(a)*r,sin(a)*r)}return forma(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}),c,b)}
const pernas=(p,e,c)=>{for(const s of [-1,1])p(caixa(.05,.07,1.0,c),s*(e+.40),-.03,-.46);p(caixa(max(.12,2*e-.62),.06,.06,c),0,.02,.03)}
const ROSTO={
  escuro(p,c,e){const P=0x15131c;for(const s of [-1,1]){p(forma(new T.CylinderGeometry(.36,.30,.09,18).rotateX(PI/2),P,170),s*e,-.02,.05,s*.12);p(caixa(.70,.10,.08,P),s*e,.22,.04,s*.12)}pernas(p,e,P)},
  redondo(p,c,e){for(const s of [-1,1]){p(argola(.33,.055,c,85,22),s*e,0,.06,s*.10)}pernas(p,e,c)},
  estrela(p,c,e){for(const s of [-1,1]){p(estrelinha(.48,c,0),s*e,0,.02,s*.12);p(estrelinha(.34,0x2a1a3a,170),s*e,0,.05,s*.12)}pernas(p,e,c)},
  mergulho(p,c,e){const W=2*(e+.42);p(caixa(W,.86,.34,c),0,-.45,-.02);p(caixa(W-.20,.64,.10,0x9fe6ff,85),0,-.34,.14);p(caixa(.34,.24,.42,c),0,-.62,.02);p(forma(new T.TorusGeometry(1.06,.08,6,28),escurece(c,.6)),0,0,-1.02,0,1,PI/2);p(tora(.09,.09,1.5,c,0,10),1.08,-.5,-.5);p(tora(.10,.10,.24,0xff8a2b,0,10),1.08,1.0,-.5)},
  bigode(p){const P=0x2c1c14;for(const s of [-1,1]){p(forma(new T.SphereGeometry(.24,12,8).scale(1.5,.62,.6),P),s*.24,-.52,.05,0,1,0,s*-.22);p(forma(new T.ConeGeometry(.11,.42,8).rotateZ(-s*PI/2),P),s*.66,-.48,-.02,0,1,0,s*.42)}}
}
// On the back, from between the shoulders; in half shoulders.
const COSTAS={
  mochila(p,c){const e=escurece(c,.7);p(caixa(1.05,1.25,.55,c),0,-1.02,-.40);p(forma(new T.SphereGeometry(.525,20,10,0,PI*2,0,PI/2).scale(1,.55,.525),c),0,.22,-.40);p(caixa(.76,.56,.22,e),0,-.86,-.78);p(caixa(.80,.10,.26,0xffd23f,85),0,-.40,-.78);for(const s of [-1,1]){p(caixa(.16,1.15,.08,e),s*.40,-.92,.60);p(caixa(.16,.08,1.0,e),s*.40,.22,.12);p(caixa(.24,.66,.40,e),s*.64,-.96,-.40)}},
  capa(p,c){const e=escurece(c,.75),g=new T.PlaneGeometry(1.9,3.5,10,12),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),v=(1.75-q.getY(i))/3.5;q.setXYZ(i,x*(.72+.55*v),q.getY(i)-1.45,-.34-.55*v+.10*cos(x*7)*v)}g.computeVertexNormals();p(forma(g,(x,y)=>y<-2.9?e:c));p(argola(.62,.10,c,0,22),0,.26,.05,0,[1.1,1,1],PI/2);p(bola(.13,0xffd23f,85,10),0,.10,.66)},
  asas(p,c){for(const s of [-1,1])for(let i=0;i<6;i++)p(forma(new T.SphereGeometry(.5,10,6).scale(.52-.035*i,2.1-.20*i,.16),i%2?c:0xffffff),s*(.55+.36*i),.62-.26*i,-.48-.05*i,s*.2,1,0,s*-(.45+.24*i))},
  prancha(p,c){p(forma(new T.SphereGeometry(1,18,12).scale(.62,2.4,.10),c),0,-.55,-.46,0,1,0,.16);p(forma(new T.SphereGeometry(1,14,12).scale(.10,2.3,.125),0xffffff),0,-.55,-.46,0,1,0,.16);for(const y of [-.1,-.95])p(caixa(1.2,.12,.12,0xffd23f),.0,y,-.42)}
}
const chapeuDe=id=>MEUS[id]??(CHAPEUS[id]?p=>CHAPEUS[id](p):null)

// What of a body is where: found once for each body there is.
const medidas=new WeakMap()
function mede(malha){
  const g=malha.geometry;if(medidas.has(g))return medidas.get(g)
  const P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,Ti=g.attributes.tipo,n=P.count,B=malha.skeleton.bones,ix=Object.fromEntries(B.map((b,i)=>[b.name,i])),dono=new Uint8Array(n),peso=W.normalized?1:1/255
  for(let i=0;i<n;i++){let m=-1,k=0;for(let j=0;j<4;j++){const w=W.getComponent(i,j)*peso;if(w>m){m=w;k=S.getComponent(i,j)}}dono[i]=k}
  // Where each bone is at rest, in the numbers of the body.
  const em_=nome=>{const i=ix[nome];return i==null?null:V().setFromMatrixPosition(new T.Matrix4().copy(malha.skeleton.boneInverses[i]).invert()).applyMatrix4(new T.Matrix4().copy(malha.bindMatrix).invert())}
  const pele=new T.Box3(),cab=ix.head,a=V();let topo=-1e9;for(let i=0;i<n;i++){if(dono[i]!==cab)continue;const t=Ti?round(Ti.getX(i)):0;a.fromBufferAttribute(P,i);if(t!==2&&t!==7&&t!==6)pele.expandByPoint(a);if(t===2)topo=max(topo,a.y)}
  const c=pele.getCenter(V()),s=pele.getSize(V()),h=s.y,w=max(s.x,s.z*.94)/2,y=pele.min.y+h*.70,r=w*1.02;let fora=r
  // The hair, where a hat would sit: the hat is made as wide as that.
  for(let i=0;i<n;i++){if(dono[i]!==cab||!Ti||round(Ti.getX(i))!==2)continue;a.fromBufferAttribute(P,i);if(a.y>y-.02&&a.y<y+.55*r)fora=max(fora,hypot(a.x-c.x,(a.z-c.z)*.94))}
  // How far the hair goes under a hat that closes over it.
  let cheio=0;for(let i=0;i<n;i++){if(dono[i]!==cab||!Ti||round(Ti.getX(i))!==2)continue;a.fromBufferAttribute(P,i);const d=(a.y-y)/.86;if(d>.12*r)cheio=max(cheio,hypot(a.x-c.x,(a.z-c.z+w*.05)*.95,d))}
  // How far out the face comes, between the eyes; and how far apart they are.
  const ye=pele.min.y+h*.52;let frente=-1e9,olho=0,no=0;for(let i=0;i<n;i++){if(dono[i]!==cab||!Ti)continue;const t=round(Ti.getX(i));a.fromBufferAttribute(P,i);if(t!==2&&t!==7&&t!==6&&abs(a.y-ye)<h*.10&&abs(a.x-c.x)<w*.55)frente=max(frente,a.z);if(t===3){olho+=abs(a.x-c.x);no++}}
  let yo=0;if(no){for(let i=0;i<n;i++)if(dono[i]===cab&&round(Ti.getX(i))===3)yo+=P.getY(i);yo/=no}
  const M={dono,ix,n,cab:{i:cab,x:c.x,y,z:c.z-w*.05,r:min(1.42*r,max(r*1.04,fora*.99)),raio:r,cheio:min(1.5*r,cheio)},rosto:{x:c.x,y:no?yo:ye,z:frente,e:no?max(.30,min(.62,olho/no/r)):.42},ombro:em_('upperarm_l'),ombroD:em_('upperarm_r'),cot:em_('lowerarm_l'),cotD:em_('lowerarm_r'),joelho:em_('lowerleg_l'),joelhoD:em_('lowerleg_r'),coxa:em_('upperleg_l'),pe:em_('foot_l'),pesco:em_('neck'),peito:em_('spine_03'),bacia:em_('hip')};medidas.set(g,M);return M
}
const ESTAMPA=new WeakMap()
const TRONCO=['spine_01','spine_02','spine_03','clavicle_l','clavicle_r'],PERNAS=['upperleg_l','upperleg_r','lowerleg_l','lowerleg_r'],PES=['foot_l','foot_r','ball_l','ball_r']

// All that somebody has on, in one mesh; or nothing.
export function monta(actor,roupa){
  let malha=null;actor.root.traverse(o=>{if(!malha&&o.isSkinnedMesh&&o.geometry.attributes.cor&&!o.userData.extra)malha=o});if(!malha||!Object.keys(roupa).length)return null
  const g=malha.geometry,M=mede(malha),P=g.attributes.position,N=g.attributes.normal,S=g.attributes.skinIndex,W=g.attributes.skinWeight,Ti=g.attributes.tipo,I=g.index.array,kn=N.normalized||!(N.array instanceof Int8Array)?1:1/127,kw=W.normalized?255:1,dono=M.dono
  const pos=[],nor=[],cor=[],osso=[],pesos=[],ind=[],tipo=[],a=V(),b=V(),alt=M.pesco&&M.bacia?M.pesco.y-M.bacia.y:.35
  // The mould of some of the body: `dentro(i,x,y,z)` which of it, `k` how far out, `tinge` its colour there.
  function molde(dentro,k,tinge,fino=false){
    // `dentro` says how far inside the edge a corner is; null, and it is no part of it.
    const novo=new Map(),ok=new Uint8Array(M.n),fundo=new Float32Array(M.n),cortes=new Map();for(let i=0;i<M.n;i++){const t=Ti?round(Ti.getX(i)):0;if(t===2||t===3||t===6||t===7||t===8)continue;const d=dentro(i,P.getX(i),P.getY(i),P.getZ(i));if(d==null)continue;ok[i]=1;fundo[i]=d}
    // (By its place, not by its corner: where two faces meet at an edge both go out the same way, and leave no crack.)
    const juntas=new Map(),chave=i=>round(P.getX(i)*2e3)+','+round(P.getY(i)*2e3)+','+round(P.getZ(i)*2e3);for(let i=0;i<M.n;i++)if(ok[i]){const c=chave(i),q=juntas.get(c)??juntas.set(c,V()).get(c);q.x+=N.getX(i)*kn;q.y+=N.getY(i)*kn;q.z+=N.getZ(i)*kn}
    for(const q of juntas.values())q.normalize()
    const v=i=>{let n=novo.get(i);if(n!=null)return n;n=pos.length/3;novo.set(i,n);const q=juntas.get(chave(i)),x=P.getX(i)+q.x*k,y=P.getY(i)+q.y*k,z=P.getZ(i)+q.z*k,c=tinge(P.getX(i),P.getY(i),P.getZ(i));pos.push(x,y,z);nor.push(q.x,q.y,q.z);cor.push(c>>16,c>>8&255,c&255,255);tipo.push(0,0,0,0);for(let j=0;j<4;j++){osso.push(S.getComponent(i,j));pesos.push(round(W.getComponent(i,j)*kw))}return n}
    const poe=(A,B,C)=>{if(!fino){ind.push(A,B,C);return}const m=entre(A,B,.5,k,tinge,meios),n=entre(B,C,.5,k,tinge,meios),o=entre(C,A,.5,k,tinge,meios);ind.push(A,m,o,m,B,n,o,n,C,m,n,o)}
    // The edge is cut clean, through the middle of the faces.
    for(let t=0;t<I.length;t+=3){const q=[I[t],I[t+1],I[t+2]];if(!ok[q[0]]||!ok[q[1]]||!ok[q[2]])continue;const n=(fundo[q[0]]>0)+(fundo[q[1]]>0)+(fundo[q[2]]>0);if(!n)continue;if(n===3){poe(v(q[0]),v(q[1]),v(q[2]));continue}
      const f=[];for(let j=0;j<3;j++){const A=q[j],B=q[(j+1)%3],a=fundo[A],b=fundo[B];if(a>0)f.push(v(A));if(a>0!==b>0)f.push(entre(v(A),v(B),a/(a-b),k,tinge,cortes))}for(let j=2;j<f.length;j++)poe(f[0],f[j-1],f[j])}
  }
  // Somewhere between two corners: where a pattern is finer than the body, and where an edge goes through it.
  const meios=new Map()
  function entre(A,B,t,k,tinge,meios){
    const q=A<B?A+','+B:B+','+A;let n=meios.get(q);if(n!=null)return n;n=pos.length/3;meios.set(q,n);const h=(l,j,d=3)=>l[d*A+j]*(1-t)+l[d*B+j]*t,N_=V(h(nor,0),h(nor,1),h(nor,2)).normalize(),x=h(pos,0),y=h(pos,1),z=h(pos,2),c=tinge(x-N_.x*k,y-N_.y*k,z-N_.z*k)
    pos.push(x,y,z);nor.push(N_.x,N_.y,N_.z);cor.push(c>>16,c>>8&255,c&255,255);tipo.push(0,0,0,0);const w=new Map();for(const [i,m] of [[A,1-t],[B,t]])for(let j=0;j<4;j++)w.set(osso[4*i+j],(w.get(osso[4*i+j])??0)+pesos[4*i+j]*m);const l=[...w].sort((a,b)=>b[1]-a[1]).slice(0,4);while(l.length<4)l.push([0,0]);for(const [o,p] of l){osso.push(o);pesos.push(round(p))}return n
  }
  // Something painted on the chest (z>0) or the back: little squares laid on the body.
  function estampa(x0,y0,x1,y1,lado,k,c){
    const X=max(1,round(abs(x1-x0)/.014)),Y=max(1,round((y1-y0)/.014)),n0=pos.length/3,so=ESTAMPA.get(M)??ESTAMPA.set(M,(()=>{const s=new Set(TRONCO.map(n=>M.ix[n])),l=[];for(let t=0;t<I.length;t+=3)if(s.has(dono[I[t]])&&s.has(dono[I[t+1]])&&s.has(dono[I[t+2]]))l.push(t);return l})()).get(M)
    for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++){const x=x0+(x1-x0)*i/X,y=y0+(y1-y0)*j/Y;let z=-1e9,m=0;for(const t of so){const p=I[t],q=I[t+1],r=I[t+2],ax=P.getX(p),ay=P.getY(p),bx=P.getX(q)-ax,by=P.getY(q)-ay,cx=P.getX(r)-ax,cy=P.getY(r)-ay,d=bx*cy-by*cx;if(abs(d)<1e-10)continue;const u=((x-ax)*cy-(y-ay)*cx)/d,v=((y-ay)*bx-(x-ax)*by)/d;if(u<-.02||v<-.02||u+v>1.02)continue;const Z=(P.getZ(p)*(1-u-v)+P.getZ(q)*u+P.getZ(r)*v)*lado;if(Z>z){z=Z;m=u>.5?q:v>.5?r:p}}
      pos.push(x,y,(z>-1e8?z+k:0)*lado);nor.push(0,0,lado);cor.push(c>>16,c>>8&255,c&255,255);tipo.push(0,0,0,0);for(let q=0;q<4;q++){osso.push(S.getComponent(m,q));pesos.push(round(W.getComponent(m,q)*kw))}}
    for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const a=n0+j*(X+1)+i,b=a+1,d=a+X+1,e=d+1;ind.push(a,b,d,b,e,d)}
  }
  // A thing, held by one bone: its shapes come in measures of `r`, from (x,y,z).
  function coisa(nome,x,y,z,r,faz,...mais){
    const i=M.ix[nome];if(i==null)return;const base=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeScale(r,r,r)),n3=new T.Matrix3()
    faz((G,X=0,Y=0,Z=0,giro=0,k=1,rx=0,rz=0)=>{const m=base.clone().multiply(em(X,Y,Z,giro,k,rx,rz)),p=G.attributes.position,q=G.attributes.normal,c=G.attributes.cor.array,n0=pos.length/3;n3.getNormalMatrix(m)
      for(let j=0;j<p.count;j++){a.fromBufferAttribute(p,j).applyMatrix4(m);b.set(q.getX(j),q.getY(j),q.getZ(j)).applyMatrix3(n3).normalize();pos.push(a.x,a.y,a.z);nor.push(b.x,b.y,b.z);const w=c[4*j+3];cor.push(c[4*j],c[4*j+1],c[4*j+2],255);tipo.push(w===85||w===170?4:0,w===170?235:w===85?150:0,0,0);osso.push(i,0,0,0);pesos.push(255,0,0,0)}
      const e=G.index?.array;if(e)for(let j=0;j<e.length;j++)ind.push(n0+e[j]);else for(let j=0;j<p.count;j++)ind.push(n0+j);G.dispose()},...mais)
  }
  const de=l=>{const s=new Set(l.map(n=>M.ix[n]));return i=>s.has(dono[i])},K=alt*.022
  if(roupa.calca){
    const [id,c]=roupa.calca,e=escurece(c,.72),perna=de([...PERNAS,'hip','spine_01','spine_02']),y0=id==='bermuda'?(M.joelho?.y??.3)+.03:(M.pe?.y??.06)+.035,cinto=M.bacia.y+alt*.20
    molde((i,x,y)=>perna(i)?min(y-y0,cinto-y):null,K*.8,(x,y,z)=>y>cinto-alt*.10?e:id==='faixa'&&abs(z-(M.joelho?.z??0))<.016&&abs(x)>abs(M.joelho?.x??.1)+.02?0xffffff:y<y0+.016?e:c,id==='faixa')
  }
  if(roupa.pes){
    const [id,c]=roupa.pes,e=escurece(c,.6),p=de([...PES,'lowerleg_l','lowerleg_r']),y1=(M.pe?.y??.07)+(id==='tenis'?alt*.13:id==='bota'?alt*.34:alt*.42),min_=g.boundingBox?.min.y??0
    molde((i,x,y)=>p(i)?y1-y:null,K*(id==='tenis'?1.25:1.45),(x,y)=>y<min_+.020?(id==='galocha'?0xffd23f:0xf6f3ea):id==='bota'&&y>y1-.024?e:c)
  }
  if(roupa.camisa){
    const [id,c]=roupa.camisa,claro=c===0xf6f3ea?0x2f6fe0:0xffffff,tr=de([...TRONCO,'hip','neck']),br=de(['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r']),y0=M.bacia.y+alt*.10,by=M.pesco.y-alt*.07,gola=(x,y,z)=>max(by-y,hypot(x,z-M.pesco.z)-alt*.215),ox=abs(M.ombro?.x??.2),manga=(x,y,z)=>{const o=x>0===(M.ombro?.x>0)?[M.ombro,M.cot]:[M.ombroD,M.cotD];if(!o[0]||!o[1])return 0;a.subVectors(o[1],o[0]);b.set(x,y,z).sub(o[0]);return b.dot(a)/a.lengthSq()}
    molde((i,x,y,z)=>{const b=br(i);if(!b&&!tr(i))return null;const g=min(y-y0,gola(x,y,z));return id==='regata'?min(g,ox*.80-abs(x)):abs(x)>ox?min(g,(.56-manga(x,y,z))*alt*.45):g},K*1.35,(x,y,z)=>{const m=abs(x)>ox?manga(x,y,z):0;if(y<y0+alt*.05||m>.47||gola(x,y,z)<alt*.045)return escurece(c,.78);if(id==='listrada')return floor((y-y0)/(alt*.105))%2?claro:c;if(id==='xadrez'){const q=floor(x/(alt*.13)+50)%2,r=floor(y/(alt*.13))%2;return q&&r?escurece(c,.55):q||r?escurece(c,.8):claro}
      return c},id==='xadrez'||id==='listrada')
    // Ten, on the chest and on the back.
    if(id==='time')for(const l of [1,-1]){const u=alt*(l>0?.036:.060),Y=M.bacia.y+alt*(l>0?.60:.42),k=K*1.35+(l>0?.0045:.0025),q=(a,b,d,e)=>estampa(l*a*u,Y+b*u,l*d*u,Y+e*u,l,k,claro);q(-3.2,0,-1.9,6);q(-.7,0,.6,6);q(1.9,0,3.2,6);q(.6,0,1.9,1.3);q(.6,4.7,1.9,6)}
  }
  if(roupa.costas){const [id,c]=roupa.costas,p=M.peito??M.pesco,w=abs((M.ombro?.x??.17)-(M.ombroD?.x??-.17))/2;coisa('spine_03',0,M.pesco.y-alt*.16,(M.pesco.z??0)-w*.34,w*.98,COSTAS[id],c);void p}
  if(roupa.rosto){const [id,c]=roupa.rosto,q=M.rosto;coisa('head',q.x,q.y,q.z+M.cab.raio*.03,M.cab.raio,ROSTO[id],c,q.e)}
  if(roupa.cabeca){const [id,c]=roupa.cabeca,q=M.cab,f=chapeuDe(id);if(f)coisa('head',q.x,q.y,q.z,id==='capacete'?max(q.r,q.raio*1.12,min(q.cheio/.92,q.raio*1.36)):id==='fone'?q.raio*1.06:['bone','gorro','cauboi'].includes(id)?max(q.r,q.cheio/(id==='gorro'?1.10:id==='cauboi'?1:1.05)):q.r,f,c)}
  if(!ind.length)return null
  const n=pos.length/3,G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(Float32Array.from(pos),3));const n8=new Int8Array(4*n);for(let i=0;i<n;i++)for(let j=0;j<3;j++)n8[4*i+j]=round(127*nor[3*i+j]);G.setAttribute('normal',new T.BufferAttribute(n8,4,true));G.setAttribute('uv',new T.BufferAttribute(new Uint16Array(2*n),2,true));G.setAttribute('cor',new T.BufferAttribute(Uint8Array.from(cor),4,true));G.setAttribute('skinIndex',new T.BufferAttribute(Uint8Array.from(osso),4));G.setAttribute('skinWeight',new T.BufferAttribute(Uint8Array.from(pesos),4,true));G.setAttribute('tipo',new T.BufferAttribute(Uint8Array.from(tipo),4,Ti?.normalized??false));G.setAttribute('pisca',new T.BufferAttribute(new Int8Array(4*n),4,true));G.setIndex(n>65535?new T.BufferAttribute(Uint32Array.from(ind),1):new T.BufferAttribute(Uint16Array.from(ind),1));G.computeBoundingSphere()
  // The same paint as theirs, with none of their drawings on it: the light, the dark and the frost come with it.
  const de_=malha.material,mat=new T.ShaderMaterial({name:'Extras',defines:{...de_.defines},vertexShader:de_.vertexShader,fragmentShader:de_.fragmentShader,side:T.DoubleSide,uniforms:{...de_.uniforms,temMapa:{value:0},temPele:{value:0},mascara:{value:new T.Vector4()},gorro:{value:0},troca:{value:0},boca:{value:new T.Vector3(0,-9,0)}}});mat.onBeforeCompile=de_.onBeforeCompile;mat.customProgramCacheKey=()=>'extras:'+(de_.customProgramCacheKey?.()??'')
  const o=new T.SkinnedMesh(G,mat);o.name='Extras';o.userData.extra=true;o.frustumCulled=false;o.castShadow=malha.castShadow;o.bind(malha.skeleton,malha.bindMatrix);o.layers.mask=malha.layers.mask;malha.parent.add(o);o.position.copy(malha.position);o.quaternion.copy(malha.quaternion);o.scale.copy(malha.scale)
  return {malha:o,de:malha,geo:g,solta(){o.removeFromParent();G.dispose();mat.dispose()}}
}
