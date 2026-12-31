// The five pictures of the arena's posters, taken in the game itself. Open
// the arena with ?debug, paste this in the console, and then one of CENAS:
//   CENAS.noel()   CENAS.robos()   CENAS.chefes()   CENAS.vivo()   CENAS.novos()
// Each stands everybody in their places and draws one picture, 4 by 3, to be
// kept as noel.png, robos.png, chefes.png, vivo.png and novos.png; folha.py cuts them
// and puts them side by side in art/arena/cartazes.webp.
{
const {ctx}=ESTUDIO,g=window.game,V=g.motor.position.constructor,A=g.fight.arena,I=g.fight.inva,CHAO=-19.2
const corre=(n,cada)=>{for(let i=0;i<n;i++){cada?.(i);ESTUDIO.passo(1,{})}}
const foto=(olho,alvo)=>{const era=ctx.evento;ctx.evento={draw(){},filma(c){c.position.set(...olho);c.lookAt(...alvo);c.updateMatrixWorld(true);return ()=>{}},get on(){return era?.on}};try{ESTUDIO.pinta()}finally{ctx.evento=era}}
const vazia=id=>{ESTUDIO.parar(true);document.querySelector('dialog.arena')?.close();A.comeca(id);corre(3);g.fight.foes.length=0}
const heroi=(x,z,yaw)=>{g.motor.position.set(x,CHAO,z);g.motor.velocity.set(0,0,0);if(yaw!==undefined)g.motor.yaw=yaw}
document.head.insertAdjacentHTML('beforeend','<style>body *{visibility:hidden!important}canvas{visibility:visible!important}</style>')
globalThis.CENAS={
  noel(){vazia('noel');A.skip(5);heroi(27.5,30.5);corre(330);foto([25.6,-17.6,29.6],[35,-15.2,37])},
  robos(){
    vazia('robos');heroi(31,30);const f=I.vilao('rei',new V(33,CHAO,31)),r=[[30.4,33],[30.6,28.9]].map(([x,z])=>g.fight.recruit(new V(x,CHAO,z),null,false,'sucata'))
    corre(54,()=>{f.p.set(33,CHAO,31);f.wait=9;f.age=.6;f.ato='martelo';f.mode='wind';for(const q of r)q.wait=5});f.yaw=-2.03;heroi(29.6,28.4);foto([26.2,-18.35,28.6],[32.6,-16.6,31])
  },
  chefes(){
    vazia('chefes');heroi(40,46);const yaw=-2.05,sx=Math.cos(yaw),sz=-Math.sin(yaw),fx=Math.sin(yaw),fz=Math.cos(yaw)
    const l=[['apagao',-.95,.8,'temporal'],['magnetao',1.05,.75,'puxa'],['nevasca',-2.25,-.1,'bolas'],['fantasma',2.45,-.3],['vespa',0,-.7]].map(([k,s,f,ato])=>{const p=new V(30.5+sx*s+fx*f,CHAO+(k==='vespa'?1.75:0),33.5+sz*s+fz*f),v=I.vilao(k,p.clone());return {v,p,ato}})
    const firma=()=>{for(const {v,p,ato} of l){v.p.copy(p);v.v.set(0,0,0);v.wait=9;v.yaw=yaw;v.fresh=-1;v.ato=ato??null;v.mode=ato?'wind':'stand';v.age=.2}};corre(80,firma);firma();foto([25.7,-18.45,31],[30.5,-17.55,33.5])
  },
  novos(){
    vazia('novos');heroi(23.2,29.6);const yaw=-2.05,sx=Math.cos(yaw),sz=-Math.sin(yaw),fx=Math.sin(yaw),fz=Math.cos(yaw)
    const l=[['rojao',-.80,.75,'buscape','wind',.3],['enchente',.80,.80,'jorro','wind',.2],['tatu',-2.35,-.10,'canhao','wind',.3],['carrapicho',2.35,-.10,'laco','wind',.02]].map(([k,s,f,ato,mode,age])=>{const p=new V(30.5+sx*s+fx*f,CHAO,33.5+sz*s+fz*f),v=I.vilao(k,p.clone());return {v,p,ato,mode,age}})
    const firma=()=>{for(const {v,p,ato,mode,age} of l){v.p.copy(p);v.v.set(0,0,0);v.wait=9;v.yaw=yaw;v.fresh=-1;v.ato=ato;v.mode=mode;v.age=age;v.n=99;v.air=false}g.fight.sparks.length=0;I.soltos.length=0};corre(80,firma);for(let i=0;i<45;i++)g.render(1/30,true);corre(1,firma);firma();foto([24.9,-18.3,30.6],[30.5,-17.62,33.5])
  },
  vivo(){
    vazia('vivo');const H=[30.4,41.8],l=[['bruto',-4.2,-.4],['sucata',-2.6,-1.9],['noel',-2.4,1.8],['verde',-1.6,-2.9],['polvo',-1.5,2.9],['sucata',-3.4,2.6],['noel',-3.6,-2.6],['bomba',-1.2,-1.35],['salta',-1.5,1.2],['voador',-2.2,-1.3,2.5],['voador',-2.4,1.5,2.7]]
      .map(([k,x,z,y=0])=>{const p=new V(H[0]+x,CHAO+y,H[1]+z),f=/^(verde|polvo|bruto)$/.test(k)?I.feito(k,p):g.fight.recruit(p,null,false,k);return {f,p,yaw:Math.PI/2-.06*z}})
    const firma=()=>{heroi(...H,Math.PI/2);for(const {f,p,yaw} of l){f.p.copy(p);f.v.set(0,0,0);f.wait=f.shot=9;f.yaw=yaw;f.fresh=-1;if(!/^(voador|bomba|salta)$/.test(f.kind)){f.mode='wind';f.age=.1}}};corre(46,firma);firma();foto([33.9,-18.45,42],[28.9,-17.85,41.8])
  }
}
}
