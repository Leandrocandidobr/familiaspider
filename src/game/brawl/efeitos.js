// What a blow leaves on the air: a ribbon behind the fist or the foot that
// cuts it, rays where a great one lands, and little stars thrown from there.
// All of it a handful of triangles, drawn only while there is any.
import * as T from 'three'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{min,max,random,PI}=Math,N=24,MAIS=4

const FITA=`varying vec2 q;varying vec3 c1,c2;attribute vec2 onde;attribute vec3 cor,luz;void main(){q=onde;c1=cor;c2=luz;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`
const FITA_F=`varying vec2 q;varying vec3 c1,c2;void main(){
  // q.x: from the body out to the tip; q.y: how long ago, 0 now, 1 gone.
  float v=1.-q.y,corpo=smoothstep(.0,.42,q.x)*smoothstep(0.,.55,v),fio=smoothstep(.62,.84,q.x),tinta=smoothstep(.93,.97,q.x);if(corpo<.03)discard;
  vec3 c=mix(c1*(.70+.5*q.x),c2*1.3,clamp(fio*(.35+.75*v)+.25*v*v,0.,1.));c=mix(c,c1*.16,tinta*.9);
  gl_FragColor=vec4(c,corpo*mix(.50+.42*fio,.95,tinta));}`
const RAIO=`varying vec2 q;varying vec3 k,c;attribute vec3 sorte;void main(){q=uv*2.-1.;k=sorte;c=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`
// Spikes that fly out from where it lands. k: how far on it is, a seed, how strong.
const RAIO_F=`varying vec2 q;varying vec3 k,c;float h(float n){return fract(sin(n*127.1)*43758.5453);}void main(){
  float r=length(q),n=15.,w=(atan(q.y,q.x)/6.28318+.5)*n+k.y*7.,i=mod(floor(w),n),s=h(i+k.y*91.),z=h(i*3.1+k.y*17.),f=abs(fract(w)-.5-.24*(z-.5))*2.;
  float sai=1.-pow(1.-min(1.,k.x*1.35),3.),ate=(.52+.48*z)*sai,de=mix(.10,.86,smoothstep(.15,1.,k.x))*ate,m=(r-de)/max(.001,ate-de);if(m<0.||m>1.)discard;
  float larg=(.34+.30*s)*(1.-m)*smoothstep(0.,.16,m+.05)*.42/max(.25,r),b=larg-f;if(b<0.)discard;
  gl_FragColor=vec4(mix(c*.14,mix(c*1.15,vec3(1.45,1.35,1.12),smoothstep(.34,.52,b/max(.001,larg)-m*.55)),step(.055/max(.25,r)*.5,b)),1.);}`
// The sweep of a blow of theirs: a crescent drawn from one end to the other, and gone.
const ARCO=`varying vec2 q;varying vec3 k,c;attribute vec3 sorte;attribute vec2 onde;void main(){q=onde;k=sorte;c=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`
const ARCO_F=`varying vec2 q;varying vec3 k,c;void main(){
  // q.x: along the sweep; q.y: from the inside out. Thin at both ends.
  float frente=k.x*1.9,atras=frente-q.x;if(atras<0.||atras>.95)discard;
  float v=1.-atras/.95,larg=.10+.90*pow(sin(3.14159*clamp(q.x,.0,1.)),.75)*(.35+.65*v),y=(q.y-(1.-larg))/larg;if(y<0.)discard;
  float tinta=max(step(.94,y),step(y,.05)*step(.25,v)),fio=smoothstep(.55,.92,y);
  vec3 cor=mix(mix(c*.80,c*1.2,y),vec3(1.4,1.32,1.15),fio*(.25+.7*v));cor=mix(cor,c*.12,tinta*.92);
  gl_FragColor=vec4(cor,min(1.,mix(.45,1.,fio+tinta)*smoothstep(0.,.35,v)*(1.-smoothstep(.72,1.,k.x))));}`
