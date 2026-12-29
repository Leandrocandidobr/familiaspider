// Bakes a map of President Strike: puts it up (obra.mjs), cuts away what
// nobody sees, works out its light (luz.c) and writes what the game loads.
//   node scripts/ps/assa.mjs poeira [raios=256] [D=6]
// art/ps/<mapa>.bin: int32 n; JSON of n bytes; the arrays it tells of, each at a multiple of 4.
// art/ps/<mapa>-luz.webp: the lightmap, square root of the light over ESCALA.
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,statSync,writeFileSync,mkdirSync} from 'node:fs'
import {G} from './obra.mjs'
const [,,qual,RAIOS='256',DENS='6']=process.argv,{min,max,abs,ceil,floor,round,hypot,sqrt,sin,cos}=Math,TMP='/tmp/ps';mkdirSync(TMP,{recursive:true})
export const ESCALA=3
const o=(await import('./mapas/'+qual+'.mjs')).default()
const T=JSON.parse(readFileSync('art/ps/texturas.json')),ALTURA={guarda:1.8,fruta:1.3,terra:3,brita:3,reboco:3,barrado:3,tijolo:1.7,concreto:3,laje:2.4,asfalto:3,calcada:2.2,madeira:1.6,caixote:1.2,portao:2.6,telha:2,zinco:2,enrola:2,azulejo:1.4,ladrilho:1.6,granilite:2,forro:2.4,divisoria:1.25,janela:1.3,lona:2,metal:2,papelao:1,cobogo:1.4,grama:3,granito:2,porta:2.1,arquivo:1.8,mercadoria:1.8,roupa:1.8,neutro:2,piso_onibus:1,agua:3,cartaz:2.4}
const linear=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2),mat=m=>{const [n,c]=m.split('#'),k=T.nomes.indexOf(n);if(k<0)throw Error('Textura: '+m);const t=c?linear('#'+c):[1,1,1];return {k,t,esc:ALTURA[n],alb:T.media[n].map((v,i)=>min(.86,v*t[i]))}}
const DIAS={sol:[.55,.78,.32],solCor:[3.1,2.6,1.95],raio:.012,ceu:[.42,.60,.95],horizonte:[.95,.92,.84],chao:[.35,.24,.16],nevoa:'#e6c9a4',neblina:[.0,.006],exposicao:1,...o.dia}

