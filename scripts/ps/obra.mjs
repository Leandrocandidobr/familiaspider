// How a map of President Strike is put up: a ground carved into yards, rooms
// and doorways, and what stands on it. The maps are in mapas/; assa.mjs turns
// one into what the game loads. Metres; x to the east, z to the south, y up.
//
//   const o=obra({nome,x,z,alto})        x by z metres, blocks `alto` high
//   o.area(nome,x0,z0,x1,z1,{piso,teto,chao,parede,...})   an opening in them
//   o.quadra(x0,z0,x1,z1,{alto,telhado}) how high the blocks are there
//   o.caixa(x0,y0,z0,x1,y1,z1,mats,{...}) a box that stops whoever walks and shots
//   o.livre(cx,cy,cz,w,h,d,mat,{yaw,...}) a small one, turned, only to be seen
//   o.rampa, o.escada, o.tubo, o.faces    slopes, steps, round things, any faces
//   o.placa(cx,cy,cz,yaw,w,h,{...})      a sign, painted by the game
//   o.luz(...)                           a lamp
// A material is a texture of texturas.py, with a tint: 'reboco#e8c9a0'.
export const G=.5
const {round,floor,ceil,min,max,abs,sin,cos,PI,hypot}=Math

export function obra({nome,titulo,x:LX,z:LZ,alto:ALTO=6.5,chao='terra',parede='reboco',telhado='telha',fundo=-4}){
  const NX=round(LX/G),NZ=round(LZ/G),areas=[],cel=new Int16Array(NX*NZ).fill(-1),topo=new Float32Array(NX*NZ).fill(ALTO),teleh=new Array(NX*NZ).fill(telhado)
  const caixas=[],rampas=[],soltas=[],placas=[],luzes=[],nasce={ataque:[],defesa:[]},bombas={},nomes=[]
  const celas=(x0,z0,x1,z1,f)=>{for(let j=max(0,round(z0/G));j<min(NZ,round(z1/G));j++)for(let i=max(0,round(x0/G));i<min(NX,round(x1/G));i++)f(j*NX+i,i,j)}
  const o={nome,titulo,LX,LZ,NX,NZ,ALTO,fundo,areas,cel,topo,teleh,caixas,rampas,soltas,placas,luzes,nasce,bombas,nomes,
    area(nome,x0,z0,x1,z1,m={}){const a={nome,x0,z0,x1,z1,piso:0,teto:null,chao,parede,forro:'forro',...m};areas.push(a);celas(x0,z0,x1,z1,k=>{cel[k]=areas.length-1});if(m.diz!==null)nomes.push({nome:m.diz??nome,x0,z0,x1,z1,y:a.piso});return a},
    quadra(x0,z0,x1,z1,{alto=ALTO,telhado:t=telhado}={}){celas(x0,z0,x1,z1,k=>{topo[k]=alto;teleh[k]=t})},
    caixa(x0,y0,z0,x1,y1,z1,mats='caixote',{ver=true,col=true,uv='mundo',baixo=false,tiro=true,luz=null}={}){caixas.push({a:[min(x0,x1),min(y0,y1),min(z0,z1)],b:[max(x0,x1),max(y0,y1),max(z0,z1)],mats:typeof mats==='string'?{todos:mats}:mats,ver,col,uv,baixo,tiro,luz});return o},
    // A slope: from `y0` up to `y1` towards `para` (n s l o).
    rampa(x0,z0,x1,z1,y0,y1,para,mats='laje',{ver=true}={}){rampas.push({x0,z0,x1,z1,y0,y1,para,mats:typeof mats==='string'?{todos:mats}:mats,ver});return o},
    escada(x0,z0,x1,z1,y0,y1,para,mat='concreto',passo=.2){
      o.rampa(x0,z0,x1,z1,y0,y1,para,mat,{ver:false});const n=max(2,round((y1-y0)/passo)),ns=para==='n'||para==='s'
      for(let i=0;i<n;i++){const a=i/n,b=1,h=y0+(y1-y0)*(i+1)/n,p0=y0+(y1-y0)*i/n;let X0=x0,X1=x1,Z0=z0,Z1=z1
        if(para==='l')X0=x0+(x1-x0)*a;if(para==='o')X1=x1-(x1-x0)*a;if(para==='s')Z0=z0+(z1-z0)*a;if(para==='n')Z1=z1-(z1-z0)*a
        void b;void ns;o.caixa(X0,p0-(i?0:.0),Z0,X1,h,Z1,mat,{col:false})}
      return o},
    // Triangles to be seen: P [[x,y,z]…], F [[a,b,c,(d)]…] with a texture place per corner, or none.
    faces(P,F,mat,{uv=null,liso=false,duplo=false,luz=null}={}){soltas.push({P,F,mat,uv,liso,duplo,luz});return o},
    livre(cx,cy,cz,w,h,d,mat,{yaw=0,incl=0,rola=0,k=null,luz=null}={}){
      const c=cos(yaw),s=sin(yaw),ci=cos(incl),si=sin(incl),cr=cos(rola),sr=sin(rola),P=[],F=[],T=[]
      const p=(x,y,z)=>{let X=x*cr-y*sr,Y=x*sr+y*cr,Z=z;const Y2=Y*ci-Z*si,Z2=Y*si+Z*ci;return [cx+X*c+Z2*s,cy+Y2,cz-X*s+Z2*c]}
      const q=(a,b,c2,d2,u,v)=>{const n=P.length;P.push(a,b,c2,d2);F.push([n,n+1,n+2,n+3]);const U=k?1:u,V=k?1:v;T.push([[0,V],[U,V],[U,0],[0,0]])}
      const X=w/2,Y=h/2,Z=d/2
      q(p(-X,-Y,Z),p(X,-Y,Z),p(X,Y,Z),p(-X,Y,Z),w,h);q(p(X,-Y,-Z),p(-X,-Y,-Z),p(-X,Y,-Z),p(X,Y,-Z),w,h);q(p(X,-Y,Z),p(X,-Y,-Z),p(X,Y,-Z),p(X,Y,Z),d,h);q(p(-X,-Y,-Z),p(-X,-Y,Z),p(-X,Y,Z),p(-X,Y,-Z),d,h);q(p(-X,Y,Z),p(X,Y,Z),p(X,Y,-Z),p(-X,Y,-Z),w,d);q(p(-X,-Y,-Z),p(X,-Y,-Z),p(X,-Y,Z),p(-X,-Y,Z),w,d)
      return o.faces(P,F,mat,{uv:T,liso:!!k,luz})},
    // Something round between two points; r1 its other end; `tampa`: closed.
    tubo(a,b,r,mat,{n=8,r1=r,tampa=true,k=null,luz=null,volta=2}={}){
      const d=b.map((v,i)=>v-a[i]),l=hypot(...d),e=d.map(v=>v/l),u=abs(e[1])>.9?[1,0,0]:[0,1,0],cr=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],nz=p=>{const m=hypot(...p);return p.map(v=>v/m)},A=nz(cr(u,e)),B=cr(e,A),P=[],F=[],T=[]
      // A long one in lengths, so that its light changes along it.
      const g=max(1,round(l/1.1)),L=g+1;for(let i=0;i<=n;i++){const t=2*PI*i/n,c=cos(t),s=sin(t);for(let e=0;e<=g;e++){const q=e/g,R=r+(r1-r)*q;P.push(a.map((v,j)=>v+d[j]*q+(A[j]*c+B[j]*s)*R))}}
      const per=2*PI*max(r,r1);for(let i=0;i<n;i++)for(let e=0;e<g;e++){F.push([L*i+e,L*(i+1)+e,L*(i+1)+e+1,L*i+e+1]);const U=k?volta/n:per/n,V=k?1:l,v0=V*(1-e/g),v1=V*(1-(e+1)/g);T.push([[i*U,v0],[(i+1)*U,v0],[(i+1)*U,v1],[i*U,v1]])}
      if(tampa)for(const [q,R,m] of [[a,r,0],[b,r1,1]])if(R>.01){const c0=P.length;P.push(q);for(let i=0;i<n;i++){const x=L*i+m*g,y=L*(i+1)+m*g;F.push(m?[c0,x,y]:[c0,y,x]);const uv=j=>{const t=2*PI*j/n;return [.5+R*cos(t)*(k?.5/R:1),.5+R*sin(t)*(k?.5/R:1)]};T.push(m?[[.5,.5],uv(i),uv(i+1)]:[[.5,.5],uv(i+1),uv(i)])}}
      return o.faces(P,F,mat,{uv:T,liso:!!k,luz})},
    bola(cx,cy,cz,rx,ry,rz,mat,{n=10,m=6,de=0}={}){const P=[],F=[],T=[];for(let j=0;j<=m;j++){const f=de+(PI-de)*j/m;for(let i=0;i<=n;i++){const t=2*PI*i/n;P.push([cx+rx*sin(f)*sin(t),cy+ry*cos(f),cz+rz*sin(f)*cos(t)])}}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;F.push([a+n+1,a+n+2,a+1,a]);T.push([[i/n*2,(j+1)/m],[(i+1)/n*2,(j+1)/m],[(i+1)/n*2,j/m],[i/n*2,j/m]])}return o.faces(P,F,mat,{uv:T})},
    // A sign facing yaw (0: south). `desenho`: what the game paints on it (src/ps/placas.js).
    placa(cx,cy,cz,yaw,w,h,desenho,{verso=false,luz=null}={}){placas.push({c:[cx,cy,cz],yaw,w,h,desenho,verso,luz});return o},
    // A lamp under a ceiling: `w` by `d` metres of light, shining down; `mostra`: how bright it is to look at.
    luz(cx,cy,cz,w,d,cor=[1,.96,.88],forca=9,{caixa=true,mostra=3}={}){luzes.push({c:[cx,cy,cz],w,d,cor,forca,mostra});if(caixa)o.livre(cx,cy+.05,cz,w+.1,.08,d+.1,'metal');return o},
    ataque(...l){nasce.ataque.push(...l);return o},defesa(...l){nasce.defesa.push(...l);return o},
    bomba(q,x0,z0,x1,z1,y=0){bombas[q]={x0,z0,x1,z1,y};return o},

    // --- Things that many maps have --------------------------------------------------
    // What says from afar where a bomb goes: a red box with its letter on every
    // side, on a post out of doors, hung from a ceiling (`teto`) within.
    marco(q,x,z,{y=0,h=3.1,s=.5,teto=null,poste=true}={}){
      const b=teto==null?y+h:teto-.22-2*s;if(teto!=null)for(const d of [-.6,.6])o.tubo([x+d*s,b+2*s,z],[x+d*s,teto,z],.018,'metal',{n:5});else if(poste){o.tubo([x,y,z],[x,b,z],.06,'metal#e8e4da',{n:8});o.caixa(x-.08,y,z-.08,x+.08,b,z+.08,'metal',{ver:false})}
      o.caixa(x-s,b,z-s,x+s,b+2*s,z+s,'neutro#c8301f',{col:false});for(const [i,k,g] of [[0,1,0],[1,0,PI/2],[0,-1,PI],[-1,0,-PI/2]])o.placa(x+i*(s+.004),b+s,z+k*(s+.004),g,1.86*s,1.86*s,{t:q,f:'#fff6e2',c:'#d8261a',grande:1});return o},
    caixote(x,z,s=1.2,y=0,{mat='caixote',tint=''}={}){return o.caixa(x-s/2,y,z-s/2,x+s/2,y+s,z+s/2,mat+tint,{uv:'caixa'})},
    tambor(x,z,y=0,cor='#3f6f8f',{r=.3,h=.9}={}){o.tubo([x,y,z],[x,y+h,z],r,'metal'+cor,{n:12});for(const q of [.3,.6])o.tubo([x,y+h*q-.02,z],[x,y+h*q+.02,z],r*1.05,'metal'+cor,{n:12,tampa:false});return o.caixa(x-r*.86,y,z-r*.86,x+r*.86,y+h,z+r*.86,'metal',{ver:false})},
    // The tread stands out from the sides of the tyre, or a pile of them is only a black drum.
    pneus(x,z,n=3,y=0){for(let i=0;i<n;i++){const q=x+.03*sin(i*3),b=y+i*.22;o.tubo([q,b,z],[q,b+.215,z],.29,'neutro#202024',{n:12});o.tubo([q,b+.035,z],[q,b+.18,z],.345,'neutro#54545c',{n:12});if(i===n-1)o.tubo([q,b+.215,z],[q,b+.219,z],.17,'neutro#8d8d92',{n:12})}return o.caixa(x-.3,y,z-.3,x+.3,y+.22*n,z+.3,'metal',{ver:false})},
    // A window or a door upon a wall: `lado` n s l o is where it looks to.
    vao(x,z,lado,w,h,y,mat,{fundo=.08,moldura='reboco#f4efe2',peitoril=true}={}){
      const e=lado==='l'||lado==='o',s=lado==='l'||lado==='s'?1:-1,B=(a,b,y0,y1,f,m,uv)=>e?o.caixa(x,y0,z+a,x+s*f,y1,z+b,m,{col:false,uv}):o.caixa(x+a,y0,z,x+b,y1,z+s*f,m,{col:false,uv}),q=.10
      B(-w/2,w/2,y,y+h,fundo*.4,mat,'caixa');if(moldura){B(-w/2-q,-w/2,y-(peitoril?0:0),y+h+q,fundo,moldura);B(w/2,w/2+q,y,y+h+q,fundo,moldura);B(-w/2,w/2,y+h,y+h+q,fundo,moldura);if(peitoril)B(-w/2-q-.04,w/2+q+.04,y-q,y,fundo*2.2,moldura)}
      return o},
    // Eaves of roof tiles out of a wall, over it.
    beiral(x0,z0,x1,z1,lado,y,{fora=.75,cai=.32,mat='telha'}={}){
      const e=lado==='l'||lado==='o',s=lado==='l'||lado==='s'?1:-1,L=e?abs(z1-z0):abs(x1-x0),P=e?[[x0,y,z0],[x0,y,z1],[x0+s*fora,y-cai,z1],[x0+s*fora,y-cai,z0]]:[[x0,y,z0],[x1,y,z0],[x1,y-cai,z0+s*fora],[x0,y-cai,z0+s*fora]],D=P.map(([a,b,c])=>[a,b-.09,c]),T=[[0,0],[L,0],[L,fora],[0,fora]],vira=(e?s<0:s>0)?[0,3,2,1]:[0,1,2,3]
      const ord=F=>F;void ord;o.faces([...P,...D],[vira,[...vira].reverse().map(i=>i+4),[3,2,6,7],[2,1,5,6],[0,3,7,4]],mat,{uv:[vira.map(i=>T[i]),[...vira].reverse().map(i=>T[i]),[[0,0],[L,0],[L,.1],[0,.1]],[[0,0],[fora,0],[fora,.1],[0,.1]],[[0,0],[fora,0],[fora,.1],[0,.1]]],duplo:true});return o},
    toldo(x0,z0,x1,z1,lado,y,cor='#d8433a',{fora=1.4,cai=.45}={}){
      const e=lado==='l'||lado==='o',s=lado==='l'||lado==='s'?1:-1,L=e?z1-z0:x1-x0,n=max(2,round(abs(L)/.5))
      for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,c=i%2?'#f4efe2':cor,q=(t,f,dy)=>e?[x0+s*f,y+dy,z0+(z1-z0)*t]:[x0+(x1-x0)*t,y+dy,z0+s*f];o.faces([q(a,0,0),q(b,0,0),q(b,fora,-cai),q(a,fora,-cai),q(b,fora,-cai-.22),q(a,fora,-cai-.22)],[[0,1,2,3],[3,2,4,5]],'lona'+c,{duplo:true})}
      return o},
    fio(a,b,cai=.6,r=.018,cor='#1a1a1c'){const n=8;let p=a;for(let i=1;i<=n;i++){const t=i/n,q=a.map((v,j)=>v+(b[j]-v)*t);q[1]-=cai*4*t*(1-t);o.tubo(p,q,r,'neutro'+cor,{n:3,tampa:false});p=q}return o},
    poste(x,z,h=6.5,y=0,{braco=null}={}){o.tubo([x,y,z],[x,y+h,z],.13,'concreto',{n:8,r1:.09});o.caixa(x-.12,y,z-.12,x+.12,y+h,z+.12,'concreto',{ver:false});o.livre(x,y+h-.5,z,1.5,.1,.1,'madeira',{yaw:braco??0});for(const q of [-.6,0,.6])o.tubo([x+q*cos(braco??0),y+h-.45,z-q*sin(braco??0)],[x+q*cos(braco??0),y+h-.28,z-q*sin(braco??0)],.05,'neutro#d9d4c8',{n:6});return o},
    // A palm with its crown of leaves.
    palmeira(x,z,h=6,y=0,{folhas=9,r=2.3}={}){
      const X=t=>x+.35*sin(t*1.3)*t,n=6;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;o.tubo([X(a),y+h*a,z],[X(b),y+h*b,z],.17-.06*a,'madeira#b39a78',{n:7,r1:.17-.06*b,tampa:false})}
      const cx=X(1),cy=y+h;for(let i=0;i<folhas;i++){const t=2*PI*i/folhas+.3,c=cos(t),s=sin(t),k=i%2?.85:1.1,m=5,P=[],F=[];for(let j=0;j<=m;j++){const q=j/m,d=r*k*q,yy=cy+.55*sin(q*2.4)*k-.95*q*q*k,w=.34*sin(PI*min(1,.12+q*.95));P.push([cx+c*d-s*w,yy-.10*w,z+s*d+c*w],[cx+c*d,yy+.06,z+s*d],[cx+c*d+s*w,yy-.10*w,z+s*d-c*w])}for(let j=0;j<m;j++){const a=3*j;F.push([a,a+3,a+4,a+1],[a+1,a+4,a+5,a+2])}o.faces(P,F,'grama#9fd07a',{duplo:true})}
      return o.caixa(x-.16,y,z-.16,x+.16,y+h*.5,z+.16,'madeira',{ver:false})}
  }
  return o
}