function lua(){
  const g=new T.BufferGeometry(),p=[],o=[],i=[],M=22;for(let k=0;k<=M;k++){const u=k/M,w=(u-.5)*2.7;for(const r of [0,.5,1]){const R=.38+.62*r;p.push(Math.sin(w)*R,.10*(1-r)*(1-r),Math.cos(w)*R);o.push(u,r)}}
  for(let k=0;k<M;k++)for(const j of [0,1]){const a=3*k+j;i.push(a,a+1,a+3,a+1,a+4,a+3)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('onde',new T.Float32BufferAttribute(o,2));g.setIndex(i);return g
}
function estrela(){
  const g=new T.BufferGeometry(),p=[],i=[];p.push(0,0,.10,0,0,-.10);for(let k=0;k<10;k++){const w=k*PI/5,r=k%2?.44:1;p.push(Math.sin(w)*r,Math.cos(w)*r,0)}for(let k=0;k<10;k++){const a=2+k,b=2+(k+1)%10;i.push(0,b,a,1,a,b)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);return g
}
export function efeitos(ctx,{pouco=false}={}){
  // --- The ribbons: at most four at once, one to each limb ---------------------------------------
  const pos=new Float32Array(MAIS*N*2*3),onde=new Float32Array(MAIS*N*2*2),cor=new Float32Array(MAIS*N*2*3),luz=new Float32Array(MAIS*N*2*3),ix=[]
  for(let k=0;k<MAIS;k++)for(let i=0;i<N-1;i++){const a=(k*N+i)*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new T.BufferGeometry(),A=(n,v,k)=>{const a=new T.BufferAttribute(v,k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a},aP=A('position',pos,3),aO=A('onde',onde,2),aC=A('cor',cor,3),aL=A('luz',luz,3);g.setIndex(ix)
  const fita=new T.Mesh(g,new T.ShaderMaterial({name:'Rastro',transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:FITA,fragmentShader:FITA_F}));fita.frustumCulled=false;fita.visible=false;fita.renderOrder=4;ctx.scene.add(fita)
  const tiras=Array.from({length:MAIS},()=>({l:[],cor:new T.Color(1,1,1),luz:new T.Color(1,1,1)})),DURA=.24,c1=new T.Color(),pa=V(),pb=V()
  // One more bit of the way of a limb: its tip, and a point nearer the body.
  function corta(i,ponta,raiz,cor_,luz_){const t=tiras[i];if(!t)return;const u=t.l[0];if(u&&u.a.distanceToSquared(ponta)>9)t.l.length=0;t.cor.setHex(cor_,T.LinearSRGBColorSpace);t.luz.setHex(luz_,T.LinearSRGBColorSpace);t.l.unshift({a:ponta.clone(),b:raiz.clone(),t:0});if(t.l.length>40)t.l.length=40}
  // Where it was so far back along the way (0 now), rounded between one frame and the next.
  const liso=(L,k,w,x)=>{const i=min(L.length-2,Math.floor(w)),f=w-i,p0=L[max(0,i-1)][k],p1=L[i][k],p2=L[i+1][k],p3=L[min(L.length-1,i+2)][k],f2=f*f,f3=f2*f;for(const e of ['x','y','z'])x[e]=.5*(2*p1[e]+(p2[e]-p0[e])*f+(2*p0[e]-5*p1[e]+4*p2[e]-p3[e])*f2+(3*p1[e]-p0[e]-3*p2[e]+p3[e])*f3);return x}
  // --- The rays, and the stars -----------------------------------------------------------------------
  const RM=5,raios=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Raios',transparent:true,depthWrite:false,depthTest:false,vertexShader:RAIO,fragmentShader:RAIO_F}),RM),sorte=new T.InstancedBufferAttribute(new Float32Array(RM*3),3);raios.geometry.setAttribute('sorte',sorte);raios.setColorAt(0,c1);raios.frustumCulled=false;raios.count=0;raios.visible=false;raios.renderOrder=6;ctx.scene.add(raios)
  const EM=pouco?14:44,estrelas=new T.InstancedMesh(estrela(),new T.MeshBasicMaterial({toneMapped:false}),EM);estrelas.setColorAt(0,c1);estrelas.frustumCulled=false;estrelas.count=0;estrelas.visible=false;ctx.scene.add(estrelas)
  // --- The sweeps -------------------------------------------------------------------------------------
  const AM=8,arcos=new T.InstancedMesh(lua(),new T.ShaderMaterial({name:'Arcos',transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:ARCO,fragmentShader:ARCO_F}),AM),sorteA=new T.InstancedBufferAttribute(new Float32Array(AM*3),3);arcos.geometry.setAttribute('sorte',sorteA);arcos.setColorAt(0,c1);arcos.frustumCulled=false;arcos.count=0;arcos.visible=false;arcos.renderOrder=4;ctx.scene.add(arcos)
  const L_=[],e0=new T.Euler(0,0,0,'YXZ')
  // `tomba`: leaning to one side (a quarter turn is straight down); `lado`: from which side it comes; `espera`: a moment later.
  const arco=(at,yaw,tam,{tomba=0,lado=1,cor=0xff5a3a,dura=.30,espera=0,inclina=0}={})=>{L_.push({p:at.clone(),yaw,tam,tomba,lado,cor,dura,t:-espera,inclina});if(L_.length>AM)L_.shift()}
  const R=[],E=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=V(),p=V()
  const raia=(at,cor_,tam=1.4,dura=.26)=>{R.push({p:at.clone(),cor:cor_,tam,t:0,dura,k:random()});if(R.length>RM)R.shift()}
  function solta(at,dir,cor_,n=8,forca=1){for(let i=0;i<(pouco?n/2:n);i++){const v=V(random()-.5,random()*.9+.1,random()-.5).normalize().multiplyScalar((3+5*random())*forca);if(dir)v.addScaledVector(dir,3.4*forca);E.push({p:at.clone(),v,t:0,dura:.5+.4*random(),r:(.055+.06*random())*(.8+.3*forca),w:random()*6,g:(random()-.5)*16,cor:i%3?cor_:0xfff3c0})}if(E.length>EM)E.splice(0,E.length-EM)}
  // (The spikes do not wait while the blow holds still: they are what is looked at.)
  function desenha(dt,camera,ja=dt){
    let algo=false;for(const [k,t] of tiras.entries()){
      for(const o of t.l)o.t+=dt;while(t.l.length&&t.l.at(-1).t>DURA)t.l.pop();const L=t.l,n=L.length;if(n>1)algo=true
      for(let i=0;i<N;i++){const at=(k*N+i)*2;let v=1;if(n>1){const w=i/(N-1)*(n-1);v=min(1,(L[Math.floor(w)].t+(w%1)*((L[min(n-1,Math.floor(w)+1)].t)-L[Math.floor(w)].t))/min(DURA,L[n-1].t+.02));liso(L,'a',w,pa);liso(L,'b',w,pb).lerp(pa,.80*v)}
        for(const [j,x,w] of [[at,pb,0],[at+1,pa,1]]){if(n>1){pos[3*j]=x.x;pos[3*j+1]=x.y;pos[3*j+2]=x.z}else pos[3*j]=pos[3*j+1]=pos[3*j+2]=0;onde[2*j]=w;onde[2*j+1]=v;cor[3*j]=t.cor.r;cor[3*j+1]=t.cor.g;cor[3*j+2]=t.cor.b;luz[3*j]=t.luz.r;luz[3*j+1]=t.luz.g;luz[3*j+2]=t.luz.b}}
    }
    fita.visible=algo;if(algo)aP.needsUpdate=aO.needsUpdate=aC.needsUpdate=aL.needsUpdate=true
    for(let i=R.length-1;i>=0;i--)if((R[i].t+=ja)>R[i].dura)R.splice(i,1);raios.count=R.length;raios.visible=R.length>0
    if(R.length){R.forEach((o,i)=>{const L=max(.5,o.p.distanceTo(camera.position)-1);raios.setMatrixAt(i,m.compose(o.p,camera.quaternion,s.setScalar(min(o.tam,L*.55))));sorte.setXYZ(i,o.t/o.dura,o.k,1);raios.setColorAt(i,c1.setHex(o.cor,T.LinearSRGBColorSpace))});raios.instanceMatrix.needsUpdate=raios.instanceColor.needsUpdate=sorte.needsUpdate=true}
    for(let i=E.length-1;i>=0;i--){const o=E[i];if((o.t+=dt)>o.dura){E.splice(i,1);continue}o.v.y-=15*dt;o.v.multiplyScalar(1-1.6*dt);o.p.addScaledVector(o.v,dt)}estrelas.count=E.length;estrelas.visible=E.length>0
    if(E.length){E.forEach((o,i)=>{const k=1-(o.t/o.dura)**3;estrelas.setMatrixAt(i,m.compose(o.p,q.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(e.set(0,.7*Math.sin(o.w+o.t*o.g*.5),o.w+o.t*o.g))),s.setScalar(o.r*k*(1+.35*Math.sin(min(1,o.t*9)*PI)))));estrelas.setColorAt(i,c1.setHex(o.cor,T.LinearSRGBColorSpace))});estrelas.instanceMatrix.needsUpdate=estrelas.instanceColor.needsUpdate=true}
    for(let i=L_.length-1;i>=0;i--)if((L_[i].t+=dt)>L_[i].dura)L_.splice(i,1);let na=0
    for(const o of L_){if(o.t<0)continue;arcos.setMatrixAt(na,m.compose(o.p,q.setFromEuler(e0.set(o.inclina,o.yaw,o.tomba*o.lado)),s.set(o.tam*o.lado,o.tam,o.tam)));sorteA.setXYZ(na,o.t/o.dura,0,0);arcos.setColorAt(na++,c1.setHex(o.cor,T.LinearSRGBColorSpace))}
    arcos.count=na;arcos.visible=na>0;if(na)arcos.instanceMatrix.needsUpdate=arcos.instanceColor.needsUpdate=sorteA.needsUpdate=true
    void p
  }
  function limpa(){for(const t of tiras)t.l.length=0;R.length=E.length=L_.length=0;fita.visible=raios.visible=estrelas.visible=arcos.visible=false}
  return {corta,raia,solta,arco,desenha,limpa,fora(){for(const o of [fita,raios,estrelas,arcos]){o.removeFromParent();o.geometry.dispose();o.material.dispose()}}}
}