// --- What there is to see, as four-cornered faces ------------------------------------
// face: {p:[4 points, counter-clockwise from outside], uv:[4], m, w, h}: with a place in the lightmap
const faces=[],INF=1e6,{NX,NZ,cel,topo,areas,teleh}=o
const area=k=>k<0?null:areas[cel[k]]??null
function abertos(k){// open stretches of a column of the ground
  if(k<0)return []
  const a=area(k);if(!a)return [[topo[k],INF]];if(a.teto==null)return [[a.piso,INF]];return [[a.piso,a.teto],[topo[k],INF]]
}
const menos=(A,B)=>{let r=A;for(const [c,d] of B)r=r.flatMap(([a,b])=>d<=a||c>=b?[[a,b]]:[...(c>a?[[a,c]]:[]),...(d<b?[[d,b]]:[])]);return r}
const CEU=max(...topo)+.01
const quad=(p,uv,m,extra={})=>faces.push({p,uv,m,...extra})
// Upright faces between one cell and the next, run together along the wall.
function paredes(){
  for(const eixo of ['x','z']){
    const n=eixo==='x'?NX:NZ,L=eixo==='x'?NZ:NX,id=(i,j)=>eixo==='x'?(i<0||i>=NX?-1:j*NX+i):(i<0||i>=NZ?-1:i*NX+j)
    for(let i=0;i<=n;i++)for(const lado of [1,-1]){ // 1: seen from i, looking at i-1 (it faces +)
      const corridas=new Map()
      for(let j=0;j<=L;j++){
        const agora=new Set()
        if(j<L){
          const c=lado>0?id(i,j):id(i-1,j),d=lado>0?id(i-1,j):id(i,j)
          if(c>=0){
            const A=abertos(c),v=menos(A,d<0?[]:abertos(d)).map(([a,b])=>[a,min(b,CEU)]).filter(([a,b])=>b-a>.01),ar=area(c)
            for(const [a,b] of v){
              const quarto=ar&&a>=ar.piso-.001&&(ar.teto==null||b<=ar.teto+.001),faixas=quarto?(Array.isArray(ar.parede)?ar.parede:[{mat:ar.parede}]):[{mat:o.fora??'reboco'}],base=quarto?ar.piso:0
              let y=a
              for(const f of faixas){const ate=f.ate==null?b:min(b,base+f.ate);if(ate-y>.01){const ch=[y,ate,f.mat,quarto&&f.ate!=null?base:(f.base??base)].join('|');agora.add(ch);if(!corridas.has(ch))corridas.set(ch,j)}y=max(y,ate);if(y>=b)break}
            }
          }
        }
        for(const [ch,de] of [...corridas])if(!agora.has(ch)){
          corridas.delete(ch);const [y0,y1,m,base]=ch.split('|').map((v,q)=>q===2?v:+v),M=mat(m),c=i*G,a=de*G,b=j*G
          // seen from the + side, with the wall on the left hand: corners low-left, low-right, high-right, high-left
          const P=eixo==='x'?(lado>0?[[c,y0,b],[c,y0,a],[c,y1,a],[c,y1,b]]:[[c,y0,a],[c,y0,b],[c,y1,b],[c,y1,a]]):(lado>0?[[a,y0,c],[b,y0,c],[b,y1,c],[a,y1,c]]:[[b,y0,c],[a,y0,c],[a,y1,c],[b,y1,c]])
          quad(P,P.map(p=>[(eixo==='x'?(lado>0?-p[2]:p[2]):(lado>0?p[0]:-p[0]))/M.esc,(p[1]-base)/M.esc]),M)
        }
      }
    }
  }
}
// The same number over a stretch of cells, as few rectangles as come easily.
function retangulos(chave,f){
  const feito=new Uint8Array(NX*NZ)
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
    const k=j*NX+i,c=chave(k);if(feito[k]||c==null)continue
    let w=1;while(i+w<NX&&!feito[k+w]&&chave(k+w)===c)w++
    let h=1;fora:for(;j+h<NZ;h++)for(let q=0;q<w;q++)if(feito[k+h*NX+q]||chave(k+h*NX+q)!==c)break fora
    for(let a=0;a<h;a++)for(let b=0;b<w;b++)feito[k+a*NX+b]=1
    f(i*G,j*G,(i+w)*G,(j+h)*G,c,k)
  }
}
const chao=(x0,z0,x1,z1,y,m,cima=true)=>{const M=mat(m),P=cima?[[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0]]:[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];quad(P,P.map(p=>[p[0]/M.esc,-p[2]/M.esc]),M)}
paredes()
retangulos(k=>area(k)?cel[k]:null,(x0,z0,x1,z1,c)=>{const a=areas[c];chao(x0,z0,x1,z1,a.piso,a.chao);if(a.teto!=null)chao(x0,z0,x1,z1,a.teto,a.forro,false)})
const solidos=[] // collision: [x0,y0,z0,x1,y1,z1,material,stops shots]
const BASE=o.fundo
retangulos(k=>{const a=area(k);return a?cel[k]:null},(x0,z0,x1,z1,c)=>solidos.push([x0,BASE,z0,x1,areas[c].piso,z1,mat(areas[c].chao).k,1]))
retangulos(k=>{const a=area(k);return a&&a.teto!=null?a.teto+'|'+topo[k]+'|'+teleh[k]:null},(x0,z0,x1,z1,c)=>{const [t,h,te]=c.split('|');solidos.push([x0,+t,z0,x1,+h,z1,mat('reboco').k,1]);if(te!=='null')chao(x0,z0,x1,z1,+h,te)})
retangulos(k=>area(k)?null:topo[k]+'|'+teleh[k],(x0,z0,x1,z1,c)=>{const [h,te]=c.split('|');solidos.push([x0,BASE,z0,x1,+h,z1,mat('reboco').k,1]);if(te!=='null')chao(x0,z0,x1,z1,+h,te)})
const naTerra=(x,y,z)=>{const i=floor(x/G),j=floor(z/G);if(i<0||j<0||i>=NX||j>=NZ)return true;return !abertos(j*NX+i).some(([a,b])=>y>a+1e-4&&y<b-1e-4)}

