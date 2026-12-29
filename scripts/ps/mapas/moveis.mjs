// The furniture of the maps of President Strike: what stands in more than one
// of them, put up with the tools of obra.mjs.
const {PI,sin,cos,round,max}=Math
export function moveis(o){
  // glass that nothing goes through
  const vidro=(x0,y0,z0,x1,y1,z1)=>o.caixa(x0,y0,z0,x1,y1,z1,'neutro',{ver:false})
  // a chair that looks to `yaw`
  const cadeira=(x,z,yaw=0,cor='#2f5f9f',y=0)=>{o.livre(x,y+.45,z,.44,.05,.42,'neutro'+cor,{yaw});o.livre(x-.20*sin(yaw),y+.74,z-.20*cos(yaw),.44,.46,.04,'neutro'+cor,{yaw});for(const [a,b] of [[-.18,-.16],[.18,-.16],[-.18,.16],[.18,.16]])o.tubo([x+a*cos(yaw)+b*sin(yaw),y,z-a*sin(yaw)+b*cos(yaw)],[x+a*cos(yaw)+b*sin(yaw),y+.44,z-a*sin(yaw)+b*cos(yaw)],.016,'metal#55585c',{n:4,tampa:false})}
  const computador=(x,y,z,yaw)=>{const s=sin(yaw),c=cos(yaw);o.livre(x,y+.04,z,.26,.05,.22,'neutro#cfc6ac',{yaw});o.livre(x-.03*s,y+.24,z-.03*c,.40,.34,.34,'neutro#d8cfb4',{yaw});o.livre(x+.145*s,y+.25,z+.145*c,.32,.25,.012,'neutro#20303a',{yaw});o.livre(x+.36*s,y+.02,z+.36*c,.42,.03,.15,'neutro#cfc6ac',{yaw})}
  // `n`: how high, four centimetres each: folders put down one upon the other by who was in a hurry
  const papel=(x,y,z,n=5,yaw=.2)=>{const h=n*.04,k=max(1,round(h/.10)),C=['#f2efe4','#d9b46a','#ece6d4','#e0a0a8','#f2efe4','#9fb8cf','#d9b46a'];for(let i=0;i<k;i++)o.livre(x+.022*sin(i*2.3+x*7),y+h*(i+.5)/k,z+.022*cos(i*3.1+z*5),.24,h/k*.97,.32,'neutro'+C[(i+round(x*3+z))%7],{yaw:yaw+.16*sin(i*1.9+x)})}
  const mesa=(x,z,w,d,{mat='madeira#c79a68',h=.75,y=0}={})=>{o.caixa(x-w/2,y+h-.05,z-d/2,x+w/2,y+h,z+d/2,mat,{col:false});for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])o.caixa(x+a*(w/2-.05)-.025,y,z+b*(d/2-.05)-.025,x+a*(w/2-.05)+.025,y+h-.05,z+b*(d/2-.05)+.025,'metal#6a6d70',{col:false});return o.caixa(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,'madeira',{ver:false})}
  // a round one on one foot, with its chairs
  const redonda=(x,z,r=.62,cor='#f4f5f3',cadeiras=[.5,2.1,3.7,5.2],cc='#d8322a',y=0)=>{o.tubo([x,y+.70,z],[x,y+.75,z],r,'neutro'+cor,{n:14});o.tubo([x,y,z],[x,y+.7,z],.06,'metal',{n:6});o.caixa(x-r*.73,y,z-r*.73,x+r*.73,y+.75,z+r*.73,'metal',{ver:false});for(const a of cadeiras)cadeira(x+(r+.30)*sin(a),z+(r+.30)*cos(a),a+PI,cc,y)}
  const armario=(x0,z0,x1,z1,h=2.1,cor='#a9b0a4',y=0)=>o.caixa(x0,y,z0,x1,y+h,z1,{todos:'arquivo'+cor,topo:'metal'+cor},{uv:'mundo'})
  const planta=(x,z,y=0)=>{o.tubo([x,y,z],[x,y+.42,z],.20,'neutro#b8623a',{n:9,r1:.26});for(let i=0;i<9;i++){const a=i*2.4,l=.55+.25*(i%3),c=cos(a),s=sin(a);o.faces([[x-.05*s,y+.42,z+.05*c],[x+.05*s,y+.42,z-.05*c],[x+c*l*.5+.09*s,y+.95+.15*(i%3),z+s*l*.5-.09*c],[x+c*l*.5-.09*s,y+.95+.15*(i%3),z+s*l*.5+.09*c],[x+c*l*.8,y+.80+.22*(i%3),z+s*l*.8]],[[0,1,2,3],[3,2,4]],'grama#5f9a4a',{duplo:true})}o.caixa(x-.24,y,z-.24,x+.24,y+.9,z+.24,'neutro',{ver:false,tiro:false})}
  const bebedouro=(x,z,yaw,y=0)=>{const s=sin(yaw),c=cos(yaw);o.livre(x,y+.5,z,.32,1.0,.32,'neutro#eef0ee',{yaw});o.tubo([x,y+1.0,z],[x,y+1.38,z],.13,'neutro#7fb8e8',{n:10});o.livre(x+.17*s,y+.82,z+.17*c,.16,.06,.05,'neutro#d8322a',{yaw});o.caixa(x-.17,y,z-.17,x+.17,y+1.35,z+.17,'metal',{ver:false})}
  const coluna=(x,z,h,m='reboco#f1ecda',l=.25,y=0)=>o.caixa(x-l,y,z-l,x+l,h,z+l,m)
  const ventilador=(x,y,z,g=0)=>{o.tubo([x,y,z],[x,y-.35,z],.02,'metal',{n:5});o.tubo([x,y-.35,z],[x,y-.45,z],.10,'neutro#e8e2d0',{n:9});for(let i=0;i<4;i++){const a=g+i*PI/2;o.livre(x+.42*cos(a),y-.42,z+.42*sin(a),.66,.015,.13,'madeira#8a5a34',{yaw:-a,incl:.12})}}
  // a window with the day behind it, on the inside of a wall
  const claridade=(x,z,l,w,h,y,luz=[3.2,3.7,4.3])=>{const e=l==='l'||l==='o',s=l==='l'||l==='s'?1:-1;o.livre(x+(e?s*.03:0),y+h/2,z+(e?0:s*.03),w,h,.03,'neutro#eef4f8',{yaw:e?PI/2:0,luz});const M='metal#8f979a',B=(a,b,y0,y1)=>e?o.caixa(x,y0,z+a,x+s*.09,y1,z+b,M,{col:false}):o.caixa(x+a,y0,z,x+b,y1,z+s*.09,M,{col:false});B(-w/2-.06,-w/2,y,y+h);B(w/2,w/2+.06,y,y+h);B(-w/2-.06,w/2+.06,y+h,y+h+.06);B(-w/2-.06,w/2+.06,y-.06,y);for(let i=1;i<round(w/.8);i++){const a=-w/2+w*i/round(w/.8);B(a-.02,a+.02,y,y+h)}B(-w/2,w/2,y+h*.62,y+h*.62+.04)}
  // a row of seats, screwed to each other; `yaw` 0 looks to the south, PI to the north
  const fila=(x0,x1,z,yaw,cor,y=0)=>{const n=round((x1-x0)/.55);for(let i=0;i<n;i++){const x=x0+.275+i*.55;o.livre(x,y+.44,z,.48,.05,.42,'neutro'+cor,{yaw});o.livre(x-.21*sin(yaw),y+.70,z-.21*cos(yaw),.48,.48,.05,'neutro'+cor,{yaw})}o.caixa(x0,y+.34,z-.03,x1,y+.40,z+.03,'metal#55585c',{col:false});for(const x of [x0+.3,x1-.3])o.caixa(x-.03,y,z-.18,x+.03,y+.36,z+.18,'metal#55585c',{col:false});o.caixa(x0,y,z-.24,x1,y+.92,z+.24,'metal',{ver:false})}
  // the same, along z: `yaw` PI/2 looks to the east
  const filaZ=(z0,z1,x,yaw,cor,y=0)=>{const n=round((z1-z0)/.55);for(let i=0;i<n;i++){const z=z0+.275+i*.55;o.livre(x,y+.44,z,.48,.05,.42,'neutro'+cor,{yaw});o.livre(x-.21*sin(yaw),y+.70,z-.21*cos(yaw),.48,.48,.05,'neutro'+cor,{yaw})}o.caixa(x-.03,y+.34,z0,x+.03,y+.40,z1,'metal#55585c',{col:false});for(const z of [z0+.3,z1-.3])o.caixa(x-.18,y,z-.03,x+.18,y+.36,z+.03,'metal#55585c',{col:false});o.caixa(x-.24,y,z0,x+.24,y+.92,z1,'metal',{ver:false})}
  // a suitcase, standing
  const mala=(x,z,yaw=0,cor='#8a2f2a',y=0,s=1)=>{const c=cos(yaw),q=sin(yaw);o.livre(x,y+.34*s,z,.46*s,.62*s,.24*s,'lona'+cor,{yaw});for(const a of [-.1,.1])o.tubo([x+a*s*c,y+.64*s,z-a*s*q],[x+a*s*c,y+.92*s,z-a*s*q],.012,'metal#55585c',{n:4,tampa:false});o.livre(x,y+.93*s,z,.24*s,.03,.03,'neutro#1d1d20',{yaw});for(const a of [.18,.5])o.livre(x,y+a*s,z,.47*s,.02,.25*s,'neutro#1d1d20',{yaw})}
  // a machine that sells something, looking to `l`
  const maquina=(x,z,l,cor,t,s,{w=.95,d=.8,h=1.95,y=0}={})=>{const e=l==='l'||l==='o',q=l==='l'||l==='s'?1:-1,W=e?d:w,D=e?w:d;o.caixa(x-W/2,y,z-D/2,x+W/2,y+h,z+D/2,'metal'+cor);const yaw={s:0,n:PI,l:PI/2,o:-PI/2}[l],X=x+(e?q*(W/2+.012):0),Z=z+(e?0:q*(D/2+.012));o.placa(X,y+h*.80,Z,yaw,w*.86,h*.24,{t,s,f:cor,c:'#ffffff',liso:1});o.livre(X,y+h*.42,Z,w*.74,h*.40,.02,'neutro#20303a',{yaw});for(let i=0;i<6;i++)o.livre(X+(e?q*.014:-.22+.22*(i%3)),y+h*(.33+.18*(i>2?1:0)),Z+(e?-.22+.22*(i%3):q*.014),.11,.22,.02,'neutro'+['#f2c21f','#d8322a','#2f8f55','#e8892a','#2b8fd6','#f4f1e8'][i],{yaw})}
  // a car, seen from the side it is parked on; `eixo` is the way it is long
  const carro=(x,z,eixo,cor,{frente=1,taxi=false}={})=>{
    const B=(a0,y0,b0,a1,y1,b1,m,op={})=>eixo==='x'?o.caixa(x+a0*frente,y0,z+b0,x+a1*frente,y1,z+b1,m,{col:false,...op}):o.caixa(x+b0,y0,z+a0*frente,x+b1,y1,z+a1*frente,m,{col:false,...op}),P=(a,y,b)=>eixo==='x'?[x+a*frente,y,z+b]:[x+b,y,z+a*frente],M='metal'+cor
    B(-2.1,.32,-.84,2.1,.86,.84,M);B(-2.16,.34,-.80,-2.08,.56,.80,'metal#c9ccce');B(2.08,.34,-.80,2.16,.56,.80,'metal#c9ccce')
    const F=[P(-1.75,.86,-.80),P(1.25,.86,-.80),P(.62,1.42,-.68),P(-1.15,1.42,-.68),P(-1.75,.86,.80),P(1.25,.86,.80),P(.62,1.42,.68),P(-1.15,1.42,.68)],gira=(eixo==='x')===(frente>0),v=l=>gira?l:[...l].reverse();o.faces(F,[v([1,0,3,2]),v([4,5,6,7]),v([5,1,2,6]),v([0,4,7,3])],'janela#7f9aa8');o.faces(F,[v([7,6,2,3])],M)
    for(const q of [-.7,.7])o.faces([P(-.32,.86,q*1.165),P(-.22,.86,q*1.165),P(-.22,1.42,q*.985),P(-.32,1.42,q*.985)],[[0,1,2,3]],M,{duplo:true})
    for(const a of [-1.3,1.3])for(const b of [-1,1])o.tubo(P(a,.31,b*.86),P(a,.31,b*.62),.31,'neutro#1c1c1f',{n:12}),o.tubo(P(a,.31,b*.87),P(a,.31,b*.80),.15,'metal#c9ccce',{n:8})
    for(const b of [-.6,.6]){const h=P(2.13,.70,b),t=P(-2.13,.70,b),y=eixo==='x'?PI/2:0;o.livre(...h,.30,.16,.05,'neutro#fff6d8',{yaw:y});o.livre(...t,.30,.14,.05,'neutro#c9241c',{yaw:y})}
    if(taxi){B(-.42,1.42,-.17,-.02,1.60,.17,'neutro#f4f1e8');const y=eixo==='x'?0:PI/2;for(const b of [-1,1])o.placa(...P(-.22,1.51,b*.18),b>0?y:y+PI,.38,.16,{t:'TÁXI',f:'#f4f1e8',c:'#1d1d20',liso:1})}
    o.caixa(...(()=>{const a=P(-2.1,0,-.82),b=P(2.1,.9,.82);return [...a,...b]})(),'metal',{ver:false});o.caixa(...(()=>{const a=P(-1.45,.9,-.72),b=P(.95,1.42,.72);return [...a,...b]})(),'metal',{ver:false})}
  return {vidro,cadeira,computador,papel,mesa,redonda,armario,planta,bebedouro,coluna,ventilador,claridade,fila,filaZ,mala,maquina,carro}
}
