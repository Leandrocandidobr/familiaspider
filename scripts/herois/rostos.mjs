// The faces of those who speak on the radio and on the great screens: each
// taken in the game itself, five mouths a face, on nothing. (Those the city
// is hidden for: a black ground, then a white one, and what is left between
// the two is how much of the picture is face.)
//   node scripts/herois/rostos.mjs [saida]     (the game served at PORTA, or at JOGO, with ?debug)
import {chromium} from 'playwright-core'
import {mkdirSync} from 'fs'
const saida=process.argv[2]??'/tmp/rostos',PORTA=process.env.PORTA??5181,quem=(process.env.QUEM??'therezinha,higinex,bruna,rafael,apagao,vespa,magnetao,nevasca').split(',')
mkdirSync(saida,{recursive:true})
const FALAS=[[0,.0,0],[.34,.25,0],[.95,.2,0],[.12,1,0],[0,0,1]],L=320
const b=await chromium.launch({executablePath:process.env.CHROME??'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const p=await (await b.newContext({viewport:{width:L,height:L}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>console.log('ERR',e.message))
await p.addInitScript(()=>{sessionStorage.setItem('swing-visit','goiania');localStorage.setItem('familia-clima','{"sky":"dia","rain":"nao"}');localStorage.setItem('familia-libertos','{"rafael":1,"valdeir":1}')})
await p.goto(`${process.env.JOGO??`http://localhost:${PORTA}/jogo/`}?debug&crowd=off`);await p.waitForFunction(()=>window.game&&document.querySelector('.tres')&&window.CHAMADOS);await p.waitForTimeout(2500)
await p.addStyleTag({content:'body>*:not(canvas):not(#scene){visibility:hidden!important}canvas#scene,canvas#scene *{visibility:visible!important}'})
await p.evaluate(()=>{
  ESTUDIO.parar();game.fight.toggle(false);ESTUDIO.passo(60);const ctx=ESTUDIO.ctx,cena=ctx.scene
  let M=null;cena.traverse(o=>{if(!M&&o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh)M=o.constructor});const S=game.actor.corpo.mat.constructor,G=Object.getPrototypeOf(game.actor.corpo.b.malha.geometry).constructor,A=game.actor.corpo.b.malha.geometry.attributes.position.constructor
  const g=new G();g.setAttribute('position',new A(new Float32Array([-1,-1,.9999,3,-1,.9999,-1,3,.9999]),3));window.FUNDO=new M(g,new S({uniforms:{c:{value:0}},depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position,1.);}',fragmentShader:'uniform float c;void main(){gl_FragColor=vec4(vec3(c),1.);}'}));FUNDO.frustumCulled=false;FUNDO.renderOrder=-99;cena.add(FUNDO)
  // Only they are in the scene while it is drawn, and stand facing the sun.
  const todos=cena.children;window.RUMO=Math.atan2(ctx.u.sun.value.x,ctx.u.sun.value.z)-.55
  window.ESCONDE=()=>{cena.children=todos.filter(o=>o===FUNDO||o===window.QUEM||o.isLight||window.TROPA&&o.name===window.TROPA);if(window.TROPA)for(const o of cena.children)if(o.name===window.TROPA)o.traverse(k=>{if(k.material?.side===1||/borda|contorno/i.test(k.material?.name??''))k.visible=false})};window.MOSTRA=()=>{cena.children=todos}
  // The camera and what is seen are set as the last thing before each picture.
  const R=ctx.render;ctx.render=function(){window.ANTES?.();return R.apply(this,arguments)}
})
for(const q of quem){
  const vilao=['apagao','vespa','magnetao','nevasca'].includes(q)
  await p.evaluate(async([q,vilao])=>{
    const m=game.motor.position,V=m.constructor;window.QUEM?.parent?.remove(window.QUEM)
    if(vilao){game.fight.toggle(true);if(window.VILAO){VILAO.mode='gone';VILAO.age=9}const f=game.fight.inva.vilao(q,new V(m.x+6,m.y,m.z+6));window.VILAO=f;window.ATOR=null;f.wait=99;window.QUEM=null;ESTUDIO.passo(20);window.TROPA='Robots · '+q}
    else{const f=await FALANTE(q);window.ATOR=f;window.QUEM=f.root;window.TROPA=null;ESTUDIO.ctx.scene.add(f.root);f.root.position.set(m.x+6,m.y,m.z+6);f.root.rotation.y=RUMO;f.root.visible=true}
  },[q,vilao])
  for(let i=0;i<FALAS.length;i++)for(const claro of [0,1]){
    await p.evaluate(([fala,claro,vilao])=>{
      const c=ESTUDIO.ctx.camera;FUNDO.material.uniforms.c.value=claro;const p0=window.ATOR?.root.position
      const quadro=(dt)=>{let v,d,at;const ang=RUMO+.24
        if(vilao){const f=VILAO;f.mode='stand';f.ato=null;f.wait=99;f.yaw=RUMO;f.turn.set(0,Math.sin(RUMO/2),0,Math.cos(RUMO/2));f.v.set(0,0,0);v=f.p.clone();v.y+=(f.vilao==='vespa'?1.16:1.24)*f.size;at=v.y;d=1.45*f.size}
        else{const a=ATOR;a.fala(fala[0],fala[1]);a.corpo.mat.uniforms.piscar.value=fala[2];a.blow={kind:'retrato',u:0,side:1,w:0};a.update(3,dt,0,false,{mode:'ground',age:3,velocity:{x:0,y:0,z:0},touchdown:Infinity});a.corpo.mat.uniforms.piscar.value=fala[2];a.corpo.mat.uniforms.olhar.value=.0
          const h=a.corpo.b.ossos.find(b=>b.name==='head');v=p0.clone().setFromMatrixPosition(h.matrixWorld);at=v.y+.035;d=1.02}
        c.fov=30;c.near=.1;c.updateProjectionMatrix();c.position.set(v.x+Math.sin(ang)*d,at+.02,v.z+Math.cos(ang)*d);c.up.set(0,1,0);c.lookAt(v.x,at,v.z);c.updateMatrixWorld(true);ESCONDE()}
      window.ANTES=()=>quadro(1/60);for(let k=0;k<8;k++)game.render(1/60,true);window.ANTES=null;MOSTRA()
    },[FALAS[i],claro,vilao]);await p.screenshot({path:`${saida}/${q}-${i}-${claro}.png`})
  }
  console.log(q)
}
await b.close()