// Boxes: each face less what another box upon it hides.
const tira=(R,[c0,c1,c2,c3])=>R.flatMap(([a0,a1,a2,a3])=>{const x0=max(a0,c0),y0=max(a1,c1),x1=min(a2,c2),y1=min(a3,c3);if(x1-x0<1e-4||y1-y0<1e-4)return [[a0,a1,a2,a3]];const r=[];if(y0>a1+1e-4)r.push([a0,a1,a2,y0]);if(y1<a3-1e-4)r.push([a0,y1,a2,a3]);if(x0>a0+1e-4)r.push([a0,y0,x0,y1]);if(x1<a2-1e-4)r.push([x1,y0,a2,y1]);return r})
const EIXOS=[[0,2,1],[1,0,2],[2,0,1]] // the axis across, then the two along (u, v)
o.caixas.forEach((c,ci)=>{
  if(c.col)solidos.push([...c.a,...c.b,mat(c.mats.todos??Object.values(c.mats)[0]).k,c.tiro?1:0])
  if(!c.ver)return
  for(const [e,u,v] of EIXOS)for(const s of [1,-1]){
    const nome=e===1?(s>0?'topo':'baixo'):e===0?(s>0?'l':'o'):(s>0?'s':'n'),m=c.mats[nome]??(e===1?c.mats.todos:c.mats.lado??c.mats.todos)??c.mats.todos;if(!m||m==='nada')continue
    const p=s>0?c.b[e]:c.a[e];let R=[[c.a[u],c.a[v],c.b[u],c.b[v]]]
    if(nome==='baixo'&&!c.baixo&&naTerra((c.a[0]+c.b[0])/2,p-.02,(c.a[2]+c.b[2])/2))continue
    o.caixas.forEach((d,di)=>{if(di===ci||!d.ver)return;const cobre=s>0?d.a[e]<=p+.001&&d.b[e]>p+.001:d.b[e]>=p-.001&&d.a[e]<p-.001,igual=di>ci&&abs((s>0?d.b[e]:d.a[e])-p)<.001;if(cobre||igual)R=tira(R,[d.a[u],d.a[v],d.b[u],d.b[v]])})
    const M=mat(m)
    for(const r of R){
      const q=(a,b)=>{const x=[0,0,0];x[e]=p;x[u]=a;x[v]=b;return x},f=(a,b)=>{const x=q(a,b);x[e]+=s*.02;return naTerra(...x)}
      if(f(r[0]+.02,r[1]+.02)&&f(r[2]-.02,r[3]-.02)&&f(r[0]+.02,r[3]-.02)&&f(r[2]-.02,r[1]+.02)&&f((r[0]+r[2])/2,(r[1]+r[3])/2))continue
      let P;if(e===1)P=s>0?[q(r[0],r[3]),q(r[2],r[3]),q(r[2],r[1]),q(r[0],r[1])]:[q(r[0],r[1]),q(r[2],r[1]),q(r[2],r[3]),q(r[0],r[3])];else if(e===0)P=s>0?[q(r[2],r[1]),q(r[0],r[1]),q(r[0],r[3]),q(r[2],r[3])]:[q(r[0],r[1]),q(r[2],r[1]),q(r[2],r[3]),q(r[0],r[3])];else P=s>0?[q(r[0],r[1]),q(r[2],r[1]),q(r[2],r[3]),q(r[0],r[3])]:[q(r[2],r[1]),q(r[0],r[1]),q(r[0],r[3]),q(r[2],r[3])]
      const W=c.b[u]-c.a[u],H=c.b[v]-c.a[v],uv=P.map(x=>{let a=x[u],b=x[v];if(c.uv==='caixa'){a=(a-c.a[u])/W;b=(b-c.a[v])/H;if(e===1)b=1-b;if((e===0&&s>0)||(e===2&&s<0))a=1-a;return [a,b]}if(e===1)return [a/M.esc,-b/M.esc];return [((e===0&&s>0)||(e===2&&s<0)?-a:a)/M.esc,(c.uv==='pe'?b-c.a[1]:b)/M.esc]})
      quad(P,uv,M)
    }
  }
})
// Slopes, with their two sides.
for(const r of o.rampas){
  const {x0,z0,x1,z1,y0,y1,para}=r,H=(x,z)=>{const t=para==='l'?(x-x0)/(x1-x0):para==='o'?(x1-x)/(x1-x0):para==='s'?(z-z0)/(z1-z0):(z1-z)/(z1-z0);return y0+(y1-y0)*t};if(!r.ver)continue
  const M=mat(r.mats.todos),p=(x,z)=>[x,H(x,z),z],P=[p(x0,z1),p(x1,z1),p(x1,z0),p(x0,z0)];quad(P,P.map(q=>[q[0]/M.esc,-q[2]/M.esc]),M)
  const L=mat(r.mats.lado??r.mats.todos),lado=(a,b)=>{const c=[a,b].map(([x,z])=>[x,y0,z]),d=[b,a].map(([x,z])=>[x,H(x,z),z]);if(hypot(d[0][1]-c[1][1])+hypot(d[1][1]-c[0][1])<.02)return;const F=[...c,...d];quad(F,F.map(q=>[(q[0]+q[2])/L.esc,q[1]/L.esc]),L)}
  if(para==='l'||para==='o'){lado([x0,z1],[x1,z1]);lado([x1,z0],[x0,z0])}else{lado([x1,z1],[x1,z0]);lado([x0,z0],[x0,z1])}
}

// --- What is lit at its corners: round and small things ---------------------------------
const soltos=[] // {p,n,uv,m} each a triangle of three corners
for(const s of o.soltas){
  const M=mat(s.mat),N=s.P.map(()=>[0,0,0]),nf=f=>{let x=0,y=0,z=0;for(let i=0;i<f.length;i++){const a=s.P[f[i]],b=s.P[f[(i+1)%f.length]];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])}const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]}
  const FN=s.F.map(nf);s.F.forEach((f,i)=>f.forEach(v=>{for(let k=0;k<3;k++)N[v][k]+=FN[i][k]}))
  // corners at one place on the seam of a round thing share their light
  const no=(v,i)=>{const n=N[v],l=hypot(...n)||1,m=n.map(x=>x/l);return m[0]*FN[i][0]+m[1]*FN[i][1]+m[2]*FN[i][2]>.35?m:FN[i]}
  s.F.forEach((f,i)=>{for(let k=1;k<f.length-1;k++)for(const vira of s.duplo?[0,1]:[0]){const c=vira?[0,k+1,k]:[0,k,k+1];soltos.push({p:c.map(q=>s.P[f[q]]),n:c.map(q=>{const n=no(f[q],i);return vira?n.map(x=>-x):n}),uv:c.map(q=>{if(s.uv){const u=s.uv[i][q];return s.liso?[u[0],1-u[1]]:[u[0]/M.esc,-u[1]/M.esc]}const a=s.P[f[q]],g=FN[i].map(abs);return g[1]>g[0]&&g[1]>g[2]?[a[0]/M.esc,-a[2]/M.esc]:g[0]>g[2]?[a[2]/M.esc,a[1]/M.esc]:[a[0]/M.esc,a[1]/M.esc]}),m:M,luz:s.luz})}})
}
const cartaz=o.placas.map(q=>{const c=cos(q.yaw),s=sin(q.yaw),p=(a,b)=>[q.c[0]+a*c,q.c[1]+b,q.c[2]-a*s];return {...q,p:[p(-q.w/2,-q.h/2),p(q.w/2,-q.h/2),p(q.w/2,q.h/2),p(-q.w/2,q.h/2)],n:[s,0,c]}})

// --- The light -----------------------------------------------------------------------------
const tri=[],poeTri=(p,alb,luz=[0,0,0])=>{tri.push(...p[0],...p[1],...p[2],...alb,...alb,...alb,...luz)}
for(const f of faces){poeTri([f.p[0],f.p[1],f.p[2]],f.m.alb);poeTri([f.p[0],f.p[2],f.p[3]],f.m.alb)}
for(const s of soltos)poeTri(s.p,s.luz?[.8,.8,.8]:s.m.alb)
for(const c of cartaz){poeTri([c.p[0],c.p[1],c.p[2]],[.5,.5,.5]);poeTri([c.p[0],c.p[2],c.p[3]],[.5,.5,.5])}
for(const l of o.luzes){const [x,y,z]=l.c,a=l.w/2,b=l.d/2,k=l.cor.map(v=>v*l.forca),P=[[x-a,y,z-b],[x+a,y,z-b],[x+a,y,z+b],[x-a,y,z+b]];poeTri([P[0],P[1],P[2]],[.8,.8,.8],k);poeTri([P[0],P[2],P[3]],[.8,.8,.8],k)}
const nt=tri.length/21,cena=new ArrayBuffer(4+64+tri.length*4);new Int32Array(cena,0,1)[0]=nt;new Float32Array(cena,4,16).set([...DIAS.sol,...DIAS.solCor,DIAS.raio,...DIAS.ceu,...DIAS.horizonte,...DIAS.chao]);new Float32Array(cena,68).set(tri);writeFileSync(TMP+'/cena.bin',Buffer.from(cena))
const seg=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);let D=+DENS,TAM=1024,ok=false
while(!ok){
  for(const f of faces){f.w=max(seg(f.p[0],f.p[1]),seg(f.p[3],f.p[2]));f.h=max(seg(f.p[0],f.p[3]),seg(f.p[1],f.p[2]));f.tw=min(TAM-4,max(2,ceil(f.w*D)+1));f.th=min(TAM-4,max(2,ceil(f.h*D)+1))}
  const ord=[...faces].sort((a,b)=>b.th-a.th||b.tw-a.tw);let x=0,y=0,linha=0;ok=true
  for(const f of ord){if(x+f.tw+2>TAM){x=0;y+=linha;linha=0}if(y+f.th+2>TAM){ok=false;break}f.x=x+1;f.y=y+1;x+=f.tw+2;linha=max(linha,f.th+2)}
  if(!ok)D*=.94
}
const pt=[];const mistura=(P,s,t)=>[0,1,2].map(k=>(P[0][k]*(1-s)+P[1][k]*s)*(1-t)+(P[3][k]*(1-s)+P[2][k]*s)*t)
const norma=P=>{const a=P[1].map((v,i)=>v-P[0][i]),b=P[3].map((v,i)=>v-P[0][i]),c=P[2].map((v,i)=>v-P[1][i]),e=hypot(...b)>.01?b:c,n=[a[1]*e[2]-a[2]*e[1],a[2]*e[0]-a[0]*e[2],a[0]*e[1]-a[1]*e[0]],l=hypot(...n)||1;return n.map(v=>v/l)}
for(const f of faces){f.n=norma(f.p);f.de=pt.length/6;const ds=min(.4,.02/max(.05,f.w)),dt=min(.4,.02/max(.05,f.h));for(let j=0;j<f.th;j++)for(let i=0;i<f.tw;i++)pt.push(...mistura(f.p,ds+(1-2*ds)*i/(f.tw-1),dt+(1-2*dt)*j/(f.th-1)),...f.n)}
const dSoltos=pt.length/6;for(const s of soltos)for(let k=0;k<3;k++){const c=s.p.reduce((a,q)=>a.map((v,i)=>v+q[i]/3),[0,0,0]);pt.push(...s.p[k].map((v,i)=>v+(c[i]-v)*.06+s.n[k][i]*.006),...s.n[k])}
const dPlacas=pt.length/6;for(const c of cartaz)for(let k=0;k<4;k++)pt.push(...c.p[k].map((v,i)=>v+(c.c[i]-v)*.08+c.n[i]*.01),...c.n)
const PX=ceil(o.LX),PZ=ceil(o.LZ),dSonda=pt.length/6,SN=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];for(let j=0;j<PZ;j++)for(let i=0;i<PX;i++){const k=min(NZ-1,floor((j+.5)/G))*NX+min(NX-1,floor((i+.5)/G)),a=area(k),y=(a?a.piso:0)+1.1;for(const n of SN)pt.push(i+.5,y,j+.5,...n)}
const np=pt.length/6,pb=new ArrayBuffer(4+pt.length*4);new Int32Array(pb,0,1)[0]=np;new Float32Array(pb,4).set(pt);writeFileSync(TMP+'/pontos.bin',Buffer.from(pb))
if(!existsSync('/tmp/luz')||statSync('/tmp/luz').mtimeMs<statSync('scripts/ps/luz.c').mtimeMs)execFileSync('cc',['-O3','-march=native','-ffast-math','-o','/tmp/luz','scripts/ps/luz.c','-lm','-lpthread'])
execFileSync('/tmp/luz',['mapa',TMP+'/cena.bin',TMP+'/pontos.bin',TMP+'/saida.bin',RAIOS,'4'],{stdio:['ignore','ignore','inherit']})
const sb=readFileSync(TMP+'/saida.bin'),S=new Float32Array(sb.buffer,sb.byteOffset,np*4)
const img=new Uint8Array(TAM*TAM*3),cod=v=>max(0,min(255,round(255*sqrt(max(0,v)/ESCALA))))
for(const f of faces){
  const n=f.tw*f.th;let c=new Float32Array(3*n),bom=new Uint8Array(n);for(let i=0;i<n;i++){const q=4*(f.de+i);bom[i]=S[q+3]<.34?1:0;for(let k=0;k<3;k++)c[3*i+k]=S[q+k]}
  // Where a box stands on the floor there is no light to tell of: what lies beside it goes on under it.
  for(let v=0;v<24&&bom.includes(0)&&bom.includes(1);v++){const b=bom.slice();for(let j=0;j<f.th;j++)for(let i=0;i<f.tw;i++){const q=j*f.tw+i;if(bom[q])continue;let s=0,r=[0,0,0];for(const [a,d] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+d;if(x<0||y<0||x>=f.tw||y>=f.th)continue;const w=y*f.tw+x;if(bom[w]){s++;for(let k=0;k<3;k++)r[k]+=c[3*w+k]}}if(s){for(let k=0;k<3;k++)c[3*q+k]=r[k]/s;b[q]=1}}bom=b}
  // A light hand over the grain of it, where neighbours are alike.
  const d=c.slice();for(let j=0;j<f.th;j++)for(let i=0;i<f.tw;i++){const q=3*(j*f.tw+i),L=c[q]+c[q+1]+c[q+2];let s=0;const r=[0,0,0];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const x=i+a,y=j+b;if(x<0||y<0||x>=f.tw||y>=f.th)continue;const w=3*(y*f.tw+x),e=c[w]+c[w+1]+c[w+2],g=(a||b?abs(a)+abs(b)>1?.35:.6:1)*(abs(e-L)<.16*(L+.12)?1:0);s+=g;for(let k=0;k<3;k++)r[k]+=g*c[w+k]}for(let k=0;k<3;k++)d[q+k]=r[k]/s}
  for(let j=-1;j<=f.th;j++)for(let i=-1;i<=f.tw;i++){const q=3*(max(0,min(f.th-1,j))*f.tw+max(0,min(f.tw-1,i))),w=3*((f.y+j)*TAM+f.x+i);for(let k=0;k<3;k++)img[w+k]=cod(d[q+k])}
}
writeFileSync(TMP+'/luz.rgb',img)
execFileSync('python3',['-c',`from PIL import Image;Image.frombytes('RGB',(${TAM},${TAM}),open('${TMP}/luz.rgb','rb').read()).save('art/ps/${qual}-luz.webp',quality=90,method=6)`])

// --- What the game loads -----------------------------------------------------------------------
const pos=[],uv=[],lm=[],cor=[],luz=[],ind=[],pv=(p,t,l,M,q,flag)=>{pos.push(...p.map(v=>round(v*400)));uv.push(...t.map(v=>round(v*512)));lm.push(...l);cor.push(...M.t.map(v=>round(255*v**(1/2.2))),M.k);luz.push(...q,flag)}
for(const f of faces){
  // The picture begins again every so many times: near nought is all a phone's numbers can hold.
  const b=[0,1].map(k=>floor(min(...f.uv.map(u=>u[k])))),n=pos.length/3;f.p.forEach((p,i)=>{const s=i===1||i===2?1:0,t=i>1?1:0;pv(p,f.uv[i].map((v,k)=>v-b[k]),[round((f.x+.5+s*(f.tw-1))/TAM*65535),round((f.y+.5+t*(f.th-1))/TAM*65535)],f.m,[0,0,0],0)})
  const dg=seg(f.p[0],f.p[2])<=seg(f.p[1],f.p[3])
  if(seg(f.p[2],f.p[3])<.01||seg(f.p[0],f.p[3])<.01)ind.push(n,n+1,n+2);else if(seg(f.p[1],f.p[2])<.01)ind.push(n,n+1,n+3);else if(dg)ind.push(n,n+1,n+2,n,n+2,n+3);else ind.push(n,n+1,n+3,n+1,n+2,n+3)
}
const junto=new Map()
soltos.forEach((s,si)=>{const b=[0,1].map(k=>floor(min(...s.uv.map(u=>u[k]))));for(let k=0;k<3;k++){const q=4*(dSoltos+3*si+k),L=s.luz?s.luz.map(v=>v/s.m.alb.reduce((a,c)=>a+c/3,0)):[S[q],S[q+1],S[q+2]],r=L.map(cod),t=s.uv[k].map((v,j)=>v-b[j]),ch=[...s.p[k].map(v=>round(v*400)),...t.map(v=>round(v*512)),s.m.k,s.m.t.join(),...r.map(v=>v>>2)].join();let i=junto.get(ch);if(i===undefined){i=pos.length/3;junto.set(ch,i);pv(s.p[k],t,[0,0],s.m,r,255)}ind.push(i)}})
for(const l of o.luzes){const [x,y,z]=l.c,a=l.w/2,b=l.d/2,n=pos.length/3,M=mat('neutro');for(const p of [[x-a,y-.001,z-b],[x+a,y-.001,z-b],[x+a,y-.001,z+b],[x-a,y-.001,z+b]])pv(p,[.5,.5],[0,0],M,l.cor.map(v=>cod(v*l.mostra)),255);ind.push(n,n+1,n+2,n,n+2,n+3)}
const nv=pos.length/3,sonda=new Uint8Array(3*PX*PZ);for(let i=0;i<PX*PZ;i++)for(let k=0;k<3;k++){let s=0;for(let n=0;n<5;n++)s+=S[4*(dSonda+5*i+n)+k]*[.4,.15,.15,.15,.15][n];sonda[3*i+k]=cod(s)}
const partes=[],poe=(nome,a)=>{const at=partes.reduce((s,p)=>s+ceil(p.a.byteLength/4)*4,0);partes.push({nome,a});return [a.constructor.name,at,a.length]}
const cab={nome:qual,titulo:o.titulo,x:o.LX,z:o.LZ,escala:ESCALA,dia:DIAS,nasce:o.nasce,bombas:o.bombas,nomes:o.nomes.map(n=>[n.nome,n.x0,n.z0,n.x1,n.z1]),rampas:o.rampas.map(r=>[r.x0,r.z0,r.x1,r.z1,r.y0,r.y1,r.para,mat(r.mats.todos).k]),
  placas:cartaz.map((c,i)=>({p:c.p.flat().map(v=>round(v*1000)/1000),n:c.n.map(v=>round(v*1000)/1000),d:c.desenho,w:c.w,h:c.h,verso:c.verso?1:0,l:[0,1,2,3].flatMap(k=>[0,1,2].map(j=>c.luz?255:cod(S[4*(dPlacas+4*i+k)+j])))})),sonda:[PX,PZ],texturas:T.nomes,colunas:T.colunas,materiais:T.nomes,extra:o.extra??null,
  v:nv,partes:{pos:poe('pos',new Int16Array(pos)),uv:poe('uv',new Int16Array(uv)),lm:poe('lm',new Uint16Array(lm)),cor:poe('cor',new Uint8Array(cor)),luz:poe('luz',new Uint8Array(luz)),ind:poe('ind',nv>65535?new Uint32Array(ind):new Uint16Array(ind)),solidos:poe('solidos',new Float32Array(solidos.flat())),sonda:poe('sonda',sonda)}}
let j=Buffer.from(JSON.stringify(cab));j=Buffer.concat([j,Buffer.alloc((4-j.length%4)%4,32)]);const h=Buffer.alloc(4);h.writeInt32LE(j.length)
writeFileSync('art/ps/'+qual+'.bin',Buffer.concat([h,j,...partes.map(p=>{const b=Buffer.from(p.a.buffer,p.a.byteOffset,p.a.byteLength);return Buffer.concat([b,Buffer.alloc((4-b.length%4)%4)])})]))
console.log(qual,faces.length,'faces,',soltos.length,'triângulos soltos,',ind.length/3,'ao todo,',nv,'vértices,',solidos.length,'sólidos, luz a',D.toFixed(1),'por metro,',(statSync('art/ps/'+qual+'.bin').size/1024).toFixed(0)+' KB +',(statSync('art/ps/'+qual+'-luz.webp').size/1024).toFixed(0)+' KB')
